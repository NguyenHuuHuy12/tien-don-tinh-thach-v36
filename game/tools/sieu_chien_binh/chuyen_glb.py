"""Chuyển Praetor.glb thành gói dữ liệu cho game: data/nhan_vat/praetor.js (window.__PR = GLB nén gzip + base64).
- Đổi ':' trong tên nút thành '_' (trình hoạt ảnh của three không nhận dấu ':').
- Hoạt ảnh đứng tại chỗ: bỏ dịch chuyển ngang (X, Z) của hông, giữ độ nhún (Y); game tự di chuyển nhân vật.
- Bỏ thuộc tính TANGENT, thu ảnh: màu và pháp tuyến 1024 px, kim loại/nhám 512 px (JPEG); riêng hai sĩ quan giữ cả bốn ảnh 1024 px.
Chạy: python3 tools/sieu_chien_binh/chuyen_glb.py duong_dan/Praetor.glb data/nhan_vat/praetor.js [TEN_BIEN]
Dùng chung cho siêu chiến binh dựng từ Mixamo (Inferno: ... Inferno_Skills.glb data/nhan_vat/inferno.js __INF)
và hai sĩ quan cầm cờ V58 (chinh_uy.glb data/nhan_vat/chinhUy.js __CU; si_quan.glb data/nhan_vat/siQuan.js __SQ)."""
import sys, json, struct, io, gzip, base64
import numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
VAR = sys.argv[3] if len(sys.argv) > 3 else '__PR'
b = open(src, 'rb').read()
jl = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + jl]); bo = 20 + jl + 8
BIN = b[bo:bo + struct.unpack('<I', b[20 + jl:24 + jl])[0]]
N = J['nodes']
for n in N:
    if 'name' in n: n['name'] = n['name'].replace(':', '_')
for m in J['meshes']:
    for p in m['primitives']: p['attributes'].pop('TANGENT', None)
hips = [i for i, n in enumerate(N) if n.get('name') in ('mixamorig_Hips', 'hong')][0]
rest = N[hips].get('translation', [0, 0, 0])
size = {}  # ảnh -> cỡ
for m in J['materials']:
    p = m.get('pbrMetallicRoughness', {})
    for k, s in (('baseColorTexture', 1024), ('metallicRoughnessTexture', 1024 if VAR in ('__CU', '__SQ') else 512)):
        if k in p: size[J['textures'][p[k]['index']]['source']] = s
    for k in ('normalTexture', 'emissiveTexture'):
        if k in m: size[J['textures'][m[k]['index']]['source']] = 1024
out = bytearray(); views = []
def put(raw):
    while len(out) % 4: out.append(0)
    o = len(out); out.extend(raw); views.append({'buffer': 0, 'byteOffset': o, 'byteLength': len(raw)}); return len(views) - 1
remap = {}
def view_of(i):  # chép bufferView cũ
    if i not in remap:
        bv = J['bufferViews'][i]; raw = BIN[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
        k = put(raw); nv = views[k]
        if 'byteStride' in bv: nv['byteStride'] = bv['byteStride']
        if 'target' in bv: nv['target'] = bv['target']
        remap[i] = k
    return remap[i]
# dữ liệu hông: đặt X, Z về tư thế gốc
n_old = len(J['accessors'])
for a in J['animations']:
    for c in a['channels']:
        if c['target']['node'] == hips and c['target']['path'] == 'translation':
            s = a['samplers'][c['sampler']]; ac = J['accessors'][s['output']]; bv = J['bufferViews'][ac['bufferView']]
            v = np.frombuffer(BIN, np.float32, ac['count'] * 3, bv.get('byteOffset', 0) + ac.get('byteOffset', 0)).reshape(-1, 3).copy()
            v[:, 0] = rest[0]; v[:, 2] = rest[2]
            na = dict(ac); na['bufferView'] = put(v.astype(np.float32).tobytes()); na.pop('byteOffset', None)
            na['min'] = v.min(0).tolist(); na['max'] = v.max(0).tolist()
            J['accessors'].append(na); s['output'] = len(J['accessors']) - 1
used = set()
for m in J['meshes']:
    for p in m['primitives']:
        used.update(p['attributes'].values());
        if 'indices' in p: used.add(p['indices'])
for s in J.get('skins', []): used.add(s['inverseBindMatrices'])
for a in J['animations']:
    for s in a['samplers']: used.update([s['input'], s['output']])
new_ids = set(range(n_old, len(J['accessors'])))  # accessor mới của hông đã có bufferView mới
accs = []; amap = {}
for i in sorted(used):
    a = dict(J['accessors'][i])
    if i not in new_ids: a['bufferView'] = view_of(a['bufferView'])
    amap[i] = len(accs); accs.append(a)
for m in J['meshes']:
    for p in m['primitives']:
        p['attributes'] = {k: amap[v] for k, v in p['attributes'].items()}
        if 'indices' in p: p['indices'] = amap[p['indices']]
for s in J.get('skins', []): s['inverseBindMatrices'] = amap[s['inverseBindMatrices']]
for a in J['animations']:
    for s in a['samplers']: s['input'] = amap[s['input']]; s['output'] = amap[s['output']]
imgs = []
for k, im in enumerate(J['images']):
    bv = J['bufferViews'][im['bufferView']]; raw = BIN[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    I0 = Image.open(io.BytesIO(raw)); I0 = I0.convert('RGB'); s = size.get(k, 512)
    I0 = I0.resize((s, s), Image.LANCZOS); o = io.BytesIO(); I0.save(o, 'JPEG', quality=91 if VAR in ('__CU', '__SQ') else 86)
    imgs.append({'bufferView': put(o.getvalue()), 'mimeType': 'image/jpeg'})
G = dict(J); G['images'] = imgs; G['accessors'] = accs; G['bufferViews'] = views; G['buffers'] = [{'byteLength': len(out)}]
G['asset'] = {'version': '2.0', 'generator': 'chuyen_glb.py (Praetor)'}
js = json.dumps(G, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
while len(out) % 4: out.append(0)
glb = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(out)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(out), 0x004E4942) + bytes(out)
open(dst, 'w').write('window.' + VAR + '="' + base64.b64encode(gzip.compress(glb, 9)).decode() + '";\n')
print('glb', len(glb), 'ảnh', [size.get(k, 512) for k in range(len(J['images']))])
