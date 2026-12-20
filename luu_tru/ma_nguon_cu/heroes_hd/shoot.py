import sys, subprocess, time, json, base64
from playwright.sync_api import sync_playwright
glb, tag, spec = sys.argv[1], sys.argv[2], sys.argv[3]   # spec: view@clip@t@fire;...  view = az,el,dist,ty,ortho,half
W = int(sys.argv[4]) if len(sys.argv) > 4 else 900
srv = subprocess.Popen(['python3', '-m', 'http.server', '8791', '--bind', '127.0.0.1'], cwd='/home/claude/v36/src/heroes/hd', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = br.new_page(viewport={'width': W, 'height': W}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
        pg.goto(f'http://127.0.0.1:8791/view.html?glb={glb}&w={W}&h={W}{__import__('os').environ.get('QS','')}'); pg.wait_for_function('window.ready===true', timeout=600000)
        print(pg.evaluate('info'))
        for i, it in enumerate(spec.split(';')):
            v, clip, t, fire = (it.split('@') + ['', '0', '0'])[:4]
            a = [float(x) for x in v.split(',')]
            pg.evaluate(f'setView({a[0]},{a[1]},{a[2] if len(a)>2 else 9},{a[3] if len(a)>3 else 1.35},{"true" if len(a)>4 and a[4] else "false"},{a[5] if len(a)>5 else 1.6})')
            t0 = time.time(); d = pg.evaluate(f'frame({json.dumps(clip or None)},{float(t)},{ "true" if fire=="1" else "false"})')
            open(f'shots/{tag}_{i}.jpg', 'wb').write(base64.b64decode(d.split(',')[1])); print(i, round(time.time() - t0, 2), 's')
        print('lỗi:', errs[:4]); br.close()
finally: srv.terminate()
