"""20 bản đồ Thử thách: quái từ mọi cửa có tới được căn cứ và mỏ không, có con nào kẹt không, phục kích có nằm và xông ra đúng luật không.
Mô phỏng, không vẽ hình. Căn cứ được bơm máu để trận không dừng. Cách chạy: python3 tools/kiem_thu/tt_duong.py V01,V02,… [số đợt 10] [hạt giống 7]"""
import sys, time, json, pathlib
from playwright.sync_api import sync_playwright
GOC = pathlib.Path(__file__).resolve().parents[2]
ds = sys.argv[1].split(','); dot = int(sys.argv[2]) if len(sys.argv) > 2 else 10; hat = int(sys.argv[3]) if len(sys.argv) > 3 else 7
JS = r"""async ([id, dot, seed]) => {
  await __td.arena(id, 20);
  const g = __td.game, D = g.data, B = g.bases[0], R = { id, cua: D.cua.map((c) => ({ ten: c.ten, ra: 0, toi: 0, tg: [] })), ket: [], phuc: [], nap: 0, moDanh: 0, dots: [], loi: [], ms: 0 };
  g.seed = seed; window.__g = g;
  const st = new Map(), H = Math.hypot; let nb = 0, bo = 0; const t0 = performance.now();
  /* giữ vài mỏ cho có mục tiêu, không cho quân */
  g.mines.slice(0, 4).forEach((m) => { m.held = !0; m.cap = 1; });
  for (let w = 1; w <= dot; w++) {
    g.timeToWave = 0; g.wave = w - 1; g.mines.slice(0, 4).forEach((m) => { m.held = !0; m.cap = 1; }); const tw = g.time;
    for (let i = 0; i < 30 * 75; i++) {
      B.hp = B.max; g.step(1 / 30);
      for (const e of g.events) { e.k === "wave" && R.dots.push([e.n, e.count, (e.cua || []).join("/"), (e.aim || []).join(), e.boss ? 1 : 0]); e.k === "phuc" && R.phuc.push([w, e.n, e.mo, e.vi]); e.k === "minelost" && R.moDanh++; }
      g.events.length = 0;
      if (g.timeToWave < 5 && w < dot) g.timeToWave = 5;
      if (i % 15 === 0) {
        for (const m of g.mons) {
          if (m.den || m.hp <= 0) continue;
          let s = st.get(m.id);
          if (!s) { const c = D.cua.map((c) => H(c.x - m.x, c.z - m.z)); const o = D.dens.reduce((a, q) => { const d = H(q.x - m.x, q.z - m.z); return d < a[0] ? [d, q.g] : a; }, [40, -1]); let k = o[1] >= 0 ? o[1] : c.indexOf(Math.min(...c)); s = { k, t: g.time, x: m.x, z: m.z, tm: g.time, ok: 0 }; st.set(m.id, s); R.cua[k].ra++; }
          m.nap > 0 && !s.n && ((s.n = 1), R.nap++);
          if (H(m.x - s.x, m.z - s.z) > 5 || m.attacking || m.nap > 0 || m.under || m.stunU > g.time) (s.x = m.x), (s.z = m.z), (s.tm = g.time);
          if (!s.ok && (H(m.x - B.x, m.z - B.z) < 95 || g.mines.some((q) => q.held && H(m.x - q.x, m.z - q.z) < 26))) (s.ok = 1), R.cua[s.k].toi++, R.cua[s.k].tg.push(g.time - s.t);
          if (g.time - s.tm > 18 && !s.bao && H(m.x - B.x, m.z - B.z) > 110 && !g.mines.some((q) => H(m.x - q.x, m.z - q.z) < 36)) (s.bao = 1), R.ket.push([w, m.type, Math.round(m.x), Math.round(m.z), R.cua[s.k].ten, m.cg === undefined ? "" : m.cg]);
        }
      }
    }
    /* dọn những con đã tới để đợt sau không dồn cục */
    for (const m of g.mons) { const s = st.get(m.id); if (!m.den && s && (s.ok || w === dot)) m.hp = 0, m.dead = !0; }
    g.mons = g.mons.filter((m) => m.hp > 0);
  }
  R.ms = Math.round(performance.now() - t0); R.con = g.mons.filter((m) => !m.den).length; R.t = Math.round(g.time);
  for (const c of R.cua) { c.tg.sort((a, b) => a - b); c.tg = c.tg.length ? [Math.round(c.tg[0]), Math.round(c.tg[c.tg.length >> 1]), Math.round(c.tg[c.tg.length - 1])] : []; }
  return R;
}"""
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 640, 'height': 360}); pg.set_default_timeout(900000); er = []
    pg.on('pageerror', lambda e: er.append(str(e)[:300] + ' | ' + (e.stack or '')[:600]))
    pg.goto('file://' + str(GOC) + '/kiem_thu.html?an', wait_until='commit'); pg.wait_for_function('window.__td!==undefined', timeout=600000)
    pg.evaluate('()=>{__td.setManual(true);return 1}')
    for i in ds:
        try: r = pg.evaluate(JS, [i, dot, hat])
        except Exception as e: print(i, 'LỖI', str(e)[:900], flush=True); continue
        print(f"{i}: {r['ms']/1000:.0f}s máy cho {r['t']}s trận · " + ' | '.join(f"{c['ten']} ra {c['ra']} tới {c['toi']} {c['tg']}" for c in r['cua']) + f" · nằm {r['nap']} xông {len(r['phuc'])} {[q[1:] for q in r['phuc']][:6]} · còn {r['con']} · mỏ bị chiếm {r['moDanh']}", flush=True)
        print('   đợt', ' '.join(f"{d[0]}:{d[1]}[{d[2]}]{'→'+d[3] if d[3] else ''}{'B' if d[4] else ''}" for d in r['dots']), flush=True)
        if r['ket']: print('   KẸT', len(r['ket']), r['ket'][:12], flush=True)
    print('lỗi trang', len(er), er[:3]); br.close()
