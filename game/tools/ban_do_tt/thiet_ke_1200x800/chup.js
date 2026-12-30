// Chụp mặt đất từ trên xuống bằng bộ dựng của game (V42.5) trên bản sao riêng. node chup.js <game sao> <ô,…> <tên,…> [K]
const { chromium } = require('playwright'), fs = require('fs');
const [goc, o_, t_, k_] = process.argv.slice(2), O = o_.split(',').map(Number), T = t_.split(','), K = +(k_ || 2);
const VE = async ([ox, K]) => {
  const v = __td.view, R = v.renderer, g = v.ground, C = v.camera.isPerspectiveCamera ? v.camO.constructor : v.camera.constructor, W = 300, H = 800, cv = document.createElement('canvas'); cv.width = 1200 * K; cv.height = 800 * K; const cx = cv.getContext('2d');
  const vis = v.scene.children.map((c) => [c, c.visible]); for (const c of v.scene.children) c.visible = c === g.group || c.isLight; v.scene.fog = null;
  let RC = null; const tim = (o, d, sn) => { if (!o || typeof o !== 'object' || d > 4 || sn.has(o) || RC) return; sn.add(o); if (o.isWebGLRenderTarget) { RC = o.constructor; return; } for (const k of Object.keys(o)) { let q; try { q = o[k]; } catch { continue; } tim(q, d + 1, sn); } }; tim(v.glow, 0, new Set()); tim(v, 0, new Set());
  const RT = new RC(W * K, H * K, {}); RT.texture.colorSpace = 'srgb'; const log = [];
  for (let i = 0; i < 4; i++) {
    const x0 = ox + i * W, cam = new C(-W / 2, W / 2, H / 2, -H / 2, 1, 2000); cam.position.set(x0 + W / 2, 900, H / 2); cam.up.set(0, 0, -1); cam.lookAt(x0 + W / 2, 0, H / 2); cam.updateMatrixWorld(true); cam.updateProjectionMatrix(); g.group.matrixWorldAutoUpdate = true;
    const E = () => g.ensure(x0 - 10, x0 + W + 10, 0, H, R, K, { fru: null, bong: 1, kx: 0, kz: 0.01, b: 0, ppc: () => K, vatTim: () => null, vatVe: () => {} });
    let n = 0; for (; n < 420; n++) { E(); await new Promise((r) => setTimeout(r, 4)); if (n > 30 && g.pending() === 0) break; }
    log.push(n, g.pending(), !!g.net());
    R.setRenderTarget(RT); R.setClearColor(0x05080f, 1); R.clear(); R.render(v.scene, cam);
    const px = new Uint8Array(W * K * H * K * 4); R.readRenderTargetPixels(RT, 0, 0, W * K, H * K, px); const im = new ImageData(W * K, H * K); for (let y = 0; y < H * K; y++) im.data.set(px.subarray((H * K - 1 - y) * W * K * 4, (H * K - y) * W * K * 4), y * W * K * 4); for (let j = 3; j < im.data.length; j += 4) im.data[j] = 255; cx.putImageData(im, i * W * K, 0);
  }
  R.setRenderTarget(null); for (const [c, s] of vis) c.visible = s; RT.dispose(); return [log, cv.toDataURL('image/png')];
};
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await br.newPage({ viewport: { width: 640, height: 400 } }), er = [], t = Date.now(), s = () => Math.round((Date.now() - t) / 1000); pg.setDefaultTimeout(280000);
  pg.on('pageerror', (e) => er.push(String(e).slice(0, 300)));
  await pg.goto('file://' + goc + '/kiem_thu.html?an', { waitUntil: 'commit' }); await pg.waitForFunction('window.__td!==undefined');
  await pg.evaluate('(async()=>{__td.setManual(true);await __td.world(2);const v=__td.view;v.fog.level=0;__td.game.needSight=false;__td.game.mines.length=0;v.cx=450;v.cz=400;v.zoom=3;__td.frame(1/60);return 1})()');
  await pg.waitForFunction('(()=>{__td.view.ground.ensure(300,600,100,400,__td.view.renderer,2,{fru:null,bong:1,kx:0,kz:.01,b:0,ppc:()=>2,vatTim:()=>null,vatVe:()=>{}});return !!__td.view.ground.net()})()', null, { polling: 300 }); console.log('mở', s());
  for (let i = 0; i < O.length; i++) { const [l, d] = await pg.evaluate(VE, [O[i] * 1200, K]); fs.writeFileSync(`ra/tren_${T[i]}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log(T[i], s(), JSON.stringify(l), er.slice(0, 2)); }
  await br.close();
})().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
