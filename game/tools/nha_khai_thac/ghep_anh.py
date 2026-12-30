"""Ghép ảnh bề mặt của Nhà Máy Khai Thác từ các mảnh ảnh có sẵn của trò chơi, ghi ra data/mo_hinh/mohinh10.js.
Nguồn: ảnh Nhà Máy Quân Sự (data/mo_hinh/mohinh4.js) và ba lò luyện cũ (tools/nha_khai_thac/ba_lo_cu.js, đã bỏ khỏi trò chơi ngày 24/12/2026).
Bố cục 2048x1024 giống các công trình khác: ba cột đầu là sáu ô 512x512, cột cuối là bảng 16 chất liệu và ảnh chi tiết.
Toạ độ các mảnh dùng lại trong src/models/mine-factory.js (MF_ANH).
Chạy:  python3 -I tools/nha_khai_thac/ghep_anh.py"""
import base64, io, json, pathlib
from PIL import Image
R = pathlib.Path(__file__).resolve().parents[2]
def doc(p):
    s = p.read_text(encoding='utf-8'); return json.loads(s[s.index('{"'):s.rindex('}') + 1])
A = {**doc(R / 'data/mo_hinh/mohinh4.js'), **doc(R / 'tools/nha_khai_thac/ba_lo_cu.js')}
N = {}
def anh(k):
    if k not in N: N[k] = Image.open(io.BytesIO(base64.b64decode(A[k]['tex'].split(',', 1)[1]))).convert('RGB')
    return N[k]
def manh(k, c, r, x0, y0, x1, y1, w, h, xoay=0):
    im = anh(k).crop((c * 512 + x0, r * 512 + y0, c * 512 + x1, r * 512 + y1))
    if xoay: im = im.rotate(xoay, expand=True)
    return im.resize((w, h), Image.LANCZOS)
O = Image.new('RGB', (2048, 1024), (20, 20, 24))
D = lambda im, x, y: O.paste(im, (x, y))
# cột cuối: bảng chất liệu của nhà máy quân sự, ảnh chi tiết của lò tinh
D(anh('nha_may').crop((1536, 0, 2048, 512)), 1536, 0); D(anh('xuong_tinh').crop((1536, 512, 2048, 1024)), 1536, 512)
D(manh('nha_may', 1, 1, 98, 30, 442, 374, 512, 512), 0, 0)               # MÁI
D(manh('nha_may', 1, 0, 50, 326, 286, 486, 512, 256), 512, 0)            # TƯỜNG A
D(manh('nha_may', 0, 1, 252, 326, 488, 486, 512, 256), 512, 256)         # TƯỜNG B
D(manh('nha_may', 2, 0, 192, 300, 308, 508, 256, 512), 1024, 0)          # CỬA CUỐN
D(manh('xuong_tinh', 2, 0, 38, 78, 152, 262, 256, 512), 1280, 0)         # SI-LÔ
D(manh('nha_may', 0, 0, 160, 256, 396, 506, 256, 256), 0, 512)           # KHOANG TRONG
D(manh('xuong_tinh', 1, 1, 58, 62, 184, 184, 256, 256), 256, 512)        # PHỄU QUẶNG
D(manh('xuong_tinh', 1, 1, 236, 288, 292, 456, 128, 256), 0, 768)        # BĂNG TẢI
D(manh('xuong_thep', 2, 0, 176, 262, 204, 388, 128, 256), 128, 768)      # ỐNG
D(manh('xuong_tinh', 1, 1, 344, 32, 482, 170, 256, 256), 256, 768)       # NÓC SI-LÔ
D(manh('nha_may', 2, 1, 90, 90, 422, 422, 512, 512), 512, 512)           # NỀN
D(manh('nha_may', 1, 0, 112, 130, 326, 300, 512, 256), 1024, 512)        # MÁY MÓC
D(manh('xuong_tinh', 2, 0, 244, 282, 342, 332, 256, 256), 1024, 768)     # CỬA GIÓ
D(manh('xuong_tinh', 2, 0, 346, 196, 432, 372, 256, 256), 1280, 768)     # KHUNG GIẰNG
b = io.BytesIO(); O.save(b, 'JPEG', quality=90, subsampling=0); O.save('/tmp/tranh/nha_khai_thac.png')
out = {'nha_khai_thac': {'tex': 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode(), 'parts': {}, 'joints': {}}}
(R / 'data/mo_hinh/mohinh10.js').write_text('Object.assign(window.__ART||(window.__ART={}),' + json.dumps(out, separators=(',', ':')) + ');\n', encoding='utf-8')
print('mohinh10.js', round(len(b.getvalue()) / 1e3), 'KB ảnh')
