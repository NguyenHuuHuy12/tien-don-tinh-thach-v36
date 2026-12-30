# Dựng năm lính của V48 từ mô hình người và vũ khí: gắn khớp, co ngón tay, bỏ phần không dùng, gộp vũ khí vào khớp gun.
# Chạy: python3 dung.py <thư mục GLB> <thư mục ra>. Kết quả trung gian: <ra>/<loại>.json (dem.mjs tạo mức chi tiết rồi đóng gói thành data/nhan_vat/linh.js)
import sys, json, base64, numpy as np
from so_do import NGUOI, SUNG, LINH
from gan_xuong import doc, han, ke, nguoi, hai, loang, KHOP, ID, A, dv, mem
b64 = lambda a, t: base64.b64encode(np.ascontiguousarray(a, t).tobytes()).decode()
def quay(p, tam, truc, goc):
    """quay các điểm p quanh trục đi qua tam (Rodrigues); goc: một số cho mỗi điểm"""
    v = p - tam; c, s = np.cos(goc)[:, None], np.sin(goc)[:, None]; return tam + v * c + np.cross(truc, v) * s + truc * (v @ truc)[:, None] * (1 - c)
def khung_tay(T, f):
    """hệ trục bàn tay: d cổ tay → gốc ngón, n về phía lòng bàn tay, t út → trỏ"""
    d = dv(A(T["K"]) - A(T["W"])); n = A(T["n"]); n = dv(n - d * (n @ d)); t = np.cross(n, d) if f == 0 else np.cross(d, n); return d, n, t
def nam(P, N, tay, T, f, a1, a2, cai):
    """co bốn ngón: đốt gốc a1, đốt giữa a2; ngón cái khép lại cai"""
    d, n, t = khung_tay(T, f); K = A(T["K"]); L = np.linalg.norm(A(T["T"]) - K); q = P - K; s, u = q @ d, q @ n; tr = np.cross(d, n)
    la_cai = (u > 0.36 * L) & (s < 0.72 * L); ngon = tay & ~la_cai
    g1 = np.where(ngon, a1 * mem(s, 0.014), 0); g2 = np.where(ngon, a2 * mem(s - 0.42 * L, 0.012), 0)
    k2 = K + d * 0.42 * L
    P1, N1 = quay(P, k2, tr, g2), quay(N, 0, tr, g2); P1, N1 = quay(P1, K, tr, g1), quay(N1, 0, tr, g1)
    if cai:
        B = A(T["cai"]); m = tay & la_cai; w = np.where(m, cai * mem((P - B) @ d + 0.02, 0.02), 0); tr2 = d if f == 0 else -d
        P1, N1 = quay(P1, B - n * 0.02, -tr2, w), quay(N1, 0, -tr2, w)
    return P1, N1
def gon(P, F, giu):
    """bỏ tam giác, rồi bỏ đỉnh không dùng"""
    F = F[giu]; u, inv = np.unique(F, return_inverse=True); return u, inv.reshape(-1, 3)
def mang(F, n):
    pa = np.arange(n)
    def tim(x):
        while pa[x] != x: pa[x] = pa[pa[x]]; x = pa[x]
        return x
    for a, b, c in F.tolist():
        a, b, c = tim(a), tim(b), tim(c); m = min(a, b, c); pa[a] = pa[b] = pa[c] = m
    return np.array([tim(i) for i in range(n)])
def va(D):
    """vá lỗ sau khi cắt: mỗi vòng biên thành một chùm tam giác quanh tâm"""
    F, inv = D["F"], D["inv"]; f = inv[F]; e = {}
    for i, t in enumerate(f.tolist()):
        for k in range(3): e[(t[k], t[(k + 1) % 3])] = (F[i, k], F[i, (k + 1) % 3])
    bien = {a: (b, v) for (a, b), v in e.items() if (b, a) not in e}; them = []; moi = []
    n = len(D["P"]); nv = int(inv.max()) + 1
    while bien:
        a0 = next(iter(bien)); vong = []; a = a0
        while a in bien: b, v = bien.pop(a); vong.append(v); a = b
        if len(vong) < 3: continue
        ids = [v[0] for v in vong]; c = n + len(moi); moi.append((ids, nv + len(moi)))
        for v in vong: them.append((v[1], v[0], c))
    for k in ("P", "N", "U", "t"): D[k] = np.concatenate([D[k]] + [[D[k][i].mean(0)] if k != "U" else [D[k][i[0]]] for i, _ in moi])
    for k in ("j1", "j2"): D[k] = np.concatenate([D[k]] + [[D[k][i[0]]] for i, _ in moi])
    D["inv"] = np.concatenate([inv, [j for _, j in moi]]).astype(np.int64)
    if them: D["F"] = np.concatenate([F, np.array(them)])
    return len(moi)
def lay(D, u, F):
    for k in ("P", "N", "U", "j1", "j2", "t", "inv"): D[k] = D[k][u]
    D["F"] = F
def dung_nguoi(vao, ten, nam_tay):
    P, N, U, F = doc(f"{vao}/{ten}_n.glb"); V, inv = han(P); W, vung = nguoi(ten, V, ke(inv[F], len(V))); j1, j2, t = hai(W); S = NGUOI[ten]
    D = dict(P=P, N=N, U=U, F=F, inv=inv, j1=j1[inv], j2=j2[inv], t=t[inv])
    if "cat" in S:
        bo = np.zeros(len(F), bool)
        for c in S["cat"]:
            m = np.all((V > A(c["hop"][0])) & (V < A(c["hop"][1])), 1)
            if "lat" in c: x = V @ dv(A(c["lat"][0])); m &= (x > c["lat"][1]) & (x < c["lat"][2])
            bo |= m[inv[F]].all(1)
        u, G = gon(P, F, ~bo); lay(D, u, G); u2, i2 = np.unique(D["inv"], return_inverse=True); D["inv"] = i2.reshape(-1); f = D["inv"][D["F"]]; M = mang(f, len(u2)); c = np.bincount(M[f[:, 0]], minlength=len(u2))
        print("  cắt", int(bo.sum()), "tam giác; mảng còn lại", sorted(c[c > 0].tolist())[::-1][:8]); u, G = gon(D["P"], D["F"], (c >= 0.5 * c.max())[M[f[:, 0]]]); lay(D, u, G); print("  vá", va(D), "lỗ")
    # tam giác dính giữa hai phần không kề nhau (tay dính thắt lưng, hộp đồ nghề dính đùi): cắt rời rồi vá
    f = D["j1"][D["F"]]; tay = np.isin(f, [ID[k + s] for k in ("lower", "hand") for s in "LR"]); than = np.isin(f, [ID[k] for k in ("hong", "torso", "thL", "thR")]); bo = tay.any(1) & than.any(1)
    if ten == "cong_binh": bo |= (f == ID["upperR"]).any(1) & than.any(1) & (D["P"][D["F"]][:, :, 1].mean(1) < 0.4) # tay phải buông sát sườn
    if bo.any(): u, G = gon(D["P"], D["F"], ~bo); lay(D, u, G); u2, i2 = np.unique(D["inv"], return_inverse=True); D["inv"] = i2.reshape(-1); print("  tách", int(bo.sum()), "tam giác dính, vá", va(D), "lỗ")
    for f, s in enumerate("LR"):
        if nam_tay[f]:
            tay = (D["j1"] == ID["hand" + s]) | (D["j2"] == ID["hand" + s]); D["P"], D["N"] = nam(D["P"], D["N"], tay, S["tay"][f], f, *nam_tay[f])
    return D, S
def khop_goc(S):
    """chỗ của từng khớp ở tư thế gốc (đơn vị gốc)"""
    k = {"hong": (A(S["chan"][0]["H"]) + A(S["chan"][1]["H"])) / 2, "torso": A([0, S["eo"][0], 0]), "head": A(S["dau"]), "gun": A([0, 0, 0]), "quay": A(S["quay"]["goc"]) if "quay" in S else A([0, 0, 0])}
    for f, s in enumerate("LR"):
        T, C = S["tay"][f], S["chan"][f]; k.update({"pad" + s: A(T["S"]), "upper" + s: A(T["S"]), "lower" + s: A(T["E"]), "hand" + s: A(T["W"]), "th" + s: A(C["H"]), "goi" + s: A(C["G"]), "sh" + s: A(C["G"]), "ft" + s: A(C["G"])})
    return k
def uon_ong(X, Y, inv, F, jg, bd, G0, dich, vao):
    """uốn ống dẫn: đường tâm cũ (theo khoảng cách dọc mặt ống tính từ chỗ bắt đầu) sang đường cong mới; trọng số chuyển dần từ súng sang ngực. X, Y đã ở tư thế gốc G0 của súng"""
    import heapq
    nv = int(inv.max()) + 1; V = np.zeros((nv, 3)); V[inv] = X; e = {}
    for a, b, c in inv[F].tolist():
        for i, j in ((a, b), (b, c), (c, a)): e.setdefault(i, set()).add(j); e.setdefault(j, set()).add(i)
    truc = G0[0] @ A([0, 0, -1.0]); r0 = V[np.linalg.norm(V - bd, axis=1).argmin()]; s0 = (V - bd) @ truc
    vong = [i for i in range(nv) if abs(s0[i]) < 0.02 and np.linalg.norm(V[i] - bd - truc * s0[i]) < 0.06]
    d = np.full(nv, 1e9); q = []
    for i in vong: d[i] = max(0, s0[i]); heapq.heappush(q, (d[i], i))
    while q:
        a, i = heapq.heappop(q)
        if a > d[i]: continue
        for j in e.get(i, ()):
            if s0[j] < -0.005 and np.linalg.norm(V[j] - bd) < 0.1: continue # không lội ngược vào tay cầm
            w = a + np.linalg.norm(V[i] - V[j])
            if w < d[j]: d[j] = w; heapq.heappush(q, (w, j))
    m = d < 1e8; dai = d[m].max(); n = 48; k = np.arange(n + 1) / n * dai
    tam = np.array([V[m & (np.abs(d - x) < dai / n * 1.6)].mean(0) for x in k])
    for _ in range(3): tam[1:-1] = (tam[:-2] + tam[1:-1] * 2 + tam[2:]) / 4
    p0, p3 = tam[0], dich; L = np.linalg.norm(p3 - p0); p1, p2 = p0 + truc * L * 0.55 + A([-0.06, -0.12, 0]), p3 + vao
    t = np.arange(n + 1)[:, None] / n; moi = (1 - t) ** 3 * p0 + 3 * t * (1 - t) ** 2 * p1 + 3 * t * t * (1 - t) * p2 + t ** 3 * p3
    def khung(c):
        T = np.gradient(c, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; u = np.cross(T[0], [0, 1, 0]); u = dv(u); o = []
        for x in T: u = dv(u - x * (u @ x)); o.append(np.stack([u, np.cross(x, u), x]))
        return np.array(o)
    K0, K1 = khung(tam), khung(moi); u = d[inv]; mm = m[inv]; i = np.clip((u[mm] / dai * n), 0, n - 1e-6); a = i.astype(int); f = (i - a)[:, None]
    lx = np.einsum("nij,nj->ni", K0[a], X[mm] - (tam[a] * (1 - f) + tam[a + 1] * f)); ln = np.einsum("nij,nj->ni", K0[a], Y[mm]); lx[:, 2] *= np.linalg.norm(p3 - p0) * 1.2 / dai
    X[mm] = np.einsum("nji,nj->ni", K1[a], lx) + moi[a] * (1 - f) + moi[a + 1] * f; Y[mm] = np.einsum("nji,nj->ni", K1[a], ln)
    t = np.ones(len(X)); j2 = jg.copy(); w = np.clip((u[mm] / dai - 0.05) / 0.85, 0, 1); w = w * w * (3 - 2 * w); t[mm] = 1 - w; j2[mm] = ID["torso"]; print("  ống dẫn", int(mm.sum()), "đỉnh, dài", round(dai, 2)); return t, j2
def main(vao, ra):
    for ten, L in LINH.items():
        print(ten); D, S = dung_nguoi(vao, L["nguoi"], L["nam"]); k = S["k"]; nen = A([0, 0.951, 0]); m = lambda p: (A(p) + nen) * k
        P, N, U, F = doc(f"{vao}/{ten}_v.glb"); G = SUNG[ten]
        V, inv = han(P); M = mang(inv[F], len(V))
        # hệ của khớp gun: gốc ở tay cầm phải, +Z về phía nòng, +Y lên
        R = A(G["he"]).reshape(3, 3); c = G["k"] * k; pv = lambda p: ((A(p) - A(G["goc"])) @ R.T) * c
        jg = np.full(len(P), ID["gun"]); 
        if "quay" in G:
            x = (P - A(G["goc"])) @ R.T; jg[(x[:, 2] > G["quay"]) & (M[inv] == M[inv[np.argmax(x[:, 2])]])] = ID["quay"]
            # cụm nòng quay riêng: tam giác nào chạm cụm nòng thì thuộc hẳn về nó, đỉnh chung với thân súng tách làm hai
            fq = (jg[F] == ID["quay"]).any(1); chung = np.intersect1d(np.unique(F[fq]), np.unique(F[~fq])); chi = np.setdiff1d(np.unique(F[fq]), chung); jg[chi] = ID["quay"]
            moi = np.arange(len(P)); moi[chung] = len(P) + np.arange(len(chung)); F = F.copy(); F[fq] = moi[F[fq]]
            P, N, U = (np.concatenate([a, a[chung]]) for a in (P, N, U)); jg = np.concatenate([jg, np.full(len(chung), ID["quay"])]); V, inv = han(P); M = mang(inv[F], len(V))
        giu = np.ones(len(F), bool); pod = None
        if "pod" in G: # bệ tên lửa rời đi kèm súng quay nòng: gắn lên vai
            t0 = G["pod"]; mm = np.all((P[F] > A(t0["hop"][0])) & (P[F] < A(t0["hop"][1])), (1, 2)); ids = np.unique(M[inv[F[mm][:, 0]]]); g0 = np.isin(M[inv], ids) & (M[inv] != np.bincount(M[inv]).argmax()); pod = g0
        X = pv(P); Y = N @ R.T
        if pod is not None and pod.any():
            t0 = G["pod"]; r = A(t0["he"]).reshape(3, 3); X[pod] = m((P[pod] - A(t0["tam"])) @ r.T * t0["k"] + A(t0["dat"])); Y[pod] = N[pod] @ r.T; jg[pod] = ID["torso"]
        tg, jg2, goc0 = np.ones(len(P)), jg, None
        if "ong" in G:
            o = G["ong"]; pp, p, w = o["the0"]; cp, sp, cw, sw = np.cos(p), np.sin(p), np.cos(w), np.sin(w); R0 = A([[cw, 0, sw], [0, 1, 0], [-sw, 0, cw]]) @ A([[1, 0, 0], [0, cp, -sp], [0, sp, cp]]); g0 = A(pp)
            bd = R0 @ pv(o["dau"]) + g0; X = X @ R0.T + g0; Y = Y @ R0.T; tg, jg2 = uon_ong(X, Y, inv, F, jg, bd, (R0, g0), m(o["toi"]), A(o["vao"]) * -1); goc0 = dict(R=R0.reshape(-1).tolist(), p=g0.tolist())
        T = {}
        for f, s in enumerate("LR"):
            d, n, t = khung_tay(S["tay"][f], f); tt = S["tay"][f]; q = L["cam"][f]
            T["tay" + s] = dict(d=d.tolist(), n=n.tolist(), t=t.tolist(), g=m(A(tt["K"]) + n * q[0] + d * q[1]).tolist())
        o = dict(k=k, goc0=goc0, khop={a: (b.tolist() if a == "gun" else m(b).tolist()) for a, b in khop_goc(S).items()}, co_chan=[m(c0["C"]).tolist() for c0 in S["chan"]], **T,
                 cam={h: dict(p=pv(v["p"]).tolist(), t=(R @ dv(A(v["t"]))).tolist(), n=(R @ dv(A(v["n"]))).tolist()) for h, v in G["cam"].items()}, nong=pv(G["nong"]).tolist(), truc_quay=pv(G["truc"]).tolist() if "truc" in G else None,
                 nguoi=dict(P=b64(m(D["P"]), "<f4"), N=b64(D["N"], "<f4"), U=b64(D["U"], "<f4"), F=b64(D["F"], "<u4"), j1=b64(D["j1"], "u1"), j2=b64(D["j2"], "u1"), t=b64(D["t"], "<f4")),
                 sung=dict(P=b64(X, "<f4"), N=b64(Y, "<f4"), U=b64(U, "<f4"), F=b64(F, "<u4"), j1=b64(jg, "u1"), j2=b64(jg2, "u1"), t=b64(tg, "<f4")))
        json.dump(o, open(f"{ra}/{ten}.json", "w")); print("  người", len(D["F"]), "súng", len(F), "tam giác")
if __name__ == "__main__": main(*sys.argv[1:3])
