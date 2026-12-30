"""Ghép số đo trước và sau tối ưu thành PERFORMANCE_REPORT.md.
Dùng: python3 -I bao_cao.py <trước.json[,trước2.json]> <sau.json[,sau2.json]> [trước_T15.json sau_T15.json]
Mỗi bên có thể gồm nhiều lượt đo, lấy trung bình. Thời gian CPU được quy về cùng tốc độ máy nhờ khối việc chuẩn (chuan_ms) đo ngay trước và sau mỗi bài."""
import json, sys, pathlib
goc = pathlib.Path(__file__).resolve().parents[2]; dd = lambda s: [json.loads(pathlib.Path(x).read_text()) for x in s.split(',')]
A, B = dd(sys.argv[1]), dd(sys.argv[2]); LA, LB = (dd(sys.argv[3])[0], dd(sys.argv[4])[0]) if len(sys.argv) > 4 else (None, None)
C = 7.0   # mili giây của khối việc chuẩn dùng làm mốc quy đổi
tbc = lambda v: sum(v) / len(v)
def lay(D, k, f, quy=True):
    v = []
    for d in D:
        r = d['bai'].get(k)
        if r and r.get(f) is not None: v.append(r[f] * (C / r['chuan_ms'] if quy else 1))
    return tbc(v) if v else None
def ham(D, k, ten):
    v = [d['bai'][k]['theo_ham_moi_buoc'].get(ten, 0) * C / d['bai'][k]['chuan_ms'] for d in D if k in d['bai']]
    return tbc(v) if v else None
n1 = lambda x: '–' if x is None else f'{x:.1f}'.replace('.', ','); n0 = lambda x: '–' if x is None else f'{x:,.0f}'.replace(',', '.')
bai = [k for k in A[0]['bai'] if k != 'T15' and all(k in d['bai'] for d in A + B)]; o = []
o += ['| Bài | Nội dung | ms mỗi khung (CPU) | FPS trung bình quy đổi | ms P95 | FPS 1% thấp | Lần vẽ | Nghìn tam giác |', '|---|---|---|---|---|---|---|---|']
for k in bai:
    a, b = lay(A, k, 'tb'), lay(B, k, 'tb')
    o.append(f"| {k} | {A[0]['bai'][k]['ten']} | {n1(a)} → **{n1(b)}** | {n0(1000/a)} → **{n0(1000/b)}** | {n1(lay(A,k,'p95'))} → {n1(lay(B,k,'p95'))} | {n0(tbc([d['bai'][k]['fps_1']*d['bai'][k]['chuan_ms']/C for d in A]))} → {n0(tbc([d['bai'][k]['fps_1']*d['bai'][k]['chuan_ms']/C for d in B]))} | {n0(lay(A,k,'lan_ve',0))} → **{n0(lay(B,k,'lan_ve',0))}** | {n0(lay(A,k,'tam_giac',0)/1000)} → {n0(lay(B,k,'tam_giac',0)/1000)} |")
o2 = ['| Bài | Bước mô phỏng (ms) | Trí tuệ quái (ms) | Tìm đường (ms) | Giãn cách, va chạm (ms) | Phần vẽ trên CPU (ms) | Gửi sang card mỗi khung (MB) |', '|---|---|---|---|---|---|---|']
for k in bai:
    o2.append(f"| {k} | {n1(lay(A,k,'buoc_tb'))} → **{n1(lay(B,k,'buoc_tb'))}** | {n1(ham(A,k,'stepMons'))} → {n1(ham(B,k,'stepMons'))} | {n1(ham(A,k,'stepFields'))} → {n1(ham(B,k,'stepFields'))} | {n1(ham(A,k,'separate'))} → {n1(ham(B,k,'separate'))} | {n1(lay(A,k,'ve_tb'))} → **{n1(lay(B,k,'ve_tb'))}** | {n1(lay(A,k,'gui_dem_MB',0))} → {n1(lay(B,k,'gui_dem_MB',0))} |")
g = lambda D, f: tbc([f(d) for d in D])
o3 = ['| Mục | Trước | Sau |', '|---|---|---|', f"| Thời gian mở trang trên máy đo | {n0(g(A, lambda d: d['tai_trang_giay']))} giây | {n0(g(B, lambda d: d['tai_trang_giay']))} giây |", f"| RAM của trang sau khi tải (JavaScript và vùng đệm) | {n0(g(A, lambda d: d['ram_js_sau_tai_MB']))} MB | {n0(g(B, lambda d: d['ram_js_sau_tai_MB']))} MB |"]
gp = lambda D, k: n0(g(D, lambda d: d['sau_khi_tai']['gpu_MB'][k]))
o3 += [f"| Bộ nhớ card đồ họa: ảnh (tính theo lệnh cấp phát) | {gp(A,'anh')} MB | {gp(B,'anh')} MB |", f"| Bộ nhớ card đồ họa: hình khối | {gp(A,'dem')} MB | {gp(B,'dem')} MB |", f"| Bộ nhớ card đồ họa: tổng | {gp(A,'tong')} MB | {gp(B,'tong')} MB |"]
o4 = []
if LA:
    ta, tb = LA['bai']['T15']['tran'], LB['bai']['T15']['tran']
    o4 = ['| Trận thứ | RAM trước (MB) | RAM sau (MB) | Hình khối còn giữ: trước | sau | Ảnh còn giữ: trước | sau |', '|---|---|---|---|---|---|---|'] + [f"| {x['tran']} | {x['heap_MB']} | {y['heap_MB']} | {x['geo']} | {y['geo']} | {x['tex']} | {y['tex']} |" for x, y in zip(ta, tb)]
mau = (pathlib.Path(__file__).parent / 'bao_cao_mau.md').read_text(encoding='utf-8')
s = mau.replace('{{BANG_CHINH}}', '\n'.join(o)).replace('{{BANG_CPU}}', '\n'.join(o2)).replace('{{BANG_BO_NHO}}', '\n'.join(o3)).replace('{{BANG_T15}}', '\n'.join(o4) or '(chưa đo)').replace('{{LUOT}}', str(len(B))).replace('{{KHUNG}}', str(A[0]['khung'])).replace('{{RENDER}}', A[0]['bo_ket_xuat'])
(goc / 'PERFORMANCE_REPORT.md').write_text(s, encoding='utf-8'); print(s[:200]); print('…đã ghi PERFORMANCE_REPORT.md')
