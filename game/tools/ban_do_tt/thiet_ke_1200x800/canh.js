// Chụp cảnh phối cảnh trong game (bản sao riêng). node canh.js <game sao> <danh sách bản đồ trong dải> <tệp cảnh.json> [tên cảnh,…]
const { chromium } = require('playwright'), fs = require('fs');
const [goc, L_, f, chon] = process.argv.slice(2), L = L_.split(',').map(Number), M = JSON.parse(fs.readFileSync('moc.json')), S = JSON.parse(fs.readFileSync(f)).filter((c) => L.includes(c.b) && (!chon || chon.split(',').includes(c.t)));
const DUNG = async ([c, o, M]) => {
  const ox = o * 1200, D = __td.game.data, m = M[c.b]; D.mines.length = 0; for (const q of m.mo) D.mines.push({ id: q.id, x: ox + q.x, z: q.z, res: 0 }); D.dens.length = 0; for (const q of m.o) D.dens.push({ id: q.id, x: ox + q.x, z: q.z, tier: 1, zone: o }); D.marks.length = 0;
  const T = await __td.world(2), g = __td.game, v = __td.view; g.bases.forEach((q, i) => { q.x = i ? ox + 40 : ox + m.nha.x; q.z = i ? 30 : m.nha.z; }); v.reset(g); g.needSight = false; v.fog.level = 0; g.timeToWave = 1e9;
  const OK = [0, 3, 4, 7, 8, 9, 10], hop = (x, z) => [[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]].every(([a, b]) => OK.includes(g.map.codeAt(Math.floor(x + a), Math.floor(z + b)))), cho = (x, z) => { for (let q = 0; q < 24; q += 1.5) for (let k = 0; k < (q ? 12 : 1); k++) { const a = (k / 12) * 6.2832, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; if (hop(X, Z)) return [X, Z]; } return null; }; g.map.nearestOk = (x, z) => cho(x, z); g.pods.length = 0; let r = 7; const rn = () => ((r = (r * 16807) % 2147483647) / 2147483647); let nq = 0, nm = 0;
  for (const [t, x, z, n = 1, w = 9, h] of c.q || []) for (let i = 0; i < n; i++) { const k = Math.ceil(Math.sqrt(n)), p = cho(ox + x + ((i % k) - (k - 1) / 2) * w + rn() * 2, z + (Math.floor(i / k) - (k - 1) / 2) * w + rn() * 2); if (!p) continue; const d = g.spawnDef(t, p[0], p[1]); if (d) { d.born = -9; d.yaw = h === undefined ? 1.57 : h; d.x = p[0]; d.z = p[1]; nq++; } }
  for (const [t, x, z, n = 1, w = 8, h] of c.m || []) for (let i = 0; i < n; i++) { const k = Math.ceil(Math.sqrt(n)), p = cho(ox + x + ((i % k) - (k - 1) / 2) * w + rn() * 3, z + (Math.floor(i / k) - (k - 1) / 2) * w + rn() * 3); if (!p) continue; const d = g.spawnMon(t, p[0], p[1], 0, 1, 1); if (d) { d.yaw = h === undefined ? -1.57 : h; d.x = p[0]; d.z = p[1]; nm++; } }
  for (const [t, x, z] of c.n || []) { try { const w = g.place ? null : null; } catch {} }
  v.cx = ox + c.x; v.cz = c.z; v.zoom = c.zoom || 4; v.lodMode = 'auto';
  document.querySelectorAll('body *').forEach((e) => { if (e.tagName !== 'CANVAS' && !e.querySelector('canvas')) e.style.visibility = 'hidden'; });
  for (let i = 0; i < (c.buoc || 6); i++) g.step(1 / 30);
  for (let i = 0; i < 3; i++) __td.frame(1 / 60);
  return [nq, nm, v.w, v.h];
};
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await br.newPage({ viewport: { width: 1280, height: 720 } }), er = [], t = Date.now(), s = () => Math.round((Date.now() - t) / 1000); pg.setDefaultTimeout(280000);
  pg.on('pageerror', (e) => er.push(String(e).slice(0, 300)));
  await pg.goto('file://' + goc + '/kiem_thu.html?an', { waitUntil: 'commit' }); await pg.waitForFunction('window.__td!==undefined'); await pg.mouse.click(600, 300);
  await pg.evaluate('(async()=>{__td.setManual(true);await __td.world(2);return 1})()'); console.log('mở', s(), await pg.evaluate(() => [...document.querySelectorAll('canvas')].map((c) => c.id + ':' + c.width + 'x' + c.height + ':' + (c.parentElement.id || c.parentElement.tagName)).join(' ')));
  for (const c of S) {
    const r = await pg.evaluate(DUNG, [c, L.indexOf(c.b), M]);
    let n = 0, p = 0; for (; n < 30; n++) { [p] = await pg.evaluate(() => { __td.frame(1 / 600); const G = __td.view.ground; return [G.net() ? G.pending() : 99]; }); if (p === 0 && n > 2) break; if (n > 12 && p < 99) break; }
    await pg.screenshot({ path: `ra/canh_${c.t}.png` }); console.log(c.t, s(), JSON.stringify(r), n, p, er.slice(0, 2));
  }
  await br.close();
})().catch((e) => { console.error(String(e).slice(0, 900)); process.exit(1); });
