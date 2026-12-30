import sys, subprocess, time
from playwright.sync_api import sync_playwright
glb = sys.argv[1]; tag = sys.argv[2]; typ = sys.argv[3]; poses = sys.argv[4].split(';')  # mỗi pose: tên=JSON(S)
views = sys.argv[5] if len(sys.argv) > 5 else 'q34'
V = {'front': (0, 8, 9, 1.4), 'q34': (38, 14, 9, 1.4), 'side': (90, 8, 9, 1.4), 'back': (180, 10, 9, 1.4), 'top': (20, 55, 9, 1.4), 'gtop': (30, 50, 12, 1.2), 'head': (20, 6, 3.2, 2.35), 'hand': (60, 10, 3.5, 1.2)}
srv = subprocess.Popen(['python3', '-m', 'http.server', '8765'], cwd='/home/claude/v36/src', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = br.new_page(viewport={'width': 1024, 'height': 1024}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
        pg.goto(f'http://127.0.0.1:8765/heroes/pose.html?glb={glb}&type={typ}'); pg.wait_for_function('window.ready===true', timeout=120000)
        for ps in poses:
            nm, js = ps.split('=', 1); pg.evaluate(f'pose({js})')
            for v in views.split(','):
                az, el, di, ty = V[v]; pg.evaluate(f'shot({az},{el},{di},{ty})')
                pg.locator('#c').screenshot(path=f'/home/claude/v36/shots/pz_{tag}_{nm}_{v}.png')
        print('lỗi:', errs[:4]); br.close()
finally: srv.terminate()
