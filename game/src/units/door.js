/**
 * CỬA NHÀ (yêu cầu 24/12/2026: nhà phải đủ to để người từ trong đó đi ra).
 * Thợ mỏ, lính của Nhà Lính và Titan được sinh ra ở TRONG nhà, đợi cửa mở rồi đi thẳng ra trước cửa bằng đúng tốc độ bước của mình.
 *  - DOOR[loại]: x = các cửa (lệch ngang so với tâm nhà), z0 = chỗ đứng chờ bên trong, z1 = ngưỡng cửa, out = đi tới đây thì xong,
 *    lift = sàn nhà cao hơn đất bao nhiêu, open = số giây cửa mở hết, half = nửa bề rộng lối đi (dùng để xét chỗ xây). Đơn vị: ô bản đồ, mặt trước nhà là +z.
 *  - d.exit giữ trạng thái đang ra cửa. Lúc này nhà không đẩy người ra (d.thru), lệnh của người chơi được giữ lại (d.exit.go) và làm ngay khi ra khỏi cửa.
 *  - w.door[k] = {o: độ mở 0..1, u: lúc cửa được dùng lần cuối}; phần dựng hình (render/yard-render.js) cuốn cửa theo o.
 * Thuộc bundle game: không có import/export, dùng chung phạm vi theo thứ tự trong src/manifest.json.
 */
const DOOR = {
  nha_khai_thac: { x: [-2.54, 8.88], z0: -3.6, z1: 5.4, out: 27, lift: 0.7, open: 0.8, half: 5 },
  nha_linh: { x: [0], z0: 4, z1: 17, out: 31, lift: 1.8, open: 0.9, half: 8 },
  nha_titan: { x: [0], z0: 0, z1: 33, out: 56, lift: 0.8, open: 1.8, half: 26 },
};
/* đưa một đơn vị vào trong nhà w, cửa thứ k, đứng lùi thêm `back` ô, lệch ngang `side` ô, chờ thêm `wait` giây rồi mới bước */
Ki.prototype.doorOut = function (d, w, k = 0, back = 0, wait = 0, side = 0) {
  let D = DOOR[w.type];
  k %= D.x.length;
  let x = w.x + D.x[k] + side,
    z = w.z + D.z0 - back;
  Object.assign(d, { x, z, lx: x, lz: z, yaw: 0, aim: 0, thru: 1e9, floor: D.lift, state: "idle", field: null, slot: null, post: [x, w.z + D.out] });
  d.exit = { w: w.id, k, x, z: w.z + D.out - (back % 7), y1: w.z + D.z1, L: D.lift, wait, go: null };
  this.doorUse(w, k);
  return d;
};
Ki.prototype.doorUse = function (w, k) {
  w.door ||= DOOR[w.type].x.map(() => ({ o: 0, u: -99 }));
  w.door[k].u = this.time;
};
/* cuốn cửa lên khi có người chờ, hạ xuống khi vắng 1,2 giây */
Ki.prototype.doorTick = function (dt) {
  for (let w of this.works)
    if (w.door) {
      let T = DOOR[w.type].open;
      for (let q of w.door) q.o = this.time - q.u < 1.2 ? Math.min(1, q.o + dt / T) : Math.max(0, q.o - dt / (T * 1.3));
    }
};
/* một bước đi ra; trả về true khi còn đang ra */
Ki.prototype.doorStep = function (d, i, dt) {
  let E = d.exit,
    w = this.works.find((q) => q.id === E.w),
    tt = i.kind === "titan";
  if (w && d.z < E.y1 + d.r + 2) this.doorUse(w, E.k);
  E.wait > 0 && (E.wait -= dt);
  if (E.wait > 0 || (w && w.door && w.door[E.k].o < 0.96 && d.z < E.y1)) {
    d.anim += dt * 0.25;
    tt && (d.type === "titan" ? this.stepTitan(d, i, dt, !0) : this.stepTitan36(d, i, dt, !0));
    return !0;
  }
  let left = E.z - d.z,
    v = Math.min(Math.max(0, left), i.speed * this.mul(d.type, "spd") * (d.type === "titan" ? 2 : 1) * dt),
    ax = d.x,
    az = d.z;
  d.z += v;
  d.x += (E.x - d.x) * Math.min(1, dt * 4);
  /* sàn nhà -> dốc -> mặt đất */
  d.floor = E.L * (1 - Math.max(0, Math.min(1, (d.z - E.y1) / 9)));
  if (tt) {
    /* Titan: bước chân, độ rung và bụi do phần mô phỏng của nó tính theo quãng đường; vũ khí chưa bắn khi còn trong giàn */
    d.type === "titan" ? this.stepTitan(d, i, dt, !0) : this.stepTitan36(d, i, dt, !0);
    d.x = ax + (E.x - ax) * Math.min(1, dt * 4);
    d.z = az + v;
  } else {
    d.anim += dt * i.speed * i.stride * this.mul(d.type, "spd");
    d.walking = 0.15;
  }
  d.yaw = Zn(d.yaw, 0, dt * 4);
  d.aim = Zn(d.aim, 0, dt * 4);
  if (left <= 0.06 || (E.go && w && d.z > w.z + w.r + d.r)) {
    let go = E.go;
    Object.assign(d, { exit: null, thru: 0, floor: 0, lx: d.x, lz: d.z, stuck: 0 });
    d.state !== "move" && ((d.state = "idle"), (d.post = [d.x, d.z]));
    d.tt && ((d.tt.home = [d.x, d.z]), (d.tt.lx = d.x), (d.tt.lz = d.z));
    go ? this.order(new Set([d.id]), go[0], go[1]) : tt && w && this.yardAside(d, w);
    return !1;
  }
  return !0;
};
/* lệnh tới lúc còn trong nhà: để dành tới khi ra khỏi cửa */
{
  let od = Ki.prototype.order;
  Ki.prototype.order = function (t, x, z) {
    let inn = null;
    for (let d of this.defs) d.exit && t.has(d.id) && (inn ||= []).push(d);
    if (!inn) return od.call(this, t, x, z);
    let s = new Set(t);
    for (let d of inn) {
      s.delete(d.id);
      d.exit.go = [x, z];
      d.rally = void 0;
    }
    return s.size ? od.call(this, s, x, z) : !0;
  };
}
/* chỗ xây có chừa đủ lối ra trước cửa không */
Ki.prototype.doorClear = function (t, x, z) {
  let D = DOOR[t];
  if (!D) return !0;
  let k = Math.min(D.half, 14),
    z0 = oe[t].r * 0.8,
    M = this.map;
  for (let dx of D.x)
    for (let a = -k; a <= k; a += 2)
      for (let b = z0; b <= D.out + 2; b += 2) {
        let X = x + dx + a,
          Z = z + b;
        if (X < 1 || Z < 1 || X >= M.W - 1 || Z >= M.H - 1) return !1;
        let c = M.codeAt(X, Z);
        if (!ui[c].walk && c !== re.ROCK) return !1;
      }
  return !0;
};
