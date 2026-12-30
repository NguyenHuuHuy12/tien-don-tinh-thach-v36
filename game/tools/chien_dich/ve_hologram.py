"""Vẽ bản đồ hologram của từng màn (cảnh hội thoại) từ dữ liệu địa hình thật: đường đồng mức, vách đá, sông lửa, hồ axit, cầu.
Ra assets/chien_dich/M0x-holo.webp, nền trong suốt.
Chạy: python3 -I tools/chien_dich/ve_hologram.py <thư mục gói thiết kế> <thư mục repo>"""
import sys, os, numpy as np, cv2
from PIL import Image
SRC, REPO = sys.argv[1:3]
W, H, K = 900, 600, 2
up = lambda a, i=cv2.INTER_LINEAR: cv2.resize(a.astype(np.float32), (W * K, H * K), interpolation=i)
for n in range(1, 7):
    d = os.path.join(SRC, "M%02d" % n)
    t = np.fromfile(os.path.join(d, "terrain.bin"), np.uint8).reshape(H, W)
    h = (np.fromfile(os.path.join(d, "height.bin"), np.uint8).reshape(H, W).astype(np.float32) - 32) / 3
    rgb, a = np.zeros((H * K, W * K, 3), np.float32), np.zeros((H * K, W * K), np.float32)
    def add(mask, col, al):
        global rgb, a
        m = np.clip(mask, 0, 1) * al
        rgb = rgb * (1 - m[..., None]) + np.array(col, np.float32) * m[..., None]
        a = a + m * (1 - a)
    soft = lambda m, s: cv2.GaussianBlur(up(m), (0, 0), s)
    # nền xanh rất mờ, đậm hơn ở chỗ cao
    hs = cv2.GaussianBlur(up(h), (0, 0), 5)
    base = np.clip((hs - hs.min()) / max(1e-3, np.percentile(hs, 99) - hs.min()), 0, 1)
    add(np.ones_like(a), (40, 150, 190), 0.10)
    add(base, (70, 205, 240), 0.30)
    # vách đá: mảng xanh có viền sáng
    rock = cv2.morphologyEx((t == 2).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    r = soft(rock, 1.6); add(r > 0.5, (60, 175, 215), 0.22)
    # đường đồng mức
    lv = np.floor(hs / 2.4)
    e = ((lv != np.roll(lv, 1, 0)) | (lv != np.roll(lv, 1, 1))).astype(np.float32); e[0] = 0; e[:, 0] = 0
    add(cv2.GaussianBlur(e, (0, 0), 1.0) * 1.9, (130, 236, 255), 0.85)
    ed = cv2.morphologyEx((r > 0.5).astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)).astype(np.float32)
    add(cv2.GaussianBlur(ed, (0, 0), 1.0) * 1.8, (205, 249, 255), 0.95)
    # rừng tinh thể: chấm; hồ axit; sông lửa có quầng; cầu sáng trắng
    f = np.zeros_like(a); f[::12, ::12] = 1; f = cv2.dilate(f, np.ones((3, 3), np.uint8)); add(f * (up((t == 4).astype(np.float32), cv2.INTER_NEAREST) > 0.5), (190, 130, 255), 0.8)
    ac = soft((t == 6), 1.6); add(ac, (70, 255, 190), 0.42)
    lv5 = (t == 5).astype(np.float32); add(soft(lv5, 11), (255, 120, 40), 0.55); add(soft(lv5, 1.6), (255, 176, 70), 0.95)
    add(soft((t == 7), 1.4), (255, 250, 235), 0.95)
    # mờ dần ra mép
    y, x = np.mgrid[0:H * K, 0:W * K]; q = np.minimum(np.minimum(x, W * K - x) / (W * K * 0.07), np.minimum(y, H * K - y) / (H * K * 0.09)); a = a * np.clip(q, 0, 1) ** 0.8
    out = np.dstack([np.clip(rgb / np.maximum(a, 1e-3)[..., None] * a[..., None] + rgb * 0, 0, 255), a * 255])
    out = cv2.resize(out, (720, 480), interpolation=cv2.INTER_AREA)
    c = out[..., :3]; al = np.maximum(out[..., 3:] / 255, 1e-3)
    im = Image.fromarray(np.dstack([np.clip(c, 0, 255), out[..., 3]]).astype(np.uint8), "RGBA")
    p = os.path.join(REPO, "assets", "chien_dich", "M%02d-holo.webp" % n); im.save(p, quality=62, alpha_quality=62, method=6); print(os.path.basename(p), os.path.getsize(p) // 1024, "KB")
