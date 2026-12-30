const { chromium } = require('playwright'), fs = require('fs');
const src = fs.readFileSync('/home/user/v425/tools/ban_do_c2/ve_anh.py', 'utf8'); let JS = src.split('JS = r"""')[1].split('"""')[0];
const mode = process.argv[2];
(async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await br.newPage({ viewport: { width: 640, height: 400 } }), er = [], t = Date.now(), s = () => Math.round((Date.now() - t) / 1000); pg.setDefaultTimeout(280000);
  pg.on('pageerror', (e) => er.push(String(e).slice(0, 300)));
  await pg.addInitScript((m) => localStorage.setItem('tdtt_goc', m), mode);
  await pg.goto('file:///home/user/full/gA/kiem_thu.html?an', { waitUntil: 'commit' }); await pg.waitForFunction('window.__td!==undefined');
  await pg.evaluate('(async()=>{__td.setManual(true);await __td.world(2);const v=__td.view;v.cx=450;v.cz=300;v.zoom=3;for(let i=0;i<4;i++)__td.frame(1/60);return 1})()'); console.log('mở', s());
  console.log(JSON.stringify(await pg.evaluate(() => { const v = __td.view, g = v.ground; return { net: !!g.net(), vis: g.group.visible, ch: g.group.children.map((c) => [c.type, c.visible, c.material && c.material.type, c.frustumCulled]).slice(0, 40), sc: v.scene.children.map((c) => [c.type, c.name, c.visible, c.material && c.material.type]).slice(0, 40), bg: v.scene.background && v.scene.background.type } })).slice(0, 3000));
  await pg.screenshot({ path: `ra/thu_${mode}.png` });
  const d = await pg.evaluate(`(${JS})([0,1])`); fs.writeFileSync(`ra/thu_tren_${mode}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log(s(), er.slice(0, 2));
  await br.close();
})().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
