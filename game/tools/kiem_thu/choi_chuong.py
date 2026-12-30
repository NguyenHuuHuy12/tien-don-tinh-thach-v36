"""Người chơi giả chơi các màn chiến dịch bằng đúng lệnh thật của game (thả quân, điều quân, đánh ổ, xây, chiêu F).
Dùng: python3 -I choi_chuong.py <chương 1|2> [màn trong chương: 1,2,3] [kiểu: 0 bình thường, 1 người mới] [tướng: infantry|artillery]
Biến BAN đổi thư mục game cần chơi (mặc định là kho này)."""
import sys, json, time, os
from playwright.sync_api import sync_playwright
import pathlib
HIEN=pathlib.Path(__file__).resolve().parent; GOC=HIEN.parents[1]
BAN=os.environ.get('BAN',str(GOC)); ch=int(sys.argv[1]); man=[int(x)-1 for x in (sys.argv[2] if len(sys.argv)>2 else '1,2,3,4,5,6').split(',')]; kieu=int(sys.argv[3]) if len(sys.argv)>3 else 0; tuong=sys.argv[4] if len(sys.argv)>4 else 'infantry'
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=br.new_page(viewport={'width':1000,'height':600}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)+' | '+(e.stack or '')[:900])); pg.on('console',lambda m:m.type=='error' and errs.append('console: '+m.text[:300]))
    pg.goto('file://'+BAN+'/kiem_thu.html?an',wait_until='commit'); pg.wait_for_function('window.__td!==undefined',timeout=600000); pg.mouse.click(600,300); pg.wait_for_timeout(500)
    def js(s,a=None): return pg.evaluate(s,a)
    def pick(i,cmd='infantry'):
        js("()=>{localStorage.setItem('tdtt_camp',JSON.stringify({all:1}));document.querySelector('#goCamp').click();return 1}"); pg.wait_for_timeout(150)
        js("(i)=>{document.querySelector('#campGrid [data-i=\"'+i+'\"]').click();return 1}",i); pg.wait_for_timeout(300)
        if i==5: js("(k)=>{document.querySelector('#campCmd [data-k='+k+']').click();return 1}",cmd); pg.wait_for_timeout(300)
    exec((HIEN/f'nguoi_choi_{ch}.py').read_text(encoding='utf-8'))
    for i in man:
        if ch==2: play2(6+i,k=kieu,cmd=tuong)
        else: play(i,k=kieu,cmd=tuong,mx=330)
    for e in errs[:6]: print('LỖI',e)
    print('số lỗi',len(errs)); br.close()
