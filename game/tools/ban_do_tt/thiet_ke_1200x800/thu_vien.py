"""Thư viện dựng địa hình cho bản đồ Chương 2: nhiễu, vách đá, cao điểm có dốc, hồ, sông lửa, cầu, bóng nắng, rải vật trang trí.
Cùng quy ước với bản đồ gốc: độ cao tính theo ô (-3 … 60), mã đất như `re` trong src/world/terrain-grid.js."""
import numpy as np, cv2
GROUND, ROCK, CLIFF, MUD, CRYSTAL, LAVA, ACID, BRIDGE, HIGH, RAMP, RUINS, DEEP, WRECK = range(13)
W, H = 1200, 800
ZZ, XX = np.mgrid[0:H, 0:W].astype(np.float32)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def nhieu(rng, co, tang=4, w=W, h=H):
    """nhiễu nhiều tầng 0..1, co = cỡ hoa văn lớn nhất (ô)"""
    out = np.zeros((h, w), np.float32); tot = 0; a = 1.0
    for k in range(tang):
        c = max(2.0, co / 2 ** k); gh, gw = int(h / c) + 4, int(w / c) + 4
        g = rng.random((gh, gw)).astype(np.float32)
        ox, oz = rng.random() * c, rng.random() * c
        mx = ((XX[:h, :w] + ox) / c + 1).astype(np.float32); mz = ((ZZ[:h, :w] + oz) / c + 1).astype(np.float32)
        out += a * cv2.remap(g, mx, mz, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT); tot += a; a *= 0.5
    return np.clip(out / tot, 0, 1)

def cach_duong(pts, XX=XX, ZZ=ZZ):
    """khoảng cách tới đường gấp khúc và vị trí dọc đường (0..1); XX, ZZ có thể là toạ độ đã bẻ cong để bờ đá, bờ hồ gồ ghề tự nhiên"""
    best = np.full((H, W), 1e9, np.float32); s = np.zeros((H, W), np.float32)
    L = [0.0]
    for (a, b) in zip(pts[:-1], pts[1:]): L.append(L[-1] + float(np.hypot(b[0] - a[0], b[1] - a[1])))
    for i, (a, b) in enumerate(zip(pts[:-1], pts[1:])):
        dx, dz = b[0] - a[0], b[1] - a[1]; q = dx * dx + dz * dz or 1
        t = np.clip(((XX - a[0]) * dx + (ZZ - a[1]) * dz) / q, 0, 1)
        d = np.hypot(XX - (a[0] + dx * t), ZZ - (a[1] + dz * t)); m = d < best
        best[m] = d[m]; s[m] = (L[i] + (L[i + 1] - L[i]) * t[m]) / L[-1]
    return best, s

class Map:
    def __init__(self, ma, hat):
        self.ma = ma; self.rng = np.random.default_rng(hat)
        r = self.rng
        self.h = (0.25 + (nhieu(r, 90, 5) - 0.5) * 2.2 + (nhieu(r, 14, 3) - 0.5) * 0.7).astype(np.float32)
        self.c = np.zeros((H, W), np.uint8); self.hi = np.zeros((H, W), np.float32)
        self.rock = np.zeros((H, W), np.float32)   # độ cao vách, ghép ở cuối
        self.giu = np.zeros((H, W), bool)          # ô phải để trống (lối đi, mỏ, căn cứ)
        self.n1, self.n2, self.n3 = nhieu(r, 46, 4), nhieu(r, 17, 3), nhieu(r, 110, 3)
        # toạ độ bẻ cong: vách đá lồi lõm, có hốc và mỏm nhô, không thẳng như kẻ
        self.wx = (XX + (nhieu(r, 52, 3) - 0.5) * 58 + (nhieu(r, 15, 2) - 0.5) * 17).astype(np.float32); self.wz = (ZZ + (nhieu(r, 52, 3) - 0.5) * 58 + (nhieu(r, 15, 2) - 0.5) * 17).astype(np.float32)
        self.n4 = nhieu(r, 8, 2)
        self.marks = {}; self.mines = []; self.dens = []; self.caches = []; self.bridges = []; self.wrecks = []; self.lanes = []; self.points = []
        self.flat = np.zeros((H, W), np.float32); self.flath = np.zeros((H, W), np.float32)
        self.high = []; self.tren_khong = set()
    # ---- đá
    def _vach(self, d, half, top, rough):
        """d: khoảng cách tới trục; half: nửa rộng; top: chiều cao"""
        e = half * (0.56 + rough * 1.05 * self.n1 + 0.36 * self.n2) - d
        k = sm(0, 8.5, e)
        # đỉnh chia tầng: chỗ cao chỗ thấp, rìa sứt mẻ
        tang = np.floor((self.n1 * 0.62 + self.n2 * 0.38) * 5.2 + (self.n4 - 0.5) * 0.9) / 5.2
        h = top * (0.34 + 0.98 * tang + 0.26 * self.n2 + 0.10 * self.n4) * k
        self.rock = np.maximum(self.rock, h)
    def song_da(self, pts, rong=22, cao=22, rough=1.0):
        d, _ = cach_duong(pts, self.wx, self.wz); self._vach(d, rong, cao, rough)
    def tru_da(self, x, z, r=14, cao=18, rough=1.0):
        k = min(1.0, r / 14); self._vach(np.hypot(XX * (1 - k) + self.wx * k - x, (ZZ * (1 - k) + self.wz * k - z) * 1.1), r, cao, rough)
    def vien(self, day=16, cao=24):
        """vành đá quanh bốn mép: màn nào ở riêng màn đó"""
        d = np.minimum(np.minimum(XX, W - 1 - XX), np.minimum(ZZ, H - 1 - ZZ)); cong = np.minimum(np.minimum(self.wx, W - 1 - self.wx), np.minimum(self.wz, H - 1 - self.wz))
        self._vach(np.minimum(np.maximum(0, cong * 0.8 + d * 0.2), d + 4), day * 1.25, cao, 1.15); self.rock = np.maximum(self.rock, cao * (0.7 + 0.5 * self.n2) * (1 - sm(4, 9, d)))
    def ngau_nhien(self, n, r=(7, 15), cao=(10, 20), xa=26):
        k = 0
        for _ in range(n * 30):
            if k >= n: break
            x, z = self.rng.integers(24, W - 24), self.rng.integers(20, H - 20)
            R = self.rng.uniform(*r)
            z0, z1, x0, x1 = max(0, int(z - R - xa)), int(z + R + xa), max(0, int(x - R - xa)), int(x + R + xa)
            if self.giu[z0:z1, x0:x1].any() or self.rock[z0:z1, x0:x1].max() > 3 or (self.c[z0:z1, x0:x1] > 2).any(): continue
            self.tru_da(x, z, R, self.rng.uniform(*cao)); k += 1
    def vun(self, n, r=(3.0, 5.5), cao=(3.5, 9)):
        """mỏm đá nhỏ rải rác, dày hơn gần chân vách"""
        k = 0
        for _ in range(n * 40):
            if k >= n: break
            x, z = self.rng.integers(20, W - 20), self.rng.integers(16, H - 16); R = self.rng.uniform(*r); q = int(R + 9)
            v = np.s_[max(0, z - q):z + q, max(0, x - q):x + q]
            if self.giu[v].any() or self.rock[v].max() > 2.5 or (self.c[v] > 2).any(): continue
            Q = np.s_[max(0, z - 42):z + 42, max(0, x - 42):x + 42]
            if self.rock[Q].max() < 5 and self.rng.random() < 0.7: continue
            self.tru_da(x, z, R, self.rng.uniform(*cao), 0.6); k += 1
    # ---- chỗ trống
    def trong(self, x, z, r): self.giu |= np.hypot(XX - x, ZZ - z) < r
    def loi(self, pts, rong=26, ten=None):
        """lối đi: cắt qua đá, giữ thông"""
        d, _ = cach_duong(pts); self.giu |= d < rong / 2 * (0.86 + 0.34 * self.n1); self.lanes.append((ten, pts, rong))
    # ---- cao điểm
    def cao_diem(self, ten, x, z, r=26, cap=1, doc=(), dai=None, rong=24):
        self.high.append((ten, x, z, r, cap, doc, dai or (34 if cap == 1 else 58), rong)); self.marks[ten] = dict(kind="H", x=x, z=z, r=r, name="Cao điểm " + ten[1:], note=f"Cao cấp {cap}.")
    def _dat_cao(self):
        for ten, x, z, r, cap, doc, dai, rong in self.high:
            top = 16.0 if cap == 1 else 28.0; d = np.hypot(XX - x, ZZ - z); a = np.arctan2(ZZ - z, XX - x)
            sao = 9 + 9 * self.n1 + 5 * np.sin(a * 7 + x) * self.n2 + (10 if cap == 2 else 4) * self.n2
            k = 1 - sm(r - 1, r + sao + (8 if cap == 2 else 3), d)
            self.rock = np.where(d < r + 40, np.maximum(np.where(d < r + 6, 0, self.rock), top * k), self.rock)
            self.rock[d < r + 1] = top; dia = d < r; self.c[dia] = HIGH
            for g in doc:
                g = np.deg2rad(g); u = (XX - x) * np.cos(g) + (ZZ - z) * np.sin(g); v = -(XX - x) * np.sin(g) + (ZZ - z) * np.cos(g)
                m = (np.abs(v) < rong / 2) & (u > 0) & (d >= r - 0.5) & (u < r + dai)
                self.rock[m] = np.maximum(0.3, top * (1 - np.clip((u[m] - r + 1) / dai, 0, 1))); self.c[m] = RAMP
                self.giu |= (np.abs(v) < rong / 2 + 3) & (u > r + dai - 2) & (u < r + dai + 16)
                vai = (np.abs(v) >= rong / 2) & (np.abs(v) < rong / 2 + 7) & (u > r - 4) & (u < r + dai - 4) & (d >= r)
                self.rock[vai] = np.maximum(self.rock[vai], (top * (1 - np.clip((u[vai] - r) / dai, 0, 1)) * (1 - (np.abs(v[vai]) - rong / 2) / 8)) + 1.2 * self.n2[vai])
    # ---- hồ và sông
    def ho(self, x, z, rx, rz, loai, sau=0.56, dao=(), g=0.0, meo=0.34):
        u = (XX - x) * np.cos(g) + (ZZ - z) * np.sin(g); v = -(XX - x) * np.sin(g) + (ZZ - z) * np.cos(g)
        d = np.hypot(u / rx, v / rz) + (self.n1 - 0.5) * meo * 2 + (self.n2 - 0.5) * 0.2 + (self.n4 - 0.5) * 0.06
        m = (d < 1) & ~self.giu
        for (ax, az, ar) in dao: m &= np.hypot(XX - ax, ZZ - az) > ar * (0.8 + 0.5 * self.n1)
        self.c[m] = loai
        if loai == ACID: self.h[m] = -0.5; s = m & (d < sau); self.c[s] = DEEP
        if loai == LAVA: self.h[m] = -1.0
        if loai == MUD: self.h[m] = -1.2 + 1.1 * np.clip(d[m], 0, 1) ** 2 + (self.n2[m] - 0.5) * 0.5
        return m
    def song_lua(self, pts, rong=22, cau=()):
        d, s = cach_duong(pts, XX + (self.wx - XX) * 0.3, ZZ + (self.wz - ZZ) * 0.3); m = d < rong / 2 * (0.78 + 0.5 * self.n1); self.c[m] = LAVA; self.h[m] = -1.0
        self.rock[d < rong / 2 + 5] = 0
        for (x, z, g) in cau: self.cau(x, z, g, rong + 8, vua=True)
    def cau(self, x, z, g=0, dai=30, rong=22, vua=False):
        """vua=True: tự dời tâm và kéo dài cho vừa bề rộng dòng lửa ở chỗ đó"""
        r = np.deg2rad(g); u = (XX - x) * np.cos(r) + (ZZ - z) * np.sin(r); v = -(XX - x) * np.sin(r) + (ZZ - z) * np.cos(r)
        if vua:
            q = (self.c == LAVA) & (np.abs(v) < rong / 2) & (np.abs(u) < 46); a, b = float(u[q].min()), float(u[q].max()); k = (a + b) / 2; dai = b - a + 7; x += k * np.cos(r); z += k * np.sin(r); u = u - k
        m = (np.abs(u) < dai / 2) & (np.abs(v) < rong / 2); self.c[m] = BRIDGE; self.h[m] = 0.2; self.rock[(np.abs(u) < dai / 2 + 12) & (np.abs(v) < rong / 2 + 4)] = 0
        self.giu |= (np.abs(u) < dai / 2 + 14) & (np.abs(v) < rong / 2 + 2) & ~m; self.bridges.append((x, z, g, dai, rong))
    # ---- chi tiết
    def tinh_the(self, x, z, r, day=0.55):
        m = (np.hypot(XX - x, ZZ - z) * (0.7 + 0.7 * self.n1) < r) & (self.n2 > 1 - day) & (self.c == GROUND) & (self.rock < 0.6) & ~self.giu; self.c[m] = CRYSTAL
    def tan_tich(self, x, z, rx, rz):
        g = ((np.floor(XX / 7) + np.floor(ZZ / 6)) % 2 == 0) & (nhieu(self.rng, 6, 2) > 0.44); m = (np.abs(XX - x) < rx) & (np.abs(ZZ - z) < rz) & g & (self.c == GROUND) & (self.rock < 0.6) & ~self.giu; self.c[m] = RUINS
    def xac_tau(self, x, z, dai=50, g=0, rong=11):
        r = np.deg2rad(g); u = (XX - x) * np.cos(r) + (ZZ - z) * np.sin(r); v = -(XX - x) * np.sin(r) + (ZZ - z) * np.cos(r)
        m = (u / (dai / 2)) ** 2 + (v / (rong / 2)) ** 2 < 1; self.c[m] = WRECK; self.rock[np.hypot(u, v) < dai * 0.7] *= 0; self.wrecks.append((x, z, dai, g))
        self.hi = np.maximum(self.hi, 7 * np.exp(-(np.hypot(u / dai, v / rong) * 1.6) ** 2))
    def than_hong(self, x, z, r=5):
        """khe nóng nhỏ: quầng đỏ trên mặt đất"""
        self.hi = np.maximum(self.hi, 11 * np.exp(-((np.hypot(XX - x, ZZ - z) / r) ** 2)))
    def moc(self, ten, kind, x, z, r=14, name=""): self.marks[ten] = dict(kind=kind, x=x, z=z, r=r, name=name)
    def mo(self, ma, x, z, res):
        self.mines.append(dict(id=ma, x=x, z=z, res=res)); self.marks[ma] = dict(kind="M", x=x, z=z, r=18, name="Mỏ phụ " + ma); self.trong(x, z, 27)
        d = np.hypot(XX - x, ZZ - z); self.flat = np.maximum(self.flat, 1 - sm(16, 26, d)); self.flath[d < 27] = 0.25
    def o_quai(self, ma, x, z, tier=1):
        self.dens.append(dict(id=ma, x=x, z=z, tier=tier)); self.marks[ma] = dict(kind="N", x=x, z=z, r=16, name="Ổ quái " + ma); self.trong(x, z, 24)
    def can_cu(self, ten, x, z, res):
        self.points.append(dict(id=ten, x=x, z=z, res=res)); self.marks[ten] = dict(kind="P", x=x, z=z, r=14, name="Bãi đáp " + ten); self.trong(x, z, 40)
        d = np.hypot(XX - x, ZZ - z); self.flat = np.maximum(self.flat, 1 - sm(24, 38, d)); self.flath[d < 40] = 0.5
    # ---- ghép
    def xong(self):
        self._dat_cao()
        mem = cv2.GaussianBlur(self.giu.astype(np.float32), (0, 0), 3.2); hd = np.isin(self.c, (HIGH, RAMP))
        cat = np.where(hd, 1, 1 - sm(0.12, 0.62, mem)); self.rock *= cat
        nuoc = np.isin(self.c, (LAVA, ACID, DEEP, MUD, BRIDGE, WRECK))
        self.rock[nuoc & (self.rock > 0)] = 0
        self.rock[~hd] *= sm(0.4, 3.0, self.rock[~hd])
        self.h = self.h * (1 - self.flat) + self.flath * self.flat
        h = np.where(hd, self.rock, np.where(nuoc, self.h, self.h + self.rock))
        h = h.astype(np.float32); self.rock = self.rock.astype(np.float32)
        gx, gz = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) / 8
        doc = np.hypot(gx, gz); da = (self.rock > 2.2) & ~hd & ~nuoc
        self.c[da & ((doc > 0.35) | (self.rock > 5))] = CLIFF
        # gộp mảnh vách lẻ, lấp khe hẹp dưới 3 ô để không có ngõ cụt li ti
        cl = (self.c == CLIFF).astype(np.uint8); cl = cv2.morphologyEx(cl, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
        n, lab, st, _ = cv2.connectedComponentsWithStats(cl, connectivity=4)
        for i in range(1, n):
            if st[i, 4] < 14: cl[lab == i] = 0
        o = np.isin(self.c, (GROUND, CLIFF, CRYSTAL, RUINS)); self.c[o & (cl == 1)] = CLIFF; self.c[(self.c == CLIFF) & (cl == 0)] = GROUND
        # đá vụn xe phá được, rải thưa trên đất trống
        dc = cv2.distanceTransform((self.c != CLIFF).astype(np.uint8), cv2.DIST_L2, 3)
        v = (self.c == GROUND) & (nhieu(self.rng, 5, 2) > 0.80) & (dc > 5) & ~self.giu; self.c[v] = ROCK
        self.h = np.clip(np.round(h * 4) / 4, -3, 60)
        m = self.c == MUD; dep = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 3); self.hi[m] = 0; hi = np.clip(self.hi, 0, 15); hi[m] = np.clip(dep[m] * 0.55, 0, 15)
        hi[np.isin(self.c, (LAVA, ACID, DEEP, BRIDGE, HIGH, RAMP))] = 0; self.hi = np.round(hi).astype(np.uint8)
        return self

def bong(h):
    """bóng nắng: mặt trời ở phía tây bắc, cao 24 độ; thêm phần tối ở chân vách"""
    dx, dz = -1.0, -0.61; n = np.hypot(dx, dz); dx /= n; dz /= n; k = 0.53 / n
    HH, WW = h.shape; zz, xx = np.mgrid[0:HH, 0:WW].astype(np.float32); s = np.ones_like(h, np.float32)
    for t in list(range(1, 24)) + list(range(24, 76, 2)):
        q = cv2.remap(h.astype(np.float32), (xx + dx * t).astype(np.float32), (zz + dz * t).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        s = np.minimum(s, np.clip(1 - (q - (h + k * t) - 0.15) / (0.35 + t * 0.02), 0, 1))
    s = cv2.GaussianBlur(s, (0, 0), 0.7)
    ao = np.clip(cv2.GaussianBlur(h.astype(np.float32), (0, 0), 5) - h - 0.8, 0, 9) / 9
    return np.clip((0.275 + 0.725 * s) * (1 - 0.42 * ao) * 255, 30, 255).astype(np.uint8)

SETS = [195, 213, 187, 1139, 2535]   # số khối đá mỗi bộ, phải khớp SETS trong js/mat-dat.js
def vat_the(m, a, ox):
    """rải hình dán (đá vụn, tinh thể, cầu, xác tàu) và khối đá 3D theo đúng thói quen của bản đồ gốc. Trả về (hình dán, [5 bộ đá]), làm tối chân vật trong lớp bóng a"""
    r = m.rng; C = m.c; S = []; B = [[] for _ in SETS]; toi = np.zeros((H, W), np.float32)
    def bong_chan(x, z, R, k=0.5):
        q = int(R * 2.2) + 2; x0, x1, z0, z1 = max(0, int(x) - q), min(W, int(x) + q), max(0, int(z) - q), min(H, int(z) + q)
        if x1 > x0 and z1 > z0: toi[z0:z1, x0:x1] = np.maximum(toi[z0:z1, x0:x1], k * np.exp(-((XX[z0:z1, x0:x1] - x) ** 2 + (ZZ[z0:z1, x0:x1] - z) ** 2) / (R * R)))
    def chon(mask, cach, n):
        """n điểm trong vùng, cách nhau ít nhất `cach` ô"""
        zz, xx = np.nonzero(mask); o = r.permutation(len(zz)); g = {}; L = []
        for i in o:
            if len(L) >= n: break
            x, z = xx[i] + r.random(), zz[i] + r.random(); k = (int(x / cach), int(z / cach))
            if any(((k[0] + p, k[1] + q) in g) and any((x - u) ** 2 + (z - v) ** 2 < cach * cach for u, v in g[(k[0] + p, k[1] + q)]) for p in (-1, 0, 1) for q in (-1, 0, 1)): continue
            g.setdefault(k, []).append((x, z)); L.append((x, z))
        return L
    n4 = int((C == CRYSTAL).sum())
    for x, z in chon(C == CRYSTAL, 6.2, n4 // 62): w = r.choice([7, 9, 12, 15, 19, 23], p=[.18, .22, .26, .18, .1, .06]) * r.uniform(.85, 1.1); S.append((x, z, w, w * r.uniform(.74, .86), 2, r.uniform(-.36, .36))); bong_chan(x, z, w * 0.42)
    for x, z in chon(C == ROCK, 4, int((C == ROCK).sum()) // 60): w = r.uniform(4.4, 6.4); S.append((x, z, w, w * r.uniform(.72, 1), 1, r.uniform(-.35, .35))); bong_chan(x, z, w * 0.4, .35)
    for (x, z, g, dai, rong) in m.bridges: S.append((x, z, dai - 2, rong - 1, 5, 0.0)) if abs(g) < 1 else None
    for (x, z, dai, g) in m.wrecks: S.append((x, z, dai * 1.12, dai * r.uniform(.72, .82), 8, np.deg2rad(g) * 0.3)); bong_chan(x, z, dai * 0.4, .55)
    # kiến trúc đổ: tàn tích và quanh xác tàu
    dw = cv2.distanceTransform((C != WRECK).astype(np.uint8), cv2.DIST_L2, 3); vung = (C == RUINS) | ((dw > 1) & (dw < 16) & (C == GROUND) & ~m.giu)
    for k in range(3):
        for x, z in chon(vung, 11, max(0, int(vung.sum()) // 330)): B[k].append((x, z, r.uniform(.6, 1.2), 1, k, r.uniform(-3, 3))); bong_chan(x, z, 5, .5)
    # đá lởm chởm: sườn và mép vách, vài khối lăn xuống chân
    gx, gz = cv2.Sobel(m.h, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(m.h, cv2.CV_32F, 0, 1, ksize=3) / 8; doc = np.hypot(gx, gz); cl = C == CLIFF
    dc = cv2.distanceTransform((~cl).astype(np.uint8), cv2.DIST_L2, 3); chan = (dc > 1) & (dc < 7) & (C == GROUND) & ~m.giu
    nc = int(cl.sum())
    for x, z in chon(cl & (doc > 0.5), 7, nc // 330) + chon(chan, 9, nc // 1300): B[4].append((x, z, r.uniform(.4, 1.7), 1, 4, r.uniform(-2.4, 5.6))); bong_chan(x, z, 4, .3)
    for x, z in chon(cl & (doc > 0.35), 11, nc // 1500) + chon(chan, 14, nc // 1700): B[3].append((x, z, r.uniform(.35, 1.15), 1, 3, r.uniform(.3, 5.9))); bong_chan(x, z, 3.5, .3)
    a = np.clip(a.astype(np.float32) * (1 - toi), 30, 255).astype(np.uint8); dich = lambda L: [(x + ox, *q) for (x, *q) in L]
    return dich(S), [dich(b) for b in B], a

def khoang_trong(c, xe=False):
    """khoảng cách tới ô không đi được gần nhất (xe=True: lính nhỏ không phá được đá vụn)"""
    tac = np.isin(c, (CLIFF, LAVA, DEEP, WRECK) + ((ROCK,) if xe else ())); p = np.pad(tac.astype(np.uint8), 1, constant_values=1); return cv2.distanceTransform(1 - p, cv2.DIST_L2, 5)[1:-1, 1:-1]
def thong(c, tu, toi_, can):
    """có đường đi giữ khoảng cách `can` từ điểm này tới điểm kia không"""
    d = khoang_trong(c); ok = (d >= can).astype(np.uint8); n, lab = cv2.connectedComponents(ok, connectivity=4)
    def gan(p):
        z0, x0 = int(p[1]), int(p[0]); q = 14; o = lab[max(0, z0 - q):z0 + q, max(0, x0 - q):x0 + q]; return set(np.unique(o[o > 0]).tolist())
    return bool(gan(tu) & gan(toi_))
