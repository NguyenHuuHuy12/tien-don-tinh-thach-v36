"""Đưa bản đồ V33 vào game: <html vào> <html ra>
Mọi chỗ vá trong mã game đều phải khớp đúng một vị trí."""
import sys, json, base64, re
import numpy as np

src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()

# ---- 1. độ cao mới cho dữ liệu game (2 ô một mẫu, 2701 x 301) ----
full = np.load('/tmp/v33/terrain_rgba.npy')
Bb = full[:, :, 2].astype(np.float32)
xs = np.minimum(np.arange(0, 5401, 2), 5399); zs = np.minimum(np.arange(0, 601, 2), 599)
Bs = Bb[np.ix_(zs, xs)]                       # 301 x 2701
byte = np.clip(np.round((Bs * 0.25 - 3.0 + 4.0) * 6.0), 0, 255).astype(np.uint8)
new_h = base64.b64encode(byte.tobytes()).decode()
m = re.search(r'window\.__A=\{"data":\{"version":8,"w":5400,"h":600,"grid":"[^"]+","height":"([A-Za-z0-9+/=]+)"', s)
assert m, 'không thấy dữ liệu bản đồ'
old_h = m.group(1)
assert len(old_h) == len(new_h), (len(old_h), len(new_h))
s = s[:m.start(1)] + new_h + s[m.end(1):]
print('độ cao: cũ/mới trung bình', (np.frombuffer(base64.b64decode(old_h), np.uint8) / 6 - 4).mean().round(3), ((byte / 6) - 4).mean().round(3))

# ---- 1b. bản đồ nhỏ mới (dựng từ V33) ----
mini = base64.b64encode(open('build/mini_v36b.webp', 'rb').read()).decode()
mm = re.search(r'"mini":"data:image/webp;base64,([A-Za-z0-9+/=]+)"', s)
assert mm, 'không thấy ảnh bản đồ nhỏ'
s = s[:mm.start(1)] + mini + s[mm.end(1):]
print('bản đồ nhỏ: %.2f MB -> %.2f MB' % (len(mm.group(1)) * 0.75 / 1e6, len(mini) * 0.75 / 1e6))

# ---- 2. mã game ----
a = s.index('(()=>{var k5=Object.defineProperty')
b = s.index('</script>', a)
js = s[a:b]
def sub(old, new, label):
    global js
    n = js.count(old)
    assert n == 1, f'{label}: tìm thấy {n} chỗ'
    js = js.replace(old, new)

sub('function wy(s,t,e){',
    'function wy(s,t,e){return s.w===5400&&window.__MAPD&&window.__MAPD.ready?window.__V36.ground(ii,s,t,e,()=>Pr):wyOld(s,t,e)}function wyOld(s,t,e){',
    'wy')
sub('this.props=vy(t,this.rockGeo,Of),e.add(this.props.group)',
    'this.props=vy(t,this.rockGeo,Of),this.props.group.visible=!(t.data&&t.data.w===5400&&window.__MAPD&&window.__MAPD.ready),e.add(this.props.group)',
    'props')
sub('ue.art=await sx()', 'await window.__MAPREADY,ue.art=await sx()', 'chờ bản đồ')
sub('this.ground.ensure(l[0]-20,l[1]+20,l[2]-20,l[3]+20)', 'this.ground.ensure(l[0]-20,l[1]+20,l[2]-20,l[3]+20,this.renderer)', 'ensure')
# sương mù: trả về bản sương mù đầu tiên (V28/V29, trước khi V34 đổi sang sương tím), theo yêu cầu của người dùng
_k = 'uniform sampler2D veil, heights, vis, mist, noise;'
assert js.count(_k) == 1, 'shader sương tím'
_j = js.index(_k); _a = js.rfind('`', 0, _j); _b = js.index('`', _j)
assert js[_a - 3:_a] == 'OS=', js[_a - 12:_a]
_old = open('build/fog_old.glsl', encoding='utf-8').read()
assert '${Dm.toFixed(1)}' in _old and '`' not in _old
js = js[:_a + 1] + _old + js[_b:]
sub('this.level=2,this.t=0,this.fresh=!0', 'this.level=1,this.t=0,this.fresh=!0', 'sương: mức mặc định')
sub('(this.level===2?1.35:.55)', '(this.level===2?1.6:1)', 'sương: mật độ mây')
sub('"Sương tím · "+CE[vt.fog.level]', '"Sương mù: "+CE[vt.fog.level]', 'sương: nhãn nút')
s = s[:a] + js + s[b:]

# ---- 3. thêm tệp bản đồ trước mã game ----
sh = open('build/shaders.json').read()
g = open('src/ground_v36.js', encoding='utf-8').read().replace('/*SHADERS*/ null', sh)
md = open('build/map_data.js').read()
s = s[:a - len('<script>')] + '<script>' + md + '</script>\n<script>' + g + '</script>\n' + s[a - len('<script>'):] if s[a - len('<script>'):a] == '<script>' else None
assert s, 'không tìm thấy thẻ script của mã game'
for _o, _n in (('<button id="haze">Sương tím · dày</button>', '<button id="haze">Sương mù: vừa</button>'),
               ('<button id="haze2">Sương tím · dày</button>', '<button id="haze2">Sương mù: vừa</button>'),
               ('Tắt sương tím để giảm tải đồ họa.', 'Tắt sương mù để giảm tải đồ họa.')):
    assert s.count(_o) == 1, _o
    s = s.replace(_o, _n)
s = s.replace('<title>Tiền Đồn Tinh Thạch — V36</title>', '<title>Tiền Đồn Tinh Thạch — V36</title>', 1)
open(dst, 'w', encoding='utf-8').write(s)
print('xong', len(s))
