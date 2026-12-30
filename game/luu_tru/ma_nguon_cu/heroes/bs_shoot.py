import sys, subprocess, time
from playwright.sync_api import sync_playwright
tag = sys.argv[1]; poses = sys.argv[2].split(';'); views = sys.argv[3]; extra = sys.argv[4] if len(sys.argv) > 4 else ''
V = {'front': (0, 8, 9, 1.4, 0), 'q34': (38, 14, 9, 1.4, 0), 'side': (90, 8, 9, 1.4, 0), 'back': (180, 10, 9, 1.4, 0), 'top': (20, 55, 9, 1.4, 0), 'sh': (35, 12, 4.4, 2.2, .45), 'shf': (0, 10, 4.2, 2.2, .45), 'shs': (90, 8, 4.2, 2.2, 0)}
srv = subprocess.Popen(['python3', '-m', 'http.server', '8766'], cwd='/home/claude/v36/src', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = br.new_page(viewport={'width': 1024, 'height': 1024}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
        pg.goto(f'http://127.0.0.1:8766/heroes/bs_view.html?{extra}'); pg.wait_for_function('window.ready===true', timeout=120000)
        for ps in poses:
            nm, clip, t = ps.split(':'); pg.evaluate(f'setPose("{clip}",{t})')
            for v in views.split(','):
                az, el, di, ty, tx = V[v]; pg.evaluate(f'shot({az},{el},{di},{ty},{tx})')
                pg.locator('#c').screenshot(path=f'/home/claude/v36/shots/bs_{tag}_{nm}_{v}.png')
        print('lỗi:', errs[:4]); br.close()
finally: srv.terminate()
