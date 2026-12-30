"""Chuyển 2 máy bay phe người (GLB khối cứng, không xương) sang dữ liệu game: data/mo_hinh/mohinh12.js -> window.__ART[loai].
- Mỗi nút có lưới thành một mảnh (toạ độ cục bộ của nút). Bỏ đạn minh hoạ FX_Tracer*, FX_Missile* (game bắn đạn thật).
  Giữ FX_Flash, Jet, Hot (lửa đầu nòng, luồng phụt) dưới dạng mảnh phát sáng (fx = tên vật liệu).
- Ảnh màu 4096 -> 1024 JPEG.
- Hoạt ảnh: lấy mẫu 30 khung/giây mọi clip: vị trí, xoay, tỉ lệ cục bộ từng nút.
Chạy: python3 -I tools/khong_quan/chuyen_khong_quan.py assets/mo_hinh/khong_quan data/mo_hinh/mohinh12.js"""
import sys, json, struct, io, base64, math, os
import numpy as np
from PIL import Image

SRC, DST = sys.argv[1:3]
TYPES = [("typhon", "T07_Typhon.glb", "TripleBurst"), ("zephyr", "T21_Zephyr.glb", "MissileSalvo")]
FPS = 30
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
SKIP = ("FX_Tracer", "FX_Missile")

def load(p):
    b = open(p, "rb").read(); n = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + n]); o = 20 + n; bl = struct.unpack("<I", b[o:o + 4])[0]
    return j, b[o + 8:o + 8 + bl]

def acc(j, bin_, i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]
    dt = CT[a["componentType"]]; nc = NC[a["type"]]
    off = v.get("byteOffset", 0) + a.get("byteOffset", 0); st = v.get("byteStride", 0); isz = np.dtype(dt).itemsize * nc
    if st and st != isz:
        arr = np.frombuffer(bin_, np.uint8, a["count"] * st, off).reshape(a["count"], st)[:, :isz].copy().view(dt).reshape(a["count"], nc)
    else:
        arr = np.frombuffer(bin_, dt, a["count"] * nc, off).reshape(a["count"], nc).astype(dt)
    if a.get("normalized"): arr = arr.astype(np.float32) / np.iinfo(dt).max
    return arr

def slerp(a, b, u):
    a = np.array(a); b = np.array(b); d = float(np.dot(a, b))
    if d < 0: b = -b; d = -d
    if d > 0.9995: r = a + (b - a) * u; return r / np.linalg.norm(r)
    th = math.acos(d); s = math.sin(th)
    return (math.sin((1 - u) * th) * a + math.sin(u * th) * b) / s

def b64(a): return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()

out = {}
for key, fn, atk in TYPES:
    j, bin_ = load(os.path.join(SRC, fn)); nodes = j["nodes"]
    par = {}
    for i, nd in enumerate(nodes):
        for c in nd.get("children", []): par[c] = i
    def skipped(i):
        while i is not None:
            if nodes[i].get("name", "").startswith(SKIP): return True
            i = par.get(i)
        return False
    keep = [i for i in range(1, len(nodes)) if not skipped(i)]  # bỏ nút gốc 0 (game tự đặt toạ độ, độ cao, hướng)
    rest = {i: (nodes[i].get("translation", [0, 0, 0]), nodes[i].get("rotation", [0, 0, 0, 1]), nodes[i].get("scale", [1, 1, 1])) for i in keep}
    parts = {}; tris = 0; tex = None
    for i in keep:
        if "mesh" not in nodes[i]: continue
        pr = j["meshes"][nodes[i]["mesh"]]["primitives"][0]; A = pr["attributes"]
        mat = j["materials"][pr["material"]]
        I = acc(j, bin_, pr["indices"]).reshape(-1).astype(np.int64)
        used, inv = np.unique(I, return_inverse=True)
        P = acc(j, bin_, A["POSITION"]).astype(np.float64)[used]
        N = acc(j, bin_, A["NORMAL"]).astype(np.float64)[used] if "NORMAL" in A else np.zeros_like(P)
        UV = acc(j, bin_, A["TEXCOORD_0"]).astype(np.float64)[used] if "TEXCOORD_0" in A else np.zeros((len(used), 2))
        q = float(np.abs(P).max()) / 32767 or 1e-6
        part = {"pos16": b64(np.round(P / q).astype(np.int16)), "q": q, "nrm": b64(np.round(N * 127).astype(np.int8)),
                "uv": b64(np.round(np.clip(UV, 0, 1) * 65535).astype(np.uint16)), "idx": b64(inv.astype(np.uint16))}
        if "baseColorTexture" not in mat.get("pbrMetallicRoughness", {}):
            part["fx"] = mat.get("name", "fx"); part["col"] = mat.get("emissiveFactor", [1, 1, 1])
        elif tex is None:
            im = j["images"][j["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]; v = j["bufferViews"][im["bufferView"]]
            img = Image.open(io.BytesIO(bin_[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]])).convert("RGB").resize((1024, 1024), Image.LANCZOS)
            bio = io.BytesIO(); img.save(bio, "JPEG", quality=88)
            tex = "data:image/jpeg;base64," + base64.b64encode(bio.getvalue()).decode()
        parts[nodes[i]["name"]] = part; tris += len(I) // 3
    clips = {}
    for an in j["animations"]:
        ch = {}; dur = 0
        for c in an["channels"]:
            nid = c["target"]["node"]
            if nid not in rest: continue
            s = an["samplers"][c["sampler"]]
            ti = acc(j, bin_, s["input"])[:, 0].astype(np.float64); vo = acc(j, bin_, s["output"]).astype(np.float64)
            if s.get("interpolation") == "CUBICSPLINE": vo = vo.reshape(len(ti), 3, -1)[:, 1]
            ch[(nid, c["target"]["path"])] = (ti, vo, s.get("interpolation", "LINEAR")); dur = max(dur, ti[-1])
        nf = max(2, int(round(dur * FPS)) + 1); fr = {}
        for nid in keep:
            if not any((nid, p) in ch for p in ("translation", "rotation", "scale")): continue
            seq = []
            for f in range(nf):
                tt = min(dur, f / FPS)
                for path, d in (("translation", rest[nid][0]), ("rotation", rest[nid][1]), ("scale", rest[nid][2])):
                    if (nid, path) in ch:
                        ti, vo, ip = ch[(nid, path)]
                        k = max(0, min(int(np.searchsorted(ti, tt, side="right")) - 1, len(ti) - 1))
                        if k >= len(ti) - 1 or ip == "STEP": x = vo[k]
                        else:
                            u = (tt - ti[k]) / max(1e-9, ti[k + 1] - ti[k])
                            x = slerp(vo[k], vo[k + 1], u) if path == "rotation" else vo[k] + (vo[k + 1] - vo[k]) * u
                        seq += [round(float(a), 4) for a in x]
                    else: seq += [round(float(a), 4) for a in d]
            fr[nodes[nid]["name"]] = seq
        clips[an["name"]] = {"dur": round(dur, 4), "n": nf, "fr": fr}
    # hộp bao của thân (tư thế gốc)
    hp = j["meshes"][nodes[1]["mesh"]]["primitives"][0]; acp = j["accessors"][hp["attributes"]["POSITION"]]
    out[key] = {"tex": tex, "joints": {}, "parts": parts, "air": {
        "bones": [{"n": nodes[i]["name"], "p": nodes[par[i]]["name"] if par.get(i) in rest else None, "t": rest[i][0], "r": rest[i][1], "s": rest[i][2]} for i in keep],
        "box": [acp["min"], acp["max"]], "clips": clips, "atk": atk}}
    print(key, "mảnh", len(parts), "tam giác", tris, {k: (v["dur"], v["n"], len(v["fr"])) for k, v in clips.items()})
open(DST, "w").write("Object.assign(window.__ART||(window.__ART={})," + json.dumps(out, separators=(",", ":")) + ");\n")
print("ghi", DST, os.path.getsize(DST) // 1024, "KB")
