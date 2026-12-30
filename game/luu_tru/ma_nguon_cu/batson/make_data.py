"""Rút dữ liệu từ gói Bạt Sơn (Bat_Son_3D.json + Bat_Son_3D.glb) thành batson_data.json gọn cho game."""
import json, struct, sys
import numpy as np
glb = sys.argv[1]; js = sys.argv[2]; out = sys.argv[3]
d = json.load(open(js, encoding='utf-8'))
b = open(glb, 'rb').read()
jl, jt = struct.unpack('<II', b[12:20]); j = json.loads(b[20:20 + jl]); bin_ = b[20 + jl + 8:]
def acc(i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
    n = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
    dt = {5126: np.float32}[a['componentType']]
    return np.frombuffer(bin_, dtype=dt, count=a['count'] * n, offset=bv.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], n)
# chuyển động gốc (xương chậu, nút 30) của clip 01 theo khung 60 Hz: quãng tiến theo +Z, đơn vị mét
rootz = None
for ch in j['animations'][0]['channels']:
    if ch['target']['node'] == 30 and ch['target']['path'] == 'translation':
        smp = j['animations'][0]['samplers'][ch['sampler']]; t = acc(smp['input'])[:, 0]; v = acc(smp['output'])
        n = int(round(j['animations'][0]['samplers'][0] and t[-1] * 60)) + 1
        rootz = [round(float(np.interp(f / 60, t, v[:, 2] - v[0, 2])), 4) for f in range(n)]
sk = []
for s in d['skills']:
    hits = []
    for h in s['hits']:
        hits.append({'m': h['multiplier'], 'w': h['window'], 'lim': h['limit'], 'g': str(h['group']), 'r': h['radius'], 'b': h['bone'],
                     'tr': [[round(x, 3) for x in f] for f in h['trace']]})
    sk.append({'n': s['name'], 'clip': s['clip'], 'sec': s['seconds'], 'cd': s['cooldown'], 'hits': hits})
data = {'D': 1000, 'skills': sk, 'rootz': rootz}
open(out, 'w', encoding='utf-8').write(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
print('skills', len(sk), 'rootz frames', len(rootz), 'last', rootz[-1], 'bytes', len(json.dumps(data, separators=(',', ':'))))
