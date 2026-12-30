# Gắn khớp cho mô hình người liền khối: mỗi đỉnh theo tối đa hai khớp. Chạy: python3 gan_xuong.py <thư mục GLB> <thư mục ra>
# Cách làm: hàn đỉnh trùng, loang trên lưới từ bàn tay, bàn chân, đỉnh đầu cho tới mặt cắt ở vai, hông, cổ; trong mỗi chi, chuyển khớp ở mặt cắt vuông góc với xương, dải chuyển hẹp nên mảng giáp giữ cứng.
import sys, json, struct, numpy as np
from so_do import NGUOI
def doc(p):
    b = open(p, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]
    def acc(i):
        a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; o = v.get("byteOffset", 0) + a.get("byteOffset", 0)
        t = {5126: "<f4", 5125: "<u4", 5123: "<u2"}[a["componentType"]]; k = {"VEC3": 3, "VEC2": 2, "VEC4": 4, "SCALAR": 1}[a["type"]]
        return np.frombuffer(B, t, a["count"] * k, o).reshape(-1, k)
    q = j["meshes"][0]["primitives"][0]; a = q["attributes"]
    return acc(a["POSITION"]).astype(np.float64), acc(a["NORMAL"]).astype(np.float64), acc(a["TEXCOORD_0"]).astype(np.float64), acc(q["indices"]).reshape(-1, 3).astype(np.int64)
KHOP = ["hong", "torso", "head", "padL", "upperL", "lowerL", "handL", "padR", "upperR", "lowerR", "handR", "thL", "goiL", "shL", "ftL", "thR", "goiR", "shR", "ftR", "gun", "quay"]
ID = {k: i for i, k in enumerate(KHOP)}
A = lambda x: np.array(x, float)
dv = lambda v: v / np.linalg.norm(v)
def mem(d, b):
    x = np.clip(d / (2 * b) + 0.5, 0, 1); return x * x * (3 - 2 * x)
def han(P):
    k = np.round(P / 2e-4).astype(np.int64); u, inv = np.unique(k, axis=0, return_inverse=True); inv = inv.reshape(-1)
    W = np.zeros((len(u), 3)); np.add.at(W, inv, P); W /= np.bincount(inv)[:, None]; return W, inv
def ke(F, n):
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); e = np.unique(np.sort(e, 1), axis=0); e = e[e[:, 0] != e[:, 1]]
    L = [[] for _ in range(n)]
    for a, b in e.tolist(): L[a].append(b); L[b].append(a)
    return L
def loang(L, bd, cho):
    m = np.zeros(len(L), bool); st = [int(i) for i in bd if cho[i]]; m[st] = True
    while st:
        i = st.pop()
        for j in L[i]:
            if cho[j] and not m[j]: m[j] = True; st.append(j)
    return m
gan = lambda V, p: int(np.argmin(((V - A(p)) ** 2).sum(1)))
def nguoi(ten, V, L):
    S = NGUOI[ten]; n = len(V); W = np.zeros((n, len(KHOP)))
    # thân: hông dưới thắt lưng, ngực ở trên
    w = mem(V[:, 1] - S["eo"][0], S["eo"][1]); W[:, ID["torso"]] = w; W[:, ID["hong"]] = 1 - w
    def nhap(mask, tr, khop, d, b):
        """đỉnh trong mask: phần của mọi khớp hiện có nhân (1 - t), khớp mới nhận t"""
        t = np.where(mask, mem(d, b), 0); W[:] *= (1 - t)[:, None]; W[:, ID[khop]] += t
    cat = lambda p, h: (V - A(p)) @ dv(A(h))
    # đầu
    p, h, b = S["co"]; d = cat(p, h); m = loang(L, [gan(V, [0, S.get("dinh", 0.85), 0.0])], (d > -b) & (np.abs(V[:, 0]) < np.where(V[:, 1] > S["dau"][1] + 0.05, 0.142, 0.108)) & (V[:, 2] > S["sau"])); nhap(m, None, "head", d, b); vung = {"head": m}
    for f, s in enumerate("LR"):
        T = {k: A(v) for k, v in S["tay"][f].items()}; p, h, b = S["vai" if f == 0 else "vai2"]
        d = cat(p, h); cho = (d > -b)
        for q in S.get("cam", []): cho &= ~np.all((V > A(q[0])) & (V < A(q[1])), 1)
        m = loang(L, [gan(V, T["K"])], cho); vung["tay" + s] = m
        nhap(m, None, "pad" + s, d, b)
        a, c = dv(T["E"] - T["S"]), dv(T["W"] - T["E"])
        nhap(m, None, "upper" + s, cat(T["S"] + (T["E"] - T["S"]) * S["mu"], a), 0.022)
        nhap(m, None, "lower" + s, cat(T["E"], a + c), 0.035)
        nhap(m, None, "hand" + s, cat(T["W"], dv(T["K"] - T["W"]) + c), 0.02)
    for f, s in enumerate("LR"):
        C = {k: A(v) for k, v in S["chan"][f].items()}; sg = 1 - 2 * f
        # mặt cắt háng: từ đáy chậu chéo lên bên hông
        h = [sg * 0.28, -0.96, 0]; p = [C["H"][0], C["H"][1] - 0.035 + S["hang"], C["H"][2]]; d = cat(p, h)
        ben = sg * V[:, 0] > -0.004 if ten != "cong_binh" else sg * (V[:, 0] - 0.02) > -0.004
        m = loang(L, [gan(V, C["C"])], (d > -0.05) & ben & ~vung["tay" + s]); vung["chan" + s] = m
        # đáy chậu ở giữa hai chân theo hông
        g0 = mem(sg * (V[:, 0] - (0.02 if ten == "cong_binh" else 0)) - 0.035, 0.03); w = np.where(m, mem(d, 0.045) * np.maximum(g0, mem(-V[:, 1] - 0.2, 0.05)), 0); W *= (1 - w)[:, None]; W[:, ID["th" + s]] += w
        a, c = dv(C["G"] - C["H"]), dv(C["C"] - C["G"]); g = a + c
        nhap(m, None, "goi" + s, cat(C["G"] + A([0, 0.055, 0]), g), 0.02)
        nhap(m, None, "sh" + s, cat(C["G"] - A([0, 0.055, 0]), g), 0.02)
        nhap(m, None, "ft" + s, cat(C["C"] + A([0, -0.005, 0]), [0, -0.96, 0.28]), 0.022)
    if "quay" in S: # cánh tay máy trên ba lô của Thợ Sửa: một khớp ở gốc tay
        q = S["quay"]; d = cat(q["goc"], q["huong"]); m = loang(L, [gan(V, q["moi"])], (d > -q["b"]) & ~vung["head"]); vung["quay"] = m; nhap(m, None, "quay", d, q["b"])
    for q in S.get("ep", []): # vật dính liền bàn tay: ép cả khối theo một khớp
        x = V @ A(q["truc"]).T; m = np.all((x > A(q["tu"])) & (x < A(q["den"])), 1); W[m] = 0; W[m, ID[q["khop"]]] = 1
    return W, vung
def hai(W):
    """giữ hai khớp nặng nhất của mỗi đỉnh"""
    o = np.argsort(-W, 1)[:, :2]; r = np.arange(len(W)); a, b = W[r, o[:, 0]], W[r, o[:, 1]]; t = a / (a + b); return o[:, 0], np.where(t > 0.985, o[:, 0], o[:, 1]), np.where(t > 0.985, 1, t)
if __name__ == "__main__":
    vao, ra = sys.argv[1:3]
    for ten in NGUOI:
        P, N, U, F = doc(f"{vao}/{ten}_n.glb"); V, inv = han(P); L = ke(inv[F], len(V)); W, vung = nguoi(ten, V, L); j1, j2, t = hai(W)
        print(ten, len(V), {k: int(v.sum()) for k, v in vung.items()}, dict(zip(KHOP, np.bincount(j1, minlength=len(KHOP)).tolist())))
        np.savez(f"{ra}/{ten}.npz", P=P, N=N, U=U, F=F, inv=inv, j1=j1[inv], j2=j2[inv], t=t[inv])
