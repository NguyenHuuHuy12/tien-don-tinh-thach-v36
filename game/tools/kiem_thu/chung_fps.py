"""Trận chung tốn thêm bao nhiêu thời gian bộ xử lý mỗi khung so với chơi một mình cùng một trận, và lượng dữ liệu gửi đi.
Máy 1 vẽ thật (kết xuất phần mềm, chỉ thời gian bộ xử lý là đáng tin), máy 2 và 3 chạy không vẽ. Dùng: python3 tools/kiem_thu/chung_fps.py [bản đồ] [giây chơi trước khi đo]"""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
from chung_chung import *
from playwright.sync_api import sync_playwright
BD=sys.argv[1] if len(sys.argv)>1 else 'L01+L04'; GIAY=int(sys.argv[2]) if len(sys.argv)>2 else 40
b=Bai('chung_fps'); url=may_chu(); BOT=str(GOC/'tools/kiem_thu/chung_bot.js')
DO="""async(n)=>{const g=()=>__td.game,L=[],S=[];const p0=Object.getPrototypeOf(g()).step;let b=0;Object.getPrototypeOf(g()).step=function(d){const a=performance.now();const r=p0.call(this,d);b+=performance.now()-a;return r};
 for(let i=0;i<n;i++){b=0;const t=performance.now();__td.frame(1/60);L.push(performance.now()-t);S.push(b);await new Promise(ok=>setTimeout(ok,4))}
 Object.getPrototypeOf(g()).step=p0;const q=(A,p)=>{const B=A.slice().sort((x,y)=>x-y);return +B[Math.min(B.length-1,Math.floor(B.length*p))].toFixed(2)};
 return {rieng:q(L.map((v,i)=>v-S[i]),.5),khung:[q(L,.5),q(L,.95)],moPhong:[q(S,.5),q(S,.95)],quan:g().defs.length,quai:g().mons.length}}"""
with sync_playwright() as p:
    br=p.chromium.launch(**CO); cx=br.new_context(); P=[trang(cx,url,b,f'máy {i+1}',mang={'tre':40,'rung':20}) for i in range(3)]; A,B,C=P
    A.evaluate("(m)=>localStorage.setItem('tdtt_cap',m)",BD); A.reload(wait_until='commit')
    for q in P: cho_mo(q)
    A.click('#goChung'); A.fill('#phTen','Một'); A.click('#phTao'); A.wait_for_selector('#phSanh'); A.wait_for_timeout(300); ma=A.inner_text('#phMaSo')
    for q,t in((B,'Hai'),(C,'Ba')): q.click('#goChung'); q.fill('#phTen',t); q.fill('#phMa',ma); q.click('#phVao button'); q.wait_for_selector('#phSanh'); q.click('#play'); q.wait_for_timeout(400)
    A.wait_for_function("()=>!document.getElementById('play').disabled"); A.click('#play')
    for q in P: q.wait_for_function("()=>!document.getElementById('hud').hidden&&__td.chung.KB.on",timeout=90000)
    for i,q in enumerate(P): q.evaluate("()=>{const D=__td.game.dd;D.kho=D.kho.map(()=>[60000,60000,60000]);return 1}"); q.add_script_tag(path=BOT); q.evaluate("(h)=>{const f=__bot(h);window.__bt=setInterval(f,350);return 1}",70+i); q.evaluate(CHAY)
    A.wait_for_timeout(GIAY*1000); m0=A.evaluate("()=>[__mang.n,__mang.b,performance.now()]"); A.wait_for_timeout(5000); m1=[q.evaluate("()=>[__mang.n,__mang.b,performance.now(),__mang.max,__mang.qua]") for q in P]
    print('  máy giữ nhịp gửi',round((m1[0][1]-m0[1])/(m1[0][2]-m0[2])*1000/1024,1),'KB mỗi giây,',round((m1[0][0]-m0[0])/(m1[0][2]-m0[2])*1000,1),'gói mỗi giây; gói lớn nhất',[m[3] for m in m1],'byte')
    for q in P: q.evaluate("()=>clearInterval(window.__bt)")
    A.set_viewport_size({'width':640,'height':360}); A.evaluate("()=>{clearInterval(window.__ch);window.__ch=0;for(let i=0;i<2;i++)__td.frame(1/60);return 1}"); k=[]
    A.evaluate(DO,40); s=[]
    for v in range(6):
        on=v%2==0; A.evaluate("(on)=>{__td.chung.KB.on=on;return 1}",on); a=A.evaluate(DO,40); (k if on else s).append(a); print('  trận chung    ' if on else '  tắt phần mạng ',a,flush=True)
    A.evaluate("()=>{__td.chung.KB.on=true;return 1}")
    r=A.evaluate("""()=>{const C=__td.chung,g=__td.game;const d=(f,n)=>{const t=performance.now();for(let i=0;i<n;i++)f();return +((performance.now()-t)/n).toFixed(3)};return {tongKiem:d(()=>C.tong(g),20),nhipMang:d(()=>C.nhip(),50),bangDongDoi:d(()=>C.xem(),50)}}"""); print('  từng phần (ms một lần gọi):',r)
    b.ok('tổng kiểm (mỗi giây một lần) dưới 4 ms, nhịp mạng dưới 1 ms',r['tongKiem']<4 and r['nhipMang']<1,r)
    kc=min(x['rieng'] for x in k); mm=min(x['rieng'] for x in s); b.ok('phần thêm của trận chung mỗi khung (đã trừ mô phỏng) dưới 1 ms',kc-mm<1,[kc,mm])
    r=b.ket(); br.close(); sys.exit(r)
