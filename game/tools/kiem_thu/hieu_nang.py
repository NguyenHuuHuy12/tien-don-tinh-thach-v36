"""Đo hiệu năng và thử tải (TEST 01-16). Công cụ kiểm thử nội bộ, không đi kèm bản phát hành.
Cách chạy:  python3 -I hieu_nang.py <đường dẫn kiem_thu.html?an> <tệp kết quả .json> [T01,T04,...] [--khung 240] [--thuc 8]
  --khung N : số khung đo cho mỗi bài (mặc định 240 khung = 4 giây game)
  --thuc N  : đo thêm N khung có kết xuất thật (trên máy không có card đồ họa thì đây là kết xuất phần mềm, chỉ để so tương đối)
"""
import sys, json, time, pathlib
from playwright.sync_api import sync_playwright
a = [x for x in sys.argv[1:] if not x.startswith('--')]
opt = {sys.argv[i][2:]: sys.argv[i + 1] for i in range(1, len(sys.argv) - 1) if sys.argv[i].startswith('--')}
pos = [x for x in a if x not in opt.values()]
path, out = pos[0], pos[1]; want = pos[2].split(',') if len(pos) > 2 else None
N = int(opt.get('khung', 240)); RN = int(opt.get('thuc', 0)); W, H = 1366, 768
JS = (pathlib.Path(__file__).parent / 'kich_ban.js').read_text(encoding='utf-8')
res = {'trang': path, 'khung': N, 'co_man_hinh': [W, H], 'bai': {}}
if pathlib.Path(out).exists(): res = json.loads(pathlib.Path(out).read_text())
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'])
    pg = br.new_page(viewport={'width': W, 'height': H}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300] + ' | ' + (e.stack or '')[:500])); pg.on('console', lambda m: m.type == 'error' and errs.append('console ' + m.text[:200]))
    pg.add_init_script('Date.now=()=>1766500000000;'); pg.add_init_script((pathlib.Path(__file__).parent / 'cap_phat_gpu.js').read_text(encoding='utf-8'))
    t0 = time.time(); pg.goto('file://' + path, wait_until='commit'); pg.wait_for_function('window.__td!==undefined', timeout=500000); res['tai_trang_giay'] = round(time.time() - t0, 1)
    pg.evaluate('async()=>{__td.setManual(true);await __td.titan.load();await __td.titan36.load();return 1}')
    gl = pg.evaluate("()=>{const g=__td.view.renderer.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'}"); res['bo_ket_xuat'] = gl
    cdp = pg.context.new_cdp_session(pg); cdp.send('HeapProfiler.enable')
    def bo_nho():
        cdp.send('HeapProfiler.collectGarbage'); u = cdp.send('Runtime.getHeapUsage'); return round((u['usedSize'] + u.get('backingStorageSize', 0)) / 1048576)
    pg.evaluate(JS)
    res['ram_js_sau_tai_MB'] = bo_nho()
    res['sau_khi_tai'] = pg.evaluate('()=>{window.gc&&gc();return {heap_MB:Math.round(performance.memory.usedJSHeapSize/1048576),gpu_MB:__KT.gpu(),geo:__td.view.renderer.info.memory.geometries,tex:__td.view.renderer.info.memory.textures,shader:__td.view.renderer.info.programs.length}}'); print('tải trang', res['tai_trang_giay'], 'giây', res['sau_khi_tai'], flush=True)
    names = pg.evaluate('()=>Object.entries(__KT.tests).map(([k,v])=>[k,v[0]])')
    for k, name in names:
        if want and k not in want: continue
        t1 = time.time(); print(k, name, flush=True)
        r = pg.evaluate("""([k,n])=>{const K=__KT;K.nullGL(true);const each=K.tests[k][1]();K.hook();K._each=each;window.gc&&gc();const r=K.measure(n,each);K.nullGL(false);return r}""", [k, N])
        if RN: r['ket_xuat_that_ms'] = pg.evaluate("""(n)=>{const gl=__td.view.renderer.getContext(),K=__KT,px=new Uint8Array(4),fin=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);__td.frame(1/60);fin();const t=performance.now();for(let i=0;i<n;i++){K._each(i+1,__td.game);__td.frame(1/60)}fin();return Math.round((performance.now()-t)/n)}""", RN)
        r['ram_js_MB'] = bo_nho(); r['ten'] = name; res['bai'][k] = r; res['loi'] = errs[:10]
        pathlib.Path(out).write_text(json.dumps(res, ensure_ascii=False, indent=1))
        print('   ', {q: r[q] for q in ('chuan_ms', 'tb', 'p95', 'max', 'fps_tb', 'fps_1', 'buoc_tb', 'buoc_p95', 've_tb', 'lan_ve', 'tam_giac', 'gui_dem_MB', 'so_lan_gui', 'gui_anh_MB', 'quan', 'quai', 'heap_MB') if q in r}, r.get('ket_xuat_that_ms'), f'({time.time() - t1:.0f}s)', flush=True)
        print('     ', r['theo_ham_moi_buoc'], flush=True); r['khung_cham'] and print('      chậm:', r['khung_cham'][:6], flush=True)
    if not want or 'T15' in want:
        r = pg.evaluate('()=>{__KT.nullGL(true);const r=__KT.leak(10,90);__KT.nullGL(false);return r}'); res['bai']['T15'] = {'ten': 'Chơi lại nhiều trận, kiểm tra rò rỉ bộ nhớ', 'tran': r}
        for q in r: print('  T15', q, flush=True)
    res['loi'] = errs[:10]; pathlib.Path(out).write_text(json.dumps(res, ensure_ascii=False, indent=1))
    print('lỗi', errs[:3]); br.close()
