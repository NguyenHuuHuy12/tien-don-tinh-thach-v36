"""Một quái đặc biệt đánh vào phòng thủ chuẩn của một căn cứ: thời gian hạ gục, số quân mất, máu quân mất. Cách dùng: special_test.py <html> [loại,...] [số con]"""
import sys, json
from playwright.sync_api import sync_playwright
path = sys.argv[1]; types = (sys.argv[2] if len(sys.argv) > 2 else 's04,s05,s06,s07,s08,s09,s10,s11').split(','); N = int(sys.argv[3]) if len(sys.argv) > 3 else 1; OV = sys.argv[4] if len(sys.argv) > 4 else '{}'
JS = """([ty, N, OV]) => { __td.start(10); window.__off = OV._off; delete OV._off; for (const [k, o] of Object.entries(OV)) Object.assign(__td.game.mon[k], o); const t = __td, g = t.game, v = t.view, m = g.map; g.needSight = false; v.skip = true; g.res = [1e8, 1e8, 1e8]; g.timeToWave = 1e9;
  let s = 7919 * 3 + 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const K = 2; const types = [['xa_thu', 12*K], ['ban_tia', 5*K], ['ong_phong', 5*K], ['cong_binh', 3*K], ['xe_tang', 6*K], ['phao_thu', 3*K], ['phao', 3*K], ['ten_lua', 3*K], ['phun_lua', 2*K], ['phong_khong', 3*K]];
  const b = g.bases[1] || g.bases[0]; for (const [typ, n] of types) for (let i = 0; i < n; i++) for (let tr = 0; tr < 30; tr++) { const x = b.x + (g.baseR || 12) + 18 + rnd() * 130, z = b.z - 100 + rnd() * 200; if (m.ok(x, z, 4) && !g.dropWhy(typ, x, z)) { g.drop(typ, x, z); break; } }
  for (let i = 0; i < 9; i++) for (let tr = 0; tr < 30; tr++) { const x = b.x + 60 + rnd() * 60, z = b.z - 60 + rnd() * 120; const r = g.build(i % 7 === 6 ? 'sieu_phao' : i % 4 === 3 ? 'sua_chua' : 'tru', x, z); if (!r) break; }
  for (const bb of g.bases) { bb.max *= 25; bb.hp = bb.max; }
  for (let k = 0; k < 300; k++) t.frame(1/10);
  const defs0 = g.defs.length, hp0 = g.defs.reduce((a, d) => a + d.hp, 0), lost0 = g.lost, kills0 = g.kills;
  const sp = []; for (let i = 0; i < N; i++) { const r = g.spawnMon(ty, b.x + (window.__off ?? 280) + i * 6, b.z + (i - N / 2) * 8, 1, 1, 1); if (r) sp.push(r); }
  if (!sp.length) return {ty, err: 'không sinh được'};
  const maxHp = sp.reduce((a, r) => a + r.max, 0), t0 = g.time; let contact = null, tKill = null; const T = 240;
  for (let k = 0; k < T * 10; k++) { t.frame(1/10); const alive = sp.filter(r => r.hp > 0); if (contact === null && (g.lost > lost0 || alive.some(r => r.hp < r.max))) contact = g.time - t0; if (!alive.length) { tKill = g.time - t0; break; } if (g.state !== 'play') break; }
  const alive = sp.filter(r => r.hp > 0); const hpNow = g.defs.reduce((a, d) => a + d.hp, 0);
  return {ty, N, hpMax: sp[0].max, dk: sp[0].dk, dead: tKill !== null, tKill: tKill && +tKill.toFixed(1), tContact: contact && +contact.toFixed(1), fightSec: tKill && contact !== null ? +(tKill - contact).toFixed(1) : null, defsLost: g.lost - lost0, defs0, defsEnd: g.defs.length, hpLostPct: +(100 * (1 - hpNow / hp0)).toFixed(1), baseLostPct: +(100 * (1 - g.bases.reduce((a, b) => a + b.hp, 0) / g.bases.reduce((a, b) => a + b.max, 0))).toFixed(2), specialLeftHpPct: alive.length ? +(100 * alive.reduce((a, r) => a + r.hp, 0) / maxHp).toFixed(1) : 0, state: g.state}; }"""
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 800, 'height': 450}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.add_init_script('Date.now=()=>123456;')
    pg.goto('file://' + path); pg.wait_for_function('window.__td!==undefined', timeout=500000)
    pg.evaluate('__td.setManual(true)')
    for ty in types:
        print(json.dumps(pg.evaluate(JS, [ty, N, json.loads(OV)]), ensure_ascii=False), flush=True)
    print('lỗi:', errs[:3]); br.close()
