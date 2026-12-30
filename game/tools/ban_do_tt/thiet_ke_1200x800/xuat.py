"""Xuất dữ liệu cho trang xem: trang/b01.js … (độ cao, ảnh mặt đất, đường viền, đồ vật) và trang/nho-b01.jpg. python3 xuat.py [chi-du-lieu]"""
import sys, json, base64, multiprocessing as mp
from ban_do import *
from loi import L, LOAI
W3 = pathlib.Path("trang"); W3.mkdir(exist_ok=True)
def vien(m, e=1.1, nho=250):
    c, _ = cv2.findContours(m.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); return [cv2.approxPolyDP(q, e, True)[:, 0].tolist() for q in c if cv2.contourArea(q) > nho]
def rac(c, ma, cach, rng, n):
    zz, xx = np.nonzero(cv2.erode((c == ma).astype(np.uint8), np.ones((3, 3), np.uint8))); O = []
    for k in rng.permutation(len(zz)):
        x, z = xx[k], zz[k]
        if all((x - a) ** 2 + (z - b) ** 2 > cach ** 2 for a, b in O): O.append((int(x), int(z)))
        if len(O) >= n: break
    return O
def anh(ma):
    a = cv2.imread(f"ra/tren_{ma}.png"); md = cv2.medianBlur(a, 7); g, gm = a.max(2).astype(int), md.max(2).astype(int); den = (g < gm - 26) & (gm > 40); a[den] = md[den]  # hạt đen li ti do chụp thẳng từ trên
    f = a.astype(np.float32) / 255; Y = f.max(2, keepdims=True); f = f * (np.clip(Y, 1e-3, 1) ** .78 * 1.28 / np.clip(Y, 1e-3, 1)); return np.clip(f * 255, 0, 255).astype(np.uint8)
def lam(i):
    m = MAN[i - 1](); m.vun(40); m.xong(); ma = m.ma; rng = np.random.default_rng(i); K = json.load(open(f"ra/{ma}.json")); T = L[ma]
    cao = np.clip(np.round((cv2.resize(cv2.GaussianBlur(m.h, (3, 3), 0), (W // 2 + 1, H // 2 + 1), interpolation=cv2.INTER_AREA) + 3) * 6), 0, 255).astype(np.uint8)
    d = dict(ma=ma, nha=K["nha"], cao=base64.b64encode(cao.tobytes()).decode(), H=[], M=K["M"], P=K["P"], X=K["X"], K=K["K"], tt=rac(m.c, CRYSTAL, 7, rng, 340), tan=rac(m.c, RUINS, 8, rng, 300), xac=[[round(float(t), 1) for t in q] for q in m.wrecks if 20 < q[0] < W - 20 and 20 < q[1] < H - 20], to=[dict(id=q["id"], x=q["x"], z=q["z"]) for q in m.dens])
    d["xac"] = [q for q in d["xac"]]
    for q, h in zip(m.mesas, K["H"]):
        h = dict(h); b = (m.c == HIGH) & q["M"]; b4 = cv2.erode(np.pad(b, 1).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))[1:-1, 1:-1] > 0; h["vien"] = vien(b4); zz, xx = np.nonzero(b); h["x"], h["z"] = round(float(xx.mean()), 1), round(float(zz.mean()), 1); gan = [o for o in m.mines + m.gates if np.hypot(o['x'] - h['x'], o['z'] - h['z']) < 40]; db = dt(b); h['nx'], h['nz'] = max(((h['x'] + 60 * np.cos(a), h['z'] + 60 * np.sin(a)) for a in np.arange(0, 6.28, .2618)), key=lambda t: min(20., float(db[int(t[1]), int(t[0])])) - 30 * (np.hypot(gan[0]['x'] - t[0], gan[0]['z'] - t[1]) < 54) + 6 * (t[1] > h['z'])) if gan else (h['x'], h['z']); t = q.get("T"); h["vien2"] = vien(cv2.erode((b & t).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))) if t is not None else []; d["H"].append(h)
    for q in d["H"]: q["vt"] = T["H"][q["id"]]
    for q in d["M"]: q["vt"] = T["M"][q["id"]]; q["x"], q["z"] = float(q["x"]), float(q["z"])
    for q in d["P"]: q["quai"], q["vt"] = T["P"][q["id"]]
    a = anh(ma); ok, j = cv2.imencode(".jpg", a, [1, 78, cv2.IMWRITE_JPEG_PROGRESSIVE, 1]); d["anh"] = "data:image/jpeg;base64," + base64.b64encode(j).decode(); cv2.imwrite(str(W3 / f"nho-{ma.lower()}.jpg"), cv2.resize(a, (420, 280), interpolation=cv2.INTER_AREA), [1, 80])
    (W3 / f"{ma.lower()}.js").write_text(f"(window.BD=window.BD||{{}}).{ma}=" + json.dumps(d, ensure_ascii=False, default=float, separators=(",", ":")) + ";\n")
    return ma, len(j) // 1024, len(d["tt"]), len(d["tan"]), len(d["xac"]), dict(ma=ma, ten=T["ten"], y=T["y"], chon=T["chon"], hop=T["hop"], H=len(d["H"]), M=len(d["M"]), P=len(d["P"]), X=len(d["X"]), K=len(d["K"]), giau=sum(q["res"] == 2 for q in d["M"]), tranh=sum(q["cua"] <= q["nha"] for q in d["M"]), hep=min(q["rong"] for q in d["K"]))
if __name__ == "__main__":
    with mp.Pool(3) as p: R = p.map(lam, range(1, 11))
    for r in R: print(*r[:5])
    (W3 / "tong.js").write_text("window.TONG=" + json.dumps([r[5] for r in R], ensure_ascii=False, separators=(",", ":")) + ";\nwindow.LOAI=" + json.dumps(LOAI, ensure_ascii=False, separators=(",", ":")) + ";\n")
