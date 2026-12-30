"""Kiểm tra lệnh/chủ: ghép loài-chủ khớp kế hoạch, chủ chưa ra sân vẫn thi hành lệnh, chủ chết -> tê liệt đúng 2 giây kể cả ngoài bán kính,
không tự bỏ chủ theo khoảng cách, tiếp quản, sự kiện (móc trượt / hầm mất / phòng không) -> lệnh mới tăng seq."""
import sys, json
from playwright.sync_api import sync_playwright
path = sys.argv[1]; seed = int(sys.argv[2]) if len(sys.argv) > 2 else 1
JS = """([seed]) => { __td.start(10); const t = __td, g = t.game, v = t.view; g.spW = 5; /* bài này thử quyền chỉ huy ở đợt 8: chọn mốc quái đặc biệt của bản cũ (Cài đặt), vì mặc định mới là đợt 10 */ g.needSight = false; v.skip = true; g.timeToWave = 1e9; g.bases.forEach(b => { b.hp = 1e9; b.max = 1e9; }); g.res = [1e8, 1e8, 1e8];
  for (let i = 0; i < seed; i++) g.rnd();
  g.wave = 7; const S = __sw.state(g); const R = {};
  const mk = (b, p, v, tw, h, px, vx, tx, a, k, l, d) => ({t0: 0, t1: 12, hit: {p: 5, v: 5, t: 5}, dmg: {p: px, v: vx, t: tx}, tot: Math.max(1, px + vx + tx), mx: {b, p, v, t: tw, h, a}, k, l, d});
  const TH = [[14,0,0,0,0,0,0,0,0,0,0,0], [0,7,0,0,0,40,0,0,0,0,0,0], [0,0,7,0,0,0,40,0,0,0,0,0], [0,0,0,6,2,0,0,60,0,0,0,0], [0,0,0,0,0,0,0,0,4,0,0,0], [0,0,0,0,0,0,0,0,0,0,0,9]];
  for (let tb = 0; tb < 3; tb++) { const th = TH[(seed + tb * 2) % 6]; S.win.set(tb * 1000 + 7, {tb, w: 7, open: null, done: [mk(...th), mk(...th)]}); }
  g.launchWave();
  // (a) khớp kế hoạch: mỗi (chủ, loài) trong hàng đợi = del của kế hoạch
  const bad = []; for (const pl of S.pl.values()) { const cnt = {}; for (const e of g.queue) if (e.w === pl.w && e.tb === pl.tb && e.tok && e.type !== 'cu') { const k = e.tok + ':' + e.sk; cnt[k] = (cnt[k] || 0) + 1; }
    pl.owners.forEach((tok, x) => { for (let k = 0; k < __sw.N.SWN.length; k++) { const want = pl.del[x][k], got = cnt[tok + ':' + k] || 0; if (want !== got) bad.push([pl.w, pl.tb, tok, k, want, got]); } }); }
  R.planMismatch = bad.slice(0, 5); R.plans = S.pl.size;
  // (b) chạy cho tới khi chủ ra sân; chủ chưa ra sân mà quân đã đi?
  let spawnedBefore = 0, movedBeforeOwner = 0; const pos0 = new Map();
  for (let k = 0; k < 900; k++) { t.frame(1/10);
    for (const r of g.mons) { if (r.own && !pos0.has(r.id)) pos0.set(r.id, [r.x, r.z, g.time]); }
    if ([...S.own.values()].every(o => o.state !== 'pending')) { R.ownersSpawnedAt = Math.round(g.time); break; } }
  R.picks = [...S.pl.values()].map(p => ({tb: p.tb, owners: p.owners.length, picks: p.picks.map(x => x[1] < 0 ? null : x[0])}));
  R.ownerStates = [...S.own.values()].map(o => o.type + '@' + o.tb + ':' + o.state);
  let moved = 0, tot = 0; for (const r of g.mons) { const p = pos0.get(r.id); if (r.own && p && r.hp > 0 && g.time - p[2] > 5) { tot++; if (Math.hypot(r.x - p[0], r.z - p[1]) > 8) moved++; } } R.movedBeforeOwner = [moved, tot];
  for (let k = 0; k < 150; k++) t.frame(1/10);
  // (c) không tự bỏ chủ theo khoảng cách
  const alive = [...S.own.values()].filter(o => o.state === 'alive'); R.aliveOwners = alive.length;
  let farKept = 0, farTot = 0; for (const r of g.mons) if (r.own && r.hp > 0) { const o = S.own.get(r.own); if (o && o.mon) { const d = Math.hypot(r.x - o.mon.x, r.z - o.mon.z); if (d > (o.mon.radius || 60) * 1.5) { farTot++; if (r.own === o.tok) farKept++; } } } R.farKept = [farKept, farTot];
  // (d) giết một chủ, kiểm tra tê liệt đúng 2 giây
  const victim = alive.find(o => alive.filter(x => x.tb === o.tb).length === 1 && g.mons.filter(r => r.own === o.tok && r.hp > 0).length >= 8) || alive.find(o => g.mons.filter(r => r.own === o.tok && r.hp > 0).length >= 8) || alive[0];
  if (victim) { const subs = g.mons.filter(r => r.own === victim.tok && r.hp > 0); const ds = subs.map(r => Math.hypot(r.x - victim.mon.x, r.z - victim.mon.z)); const radius = victim.mon.radius || 60;
    const other = g.mons.filter(r => r.own && r.own !== victim.tok && r.hp > 0 && !(r.stunU > g.time)); const T0 = g.time; victim.mon.hp = 0; t.frame(1/10);
    const st = subs.filter(r => r.hp > 0).map(r => +(r.stunU - T0).toFixed(2)); const farSt = subs.filter((r, i) => r.hp > 0 && ds[i] > radius).map(r => +(r.stunU - T0).toFixed(2));
    R.death = {owner: victim.type, subs: subs.length, radius, maxDist: Math.round(Math.max(...ds)), beyondRadius: ds.filter(d => d > radius).length, stunMin: Math.min(...st), stunMax: Math.max(...st), farStunMin: farSt.length ? Math.min(...farSt) : null, othersStunned: other.filter(r => r.stunU > g.time + 0.5).length, othersN: other.length};
    // sau 2,2 giây: còn tê liệt?
    for (let k = 0; k < 22; k++) t.frame(1/10); R.afterStun = subs.filter(r => r.hp > 0 && r.stunU > g.time).length; R.takeover = S.log.filter(l => l.k === 'takeover').map(l => ({from: l.from, to: l.to, sq: l.sq, n: l.n})).slice(0, 4);
    R.orphanSeqs = subs.filter(r => r.hp > 0).slice(0, 3).map(r => [r.own, r.ord.seq, r.ord.verb]); }
  // (e) sự kiện: tạo chủ giả có kế hoạch và bắn tín hiệu
  const ev = []; for (const o of alive) { if (o === victim || !o.mon || o.state !== 'alive') continue; const pl = S.pl.get(o.pk); if (!pl) continue; const ix = pl.owners.indexOf(o.tok), pk = pl.picks[ix]; if (!pk || pk[1] < 0) continue;
    const cond = __sw.data.PL[o.i][pk[0]].fb[0]; const sq = [...S.sq.values()].filter(q => q.tok === o.tok); const before = sq.map(q => q.seq); const f = S.fe[o.tb];
    if (cond === 'aa') f.aa = g.time; else if (cond === 'tun') o.tunLost = g.time; else if (cond === 'miss') o.missAt = g.time + 0.01; else if (cond === 'hurt') o.mon.hp = o.mon.max * .5; else if (cond === 'half') { for (const r of g.mons) if (sq.some(q => q.id === r.sqd) && Math.random() < .7) r.hp = 0; } else { /* lost: không thể ép nhanh */ }
    for (let k = 0; k < 140; k++) t.frame(1/10); ev.push({own: o.type, cond, seqs: [before, sq.map(q => q.seq)], fb: o.fb}); }
  R.events = ev.slice(0, 5);
  // (f) tiếp quản: hai chủ còn sống cùng hướng; đưa chủ B vào giữa quân của A rồi giết A
  const live = [...S.own.values()].filter(o => o.state === 'alive' && o.mon); let pair = null;
  for (const a of live) for (const b of live) if (a !== b && a.tb === b.tb && g.mons.filter(r => r.own === a.tok && r.hp > 0).length >= 6) pair = pair || [a, b];
  if (pair) { const [A, B] = pair; const subs = g.mons.filter(r => r.own === A.tok && r.hp > 0); let cx = 0, cz = 0; for (const r of subs) { cx += r.x; cz += r.z; } cx /= subs.length; cz /= subs.length;
    B.mon.x = cx; B.mon.z = cz; A.mon.hp = 0; for (let k = 0; k < 40; k++) t.frame(1/10);
    const lg = S.log.filter(l => l.k === 'takeover' && l.from === A.tok); const after = subs.filter(r => r.hp > 0).slice(0, 3).map(r => [r.own === B.tok, r.ord.ownerId === B.tok, r.ord.seq, r.ord.verb]);
    R.takeoverTest = {A: A.type, B: B.type, n: subs.length, log: lg.map(l => [l.to === B.tok, l.sq, l.n]).slice(0, 3), sample: after}; } else R.takeoverTest = 'không có cặp';
  return R; }"""
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = br.new_page(viewport={'width': 800, 'height': 450}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:400]))
    pg.goto('file://' + path); pg.wait_for_function('window.__td!==undefined', timeout=500000)
    pg.evaluate('__td.setManual(true)')
    r = pg.evaluate(JS, [seed])
    for k, v in r.items(): print(k, json.dumps(v, ensure_ascii=False))
    print('lỗi:', errs[:5]); br.close()
