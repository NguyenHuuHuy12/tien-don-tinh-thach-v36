"""Hạ Boss -> quái tan biến + nghỉ 120 giây. Cách dùng: clear_test.py <html>
1) b01 chết khi đang có quái lẻ, đặc biệt, ổ quái, hàng chờ: đếm quái còn lại, hàng chờ, giờ đợt kế, sự kiện.
2) Quái thường chết: không xóa. 3) Đợt cuối (wave = total): hạ b04 không xóa, không đổi giờ.
4) Sau khi xóa: đợt kế bắt đầu đúng sau 120 s, cảnh báo ở 60 s trước. 5) Boss mất do pháo kích."""
import sys, json
from playwright.sync_api import sync_playwright
path = sys.argv[1]
SETUP = """(opts) => { __td.start(10); const t = __td, g = t.game, v = t.view, m = g.map; g.needSight = false; v.skip = true; g.res = [1e8, 1e8, 1e8]; g.bases.forEach(b => { b.hp = 1e9; b.max = 1e9; });
  g.wave = opts.wave; g.timeToWave = 33; g.warned = true; const b = g.bases[1] || g.bases[0]; const cx = b.x + 400, cz = b.z; const out = {};
  const mk = (ty, n, R) => { const a = []; for (let i = 0; i < n; i++) { const r = g.spawnMon(ty, cx + (Math.random() - .5) * R, cz + (Math.random() - .5) * R, 1, 1, 1); if (r) { r.speed = 0; r.stunU = 1e9; a.push(r); } } return a; };
  window.__W = { khuyen: mk('khuyen', 150, 200), s04: mk('s04', 1, 20), phi: mk('phi', 12, 150), boss: mk(opts.boss, 1, 10)[0] };
  window.__W.chua = opts.final ? (() => { const c = mk('chua', 1, 40)[0]; c.final = true; return c; })() : null;
  g.queue.push({ t: g.time + 5, type: 'khuyen', tb: 1, x: cx + 50, z: cz }, { t: g.time + 9, type: 'bo', tb: 1, x: cx + 60, z: cz });
  out.before = { mons: g.mons.length, nonDen: g.mons.filter(r => !r.den && !Nt_static(r)).length, dens: g.mons.filter(r => r.den).length, queue: g.queue.length, timeToWave: +g.timeToWave.toFixed(1), kills: g.kills };
  return out; function Nt_static(r) { return false; } }"""
KILL = """() => { const t = __td, g = t.game; const W = window.__W; const ev = []; const pe = g.events.push.bind(g.events); g.events.push = (...a) => { for (const e of a) if (e.k === 'bossdown' || e.k === 'vanish') ev.push(e.k + (e.k === 'bossdown' ? ':' + e.rest + ':' + e.next : '')); return pe(...a); };
  const hpBoss = W.boss.hp; W.boss.hp = 0; const kills0 = g.kills; const res0 = g.res.slice(); for (let k = 0; k < 3; k++) t.frame(1 / 10);
  const left = g.mons.filter(r => !r.den); const vanishN = ev.filter(e => e === 'vanish').length;
  return { monsLeftNonDen: left.length, dens: g.mons.filter(r => r.den).length, queue: g.queue.length, timeToWave: +g.timeToWave.toFixed(1), warned: g.warned, killsDelta: g.kills - kills0, bossdown: ev.filter(e => e.startsWith('bossdown')), vanishEvents: vanishN, state: g.state, wave: g.wave, total: g.total,
    khuyenHp: W.khuyen.filter(r => r.hp > 0).length, finalAlive: W.chua ? W.chua.hp > 0 && g.mons.includes(W.chua) : null }; }"""
KILL_NORMAL = """() => { const t = __td, g = t.game; const W = window.__W; W.khuyen[0].hp = 0; W.s04[0].hp = 0; for (let k = 0; k < 3; k++) t.frame(1 / 10);
  return { monsLeftNonDen: g.mons.filter(r => !r.den).length, timeToWave: +g.timeToWave.toFixed(1), queue: g.queue.length }; }"""
TIMELINE = """() => { const t = __td, g = t.game; const L = [], W = []; const lw = g.launchWave.bind(g); g.launchWave = () => { L.push([g.wave + 1, +g.time.toFixed(1)]); return lw(); };
  const pe = g.events.push.bind(g.events); g.events.push = (...a) => { for (const e of a) if (e.k === 'warn') W.push([e.n, +g.time.toFixed(1)]); return pe(...a); };
  const t0 = g.time; const rest = g.timeToWave; for (let k = 0; k < 1500 && !L.length; k++) t.frame(1 / 10);
  return { restAtStart: +rest.toFixed(1), launchAfter: L.map(q => [q[0], +(q[1] - t0).toFixed(1)]), warnAfter: W.map(q => [q[0], +(q[1] - t0).toFixed(1)]) }; }"""
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 800, 'height': 450}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.add_init_script('Date.now=()=>123456;')
    pg.goto('file://' + path); pg.wait_for_function('window.__td!==undefined', timeout=500000)
    pg.evaluate('__td.setManual(true)')
    print('1) hạ b01 (đợt 5):', flush=True)
    print('  trước:', json.dumps(pg.evaluate(SETUP, {'wave': 5, 'boss': 'b01', 'final': False}), ensure_ascii=False), flush=True)
    print('  sau:', json.dumps(pg.evaluate(KILL), ensure_ascii=False), flush=True)
    print('  đồng hồ:', json.dumps(pg.evaluate(TIMELINE), ensure_ascii=False), flush=True)
    print('2) quái thường chết:', flush=True)
    print('  trước:', json.dumps(pg.evaluate(SETUP, {'wave': 5, 'boss': 'b01', 'final': False}), ensure_ascii=False), flush=True)
    print('  sau:', json.dumps(pg.evaluate(KILL_NORMAL), ensure_ascii=False), flush=True)
    print('3) đợt cuối, hạ b04, Chúa cuối còn:', flush=True)
    print('  trước:', json.dumps(pg.evaluate(SETUP, {'wave': 20, 'boss': 'b04', 'final': True}), ensure_ascii=False), flush=True)
    print('  sau:', json.dumps(pg.evaluate(KILL), ensure_ascii=False), flush=True)
    print('lỗi:', errs[:4]); br.close()
