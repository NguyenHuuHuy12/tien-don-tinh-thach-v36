"""Đo rác bộ nhớ: mỗi khung hình game cấp phát bao nhiêu, và hàm nào cấp phát nhiều nhất. Công cụ kiểm thử nội bộ.
Rác nhiều thì trình duyệt phải dừng để dọn, gây khựng hình.
Cách chạy:  python3 -I tim_rac.py <kiem_thu.html?an> <T05,T16> [số khung] [số dòng]"""
import sys, json, pathlib, collections
from playwright.sync_api import sync_playwright
path, tests = sys.argv[1], sys.argv[2].split(','); N = int(sys.argv[3]) if len(sys.argv) > 3 else 120; TOP = int(sys.argv[4]) if len(sys.argv) > 4 else 30
JS = (pathlib.Path(__file__).parent / 'kich_ban.js').read_text(encoding='utf-8')
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'])
    pg = br.new_page(viewport={'width': 1366, 'height': 768}); pg.add_init_script('Date.now=()=>1766500000000;')
    pg.goto('file://' + path, wait_until='commit'); pg.wait_for_function('window.__td!==undefined', timeout=500000)
    pg.evaluate('async()=>{__td.setManual(true);await __td.titan.load();await __td.titan36.load();return 1}'); pg.evaluate(JS)
    c = pg.context.new_cdp_session(pg); c.send('HeapProfiler.enable')
    for t in tests:
        pg.evaluate("(k)=>{const K=__KT;K.nullGL(true);K._each=K.tests[k][1]();K.measure(20,K._each,60);window.gc&&gc();return 1}", t)
        # đếm cả đối tượng đã bị dọn, nếu không thì chỉ thấy phần còn sống
        c.send('HeapProfiler.startSampling', {'samplingInterval': 8192, 'includeObjectsCollectedByMajorGC': True, 'includeObjectsCollectedByMinorGC': True})
        r = pg.evaluate("(n)=>__KT.measure(n,__KT._each,0)", N)
        pr = c.send('HeapProfiler.stopSampling')['profile']; own = collections.Counter(); st = [(pr['head'], '')]
        while st:
            n, cha = st.pop(); f = n['callFrame']; k = (f['functionName'] or '(vô danh)') + ' :' + str(f['lineNumber'] + 1)
            own[k + '   ← ' + cha] += n['selfSize']; st += [(q, k) for q in n.get('children', [])]
        al = sum(own.values()); print(f"== {t}: {al/1048576/N:.2f} MB mỗi khung · khung {r['tb']} ms · bước {r['buoc_tb']} · vẽ {r['ve_tb']} · chậm {[(q['khung'], q['ms']) for q in r['khung_cham'][:5]]}", flush=True)
        for k, v in own.most_common(TOP): print(f'{v/1024/N:9.1f} KB/khung {v/al*100:5.1f}%  {k}')
    br.close()
