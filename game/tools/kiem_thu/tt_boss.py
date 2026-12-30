"""20 bản đồ Thử thách: từng Boss, quái đặc biệt và vài quái thường to đi một mình từ miệng từng cửa về căn cứ, không ai cản: có con nào không tới được không (tới là vào trong 175 ô).
Dùng: python3 tt_boss.py V01,V02,…"""
import sys, pathlib
from playwright.sync_api import sync_playwright
GOC = pathlib.Path(__file__).resolve().parents[2]
JS = r"""async (id) => { const H = Math.hypot, dt = 1 / 30, ra = []; let toi = 0, luot = 0, lau = 0; await __td.arena(id, 20);
 const g = __td.game, b = g.bases[0], T = Object.keys(__td.bang.Nt).filter((k) => /^b0[1-4]$|^s\d\d$/.test(k)).concat(["giap", "khuyen"]); for (let i = 0; i < 30; i++) g.step(dt); g.ttChot(9);
 for (let c = 0; c < g.data.cua.length; c++) for (const t of T) { const n = g.ttRia(c, /^[bs]\d/.test(t)); g.mons = g.mons.filter((m) => m.den); g.queue.length = 0; const m = g.spawnMon(t, n.x, n.z, 0, 1, 1); if (!m) continue; luot++;
   const d0 = g.data.cua[c].xa[0]; let ok = 0, q = [m.x, m.z, g.time], dung = 0; const t0 = g.time, het = g.time + 100 + d0 / 3;
   while (g.time < het && m.hp > 0) { g.timeToWave = 1e6; b.hp = b.max; g.defs.length = 0; g.works.length = 0; g.step(dt); g.events.length = 0; m.hp = m.max; for (const o of g.mons) if (o !== m && !o.den) o.hp = 0;
     if (H(m.x - b.x, m.z - b.z) < 175 && H(m.x - g.data.cua[c].x, m.z - g.data.cua[c].z) > 40 || H(m.x - b.x, m.z - b.z) < 90) { ok = 1; break; }
     if (H(m.x - q[0], m.z - q[1]) > 3 || m.under || m.leap) q = [m.x, m.z, g.time]; else dung = Math.max(dung, g.time - q[2]); }
   ok && toi++; lau = Math.max(lau, g.time - t0); (!ok || dung > 12) && ra.push([t, g.data.cua[c].ten, "→", Math.round(m.x), Math.round(m.z), ok ? "tới" : "KHÔNG TỚI", "đứng im lâu nhất " + dung.toFixed(0) + "s"].join(" ")); m.hp = 0; }
 return { id, luot, toi, lau: Math.round(lau), ra }; }"""
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 640, 'height': 380}); pg.set_default_timeout(1800000); pg.on('pageerror', lambda e: print('LỖI', str(e)[:300]))
    pg.goto('file://' + str(GOC) + '/kiem_thu.html?an', wait_until='commit'); pg.wait_for_function('window.__td!==undefined'); pg.evaluate('()=>{__td.setManual(true);return 1}')
    for i in sys.argv[1].split(','):
        r = pg.evaluate(JS, i); print(f"{i}: {r['luot']} lượt · tới nơi {r['toi']} · lâu nhất {r['lau']} giây trận", flush=True)
        for q in r['ra'][:8]: print('   ', q, flush=True)
    br.close()
