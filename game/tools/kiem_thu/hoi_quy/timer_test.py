"""Đo mốc giờ khởi phát các đợt trong trận thật: đợt 1 ở 300 s, các đợt sau cách nhau 90 s."""
import sys, json
from playwright.sync_api import sync_playwright
path = sys.argv[1]
JS = """() => { __td.start(10); const t = __td, g = t.game, v = t.view; g.needSight = false; v.skip = true; g.bases.forEach(b => { b.hp = 1e9; b.max = 1e9; });
  const L = [], warns = []; const lw = g.launchWave.bind(g); g.launchWave = () => { L.push([g.wave + 1, +g.time.toFixed(1)]); return lw(); };
  const pe = g.events.push.bind(g.events); g.events.push = (...a) => { for (const e of a) if (e.k === 'warn') warns.push([e.n, +g.time.toFixed(1)]); return pe(...a); };
  const first = {before: g.timeToWave}; let maxSpan = 0; 
  for (let k = 0; k < 6200 && L.length < 6; k++) { t.frame(1 / 10); if (g.queue.length) maxSpan = Math.max(maxSpan, g.queue[g.queue.length - 1].t - g.time); }
  return {launches: L, warns, firstTimeToWave: first.before, afterLaunchCountdown: +g.timeToWave.toFixed(1), maxQueueSpan: +maxSpan.toFixed(1), mons: g.mons.length}; }"""
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 800, 'height': 450}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:400]))
    pg.add_init_script('Date.now=()=>123456;')
    pg.goto('file://' + path); pg.wait_for_function('window.__td!==undefined', timeout=500000)
    pg.evaluate('__td.setManual(true)')
    print(json.dumps(pg.evaluate(JS), ensure_ascii=False)); print('lỗi:', errs[:5]); br.close()
