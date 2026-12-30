"""Trận chung ba máy khi mạng xấu: trễ lệnh, rút dây ngắn, máy bị lệch tự đồng bộ, tạm dừng cả đội, tải lại trang rồi vào lại, chủ phòng rời trận, đánh xong về sảnh rồi mở trận mới.
Dùng: python3 tools/kiem_thu/chung_mang.py [bản đồ] [các phần: tre,day,day2,chumat (chạy riêng cùng day2),lech,dung,tai,roi; mặc định đủ cả]"""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
from chung_chung import *
from playwright.sync_api import sync_playwright
BD=sys.argv[1] if len(sys.argv)>1 else 'L01+L04'; PH=sys.argv[2].split(',') if len(sys.argv)>2 else ['tre','day','day2','lech','dung','tai','roi']
b=Bai('chung_mang'); url=may_chu(); BOT=str(GOC/'tools/kiem_thu/chung_bot.js')
TT="()=>{const K=__td.chung.KB,g=__td.game;return K.on?{on:1,x:K.x,T:K.T,tre:K.tre,chu:K.chu,ky:K.ky,trang:K.trang||0,dem:{...K.dem,tre:0},st:g.state,di:g.dd?g.dd.di:[],q:g.dd?g.dd.ten.map((_,p)=>g.defs.filter(d=>d.pl===p).length):[],cho:document.getElementById('phCho').innerText}:{on:0}}"
def khop(P,ms=9000):
    """tổng kiểm ở các mốc chung mới nhất của các máy trong P có trùng không"""
    P[0].wait_for_timeout(ms); D=[dict(map(tuple,q.evaluate("()=>[...(__td.chung.KB.tk||[])]"))) for q in P]; ch=sorted(set.intersection(*[set(d) for d in D]))[-6:]; ch or print('  không có mốc chung:',[sorted(d)[-3:] for d in D],[q.evaluate(TT) for q in P],*['\n    nhật ký '+str(q.evaluate('()=>__td.chung.KB.nk')) for q in P]); return bool(ch) and all(len({d[k] for d in D})==1 for k in ch),[ch[-1] if ch else None,len(ch)]+[[k]+[d[k]%1000 for d in D] for k in ch if len({d[k] for d in D})>1][:3]
with sync_playwright() as p:
    br=p.chromium.launch(**CO); cx=br.new_context(); P=[trang(cx,url,b,f'máy {i+1}',mang={'tre':50,'rung':40,'mat':.02}) for i in range(3)]; A,B,C=P
    A.evaluate("(m)=>localStorage.setItem('tdtt_cap',m)",BD); A.reload(wait_until='commit')
    for q in P: cho_mo(q)
    A.click('#goChung'); A.fill('#phTen','Một'); A.click('#phTao'); A.wait_for_selector('#phSanh'); A.wait_for_timeout(300); ma=A.inner_text('#phMaSo')
    for q,t in((B,'Hai'),(C,'Ba')): q.click('#goChung'); q.fill('#phTen',t); q.fill('#phMa',ma); q.click('#phVao button'); q.wait_for_selector('#phSanh'); q.click('#play'); q.wait_for_timeout(400)
    A.wait_for_function("()=>!document.getElementById('play').disabled"); b.anh(A,'sanh_chu'); A.click('#play')
    for q in P: q.wait_for_function("()=>!document.getElementById('hud').hidden&&__td.chung.KB.on",timeout=90000)
    for i,q in enumerate(P): q.evaluate("()=>{const D=__td.game.dd;D.kho=D.kho.map(()=>[60000,60000,60000]);return 1}"); q.add_script_tag(path=BOT)
    for i,q in enumerate(P): q.evaluate("(h)=>{const f=__bot(h);window.__bt=setInterval(f,350);return 1}",50+i); q.evaluate(CHAY)
    if 'tre' not in PH: A.wait_for_timeout(9000)
    if 'tre' in PH:
        A.wait_for_timeout(15000); L=[q.evaluate("()=>{const a=__td.chung.KB.dem.tre.slice().sort((x,y)=>x-y);return a.length?[a.length,Math.round(a[a.length>>1]),Math.round(a[Math.floor(a.length*.95)])]:0}") for q in P]
        b.ok('trễ từ lúc bấm tới lúc thi hành (ms: số lệnh, trung vị, P95), mạng giả 50–90 ms một chiều',all(l and l[1]<400 for l in L),L); k,i=khop(P,3000); b.ok('đang chơi bình thường: ba máy trùng nhau',k,i); print([q.evaluate(TT) for q in P])
    if 'day' in PH:
        # rút dây 3 giây
        x0=C.evaluate(TT)['x']; C.evaluate("()=>{__mang.dut=true}"); C.wait_for_timeout(3000); m=A.evaluate(TT); C.evaluate("()=>{__mang.dut=false}"); C.wait_for_timeout(5000); s=[q.evaluate(TT) for q in P]
        b.ok('rút dây máy 3 trong 3 giây: nối lại, đuổi kịp, không cần chụp trận',abs(s[2]['x']-s[0]['x'])<15 and s[0]['dem']['chup']==0,[x0,m['x'],s[0]['x'],s[2]['x'],s[0]['dem']]); k,i=khop(P,2500); b.ok('sau khi nối lại: trùng nhau',k,i)
    if 'day2' in PH:
      for mu in (False,True):
            n0=A.evaluate(TT); C.evaluate("(m)=>{__mang.mu=m;__mang.dut=true}",mu); C.wait_for_timeout(13000); m=A.evaluate(TT); C.evaluate("()=>{__mang.dut=false}"); t=time.time(); C.wait_for_function("(x)=>__td.chung.KB.x>=x",arg=m['T'],timeout=60000); dt=time.time()-t; s=[q.evaluate(TT) for q in P]
            ten=' (nền chưa báo mất nối)' if mu else ''; b.ok('máy 3 rớt mạng 13 giây: hai người kia vẫn chơi'+ten,m['T']-n0['T']>60,[n0['T'],m['T'],m['cho']]); b.ok('nối lại thì chạy đuổi kịp, không đổi chủ phòng'+ten,dt<25 and all(q['chu']==0 for q in s),[round(dt,1),s[0]['x'],s[2]['x'],s[0]['dem']]); k,i=khop(P,4000); b.ok('sau 13 giây rớt mạng: trùng nhau'+ten,k,i)
    if 'chumat' in PH:
        # chủ phòng rớt mạng 14 giây: hai người kia chọn người giữ nhịp, chủ phòng cũ về thì theo họ
        n0=B.evaluate(TT); A.evaluate("()=>{__mang.mu=true;__mang.dut=true}"); A.wait_for_timeout(14000); m=B.evaluate(TT); a=A.evaluate(TT); A.evaluate("()=>{__mang.dut=false}"); A.wait_for_timeout(9000); s=[q.evaluate(TT) for q in P]
        b.ok('chủ phòng rớt mạng: người khác giữ nhịp, trận chạy tiếp',m['chu']!=0 and m['T']-n0['T']>40,[n0['T'],m['T'],m['chu']]); b.ok('máy chủ phòng cũ không tự chơi một mình',a['T']-n0['T']<50,[n0['T'],a['T'],a['cho']]); b.ok('chủ phòng cũ về thì theo người mới, không mất phần đã chơi',len({q['chu'] for q in s})==1 and s[0]['chu']!=0 and s[1]['T']>m['T'],[(q['chu'],q['ky'],q['T'],q['trang']) for q in s]); k,i=khop(P,5000); b.ok('sau khi chủ phòng cũ về: trùng nhau',k,i)
    if 'lech' in PH:
        # một máy bị lệch
        C.evaluate("()=>{const d=__td.game.defs.find(d=>d.hp>0);d.hp*=.5;d.x+=3;window.__cu=__td.game;return 1}"); t=time.time(); C.wait_for_function("()=>__td.game!==__cu",timeout=60000); print('  đồng bộ lại sau',round(time.time()-t,1),'giây'); C.wait_for_timeout(2500); s=[q.evaluate(TT) for q in P]
        b.ok('cố ý làm lệch máy 3: chủ phòng phát hiện và gửi bản chụp',s[0]['dem']['lech']>=1 and s[0]['dem']['chup']>=1,s[0]['dem']); k,i=khop(P,4000); b.ok('sau khi đồng bộ lại: trùng nhau',k,i); print('  gói lớn nhất',[q.evaluate("()=>[__mang.max,__mang.qua,Math.round(__mang.b/1024)]") for q in P],A.evaluate("()=>__td.chung.KB.nguoi.map(S=>Math.round(S.ping))"))
    if 'dung' in PH:
        # tạm dừng cả đội
        B.evaluate("()=>{document.getElementById('pause').click();return 1}"); t1=B.inner_text('#paused'); B.click('#phDung'); B.wait_for_timeout(1500); u=[q.evaluate(TT) for q in P]; B.wait_for_timeout(1500); v=[q.evaluate(TT) for q in P]
        b.ok('bảng Dừng ghi rõ trận chung vẫn chạy','vẫn đang chạy' in t1,t1.replace('\n',' ')[:80]); b.ok('máy 2 tạm dừng: cả ba đứng ở cùng một lượt',u[0]['T']==v[0]['T'] and len({q['x'] for q in v})==1,[q['x'] for q in v]); b.ok('máy khác thấy ai đang dừng','Hai' in v[0]['cho'] and 'Hai' in v[2]['cho'],[q['cho'] for q in v]); b.anh(A,'tam_dung')
        B.click('#phTiep'); B.wait_for_timeout(2000); b.ok('bấm chạy tiếp: trận chạy',A.evaluate(TT)['T']>v[0]['T']+8)
    if 'tai' in PH:
        # máy 3 tải lại trang rồi vào lại
        C.evaluate("()=>clearInterval(window.__bt)"); C.reload(wait_until='commit'); cho_mo(C); s=A.evaluate(TT); print('  trong lúc máy 3 tải lại',s['x'],s['T'],s['cho'],s['di']); C.click('#goChung'); C.wait_for_selector('#phLai:not([hidden])'); b.ok('sảnh mời vào lại trận đang chơi',True,C.inner_text('#phLai').replace('\n',' ')); t=time.time(); C.click('#phLai'); 
        for _ in range(30):
            C.wait_for_timeout(1000); z=C.evaluate("()=>{const K=__td.chung.KB;return [K.on,K.trang,document.getElementById('hud').hidden,document.getElementById('phCho').innerText,document.getElementById('phLoi').innerText,K.nhanChup&&[K.nhanChup.co,K.nhanChup.n]]"+"}")
            if z[0] and not z[1] and not z[2]: break
        else: print('  chưa vào lại được',z,A.evaluate("()=>{const K=__td.chung.KB;return [K.nguoi.map(S=>({x:S.x,co:S.co,vao:S.vao,lech:S.lech,mat:S.mat,h:S.h,di:S.di,chupAt:S.chupAt,xong:S.xong,zr:JSON.stringify(S.zr||0).slice(0,60)})),K.goi&&[K.goi.i,K.goi.M.length,K.goi.ai],K.gui&&K.gui.length,K.dem.chup]}"))
        dt=time.time()-t; C.evaluate(CHAY); C.wait_for_timeout(5000)
        s=[q.evaluate(TT) for q in P]; b.ok('tải lại trang rồi vào lại được trận',s[2]['trang']==0 and abs(s[2]['x']-s[0]['x'])<20,[round(dt,1),s[0]['x'],s[2]['x'],s[0]['di']]); k,i=khop(P,4000); b.ok('sau khi vào lại: trùng nhau',k,i); C.add_script_tag(path=BOT); C.evaluate("()=>{const f=__bot(77);window.__bt=setInterval(f,350);return 1}"); k,i=khop(P,6000); b.ok('máy vừa vào lại ra lệnh bình thường',k and C.evaluate("()=>__td.chung.KB.ra.length")<4,[i,C.evaluate("()=>[__td.chung.KB.raN,__td.chung.KB.ra.length]")])
    if 'thua' in PH and 'roi' not in PH:
        # chỉ thử phần thua: chủ phòng rời ngay
        A.evaluate("()=>{clearInterval(window.__bt);document.getElementById('pause').click();return 1}"); A.click('#quit'); A.click('#quit'); B.wait_for_timeout(3000)
    if 'roi' in PH:
        # chủ phòng rời trận
        s=[q.evaluate(TT) for q in P]; q0=s[0]['q']; A.evaluate("()=>{clearInterval(window.__bt);document.getElementById('pause').click();return 1}"); A.click('#quit'); b.ok('bấm Rời trận lần đầu chỉ hỏi lại',A.evaluate(TT)['on']==1,A.inner_text('#quit')); A.click('#quit'); B.wait_for_timeout(5000); s=[q.evaluate(TT) for q in (B,C)]
        b.ok('chủ phòng rời: máy khác giữ nhịp, trận chạy tiếp',s[0]['chu']==s[1]['chu']!=0 and s[0]['T']>0,[(q['chu'],q['ky'],q['T']) for q in s]); b.ok('quân của người rời chia cho hai người còn lại',s[0]['di'][0]==1 and s[0]['q'][0]==0,[q0,s[0]['q']]); k,i=khop([B,C],5000); b.ok('hai máy còn lại trùng nhau',k,i); b.ok('người rời về lại sảnh',A.is_visible('#start'))
    if 'roi' in PH or 'thua' in PH:
        # đánh xong rồi về sảnh
        B.evaluate("()=>__td.chung.KB.on&&(clearInterval(window.__bt),1)"); C.evaluate("()=>clearInterval(window.__bt)"); B.evaluate("()=>{document.getElementById('pause').click();return 1}"); B.click('#phDung'); B.wait_for_timeout(2500)
        for q in (B,C): q.evaluate("()=>{const g=__td.game;g.bases[0].hp=1;g.bases[0].max=1;const p=g.bases[0];const o=Object.getPrototypeOf(g).step;g.__chet=1;return 1}")
        for q in (B,C): q.evaluate("()=>{const g=__td.game;g.hurtBaseThu=1;for(let i=0;i<40;i++){const n=g.map.nearestOk(g.bases[0].x+40,g.bases[0].z+20-i,1,60);n&&g.spawnMon('bo',n[0],n[1],0,1,50)}return 1}")
        B.click('#phTiep'); xong=False
        try: B.wait_for_function("()=>!document.getElementById('end').hidden",timeout=60000); C.wait_for_function("()=>!document.getElementById('end').hidden",timeout=20000); xong=True
        except Exception as e: print('  chưa thua:',B.evaluate("()=>[__td.game.state,__td.game.bases[0].hp,__td.game.mons.length]"))
        b.ok('mất căn cứ: cả hai máy cùng hiện bảng kết thúc',xong,B.inner_text('#endP') if xong else '')
        if xong:
            for q in (B,C): q.click('#again')
            B.wait_for_timeout(9500); b.ok('Chơi lại đưa cả hai về sảnh của phòng',B.is_visible('#phSanh') and C.is_visible('#phSanh'),[B.inner_text('#phGhe').replace('\n',' '),C.inner_text('#phLoi')])
    r=b.ket(); br.close(); sys.exit(r)
