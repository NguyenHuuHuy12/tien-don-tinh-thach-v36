"""Chơi ngẫu nhiên nhiều trận và soát bất biến (xem bat_bien.js).
Dùng: python3 -I bat_bien.py <kiem_thu.html> <số trận> <giây thật mỗi trận> [chỉ huy: infantry|artillery|none] [hạt giống đầu]
Kết quả: các điều sai (nếu có), số lệnh đã bấm, lỗi JavaScript của trang."""
import sys, os, json, pathlib, time
from playwright.sync_api import sync_playwright
path, N, S = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); CMD = sys.argv[4] if len(sys.argv) > 4 else 'infantry'; H0 = int(sys.argv[5]) if len(sys.argv) > 5 else 1
JS = (pathlib.Path(__file__).parent / 'bat_bien.js').read_text(encoding='utf-8')
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
    pg = br.new_page(viewport={'width': 640, 'height': 380}); er = []
    pg.on('pageerror', lambda e: er.append(('lỗi trang: ' + str(e) + ' | ' + (e.stack or ''))[:700])); pg.on('console', lambda m: m.type == 'error' and er.append('console: ' + m.text[:500]))
    pg.goto('file://' + path, wait_until='commit'); pg.wait_for_function('window.__td!==undefined', timeout=500000)
    pg.evaluate('async()=>{__td.setManual(true);await __td.titan.load();await __td.titan36.load();return 1}'); pg.evaluate(JS); tong = {}
    # BANDO=V05 (biến môi trường): đánh trên một trong 20 bản đồ Thử thách thay vì khu 1 của bản đồ dài cũ
    BD = os.environ.get('BANDO', '')
    if BD: pg.evaluate('async(b)=>{await __td.am.tai(b);const s=__td.start;__td.start=(n)=>s(n,b);return 1}', BD)
    for k in range(N):
        pg.evaluate("""([cmd,hat])=>{const s=document.querySelector('#wxLevel');if(s){const o=[...s.options].map(q=>q.value);s.value=o[hat%o.length]}
          __td.start(30);const g=__td.game;g.cmd=cmd==='none'?null:cmd;g.seed=hat;for(let i=0;i<30*14;i++)g.step(1/30);g.events.length=0;g.timeToWave=5;if(hat%2===0){g.tier=4;for(const [t,x,z] of [['nha_may',40,-40],['nghien_cuu',46,30],['vien_cong_nghe',60,-8]]){const b=g.bases[0];g.build(t,b.x+x,b.z+z)}}window.__b=__BB(hat);return 1}""", [CMD if N < 3 or k % 3 else ('artillery' if k % 2 else 'none'), H0 + k])
        t0 = time.time(); r = {}
        while time.time() - t0 < S:
            r = pg.evaluate('()=>__b.run(4000)')
            if r['state'] != 'play': break
        L = pg.evaluate('()=>({loi:__b.loi,dem:__b.dem,so:__b.so})')
        print(f"trận {k+1} (hạt {H0+k}): {r} · quân/quái/đạn cuối các mốc:", ' '.join(f"{q['t']}s:{q['quan']}/{q['quai']}/{q['dan']}" for q in L['so'][::max(1, len(L['so']) // 6)]))
        print('   lệnh:', ' '.join(f"{a}:{b['ok']}/{b['ok']+b['tuchoi']}" for a, b in L['dem'].items()))
        print('   đã soát:', ' '.join(f"{a} {b}" for a, b in pg.evaluate('()=>({"viên nổ":__bbDem.no,"viên rời nòng":__bbDem.nong,"lượt máy bay":__bbDem.bay})').items()))
        for a, b in L['loi'].items(): print('   SAI', a, '×', b['n'], '|', ' ; '.join(b['vd'])); tong[a] = tong.get(a, 0) + b['n']
        sys.stdout.flush()
    print('TỔNG các điều sai:', json.dumps(tong, ensure_ascii=False)); print('lỗi JavaScript:', len(er)); [print('  ', e) for e in list(dict.fromkeys(er))[:12]]; br.close()
