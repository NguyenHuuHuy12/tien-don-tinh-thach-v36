"""Chụp mặt đất từ trên xuống bằng bộ dựng của game trên bản sao riêng. python3 chup.py <game sao> <ô bắt đầu,…> <tên,…>"""
import sys, io, base64, time, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
src = open('/home/user/v425/tools/ban_do_c2/ve_anh.py').read(); JS = src.split('JS = r"""')[1].split('"""')[0]
goc, O, T = sys.argv[1], [int(t) for t in sys.argv[2].split(",")], sys.argv[3].split(","); K = 2
with sync_playwright() as p:
    br = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]); pg = br.new_page(viewport={"width": 640, "height": 400}); er = []; pg.on("pageerror", lambda e: er.append(str(e)[:300]))
    t = time.time(); pg.goto("file://" + goc + "/kiem_thu.html?an", wait_until="commit"); pg.wait_for_function("window.__td!==undefined", timeout=500000)
    pg.evaluate("async()=>{__td.setManual(true);await __td.world(2);__td.frame(1/60);return 1}"); print("mở", round(time.time() - t), flush=True)
    for o, n in zip(O, T):
        im = Image.open(io.BytesIO(base64.b64decode(pg.evaluate(JS, [o * 900, K]).split(",")[1]))).convert("RGB"); im.save(f"ra/tren_{n}.png"); print(n, round(time.time() - t), er[:2], flush=True)
    br.close()
