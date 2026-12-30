"""Chuyển 3 quái bay (GLB có xương) sang dữ liệu quái của game: data/mo_hinh/mohinh11.js -> window.__ART[loai].
- Lưới có trọng số xương được tách thành từng mảnh cứng theo xương chi phối (giống các quái cũ), toạ độ mảnh tính trong
  hệ cục bộ của xương ở tư thế gốc (ma trận bind nghịch đảo).
- Ảnh màu 4096 -> 1024 JPEG. Bỏ lưới đạn minh hoạ (FX_*, Payload).
- Hoạt ảnh: lấy mẫu 30 khung/giây mọi clip (Hover, Fly, đòn đánh, Hit, Death): vị trí, xoay, tỉ lệ cục bộ từng xương.
Chạy: python3 -I tools/quai_bay/chuyen_quai_bay.py assets/mo_hinh/quai_bay data/mo_hinh/mohinh11.js"""
import sys, json, struct, io, base64, math, os
import numpy as np
from PIL import Image

SRC, DST = sys.argv[1:3]
TYPES = [("phun_axit", "03_Phun_Axit.glb", "AcidSpit"), ("mau_bao_tu", "05_Mau_Bao_Tu.glb", "SporeBomb"), ("vuong_duc", "06_Vuong_Duc.glb", "DiveClaw")]
FPS = 30
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}

def load(p):
    b = open(p, "rb").read()
    n = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + n])
    o = 20 + n
    bl = struct.unpack("<I", b[o:o + 4])[0]
    return j, b[o + 8:o + 8 + bl]

def acc(j, bin_, i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]
    dt = CT[a["componentType"]]; nc = NC[a["type"]]
    off = v.get("byteOffset", 0) + a.get("byteOffset", 0)
    st = v.get("byteStride", 0); isz = np.dtype(dt).itemsize * nc
    if st and st != isz:
        raw = np.frombuffer(bin_, np.uint8, a["count"] * st, off).reshape(a["count"], st)[:, :isz].copy()
        arr = raw.view(dt).reshape(a["count"], nc)
    else:
        arr = np.frombuffer(bin_, dt, a["count"] * nc, off).reshape(a["count"], nc).astype(dt)
    if a.get("normalized"):
        arr = arr.astype(np.float32) / np.iinfo(dt).max
    return arr

def qmat(q):
    x, y, z, w = q
    return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])

def trs(t, q, s):
    m = np.eye(4); m[:3, :3] = qmat(q) * np.array(s)[None, :]; m[:3, 3] = t; return m

def slerp(a, b, u):
    a = np.array(a); b = np.array(b); d = float(np.dot(a, b))
    if d < 0: b = -b; d = -d
    if d > 0.9995: r = a + (b - a) * u; return r / np.linalg.norm(r)
    th = math.acos(d); s = math.sin(th)
    return (math.sin((1 - u) * th) * a + math.sin(u * th) * b) / s

def b64(a): return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()

out = {}
for key, fn, atk in TYPES:
    j, bin_ = load(os.path.join(SRC, fn))
    nodes = j["nodes"]
    skin = j["skins"][0]; J = skin["joints"]
    ibm = acc(j, bin_, skin["inverseBindMatrices"]).reshape(-1, 4, 4).transpose(0, 2, 1)
    par = {}
    for i, nd in enumerate(nodes):
        for c in nd.get("children", []): par[c] = i
    jn = [nodes[i]["name"] for i in J]
    rest = {i: (nodes[i].get("translation", [0, 0, 0]), nodes[i].get("rotation", [0, 0, 0, 1]), nodes[i].get("scale", [1, 1, 1])) for i in J}
    prim = j["meshes"][nodes[0]["mesh"]]["primitives"][0]; A = prim["attributes"]
    P = acc(j, bin_, A["POSITION"]).astype(np.float64); N = acc(j, bin_, A["NORMAL"]).astype(np.float64)
    UV = acc(j, bin_, A["TEXCOORD_0"]).astype(np.float64)
    JI = acc(j, bin_, A["JOINTS_0"]).astype(np.int32); W = acc(j, bin_, A["WEIGHTS_0"]).astype(np.float64)
    I = acc(j, bin_, prim["indices"]).reshape(-1, 3).astype(np.int64)
    # khớp chi phối từng tam giác: tổng trọng số của 3 đỉnh
    tri_j = []
    for t in I:
        sc = {}
        for v in t:
            for k in range(4): sc[JI[v, k]] = sc.get(JI[v, k], 0) + W[v, k]
        tri_j.append(max(sc, key=sc.get))
    tri_j = np.array(tri_j)
    lo, hi = P.min(0), P.max(0)
    parts = {}; ntri = 0
    for ji in range(len(J)):
        tris = I[tri_j == ji]
        if not len(tris): continue
        used, inv = np.unique(tris.reshape(-1), return_inverse=True)
        M = ibm[ji]
        p = (np.c_[P[used], np.ones(len(used))] @ M.T)[:, :3]
        n = N[used] @ M[:3, :3].T; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
        q = float(np.abs(p).max()) / 32767 or 1e-6
        parts[jn[ji]] = {"pos16": b64(np.round(p / q).astype(np.int16)), "q": q,
                         "nrm": b64(np.round(n * 127).astype(np.int8)),
                         "uv": b64(np.round(np.clip(UV[used], 0, 1) * 65535).astype(np.uint16)),
                         "idx": b64(inv.astype(np.uint16))}
        ntri += len(tris)
    # ảnh màu
    mat = j["materials"][prim["material"]]
    im = j["images"][j["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]
    v = j["bufferViews"][im["bufferView"]]
    img = Image.open(io.BytesIO(bin_[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]])).convert("RGB").resize((1024, 1024), Image.LANCZOS)
    bio = io.BytesIO(); img.save(bio, "JPEG", quality=88)
    tex = "data:image/jpeg;base64," + base64.b64encode(bio.getvalue()).decode()
    # hoạt ảnh
    clips = {}
    for an in j["animations"]:
        ch = {}
        dur = 0
        for c in an["channels"]:
            nid = c["target"]["node"]
            if nid not in rest: continue
            s = an["samplers"][c["sampler"]]
            ti = acc(j, bin_, s["input"])[:, 0].astype(np.float64); vo = acc(j, bin_, s["output"]).astype(np.float64)
            if s.get("interpolation") == "CUBICSPLINE": vo = vo.reshape(len(ti), 3, -1)[:, 1]
            ch[(nid, c["target"]["path"])] = (ti, vo, s.get("interpolation", "LINEAR"))
            dur = max(dur, ti[-1])
        nf = max(2, int(round(dur * FPS)) + 1)
        fr = {}
        for nid in J:
            seq = []
            for f in range(nf):
                tt = min(dur, f / FPS)
                val = []
                for path, d in (("translation", rest[nid][0]), ("rotation", rest[nid][1]), ("scale", rest[nid][2])):
                    if (nid, path) in ch:
                        ti, vo, ip = ch[(nid, path)]
                        k = int(np.searchsorted(ti, tt, side="right")) - 1
                        k = max(0, min(k, len(ti) - 1))
                        if k >= len(ti) - 1 or ip == "STEP": x = vo[k]
                        else:
                            u = (tt - ti[k]) / max(1e-9, ti[k + 1] - ti[k])
                            x = slerp(vo[k], vo[k + 1], u) if path == "rotation" else vo[k] + (vo[k + 1] - vo[k]) * u
                        val += [float(a) for a in x]
                    else: val += list(d)
                seq += [round(a, 4) for a in val]
            fr[nodes[nid]["name"]] = seq
        clips[an["name"]] = {"dur": round(dur, 4), "n": nf, "fr": fr}
    out[key] = {
        "tex": tex,
        "joints": {},
        "parts": parts,
        "fly": {
            "bones": [{"n": nodes[i]["name"], "p": nodes[par[i]]["name"] if par.get(i) in rest else None, "t": rest[i][0], "r": rest[i][1], "s": rest[i][2]} for i in J],
            "box": [list(map(float, lo)), list(map(float, hi))],
            "clips": clips,
            "atk": atk,
        },
    }
    print(key, "tam giác", ntri, "/", len(I), "mảnh", len(parts), "clip", {k: (v["dur"], v["n"]) for k, v in clips.items()}, "hộp", np.round(lo, 2), np.round(hi, 2), "ảnh KB", len(bio.getvalue()) // 1024)
open(DST, "w").write("Object.assign(window.__ART||(window.__ART={})," + json.dumps(out, separators=(",", ":")) + ");\n")
print("ghi", DST, os.path.getsize(DST) // 1024, "KB")
