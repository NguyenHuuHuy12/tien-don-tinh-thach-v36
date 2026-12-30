"""Tạo data/mo_hinh/khuat.js: với mỗi mô hình vẽ theo lô, đánh dấu những tam giác luôn bị phần khác của chính mô hình che kín.
Mô hình ghép từ nhiều khối lồng vào nhau nên có rất nhiều mặt nằm bên trong. Bỏ chúng thì hình không đổi mà card đỡ phải tính gần một nửa.
Cách dò (khuat.c): vẽ mô hình ở mọi khung hoạt ảnh, từ hàng trăm hướng, súng quay mọi góc; tam giác nào chưa từng hiện ra điểm ảnh nào thì là khuất.
Quân và quái dò mọi hướng (vì xác có thể lật ngửa); công trình chỉ dò từ mặt đất trở lên. Tam giác kề cạnh với tam giác nhìn thấy được giữ lại cho chắc.
Mô hình đổi mà chưa chạy lại công cụ này thì dấu vết không khớp, game tự vẽ đủ như cũ.
Cách chạy:  python3 -I bo_khuat.py [số góc nhìn, mặc định 600]     (cần gcc và Playwright; khoảng 10 phút)"""
import sys, json, base64, pathlib, subprocess, tempfile, concurrent.futures as cf
import numpy as np
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parents[2]; HERE = pathlib.Path(__file__).resolve().parent; V = sys.argv[1] if len(sys.argv) > 1 else '600'
CT = {'base', 'pod', 'quan_sat', 'tru', 'sieu_phao', 'sua_chua', 'o_quai', 'nha_khai_thac', 'nha_linh', 'nha_may', 'nghien_cuu', 'vien_cong_nghe', 'tunnel', 'wall'}
tmp = pathlib.Path(tempfile.mkdtemp(prefix='khuat_')); subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', str(HERE / 'khuat.c'), '-o', str(tmp / 'khuat'), '-lm'], check=True)
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 800, 'height': 500}); pg.goto(f'file://{R}/kiem_thu.html?an', wait_until='commit'); pg.wait_for_function('window.__td!==undefined', timeout=500000)
    pg.evaluate('()=>{__td.setManual(true);window.__b64=(a)=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};return 1}')
    keys = pg.evaluate('()=>Object.entries(__td.view.baked).filter(([k,b])=>b.one&&b.one.solid).map(([k])=>k)'); meta = {}
    for k in keys:
        r = pg.evaluate("""(k)=>{const b=__td.view.baked[k],g=b.one.solid,u=g.userData,n=u.total,I=g.index.array.subarray(0,n),P=g.attributes.position,J=g.attributes.aJ.array;const pos=new Float32Array(n*3),j=new Uint16Array(n);for(let i=0;i<n;i++){const v=I[i];pos[i*3]=P.getX(v);pos[i*3+1]=P.getY(v);pos[i*3+2]=P.getZ(v);j[i]=J[v]}
          const use=Array.from(b.one.use),nj=use.length;let fr=0;for(const c of Object.values(b.clips))fr+=c.n;const M=new Float32Array(fr*nj*16);let q=0;for(const c of Object.values(b.clips))for(let f=0;f<c.n;f++)for(let a=0;a<nj;a++){M.set(c.data.subarray((f*b.joints+use[a])*16,(f*b.joints+use[a])*16+16),q*16);q++}
          return {n,h:u.mark,nj,fr,aim:use.map(a=>b.aim[a]?1:0),pivot:b.pivot.toArray(),pos:__b64(pos),j:__b64(j),mat:__b64(M)}}""", k)
        for q in ('pos', 'j', 'mat'): (tmp / f'{k}.{q}').write_bytes(base64.b64decode(r.pop(q)))
        meta[k] = r
    br.close()
def lam(k):
    m = meta[k]; subprocess.run([str(tmp / 'khuat'), str(tmp / k), str(m['n']), str(m['nj']), str(m['fr']), '768', V, '2' if k in CT else '0', *map(str, m['pivot']), ''.join(map(str, m['aim']))], check=True, capture_output=True)
    nt = m['n'] // 3; thay = np.fromfile(tmp / f'{k}.thay', np.uint8) > 0; pos = np.fromfile(tmp / f'{k}.pos', np.float32).reshape(-1, 3); j = np.fromfile(tmp / f'{k}.j', np.uint16)
    # cùng vị trí và cùng khớp thì là cùng một đỉnh
    _, vi = np.unique(np.column_stack([np.round(pos * 4096).astype(np.int64), j.astype(np.int64)]), axis=0, return_inverse=True); T = vi.reshape(-1).reshape(nt, 3)
    e = np.sort(np.stack([T, np.roll(T, -1, 1)], 2).reshape(-1, 2), 1); ma = e[:, 0].astype(np.int64) * (vi.max() + 1) + e[:, 1]; ke = np.isin(ma, ma[np.repeat(thay, 3)]).reshape(nt, 3).any(1)
    giu = thay | ke; return k, nt, int(thay.sum()), int(giu.sum()), base64.b64encode(np.packbits(giu, bitorder='little').tobytes()).decode()
o = {}; tong = [0, 0, 0]
with cf.ThreadPoolExecutor(2) as ex:
    for k, nt, a, b, s in ex.map(lam, keys):
        o[k] = {'n': meta[k]['n'], 'h': meta[k]['h'], 'b': s}; tong[0] += nt; tong[1] += a; tong[2] += b; print(f'{k:14s} {nt:6d} tam giác, từng nhìn thấy {a/nt*100:3.0f}%, giữ {b/nt*100:3.0f}%', flush=True)
ra = R / 'data/mo_hinh/khuat.js'; ra.write_text('/* Tạo bởi tools/toi_uu/bo_khuat.py, không sửa tay: tam giác không bị che kín của từng mô hình (mỗi tam giác một bit) */\nwindow.__KHUAT=' + json.dumps(o, separators=(',', ':')) + ';\n', encoding='utf-8')
print('tổng', tong[0], 'nhìn thấy', f'{tong[1]/tong[0]*100:.0f}%', 'giữ', f'{tong[2]/tong[0]*100:.0f}%', '·', ra, round(ra.stat().st_size / 1024), 'KB')
