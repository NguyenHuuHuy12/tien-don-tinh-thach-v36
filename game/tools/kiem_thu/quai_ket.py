"""Thả quái từ các ổ trên bản đồ Thử thách cho đi về căn cứ, đếm con nào kẹt trên đường (xem quai_ket.js).
Dùng: python3 -I quai_ket.py <kiem_thu.html> [hạt giống: 1,2] [số con] [giây trận] [in lưới: 0|1] [chỗ đặt căn cứ theo hoành độ: 0,1200,2400, hoặc đúng điểm: 2208:328]"""
import sys, json, pathlib, collections
from playwright.sync_api import sync_playwright
path = sys.argv[1]; HAT = [int(q) for q in (sys.argv[2] if len(sys.argv) > 2 else '1,2').split(',')]
SO = int(sys.argv[3]) if len(sys.argv) > 3 else 300; GIAY = int(sys.argv[4]) if len(sys.argv) > 4 else 200; IN = len(sys.argv) > 5 and sys.argv[5] == '1'; CHO = [[int(v) for v in q.split(':')] if ':' in q else int(q) for q in (sys.argv[6] if len(sys.argv) > 6 else '0').split(',')]
JS = (pathlib.Path(__file__).parent / 'quai_ket.js').read_text(encoding='utf-8')
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 640, 'height': 380}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('LỖI', e))
    pg.goto('file://' + path, wait_until='commit'); pg.wait_for_function('window.__td!==undefined', timeout=500000); pg.evaluate(JS)
    tong = collections.Counter()
    for h, cho in [(h, c) for c in CHO for h in HAT]:
        r = pg.evaluate('([h,s,g,c])=>__KETDO(h,s,g,8,undefined,null,c)', [h, SO, GIAY, cho]); K = r['ra']
        thua = [q for q in K if q['dong'] < 6]
        print(f"hạt {h}, căn cứ {r['can']}: thả {r['tha']} · tới nơi {r['toi']} · chết {r['chet']} · còn trên đường {r['conLai']} · lượt kẹt quá 8 giây {len(K)} (chỗ vắng {len(thua)}) · chưa thoát {sum(1 for q in K if q['ra'] is None)}", flush=True)
        tong['tha'] += r['tha']; tong['toi'] += r['toi']; tong['ket'] += len(K); tong['chuathoat'] += sum(1 for q in K if q['ra'] is None); tong['con'] += r['conLai']
        for i, q in enumerate(K[:40]):
            if IN: print('  ', json.dumps(q, ensure_ascii=False)); print('\n'.join('      ' + l for l in r['luoi'][i]))
        c = collections.Counter((q['loai'], q['cls'], q['ok'][q['cls']], q['bang'], q['bang0']) for q in K)
        for k, n in c.most_common(12): print('   ', n, '×', k[0], 'cỡ', k[1], '· vừa thân tại chỗ:', k[2], '· có đường (cỡ mình, cỡ nhỏ):', k[3], k[4])
    print('TỔNG', dict(tong)); br.close()
