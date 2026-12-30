"""Chuyển T36_Light.glb + T36_Config.json cho game.
- data/nhan_vat/titan36.js: window.__T36 = GLB (gzip + base64). Giữ hình, 27 khớp, 26 hoạt ảnh, độ phân giải ảnh;
  ảnh nén JPEG 92 cùng độ phân giải; bỏ TANGENT.
- src/units/titan36-config.js: const T36_CFG = nội dung T36_Config.json + đường cong lấy từ GLB:
  curves.root[clip] = [[t, x, z], ...] (dịch chuyển gốc T36), curves.yaw[clip] = [[t, góc], ...] (góc xoay Traverse quanh trục đứng).
Chạy: python3 tools/titan36/chuyen_t36.py assets/mo_hinh/T36_Light.glb assets/mo_hinh/T36_Config.json data/nhan_vat/titan36.js src/units/titan36-config.js"""
import sys, json, struct, io, gzip, base64, math
import numpy as np
from PIL import Image
glb, cfgp, dst, cfgdst = sys.argv[1:5]
b = open(glb, 'rb').read()
jl = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + jl]); bo = 20 + jl + 8
BIN = b[bo:bo + struct.unpack('<I', b[20 + jl:24 + jl])[0]]
A, BV, N = J['accessors'], J['bufferViews'], J['nodes']
def acc(i):
    a = A[i]; bv = BV[a['bufferView']]; n = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
    return np.frombuffer(BIN, np.float32, a['count'] * n, bv.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], n)
def sample(t, v, ts):
    return np.stack([np.interp(ts, t, v[:, k]) for k in range(v.shape[1])], 1)
curves = {'root': {}, 'yaw': {}}
rest_tr = N[[i for i, n in enumerate(N) if n.get('name') == 'Traverse'][0]].get('rotation', [0, 0, 0, 1])
for a in J['animations']:
    nm = a['name']; dur = max(acc(s['input']).max() for s in a['samplers'])
    ts = np.round(np.arange(0, dur + 1e-6, 0.05), 3)
    for c in a['channels']:
        node = N[c['target']['node']].get('name'); path = c['target']['path']; s = a['samplers'][c['sampler']]
        t = acc(s['input'])[:, 0]; v = acc(s['output'])
        if node == 'T36' and path == 'translation':
            sv = sample(t, v, ts); sv = sv - sv[0]
            if np.abs(sv[:, [0, 2]]).max() > 1e-3: curves['root'][nm] = [[float(x), round(float(p[0]), 4), round(float(p[2]), 4)] for x, p in zip(ts, sv)]
        if node == 'Traverse' and path == 'rotation':
            sv = sample(t, v, ts); out = []; prev = None; acc_a = 0
            for x, q in zip(ts, sv):
                q = q / np.linalg.norm(q); qx, qy, qz, qw = q
                fx = 2 * (qx * qz + qw * qy); fz = 1 - 2 * (qx * qx + qy * qy)
                ang = math.atan2(fx, fz)
                if prev is not None:
                    d = (ang - prev + math.pi) % (2 * math.pi) - math.pi; acc_a += d
                else: acc_a = ang
                prev = ang; out.append([float(x), round(acc_a, 4)])
            if max(abs(o[1]) for o in out) > 1e-3: curves['yaw'][nm] = out
cfg = json.load(open(cfgp, encoding='utf-8')); cfg['curves'] = curves
# sự kiện: một nguồn duy nhất (JSON). Kiểm tra khớp với extras của GLB.
for a in J['animations']:
    ex = (a.get('extras') or {}).get('events'); cj = cfg['animations'].get(a['name'], {}).get('events')
    if ex is not None and cj is not None and len(ex) != len(cj): print('LỆCH sự kiện', a['name'], len(ex), len(cj))
open(cfgdst, 'w', encoding='utf-8').write('/* Sinh tự động bởi tools/titan36/chuyen_t36.py từ assets/mo_hinh/T36_Config.json và T36_Light.glb. Không sửa tay. */\nconst T36_CFG = ' + json.dumps(cfg, ensure_ascii=False, separators=(',', ':')) + ';\n')
# GLB cho game
for m in J['meshes']:
    for p in m['primitives']: p['attributes'].pop('TANGENT', None)
img_views = {im['bufferView'] for im in J['images']}; used = {a['bufferView'] for a in A}
out = bytearray(); views = []; remap = {}
def put(raw, extra=None):
    while len(out) % 4: out.append(0)
    v = {'buffer': 0, 'byteOffset': len(out), 'byteLength': len(raw)}
    if extra: v.update(extra)
    out.extend(raw); views.append(v); return len(views) - 1
for i, bv in enumerate(BV):
    if i in img_views or i not in used: continue
    remap[i] = put(BIN[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']], {k: bv[k] for k in ('byteStride', 'target') if k in bv})
for a in A: a['bufferView'] = remap[a['bufferView']]
for im in J['images']:
    bv = BV[im['bufferView']]; raw = BIN[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    o = io.BytesIO(); Image.open(io.BytesIO(raw)).convert('RGB').save(o, 'JPEG', quality=92, subsampling=0); data = o.getvalue()
    if im.get('mimeType') == 'image/jpeg' and len(data) >= len(raw): data = raw
    print('ảnh', len(raw) // 1024, 'KB ->', len(data) // 1024, 'KB')
    im['bufferView'] = put(data); im['mimeType'] = 'image/jpeg'
J['bufferViews'] = views; J['buffers'] = [{'byteLength': len(out)}]
while len(out) % 4: out.append(0)
js = json.dumps(J, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
g = struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(out)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(out), 0x004E4942) + bytes(out)
gz = gzip.compress(g, 9)
open(dst, 'w').write('window.__T36="' + base64.b64encode(gz).decode() + '";\n')
print('GLB', len(g) // 1024, 'KB, gzip', len(gz) // 1024, 'KB; đường cong gốc', list(curves['root']), 'xoay thân', list(curves['yaw']))
