"""Phần dùng chung của các bài thử chơi 3 người (chung_*.py): máy chủ tệp cục bộ, ba trang trong một trình duyệt, phòng mạng giả (phong_gia.js).
Không phải dịch vụ thật của claude.ai: chỉ kiểm được phần của game và cách nó chịu trễ, rung, rớt mạng."""
import os, sys, time, pathlib, json, threading, http.server, functools
GOC=pathlib.Path(__file__).resolve().parents[2]; BAN=os.environ.get('BAN',str(GOC)); ANH=os.environ.get('ANH','')
CO=dict(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
class Im(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
class Mc(http.server.ThreadingHTTPServer):
    def handle_error(s,*a): pass  # trang đóng hoặc tải lại giữa lúc nhận tệp
def may_chu():
    sv=Mc(('127.0.0.1',0),functools.partial(Im,directory=BAN)); threading.Thread(target=sv.serve_forever,daemon=True).start(); return f'http://127.0.0.1:{sv.server_address[1]}/kiem_thu.html?an'
class Bai:
    def __init__(s,ten): s.ten=ten; s.dat=0; s.hong=[]; s.t0=time.time(); s.loi=[]
    def ok(s,ten,dung,them=''):
        if dung: s.dat+=1
        else: s.hong.append(ten)
        print(('  đạt   ' if dung else '  HỎNG  ')+ten+(f'  · {them}' if them not in ('',None) else ''),flush=True); return bool(dung)
    def ket(s):
        s.ok('không có lỗi trang',not s.loi,s.loi[:3] or ''); print(f'{s.ten}: {s.dat} đạt, {len(s.hong)} hỏng, {time.time()-s.t0:.0f} giây',s.hong or ''); return 0 if not s.hong else 1
    def anh(s,pg,ten):
        if ANH: os.makedirs(ANH,exist_ok=True); pg.screenshot(path=f'{ANH}/{ten}.jpg',type='jpeg',quality=85,timeout=240000)
def cho_mo(pg,ve=False):
    pg.wait_for_function('window.__td!==undefined',timeout=600000); pg.evaluate("(ve)=>{localStorage.setItem('tdtt_rtsbiet','1');ve||__td.setManual(true);document.getElementById('intro')?.remove();return 1}",ve); return pg
def trang(br_ctx,url,b,ten,co=(1533,709),mang=None):
    """mở trang, chưa chờ tải xong: gọi cho_mo sau khi đã mở đủ các trang để chúng tải cùng lúc"""
    pg=br_ctx.new_page(); pg.set_viewport_size({'width':co[0],'height':co[1]}); pg.set_default_timeout(150000)
    pg.on('pageerror',lambda e:b.loi.append(ten+': '+str(e)[:200]+' @ '+' < '.join(l.strip()[:90] for l in (e.stack or '').split('\n')[1:4])))
    pg.on('console',lambda m:(m.type in('error',) and 'mo_dau' not in m.text and 'ERR_' not in m.text and b.loi.append(ten+' console: '+m.text[:200])))
    if mang: pg.add_init_script('window.__mang='+json.dumps(mang))
    pg.add_init_script(path=str(GOC/'tools/kiem_thu/phong_gia.js'))
    pg.goto(url,wait_until='commit'); return pg
# chạy trận không vẽ: vòng riêng gọi khKhung theo đồng hồ thật, tới chừng nào trang còn mở
CHAY="""()=>{if(window.__ch)return 0;let t=performance.now();window.__ch=setInterval(()=>{const n=performance.now(),s=(n-t)/1000;t=n;const C=__td.chung;if(C.KB.on&&!C.KB.trang&&__td.game.dd){const a=performance.now();C.khung(__td.game,s);window.__cpu=(window.__cpu||0)+performance.now()-a;const e=__td.game.events;(window.__ev||=[]).push(...e.map(q=>q.k));const E=e.splice(0).find(q=>q.k==='won'||q.k==='lost');E&&C.suKien(E)}},window.__kh||16);return 1}"""
