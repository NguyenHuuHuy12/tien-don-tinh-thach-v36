"""Thay vỏ Titan T-35 bằng mô hình mới, giữ nguyên khung xương, dáng đi, cú đấm, dậm chân và mọi hiệu ứng của gói cũ.
Mô hình mới là khối liền không xương, đứng vặn người khoảng 14 độ. Cách làm: chia vỏ theo từng khớp, nắn mỗi phần về tư thế nghỉ của bộ xương cũ
(chân khớp hoàn toàn; tay có khớp vai, khuỷu mới theo mô hình mới nên các hoạt ảnh tay được tính lại), cắt cụm nòng Gatling ra cho quay.
Chạy: python3 tools/titan/thay_vo.py <titan.glb mới> <gói titan.js cũ (V48)> <thư mục ảnh titan_{mau,phap,mr}.png> data/nhan_vat/titan.js [xem.glb]"""
import sys, os, json, struct, io, gzip, base64, re, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(H, "../linh_moi"), os.path.join(H, "../xe_moi")]
from gan_xuong import doc, ke, loang, mem, hai, dv, gan, A
from cat_xe import Luoi
from PIL import Image
moi, cu, anh, ra = sys.argv[1:5]; xem = sys.argv[5] if len(sys.argv) > 5 else None
rad = np.radians
Ry = lambda t: np.array([[np.cos(t), 0, np.sin(t)], [0, 1, 0], [-np.sin(t), 0, np.cos(t)]])
def quay(a, b):
    """phép xoay ngắn nhất đưa hướng a về hướng b"""
    a, b = dv(A(a)), dv(A(b)); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def qm(q):
    x, y, z, w = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def mq(m):
    w = np.sqrt(max(0, 1 + m[0, 0] + m[1, 1] + m[2, 2])) / 2; assert w > 0.05; return np.array([(m[2, 1] - m[1, 2]) / (4 * w), (m[0, 2] - m[2, 0]) / (4 * w), (m[1, 0] - m[0, 1]) / (4 * w), w])
huong = lambda yaw, pit: np.array([np.sin(rad(yaw)) * np.cos(rad(pit)), np.sin(rad(pit)), np.cos(rad(yaw)) * np.cos(rad(pit))])
goc = lambda d: (np.degrees(np.arctan2(d[0], d[2])), np.degrees(np.arcsin(np.clip(dv(d)[1], -1, 1))))
# ---------- gói cũ
b = open(cu).read(); g = gzip.decompress(base64.b64decode(b[b.index('"') + 1:b.rindex('"')])); n = struct.unpack("<I", g[12:16])[0]; J = json.loads(g[20:20 + n]); B = g[28 + n:]; NO = J["nodes"]
SO = {"VEC3": 3, "VEC2": 2, "VEC4": 4, "SCALAR": 1, "MAT4": 16}; LO = {5126: "<f4", 5125: "<u4", 5123: "<u2", 5121: "u1"}
def acc(i):
    a = J["accessors"][i]; v = J["bufferViews"][a["bufferView"]]; k = SO[a["type"]]; return np.frombuffer(B, LO[a["componentType"]], a["count"] * k, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, k)
moiB = [] # khối dữ liệu thêm vào
def them(x, kieu, target=None, mm=False):
    x = np.asarray(x); t = {"f": 5126, "u": 5125, "H": 5123, "B": 5121}[kieu]; x = x.astype(LO[t]); J["bufferViews"].append({"buffer": 0, "moi": len(moiB), "byteLength": x.nbytes, **({"target": target} if target else {})}); moiB.append(x.tobytes())
    k = x.shape[1] if x.ndim > 1 else 1; a = {"bufferView": len(J["bufferViews"]) - 1, "componentType": t, "count": len(x), "type": {v: k_ for k_, v in SO.items()}[k]}
    if mm: a["min"] = np.atleast_1d(x.min(0)).tolist(); a["max"] = np.atleast_1d(x.max(0)).tolist()
    J["accessors"].append(a); return len(J["accessors"]) - 1
TEN = {x.get("name"): i for i, x in enumerate(NO)}; CHA = {c: i for i, x in enumerate(NO) for c in x.get("children", [])}
def vt(ten):
    i = TEN[ten]; p = np.zeros(3)
    while i in CHA: p += A(NO[i].get("translation", [0, 0, 0])); i = CHA[i]
    return p + A(NO[i].get("translation", [0, 0, 0]))
Q = {k: vt(k) for k in ("Pelvis", "Reactor", *(a + "_" + s for a in ("Femur", "Knee", "Ankle", "Shoulder", "Elbow") for s in "RL"))}
# ---------- số đo trên mô hình mới (tọa độ của tệp gốc)
THAN = (Ry(rad(13.5)), A([-0.047, 0, 0]), A([0, 0, 0.08])) # xoay thẳng, tâm xoay, dời
th = lambda v: (v - THAN[1]) @ THAN[0].T + THAN[2]
# phép đưa chân trái soi gương thành chân phải của mô hình mới (đo bằng cách khớp hai chân), theo từng khúc: góc xoay quanh trục đứng, dời
GUONG = {"Femur": (-15.0, A([-0.030, 0.002, -0.041])), "Knee": (-10.2, A([-0.010, -0.002, -0.045])), "Ankle": (-10.4, A([-0.021, 0.003, -0.028]))}
CHAN = {"Femur": A([0.265, 0.06, -0.16]), "Knee": A([0.305, -0.255, -0.06]), "Ankle": A([0.39, -0.6815, -0.10])}
def khopP(k, s):
    if s == "L": return CHAN[k]
    v = CHAN[k] * A([-1, 1, 1]); k2 = [k] + ([{"Knee": "Femur", "Ankle": "Knee"}[k]] if k != "Femur" else []); return np.mean([Ry(rad(GUONG[q][0])) @ v + GUONG[q][1] for q in k2], 0)
NONG = {"R": dict(truc=dv(A([-0.395, -0.353, 0.848])), qua=A([-0.679, 0.056, -0.010]), mieng=A([-0.87, -0.08, 0.33])), "L": dict(truc=dv(A([0.315, -0.452, 0.835])), qua=A([0.699, 0.028, 0.202]), mieng=A([0.82, -0.10, 0.50]))}
KHUYU = {"R": (A([-0.545, 0.315, -0.23]), A([-0.585, 0.315, -0.15])), "L": (A([0.555, 0.315, -0.25]), A([0.585, 0.315, -0.15]))} # điểm khuỷu sau khi nắn thẳng thân, chỗ đặt khớp mới
VAI = {"R": A([-0.47, 0.47, -0.14]), "L": A([0.47, 0.47, -0.14])}
NGHI = {"R": (-3.0, -22.0), "L": (3.0, -24.0)} # hướng cẳng tay ở tư thế nghỉ mới: lệch ngang, ngẩng (độ)
# ---------- cắt cụm nòng Gatling
L = Luoi(*doc(moi)); d = NONG["R"]["truc"]; q0 = NONG["R"]["qua"]
def tru(p, s0, r):
    w = p - q0; s = w @ d; e = np.linalg.norm(w - s[:, None] * d, axis=1); return np.maximum(s0 - s, e - r)
S0 = 0.175 - q0 @ d
L.cat("nong", "hull", lambda p: tru(p, S0, 0.135), 0.2)
for g_ in (0, 1): print("vá", L.ten[g_], L.va(g_, [-0.62, 0.02, 0.0]))
nong = L.G == 1; V = np.zeros((L.inv.max() + 1, 3)); V[L.inv] = L.P
# trục thật của cụm nòng: vành và đầu nòng phải quay không đảo
pn = V[np.unique(L.inv[L.F[nong]])]
def dao(x):
    dd = dv(d + np.cross(d, [0, 1, 0]) * x[0] + np.cross(d, np.cross(d, [0, 1, 0])) * x[1]); qq = q0 + np.cross(d, [0, 1, 0]) * x[2] + np.cross(d, np.cross(d, [0, 1, 0])) * x[3]
    w = pn - qq; s = w @ dd; e = w - s[:, None] * dd; u = dv(np.cross(dd, [0, 1, 0])); v = np.cross(dd, u); a = np.arctan2(e @ v, e @ u); r = np.linalg.norm(e, axis=1); t = 0
    for lo in (0.10, 0.18, 0.28):
        k = (s > lo) & (s < lo + 0.12); m = [r[k & (np.floor((a + np.pi) / (np.pi / 3) - 1e-9) == i)].max(initial=0) for i in range(6)]; t += np.var(m)
    return t + (x[0] ** 2 + x[1] ** 2) * 0.004, dd, qq
x = np.zeros(4); b0 = dao(x)[0]; st = np.array([0.03, 0.03, 0.01, 0.01])
for _ in range(600):
    y = x + np.random.default_rng(_).normal(size=4) * st; v = dao(y)[0]
    if v < b0: x, b0 = y, v
    elif _ % 100 == 99: st = st * 0.6
_, d, q0 = dao(x); print("trục nòng", d.round(3), q0.round(3), "độ lệch", b0 ** 0.5); NONG["R"]["truc"], NONG["R"]["qua"] = d, q0
# ---------- chia vùng, trọng số trên lưới thân
F = L.F[~nong]; K = ke(L.inv[F], len(V)); W3 = th(V); X, Y, Z = W3.T; x0 = V[:, 0]; y0 = V[:, 1]
TK = ["Pelvis", "Reactor", "Femur_R", "Knee_R", "Ankle_R", "Shoulder_R", "Elbow_R", "Femur_L", "Knee_L", "Ankle_L", "Shoulder_L", "Elbow_L"]; assert [NO[i]["name"] for i in J["skins"][0]["joints"]] == TK
ID = {k: i for i, k in enumerate(TK)}; W = np.zeros((len(V), 12)); w = mem(Y - 0.238, 0.012); W[:, 1] = w; W[:, 0] = 1 - w
def nhap(m, k, t):
    t = np.where(m, t, 0); W[:] *= (1 - t)[:, None]; W[:, ID[k]] += t
vung = {}
for s, sg in (("R", -1), ("L", 1)):
    a = sg * x0; f = sg * X
    m = loang(K, [gan(V, NONG[s]["mieng"] if s == "L" else A([-0.62, 0.20, -0.30]))], (a > 0.36) & (y0 < 0.47) & (y0 > -0.25) & ((a > 0.45) | (y0 > 0.1))) ; vung["tay" + s] = m
    c = loang(K, [gan(V, [sg * 0.45, -0.94, 0.2])], (f > np.where(Y > -0.05, 0.135, 0.03)) & (Y < 0.232) & ~m); vung["chan" + s] = c
    nhap(m, "Shoulder_" + s, mem(0.43 + 0.0 * Y - Y, 0.03)); nhap(m, "Elbow_" + s, mem(0.338 - Y, 0.010))
    nhap(c, "Femur_" + s, np.maximum(mem(f - 0.15, 0.015), mem(-0.06 - Y, 0.02)) * mem(0.225 - Y, 0.008))
    nhap(c, "Knee_" + s, mem(-0.215 + (a - 0.40) * 0.26 - y0, 0.012)); nhap(c, "Ankle_" + s, mem(-0.735 - (V[:, 2] + 0.05) * 0.11 - y0, 0.012))
print({k: int(v.sum()) for k, v in vung.items()})
# ---------- phép nắn từng khớp: v -> q + M (v - p)
T = {"Pelvis": (THAN[0], THAN[1], THAN[2]), "Reactor": (THAN[0], THAN[1], THAN[2])}
def khuc(p0, p1, q0_, q1_, yaw):
    """đoạn xương p0-p1 của mô hình mới về q0-q1: xoay thẳng, xoay theo hướng xương, co giãn dọc xương"""
    R0 = Ry(rad(yaw)); a = R0 @ (p1 - p0); c = q1_ - q0_; u = dv(c); return (np.eye(3) + (np.linalg.norm(c) / np.linalg.norm(a) - 1) * np.outer(u, u)) @ quay(a, c) @ R0, p0, q0_
for s in "RL":
    p = {k: khopP(k, s) for k in CHAN}
    T["Femur_" + s] = khuc(p["Femur"], p["Knee"], Q["Femur_" + s], Q["Knee_" + s], -GUONG["Femur"][0] / 2); T["Knee_" + s] = khuc(p["Knee"], p["Ankle"], Q["Knee_" + s], Q["Ankle_" + s], -GUONG["Knee"][0] / 2); T["Ankle_" + s] = (Ry(rad(-GUONG["Ankle"][0] / 2)), p["Ankle"], Q["Ankle_" + s])
    k0, k1 = KHUYU[s]; pe = THAN[0].T @ (k0 - THAN[2]) + THAN[1]; Q["Shoulder_" + s], Q["Elbow_" + s] = VAI[s], k1
    T["Shoulder_" + s] = (THAN[0], pe, k1)
    yw, pt = goc(NONG[s]["truc"]); a1, b1 = NGHI[s]; r = np.cross([0, 1, 0], huong(a1, 0)); R1 = Ry(rad(a1 - yw)); t = rad(pt - b1); C = np.array([[0, -r[2], r[1]], [r[2], 0, -r[0]], [-r[1], r[0], 0]]); R1 = (np.eye(3) + np.sin(t) * C + (1 - np.cos(t)) * C @ C) @ R1
    T["Elbow_" + s] = (R1, pe, k1); NONG[s]["nghi"] = R1 @ NONG[s]["truc"]; print(s, "hướng nòng gốc", np.round((yw, pt), 1), "nghỉ", np.round(goc(NONG[s]["nghi"]), 1))
ap = lambda k, v: (v - T[k][1]) @ T[k][0].T + T[k][2]
j1, j2, t = hai(W); t = np.round(t * 255) / 255
def nan(P, N, i1, i2, t):
    o = np.zeros_like(P); m = np.zeros_like(N)
    for j, k in enumerate(TK):
        for ii, tt in ((i1, t), (i2, 1 - t)):
            c = ii == j
            if c.any(): o[c] += ap(k, P[c]) * tt[c, None]; m[c] += (N[c] @ np.linalg.inv(T[k][0])) * tt[c, None]
    return o, m / (np.linalg.norm(m, axis=1)[:, None] + 1e-9)
vi = np.unique(F); so = np.zeros(len(L.P), int); so[vi] = np.arange(len(vi)); iv = L.inv[vi]; P1, N1 = nan(L.P[vi], L.N[vi], j1[iv], j2[iv], t[iv]); F1 = so[F]
print("vỏ", len(vi), "đỉnh", len(F1), "tam giác", P1.min(0).round(3), P1.max(0).round(3))
if xem: np.savez(xem + ".npz", P=P1, F=F1, W=W[iv])
# ---------- xương mới, hoạt ảnh tay
def dat(ten, vi_, xoay=None): NO[TEN[ten]]["translation"] = [round(float(x), 6) for x in vi_]; xoay is not None and NO[TEN[ten]].__setitem__("rotation", [float(x) for x in xoay])
cuR = {s: (vt("Shoulder_" + s), vt("Elbow_" + s)) for s in "RL"}; cuT = {s: A(NO[TEN["Elbow_" + s]]["translation"]) for s in "RL"}; cuD = {s: qm(NO[TEN[k]]["rotation"])[:, 2] for s, k in (("R", "Gatling"), ("L", "Plasma"))}
for s in "RL": dat("Shoulder_" + s, Q["Shoulder_" + s] - Q["Reactor"]); dat("Elbow_" + s, Q["Elbow_" + s] - Q["Shoulder_" + s])
def lay(an, nut, path):
    for c in an["channels"]:
        if c["target"]["node"] == TEN[nut] and c["target"]["path"] == path: return c
def mau(tg, gt, t, q):
    k = np.clip(np.searchsorted(tg, t, "right") - 1, 0, len(tg) - 2); u = np.clip((t - tg[k]) / (tg[k + 1] - tg[k]), 0, 1)[:, None]; a, c = gt[k], gt[k + 1]
    if q: c = np.where((a * c).sum(1)[:, None] < 0, -c, c)
    o = a * (1 - u) + c * u; return o / np.linalg.norm(o, axis=1)[:, None] if q else o
def huongMoi(s, dc):
    """hướng cẳng tay cũ (cúi 55 độ lúc nghỉ, 0 độ lúc bắn) sang hướng mới (cúi 22 độ lúc nghỉ, 0 độ lúc bắn)"""
    yc, pc = goc(dc); y1, p1 = goc(cuD[s]); a1, b1 = NGHI[s]; k = np.clip(pc / p1, 0, 1.4); return huong(yc + (a1 - y1) * min(k, 1), b1 * k if pc < 0 else pc)
for an in J["animations"]:
    for s in "RL":
        cs, ce, ct = lay(an, "Shoulder_" + s, "rotation"), lay(an, "Elbow_" + s, "rotation"), lay(an, "Elbow_" + s, "translation")
        if ct:
            sm = an["samplers"][ct["sampler"]]; an["samplers"].append({**sm, "output": them(acc(sm["output"]) - cuT[s] + (Q["Elbow_" + s] - Q["Shoulder_" + s]), "f")}); ct["sampler"] = len(an["samplers"]) - 1
        if not ce: continue
        se = an["samplers"][ce["sampler"]]; tg = acc(se["input"])[:, 0].astype(float); qe = acc(se["output"]).astype(float); qs = np.tile([0, 0, 0, 1.0], (len(tg), 1))
        if cs: ss = an["samplers"][cs["sampler"]]; qs = mau(acc(ss["input"])[:, 0].astype(float), acc(ss["output"]).astype(float), tg, True)
        o = []
        for a, c in zip(qs, qe): RS = qm(a); o.append(mq(quay(NONG[s]["nghi"], RS.T @ huongMoi(s, RS @ qm(c) @ cuD[s]))))
        an["samplers"].append({**se, "output": them(np.array(o), "f")}); ce["sampler"] = len(an["samplers"]) - 1
# ---------- súng: nút Gatling ở chân cụm nòng, Rotor_7 mang lưới cụm nòng, Plasma ở miệng nòng
zt = lambda d: mq(quay([0, 0, 1], d))
gocN = q0 + d * (S0 + q0 @ d); s_ = (pn - q0) @ d; gocN = q0 + d * (s_.min()); dai = s_.max() - s_.min(); tamN = ap("Elbow_R", gocN[None])[0]; qR = zt(NONG["R"]["nghi"]); dat("Gatling", tamN - Q["Elbow_R"], qR)
f = L.F[nong]; vi2 = np.unique(f); so2 = np.zeros(len(L.P), int); so2[vi2] = np.arange(len(vi2)); P2 = (ap("Elbow_R", L.P[vi2]) - tamN) @ qm(qR); N2 = L.N[vi2] @ T["Elbow_R"][0].T @ qm(qR); print("cụm nòng", len(f), "tam giác", P2.min(0).round(3), P2.max(0).round(3), "dài", round(dai, 3))
pl = NONG["L"]; mi = pl["qua"] + pl["truc"] * ((V[vung["tayL"]] - pl["qua"]) @ pl["truc"]).max(); qL = zt(pl["nghi"]); mieng = ap("Elbow_L", mi[None])[0]; dat("Plasma", mieng - pl["nghi"] * 0.045 - Q["Elbow_L"], qL)
print("miệng Plasma lúc nghỉ", mieng.round(3), "đầu nòng Gatling", (tamN + NONG["R"]["nghi"] * dai).round(3))
# 10 ụ phòng không, hai giàn tên lửa: đặt lên mặt vỏ mới (tọa độ sau khi nắn, độ cao tìm trên mặt vỏ)
def mat(x, z):
    """độ cao mặt vỏ phía trên điểm (x, z)"""
    a, b_, c = P1[F1[:, 0]], P1[F1[:, 1]], P1[F1[:, 2]]; dt = (b_[:, 2] - c[:, 2]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b_[:, 0]) * (a[:, 2] - c[:, 2]); dt = np.where(np.abs(dt) < 1e-12, 1e-12, dt); u = ((b_[:, 2] - c[:, 2]) * (x - c[:, 0]) + (c[:, 0] - b_[:, 0]) * (z - c[:, 2])) / dt; v = ((c[:, 2] - a[:, 2]) * (x - c[:, 0]) + (a[:, 0] - c[:, 0]) * (z - c[:, 2])) / dt; k = (u >= 0) & (v >= 0) & (u + v <= 1); return (a[k, 1] * u[k] + b_[k, 1] * v[k] + c[k, 1] * (1 - u[k] - v[k])).max()
AAX = [(0.60, -0.10), (0.51, -0.20), (0.40, -0.12), (0.27, -0.12), (0.13, -0.02)]
for i in range(10):
    sg = -1 if i % 2 == 0 else 1; x_, z_ = AAX[i // 2]; y_ = min(mat(x_, z_), mat(-x_, z_)); y_ = mat(sg * x_, z_); dat("AA_0%d" % i, A([sg * x_, y_ + 0.026, z_]) - Q["Reactor"]); print("ụ", i, round(sg * x_, 2), round(y_, 3), z_)
for s, sg in (("SAM_-1", -1), ("SAM_1", 1)): dat(s, A([sg * 0.335, 0.80, -0.06]) - Q["Reactor"])
# ---------- lưới, ảnh
pr = J["meshes"][NO[TEN["T35_Armor"]]["mesh"]]["primitives"]; assert len(pr) == 1
jj = np.zeros((len(vi), 4), int); ww = np.zeros((len(vi), 4)); jj[:, 0], jj[:, 1] = j1[iv], j2[iv]; ww[:, 0], ww[:, 1] = t[iv], 1 - t[iv]
pr[0] = {"attributes": {"POSITION": them(P1, "f", 34962, True), "NORMAL": them(N1, "f", 34962), "TEXCOORD_0": them(L.U[vi], "f", 34962), "JOINTS_0": them(jj, "H", 34962), "WEIGHTS_0": them(ww, "f", 34962)}, "indices": them(F1.reshape(-1), "u", 34963), "material": 0}
J["meshes"][NO[TEN["Rotor_7"]]["mesh"]]["primitives"] = [{"attributes": {"POSITION": them(P2, "f", 34962, True), "NORMAL": them(N2, "f", 34962), "TEXCOORD_0": them(L.U[vi2], "f", 34962)}, "indices": them(so2[f].reshape(-1), "u", 34963), "material": 0}]
for k in ("Gatling", "Plasma", "SAM_-1", "SAM_1"): NO[TEN[k]].pop("mesh", None)
ib = np.array([np.eye(4)] * 12)
for j, k in enumerate(TK): ib[j][:3, 3] = -Q[k]
J["skins"][0]["inverseBindMatrices"] = them(ib.transpose(0, 2, 1).reshape(12, 16), "f")
for im, (ten, co) in zip(J["images"], (("mau", 4096), ("phap", 4096), ("mr", 2048))):
    I = Image.open(f"{anh}/titan_{ten}.png").convert("RGB"); I = I if I.size[0] == co else I.resize((co, co), Image.LANCZOS); o = io.BytesIO(); I.save(o, "JPEG", quality=92, subsampling=0); J["bufferViews"].append({"buffer": 0, "moi": len(moiB), "byteLength": len(o.getvalue())}); moiB.append(o.getvalue()); im["bufferView"] = len(J["bufferViews"]) - 1; im["mimeType"] = "image/jpeg"; print("ảnh", ten, I.size, len(o.getvalue()) // 1024, "KB")
# ---------- dọn dữ liệu không còn ai dùng, đóng gói
luoi = sorted({x["mesh"] for x in NO if "mesh" in x}); dm = {m: i for i, m in enumerate(luoi)}; J["meshes"] = [J["meshes"][m] for m in luoi]
for x in NO:
    if "mesh" in x: x["mesh"] = dm[x["mesh"]]
for an in J["animations"]:
    us = sorted({c["sampler"] for c in an["channels"]}); dn = {k: i for i, k in enumerate(us)}; an["samplers"] = [an["samplers"][k] for k in us]
    for c in an["channels"]: c["sampler"] = dn[c["sampler"]]
da = {}; ds = []
def lai(i):
    if i not in da: da[i] = len(ds); ds.append(J["accessors"][i])
    return da[i]
for m in J["meshes"]:
    for p in m["primitives"]:
        p["attributes"] = {k: lai(v) for k, v in p["attributes"].items()}
        if "indices" in p: p["indices"] = lai(p["indices"])
for s in J["skins"]: s["inverseBindMatrices"] = lai(s["inverseBindMatrices"])
for an in J["animations"]:
    for s in an["samplers"]: s["input"] = lai(s["input"]); s["output"] = lai(s["output"])
J["accessors"] = ds; out = bytearray(); vs = []; dv_ = {}
def lv(i):
    if i not in dv_:
        v = J["bufferViews"][i]; raw = moiB[v["moi"]] if "moi" in v else B[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]; out.extend(b"\0" * (-len(out) % 4)); dv_[i] = len(vs); vs.append({"buffer": 0, "byteOffset": len(out), "byteLength": len(raw), **{k: v[k] for k in ("byteStride", "target") if k in v}}); out.extend(raw)
    return dv_[i]
for a in J["accessors"]: a["bufferView"] = lv(a["bufferView"])
for im in J["images"]: im["bufferView"] = lv(im["bufferView"])
J["bufferViews"] = vs; out.extend(b"\0" * (-len(out) % 4)); J["buffers"] = [{"byteLength": len(out)}]
js = json.dumps(J, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4)
glb = struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(out)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(out), 0x004E4942) + bytes(out)
if xem: open(xem, "wb").write(glb)
gz = gzip.compress(glb, 9); open(ra, "w").write('window.__T35="' + base64.b64encode(gz).decode() + '";\n'); print("GLB", len(glb) // 1024, "KB, gzip", len(gz) // 1024, "KB")
