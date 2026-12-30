"""Đi hết các bài hướng dẫn: mở từng bài, thử chỗ xây ở vòng vàng, làm các bài có đổi, chụp ảnh."""
import sys, os, pathlib, json
from playwright.sync_api import sync_playwright
ban, ra = sys.argv[1], pathlib.Path(sys.argv[2]); ra.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 1366, 'height': 768}); pg.set_default_timeout(300000); er = []
    pg.on('pageerror', lambda e: er.append(str(e) + ' ' + (e.stack or '')[:600])); pg.on('console', lambda m: m.type == 'error' and er.append('console: ' + m.text[:400]))
    # bài này bấm theo bộ phím bản gốc nên mặc định mở bố cục Cổ điển; BOCUC=rts để thử với bố cục mới
    pg.add_init_script("try{(localStorage.setItem('tdtt_bocuc','%s'),localStorage.setItem('tdtt_bocuc_v','1'));localStorage.setItem('tdtt_rtsbiet','1')}catch{}"%os.environ.get('BOCUC','co_dien'))
    pg.goto('file://' + ban, wait_until='commit'); pg.wait_for_function('window.__td!==undefined && window.__sanSang', timeout=600000)
    # máy đo không có card: khung 3D vẽ ở 40% cỡ cho nhanh (giao diện vẫn đủ nét); đặt NET=1 để vẽ đủ
    os.environ.get('NET') != '1' and pg.evaluate("()=>{const v=__td.view;v.resize(innerWidth,innerHeight,.4);return 1}")
    pg.mouse.click(683, 300); pg.wait_for_timeout(600); js = pg.evaluate
    js("()=>{document.querySelector('#tutBtn').click();return 1}"); pg.wait_for_function("()=>__td.tut&&__td.tut.game", timeout=120000); pg.wait_for_timeout(700)
    n = 0; het = []
    def shot(t): pg.wait_for_timeout(900); pg.screenshot(path=str(ra / (t + '.jpg')), type='jpeg', quality=84)
    def tin(): return js("()=>{const t=__td.tut,s=t.step||{},g=t.game;return {i:t.i,ch:s.ch,title:s.title,builds:s.builds||'',tasks:(s.tasks||[]).map(q=>q.t),txt:(document.querySelector('.coach,#coach,#tut')||document.body).innerText.slice(0,60)}}")
    for k in range(80):
        ok = js("(k)=>{try{__td.tut.go(k);return __td.tut&&__td.tut.i===k}catch(e){return String(e).slice(0,120)}}", k)
        if ok is not True: print('dừng ở', k, ok); break
        pg.wait_for_timeout(260); t = tin(); het.append(t['title'])
        extra = ''
        if t['builds']:
            q = js("""(b)=>{const t=__td.tut,g=t.game,s=t.step;let f=[];try{f=s.focus(t.ctx||t.s||t,0)||[]}catch(e){f=[{e:String(e).slice(0,80)}]}const v=f.find(q=>q.x!==undefined);return v?{x:v.x,z:v.z,r:v.r,spot:g.spot(b,v.x,v.z)||'được'}:{f:JSON.stringify(f).slice(0,120)}}""", t['builds'])
            extra = json.dumps(q, ensure_ascii=False)
            if q.get('spot') == 'được':
                js("([b,x,z])=>{const g=__td.tut.game;g.res=[9999,9999,9999];return g.build(b,x,z)}", [t['builds'], q['x'], q['z']])
                js("()=>{for(let i=0;i<30*14;i++)__td.step(1);return 1}")
        if t['title'] in ('Nhà Máy Khai Thác: thêm thợ mỏ', 'Nhà Lính', 'Giữ thợ và mỏ', 'Nhà Máy Lắp Ráp Titan', 'Bản đồ nhỏ và ba thẻ', 'Ba loại tài nguyên', 'Mỏ phụ') or k == 0: n += 1; shot(f'{k:02d}'); extra += ' [ảnh]' + (' thợ nhà máy: ' + str(js("()=>__td.tut?__td.tut.game.minerList().map(d=>[Math.round(d.x),Math.round(d.z),d.fac?1:0,d.mj]):0")) if t['builds'] == 'nha_khai_thac' else '')
        print(f"{k:2d} · {t['ch']} · {t['title']} · {len(t['tasks'])} việc {extra}", flush=True)
    print('lỗi', len(er), er[:4]); br.close()
