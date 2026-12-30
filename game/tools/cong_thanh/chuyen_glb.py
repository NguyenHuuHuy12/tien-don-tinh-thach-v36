"""Chuyển Siege.glb (mô hình Pháo Công Thành) thành gói dữ liệu cho game.
Gộp lưới theo khớp (Siege, Suspension, Mount, Traverse, Elevation, Recoil) và theo vật liệu, bỏ các hiệu ứng nòng (MuzzleFX),
thu ảnh vật liệu về 1024 px, nén gzip + base64 vào data/nhan_vat/congThanh.js (window.__CT).
Chạy: python3 tools/cong_thanh/chuyen_glb.py duong_dan/Siege.glb data/nhan_vat/congThanh.js"""
import sys, json, struct, io, gzip, base64
import numpy as np
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
JOINTS = ['Siege', 'Suspension', 'Mount', 'Traverse', 'Elevation', 'Recoil']
b = open(src, 'rb').read()
jl = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + jl]); bo = 20 + jl + 8; BIN = b[bo:bo + struct.unpack('<I', b[20 + jl:24 + jl])[0]]
CT = {5126: ('f', 4), 5125: ('I', 4), 5123: ('H', 2), 5121: ('B', 1)}; NUM = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(i):
    a = J['accessors'][i]; bv = J['bufferViews'][a['bufferView']]; f, sz = CT[a['componentType']]; n = NUM[a['type']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', n * sz)
    dt = {'f': np.float32, 'I': np.uint32, 'H': np.uint16, 'B': np.uint8}[f]
    if st == n * sz: return np.frombuffer(BIN, dt, a['count'] * n, off).reshape(a['count'], n).copy()
    return np.array([np.frombuffer(BIN, dt, n, off + k * st) for k in range(a['count'])])
def trs(nd):
    t = np.array(nd.get('translation', [0, 0, 0])); q = nd.get('rotation', [0, 0, 0, 1]); s = np.array(nd.get('scale', [1, 1, 1]))
    x, y, z, w = q
    R = np.array([[1 - 2 * (y*y + z*z), 2 * (x*y - z*w), 2 * (x*z + y*w)], [2 * (x*y + z*w), 1 - 2 * (x*x + z*z), 2 * (y*z - x*w)], [2 * (x*z - y*w), 2 * (y*z + x*w), 1 - 2 * (x*x + y*y)]])
    M = np.eye(4); M[:3, :3] = R * s; M[:3, 3] = t; return M
N = J['nodes']; par = {}
for i, n in enumerate(N):
    for c in n.get('children', []): par[c] = i
W = {}
def world(i):
    if i not in W: W[i] = (world(par[i]) if i in par else np.eye(4)) @ trs(N[i])
    return W[i]
name = lambda i: N[i].get('name', '')
idx = {name(i): i for i in range(len(N))}
def owner(i):
    k = i
    while True:
        if name(k) == 'MuzzleFX': return None
        if name(k) in JOINTS: return name(k)
        if k not in par: return 'Siege'
        k = par[k]
groups = {}   # (khớp, vật liệu) -> danh sách (P, N, UV, I)
lo = np.full(3, 1e9); hi = -lo
for i, nd in enumerate(N):
    if 'mesh' not in nd: continue
    ow = owner(i)
    if ow is None: continue
    L = np.linalg.inv(world(idx[ow])) @ world(i); Wm = world(i)
    for p in J['meshes'][nd['mesh']]['primitives']:
        P = acc(p['attributes']['POSITION']).astype(np.float64); Nn = acc(p['attributes']['NORMAL']).astype(np.float64)
        UV = acc(p['attributes']['TEXCOORD_0']) if 'TEXCOORD_0' in p['attributes'] else np.zeros((len(P), 2), np.float32)
        I = acc(p['indices']).reshape(-1).astype(np.uint32) if 'indices' in p else np.arange(len(P), dtype=np.uint32)
        Pw = (Wm @ np.c_[P, np.ones(len(P))].T).T[:, :3]; lo = np.minimum(lo, Pw.min(0)); hi = np.maximum(hi, Pw.max(0))
        Pl = (L @ np.c_[P, np.ones(len(P))].T).T[:, :3]
        Nl = (np.linalg.inv(L[:3, :3]).T @ Nn.T).T; Nl /= np.maximum(1e-9, np.linalg.norm(Nl, axis=1))[:, None]
        if np.linalg.det(L[:3, :3]) < 0: I = I.reshape(-1, 3)[:, ::-1].reshape(-1)
        groups.setdefault((ow, p.get('material', 0)), []).append((Pl.astype(np.float32), Nl.astype(np.float32), UV.astype(np.float32), I))
# dựng GLB mới
blob = bytearray(); views = []; accs = []
def add(arr, typ, target=None, mm=False):
    while len(blob) % 4: blob.append(0)
    o = len(blob); blob.extend(arr.tobytes()); bv = {'buffer': 0, 'byteOffset': o, 'byteLength': arr.nbytes}
    if target: bv['target'] = target
    views.append(bv); ct = {np.dtype('float32'): 5126, np.dtype('uint32'): 5125}[arr.dtype]
    a = {'bufferView': len(views) - 1, 'componentType': ct, 'count': arr.shape[0] if arr.ndim > 1 else arr.size, 'type': typ}
    if mm: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
    accs.append(a); return len(accs) - 1
meshes = []; tris = 0; nodes = []
for j, jn in enumerate(JOINTS):
    nd = {k: v for k, v in N[idx[jn]].items() if k in ('translation', 'rotation', 'scale')}; nd['name'] = jn
    if j + 1 < len(JOINTS): nd['children'] = [j + 1]
    prims = []
    for (ow, mi), lst in groups.items():
        if ow != jn: continue
        P = np.concatenate([a[0] for a in lst]); Nn = np.concatenate([a[1] for a in lst]); UV = np.concatenate([a[2] for a in lst])
        offs = np.cumsum([0] + [len(a[0]) for a in lst[:-1]]); I = np.concatenate([a[3] + o for a, o in zip(lst, offs)]).astype(np.uint32)
        tris += len(I) // 3
        prims.append({'attributes': {'POSITION': add(P, 'VEC3', 34962, True), 'NORMAL': add(Nn, 'VEC3', 34962), 'TEXCOORD_0': add(UV, 'VEC2', 34962)}, 'indices': add(I, 'SCALAR', 34963), 'material': mi})
    if prims: meshes.append({'name': jn, 'primitives': prims}); nd['mesh'] = len(meshes) - 1
    nodes.append(nd)
imgs = []
for im in J['images']:
    bv = J['bufferViews'][im['bufferView']]; raw = BIN[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    I0 = Image.open(io.BytesIO(raw)).convert('RGB'); I0 = I0.resize((1024, 1024), Image.LANCZOS); out = io.BytesIO(); I0.save(out, 'JPEG', quality=84)
    arr = np.frombuffer(out.getvalue(), np.uint8)
    while len(blob) % 4: blob.append(0)
    o = len(blob); blob.extend(arr.tobytes()); views.append({'buffer': 0, 'byteOffset': o, 'byteLength': arr.size})
    imgs.append({'bufferView': len(views) - 1, 'mimeType': 'image/jpeg'})
mz = np.linalg.inv(world(idx['Recoil'])) @ world(idx['MuzzleFX'])
G = {'asset': {'version': '2.0', 'generator': 'chuyen_glb.py'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': nodes, 'meshes': meshes,
     'materials': J['materials'], 'textures': J['textures'], 'images': imgs, 'samplers': J.get('samplers', []), 'accessors': accs, 'bufferViews': views,
     'buffers': [{'byteLength': len(blob)}], 'extensionsUsed': J.get('extensionsUsed', []),
     'extras': {'muzzle': mz[:3, 3].tolist(), 'bbox': [lo.tolist(), hi.tolist()], 'tris': tris}}
js = json.dumps(G, separators=(',', ':')).encode()
js += b' ' * ((4 - len(js) % 4) % 4)
while len(blob) % 4: blob.append(0)
glb = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)
z = base64.b64encode(gzip.compress(glb, 9)).decode()
open(dst, 'w').write('window.__CT="' + z + '";\n')
print('tam giác', tris, 'glb', len(glb), 'tệp', len(z), 'khung', lo.round(3).tolist(), hi.round(3).tolist(), 'nòng', mz[:3, 3].round(3).tolist())
