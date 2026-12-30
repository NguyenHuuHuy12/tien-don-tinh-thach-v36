"""Cho người chơi giả đánh trọn chế độ Thử thách (mô phỏng, không vẽ hình).
Cách chạy: python3 -I -u nguoi_choi_tt.py <kiem_thu.html?an> <số đợt> <mức khó 1|2> <hạt giống,…> <k 0|1> [chỉ huy none|infantry|artillery] [mã bản đồ,…] [tuong]
tuong (V45): người chơi giả xây thêm tường và Lô Cốt, để so với cùng trận không xây"""
import sys, time, json, pathlib
from playwright.sync_api import sync_playwright
ban, dot, kho, hat, k = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), [int(x) for x in sys.argv[4].split(',')], int(sys.argv[5]) if len(sys.argv) > 5 else 0
cmd = sys.argv[6] if len(sys.argv) > 6 else 'infantry'
map_ = sys.argv[7].split(',') if len(sys.argv) > 7 else ['']  # mã bản đồ V44 (V01…L10), bỏ trống là khu 1 bản đồ cũ
JS = (pathlib.Path(__file__).parent / 'bot_thu_thach.js').read_text(encoding='utf-8')
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 640, 'height': 360}); pg.set_default_timeout(900000); er = []
    pg.on('pageerror', lambda e: er.append(str(e)[:300] + ' | ' + (e.stack or '')[:600]))
    pg.goto('file://' + ban, wait_until='commit'); pg.wait_for_function('window.__td!==undefined && __td.view && __td.view.rig', timeout=600000)
    pg.evaluate('()=>{__td.setManual(true);return 1}'); pg.add_script_tag(content=JS); tuong = len(sys.argv) > 8 and sys.argv[8] == 'tuong'; pg.evaluate('(b)=>{window.__TUONG=b;return 1}', tuong)
    for h, bd in [(h, m) for m in map_ for h in hat]:
        t0 = time.time()
        if bd: pg.evaluate('(b)=>__td.am.tai(b)', bd)
        pg.evaluate("""([dot,kho,h,k,cmd,bd])=>{const K=__td.game.constructor;__td.start(dot,bd||undefined);const g0=__td.game;const g=__td.taoTran?__td.taoTran(dot,h,kho,cmd):g0;window.__g=g;g.mnOn=!0;g.cmd=cmd==='none'?null:cmd;g.diff=kho;g.seed=h;window.__B=__BTT(g,k);return 1}""", [dot, kho, h, k, cmd, bd])
        last = None; het = 330 + 90 * dot + 900
        while True:
            r = pg.evaluate("(s)=>__B.run(s)", 15); last = r
            if r['st'] != 'play' or r['t'] > het or time.time() - t0 > 1500: break
        S = pg.evaluate("()=>({row:__B.S.row,mua:__B.S.buy,chiem:__B.S.mined,matmo:__B.S.lostMine,doi:__B.S.moved,titan:__B.S.titan||0,chet:__B.S.chet,tu:__B.S.tu||null})")
        for q in S['row']: print('   đợt %2d · %4ds · quái %4d · quân %3d · thợ %2d · mỏ %d · thu %s · tiền %s · căn cứ %s · nhắm %s' % (q['w'], q['t'], q['q'], q['quan'], q['tho'], q['mo'], q['thu'], q['tien'], q['cc'], q['aim']))
        print(f"== {bd or 'cũ'} hạt {h} · {dot} đợt · khó {kho} · k{k} · {last['st']} ở đợt {last['wave']} · {last['t']}s trận · {time.time()-t0:.0f}s thật · quái còn {last['quai']} · quân {last['quan']} · thợ {last['tho']} · thợ chết {S['chet']} · mỏ {last['mo']} (mất {S['matmo']}) · căn cứ {last['cc']} · diệt {last['kill']} · mất {last['lost']} · dời {S['doi']} · titan {S['titan']}" + (f" · tường {S['tu']}" if S['tu'] else ''), flush=True)
    print('lỗi trang', len(er), er[:4]); br.close()
