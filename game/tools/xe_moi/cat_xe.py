# Cắt mô hình xe liền khối thành các phần cứng (thân, tháp, nòng, bánh…), vá mặt cắt. Chạy: python3 cat_xe.py <thư mục GLB> <thư mục ra> [tên xe]
import sys, os, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../linh_moi"))
from gan_xuong import doc, han, dv, A
from so_do_xe import XE
class Luoi:
    def __init__(s, P, N, U, F):
        V, inv = han(P); s.P, s.N, s.U, s.F, s.inv = V[inv], N, U, F, inv; s.G = np.zeros(len(F), int); s.ten = ["hull"]; s.moi = set()
    def cat(s, ten, tu, f, loi=None):
        """tách phần f < 0 của phần tu thành phần mới; loi: chỉ giữ mảng lớn hơn tỉ lệ này của mảng lớn nhất"""
        g0 = s.ten.index(tu); s.ten.append(ten); g = len(s.ten) - 1; k = np.where(s.G == g0)[0]; val = f(s.P); val = np.where(np.abs(val) < 2e-4, 2e-4, val)
        q = val[s.F[k]] < 0; n = q.sum(1); s.G[k[n == 3]] = g; k = k[(n == 1) | (n == 2)]
        nv, ni = len(s.P), int(s.inv.max()) + 1; p, nn, u, iv, dem, gd = [], [], [], [], {}, {}
        def giao(a, b):
            if (a, b) in dem: return dem[(a, b)]
            if (b, a) in dem: return dem[(b, a)]
            ia, ib = s.inv[a], s.inv[b]; x, y = (a, b) if ia < ib else (b, a); key = (min(ia, ib), max(ia, ib))
            if key not in gd:
                lo, hi = 0.0, 1.0; am = val[x] < 0
                for _ in range(14):
                    m = (lo + hi) / 2; v = f((s.P[x] + (s.P[y] - s.P[x]) * m)[None])[0]
                    if (v < 0) == am: lo = m
                    else: hi = m
                gd[key] = ((lo + hi) / 2, ni + len(gd))
            t, i = gd[key]; p.append(s.P[x] + (s.P[y] - s.P[x]) * t); nn.append(dv(s.N[x] * (1 - t) + s.N[y] * t + 1e-9)); u.append(s.U[x] * (1 - t) + s.U[y] * t); iv.append(i); dem[(a, b)] = nv + len(p) - 1; return dem[(a, b)]
        F, G, bo = [], [], np.zeros(len(s.F), bool)
        for j in k:
            t = s.F[j].tolist(); am = [val[i] < 0 for i in t]; m = [i for i in range(3) if am.count(am[i]) == 1][0]; a, b, c = t[m], t[(m + 1) % 3], t[(m + 2) % 3]
            x, y = giao(a, b), giao(a, c); ga, gb = (g, g0) if am[m] else (g0, g); F += [[a, x, y], [x, b, c], [x, c, y]]; G += [ga, gb, gb]; bo[j] = 1
        if p: s.P = np.concatenate([s.P, p]); s.N = np.concatenate([s.N, nn]); s.U = np.concatenate([s.U, u]); s.inv = np.concatenate([s.inv, iv])
        s.F = np.concatenate([s.F[~bo], np.array(F, int).reshape(-1, 3)]); s.G = np.concatenate([s.G[~bo], np.array(G, int)])
        f3 = s.inv[s.F]; e = np.sort(np.stack([f3[:, [0, 1]], f3[:, [1, 2]], f3[:, [2, 0]]], 1), 2); s.F = s.F[(e[:, :, 0] != e[:, :, 1]).all(1)]; s.G = s.G[(e[:, :, 0] != e[:, :, 1]).all(1)]
        s.don(g, g0, loi)
    def don(s, g, g0, loi):
        """mảnh vụn của phần mới trả lại phần cũ, mảnh vụn của phần cũ nằm lơ lửng thì theo phần mới"""
        for a, b, nho in ((g, g0, loi), (g0, g, 0.004)):
            if nho is None: nho = 0.004
            k = np.where(s.G == a)[0]; f = s.inv[s.F[k]]; pa = {}
            def tim(x):
                while pa.setdefault(x, x) != x: pa[x] = pa[pa[x]]; x = pa[x]
                return x
            for x, y, z in f.tolist(): x, y, z = tim(x), tim(y), tim(z); pa[y] = x; pa[z] = x if tim(z) != x else pa[z]
            c = np.array([tim(x) for x in f[:, 0].tolist()]); u, n = np.unique(c, return_counts=True)
            if len(u) > 1: s.G[k[np.isin(c, u[n < nho * n.max()])]] = b
    def va(s, g, diem=None, huong=None):
        """vá các lỗ của phần g: mỗi vòng biên cắt tai trên mặt phẳng của vòng; một màu lấy ở điểm diem"""
        k = np.where(s.G == g)[0]; F = s.F[k]; f = s.inv[F]; e = {}
        for i, t in enumerate(f.tolist()):
            for q in range(3): e[(t[q], t[(q + 1) % 3])] = (F[i, q], F[i, (q + 1) % 3])
        ke = {}
        for (a, b), v in e.items():
            if (b, a) not in e: ke.setdefault(a, []).append((b, v[0]))
        so = 0
        while ke:
            a0 = next(iter(ke)); vong = []; a = a0; tham = {}
            while a in ke:
                if a in tham: vong = vong[tham[a]:]; break
                tham[a] = len(vong); b, v = ke[a].pop(); 
                if not ke[a]: del ke[a]
                vong.append(v); a = b
            if len(vong) < 3: continue
            so += s.lap(g, vong[::-1], diem)
        return so
    def lap(s, g, v, diem):
        P = s.P[v]; c = P.mean(0); n = np.cross(P - c, np.roll(P, -1, 0) - c).sum(0)
        if np.linalg.norm(n) < 1e-9: return 0
        n = dv(n); a = dv(np.cross(n, [0.3, 1, 0.2])); b = np.cross(n, a); Q = np.stack([(P - c) @ a, (P - c) @ b], 1)
        if diem is None: u = s.U[v].mean(0) * 0 + s.U[v[0]]
        else: u = s.mau(diem)
        n0 = len(s.P); s.P = np.concatenate([s.P, P]); s.N = np.concatenate([s.N, np.tile(n, (len(v), 1))]); s.U = np.concatenate([s.U, np.tile(u, (len(v), 1))]); s.inv = np.concatenate([s.inv, s.inv[v]])
        T = tai(Q); s.F = np.concatenate([s.F, np.array(T, int).reshape(-1, 3) + n0]); s.G = np.concatenate([s.G, np.full(len(T), g)]); return 1
    def mau(s, d):
        t = s.P[s.F].mean(1); i = ((t - A(d)) ** 2).sum(1).argmin(); return s.U[s.F[i]].mean(0)
def tai(Q):
    """tam giác hóa đa giác đơn (cắt tai)"""
    i = list(range(len(Q))); T = []; dt = lambda a, b, c: (Q[b][0] - Q[a][0]) * (Q[c][1] - Q[a][1]) - (Q[c][0] - Q[a][0]) * (Q[b][1] - Q[a][1])
    while len(i) > 3:
        tot = None
        for k in range(len(i)):
            a, b, c = i[k - 1], i[k], i[(k + 1) % len(i)]; s = dt(a, b, c)
            if s <= 1e-12: continue
            if any(dt(a, b, p) >= 0 and dt(b, c, p) >= 0 and dt(c, a, p) >= 0 for p in i if p not in (a, b, c)): continue
            l = ((Q[a] - Q[c]) ** 2).sum()
            if tot is None or l < tot[0]: tot = (l, k)
        k = tot[1] if tot else 0; T.append((i[k - 1], i[k], i[(k + 1) % len(i)])); i.pop(k)
    T.append(tuple(i)); return T
def dung(vao, ten):
    S = XE[ten]; L = Luoi(*doc(f"{vao}/{ten}.glb"))
    for c in S["cat"]:
        if c.get("bo"): continue
        L.cat(c["ten"], c["tu"], c["f"], c.get("loi")); print("  ", c["ten"], int((L.G == L.ten.index(c["ten"])).sum()), "tam giác")
    return S, L
if __name__ == "__main__":
    vao, ra = sys.argv[1:3]; os.makedirs(ra, exist_ok=True)
    for ten in sys.argv[3:] or XE:
        print(ten); S, L = dung(vao, ten); n = [L.va(g) for g in range(len(L.ten))]; print("   vá", dict(zip(L.ten, n)), "tổng", len(L.F))
        np.savez(f"{ra}/{ten}.npz", P=L.P, N=L.N, U=L.U, F=L.F, G=L.G, ten=np.array(L.ten))
