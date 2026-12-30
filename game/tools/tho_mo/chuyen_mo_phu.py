"""Chuyển mỏ phụ M-02 (GLB: nền đá + máy khoan, ba tinh thể, mũi khoan; clip Mining 4 giây, Depleted 2 giây) sang
data/nhan_vat/moPhu.js -> window.__M02.
- Bốn lưới: rock (đá bazan, ảnh lặp), body (thân máy: ảnh hổ phách + màu đỉnh), auger (mũi khoan), cr[0..2] (ba tinh thể).
  Màu, độ kim loại, độ nhám, màu tự sáng của từng vật liệu ghi vào thuộc tính đỉnh để mỗi lưới chỉ còn một lượt vẽ.
- Hoạt ảnh lấy đúng khung gốc 30 khung/giây: độ cao và góc quay mũi khoan, tỉ lệ ba tinh thể.
- foot: bán kính chân đá theo góc (5 độ một mốc, từ +Z sang +X) để game chặn đường đi đúng hình đá.
- stand: ba chỗ đứng cho thợ M-01, căn lại từ gợi ý trong tài liệu sao cho mũi khoan chạm chân đá cạnh tinh thể.
Chạy: python3 -I tools/tho_mo/chuyen_mo_phu.py <M02.glb> data/nhan_vat/moPhu.js"""
import sys, json, struct, base64, os, math
import numpy as np, cv2

SRC, DST = sys.argv[1:3]
CT = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
raw = open(SRC, "rb").read()
jl = struct.unpack("<I", raw[12:16])[0]
J = json.loads(raw[20:20 + jl]); BO = 20 + jl + 8
def acc(i):
    a = J["accessors"][i]; v = J["bufferViews"][a["bufferView"]]; n = NC[a["type"]]
    assert not v.get("byteStride")
    return np.frombuffer(raw, CT[a["componentType"]], a["count"] * n, BO + v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(a["count"], n).copy()
b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
node = {n["name"]: n for n in J["nodes"]}
MT = J["materials"]

def gather(mesh, names=None, skip=None):
    P, N, U, C, E, X, I = [], [], [], [], [], [], []; o = 0
    for p in J["meshes"][mesh]["primitives"]:
        m = MT[p["material"]]
        if (names and m["name"] not in names) or (skip and m["name"] in skip): continue
        pb = m["pbrMetallicRoughness"]; k = len(acc(p["attributes"]["POSITION"]))
        P.append(acc(p["attributes"]["POSITION"])); N.append(acc(p["attributes"]["NORMAL"])); U.append(acc(p["attributes"]["TEXCOORD_0"]))
        C.append(np.tile(np.array(pb.get("baseColorFactor", [1, 1, 1, 1])[:3]), (k, 1))); E.append(np.tile(np.array(m.get("emissiveFactor", [0, 0, 0])), (k, 1)))
        # x = kim loại, y = nhám, z = 1 có ảnh màu, 2 = đèn tín hiệu
        X.append(np.tile(np.array([pb.get("metallicFactor", 1), pb.get("roughnessFactor", 1), 1 if "baseColorTexture" in pb else 2 if m["name"] == "Cyan" else 0]), (k, 1)))
        I.append(acc(p["indices"])[:, 0].astype(np.int64) + o); o += k
    P = np.concatenate(P); q = float(np.abs(P).max()) / 32767
    assert o < 65536
    print("  đỉnh", o, "tam giác", sum(len(i) for i in I) // 3)
    f = lambda a: b64(np.concatenate(a).astype(np.float32))
    return {"q": q, "pos": b64(np.round(P / q).astype(np.int16)), "nrm": b64(np.round(np.concatenate(N) * 127).astype(np.int8)), "uv": f(U),
            "col": b64(np.round(np.concatenate(C) * 255).astype(np.uint8)), "em": b64(np.round(np.clip(np.concatenate(E), 0, 1) * 255).astype(np.uint8)),
            "mrx": b64(np.round(np.concatenate(X) * 100).astype(np.uint8)), "idx": b64(np.concatenate(I).astype(np.uint16))}
base = node["M02_Base"]["mesh"]
rock, body, auger = gather(base, names=["Basalt"]), gather(base, skip=["Basalt"]), gather(node["Auger"]["mesh"])
cr = [gather(node[f"Crystal_{i}"]["mesh"]) for i in (1, 2, 3)]
crT = [{"t": [round(x, 4) for x in node[f"Crystal_{i}"]["translation"]], "r": [round(x, 5) for x in node[f"Crystal_{i}"]["rotation"]]} for i in (1, 2, 3)]

# ---------- hoạt ảnh ----------
idx = {n["name"]: i for i, n in enumerate(J["nodes"])}
def clip(name):
    a = next(a for a in J["animations"] if a["name"] == name)
    ch = {(c["target"]["node"], c["target"]["path"]): (acc(a["samplers"][c["sampler"]]["input"])[:, 0], acc(a["samplers"][c["sampler"]]["output"]).astype(np.float64)) for c in a["channels"]}
    n = len(next(iter(ch.values()))[0]); assert all(len(t) == n for t, _ in ch.values())
    r = ch[(idx["Auger"], "rotation")][1]; ang = 2 * np.arctan2(r[:, 1], r[:, 3])  # quay quanh trục đứng
    ang = np.unwrap(ang)
    y = ch[(idx["Auger"], "translation")][1][:, 1] if (idx["Auger"], "translation") in ch else np.full(n, node["Auger"]["translation"][1])
    s = [ch[(idx[f"Crystal_{i}"], "scale")][1][:, 0] if (idx[f"Crystal_{i}"], "scale") in ch else np.ones(n) for i in (1, 2, 3)]
    print(name, "khung", n, "vòng quay", round(float(ang[-1] - ang[0]) / 2 / math.pi, 2), "mũi khoan cao", y.min().round(3), y.max().round(3))
    return {"n": n, "a": [round(float(v - ang[0]), 4) for v in ang], "y": [round(float(v), 4) for v in y], "s": [[round(float(v), 4) for v in q] for q in s]}
mining, depleted = clip("Mining"), clip("Depleted")

# ---------- chân đá và chỗ đứng ----------
pr = next(p for p in J["meshes"][base]["primitives"] if MT[p["material"]]["name"] == "Basalt")
RP, RI = acc(pr["attributes"]["POSITION"]), acc(pr["indices"]).reshape(-1, 3)
K, M = 50, 256; H = np.zeros((M, M), np.float32)
for t in RI:
    p = RP[t]; x, z = p[:, 0] * K + M / 2, p[:, 2] * K + M / 2
    x0, x1, z0, z1 = int(max(0, x.min())), int(min(M - 1, x.max() + 1)), int(max(0, z.min())), int(min(M - 1, z.max() + 1))
    d = (z[1] - z[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (z[0] - z[2])
    if abs(d) < 1e-6: continue
    X, Z = np.meshgrid(np.arange(x0, x1 + 1), np.arange(z0, z1 + 1))
    a = ((z[1] - z[2]) * (X - x[2]) + (x[2] - x[1]) * (Z - z[2])) / d; c = ((z[2] - z[0]) * (X - x[2]) + (x[0] - x[2]) * (Z - z[2])) / d; e = 1 - a - c
    ok = (a >= -.01) & (c >= -.01) & (e >= -.01); y = a * p[0, 1] + c * p[1, 1] + e * p[2, 1]
    s = H[z0:z1 + 1, x0:x1 + 1]; s[ok] = np.maximum(s[ok], y[ok])
at = lambda x, z: float(H[int(np.clip(round(z * K + M / 2), 0, M - 1)), int(np.clip(round(x * K + M / 2), 0, M - 1))])
foot = [round(max([0] + [r / 100 for r in range(20, 240) if at(math.sin(k * math.pi / 36) * r / 100, math.cos(k * math.pi / 36) * r / 100) > .06]), 2) for k in range(72)]
TIP, PICK, BOOT = (-0.309, 0.271), (.132, .127), [(-.22, .18), (.2, -.1), (-.2, 0), (.2, .1)]
rot = lambda y, p: (p[0] * math.cos(y) + p[1] * math.sin(y), p[1] * math.cos(y) - p[0] * math.sin(y))
stand = []
for (cx, _, cz), (sx, sz) in zip([c["t"] for c in crT], [(-1.96, 1.66), (2.16, 1.34), (-.14, 2.43)]):
    y = math.atan2(cx - sx, cz - sz); best = None
    for dy in range(-20, 75, 5):
        for d in np.arange(.45, 1.3, .03):
            for sl in np.arange(-.35, .36, .05):
                yy = y + math.radians(dy); px = cx - math.sin(y) * d - math.cos(y) * sl; pz = cz - math.cos(y) * d + math.sin(y) * sl
                f = lambda p: (px + rot(yy, p)[0], pz + rot(yy, p)[1]); hx, hz = f(TIP); h = at(hx, hz)
                if max(at(*f(b)) for b in BOOT) > .02 or at(px, pz) > .02 or at(*f(PICK)) > .05 or not .02 < h < .28: continue
                c = math.hypot(hx - cx, hz - cz) + abs(dy) * .004 + abs(h - .1)
                if best is None or c < best[0]: best = (c, px, pz, yy, h, math.hypot(hx - cx, hz - cz))
    stand.append([round(best[1], 3), round(best[2], 3), round(math.atan2(math.sin(best[3]), math.cos(best[3])), 3)])
    print("chỗ đứng", stand[-1], "mũi khoan chạm đá cao", round(best[4], 2), "m, cách tinh thể", round(best[5], 2), "m")

def jpg(i, q):
    v = J["bufferViews"][J["images"][J["textures"][i]["source"]]["bufferView"]]
    im = cv2.imdecode(np.frombuffer(raw, np.uint8, v["byteLength"], BO + v.get("byteOffset", 0)), cv2.IMREAD_COLOR)
    ok, e = cv2.imencode(".jpg", im, [cv2.IMWRITE_JPEG_QUALITY, q]); return "data:image/jpeg;base64," + base64.b64encode(e.tobytes()).decode()
tx = {MT[p["material"]]["name"]: MT[p["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"] for p in J["meshes"][base]["primitives"] if "baseColorTexture" in MT[p["material"]]["pbrMetallicRoughness"]}
out = {"rock": rock, "body": body, "auger": auger, "cr": cr, "crT": crT, "augT": node["Auger"]["translation"], "mining": mining, "depleted": depleted, "fps": 30, "foot": foot, "stand": stand,
       "tex": {"rock": jpg(tx["Basalt"], 90), "amber": jpg(tx["Industrial amber"], 90)}}
open(DST, "w").write("window.__M02=" + json.dumps(out, separators=(",", ":")) + ";\n")
print("ghi", DST, os.path.getsize(DST) // 1024, "KB")
