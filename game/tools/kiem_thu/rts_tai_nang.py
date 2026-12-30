"""Tải của giao diện khi trận đông: mở bản đồ lớn và chuyển quân đoàn liên tục. So bản gốc với bản này trong cùng một trình duyệt, đo xen kẽ.
Cách chạy: python3 -I rts_tai_nang.py <kiem_thu.html của bản gốc> [T04,T05] [số lượt] [số khung] [tệp .json]
Mỗi khung gồm mô phỏng, chuẩn bị vẽ (lệnh card thay bằng lệnh rỗng) và thanh giao diện cứ 9 khung một lần, đúng nhịp 0,15 giây của game ở 60 khung mỗi giây."""
import sys, json, pathlib, statistics as st
from playwright.sync_api import sync_playwright
HIEN = pathlib.Path(__file__).resolve().parent; A = sys.argv[1]; B = str(HIEN.parents[1] / 'kiem_thu.html')
BAI = (sys.argv[2] if len(sys.argv) > 2 else 'T04,T05').split(','); R = int(sys.argv[3]) if len(sys.argv) > 3 else 3; N = int(sys.argv[4]) if len(sys.argv) > 4 else 90; RAK = sys.argv[5] if len(sys.argv) > 5 else ''
JS = (HIEN / 'kich_ban.js').read_text(encoding='utf-8')
DO = r"""([n,phim])=>{const T=__td,g=T.game,K=__KT,L=[],U=[];for(let f=0;f<n;f++){K._each(f,g);const t=performance.now();
  if(phim&&f%3===0){const k=String(1+(f/3)%9);window.dispatchEvent(new KeyboardEvent('keydown',{key:k,code:'Digit'+k,bubbles:true}));window.dispatchEvent(new KeyboardEvent('keyup',{key:k,code:'Digit'+k,bubbles:true}))}
  T.frame(1/60);if(f%9===0){const u=performance.now();T.updateUI();T.drawMini();U.push(performance.now()-u)}L.push(performance.now()-t)}
  const s=[...L].sort((a,b)=>a-b),tb=L.reduce((a,b)=>a+b,0)/n;return {tb,p95:s[Math.floor(n*.95)],max:s[n-1],ui:U.reduce((a,b)=>a+b,0)/U.length,quan:g.defs.length,quai:g.mons.filter(m=>!m.den).length,chon:T.sel.size}}"""
CASE = (('trận thường', 0, 0), ('mở bản đồ lớn', 1, 0), ('chuyển quân đoàn liên tục', 0, 1), ('bản đồ lớn và chuyển quân đoàn', 1, 1)); RA = {}
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc']); P = []; loi = []
    for u in (A, B):
        pg = br.new_page(viewport={'width': 1366, 'height': 768}); pg.on('pageerror', lambda e: loi.append(str(e)[:200])); pg.add_init_script("Date.now=()=>1766500000000")
        pg.goto('file://' + u + '?an', wait_until='commit'); pg.wait_for_function('window.__td!==undefined', timeout=500000)
        pg.evaluate('async()=>{__td.setManual(true);await __td.titan.load();await __td.titan36.load();return 1}'); pg.evaluate(JS); pg.evaluate('()=>{__KT.nullGL(true);return 1}'); P.append(pg)
    for t in BAI:
        for i, pg in enumerate(P):
            pg.evaluate("(k)=>{const K=__KT;K._each=K.tests[k][1]();K.measure(60,K._each,60);document.querySelector('#rtHello [data-h=ok]')?.click();return 1}", t)
            if i: print(t, 'bố cục RTS đang chạy:', pg.evaluate("()=>{const T=__td,L=T.game.defs.filter(d=>d.type!=='tho_mo');for(let k=0;k<9;k++)T.game.grpSet(k+1,new Set(L.filter((d,j)=>j%9===k).map(d=>d.id)));T.frame(1/60);T.updateUI();return document.body.classList.contains('rts')}"), flush=True)
        # mỗi lượt đi đủ bốn tình huống, đổi thứ tự theo lượt: trận càng lâu càng nặng, tình huống nào cũng chịu như nhau
        kq = {c[0]: [[], []] for c in CASE}
        for r in range(R):
            for i in ((0, 1) if r % 2 == 0 else (1, 0)):
                for ten, bd, ph in CASE[r % 4:] + CASE[:r % 4]:
                    if ph and not i: continue
                    pg = P[i]; pg.bring_to_front(); pg.evaluate("(v)=>{const b=document.querySelector('#bigmap');(b.offsetHeight>0)!==!!v&&__td.toggleBig();return 1}", bd); kq[ten][i].append(pg.evaluate(DO, [N, ph]))
        for ten, q2 in kq.items():
            m = lambda i, f: round(st.median(q[f] for q in q2[i]), 2) if q2[i] else None; RA.setdefault(t, {})[ten] = {f: [m(0, f), m(1, f)] for f in ('tb', 'p95', 'max', 'ui', 'quan', 'quai', 'chon')}
            print(t, ten, json.dumps(RA[t][ten], ensure_ascii=False), flush=True)
    br.close()
print('lỗi trang', loi[:3] or 'không')
RAK and pathlib.Path(RAK).write_text(json.dumps(RA, ensure_ascii=False, indent=1), encoding='utf-8')
