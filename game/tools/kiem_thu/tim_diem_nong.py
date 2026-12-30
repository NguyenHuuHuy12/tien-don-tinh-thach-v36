"""Tìm hàm tốn CPU nhất trong một bài thử (dùng bộ lấy mẫu của Chrome). Công cụ kiểm thử nội bộ.
Cách chạy:  python3 -I tim_diem_nong.py <kiem_thu.html?an> <T03> [số khung] [số dòng] [tên hàm,tên hàm: in thêm ai gọi]"""
import sys, json, pathlib, collections
from playwright.sync_api import sync_playwright
path, test = sys.argv[1], sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 120; TOP = int(sys.argv[4]) if len(sys.argv) > 4 else 45; WHO = sys.argv[5].split(',') if len(sys.argv) > 5 else []
JS = (pathlib.Path(__file__).parent / 'kich_ban.js').read_text(encoding='utf-8')
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'])
    pg = br.new_page(viewport={'width': 1366, 'height': 768}); pg.add_init_script('Date.now=()=>1766500000000;')
    pg.goto('file://' + path, wait_until='commit'); pg.wait_for_function('window.__td!==undefined', timeout=500000)
    pg.evaluate('async()=>{__td.setManual(true);await __td.titan.load();await __td.titan36.load();return 1}'); pg.evaluate(JS)
    pg.evaluate("(k)=>{const K=__KT;K.nullGL(true);K._each=K.tests[k][1]();K.measure(20,K._each,60);return 1}", test)
    c = pg.context.new_cdp_session(pg); c.send('Profiler.enable'); c.send('Profiler.setSamplingInterval', {'interval': 250}); c.send('Profiler.start')
    r = pg.evaluate("(n)=>__KT.measure(n,__KT._each,0)", N)
    pr = c.send('Profiler.stop')['profile']; br.close()
nodes = {n['id']: n for n in pr['nodes']}; par = {}
for n in pr['nodes']:
    for ch in n.get('children', []): par[ch] = n['id']
dt = pr['timeDeltas']; self_t = collections.Counter(); tot = collections.Counter(); lines = {}
nm = lambda n: (n['callFrame']['functionName'] or '(vô danh)') + ' :' + str(n['callFrame']['lineNumber'] + 1)
for sid, d in zip(pr['samples'], dt):
    self_t[nm(nodes[sid])] += d; seen = set(); q = sid
    while q:
        k = nm(nodes[q]); k in seen or tot.update({k: d}); seen.add(k); q = par.get(q)
al = sum(dt)
print('khung', r['tb'], 'bước', r['buoc_tb'], 'vẽ', r['ve_tb'], 'chậm', r['khung_cham'][:3]); print(f'tổng {al/1000:.0f} ms trên {N} khung')
print('--- tự thân'); [print(f'{v/1000/N:8.3f} ms/khung {v/al*100:5.1f}%  {k}') for k, v in self_t.most_common(TOP)]
print('--- gồm cả hàm con'); [print(f'{v/1000/N:8.3f} ms/khung {v/al*100:5.1f}%  {k}') for k, v in tot.most_common(TOP)]

for w in WHO:
    c1 = collections.Counter()
    for sid, d in zip(pr['samples'], dt):
        q = sid; ch = []
        while q: ch.append(nm(nodes[q])); q = par.get(q)
        for i, a in enumerate(ch):
            if a.split(' :')[0].split('.')[-1] == w: c1[' < '.join(x.split('.')[-1] for x in ch[i:i + 4])] += d; break
    print('--- ai gọi', w); [print(f'{v/1000/N:8.3f} ms/khung  {k}') for k, v in c1.most_common(7)]
