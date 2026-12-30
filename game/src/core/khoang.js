/**
 * Khoang đổ bộ lớn (V53): một tổ đội đi chung một khoang, thay cho mỗi người một khoang.
 *  - Khoang quân: p.crew = [loại từng người] (thả mới) hoặc p.us = [từng quân] (chuyển quân bằng nút Khoang); p.n = số người trong khoang. Khoang một người (xe, Titan) không có p.crew.
 *  - Khoang công trình giữ như cũ: p.carry (đang bay), s.w (đang đứng chờ).
 *  - Chạm đất: cả tổ đứng sẵn trong khoang, cửa bung ra thì chạy tỏa thành vòng quanh khoang (d.exit.kh). Lệnh của người chơi tới lúc đang chạy ra thì làm theo lệnh ngay.
 *  - Cú nện: một vụ nổ lớn thay cho n vụ nhỏ chồng lên nhau, sát thương gộp xấp xỉ như cũ (KHG.don đo theo vòng khoang của V52).
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const KHG = {
  to: 0.1, // mỗi người thêm vào làm khoang to thêm từng này lần cỡ khoang một người
  don: 0.55, // sát thương của khoang n người = n × từng này × khoang một người
  ban: 0.33, // bán kính thân khoang so với cỡ khoang
  cho: [0.4, 0.05], // giây chờ cửa bung, và mỗi người sau chờ thêm
  chay: 1.1, // chạy từ trong khoang ra chỗ đứng mất chừng này giây
};
/* bán kính vòng đứng trong khoang của n người, mỗi người to r */
var khRing = (n, r) => (n < 2 ? 0 : (r * 1.12) / Math.sin(Math.PI / n));
/* cỡ, tầm nổ, sát thương của một khoang (đang rơi, đang chờ, đang phóng lên). p: {type, n} */
function kiP(p) {
  let k = ki(p.type),
    n = p.n || 1;
  if (n < 2 || !ee[p.type]) return k;
  let r = ee[p.type].r,
    s = Math.max(k.size * (1 + KHG.to * (n - 1)), (khRing(n, r) + r) / KHG.ban);
  return { size: s, blast: s * 0.6, dmg: k.dmg * n * KHG.don };
}
/* số người của khoang quân p, và số người loại t */
var khN = (p) => p.n || 1;
/* số chỗ quân của khoang p */
var khCho = (p) => (p.us ? p.us.map((u) => u.type) : p.crew || [p.type]).reduce((n, t) => n + choT(t), 0);
var khOf = (p, t) => (p.crew ? p.crew.filter((q) => q === t).length : p.type === t ? 1 : 0);
/* mọi quân thật đang nằm trong khoang p (khoang chuyển quân); khoang thả mới chưa có quân nào */
var khUs = (p) => p.us || [];
/* khoang đứng mở cửa bao lâu rồi mới chìm xuống đất: khoang lớn chờ cả tổ chạy ra */
var khDung = (p) => (p.n > 1 ? 2.1 : 1.1);
/* khoang của một tổ rơi xuống (x, z) */
Ki.prototype.dropCrew = function (crew, x, z, dur, r) {
  if (crew.length < 2) return this.dropPod(crew[0], x, z, dur, r);
  return this.dropPod(crew[0], x, z, dur, { ...r, crew, n: crew.length });
};
/* chỗ đứng trong khoang và chỗ chạy ra của người thứ k */
Ki.prototype.khCho = function (p, k, n, u, c) {
  let a = (k / n) * us + 0.6,
    r0 = khRing(n, u.r),
    R = kiP(p).size * KHG.ban + u.r + 0.5,
    M = this.map,
    sx = Math.sin(a),
    sz = Math.cos(a),
    t = M.ok(c[0] + sx * r0, c[1] + sz * r0, u.cls) ? [c[0] + sx * r0, c[1] + sz * r0] : c,
    o = null;
  /* chạy ra được tới đâu thì đứng ở đó: không xuyên vách */
  for (let q = r0 + 1; q <= R; q += 1) {
    let X = c[0] + sx * q,
      Z = c[1] + sz * q;
    if (!M.ok(X, Z, u.cls)) break;
    o = [X, Z];
  }
  return { t, o: o || t };
};
/* cho quân d chạy từ khoang ra chỗ (x, z) */
function khChay(d, o, k) {
  let l = At(o[0] - d.x, o[1] - d.z);
  d.yaw = d.aim = l > 0.3 ? Math.atan2(o[0] - d.x, o[1] - d.z) : d.yaw;
  if (l < 0.5) return;
  d.post = [o[0], o[1]];
  d.exit = { w: -2, kh: 1, k: 0, x: o[0], z: o[1], wait: KHG.cho[0] + k * KHG.cho[1], v: Math.max(ee[d.type].speed, l / KHG.chay), t: KHG.chay + 1.5, go: null };
}
/* khoang thả mới chạm đất: sinh cả tổ */
Ki.prototype.khLand = function (p) {
  let M = this.map,
    C = p.crew || [p.type],
    c = [p.x, p.z],
    air = ee[p.type].aircraft;
  /* khoang rơi mất 2 giây: trong lúc đó quái có thể dựng tường đất đúng chỗ đáp. Gặp vậy thì xuống ô trống gần nhất */
  if (!air && !M.ok(p.x, p.z, 0)) c = M.nearestOk(p.x, p.z, ee[p.type].cls, 40) || M.nearestOk(p.x, p.z, 0, 160) || c;
  C.forEach((ty, k) => {
    let u = ee[ty],
      s = C.length > 1 ? this.khCho(p, k, C.length, u, c) : null,
      n = this.spawnDef(ty, s ? s.t[0] : c[0], s ? s.t[1] : c[1], p);
    n.born = this.time;
    s && khChay(n, s.o, k);
    p.lg && this.lgLand(n, p.lg);
    p.rally !== void 0 && (n.rally = p.rally);
    p.miner !== void 0 && (this.mnInit(n, this.bases[p.miner]), (n.fac = p.fac));
    p.source && cmdLanded(this, p, n);
  });
};
/* khoang chuyển quân chạm đất: quân cũ bước ra, giữ nguyên máu và cấp */
Ki.prototype.khArrive = function (p) {
  let M = this.map,
    U = khUs(p),
    e0 = U[0];
  if (!e0) return;
  /* sát vách không có chỗ vừa cho xe thì tìm rộng ra, không đặt luôn vào trong đá */
  let c = M.nearestOk(p.x, p.z, e0.cls, 40) || M.nearestOk(p.x, p.z, e0.cls, 160) || M.nearestOk(p.x, p.z, 0, 160) || [p.x, p.z];
  U.forEach((e, k) => {
    let s = U.length > 1 ? this.khCho(p, k, U.length, e, c) : null,
      n = s ? s.t : c;
    e.x = e.lx = n[0];
    e.z = e.lz = n[1];
    e.state = "idle";
    e.post = [n[0], n[1]];
    e.field = e.slot = e.target = null;
    e.stuck = 0;
    e.born = this.time;
    e.board = null;
    e.yaw = e.aim = Math.PI / 2;
    this.defs.push(e);
    s && khChay(e, s.o, k);
  });
};
/* một bước chạy ra khỏi khoang */
Ki.prototype.khStep = function (d, i, dt) {
  let E = d.exit;
  if (E.wait > 0) {
    E.wait -= dt;
    d.anim += dt * 0.25;
    return;
  }
  let dx = E.x - d.x,
    dz = E.z - d.z,
    l = At(dx, dz),
    v = Math.min(l, E.v * dt);
  if (l > 0.15 && (E.t -= dt) > 0 && this.map.ok(d.x + (dx / l) * v, d.z + (dz / l) * v, 0)) {
    d.x += (dx / l) * v;
    d.z += (dz / l) * v;
    d.yaw = Zn(d.yaw, Math.atan2(dx, dz), dt * 12);
    d.aim = d.yaw;
    d.anim += v * i.stride;
    d.walking = 0.15;
  } else khXong(d);
};
/* đã ra khỏi khoang (hoặc nhận lệnh giữa chừng): từ đây là quân bình thường */
function khXong(d) {
  d.exit = null;
  d.lx = d.x;
  d.lz = d.z;
  d.stuck = 0;
  d.state !== "move" && ((d.state = "idle"), (d.post = [d.x, d.z]));
}
{
  let P = Ki.prototype;
  for (let k of ["order", "issue"]) {
    let f = P[k];
    P[k] = function (a, x, z) {
      let S = k === "issue" ? new Set((a && a.ids) || []) : a;
      for (let d of this.defs) d.exit && d.exit.kh && S.has(d.id) && khXong(d);
      return f.call(this, a, x, z);
    };
  }
}
/* những quân sẽ chui chung một khoang: cùng tổ đội, hoặc cùng một Tổ Hợp SM. Còn lại mỗi đơn vị một khoang */
function khNhom(L) {
  let M = new Map();
  for (let d of L) {
    let k = d.sq ? "q" + d.sq : d.team ? d.team.id : "d" + d.id;
    M.has(k) || M.set(k, []);
    M.get(k).push(d);
  }
  return [...M.values()];
}
/* mốc lưu của bản trước V53: mỗi quân một khoang */
function khOld(g) {
  for (let s of g.stored) s.u && ((s.us = [s.u]), (s.n = 1), delete s.u);
  for (let p of g.pods) p.kind === "unit" && p.carry && ((p.us = [p.carry]), (p.n = 1), delete p.carry);
}
