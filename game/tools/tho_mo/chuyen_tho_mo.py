"""Chuyển thợ mỏ M-01 (GLB 52 MB: lưới da 10.000 tam giác, 16 khớp, node Ore, 5 clip, ảnh 4096) sang
data/nhan_vat/thoMo.js -> window.__M01. Giữ nguyên lưới, xương, trọng số da và mọi khung hoạt ảnh gốc (60 khung/giây).
- Lưới: vị trí int16, pháp tuyến int8, uv uint16, 4 khớp + 4 trọng số uint8 mỗi đỉnh.
- Ảnh 4096 -> 1024 (ORM 512): lấy trung bình có trọng số theo vùng UV được dùng rồi loang màu ra ngoài mép,
  để viền mảnh không bị ám đen khi ảnh thu nhỏ.
- Clip: quaternion int16 của 16 khớp, vị trí hông, tỉ lệ Ore. Tính sẵn chỗ mũi khoan chạm đất và chỗ càng kẹp quặng.
Chạy: python3 -I tools/tho_mo/chuyen_tho_mo.py <M01_Miner.glb> data/nhan_vat/thoMo.js"""
import sys, json, struct, base64, os
import numpy as np, cv2

SRC, DST = sys.argv[1:3]
CT = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
raw = open(SRC, "rb").read()
jl = struct.unpack("<I", raw[12:16])[0]
J = json.loads(raw[20:20 + jl]); BO = 20 + jl + 8

def acc(i):
    a = J["accessors"][i]; v = J["bufferViews"][a["bufferView"]]
    dt, n = CT[a["componentType"]], NC[a["type"]]
    off = BO + v.get("byteOffset", 0) + a.get("byteOffset", 0)
    size = np.dtype(dt).itemsize * n; st = v.get("byteStride", 0) or size
    if st != size:
        b = np.frombuffer(raw, np.uint8, st * (a["count"] - 1) + size, off)
        b = np.lib.stride_tricks.as_strided(b, (a["count"], size), (st, 1)).copy()
        return b.view(dt).reshape(a["count"], n)
    return np.frombuffer(raw, dt, a["count"] * n, off).reshape(a["count"], n).copy()

b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
N = J["nodes"]; name = [n.get("name") for n in N]
par = {c: i for i, n in enumerate(N) for c in n.get("children", [])}
sk = J["skins"][0]; JT = sk["joints"]
IB = acc(sk["inverseBindMatrices"]).reshape(-1, 4, 4).transpose(0, 2, 1)
assert np.allclose(IB[:, :3, :3], np.eye(3), atol=1e-5), "ma trận gốc có xoay"
assert all("rotation" not in N[j] and "scale" not in N[j] for j in JT)
assert all(par.get(j) is None or JT.index(par[j]) < JT.index(j) for j in JT), "khớp cha phải đứng trước khớp con"
ore = name.index("Ore")

# ---------- lưới ----------
pr = J["meshes"][N[[i for i, n in enumerate(N) if "skin" in n][0]]["mesh"]]["primitives"][0]; A = pr["attributes"]
P, Nr, UV = acc(A["POSITION"]).astype(np.float64), acc(A["NORMAL"]), acc(A["TEXCOORD_0"]).astype(np.float64)
JI, W = acc(A["JOINTS_0"]), acc(A["WEIGHTS_0"]).astype(np.float64)
if W.max() > 1.5: W /= 255 if W.max() < 256 else 65535
W /= W.sum(1, keepdims=True)
w8 = np.floor(W * 255 + 1e-9).astype(np.int32)
w8[np.arange(len(w8)), W.argmax(1)] += 255 - w8.sum(1)
I = acc(pr["indices"])[:, 0]
assert len(P) < 65536 and UV.min() >= 0 and UV.max() <= 1
q = float(np.abs(P).max()) / 32767
geo = {"q": q, "pos": b64(np.round(P / q).astype(np.int16)), "nrm": b64(np.round(Nr / np.linalg.norm(Nr, axis=1, keepdims=True) * 127).astype(np.int8)),
       "uv": b64(np.round(UV * 65535).astype(np.uint16)), "jnt": b64(JI.astype(np.uint8)), "wgt": b64(w8.astype(np.uint8)), "idx": b64(I.astype(np.uint16))}
op = J["meshes"][N[ore]["mesh"]]["primitives"][0]
oreM = {"pos": b64(acc(op["attributes"]["POSITION"]).astype(np.float32)), "idx": b64(acc(op["indices"])[:, 0].astype(np.uint16)),
        "col": J["materials"][op["material"]]["pbrMetallicRoughness"]["baseColorFactor"][:3], "em": J["materials"][op["material"]]["emissiveFactor"]}

# ---------- clip ----------
FPS = 60
clips = {}; dec = {}
for a in J["animations"]:
    ch = {(c["target"]["node"], c["target"]["path"]): (acc(a["samplers"][c["sampler"]]["input"])[:, 0].astype(np.float64), acc(a["samplers"][c["sampler"]]["output"]).astype(np.float64)) for c in a["channels"]}
    dur = max(t[-1] for t, _ in ch.values()); n = int(round(dur * FPS)) + 1
    ts = np.minimum(np.arange(n) / FPS, dur)
    for (nd, path) in ch: assert (path == "rotation" and nd in JT) or (path == "translation" and nd == JT[0]) or (path == "scale" and nd == ore), (a["name"], name[nd], path)
    rot = np.zeros((n, len(JT), 4)); rot[:, :, 3] = 1
    for k, nd in enumerate(JT):
        if (nd, "rotation") not in ch: continue
        t, v = ch[(nd, "rotation")]; v = v / np.linalg.norm(v, axis=1, keepdims=True)
        for i in range(1, len(v)):
            if np.dot(v[i], v[i - 1]) < 0: v[i] = -v[i]
        if len(t) == n and np.allclose(t, ts, atol=2e-3): r = v
        else:
            i = np.clip(np.searchsorted(t, ts, side="right") - 1, 0, len(t) - 2); u = np.clip((ts - t[i]) / (t[i + 1] - t[i]), 0, 1)[:, None]
            r = v[i] + (v[i + 1] - v[i]) * u
        rot[:, k] = r / np.linalg.norm(r, axis=1, keepdims=True)
    lerp = lambda key, d: np.stack([np.interp(ts, ch[key][0], ch[key][1][:, c]) for c in range(3)], 1) if key in ch else np.tile(np.array(d, float), (n, 1))
    hip = lerp((JT[0], "translation"), N[JT[0]]["translation"]); osc = lerp((ore, "scale"), [0, 0, 0])
    # góc lớn nhất giữa hai khung liền nhau (nội suy chỉ đúng khi dưới 180 độ)
    ang = np.degrees(2 * np.arccos(np.clip(np.abs((rot[1:] * rot[:-1]).sum(2)), 0, 1))).max()
    clips[a["name"]] = {"n": n, "dur": round(dur, 4), "rot": b64(np.round(rot * 32767).astype(np.int16)), "hip": b64(hip.astype(np.float32)), "ore": b64(np.round(np.clip(osc[:, 0], 0, 2) / 2 * 65535).astype(np.uint16))}
    dec[a["name"]] = (rot, hip, osc)
    print(a["name"], "khung", n, "giây", round(dur, 2), "góc lớn nhất mỗi khung", round(float(ang), 1))

# ---------- mốc: mũi khoan chạm đất, càng kẹp quặng ----------
def qm(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def world(c, f):
    rot, hip, _ = dec[c]; M = []
    for k, nd in enumerate(JT):
        m = np.eye(4); m[:3, :3] = qm(rot[f, k]); m[:3, 3] = hip[f] if k == 0 else N[nd]["translation"]
        M.append(m if k == 0 else M[JT.index(par[nd])] @ m)
    return np.stack(M)
dom = JI[np.arange(len(P)), W.argmax(1)]
aug = np.where(dom == [name[j] for j in JT].index("Auger"))[0]
def skin(c, f, idx):
    M = world(c, f) @ IB; H = np.c_[P[idx], np.ones(len(idx))]
    return sum(W[idx][:, k, None] * np.einsum("nij,nj->ni", M[JI[idx][:, k]], H)[:, :3] for k in range(4))
tips = np.array([(lambda o: o[o[:, 1].argmin()])(skin("Drill", f, aug)) for f in range(int(.8 * FPS), int(2.45 * FPS), 3)])
orePar = JT.index(par[ore])
oreAt = (world("Harvest", int(1.2 * FPS))[orePar] @ np.r_[N[ore]["translation"], 1])[:3]
print("mũi khoan chạm", tips.mean(0).round(3), "±", tips.std(0).round(3), "| quặng lúc kẹp", oreAt.round(3))

# ---------- ảnh: chỉ lấy trung bình trên vùng UV được dùng, loang ra ngoài ----------
def img(i):
    v = J["bufferViews"][J["images"][J["textures"][i]["source"]]["bufferView"]]
    return cv2.imdecode(np.frombuffer(raw, np.uint8, v["byteLength"], BO + v.get("byteOffset", 0)), cv2.IMREAD_COLOR)
def shrink(im, size, flat):
    H = im.shape[0]; mask = np.zeros((H, H), np.uint8)
    cv2.fillPoly(mask, list(np.round(UV[I.reshape(-1, 3)] * H).astype(np.int32)), 255)
    mask = cv2.erode(mask, np.ones((3, 3), np.uint8))
    m = mask.astype(np.float32) / 255
    s = lambda a, n: cv2.resize(a, (n, n), interpolation=cv2.INTER_AREA)
    num, den = s(im.astype(np.float32) * m[..., None], size), s(m, size)
    lv = [(num, den)]
    while lv[-1][0].shape[0] > 4: h = lv[-1][0].shape[0] // 2; lv.append((s(lv[-1][0], h), s(lv[-1][1], h)))
    out = np.where(lv[-1][1][..., None] > 1e-4, lv[-1][0] / np.maximum(lv[-1][1], 1e-4)[..., None], np.array(flat, np.float32))
    for a, d in lv[-2::-1]:
        up = cv2.resize(out, (a.shape[1], a.shape[0]), interpolation=cv2.INTER_LINEAR); k = np.minimum(1, d * 4)[..., None]
        out = np.where(d[..., None] > 1e-4, a / np.maximum(d, 1e-4)[..., None] * k + up * (1 - k), up)
    return out
def jpg(a, ql):
    ok, e = cv2.imencode(".jpg", np.clip(np.round(a), 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, ql, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, 0x111111])
    return "data:image/jpeg;base64," + base64.b64encode(e.tobytes()).decode(), len(e) // 1024
mt = J["materials"][pr["material"]]; pb = mt["pbrMetallicRoughness"]
col = shrink(img(pb["baseColorTexture"]["index"]), 1024, (40, 40, 40))
nrm = shrink(img(mt["normalTexture"]["index"]), 1024, (255, 128, 128)); v = nrm - 127.5; nrm = v / np.linalg.norm(v, axis=2, keepdims=True) * 127.5 + 127.5
orm = shrink(img(pb["metallicRoughnessTexture"]["index"]), 512, (20, 128, 255))
tex = {}; kb = {}
for k, a, ql in (("map", col, 90), ("nrm", nrm, 90), ("orm", orm, 88)): tex[k], kb[k] = jpg(a, ql)

out = {"joints": [{"n": name[j], "p": JT.index(par[j]) if par.get(j) in JT else -1, "t": [round(x, 5) for x in N[j].get("translation", [0, 0, 0])], "b": [round(float(x), 5) for x in IB[k, :3, 3]]} for k, j in enumerate(JT)],
       "orePar": orePar, "oreT": [round(x, 5) for x in N[ore]["translation"]], "geo": geo, "ore": oreM, "clips": clips, "fps": FPS,
       "tip": [round(float(x), 3) for x in tips.mean(0)], "pick": [round(float(x), 3) for x in oreAt], "tex": tex}
open(DST, "w").write("window.__M01=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("đỉnh", len(P), "tam giác", len(I) // 3, "ảnh KB", kb, "| ghi", DST, os.path.getsize(DST) // 1024, "KB")
