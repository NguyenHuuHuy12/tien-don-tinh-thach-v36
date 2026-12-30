"""Pháo kích và Siêu Pháo. Cách dùng: strike_test.py <html>
1) Đàn quái đứng yên trong vòng 66 quanh điểm bắn + boss b01 + Chúa cuối (final) + Chúa giữa chặng; bắn 1 lượt pháo kích; báo số con chết theo loại và máu mất của boss.
2) Một Siêu Pháo bắn đàn quái đứng yên 60 giây: số phát, khoảng cách giữa các phát, vòng nổ."""
import sys, json
from playwright.sync_api import sync_playwright
path = sys.argv[1]
JS_STRIKE = """() => { __td.start(10); const t = __td, g = t.game, v = t.view, m = g.map; g.needSight = false; v.skip = true; g.res = [1e8, 1e8, 1e8]; g.timeToWave = 1e9;
  const b = g.bases[1] || g.bases[0]; const cx = b.x + 400, cz = b.z; let s = 99991; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const mk = (ty, n, R) => { const out = []; for (let i = 0; i < n; i++) { for (let tr = 0; tr < 40; tr++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * R; const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; const r = g.spawnMon(ty, x, z, 1, 1, 1); if (r) { r.speed = 0; r.mult = 0; r.stunU = 1e9; out.push(r); break; } } } return out; };
  const grp = { bo: mk('bo', 60, 60), khuyen: mk('khuyen', 12, 60), cu: mk('cu', 5, 55), giap: mk('giap', 8, 60), phi: mk('phi', 4, 50) };
  const bosses = { b01: mk('b01', 1, 6), s04: mk('s04', 1, 10), s11: mk('s11', 1, 12) };
  const fin = g.spawnMon('chua', cx + 25, cz + 10, 1, 1, 1); fin.final = true; fin.speed = 0; fin.stunU = 1e9;
  const mid = g.spawnMon('chua', cx - 25, cz - 10, 1, 1, 1); mid.speed = 0; mid.stunU = 1e9;
  const all = [...Object.values(grp).flat(), ...Object.values(bosses).flat(), fin, mid];
  for (const r of all) { r.stunU = 1e9; r.speed = 0; }
  const hp0 = new Map(all.map(r => [r, r.hp])); const ok = g.strikeAt(cx, cz);
  const dead = k => grp[k].filter(r => r.hp <= 0).length;
  const frac = r => +(100 * (1 - Math.max(0, r.hp) / hp0.get(r))).toFixed(1);
  for (let k = 0; k < 80; k++) t.frame(1/10);
  return { strikeOk: ok, n: Object.fromEntries(Object.entries(grp).map(([k, a]) => [k, a.length])), dead: Object.fromEntries(Object.keys(grp).map(k => [k, dead(k)])), lostPct: { b01: frac(bosses.b01[0]), s04: frac(bosses.s04[0]), s11: frac(bosses.s11[0]), chuaCuoi: frac(fin), chuaGiua: frac(mid) }, charges: g.strike.charges }; }"""
JS_SIEU = """() => { __td.start(10); const t = __td, g = t.game, v = t.view, m = g.map; g.needSight = false; v.skip = true; g.res = [1e8, 1e8, 1e8]; g.timeToWave = 1e9;
  const b = g.bases[1] || g.bases[0]; let px = b.x + 60, pz = b.z; for (let R = 0; R < 120 && g.spot('sieu_phao', px, pz); R += 6) for (let a = 0; a < 6.28 && g.spot('sieu_phao', px, pz); a += 0.4) { px = b.x + 60 + Math.cos(a) * R; pz = b.z + Math.sin(a) * R; } const e = g.build('sieu_phao', px, pz);
  for (let k = 0; k < 150; k++) t.frame(1/10);
  const w = g.works.find(q => q.type === 'sieu_phao'); if (!w) return { err: 'không dựng được', e: String(e) }; w.prog = 1;
  let s = 4242; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const mons = []; for (let i = 0; i < 120; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 70; const r = g.spawnMon('khuyen', px + 130 + Math.cos(a) * d, pz + Math.sin(a) * d, 1, 1, 1); if (r) { r.speed = 0; r.stunU = 1e9; mons.push(r); } }
  const seen = new Set(), shots = []; const t0 = g.time;
  for (let k = 0; k < 600; k++) { t.frame(1/10); for (const sh of g.shells) if (sh.src && sh.src.type === 'sieu_phao' && !seen.has(sh)) { seen.add(sh); shots.push({ at: +(g.time - t0).toFixed(1), splash: sh.splash, dmg: sh.dmg }); } }
  return { shots: shots.length, ats: shots.map(q => q.at), splash: shots[0] && shots[0].splash, dmg: shots[0] && shots[0].dmg, deadKhuyen: mons.filter(r => r.hp <= 0).length, of: mons.length }; }"""
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 800, 'height': 450}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.add_init_script('Date.now=()=>123456;')
    pg.goto('file://' + path); pg.wait_for_function('window.__td!==undefined', timeout=500000)
    pg.evaluate('__td.setManual(true)')
    print('pháo kích:', json.dumps(pg.evaluate(JS_STRIKE), ensure_ascii=False), flush=True)
    print('siêu pháo:', json.dumps(pg.evaluate(JS_SIEU), ensure_ascii=False), flush=True)
    print('lỗi:', errs[:3]); br.close()
