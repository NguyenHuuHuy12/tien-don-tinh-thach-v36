import sys, subprocess, time, base64, os, json
from playwright.sync_api import sync_playwright
FPS = 24; W = 900
SEG = [  # tên, clip, giây, lửa(từ,tới), camera(t)->(az,el,dist,ty)
  ('quay', 'dung_yen', 6.0, None, 'lambda u:(u*360,8,10.5,1.38)'),
  ('giosung', 'gio_sung', 3.6, (.95, 2.75), 'lambda u:(28+u*14,9,10.5,1.3)'),
  ('xoay', 'xoay_than', 4.0, (.5, 3.5), 'lambda u:(15,22,11,1.3)'),
  ('dibo', 'di_bo', 1.25 * 3, None, 'lambda u:(62-u*20,8,10.5,1.35)'),
  ('chay', 'chay', .72 * 5, None, 'lambda u:(70-u*25,8,10.5,1.3)'),
]
port = int(sys.argv[2]); ids = [int(x) for x in sys.argv[1].split(',')]
srv = subprocess.Popen(['python3', '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd='/home/claude/v36/src/heroes/hd', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = br.new_page(viewport={'width': W, 'height': W}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        pg.goto(f'http://127.0.0.1:{port}/view.html?glb=out/inferno_hd_mo.glb&w={W}&h={W}'); pg.wait_for_function('window.ready===true', timeout=600000)
        for i in ids:
            nm, clip, dur, fire, cam = SEG[i]; cam = eval(cam); d = f'vid/{i}_{nm}'; os.makedirs(d, exist_ok=True)
            N = round(dur * FPS); clipT = pg.evaluate(f'info.clips.find(c=>c[0]=="{clip}")[1]')
            for f in range(N):
                t = f / FPS; az, el, di, ty = cam(f / N); tc = t % clipT; fo = bool(fire and fire[0] <= tc <= fire[1])
                pg.evaluate(f'setView({az},{el},{di},{ty})')
                data = pg.evaluate(f'frame("{clip}",{tc},{"true" if fo else "false"})')
                open(f'{d}/{f:04d}.jpg', 'wb').write(base64.b64decode(data.split(',')[1]))
            print('xong', nm, N, flush=True)
        print('lỗi:', errs[:3]); br.close()
finally: srv.terminate()
