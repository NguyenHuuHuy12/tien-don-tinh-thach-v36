"""Mở bản chơi như một người chơi mới (trình duyệt trống, không có công cụ kiểm thử): ghi lại mọi tệp thiếu, mọi dòng lỗi, thử khóa Chương 2 và vào M07.
Dùng: python3 -I ban_web.py <đường dẫn index.html của bản chơi> [thư mục ảnh]"""
from playwright.sync_api import sync_playwright
import sys,json,pathlib
trang=sys.argv[1]; ra=pathlib.Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/ban_web'); ra.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'])
    pg=br.new_page(viewport={'width':1100,'height':640});errs=[];bad=[]; pg.set_default_timeout(200000)
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type=='error' and errs.append('console: '+m.text[:200])); pg.on('requestfailed',lambda r:bad.append(r.url[-80:]+' '+str(r.failure)))
    pg.goto('file://'+trang,wait_until='commit')
    pg.wait_for_function('window.__sanSang===true',timeout=300000); print('công cụ kiểm thử lộ ra ngoài:',pg.evaluate("()=>[typeof window.__td,typeof window.__KT,!!document.querySelector('#ktb')]"))
    pg.mouse.click(500,300); pg.wait_for_timeout(900)
    cl=lambda s: pg.evaluate("(s)=>{const e=document.querySelector(s);if(!e)return 'thiếu '+s;e.click();return 'ok'}",s)
    print('màn mới tinh:',cl('#goCamp')); pg.wait_for_timeout(700); pg.screenshot(path=str(ra/'web1.jpg'),quality=80,type='jpeg')
    print('khóa Chương 2 với người mới:',pg.evaluate("()=>{document.querySelector('#campTabs [data-ch=\"2\"]').click();return [...document.querySelectorAll('#campGrid [data-i]')].map(b=>b.disabled||b.classList.contains('lock'))}"))
    pg.evaluate("()=>{localStorage.setItem('tdtt_camp',JSON.stringify({won:{M01:1,M02:1,M03:1,M04:1,M05:1,M06:1}}))}"); pg.reload(wait_until='commit'); pg.wait_for_function('window.__sanSang===true',timeout=300000); pg.mouse.click(500,300); pg.wait_for_timeout(900)
    cl('#goCamp'); pg.wait_for_timeout(500); cl('#campTabs [data-ch="2"]'); pg.wait_for_timeout(500); print('vào M07:',cl('#campGrid [data-i="6"]'))
    pg.wait_for_function("()=>{const d=document.querySelector('#campDlg');return d&&!d.hidden}",timeout=240000); pg.wait_for_timeout(1500); pg.screenshot(path=str(ra/'web2.jpg'),quality=80,type='jpeg')
    for k in range(20):
        if pg.evaluate("()=>{const d=document.querySelector('#campDlg');return d.hidden||d.classList.contains('out')}"): break
        pg.keyboard.press('Space'); pg.wait_for_timeout(350)
    pg.wait_for_timeout(6000); pg.screenshot(path=str(ra/'web3.jpg'),quality=80,type='jpeg'); print('bảng nhiệm vụ:',pg.evaluate("()=>document.querySelector('#campObj')?.innerText.replace(/\\n+/g,' / ').slice(0,200)"))
    print('lỗi',errs[:5],'tệp thiếu',bad[:8]); br.close()
