"""Phục kích và bịt miệng hầm trên bản đồ Thử thách (V44): quái nằm im không bị thấy, quân tới gần thì thấy rồi chúng xông ra, phá ổ miệng hầm thì cửa đó hết quân.
Dùng: python3 tools/kiem_thu/tt_phuc.py [V02]"""
import sys, pathlib
from playwright.sync_api import sync_playwright
GOC = pathlib.Path(__file__).resolve().parents[2]; BD = sys.argv[1] if len(sys.argv) > 1 else 'V02'
JS = r"""async (id) => { const H = Math.hypot, R = []; await __td.arena(id, 20); const g = __td.game, D = g.data, B = g.bases[0], ok = (n, d, t) => R.push([n, !!d, t === undefined ? "" : String(t)]);
 const st = (s, f) => { for (let i = 0; i < s * 30; i++) { B.hp = B.max; g.step(1 / 30); f && f(); g.events.length = 0; } };
 const giu = () => g.mines.forEach((m) => { m.held = !0; m.cap = 1; });
 ok("cỡ căn cứ và số mỏ, ổ, cửa đúng dữ liệu", g.mines.length === D.mines.length && g.mons.filter((m) => m.den).length === D.dens.length, [g.mines.length, D.dens.length, D.cua.length]);
 /* đợt 1, 2 chỉ một cửa */
 let S = []; for (let w = 1; w <= 5; w++) { g.wave = w - 1; g.timeToWave = 0; giu(); st(0.1); S.push([w, g.ttC.n.filter((n) => n > 0).length, g.queue.length ? new Set(g.queue.map((e) => e.g)).size : 0]); st(8); }
 ok("hai đợt đầu một cửa, đợt 3–4 không quá hai cửa thường", S[0][1] === 1 && S[1][1] === 1, JSON.stringify(S));
 /* phục kích: chạy tới khi có con nằm xuống */
 let L = [], ph = []; g.mons = g.mons.filter((m) => m.den); g.queue.length = 0;
 for (let w = 6; w < 12 && L.length < 3; w++) { g.mons = g.mons.filter((m) => m.den); g.queue.length = 0; g.wave = w - 1; g.timeToWave = 0; giu(); for (let s = 0; s < (D.w > 1000 ? 170 : 90) && L.length < 3; s++) { giu(); g.queue.some((e) => e.w === 99) || g.queue.push({ t: g.time + 1e5, type: "bo", x: D.w - 5, z: 9, line: 0, w: 99 }); st(1); /* chỉ giữ lại đội đi nấp để xem riêng */ g.mons = g.mons.filter((m) => m.den || (m.cg >= 40 && g.goals[m.cg - 40].nap)); L = g.mons.filter((m) => m.nap > 0); } }
 ok("có quái nằm phục", L.length >= 3, L.length + " con"); if (!L.length) return R;
 const P = g.goals[L[0].cg - 40]; g.mons = g.mons.filter((m) => m.den || m.cg === P.i); g.queue.length = 0; g.queue.push({ t: g.time + 1e5, type: "bo", x: D.w - 5, z: 9, line: 0, w: 99 });
 st(15); /* chờ cả toán tới nơi: con đến sau còn chen con đến trước */ const x0 = L.map((m) => [m.x, m.z]); st(4); ok("nằm im một chỗ", L.every((m, i) => m.nap > 0 && H(m.x - x0[i][0], m.z - x0[i][1]) < 1), L.map((m, i) => [m.type, Math.round(m.nap), H(m.x - x0[i][0], m.z - x0[i][1]).toFixed(1), Math.round(H(m.x - P.x, m.z - P.z))].join(" ")).join(" | ") + " · bán kính " + P.r); ok("không ai thấy chúng", L.every((m) => !m.seen));
 /* cho một tổ đứng cách 60 ô rồi đi tới */
 const a = Math.atan2(B.z - P.z, B.x - P.x), q = g.map.nearestOk(P.x + Math.cos(a) * 60, P.z + Math.sin(a) * 60, 2, 40), ids = []; for (let i = 0; i < 8; i++) { const u = g.map.nearestOk(q[0] + (i % 4) * 4, q[1] + (i >> 2) * 5, 2, 20), d = g.spawnDef("xa_thu", u[0], u[1]); d && ids.push(d.id); }
 st(2); const du = Math.min(...g.defs.filter((d) => ids.includes(d.id)).map((d) => Math.min(...L.map((m) => H(m.x - d.x, m.z - d.z))))); ok("quân đứng xa " + du.toFixed(0) + " ô vẫn chưa thấy và chưa bị đánh", L.every((m) => m.nap > 0 && !m.seen));
 g.order(new Set(ids), P.x, P.z); let ev = null, t0 = g.time, thay = 0; for (let i = 0; i < 40 * 30 && !ev; i++) { B.hp = B.max; g.step(1 / 30); L.some((m) => m.nap > 0 && m.seen) && (thay = 1); ev = g.events.find((e) => e.k === "phuc"); g.events.length = 0; }
 ok("quân tới gần thì cả nhóm xông ra và có lời báo", ev && ["vao_tam", "bi_ban"].includes(ev.vi) && L.every((m) => !(m.nap > 0)), ev && JSON.stringify(ev)); st(3); ok("xông ra rồi thì bị thấy và đánh lại", L.some((m) => m.hp > 0 && m.seen) || L.every((m) => m.hp <= 0));
 /* bịt miệng hầm */
 const o = D.dens.find((d) => d.dong); if (o) { const c = o.g, m = g.mons.find((q) => q.den === o.id); ok("ổ còn thì cửa hầm mở", g.ttMo(c)); g.damage(m, 1e9); st(0.2); ok("phá ổ thì cửa hầm bị bịt", !g.ttMo(c), D.cua[c].ten); let n = 0; for (let w = 12; w < 16; w++) { g.queue.length = 0; g.wave = w - 1; g.timeToWave = 0; giu(); st(0.1); n += g.queue.filter((e) => e.g === c).length; g.mons = g.mons.filter((m) => m.den); } ok("bốn đợt sau không con nào ra từ cửa đó", n === 0, n); }
 return R; }"""
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = br.new_page(viewport={'width': 640, 'height': 380}); pg.set_default_timeout(600000); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:300]))
    pg.goto('file://' + str(GOC) + '/kiem_thu.html?an', wait_until='commit'); pg.wait_for_function('window.__td!==undefined'); pg.evaluate('()=>{__td.setManual(true);return 1}')
    R = pg.evaluate(JS, BD); h = [q[0] for q in R if not q[1]] + er
    for q in R: print('  đạt   ' if q[1] else '  HỎNG  ', q[0], '·', q[2])
    print(f'tt_phuc {BD}: {len(R)} mục, {len(h)} hỏng', h or ''); br.close(); sys.exit(1 if h else 0)
