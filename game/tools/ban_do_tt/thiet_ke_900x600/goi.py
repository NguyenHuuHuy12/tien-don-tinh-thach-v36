"""Đóng gói các bản đồ thành tệp data/ban_do/chuong2.js của BẢN SAO RIÊNG để bộ dựng hình của game vẽ (không đụng game thật). python3 goi.py <thư mục game sao> <6 số>"""
import sys, json, zlib, base64, multiprocessing as mp
from ban_do import *
def lam(t):
    i, o = t; m = MAN[i - 1](); m.vun(40); m.xong(); a = bong(m.h); s, b, a = vat_the(m, a, o * 900); return m.h, m.c, m.hi, a, s, b
if __name__ == "__main__":
    goc = pathlib.Path(sys.argv[1]); L = [int(t) for t in sys.argv[2].split(",")]
    BB = np.zeros((600, 5400), np.uint8); GG = np.zeros_like(BB); AA = np.zeros_like(BB); hd, da = [], [[] for _ in SETS]
    with mp.Pool(4) as p:
        for o, (h, c, hi, a, s, b) in enumerate(p.imap(lam, [(i, o) for o, i in enumerate(L)])):
            x = np.s_[:, o * 900:(o + 1) * 900]; BB[x] = np.round((h + 3) * 4).astype(np.uint8); GG[x] = c | (hi << 4); AA[x] = a; hd += s
            for k in range(5): da[k] += b[k]
    S = np.full((4095, 6), 0, np.float32); S[:, 0] = 99999; hd.sort(); print("hình dán", len(hd)); hd = [hd[i] for i in np.linspace(0, len(hd) - 1, min(4095, len(hd))).astype(int)]; S[:len(hd)] = np.array(hd, np.float32); O = [S]
    for k, n in enumerate(SETS):
        q = da[k]; np.random.default_rng(5).shuffle(q); q = sorted(tuple(map(float, t)) for t in q[:n]); T = np.zeros((n, 6), np.float32); T[:, 0] = 99999; T[:, 2] = .01; T[:, 4] = k
        if q: T[:len(q)] = np.array(q, np.float32)
        O.append(T); print("bộ đá", k, len(da[k]), "→", n)
    z = zlib.compress(BB.tobytes() + GG.tobytes() + AA.tobytes(), 6)
    (goc / "data/ban_do/chuong2.js").write_text("window.__C2=" + json.dumps(dict(z=base64.b64encode(z).decode(), objs=base64.b64encode(np.concatenate(O).astype("<f4").tobytes()).decode())) + ";\n")
