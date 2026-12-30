"""Đi trọn đường của người chơi mới ở bố cục RTS: trình duyệt trống → sảnh → Thử thách → chọn tướng → đánh → đổi bố cục → tải lại trang → thua → chơi lại
→ sân tập, phòng thử, hồ sơ quái → Chiến dịch màn một căn cứ, chi viện khi có sương mù → chuyển chương. Bấm chuột và phím thật; gọi nội bộ chỉ để đọc trạng thái, dựng cảnh, tua giờ."""
import sys, json, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import rts_chung as C
TT="()=>{const g=__td.game;return [g.res.map(Math.round),g.defs.length,g.works.length,Math.round(g.time*10)/10,g.wave]}"
def mo_trang(b):
    pg=b.pg; pg.reload(wait_until='commit'); pg.wait_for_function('window.__td!==undefined && window.__sanSang',timeout=600000); b.J("()=>{const v=__td.view;v.resize(innerWidth,innerHeight,.4);return 1}"); pg.mouse.click(683,300); pg.wait_for_timeout(700); b.J(C.HJS)
def bai(b):
    pg,J,ok=b.pg,b.J,b.ok
    J("()=>{for(const k of Object.keys(localStorage))/^tdtt/.test(k)&&localStorage.removeItem(k);return 1}"); mo_trang(b)
    man=lambda x,z,h=0: J("([x,z,h])=>{const v=__td.view;return v.toScreen(x,v.heightAt(x,z)+h,z)}",[x,z,h])
    def tua(s): J("(n)=>{const g=__td.game;for(let i=0;i<n;i++){__td.step(1);g.frStep&&g.frStep()}return 1}",int(s*30)); b.ui()
    rts=lambda: J("()=>document.body.classList.contains('rts')")
    # 01
    pg.click('#goChal'); pg.wait_for_timeout(400); pg.click('#cmdPick .cmd-card[data-k=artillery]'); pg.click('#modes [data-n="10"]'); pg.click('#play'); pg.wait_for_timeout(1200); J("()=>{__td.setManual(true);return 1}"); b.ui()
    ok('[chuột] người mới vào Thử thách: tướng đúng, bố cục RTS mặc định, có lời chào',J("()=>__td.game.cmd")=='artillery' and rts() and pg.locator('#rtHello').is_visible())
    b.anh('tron_tran_1_vao_tran'); pg.click('#rtHello button >> nth=0'); pg.wait_for_timeout(150); ok('[chuột] Đã hiểu: lời chào đóng, không hiện lại',pg.locator('#rtHello').count()==0 and J("()=>!!localStorage.getItem('tdtt_rtsbiet')"))
    tua(14); J("()=>{const g=__td.game;g.res=[9000,7000,6000];return 1}"); b0=J("()=>{const b=__td.game.bases[0];return [b.x,b.z]}"); t=J("()=>H.cam(%f,%f,7)"%(b0[0]+95,b0[1])); b.ui()
    cho=lambda loai,i: J("""([t,x,z,i])=>{const g=__td.game,v=__td.view;let o=[];for(let r=0;r<70;r+=5)for(let a=0;a<6.28;a+=.4){const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;const w=t in __td.bang.oe?g.spot(t,X,Z):g.dropWhy(t,X,Z);const p=v.toScreen(X,v.heightAt(X,Z),Z);if(!w&&p[0]>380&&p[0]<1000&&p[1]>90&&p[1]<520&&document.elementFromPoint(p[0],p[1])?.tagName==='CANVAS'&&o.every(q=>Math.hypot(q[0]-X,q[1]-Z)>16))o.push([X,Z,p])}return o[i]?o[i][2]:null}""",[loai,b0[0]+95,b0[1],i])
    a=J(TT)
    for i,(k,l) in enumerate((('z','xa_thu'),('c','ong_phong'),('c','ong_phong'),('y','xe_tang'),('g','phao_thu'))): pg.keyboard.press(k); pg.mouse.click(*cho(l,i)); pg.wait_for_timeout(120)
    pg.keyboard.press('Escape'); tua(6); c=J(TT); ok('[phím chuột] thả năm loại quân bằng phím chữ và bấm trái',c[1]>=a[1]+8 and c[0][0]<a[0][0],[a[:2],c[:2]])
    pg.keyboard.press('Control+a'); pg.wait_for_timeout(100); n=J("()=>__td.sel.size"); pg.keyboard.press('Control+1'); ok('[phím] Ctrl+A rồi Ctrl+1: gán nhóm, không lẫn thợ',n>=8 and J("()=>[...__td.sel].every(i=>H.d(i).type!=='tho_mo')"),n)
    p=man(b0[0]+120,b0[1]); pg.mouse.click(p[0],p[1],button='right'); pg.wait_for_timeout(100); q=J("()=>{const o=__td.game.rts.ord;return [o.length,o[0]?.k,o[0]?.ids.length]}"); ok('[chuột] bấm phải lên đất: cả nhóm nhận lệnh',q[0]>=1 and q[2]==n,q)
    # 01: đổi bố cục giữa trận
    s0=J(TT); d0=J("()=>__td.game.rts.ord.length"); pg.click('#rtSet'); pg.select_option('#bocuc2','co_dien'); pg.wait_for_timeout(200); s1=J(TT); b.ui(); a1=not rts() and pg.locator('#bar').is_visible(); b.anh('tron_tran_2_co_dien')
    ok('[chuột] đổi sang Cổ điển giữa trận: kho, quân, công trình, giờ, đợt y nguyên',a1 and s0==s1,[s0,s1])
    x0=J("()=>[__td.view.cx,__td.view.cz]"); pg.keyboard.press('1'); b.ui(); ok('[phím] ở Cổ điển phím 1 lại là về căn cứ',J("(p)=>/* căn cứ nằm ở phần tư trái màn hình, không phải chính giữa */Math.hypot(__td.view.cx-p[0],__td.view.cz-p[1])<75",b0),J("()=>[__td.view.cx|0,__td.view.cz|0]"))
    J("()=>{const e=document.getElementById('gfx2')||document.getElementById('bocuc');return 1}")
    J("()=>localStorage.setItem('tdtt_camp',JSON.stringify({won:{M01:2,M02:1,M03:1,M04:1,M05:1,M06:1}}))"); luu=J("()=>localStorage.getItem('tdtt_camp')")
    mo_trang(b); pg.click('#goChal'); pg.wait_for_timeout(300); pg.click('#play'); pg.wait_for_timeout(1000); J("()=>{__td.setManual(true);return 1}"); b.ui(); ok('tải lại trang: vẫn Cổ điển, tiến trình chiến dịch còn nguyên',not rts() and J("()=>localStorage.getItem('tdtt_camp')")==luu and pg.locator('#bar').is_visible())
    J("()=>__td.step(1)"); J("()=>{__td.setManual(false);return 1}"); pg.keyboard.press('p'); pg.wait_for_timeout(400); pg.click('#quit'); pg.wait_for_timeout(600); pg.click('#setBtn'); pg.select_option('#bocuc','rts'); pg.click('#setPanel [data-close]'); mo_trang(b)
    pg.click('#goChal'); pg.wait_for_timeout(300); pg.click('#cmdPick .cmd-card[data-k=infantry]'); pg.click('#play'); pg.wait_for_timeout(1000); J("()=>{__td.setManual(true);return 1}"); b.ui(); ok('[chuột] chọn lại RTS ở Cài đặt ngoài sảnh, tải lại trang: vào trận là RTS, không chào lại',rts() and pg.locator('#rtHello').count()==0)
    # 09: gọi đợt, Boss, Mưa Thép, thua, chơi lại
    tua(14); J("()=>{const g=__td.game;g.res=[9000,7000,6000];g.bases[0].hp=g.bases[0].max=1e7;return 1}")
    for _ in range(7):
        if pg.locator('#cards').is_visible(): pg.wait_for_timeout(500); pg.click('#cdL [data-id=khai]'); b.ui(); the=J("()=>[__td.game.card.act?.id,document.querySelector('#cards').hidden]"); ok('[chuột] bảng thẻ hiện giữa các đợt, bấm Khai thác gấp thì vào trận tiếp',the==['khai',True],the)
        if J("()=>__td.game.wave")>=5: break
        pg.locator('#call').click(); tua(8)
    tua(20); bs=J("()=>__td.game.mons.filter(m=>/^b0/.test(m.type)&&m.hp>0).map(m=>m.type)"); ok('[chuột] nút Gọi đợt trong RTS; đợt 5 có Boss và thanh máu Boss',bs and pg.locator('#boss').is_visible(),[J("()=>__td.game.wave"),bs]); b.anh('tron_tran_3_boss')
    w=J("""()=>{const g=__td.game,b=g.bases[0],v=__td.view;for(let r=70;r<200;r+=8)for(let a=0;a<6.28;a+=.4){const x=b.x+Math.cos(a)*r,z=b.z+Math.sin(a)*r;/* chuột thật lệch điểm chọn dưới một ô: lấy chỗ mà xung quanh cũng đáp được */if(x>40&&[[0,0],[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]].every(([p,q])=>!g.rainPlan(x+p,z+q).err)&&!g.rainWhy(x,z)){H.cam(x,z,6);__td.frame(1/60);const s=v.toScreen(x,v.heightAt(x,z),z),e=document.elementFromPoint(s[0],s[1]);/* chỗ bấm phải là chiến trường, không nằm dưới thẻ hay bảng */if(e&&/^(gl|ov|wxTint)$/.test(e.id))return [x,z]}}return null}"""); b.ui(); q0=J("()=>__td.game.defs.length"); pg.keyboard.press('f'); p=man(*w); pg.mouse.click(p[0],p[1]); tua(4); q1=J("()=>__td.game.defs.length"); ok('[phím chuột] Mưa Thép Đổ Bộ: F rồi bấm trái, viện quân xuống',q1>q0,[q0,q1,w,pg.locator('#toast').inner_text()])
    J("()=>{__td.setManual(false);const g=__td.game;g.hitBase(g.bases[0],1e12);return 1}"); r=b.cho("()=>!document.querySelector('#end').hidden",15000); ok('mất căn cứ: màn kết quả hiện, bảng RTS không che',r and J("()=>{const r=document.querySelector('#again').getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e&&!!e.closest('#again')}")); b.anh('tron_tran_4_thua'); ok('màn kết quả phủ lên ô quân đoàn, bảng góc phải và cảnh báo',J("()=>['#rtGrp','#rtBR','#rtAl button'].every(s=>{const e=document.querySelector(s);if(!e)return 1;const r=e.getBoundingClientRect(),q=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !r.width||!!q.closest('#end')})"))
    pg.click('#again'); pg.wait_for_timeout(700)
    if pg.locator('#stChal').is_hidden(): pg.click('#goChal'); pg.wait_for_timeout(300)
    pg.click('#play'); pg.wait_for_timeout(900); J("()=>{__td.setManual(true);return 1}"); b.ui(); ok('[chuột] chơi lại: trận mới, chín nhóm trống, không còn lệnh cũ, tốc độ 1x',J("()=>{const g=__td.game;return g.wave<=1&&g.time<8&&!(g.rts?.ord||[]).length&&(g.rts?.grp||[]).every(q=>!q||!(q.size??q.length))&&document.querySelectorAll('#rtSpd [data-s=\"1\"].on,#rtSpd [data-s=\"1\"][aria-pressed=true]').length===1}"),J("()=>[__td.game.wave,__td.game.time,__td.game.rts?.ord.length]"))
    J("()=>{__td.setManual(false);return 1}"); pg.keyboard.press('p'); pg.wait_for_timeout(400); pg.click('#quit'); pg.wait_for_timeout(700)
    # sân tập, hướng dẫn, hồ sơ quái, hiệu ứng
    for nut,ten,kt in (('#sandBtn','Phòng thử',"()=>!!__td.game.sandbox"),('#tutBtn','Hướng dẫn tân thủ',"()=>!!__td.tut&&!document.body.classList.contains('rts')"),('#galBtn','Hồ sơ quái vật',"()=>!!(__td.demo&&__td.demo.gallery)"),('#demoBtn','Thử hiệu ứng',"()=>!!__td.demo")):
        J("()=>{const b=document.querySelector('#stChal');if(!b.hidden)document.querySelector('#stChal [data-back]').click();return 1}"); pg.click(nut); r=b.cho(kt,20000); pg.wait_for_timeout(900); b.anh('tron_tran_5_'+nut[1:])
        J("()=>{const v=(s)=>{const e=document.querySelector(s);return e&&e.offsetParent!==null?e:null};(v('#gExit')||v('#dExit')||document.querySelector('#quit')).click();return 1}"); v=b.cho("()=>!document.querySelector('#start').hidden",8000); ok(f'{ten}: mở được khi đang đặt RTS, thoát về sảnh',r and v,[r,v])
    chien_dich(b)
def chien_dich(b):
    pg,J,ok=b.pg,b.J,b.ok; rts=lambda: J("()=>document.body.classList.contains('rts')")
    # 03: chiến dịch màn một căn cứ + sương mù
    pg.click('#goCamp'); pg.wait_for_timeout(500); J("()=>{document.querySelector('#campTabs [data-ch=\"1\"]').click();return 1}"); pg.wait_for_timeout(300); pg.click('#campGrid [data-i="4"]'); pg.wait_for_timeout(600)
    if pg.locator('#campCmd [data-k=infantry]').count() and pg.locator('#campCmd [data-k=infantry]').is_visible(): pg.click('#campCmd [data-k=infantry]')
    pg.wait_for_function("()=>{const g=__td.game;return g.camp&&g.camp.id==='M05'}",timeout=60000); pg.wait_for_timeout(700)
    for _ in range(3): pg.keyboard.press('Escape'); pg.wait_for_timeout(400); pg.keyboard.press('Space'); pg.wait_for_timeout(500)
    b.cho("()=>__td.game.camp.phase!=='intro'",10000); J("()=>{__td.setManual(true);return 1}"); J(C.HJS); b.ui(); ok('[phím] vào màn M05 ở RTS: qua thoại, thẻ mặt trận theo màn',rts() and pg.locator('#rtFr [data-f]').count()>=2,pg.locator('#rtFr').inner_text().replace('\n',' | ')[:160]); b.anh('tron_tran_6_M05')
    N=J("""()=>{const g=__td.game,b=g.bases[0],F=__td.rts.FR;const A=H.put('xa_thu',b.x+30,b.z-20,6);g.grpSet(1,new Set(A));g.weather.now={id:'W01',phase:'active',t:60,until:1e9,wind:[1,0]};H.st(.4);return {A,bases:g.bases.length,wx:g.weather.id,the:[...document.querySelectorAll('#rtFr [data-f]')].filter(e=>!e.hidden).map(e=>e.dataset.f)}}"""); b.ui()
    ok('cảnh thử: một căn cứ, đang có sương mù',N['bases']==1 and N['wx']=='W01',N['wx']); cam=J("()=>[__td.view.cx,__td.view.cz,__td.view.zoom]"); xong=[]
    for f in N['the']:
        e=pg.locator(f'#rtFr [data-f="{f}"]'); r=e.bounding_box(); pg.keyboard.press('1'); pg.wait_for_timeout(80); pg.mouse.click(r['x']+30,r['y']+10,button='right'); pg.wait_for_timeout(180); q=J("(A)=>{const o=__td.game.rts.ord.find(o=>o.ids.includes(A[0]));return o?[o.k,/* lính thả thêm có thể đã nhập vào tổ có sẵn ở căn cứ, nên lệnh gồm cả người của tổ đó */A.every(i=>o.ids.includes(i))?6:0,Math.round(o.x),Math.round(o.z),o.ids.length]:null}",N['A']); xong.append([e.inner_text().split('\n')[0],q,pg.locator('#toast').inner_text().split('\n')[-1][:90]]); pg.wait_for_timeout(700)   # cách xa ra: hai lần 1 sát nhau là lệnh đưa camera tới quân đoàn
    cam2=J("()=>[__td.view.cx,__td.view.cz,__td.view.zoom]"); ok('[phím chuột] màn một căn cứ, sương mù: 1 rồi phải vào từng thẻ đều có lệnh hoặc lý do, camera đứng yên',all(x[1] and x[1][1]==6 or 'không' in x[2].lower() for x in xong) and cam==cam2,[xong,cam,cam2])
    # quái ngoài tầm nhìn trong sương không được lộ
    q=J("""()=>{const g=__td.game,b=g.bases[0];const V=g.map;let o=[];for(let i=0;i<6;i++){const m=H.mon('khuyen',__td.tune.CAMP_DATA[g.camp.mi].ox+850,b.z+(i-3)*8,1);m&&o.push(m)}H.st(.4);return {thay:o.filter(m=>m.seen).length,n:o.length}}"""); b.ui(); t=pg.locator('#rtFr').inner_text(); ok('sương mù: sáu quái ở xa chưa thấy thì thẻ không báo số',q['thay']==0 and '6 quái' not in t,[q,t.replace('\n',' | ')[:200]])
    # thắng một màn rồi sang chương 2
    J("()=>{__td.setManual(false);return 1}"); pg.keyboard.press('p'); pg.wait_for_timeout(300); pg.click('#quit'); pg.wait_for_timeout(700)
    if pg.locator('#campGrid').is_hidden(): pg.click('#goCamp'); pg.wait_for_timeout(400)
    pg.click('#campTabs [data-ch="2"]'); pg.wait_for_timeout(300); pg.click('#campGrid [data-i="6"]'); pg.wait_for_function("()=>{const g=__td.game;return g.camp&&g.camp.id==='M07'}",timeout=60000); ok('[chuột] sang Chương 2: vào M07, bố cục RTS, nhóm trống',rts() and J("()=>(__td.game.rts?.grp||[]).every(q=>!q||!(q.size??q.length))"))
def rieng(b):
    J=b.J; J("()=>{for(const k of Object.keys(localStorage))/^tdtt/.test(k)&&localStorage.removeItem(k);localStorage.setItem('tdtt_rtsbiet','1');localStorage.setItem('tdtt_camp',JSON.stringify({won:{M01:2,M02:1,M03:1,M04:1,M05:1,M06:1}}));return 1}"); mo_trang(b); chien_dich(b)
if __name__=='__main__': C.chay('Trọn trận RTS',rieng if 'chien_dich' in sys.argv else bai)   # thêm chữ chien_dich để chỉ chạy phần chiến dịch
