"""Ba máy cùng một trận, ba người chơi giả bấm lệnh ngẫu nhiên, mạng trễ và rung: tổng kiểm của ba máy phải trùng nhau ở mọi mốc.
Dùng: python3 tools/kiem_thu/chung_lech.py [bản đồ] [giây trận] [hạt] [nhanh]   (nhanh: tua thời gian của trang lên bấy nhiêu lần)"""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
from chung_chung import *
from playwright.sync_api import sync_playwright
BD=sys.argv[1] if len(sys.argv)>1 else 'L01+L04'; GIAY=int(sys.argv[2]) if len(sys.argv)>2 else 300; HAT=int(sys.argv[3]) if len(sys.argv)>3 else 1; NH=float(sys.argv[4]) if len(sys.argv)>4 else 3
b=Bai('chung_lech'); url=may_chu()
TUA="(()=>{const p=performance.now.bind(performance),t=p();performance.now=()=>t+(p()-t)*%g})()"%NH
with sync_playwright() as p:
    br=p.chromium.launch(**CO); cx=br.new_context(); cx.add_init_script(TUA); P=[trang(cx,url,b,f'máy {i+1}',mang={'tre':15,'rung':25,'mat':.03}) for i in range(3)]
    A,B,C=P
    A.evaluate("(m)=>localStorage.setItem('tdtt_cap',m)",BD); A.reload(wait_until='commit')
    for q in P: cho_mo(q)
    print('mở xong',round(time.time()-b.t0),flush=True)
    A.click('#goChung'); A.fill('#phTen','Một'); A.click('#phTao'); A.wait_for_selector('#phSanh'); A.wait_for_timeout(300); ma=A.inner_text('#phMaSo')
    for q,t in((B,'Hai'),(C,'Ba')): q.click('#goChung'); q.fill('#phTen',t); q.fill('#phMa',ma); q.click('#phVao button'); q.wait_for_selector('#phSanh'); q.click('.cmd-card.inf') if q is C else q.click('.cmd-card.eng'); q.click('#play'); q.wait_for_timeout(400)
    A.wait_for_function("()=>!document.getElementById('play').disabled"); b.ok('ba người vào phòng, sẵn sàng, chủ phòng bấm được',A.locator('#phGhe .san').count()==3); A.click('#play')
    for q in P: q.wait_for_function("()=>!document.getElementById('hud').hidden&&__td.chung.KB.on",timeout=90000)
    b.ok('cả ba vào đúng bản đồ',all(q.evaluate("()=>__td.game.data.tt")==BD for q in P))
    for i,q in enumerate(P):
        q.evaluate("()=>{const D=__td.game.dd;D.kho=D.kho.map(()=>[60000,60000,60000]);__td.game.timeToWave=40;return 1}"); q.add_script_tag(path=str(GOC/'tools/kiem_thu/chung_bot.js'))
    for i,q in enumerate(P): q.evaluate("(h)=>{const f=__bot(h);window.__bt=setInterval(f,70);return 1}",HAT*10+i); q.evaluate(CHAY)
    t0=time.time(); cu=0; lech0=None
    while True:
        A.wait_for_timeout(4000); S=[q.evaluate("()=>{const K=__td.chung.KB,g=__td.game;return K.on?{x:K.x,T:K.T,tre:K.tre,hut:K.dem.hut,lech:K.dem.lech,chup:K.dem.chup,lenh:K.dem.lenh,t:Math.round(g.time),dot:g.wave,q:[0,1,2].map(p=>g.defs.filter(d=>d.pl===p).length),qu:g.mons.length,st:g.state,max:__mang.max,qua:__mang.qua}:{st:'tắt',t:0,lech:0}}") for q in P]
        if time.time()-cu>14: cu=time.time(); print(round(time.time()-t0),S,flush=True)
        if b.loi or any(s['lech'] for s in S) or S[0]['t']>=GIAY or any(s['st']!='play' for s in S) or time.time()-t0>GIAY/NH*3+60: break
    for q in P: q.evaluate("()=>clearInterval(__bt)")
    A.wait_for_timeout(1500); TK=[q.evaluate("()=>[...(__td.chung.KB.tk||[])]") for q in P]; D=[dict(map(tuple,t)) for t in TK]; ch=sorted(set(D[0])&set(D[1])&set(D[2])); sai=[k for k in ch if len({d[k] for d in D})>1]
    b.ok('tổng kiểm ba máy trùng nhau',ch and not sai,f'{len(ch)} mốc cuối so được, sai {sai[:3]}, tới lượt {ch[-1] if ch else 0}'); b.ok('chủ phòng không thấy máy nào lệch',S[0]['lech']==0,S[0]['lech'])
    b.ok('không bản ghi nào quá 4 KiB',all(s.get('qua',0)==0 for s in S),[s.get('max') for s in S])
    for i,q in enumerate(P): e=q.evaluate("()=>window.__botLoi||[]"); b.ok(f'máy {i+1}: bot không gặp lỗi',not e,e[:3] or q.evaluate("()=>Object.entries(__dem).map(([k,v])=>k+':'+v[1]+'/'+v[0]).join(' ')"))
    r=b.ket(); br.close(); sys.exit(r)
