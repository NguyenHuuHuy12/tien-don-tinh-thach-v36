"""Xuất mười bản đồ của một bộ (thư mục có ban_do.py, kiem.py, loi.py, ra/) thành dữ liệu cho game.
   python3 xuat_game.py <thư mục bộ> <tiền tố V|L> <thư mục game> [số,…]
   Ra: data/ban_do/tt/<ID>.js (mặt đất, đá), tools/ban_do_tt/ra/<ID>.json (cửa quái, mỏ, ổ, mặt trận…; gom lại bằng gom.py)."""
import sys, json, zlib, base64, pathlib, multiprocessing as mp
BO, TT, GAME = pathlib.Path(sys.argv[1]).resolve(), sys.argv[2], pathlib.Path(sys.argv[3]).resolve()
sys.path.insert(0, str(BO)); so_, sys.argv = sys.argv, ["x", str(BO / "ra")]
from ban_do import *
from kiem import truong, lay, duong, khoang_trong
from loi import L as LOI
K = 3; h1 = np.hypot
def ten_huong(t):
    for a in ("Cửa ",): t = t[len(a):] if t.startswith(a) else t
    return dict(zip(("Hầm Lò Phản Ứng",), ("Hầm Lò",))).get(t, t)
def lam(i):
    ma = f"{TT}{i:02d}"; kq = json.load(open(BO / f"ra/B{i:02d}.json")); loi = LOI[f"B{i:02d}"]
    m = MAN[i - 1](); m.vun(40); m.xong(); a = bong(m.h); s, da, a = vat_the(m, a, 0); c, h = m.c, m.h
    cu = np.load(BO / f"ra/B{i:02d}.npz"); assert (cu["c"] == c).all() and np.abs(cu["h"] - h).max() < 1e-3, f"{ma} khác bản đã kiểm"
    # ---- mặt đất ----
    B = np.round((h + 3) * 4).astype(np.uint8); G = (c | (m.hi << 4)).astype(np.uint8); A = a.astype(np.uint8)
    lech = lambda P: np.diff(P.astype(np.int16), axis=1, prepend=0).astype(np.uint8)   # ghi độ chênh với ô bên trái để nén gọn
    z = zlib.compress(lech(B).tobytes() + G.tobytes() + lech(A).tobytes(), 9); ty = W * H / (5400 * 600)
    s.sort(); n = min(len(s), int(4095 * ty)); s = [s[j] for j in np.linspace(0, len(s) - 1, n).astype(int)]; O = [np.array(s, np.float32).reshape(-1, 6)]; bo = []; o = n
    for k, cap in enumerate(SETS):
        q = da[k]; np.random.default_rng(5).shuffle(q); q = sorted(tuple(map(float, t)) for t in q[:int(cap * ty * 1.15) + 1]); O.append(np.array(q, np.float32).reshape(-1, 6)); bo.append([o, len(q)]); o += len(q)
    d = GAME / "data/ban_do/tt"; d.mkdir(parents=True, exist_ok=True)
    (d / f"{ma}.js").write_text(f"(window.__TT=window.__TT||{{}}).{ma}=" + json.dumps(dict(co=[W, H], n=n, bo=bo, z=base64.b64encode(z).decode(), objs=base64.b64encode(np.concatenate(O).astype('<f4').tobytes()).decode()), separators=(",", ":")) + ";\n")
    # ---- đường đi ----
    nha = kq["nha"]; kt = khoang_trong(c); X = kq["X"]; M = kq["M"]; DB, PB = truong(c, [nha], 4.5); D9, P9 = truong(c, [nha], 9)
    DX = [truong(c, [(x["x"], x["z"])], 4.5)[0] for x in X]; kk = kt[1::K, 1::K]; hh, ww = kk.shape; gz, gx = np.mgrid[0:hh, 0:ww]; gx, gz = gx * K + 1, gz * K + 1; cc = c[1::K, 1::K]
    ham = [int(not (x["x"] in (32, W - 32) or x["ten"].startswith("Cửa"))) for x in X]
    if i == 10: ham[0] = 1      # Ngai Tổ Vương: cửa nằm trong bản đồ
    ve = [duong(D9, P9, x["x"], x["z"]) or duong(DB, PB, x["x"], x["z"]) for x in X]      # đường ngắn nhất từ cửa về căn cứ
    def cung(L):
        t = [0.]
        for p, q in zip(L, L[1:]): t.append(t[-1] + float(h1(p[0] - q[0], p[1] - q[1])))
        return t
    xaM = lambda x, z: np.min([h1(gx - q["x"], gz - q["z"]) if 0 else h1(x - q["x"], z - q["z"]) for q in M], axis=0)
    dai = [lay(D, *nha, q=9) for D in DX]; tv = float(np.median([v for v, t in zip(dai, ham) if not t] or dai))
    # ---- ổ quái ----
    dens = []
    for g, x in enumerate(X):
        if ham[g]: dens.append(dict(x=x["x"], z=x["z"], tier=2, g=g, dong=1)); continue      # miệng hầm: phá ổ là bịt cửa
        t = cung(ve[g]); gan = np.array(ve[g])[[j for j, v in enumerate(t) if 55 <= v <= 130]]; dd = np.min([h1(gx - p, gz - q) for p, q in gan[::3]], axis=0)
        ok = (kk >= 9) & (dd < 42) & np.isin(cc, (GROUND, CRYSTAL, RUINS)) & (h1(gx - x["x"], gz - x["z"]) > 45) & np.isfinite(DB) & (h1(gx - nha[0], gz - nha[1]) > min(200 if TT == "V" else 240, .68 * h1(x["x"] - nha[0], x["z"] - nha[1]))); xm = xaM(gx, gz)
        diem = np.where(ok, np.minimum(xm, 95) + np.minimum(kk, 16) * 1.5 - dd * .15, -1e9); j = np.unravel_index(np.argmax(diem), diem.shape); dens.append(dict(x=int(gx[j]), z=int(gz[j]), tier=2, g=g))
    if i != 8:
        xm = xaM(gx, gz); ok = (kk >= 11) & np.isfinite(DB) & (DB > .42 * tv) & (DB < .74 * tv) & (xm > 62) & np.isin(cc, (GROUND, CRYSTAL, RUINS)) & (h1(gx - nha[0], gz - nha[1]) > (260 if TT == "V" else 330))
        for _ in range(2 if TT == "V" else 3):
            xd = np.min([h1(gx - q["x"], gz - q["z"]) for q in dens], axis=0); diem = np.where(ok & (xd > 150), np.minimum(xd, 320) * .5 + np.minimum(xm, 95) + np.minimum(kk, 16), -1e9); j = np.unravel_index(np.argmax(diem), diem.shape)
            if diem[j] < 0: break
            g = int(np.argmin([D[j] + (300 if ham[k] else 0) for k, D in enumerate(DX)])); dens.append(dict(x=int(gx[j]), z=int(gz[j]), tier=1, g=g))
    for k, q in enumerate(sorted(dens, key=lambda q: (q["x"], q["z"]))): q["id"] = f"N{k + 1}"
    # ---- mặt trận: ba dải Bắc, Giữa, Nam (căn cứ ở giữa bản đồ thì bốn hướng), ranh giới chạy theo vách và cao điểm vì chia theo quãng đường đi ----
    RB = 118 if TT == "V" else 135; OC = 20; lab = []; di = kk >= 1.5
    rai = lambda x0, z0, x1, z1: [(float(x), float(z)) for x, z in zip(np.linspace(x0, x1, 60), np.linspace(z0, z1, 60))]
    if i == 8: HG = [("Tây", rai(20, nha[1], nha[0] - 90, nha[1])), ("Đông", rai(nha[0] + 90, nha[1], W - 20, nha[1])), ("Bắc", rai(nha[0] - .22 * W, 60, nha[0] + .22 * W, 60)), ("Nam", rai(nha[0] - .22 * W, H - 60, nha[0] + .22 * W, H - 60))]
    else: HG = [(t, rai(60, H * q, W - 30, H * q)) for t, q in (("Bắc", 1 / 6), ("Giữa", .5), ("Nam", 5 / 6))]
    lech_ = [h1(gx[None] - np.array(L)[:, 0, None, None], gz[None] - np.array(L)[:, 1, None, None]).min(0) for _, L in HG]   # chỗ không đi được: theo khoảng cách thẳng
    DH = [truong(c, [p for p in L if kt[int(p[1]), int(p[0])] >= 4.5], 4.5)[0] for _, L in HG]; nh = np.argmin(np.stack([np.where(np.isfinite(D), D, 3e3 + l) for D, l in zip(DH, lech_)]), 0)
    nh = np.where(h1(gx - nha[0], gz - nha[1]) < RB, len(HG), nh)
    for z0 in range(0, H, OC):
        for x0 in range(0, W, OC):
            e = np.s_[z0 // K:(z0 + OC) // K + 1, x0 // K:(x0 + OC) // K + 1]; v = nh[e][di[e]] if di[e].any() else nh[e].ravel(); lab.append(int(np.bincount(v).argmax()))
    lab = np.array(lab).reshape(H // OC, W // OC); fr = []
    vung = lambda x, z: int(lab[min(H - 1, max(0, int(z))) // OC, min(W - 1, max(0, int(x))) // OC])
    def dat(x0, z0, r=14): y0, y1, u0, u1 = max(0, z0 - r), min(H, z0 + r + 1), max(0, x0 - r), min(W, x0 + r + 1); v = kt[y0:y1, u0:u1]; e = np.unravel_index(np.argmax(v), v.shape); return [int(u0 + e[1]), int(y0 + e[0])]
    for g, (ten, _) in enumerate(HG):
        ung = []      # (ưu tiên, quãng đường tới căn cứ, điểm, tên): khe nằm trên đường quái, gần căn cứ nhất; không có khe thì chỗ đường quái lọt vào vùng căn cứ
        for L in ve:
            for q in kq["K"]:
                if vung(q["x"], q["z"]) == g and min(h1(x - q["x"], z - q["z"]) for x, z in L) < 45: ung.append((0, lay(DB, q["x"], q["z"]), [round(q["x"]), round(q["z"])], q["ten"]))
            o_ = [(x, z) for x, z in L if vung(x, z) == g and h1(x - nha[0], z - nha[1]) > RB + 30]
            if len(o_) > 25: p = min(o_, key=lambda q: lay(DB, *q)); ung.append((1, lay(DB, *p), dat(*map(int, p)), ""))
        for q in kq["K"]:
            if vung(q["x"], q["z"]) == g: ung.append((2, lay(DB, q["x"], q["z"]), [round(q["x"]), round(q["z"])], q["ten"]))
        if not ung:
            v = np.where((np.array([[vung(x, z) for x in range(1, W, K)] for z in range(1, H, K)])[:hh, :ww] == g) & (kk > 8) & np.isfinite(DB) & (h1(gx - nha[0], gz - nha[1]) > RB + 40), DB, np.inf); e = np.unravel_index(np.argmin(v), v.shape); ung.append((3, 0, [int(gx[e]), int(gz[e])], ""))
        _, _, ga, s_ = min(ung, key=lambda q: (q[0], q[1])); mm = [q["id"] for q in M if vung(q["x"], q["z"]) == g]; s_ = s_ or ("mỏ " + ", ".join(sorted(mm, key=lambda t: lay(DB, *[(q["x"], q["z"]) for q in M if q["id"] == t][0]))[:2]) if mm else "lối " + ten.lower())
        L = duong(DB, PB, *ga); t = cung(L); L = L or [tuple(ga)]; t = t or [0]
        lui = lambda d: dat(*L[min(range(len(L)), key=lambda e: abs(t[e] - d))])
        fr.append(dict(id="btgnd"[g] if i != 8 else "tdbn"[g], n=ten, s=s_, gate=ga, view=dat(*ga, 6), rally=[lui(38), lui(60), lui(84)]))
    vong = [(nha[0] + 78 * np.cos(q), nha[1] + 78 * np.sin(q)) for q in np.linspace(0, 2 * np.pi, 12, endpoint=False)]; vong = sorted([v for v in vong if 8 < v[0] < W - 8 and 8 < v[1] < H - 8 and kt[int(v[1]), int(v[0])] >= 6], key=lambda v: min(h1(v[0] - f["gate"][0], v[1] - f["gate"][1]) for f in fr))
    fr.append(dict(id="can", n="Căn cứ", s="hậu phương", rear=1, base=1, view=[int(nha[0]), int(nha[1])], rally=[[int(p), int(q)] for p, q in (vong[0], vong[len(vong) // 3], vong[2 * len(vong) // 3])]))
    # ---- lính đổ bộ đầu trận: chia đều cho các hướng quái tới ----
    huong = []
    for g, L in enumerate(ve):
        p = min(L, key=lambda q: abs(h1(q[0] - nha[0], q[1] - nha[1]) - 94)); huong += [p] if all(h1(p[0] - q[0], p[1] - q[1]) > 34 for q in huong) else []
    linh = []; dung = kt >= 4
    for k in range(12):
        p = huong[k % len(huong)]; e = k // len(huong); phi = np.arctan2(p[1] - nha[1], p[0] - nha[0]) + np.pi / 2; b = ((e + 1) // 2) * (1 if e % 2 else -1) * 10
        x, z_ = p[0] + np.cos(phi) * b, p[1] + np.sin(phi) * b; dd = np.where(dung, h1(XX - x, ZZ - z_), 1e9)
        for u, v in linh: dd = np.where(h1(XX - u, ZZ - v) < 6, 1e9, dd)
        e = np.unravel_index(np.argmin(dd), dd.shape); linh.append([int(e[1]), int(e[0])])
    # ---- thùng tiếp tế: rải ở chỗ khuất, xa nhau, ưu tiên gần cao điểm và ngõ cụt ----
    cs = []; xd = np.min([h1(gx - q["x"], gz - q["z"]) for q in dens + M + X], axis=0); r = np.random.default_rng(100 + i); on = r.random(kk.shape) * 14
    for _ in range(11 if TT == "V" else 18):
        xc = np.min([h1(gx - p, gz - q) for p, q in cs], axis=0) if cs else np.full(kk.shape, 999.); ok = (kk >= 4) & (kk < 16) & np.isfinite(DB) & (h1(gx - nha[0], gz - nha[1]) > 105) & (xd > 26) & (xc > 92) & np.isin(cc, (GROUND, HIGH, CRYSTAL, RUINS)); diem = np.where(ok, on - kk * .6, -1e9); j = np.unravel_index(np.argmax(diem), diem.shape)
        if diem[j] < -1e8: break
        cs.append([int(gx[j]), int(gz[j])])
    # ---- mốc trên bản đồ, chỗ phục ----
    ck = lambda t: t[0].upper() + t[1:]; marks = []
    for q in kq["H"]: marks.append(dict(id=q["id"], kind="H", x=round(q["x"]), z=round(q["z"]), name=q["ten"], note=loi["H"].get(q["id"], ""), r=30))
    for q in kq["K"]: marks.append(dict(id=q["id"], kind="K", x=round(q["x"]), z=round(q["z"]), name=q["ten"], note=f"Rộng {q['rong']} ô. Quái dồn lại khi qua đây.", r=14))
    for g, q in enumerate(X): marks.append(dict(id=q["id"], kind="G", x=round(q["x"]), z=round(q["z"]), name=q["ten"], note="Miệng hầm: phá ổ quái ở đây thì cửa này bị bịt." if ham[g] else "Cửa quái: bầy đổ quân từ ngoài bản đồ vào đây, không bịt được.", r=22))
    for q in M: marks.append(dict(id=q["id"], kind="M", x=q["x"], z=q["z"], name="Mỏ " + q["id"], note=loi["M"].get(q["id"], ""), r=12))
    an = []
    for q in kq["P"]:
        if q["k"] == "lua": continue      # quái thường không vào được dung nham
        xx, zz = int(q["x"]), int(q["z"]); r_ = 12; y0, x0 = max(0, zz - r_), max(0, xx - r_); v = np.where(np.isfinite(DB[y0 // K:(zz + r_) // K, x0 // K:(xx + r_) // K]), kk[y0 // K:(zz + r_) // K, x0 // K:(xx + r_) // K], -1); e = np.unravel_index(np.argmax(v), v.shape)
        if v[e] < 3: continue
        x, z_ = (e[1] + x0 // K) * K + 1, (e[0] + y0 // K) * K + 1; an.append(dict(id=q["id"], k=q["k"], x=int(x), z=int(z_), r=int(min(24, max(9, q["r"] * .75))), nha=round(lay(DB, x, z_)), cua=[round(lay(D, x, z_)) for D in DX], mo=q["mo"]))
    cat = lambda v: None if not np.isfinite(v) else round(v)
    ra = dict(id=ma, co=[W, H], ten=loi["ten"], y=loi["y"], hop=loi["hop"], nha=[int(v) for v in nha], cua=[dict(id=x["id"], x=int(x["x"]), z=int(x["z"]), g=x["g"], ten=x["ten"], **({"ham": 1} if ham[g] else {}), xa=[cat(lay(DX[g], *nha, q=9))] + [cat(lay(DX[g], q["x"], q["z"])) for q in M]) for g, x in enumerate(X)],
        mo=[dict(id=q["id"], x=int(q["x"]), z=int(q["z"])) for q in M], o=[{k: q[k] for k in ("id", "x", "z", "tier", "g", "dong") if k in q} for q in sorted(dens, key=lambda q: int(q["id"][1:]))], thung=cs, linh=linh, an=an, fr=fr, oc=OC, lab=["".join(map(str, r)) for r in lab], marks=marks, cao=len(kq["H"]))
    pathlib.Path(GAME / "tools/ban_do_tt/ra").mkdir(exist_ok=True); json.dump(ra, open(GAME / f"tools/ban_do_tt/ra/{ma}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    return ma, (d / f"{ma}.js").stat().st_size, n, [b[1] for b in bo], [(q["id"], q["x"], q["z"], q["tier"], q["g"], round(float(xaM(q["x"], q["z"])))) for q in dens], [(f["n"], f["s"], f.get("gate"), f["rally"][0]) for f in fr], dai
if __name__ == "__main__":
    L = [int(t) for t in so_[4].split(",")] if len(so_) > 4 else range(1, 11)
    with mp.Pool(4) as p:
        for r in p.imap(lam, L): print(*r, sep="\n   ", flush=True)
