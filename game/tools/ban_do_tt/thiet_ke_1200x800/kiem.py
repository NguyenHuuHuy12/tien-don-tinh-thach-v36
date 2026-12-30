"""Kiểm mười bản đồ theo đúng luật đi, luật bắn của game V42.5. Chạy: python3 kiem.py <thư mục ra> [số,…]"""
import sys, json, heapq, pathlib, multiprocessing as mp
from ban_do import *
def truong(c, dich, can, K=3, chan=None):
    """khoảng cách đường đi (ô, đã nhân giá địa hình) tới tập đích, thân cần khoảng hở `can`"""
    gia = np.array([1, 2.6, 99, 1.85, 1.05, 99, 6, 1, 1, 1.15, 1.1, 99, 99], np.float32)
    ok = (khoang_trong(c) >= can); ok = ok if chan is None else ok & ~chan
    o = ok[1::K, 1::K]; g = gia[c][1::K, 1::K]; h, w = o.shape; D = np.full((h, w), np.inf); Q = []
    for x, z in dich:
        i, j = int(z // K), int(x // K); z0, x0 = max(0, i - 6), max(0, j - 6); p = np.argwhere(o[z0:i + 7, x0:j + 7])
        if len(p): p = p[np.argmin(((p + [z0, x0] - [i, j]) ** 2).sum(1))] + [z0, x0]; D[p[0], p[1]] = 0; Q.append((0., int(p[0]), int(p[1])))
    P = {}
    N = [(1, 0, 1.), (-1, 0, 1.), (0, 1, 1.), (0, -1, 1.), (1, 1, 1.414), (1, -1, 1.414), (-1, 1, 1.414), (-1, -1, 1.414)]
    while Q:
        d, i, j = heapq.heappop(Q)
        if d > D[i, j]: continue
        for a, b, l in N:
            y, x = i + a, j + b
            if 0 <= y < h and 0 <= x < w and o[y, x]:
                if a and b and not (o[i, x] and o[y, j]): continue
                n = d + l * K * (g[i, j] + g[y, x]) / 2
                if n < D[y, x] - 1e-6: D[y, x] = n; P[(y, x)] = (i, j); heapq.heappush(Q, (n, y, x))
    return D, P
def lay(D, x, z, K=3, q=6):
    i, j = int(z // K), int(x // K); v = D[max(0, i - q):i + q + 1, max(0, j - q):j + q + 1]; return float(v.min()) if v.size else np.inf
def duong(D, P, x, z, K=3):
    i, j = int(z // K), int(x // K); q = 6; z0, x0 = max(0, i - q), max(0, j - q); v = D[z0:i + q + 1, x0:j + q + 1]
    if not np.isfinite(v.min()): return []
    a = np.unravel_index(np.argmin(v), v.shape); n = (a[0] + z0, a[1] + x0); L = [n]
    while n in P: n = P[n]; L.append(n)
    return [(b * K + 1, a * K + 1) for a, b in L]
def so_duong(c, cua, nha):
    """số tuyến tách hẳn nhau từ một cửa về căn cứ cho Boss lớn nhất (hở 9 ô): mỗi lần tìm được một đường thì chặn đoạn giữa rồi tìm lại"""
    chan = np.zeros(c.shape, bool); n = 0; dai = []
    while n < 6:
        D, P = truong(c, [nha], 9, chan=chan); L = duong(D, P, *cua)
        if not L: break
        n += 1; dai.append(int(lay(D, *cua)))
        for x, z in L[::3]:
            if np.hypot(x - cua[0], z - cua[1]) > 105 and np.hypot(x - nha[0], z - nha[1]) > 120: chan |= (XX - x) ** 2 + (ZZ - z) ** 2 < 26 ** 2
        if len(dai) > 1 and dai[-1] > dai[0] * 2.6: n -= 1; dai.pop(); break
    return n, dai
def khuat(m, x, z, r, cua=()):
    """phần trăm chỗ đứng trên lối đi trong vòng 60 ô (tầm nhìn Xạ Thủ), không tính lối vào của chính ổ, mà vách, xác tàu, sườn núi che mất tâm ổ; mắt cao 8 ô, mục tiêu cao 5 ô"""
    di = khoang_trong(m.c) >= 1.5; h = m.h.copy(); h[m.c == WRECK] += 9; d = np.hypot(XX - x, ZZ - z); loi = cach_duong([(x, z), *cua])[0] < 15 if len(cua) else np.zeros_like(di); thap = ~np.isin(m.c, (HIGH, RAMP)); zz, xx = np.nonzero(di & thap & (d < 60) & (d > r + 6) & ~loi); k = np.random.default_rng(3).permutation(len(zz))[:700]; n = 0
    t = np.linspace(.03, .97, 40)
    for a, b in zip(zz[k], xx[k]):
        X = (b + (x - b) * t).astype(int); Z = (a + (z - a) * t).astype(int); y = m.h[a, b] + 8 + (m.h[int(z), int(x)] + 5 - m.h[a, b] - 8) * t
        n += bool((h[Z, X] > y).any())
    return round(100 * n / max(1, len(k)))
def thay_tu_cao(m, x, z, tam=110):
    """những cao điểm mà đứng trên đỉnh, trong 110 ô, nhìn thẳng xuống thấy tâm ổ"""
    h = m.h.copy(); h[m.c == WRECK] += 9; t = np.linspace(.03, .97, 60); K = []
    for q in m.mesas:
        zz, xx = np.nonzero(q["M"] & (m.c == HIGH) & (np.hypot(XX - x, ZZ - z) < tam))
        if len(zz) < 60: continue
        k = np.random.default_rng(5).permutation(len(zz))[:400]; n = 0
        for a, b in zip(zz[k], xx[k]):
            X = (b + (x - b) * t).astype(int); Z = (a + (z - a) * t).astype(int); y = m.h[a, b] + 8 + (m.h[int(z), int(x)] + 5 - m.h[a, b] - 8) * t; n += not (h[Z, X] > y).any()
        if n / len(k) > .12: K.append(q["ten"])
    return K
def lam(i):
    m = MAN[i - 1](); m.vun(40); m.xong(); a = bong(m.h); loi = []; P = m.points[0]; nha = (P["x"], P["z"]); c = m.c
    D4, _ = truong(c, [nha], 4.5); D9, _ = truong(c, [nha], 9); Gx = [(q["x"], q["z"]) for q in m.gates]; DG, _ = truong(c, Gx, 4.5); D2, _ = truong(c, [nha], 1.5)
    kq = dict(ma=m.ma, H=[], M=[], P=[], X=[], K=[])
    for q in m.mesas:
        S = int((q["M0"]).sum()); bn = 2 * np.sqrt(S / np.pi); dH = dt(~(c == HIGH) | ~q["M"]); bo = (c == HIGH) & q["M"]; xa = cv2.distanceTransform((~bo).astype(np.uint8), cv2.DIST_L2, 5); T = q.get("T"); cap = 2 if (q["cap"] == 2 or T is not None) else 1; k = 1.2 if q["cap"] == 2 else 1.1
        tam = lambda R: [o["id"] for o in m.mines + m.chot + m.gates if xa[int(o["z"]), int(o["x"])] <= R * k and xa[int(o["z"]), int(o["x"])] > 0 and not bo[int(o["z"]), int(o["x"])]]
        tren = [o["id"] for o in m.mines if bo[int(o["z"]), int(o["x"])]]; dc = [g["chan"] for g in q["D"]]; tt = [np.isfinite(lay(D9, x, z)) for x, z in dc]; len_ = np.isfinite(lay(D9, q["x"], q["z"], q=8))
        if not len_: loi.append(f"{q['ten']} T-35 không lên được")
        if not all(tt): loi.append(f"{q['ten']} chân dốc bí {tt}")
        rieng = q["M"].copy()
        for g in q["D"]: rieng |= g["doc"] & (np.abs(g["u"] - g["u0"]) < g["dai"] - 6)
        DR, _ = truong(c, [nha], 9, chan=rieng); cut = [k_ for k_, g in enumerate(q["D"]) if not np.isfinite(lay(DR, *[g["chan"][n_] + 10 * (g["chan"][n_] - g["dau"][n_]) / g["dai"] for n_ in (0, 1)], q=5))]
        if cut: loi.append(f"{q['ten']} dốc {cut} cụt, chân ở {[tuple(map(int, q['D'][k_]['chan'])) for k_ in cut]}")
        kq["H"].append(dict(id=q["ten"], ten=q["goi"], x=q["x"], z=q["z"], ngang=round(float(bn)), S=S, cap=cap, dinh=int(T.sum()) if T is not None else 0, doc=len(q["D"]), tren=tren, tang=tam(66), phao=tam(144)))
    for q in m.mines:
        d, g = lay(D4, q["x"], q["z"]), lay(DG, q["x"], q["z"]); on = c[int(q["z"]) - 18:int(q["z"]) + 19, int(q["x"]) - 18:int(q["x"]) + 19]; xau = float(np.isin(on, (CLIFF, LAVA, DEEP, WRECK, ACID)).mean())
        if not np.isfinite(d) or not np.isfinite(g): loi.append(f"{q['id']} không tới được")
        if xau > .12: loi.append(f"{q['id']} nền xấu {xau:.2f}")
        kq["M"].append(dict(id=q["id"], x=q["x"], z=q["z"], res=q["res"], nha=round(d), cua=round(g)))
    for q in m.an:
        dm = min((np.hypot(o["x"] - q["x"], o["z"] - q["z"]), o["id"]) for o in m.mines); kn = khuat(m, q["x"], q["z"], q["r"], q.get("cua", ())); d = lay(D2, q["x"], q["z"], q=int(q["r"] // 3) + 2)
        if not np.isfinite(d): loi.append(f"{q['id']} {q['k']} không ra được")
        if q["k"] in ("hoc", "xac") and kn < 55: loi.append(f"{q['id']} {q['k']} khuất {kn}%")
        o = c[(XX - q["x"]) ** 2 + (ZZ - q["z"]) ** 2 < q["r"] ** 2]; ma = dict(rung=CRYSTAL, tan=RUINS, bun=MUD).get(q["k"]); ty = float((o == ma).mean()) if ma else float(np.isin(o, (ACID, DEEP)).mean()) if q["k"] == "axit" else float((o == LAVA).mean()) if q["k"] == "lua" else 1
        if ty < .25: loi.append(f"{q['id']} {q['k']} ít nền đúng loại {ty:.2f}")
        if q["k"] in ("hoc", "ham", "xac") and np.isin(o, (CLIFF, WRECK)).mean() > .25: loi.append(f"{q['id']} {q['k']} chật {np.isin(o, (CLIFF, WRECK)).mean():.2f}")
        kq["P"].append(dict(id=q["id"], k=q["k"], x=q["x"], z=q["z"], r=q["r"], khuat=kn, mo=dm[1], xa=round(float(dm[0])), nha=round(d) if np.isfinite(d) else -1, cao=thay_tu_cao(m, q["x"], q["z"])))
    for q in m.gates:
        n, dai = so_duong(c, (q["x"], q["z"]), nha)
        if not n: loi.append(f"{q['id']} Boss không về được căn cứ")
        kq["X"].append(dict(id=q["id"], x=q["x"], z=q["z"], g=q["g"], ten=q["name"], duong=n, dai=dai))
    kt = khoang_trong(c)
    for q in m.chot: v = kt[max(0, int(q["z"]) - 12):int(q["z"]) + 13, int(q["x"]) - 12:int(q["x"]) + 13]; kq["K"].append(dict(id=q["id"], x=q["x"], z=q["z"], ten=q["name"], rong=round(2 * float(v.max()))))
    kq["nha"] = nha; kq["loi"] = loi; kq["dat"] = {str(k): round(float((c == k).mean()), 3) for k in range(13)}
    out = pathlib.Path(sys.argv[1]); cv2.imwrite(str(out / f"{m.ma}.jpg"), xem(m, a), [1, 88]); json.dump(kq, open(out / f"{m.ma}.json", "w"), ensure_ascii=False)
    np.savez_compressed(out / f"{m.ma}.npz", h=m.h, c=m.c, hi=m.hi); return m.ma, loi, [(q["id"], q["duong"], q["dai"]) for q in kq["X"]], [(q["id"], q["khuat"], *q["cao"]) for q in kq["P"]], [(q["id"], q["rong"]) for q in kq["K"]]
if __name__ == "__main__":
    pathlib.Path(sys.argv[1]).mkdir(exist_ok=True); L = [int(t) for t in sys.argv[2].split(",")] if len(sys.argv) > 2 else range(1, 11)
    with mp.Pool(min(4, mp.cpu_count())) as p:
        for r in p.imap(lam, L): print(*r, sep="\n   ", flush=True)
