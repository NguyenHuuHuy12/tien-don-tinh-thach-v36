"""Xuất phim mở đầu ra MP4.
Chạy từ thư mục gốc của kho:  python3 -m http.server 8798  (để yên), rồi:  python3 tools/phim_mo_dau/xuat_phim.py
Tạo phim_mo_dau_1280.mp4 (bản đầy đủ) và ghi đè assets/phim/mo_dau.mp4 (bản 960x540 cho web). Cần playwright và ffmpeg."""
import subprocess, base64, os
from playwright.sync_api import sync_playwright
FPS = 30
HERE = os.path.dirname(os.path.abspath(__file__))
FULL = os.path.join(HERE, "phim_mo_dau_1280.mp4")
WEB = os.path.join(HERE, "..", "..", "assets", "phim", "mo_dau.mp4")
with sync_playwright() as p:
    br = p.chromium.launch()
    pg = br.new_page(viewport={"width": 1280, "height": 720})
    pg.goto("http://127.0.0.1:8798/tools/phim_mo_dau/phim.html?xuat")
    pg.wait_for_function("window.__intro && __intro.ready()", timeout=60000)
    pg.evaluate("document.fonts.ready")
    n = int(pg.evaluate("__intro.END") * FPS)
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                          FULL + ".tmp.mp4"], stdin=subprocess.PIPE)
    for k in range(n):
        d = pg.evaluate(f"(__intro.draw({k / FPS}), document.querySelector('#intro canvas').toDataURL('image/jpeg', 0.92))")
        ff.stdin.write(base64.b64decode(d.split(",")[1]))
    ff.stdin.close()
    assert ff.wait() == 0
    br.close()
os.replace(FULL + ".tmp.mp4", FULL)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", FULL, "-vf", "scale=960:540", "-c:v", "libx264", "-preset", "veryfast",
                "-crf", "28", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", WEB + ".tmp.mp4"], check=True)
os.replace(WEB + ".tmp.mp4", WEB)
print("xong:", n, "khung hình")
