"""So tốc độ hai bản dựng bằng cách mở cả hai trong một trình duyệt và đo xen kẽ từng đoạn ngắn, để máy nhanh chậm thất thường thì hai bên cùng chịu.
Cách chạy:  python3 -I so_toc_do.py <kiem_thu.html?an của bản A> <của bản B> [T05,T07] [số lượt] [số khung mỗi lượt] [tệp kết quả .json]"""
import sys, json, pathlib, statistics as st, time
from playwright.sync_api import sync_playwright
A, B = sys.argv[1:3]; tests = (sys.argv[3] if len(sys.argv) > 3 else 'T03,T05,T07,T16').split(','); R = int(sys.argv[4]) if len(sys.argv) > 4 else 5; N = int(sys.argv[5]) if len(sys.argv) > 5 else 90
JS = (pathlib.Path(__file__).parent / 'kich_ban.js').read_text(encoding='utf-8')
RAK = sys.argv[6] if len(sys.argv) > 6 else ''; RA = {'man_hinh': [1366, 768], 'khung_moi_luot': N, 'luot': R, 'bai': {}}
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc']); P = []
    for u in (A, B):
        pg = br.new_page(viewport={'width': 1366, 'height': 768}); pg.add_init_script("Date.now=()=>1766500000000;try{localStorage.setItem('tdtt_rtsbiet','1')}catch{}")
        pg.goto('file://' + u, wait_until='commit'); pg.wait_for_function('window.__td!==undefined', timeout=500000)
        pg.evaluate('async()=>{__td.setManual(true);await __td.titan.load();await __td.titan36.load();return 1}'); pg.evaluate(JS); pg.evaluate('()=>{__KT.nullGL(true);return 1}'); P.append(pg)
    for t in tests:
        for pg in P: pg.evaluate("(k)=>{const K=__KT;K._each=K.tests[k][1]();K.measure(60,K._each,60);return 1}", t)
        kq = [[], []]
        for r in range(R):
            for i in ((0, 1) if r % 2 == 0 else (1, 0)):
                P[i].bring_to_front(); q = P[i].evaluate("(n)=>{window.gc&&gc();const K=__KT;K.hook();return K.measure(n,K._each,0)}", N); kq[i].append(q)
        tv = lambda i, f: st.median(q[f] for q in kq[i]); f1 = lambda x: f'{x:.1f}'
        print(t, ' | '.join(f"{ten} {f1(tv(0, f))} → {f1(tv(1, f))} (×{tv(1, f) / max(0.01, tv(0, f)):.2f})" for ten, f in (('khung', 'tb'), ('p95', 'p95'), ('chậm nhất', 'max'), ('bước', 'buoc_tb'), ('vẽ', 've_tb'))), flush=True)
        F = ('tb', 'p95', 'max', 'fps_tb', 'fps_1', 'buoc_tb', 'buoc_p95', 've_tb', 'lan_ve', 'tam_giac', 'quan', 'quai', 'dan', 'heap_MB', 'geo', 'tex'); RA['bai'][t] = {f: [st.median(q[f] for q in kq[i]) for i in (0, 1)] for f in F}
        # giao diện vẽ lại theo nhịp riêng, không nằm trong khung hình: đo riêng một lần cập nhật
        RA['bai'][t]['giao_dien_ms'] = [round(P[i].evaluate("()=>{const L=[];for(let k=0;k<30;k++){__td.step(3);const t=performance.now();__td.updateUI();__td.drawMini();L.push(performance.now()-t)}L.sort((a,b)=>a-b);return L[15]}"), 2) for i in (0, 1)]; print('      giao diện mỗi lần cập nhật (ms):', RA['bai'][t]['giao_dien_ms'], 'lần vẽ', RA['bai'][t]['lan_ve'], 'quân, quái', RA['bai'][t]['quan'], RA['bai'][t]['quai'], flush=True); RAK and pathlib.Path(RAK).write_text(json.dumps(RA, ensure_ascii=False, indent=1))
        for ten in ('stepMons', 'separate', 'stepDefs', 'stepFields'):
            print('    ', ten, ' → '.join(f1(st.median(q['theo_ham_moi_buoc'].get(ten, 0) for q in kq[i])) for i in (0, 1)), end='')
        print(flush=True)
    br.close()
