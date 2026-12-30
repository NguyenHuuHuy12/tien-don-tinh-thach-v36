"""Chuyển T35_PlasmaStrike.glb thành gói dữ liệu cho game: data/nhan_vat/titan.js (window.__T35 = GLB nén gzip + base64).
- Giữ nguyên hình, khung xương, vật liệu, 12 hoạt ảnh và độ phân giải ảnh bề mặt (4096/4096/2048);
  ảnh PNG được nén lại thành JPEG chất lượng 92 cùng độ phân giải để gói đủ nhỏ cho trình duyệt (61,7 MB -> khoảng 12 MB).
- Bỏ thuộc tính TANGENT (three tự tính pháp tuyến bề mặt từ ảnh pháp tuyến).
- Ghi đè metadata F_Plasma_Punch: impactMultiplier 1.0 -> 3.0 (cú đấm 300%), giữ projectileMultiplier 2.0.
Chạy: python3 tools/titan/chuyen_glb.py assets/mo_hinh/T35_PlasmaStrike.glb data/nhan_vat/titan.js"""
import sys, json, struct, io, gzip, base64
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
b = open(src, 'rb').read()
jl = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + jl]); bo = 20 + jl + 8
BIN = b[bo:bo + struct.unpack('<I', b[20 + jl:24 + jl])[0]]
for m in J['meshes']:
    for p in m['primitives']: p['attributes'].pop('TANGENT', None)
for a in J['animations']:
    if a['name'] == 'F_Plasma_Punch':
        dmg = a.setdefault('extras', {}).setdefault('damage', {})
        dmg['impactMultiplier'] = 3.0; dmg['projectileMultiplier'] = 2.0; dmg['impactMultiplierProposed'] = False
img_views = {im['bufferView'] for im in J['images']}
used = set()
for a in J['accessors']: used.add(a['bufferView'])
out = bytearray(); views = []; remap = {}
def put(raw, extra=None):
    while len(out) % 4: out.append(0)
    v = {'buffer': 0, 'byteOffset': len(out), 'byteLength': len(raw)}
    if extra: v.update(extra)
    out.extend(raw); views.append(v); return len(views) - 1
for i, bv in enumerate(J['bufferViews']):
    if i in img_views or i not in used: continue
    raw = BIN[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    remap[i] = put(raw, {k: bv[k] for k in ('byteStride', 'target') if k in bv})
for a in J['accessors']: a['bufferView'] = remap[a['bufferView']]
for im in J['images']:
    bv = J['bufferViews'][im['bufferView']]; raw = BIN[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    I0 = Image.open(io.BytesIO(raw)).convert('RGB'); o = io.BytesIO(); I0.save(o, 'JPEG', quality=92, subsampling=0)
    print('ảnh', I0.size, len(raw) // 1024, 'KB ->', len(o.getvalue()) // 1024, 'KB')
    im['bufferView'] = put(o.getvalue()); im['mimeType'] = 'image/jpeg'
J['bufferViews'] = views; J['buffers'] = [{'byteLength': len(out)}]
while len(out) % 4: out.append(0)
js = json.dumps(J, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
glb = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(out)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(out), 0x004E4942) + bytes(out)
gz = gzip.compress(glb, 9)
open(dst, 'w').write('window.__T35="' + base64.b64encode(gz).decode() + '";\n')
print('GLB', len(glb) // 1024, 'KB, gzip', len(gz) // 1024, 'KB')
