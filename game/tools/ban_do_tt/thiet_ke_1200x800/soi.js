// Soi trang: node soi.js <tên> <rộng> <cao> <hash> [js] [full]
const { chromium } = require('playwright'), fs = require('fs'); const [ten, w, h, hash, js, full, dpr] = process.argv.slice(2);
(async () => { const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const cx = await br.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(dpr || 1), hasTouch: +w < 500, ignoreHTTPSErrors: true }); const pg = await cx.newPage(); const er = [];
 pg.on('pageerror', (e) => er.push('LỖI ' + e.message)); pg.on('console', (m) => m.type() === 'error' && er.push(m.text().slice(0, 160))); pg.on('requestfailed', (r) => er.push('hỏng ' + r.url().slice(0, 90)));
 await pg.route('**/three.min.js', (r) => r.fulfill({ body: fs.readFileSync('/tmp/th/package/build/three.min.js'), contentType: 'text/javascript' }));
 await pg.goto('http://127.0.0.1:8124/index.html#' + hash, { waitUntil: 'domcontentloaded' }); await pg.waitForFunction('document.getElementById("tai").hidden', null, { timeout: 60000 }); await pg.waitForTimeout(900);
 if (js) { console.log(JSON.stringify(await pg.evaluate(js))); await pg.waitForTimeout(1300); }
 console.log(ten, 'rộng trang', await pg.evaluate('document.documentElement.scrollWidth'), er); await pg.screenshot({ path: `ra/soi_${ten}.png`, fullPage: !!+full }); await br.close(); })();
