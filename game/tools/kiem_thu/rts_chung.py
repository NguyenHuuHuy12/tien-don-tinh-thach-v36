"""Phần dùng chung của các bài thử lối chơi RTS (rts_*.py): mở trang, đếm đạt/hỏng, vài hàm dựng cảnh.
Mỗi bài chạy riêng:  python3 -I tools/kiem_thu/rts_giao_dien.py   (BAN=<thư mục game> để thử bản khác, ANH=<thư mục> để lưu ảnh)
Quy ước ghi kết quả: [chuột phím] là thao tác thật trên trang; [nội bộ] là gọi hàm trong trận qua __td ở trang kiem_thu.html (không có trong bản chơi)."""
import os, sys, time, pathlib, json
GOC=pathlib.Path(__file__).resolve().parents[2]
BAN=os.environ.get('BAN',str(GOC)); ANH=os.environ.get('ANH','')
CO=dict(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
HJS=r"""()=>{window.H={g:()=>__td.game,
 put(t,x,z,n=1){const g=__td.game,o=[];for(let i=0;i<n;i++){const p=g.map.nearestOk(x+(i%5)*9,z+Math.floor(i/5)*9,2,30);const d=g.spawnDef(t,p[0],p[1]);d&&o.push(d.id)}return o},
 st(s){const g=__td.game;for(let i=0;i<s*30;i++){g.step(1/30);g.frStep&&g.frStep()}},d:(id)=>__td.game.defs.find(d=>d.id===id),
 clear(){const g=__td.game;for(const m of g.mons)if(!m.den)m.hp=0;for(const d of g.defs)if(d.type!=='tho_mo')d.hp=0;g.queue=[];g.step(1/30);g.events.length=0;if(g.rts)g.rts.ord=[]},
 mon(t,x,z,sl){const g=__td.game;const m=g.spawnMon(t,x,z,0,1,1);if(m&&sl){m.ttSlowK=0;m.ttSlowU=1e12}return m},
 scr(id){const g=__td.game,v=__td.view,d=g.defs.find(d=>d.id===id)||g.mons.find(m=>m.id===id)||g.works.find(m=>m.id===id);return v.toScreen(d.x,v.heightAt(d.x,d.z)+(d.alt||0)+1.5,d.z)},
 cam(x,z,k){const v=__td.view;v.cx=x;v.cz=z;k&&(v.zoom=k);return 1},
 far(ids,x,z){return Math.max(...ids.map(i=>H.d(i)).filter(Boolean).map(d=>Math.hypot(d.x-x,d.z-z)))},
 k(id){const g=__td.game,d=H.d(id),q=d&&d.rt&&g.rts.ord.find(o=>o.id===d.rt);return q?q.k:''}};return 1}"""
class Bai:
    def __init__(s,pg,ten): s.pg=pg; s.ten=ten; s.dat=0; s.hong=[]; s.t0=time.time()
    def J(s,js,*a): return s.pg.evaluate(js,*a)
    def ok(s,ten,dung,them=''):
        if dung: s.dat+=1
        else: s.hong.append(ten)
        print(('  đạt   ' if dung else '  HỎNG  ')+ten+(f'  · {them}' if them!='' and them is not None else ''),flush=True); return bool(dung)
    def anh(s,ten):
        if ANH: os.makedirs(ANH,exist_ok=True); s.pg.screenshot(path=f'{ANH}/{ten}.jpg',type='jpeg',quality=85,timeout=240000)
    def ui(s): s.J("()=>{__td.frame(1/60);__td.updateUI();__td.drawMini();return 1}")
    def cho(s,js,ms=20000):
        try: s.pg.wait_for_function(js,timeout=ms); return True
        except Exception: return False
    def moi(s,man=10):
        """vào trận Thử thách mới, dừng đồng hồ đợt, nạp hàm dựng cảnh"""
        s.J(HJS); s.J("()=>{localStorage.setItem('tdtt_rtsbiet','1');document.getElementById('rtHello')?.remove();return 1}"); s.J("(n)=>{__td.start(n);const g=__td.game;g.timeToWave=9999;g.res=[9000,9000,9000];__td.frame(1/60);return 1}",man)
        if s.pg.locator('#hud').is_hidden(): s.pg.wait_for_timeout(300)
    def ket(s):
        print(f'{s.ten}: {s.dat} đạt, {len(s.hong)} hỏng, {time.time()-s.t0:.0f} giây',s.hong or ''); return not s.hong
def chay(ten,bai,co=(1366,768)):
    """bai(b): thân bài. Trả mã lỗi cho dòng lệnh"""
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        br=p.chromium.launch(**CO); pg=br.new_page(viewport={'width':co[0],'height':co[1]}); pg.set_default_timeout(120000); loi=[]; pg.on('pageerror',lambda e:loi.append(str(e)[:160]+' @ '+' < '.join(l.strip()[:90] for l in (e.stack or '').split('\n')[1:5])))
        pg.goto('file://'+BAN+'/kiem_thu.html?an',wait_until='commit'); pg.wait_for_function('window.__td!==undefined',timeout=600000); pg.mouse.click(600,300); pg.wait_for_timeout(200)
        b=Bai(pg,ten); bai(b); b.ok('không có lỗi trang',not loi,loi[:2] or ''); r=b.ket(); br.close(); sys.exit(0 if r else 1)
