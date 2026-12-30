"""Mở bản chơi (không có công cụ kiểm thử) như người chơi mới: Thử thách, chọn bản đồ bằng chuột, vào trận, chơi vài giây; rồi một trận ngẫu nhiên và Phòng thử. Ghi mọi tệp thiếu, mọi dòng lỗi.
Dùng: python3 tools/kiem_thu/ban_web_tt.py <đường dẫn index.html của bản chơi> [thư mục ảnh]"""
import sys, pathlib
from playwright.sync_api import sync_playwright
ra = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else '/tmp/ban_web_tt'); ra.mkdir(parents=True, exist_ok=True); er = []; bad = []
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']); pg = br.new_page(viewport={'width': 1280, 'height': 640}); pg.set_default_timeout(280000)
    pg.on('pageerror', lambda e: er.append(str(e)[:300])); pg.on('console', lambda m: m.type == 'error' and er.append('console: ' + m.text[:200])); pg.on('requestfailed', lambda r: 'mo_dau' in r.url or bad.append(r.url[-80:]))
    A = lambda t: pg.screenshot(path=str(ra / (t + '.jpg')), type='jpeg', quality=82)
    pg.goto('file://' + sys.argv[1], wait_until='commit'); pg.wait_for_function('window.__sanSang===true')
    print('công cụ kiểm thử lộ ra ngoài:', pg.evaluate("()=>[typeof window.__td,typeof window.__KT,!!document.querySelector('#ktb')]"))
    pg.evaluate("()=>{localStorage.setItem('tdtt_rtsbiet','1');document.getElementById('intro')?.remove();return 1}"); pg.wait_for_timeout(400)
    pg.click('#goChal'); pg.wait_for_timeout(500); A('sanh'); pg.click('#mapBtn'); pg.wait_for_timeout(1200); A('bang'); pg.click('#mapList [data-m="L06"]'); pg.wait_for_timeout(500); print('đã chọn:', pg.inner_text('#mapBtn').replace('\n', ' '))
    pg.click('#play'); pg.wait_for_function("()=>!document.getElementById('hud').hidden"); pg.wait_for_timeout(12000); A('tran'); print('lời báo:', pg.inner_text('#toast')[:120])
    pg.keyboard.press('m'); pg.wait_for_timeout(5000); A('ban_do'); print('bản đồ chiến thuật mở:', pg.evaluate("()=>{const e=document.getElementById('tmTt');return !!e&&e.offsetWidth>0}"))
    # ngẫu nhiên trên trang mới mở
    pg.evaluate("()=>{localStorage.removeItem('tdtt_map');return 1}"); pg.reload(wait_until='commit'); pg.wait_for_function('window.__sanSang===true'); pg.evaluate("()=>{document.getElementById('intro')?.remove();return 1}"); pg.wait_for_timeout(300)
    pg.click('#goChal'); pg.wait_for_timeout(300); pg.click('#play'); pg.wait_for_function("()=>!document.getElementById('hud').hidden"); pg.wait_for_timeout(6000); A('ngau_nhien'); print('ngẫu nhiên:', pg.inner_text('#toast')[:120])
    print('lỗi', er[:5], 'tệp thiếu', bad[:8]); br.close(); sys.exit(1 if er or bad else 0)
