#!/usr/bin/env python3
"""Tạo ảnh vật liệu mặt đất (ghép vòng được) cho góc nhìn phối cảnh.
Mỗi vật liệu: <ten>_m.webp = màu (sRGB), <ten>_n.webp = pháp tuyến xy (RG) và độ cao (B).
Chạy: python3 tools/mat_dat/tao_vat_lieu.py <thư mục xem thử>   -> ghi data/ban_do/vatlieu.js
Mọi hoa văn sinh bằng công thức với hạt giống cố định, không dùng ảnh của bên thứ ba."""
import sys, os, io, base64, numpy as np
from scipy import ndimage as nd
from PIL import Image
N = 1024
R = np.random.default_rng(93)
Y, X = np.mgrid[0:N, 0:N].astype(np.float32)
W = 'wrap'

def nhieu(k, seed, ky=None):
    """nhiễu mịn lặp vòng, k ô trên một cạnh"""
    r = np.random.default_rng(seed); ky = ky or k
    g = r.random((ky, k)).astype(np.float32)
    return nd.map_coordinates(g, [Y * ky / N, X * k / N], order=3, mode='grid-wrap')

def fbm(k, seed, n=5, g=0.5, ky=None):
    s = 0; a = 1; t = 0
    for i in range(n):
        s = s + a * nhieu(k << i, seed + i * 17, (ky << i) if ky else None); t += a; a *= g
    return s / t

def chuan(a, lo=1, hi=99):
    p, q = np.percentile(a, [lo, hi]); return np.clip((a - p) / (q - p + 1e-9), 0, 1)

def mem(a, s): return nd.gaussian_filter(a, s, mode=W)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def da(H, M, C, n, r0, r1, seed, mu=2.0, cao=0.55, vui=0.35, tron=0.25, det=1.0, dai=0.62, xoay=6.283):
    """rải n viên đá góc cạnh lên trường cao H; M: mặt nạ đá, C: sắc riêng từng viên"""
    r = np.random.default_rng(seed)
    rad = r0 + (r1 - r0) * r.random(n) ** mu
    rad = -np.sort(-rad)                                     # viên to trước, viên nhỏ nằm trên
    for i in range(n):
        q = rad[i]; m = int(q * 1.7) + 2
        cx, cy = r.random(2) * N; ix, iy = int(cx), int(cy)
        yy, xx = np.mgrid[-m:m + 1, -m:m + 1].astype(np.float32); xx -= cx - ix; yy -= cy - iy
        a = r.random() * xoay; c, s = np.cos(a), np.sin(a); e = dai + (1 - dai) * r.random()
        u = (xx * c + yy * s) / q; v = (-xx * s + yy * c) / (q * e)
        k = r.integers(5, 9); th = np.sort(r.random(k) * 6.283)
        # khối lồi: giao của các mặt nghiêng, đỉnh phẳng nhẹ
        h = np.full_like(u, 0.75 + 0.25 * r.random()) + (u * (r.random() - .5) + v * (r.random() - .5)) * 0.5
        for t in th: h = np.minimum(h, (1 - (u * np.cos(t) + v * np.sin(t)) / (0.72 + 0.28 * r.random())) * (1.0 + r.random()))
        h = h * (1 - tron) + tron * np.sqrt(np.clip(1 - u * u - v * v, 0, 1)) - vui * r.random()
        h = np.minimum(h, (1.55 - np.hypot(u, v * e)) * 2.2)
        on = h > 0
        if not on.any(): continue
        jy = (np.arange(iy - m, iy + m + 1) % N)[:, None]; jx = (np.arange(ix - m, ix + m + 1) % N)[None, :]
        base = H[jy, jx]; lo = np.median(base[on]) * 0.6 + base[on].min() * 0.4
        z = lo + h * q * cao
        up = on & (z > base)
        base[up] = z[up]; H[jy, jx] = base
        t = M[jy, jx]; t[up] = np.clip(h[up] * 6, 0, 1) * det; M[jy, jx] = t
        t = C[jy, jx]; t[up] = r.random(); C[jy, jx] = t
    return H

def phap(H, k):
    gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) * 0.5 * k; gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) * 0.5 * k
    l = np.sqrt(gx * gx + gy * gy + 1); return -gx / l, -gy / l, 1 / l

def khe(H, s, k):
    """khe lõm tối đi (che khuất cục bộ): so độ cao với trung bình quanh nó"""
    return np.clip((mem(H, s) - H) * k, -1, 1)

def rgb(*c): return np.array(c, np.float32) / 255
def tron_mau(a, b, t): return a * (1 - t[..., None]) + b * t[..., None]

RA = {}
def xuat(ten, mau, H, k):
    nx, ny, nz = phap(H, k)
    h = chuan(H, 0.5, 99.5)
    m = np.clip(mau, 0, 1)
    RA[ten] = (m, nx, ny, nz, h)

# ---------------------------------------------------------------- 1. đất đá xám nâu, sỏi rải
def dat():
    big = fbm(4, 11, 4); mid = fbm(14, 31, 5); fine = fbm(96, 51, 3)
    go = 1 - np.abs(fbm(20, 71, 5) - 0.5) * 4                            # gờ đất lật
    H = big * 18 + mid * 20 + np.clip(go, 0, 1) * 6 + fine * 4.5
    for i in range(14):                                                   # vệt bánh xe, vệt kéo ngắn
        a = R.random() * 6.283; cx, cy = R.random(2) * N; L = 50 + R.random() * 90
        dx = (X - cx + N / 2) % N - N / 2; dy = (Y - cy + N / 2) % N - N / 2
        u = dx * np.cos(a) + dy * np.sin(a); v = -dx * np.sin(a) + dy * np.cos(a) + 8 * np.sin(u / 37)
        H -= np.exp(-(v / 5) ** 2) * np.exp(-(u / L) ** 4) * 3.4 * (0.4 + mid)
    M = np.zeros((N, N), np.float32); C = np.zeros_like(M) + .5
    da(H, M, C, 2600, 5, 17, 100, 1.5, 0.34, 0.5, 0.35, 0.0)               # cục đất, cùng màu đất
    da(H, M, C, 90, 10, 26, 101, 1.6, 0.45, 0.45)
    da(H, M, C, 1300, 4, 11, 102, 2.0, 0.6, 0.4)
    da(H, M, C, 9000, 1.7, 4.8, 103, 2.0, 0.75, 0.3)
    dust = ss(0.42, 0.72, fbm(5, 201, 5)); damp = ss(0.46, 0.7, fbm(7, 221, 5))
    c = tron_mau(rgb(84, 77, 69), rgb(124, 115, 103), chuan(mid) * 0.6 + fine * 0.4)
    c = tron_mau(c, rgb(150, 141, 128), dust * 0.5)
    c = tron_mau(c, rgb(50, 46, 43), damp * 0.5)
    st = tron_mau(rgb(86, 84, 83), rgb(160, 154, 145), C)
    st = tron_mau(st, rgb(120, 98, 80), ss(0.86, 0.9, np.modf(C * 7.3)[0]) * 0.7)
    c = tron_mau(c, st, M * 0.85)
    ao = khe(H, 6, 0.17); c = c * (1 - 0.7 * np.clip(ao, 0, 1) + 0.26 * np.clip(-ao, 0, 1))[..., None]
    c = c * (0.93 + 0.14 * np.random.default_rng(5).random((N, N)))[..., None]
    xuat('dat', c, H, 0.42)

# ---------------------------------------------------------------- 2. sỏi đá vụn dày
def soi():
    H = fbm(6, 311, 4) * 26 + fbm(48, 331, 3) * 5
    M = np.zeros((N, N), np.float32); C = np.zeros_like(M) + .5
    da(H, M, C, 170, 20, 46, 401, 1.5, 0.5, 0.35)
    da(H, M, C, 1500, 8, 20, 402, 1.8, 0.6, 0.35)
    da(H, M, C, 9000, 2.4, 8, 403, 1.8, 0.7, 0.3)
    c = tron_mau(rgb(70, 65, 60), rgb(98, 91, 82), chuan(fbm(20, 351, 4)))
    st = tron_mau(rgb(78, 77, 77), rgb(150, 145, 138), C)
    c = tron_mau(c, st, M * 0.9)
    c = c * (0.86 + 0.28 * fbm(64, 371, 3))[..., None]
    ao = khe(H, 8, 0.14); c = c * (1 - 0.72 * np.clip(ao, 0, 1) + 0.2 * np.clip(-ao, 0, 1))[..., None]
    xuat('soi', c, H, 0.42)

# ---------------------------------------------------------------- 3. đá lát vỡ, đất lấp khe
def lat():
    K = 6; S = N / K; r = np.random.default_rng(77)
    wx = (fbm(24, 501, 3) - .5) * 5; wy = (fbm(24, 521, 3) - .5) * 5
    row = np.floor(((Y + wy) % N) / S).astype(int) % K
    xs = (X + wx + (row % 2) * S * 0.5) % N; col = np.floor(xs / S).astype(int) % K
    u = xs / S - col; v = ((Y + wy) % N) / S - row
    idx = row * K + col
    lift = r.random(K * K); tone = r.random(K * K); tx = r.random(K * K) - .5; ty = r.random(K * K) - .5; mat_ = r.random(K * K)
    e = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)) * S
    chip = fbm(20, 541, 4)
    cor = np.minimum(np.hypot(np.minimum(u, 1 - u), np.minimum(v, 1 - v)) * S / 26, 1)
    edge = e - 3.0 - np.clip(chip - 0.5, 0, 1) * 34 * (1.15 - 0.75 * cor)
    slab = ss(0, 3.4, edge)
    # nứt: đường ranh Voronoi trong từng viên
    pts = r.random((70, 2)) * N; f1 = np.full((N, N), 1e9, np.float32); f2 = f1.copy()
    jx = X + (fbm(32, 561, 3) - .5) * 40; jy = Y + (fbm(32, 581, 3) - .5) * 40
    for p in pts:
        dx = (jx - p[0] + N / 2) % N - N / 2; dy = (jy - p[1] + N / 2) % N - N / 2; d = np.hypot(dx, dy)
        f2 = np.where(d < f1, f1, np.minimum(f2, d)); f1 = np.minimum(f1, d)
    crack = (1 - ss(0.6, 2.6, f2 - f1)) * (r.random(K * K)[idx] < 0.6)
    grain = fbm(128, 601, 3); pit = ss(0.6, 0.8, fbm(60, 621, 4)) * 0.5
    top = 24 + lift[idx] * 7 + (tx[idx] * (u - .5) + ty[idx] * (v - .5)) * 12 + grain * 1.8 - pit * 2.2 - crack * 7
    soil = 14 + fbm(12, 641, 4) * 20
    H = np.where(True, soil * (1 - slab) + np.maximum(top * slab, 0), 0)
    dirt = ss(-1.5, 3.5, soil - top + 3 + (fbm(10, 661, 4) - .5) * 26)       # đất phủ lên phần thấp
    H = H * (1 - dirt * slab) + np.maximum(H, soil) * dirt * slab
    M = np.zeros((N, N), np.float32); C = np.zeros_like(M) + .5
    da(H, M, C, 2600, 1.8, 6.5, 701, 2.2, 0.6, 0.3)
    c = tron_mau(rgb(118, 113, 104), rgb(158, 151, 140), tone[idx] * .7 + grain * .3)
    c = tron_mau(c, rgb(98, 94, 88), ss(0.45, 0.7, fbm(9, 721, 5)) * 0.6)
    c = c * (1 - 0.45 * crack - 0.2 * pit)[..., None]
    sc = tron_mau(rgb(80, 73, 64), rgb(112, 103, 91), chuan(fbm(24, 741, 4)))
    k = np.clip((1 - slab) + dirt * 0.8, 0, 1); c = tron_mau(c, sc, k)
    c = tron_mau(c, tron_mau(rgb(92, 90, 88), rgb(150, 145, 137), C), M * 0.8)
    ao = khe(H, 5, 0.17); c = c * (1 - 0.6 * np.clip(ao, 0, 1) + 0.2 * np.clip(-ao, 0, 1))[..., None]
    xuat('lat', c, H, 0.40)

# ---------------------------------------------------------------- 4. địa y, cỏ khô
def reu():
    r = np.random.default_rng(88)
    clump = fbm(14, 801, 4); H = clump * 26 + fbm(60, 821, 3) * 5
    T = np.zeros((N, N), np.float32); C = np.zeros_like(T) + .5
    ang = nhieu(9, 841) * 6.283 * 1.5
    n = 26000; xs = r.random(n) * N; ys = r.random(n) * N
    order = np.argsort(clump[ys.astype(int), xs.astype(int)])
    for i in order:
        x, y = xs[i], ys[i]; cl = clump[int(y), int(x)]
        if cl < 0.36 and r.random() < 0.8: continue
        a = ang[int(y), int(x)] + r.normal() * 0.9; L = int(5 + r.random() * 13); t = np.arange(L * 2) / 2.0
        bend = r.normal() * 0.05; px = x + np.cos(a + bend * t) * t; py = y + np.sin(a + bend * t) * t
        ix = px.astype(int) % N; iy = py.astype(int) % N; f = t / L
        z = H[int(y), int(x)] + np.sin(np.minimum(f * 1.7, 1.6)) * (5 + 5 * r.random())
        for ox in (0, 1):
            jx = (ix + ox) % N; up = z > H[iy, jx]
            H[iy[up], jx[up]] = z[up]; C[iy[up], jx[up]] = r.random() if ox == 0 else C[iy[up], ix[up]]; T[iy[up], jx[up]] = 0.35 + 0.65 * f[up]
    H = mem(H, 0.6)
    c = tron_mau(rgb(62, 58, 38), rgb(96, 88, 50), chuan(fbm(20, 861, 4)))
    g = tron_mau(rgb(98, 92, 48), rgb(156, 136, 76), C); g = tron_mau(g, rgb(120, 92, 56), ss(0.52, 0.72, fbm(7, 881, 3)) * 0.7)
    c = tron_mau(c * 0.8, g, np.clip(T, 0, 1))
    ao = khe(H, 5, 0.12); c = c * (1 - 0.72 * np.clip(ao, 0, 1) + 0.2 * np.clip(-ao, 0, 1))[..., None]
    xuat('reu', c, H, 0.30)

# ---------------------------------------------------------------- 5. vách đá phân tầng
def vach():
    H = fbm(5, 961, 4) * 90
    M = np.zeros((N, N), np.float32); C = np.zeros_like(M) + .5
    da(H, M, C, 46, 90, 180, 911, 1.4, 0.62, 0.15, 0.0, 1.0, 0.5, 0.5)
    da(H, M, C, 200, 34, 90, 912, 1.8, 0.55, 0.25, 0.0, 1.0, 0.5, 0.9)
    da(H, M, C, 700, 10, 34, 913, 2.0, 0.5, 0.35, 0.05, 1.0, 0.5)
    lop = fbm(9, 981, 4, ky=30); H += lop * 26 + fbm(24, 971, 6) * 30                    # thớ đá, mặt rỗ
    c = tron_mau(rgb(66, 64, 64), rgb(134, 129, 122), np.clip(C * .6 + fbm(40, 991, 5) * .6 - .1, 0, 1))
    c = tron_mau(c, rgb(110, 95, 80), ss(0.55, 0.75, fbm(6, 995, 5)) * 0.3)
    c = c * (0.88 + 0.24 * lop)[..., None]
    ao = khe(H, 12, 0.032) * 0.6 + khe(H, 4, 0.08) * 0.4; c = c * (1 - 0.95 * np.clip(ao, 0, 1) + 0.4 * np.clip(-ao, 0, 1))[..., None]
    xuat('vach', c, H, 0.30)

def _chay(f): f(); return f.__name__, RA[f.__name__]
from multiprocessing import get_context
with get_context('fork').Pool(4) as P: RA = dict(P.map(_chay, (dat, reu, vach, soi, lat), chunksize=1))

goc = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'ban_do', 'vatlieu.js')
def b64(im, q):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
out = ['/* Ảnh vật liệu mặt đất, sinh bởi tools/mat_dat/tao_vat_lieu.py, không sửa tay. m = màu, n = pháp tuyến xy + độ cao */\nwindow.__VL={'] ; tong = 0
for ten, (m, nx, ny, nz, h) in RA.items():
    A = Image.fromarray((np.clip(m, 0, 1) * 255 + .5).astype(np.uint8)); B = Image.fromarray((np.clip(np.stack([nx * .5 + .5, ny * .5 + .5, h], -1), 0, 1) * 255 + .5).astype(np.uint8))
    a, b = b64(A, 86), b64(B, 93); out.append(f'{ten}:{{m:"{a}",n:"{b}"}},'); tong += len(a) + len(b); print(ten, len(a) // 1024, len(b) // 1024, 'KB', 'trung bình', np.round(m.mean((0, 1)) * 255))
    if len(sys.argv) > 1:
        L = np.array([-.6, -.25, .76]); d = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)[..., None] * 1.25 + 0.25
        Image.fromarray((np.clip(m * d, 0, 1) * 255).astype(np.uint8)).save(os.path.join(sys.argv[1], ten + '.png'))
out.append('};\n'); open(goc, 'w').write('\n'.join(out)); print('tổng', tong // 1024, 'KB')
