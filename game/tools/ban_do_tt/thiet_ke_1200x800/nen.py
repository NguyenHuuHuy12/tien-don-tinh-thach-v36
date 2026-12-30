"""Phần mở rộng của thu_vien.py cho mười bản đồ chiến thuật 1200 × 800 (2:3).
Cao điểm mới là núi cắt ngang hình tự nhiên, bề ngang quy tròn 159 ô (gấp 3 mức 53 ô đang dùng trong game), dốc liền nền, có thể có đỉnh thứ hai."""
from thu_vien import *
CU_S, CU_R = 2134, 52.1            # diện tích, bề ngang trung vị của 14 cao điểm Thử thách (đo từ data/ban_do/banDo.js)
MOI_S = int(np.pi / 4 * (CU_R * 3) ** 2)      # 19.187 ô
TOP = {1: 14.0, 2: 26.0}; DAI = {1: 46, 2: 66}
def dt(m): return cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5)
class Ban(Map):
    def __init__(s, ma, hat):
        super().__init__(ma, hat); s.mesas = []; s.an = []; s.gates = []; s.chot = []; s.fill = None; s.trong_cay = []
    # cao điểm lớn: pts = trục của mặt đỉnh, doc = [(x trong, z trong, x chân, z chân[, rộng])]
    def mesa(s, ten, pts, cap=1, doc=(), S=None, dinh=None, ten_goi="", tranh=()):
        s.mesas.append(dict(ten=ten, pts=pts, cap=cap, doc=doc, S=S or MOI_S, dinh=dinh, goi=ten_goi, tranh=tranh))
    def _dinh(s, q):
        """mặt đỉnh của một cao điểm (nhớ lại để hai lần gọi ra cùng một hình)"""
        if "M0" not in q:
            cam = None
            for pts, w in q["tranh"]: d = cach_duong(pts)[0] < w; cam = d if cam is None else cam | d
            q["M0"] = s._mat(q["pts"], q["S"], cam=cam)
        return q["M0"].copy()
    def _mat(s, pts, S, meo=0.5, cam=None):
        X, Z = XX + (s.wx - XX) * meo, ZZ + (s.wz - ZZ) * meo
        d = (cach_duong(pts, X, Z)[0] if len(pts) > 1 else np.hypot(X - pts[0][0], Z - pts[0][1])) + (s.n2 - .5) * 9
        if cam is not None: d = np.where(cam, 1e6, d)
        t = np.partition(d.ravel(), S)[S]; m = (d < t).astype(np.uint8)
        k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)); m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_OPEN, k), cv2.MORPH_CLOSE, k)
        n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=4)
        return lab == 1 + int(np.argmax(st[1:, 4]))
    def _doc(s, q, M, top, day, dai):
        x0, z0, x1, z1 = q[:4]; rong = q[4] if len(q) > 4 else 42; a = np.arctan2(z1 - z0, x1 - x0); c_, s_ = np.cos(a), np.sin(a)
        u = (XX - x0) * c_ + (ZZ - z0) * s_; v = -(XX - x0) * s_ + (ZZ - z0) * c_; r = rong / 2
        giua = M & (np.abs(v) < r * .6) & (u > 0); u0 = float(np.percentile(u[giua], 99)) - 4; dai = max(dai, 20)
        them = (np.abs(v) < r) & (u > max(0, u0 - 60)) & (u <= u0); doc = (np.abs(v) < r) & (u > u0) & (u < u0 + dai)
        cao = top + (day - top) * np.clip((u - u0) / dai, 0, 1)
        return dict(u0=u0, them=them, doc=doc, cao=cao, u=u, v=v, r=r, dai=dai, chan=(x0 + c_ * (u0 + dai), z0 + s_ * (u0 + dai)), dau=(x0 + c_ * u0, z0 + s_ * u0), goc=float(np.degrees(a)), rong=rong)
    def _dat_cao(s):
        for q in s.mesas:
            top = TOP[q["cap"]]; M = s._dinh(q); D = [s._doc(g, M, top, .3, DAI[q["cap"]]) for g in q["doc"]]
            for g in D: M |= g["them"] & (dt(~M) < 14)
            xa = dt(~M); rim = 9 + 9 * s.n1 + 7 * s.n2 + (5 if q["cap"] == 2 else 0); k = 1 - sm(0, 1, xa / rim)
            rac = xa < 30; s.rock = np.where(rac, np.where(xa < 9, 0, s.rock * sm(9, 30, xa)), s.rock); s.rock = np.maximum(s.rock, top * k * (.93 + .14 * s.n2))
            tren = top + (s.n1 - .5) * 1.1 + (s.n2 - .5) * .5; s.rock[M] = tren[M]; s.c[M] = HIGH
            for g in D:
                m = g["doc"]; s.rock[m] = np.maximum(.3, g["cao"][m]); s.c[m] = RAMP
                s.giu |= (np.abs(g["v"]) < g["r"] + 5) & (g["u"] > g["u0"] + g["dai"] - 2) & (g["u"] < g["u0"] + g["dai"] + 24)
                w = np.abs(g["v"]) - g["r"]; vai = (w >= 0) & (w < 8) & (g["u"] > g["u0"] - 4) & (g["u"] < g["u0"] + g["dai"] - 3) & ~M
                s.rock[vai] = np.maximum(s.rock[vai], (g["cao"] * (1 - w / 9) + 1.4 * s.n2)[vai])
            if q["dinh"]:
                e = q["dinh"]; T = s._mat(e["pts"], e.get("S", 6400), .35, cam=dt(M) < 16) & M; G = [s._doc(g, T, 26., 14., 36) for g in e["doc"]]
                xt = dt(~T); vong = M & ~T & (xt < 8.5); s.rock[vong] = np.maximum(s.rock[vong], (14 + 12 * (1 - sm(0, 8.5, xt)))[vong]); s.c[vong] = CLIFF; s.rock[T] = 26 + (s.n2[T] - .5); q["T"] = T
                for g in G:
                    m = g["doc"] & ~T; s.rock[m] = np.maximum(s.rock[m] * 0, g["cao"][m]); s.c[m] = RAMP
                    s.c[g["them"] & (dt(~T) < 9)] = HIGH; o = g["them"] & (dt(~T) < 9); s.rock[o] = 26
                q["DG"] = G
            q["M"] = M; q["D"] = D; zz, xx = np.nonzero(M); q["x"], q["z"] = float(xx.mean()), float(zz.mean())
            s.marks[q["ten"]] = dict(kind="H", x=q["x"], z=q["z"], r=float(np.sqrt(M.sum() / np.pi)), name=q["goi"] or q["ten"])
    # khối núi lấp kín mọi chỗ không khai lối: vung = mặt nạ được lấp
    def lap_nui(s, cao=22, chua=5, vung=None): s.fill = (cao, chua, vung)
    def _lap(s):
        if not s.fill: return
        cao, chua, vung = s.fill; giu = s.giu.copy()
        for q in s.mesas:
            M = s._dinh(q); giu |= dt(~M) < 16
            for g in q["doc"]: d = s._doc(g, M, 14, .3, DAI[q["cap"]]); giu |= (np.abs(d["v"]) < d["r"] + 6) & (d["u"] > 0) & (d["u"] < d["u0"] + d["dai"] + 26)
        giu |= np.isin(s.c, (LAVA, ACID, DEEP, BRIDGE, WRECK)); e = dt(~giu) - chua - 9 * s.n1 - 4 * (s.n2 - .5); k = sm(0, 9, e)
        tang = np.floor((s.n1 * .62 + s.n2 * .38) * 5.2 + (s.n4 - .5) * .9) / 5.2; h = cao * (.36 + .95 * tang + .26 * s.n2 + .1 * s.n4) * k
        if vung is not None: h = h * vung
        s.rock = np.maximum(s.rock, h)
    # hốc phục kích: một khối đá rỗng ruột, cửa hẹp có khúc gấp
    def hoc(s, ten, x, z, cua, r=21, rong=22, day=20, khoi=True):
        if khoi: s.tru_da(x, z, r + day, 21, 1.0)
        s.trong(x, z, r); s.loi([(x, z), *cua], rong); s.an.append(dict(id=ten, k="hoc", x=x, z=z, r=r, cua=cua))
    def khoang(s, ten, x, z, g=0, dai=78, ho=21, rong=19):
        """thân tàu gãy đôi: hai mảnh song song, quái nằm trong khoang giữa"""
        r = np.deg2rad(g)
        for k in (-1, 1): s.xac_tau(x - np.sin(r) * ho * k, z + np.cos(r) * ho * k, dai, g, rong)
        s.an_nap(ten, "xac", x, z, 12)
    def an_nap(s, ten, k, x, z, r, cua=()): s.an.append(dict(id=ten, k=k, x=x, z=z, r=r, cua=list(cua)))
    # rừng tinh thể, tàn tích, hồ axit phục kích: đặt sau cùng, được phép lấn vào mép lối đi (đều là ô đi được)
    def rung(s, ten, x, z, r): s.an_nap(ten, "rung", x, z, r); s.trong(x, z, r * .8); s.trong_cay.append((CRYSTAL, x, z, r * 1.15))
    def pho(s, ten, x, z, r): s.an_nap(ten, "tan", x, z, r); s.trong(x, z, r * .7); s.trong_cay.append((RUINS, x, z, r * 1.2))
    def ham(s, ten, x, z, loi_=()): s.an_nap(ten, "ham", x, z, 15); s.trong(x, z, 21); loi_ and s.loi([(x, z), *loi_], 30)
    def _trong_cay(s):
        cam = np.zeros((H, W), bool)
        for q in s.mines: cam |= np.hypot(XX - q["x"], ZZ - q["z"]) < 22
        for q in s.points: cam |= np.hypot(XX - q["x"], ZZ - q["z"]) < 60
        for loai, x, z, r in s.trong_cay:
            d = np.hypot(XX - x, ZZ - z) * (.72 + .56 * s.n1) < r; m = d & (s.c == GROUND) & ~cam
            if loai == CRYSTAL: m &= s.n2 > .3
            else: m &= ((np.floor(XX / 7) + np.floor(ZZ / 6)) % 2 == 0) & (s.n4 > .4)
            s.c[m] = loai
    def cua_quai(s, ten, x, z, huong, goi=""): s.gates.append(dict(id=ten, x=x, z=z, g=huong, name=goi)); s.moc(ten, "X", x, z, 16, goi); s.trong(x, z, 30)
    def khe(s, ten, x, z, goi=""): s.chot.append(dict(id=ten, x=x, z=z, name=goi)); s.moc(ten, "K", x, z, 14, goi)
    def san(s, x, z, r=78): s.trong(x, z, r)
    def bai(s, x, z, r=78): s.can_cu("CC", x, z, 0); s.san(x, z, r)
    def xong(s): s.vien(15, 23); s._lap(); super().xong(); s._trong_cay(); return s
BANG = np.array([(74, 72, 78), (120, 110, 90), (150, 150, 162), (60, 84, 120), (170, 80, 150), (20, 90, 255), (0, 190, 130), (90, 190, 230), (150, 205, 225), (130, 180, 190), (110, 110, 170), (0, 110, 60), (235, 235, 245)], np.uint8)
def xem(m, a, K=1.4):
    im = BANG[m.c].astype(np.float32) * (.35 + .65 * a[..., None] / 255); im[(m.c == HIGH) & (m.h > 17)] *= 1.18; im = np.clip(im, 0, 255).astype(np.uint8); im = cv2.resize(im, None, fx=K, fy=K, interpolation=cv2.INTER_AREA if K < 1 else cv2.INTER_LINEAR)
    P = lambda x, z: (int(x * K), int(z * K))
    def chu(t, x, z, col): cv2.putText(im, t, P(x + 5, z - 4), 0, .5, (0, 0, 0), 3); cv2.putText(im, t, P(x + 5, z - 4), 0, .5, col, 1)
    for q in m.mesas: chu(q["ten"], q["x"], q["z"], (120, 255, 255)); cv2.circle(im, P(q["x"], q["z"]), int(26 * K), (120, 255, 255), 1)
    for q in m.mines: cv2.rectangle(im, P(q["x"] - 7, q["z"] - 7), P(q["x"] + 7, q["z"] + 7), (0, 170, 255), 2); chu(q["id"], q["x"], q["z"], (0, 200, 255))
    for q in m.an: cv2.circle(im, P(q["x"], q["z"]), int(q["r"] * K), (90, 60, 255), 2); chu(q["id"] + " " + q["k"], q["x"], q["z"], (140, 120, 255))
    for q in m.gates: cv2.circle(im, P(q["x"], q["z"]), 9, (0, 0, 255), -1); chu(q["id"], q["x"] - (40 if q["x"] > W - 100 else 0), q["z"], (80, 80, 255))
    for q in m.chot: cv2.circle(im, P(q["x"], q["z"]), 6, (255, 220, 90), 2); chu(q["id"], q["x"], q["z"], (255, 220, 120))
    for q in m.dens: cv2.circle(im, P(q["x"], q["z"]), 10, (255, 0, 200), 2); chu(q["id"], q["x"], q["z"], (255, 120, 255))
    for q in m.points: cv2.circle(im, P(q["x"], q["z"]), int(38 * K), (255, 200, 60), 2)
    return im
