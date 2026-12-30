/**
 * NHÀ MÁY LẮP RÁP TITAN (yêu cầu 24/12/2026).
 * Titan không còn thả từ trời xuống. Muốn có T-35 hoặc T-36 phải:
 *   1. xây Nhà Máy Lắp Ráp Titan (nha_titan, 45 giây, mỗi trận một cái);
 *   2. chọn loại Titan: trả tài nguyên, nhà máy lắp dần (T-36: 40 giây, T-35: 90 giây), xếp hàng được tối đa 3 chiếc;
 *   3. lắp xong Titan tự bước ra cửa trước (units/door.js).
 * Hủy một chiếc chưa xong được trả lại đủ tài nguyên; nhà máy sập khi đang lắp thì chỉ thu lại được một nửa.
 * Phòng thử vẫn gọi Titan thẳng ra sân (app/sandbox.js) để thử nhanh, và cũng dùng được nhà máy.
 * Thuộc bundle game: không có import/export, dùng chung phạm vi theo thứ tự trong src/manifest.json.
 */
const TYK = { time: { titan: 90, titan36: 40 }, queue: 3, lost: 0.5 };
var tyIs = (t) => !!ee[t] && ee[t].kind === "titan";
/* nhà máy của trận này (kể cả đang xây) */
Ki.prototype.tyYard = function () {
  return this.works.find((w) => w.type === "nha_titan" && w.hp > 0 && w.packing === void 0) || null;
};
/* số chiếc loại t đang lắp hoặc chờ lắp */
Ki.prototype.tyCount = function (t) {
  return this.works.reduce((n, w) => n + (w.jobs ? w.jobs.filter((j) => j.type === t).length : 0), 0);
};
/* vì sao chưa lắp được ("" = lắp được) */
Ki.prototype.tyWhy = function (t) {
  if (this.state !== "play") return "Trận đã kết thúc";
  let e = ee[t],
    w = this.tyYard(),
    K = oe.nha_titan;
  if (!w) return this.pods.some((p) => !p.done && p.type === "nha_titan") ? "Nhà Máy Lắp Ráp Titan đang đáp xuống" : this.waiting("nha_titan") ? "Đặt Nhà Máy Lắp Ráp Titan xuống đất trước" : "Cần Nhà Máy Lắp Ráp Titan (thẻ Công trình, phím I)";
  if (w.prog < 1) return `Nhà Máy Lắp Ráp Titan đang xây, còn ${Math.ceil((1 - w.prog) * K.time)} giây`;
  if (this.countUnit(t) + this.tyCount(t) >= e.max) return e.max === 1 ? `${e.short}: mỗi lúc chỉ được một chiếc` : `${e.short}: tối đa ${e.max} chiếc`;
  if ((w.jobs || []).length >= TYK.queue) return `Hàng chờ đã đủ ${TYK.queue} chiếc`;
  if (!this.afford(e.cost)) return "Không đủ tài nguyên";
  return this.armyCount() + choL(t) > dcOf(this) ? `Đã đạt giới hạn ${dcOf(this)} quân` : "";
};
/* nhận lắp một chiếc: trả "" nếu nhận, không thì lý do */
Ki.prototype.tyMake = function (t) {
  let r = this.tyWhy(t);
  if (r) return r;
  let w = this.tyYard();
  this.pay(ee[t].cost);
  (w.jobs ||= []).push({ type: t, t: 0, T: TYK.time[t], ...(this.dd && { pl: DD_CP }) });
  this.events.push({ k: "tjob", type: t, n: w.jobs.length, T: TYK.time[t], x: w.x, z: w.z });
  return "";
};
/* hủy chiếc cuối cùng loại t (hoặc chiếc cuối hàng nếu không nói loại), trả lại đủ */
Ki.prototype.tyCancel = function (t) {
  let w = this.tyYard();
  if (!w || !w.jobs) return !1;
  for (let i = w.jobs.length - 1; i >= 0; i--) if ((!t || w.jobs[i].type === t) && this.tyCut(i)) return !0;
  return !1;
};
/* bỏ chiếc thứ i trong hàng, trả lại đủ. Chơi chung: chỉ bỏ được chiếc mình đặt */
Ki.prototype.tyCut = function (i) {
  let w = this.tyYard(),
    j = w && w.jobs && w.jobs[i];
  if (!j || (this.dd && j.pl !== DD_CP)) return !1;
  w.jobs.splice(i, 1);
  ee[j.type].cost.forEach((c, k) => (this.res[k] += c));
  this.events.push({ k: "tcancel", type: j.type });
  return !0;
};
/* nhà máy sập: thu lại một nửa tài nguyên của các chiếc chưa xong */
Ki.prototype.tyLost = function (w) {
  if (!w.jobs || !w.jobs.length) return;
  for (let j of w.jobs) ee[j.type].cost.forEach((c, k) => (this.res[k] += Math.round(c * TYK.lost)));
  this.events.push({ k: "tlost", n: w.jobs.length });
  w.jobs = [];
};
Ki.prototype.tyStep = function (dt) {
  for (let w of this.works) {
    if (w.type !== "nha_titan" || !(w.prog >= 1) || w.packing !== void 0 || !(w.hp > 0) || !w.jobs || !w.jobs.length) continue;
    /* chiếc trước còn đang bước ra thì bàn xoay chưa trống */
    if (this.defs.some((d) => d.exit && d.exit.w === w.id)) continue;
    let j = w.jobs[0];
    j.t += dt;
    if (j.t < j.T) continue;
    w.jobs.shift();
    let d = this.spawnDef(j.type, w.x, w.z, j.pl === void 0 ? void 0 : { pl: j.pl });
    d.yard = w.id;
    this.doorOut(d, w, 0, 0, 0.6);
    /* chiếc do hàng đợi hoặc biên chế đặt: ra khỏi cổng thì vào quân đoàn và đi thẳng tới điểm tập kết */
    j.lg && this.lgLand(d, j.lg);
    j.at && d.exit && (d.exit.go = j.at.slice());
    this.events.push({ k: "tdone", type: j.type, id: d.id, x: w.x, z: w.z });
  }
};
/* ra khỏi cổng mà chưa có lệnh: dạt sang bên, chừa lối cho chiếc sau */
Ki.prototype.yardAside = function (d, w) {
  let D = DOOR.nha_titan;
  for (let [a, b] of [[52, 18], [-52, 18], [52, 60], [-52, 60], [0, 90], [90, 30], [-90, 30]]) {
    let x = w.x + a,
      z = w.z + D.out + b;
    if (x < 10 || z < 10 || x > this.map.W - 10 || z > this.map.H - 10 || !this.map.ok(x, z, d.cls)) continue;
    if (this.defs.some((q) => q !== d && tyIs(q.type) && At((q.slot ? q.slot[0] : q.x) - x, (q.slot ? q.slot[1] : q.z) - z) < q.r + d.r + 6)) continue;
    if (this.works.some((q) => At(q.x - x, q.z - z) < q.r + d.r + 4)) continue;
    if (this.order(new Set([d.id]), x, z)) return;
  }
};
/* thẻ Titan và mọi chỗ gọi quân bằng lệnh thả đều đi qua nhà máy (trừ phòng thử) */
{
  let cd = Ki.prototype.canDrop,
    dr = Ki.prototype.drop;
  Ki.prototype.canDrop = function (t) {
    return tyIs(t) && !this.sandbox ? this.tyWhy(t) : cd.call(this, t);
  };
  Ki.prototype.drop = function (t, x, z) {
    return tyIs(t) && !this.sandbox ? this.tyMake(t) : dr.call(this, t, x, z);
  };
}

/* ---------- san nền khi đặt nhà to ----------
 * Nhà to phải đứng trên nền phẳng, người từ trong bước ra mới không bị chìm hay bay. Khoang đổ bộ san phẳng chân nhà và lối ra trước cửa:
 * phẳng tới bán kính R0, nối dần ra R1. Mặt đất nhìn thấy được tính lại đúng chỗ đó (event "level" -> ground.refresh như hố đạn). */
const LEVEL = { nha_khai_thac: 1, nha_linh: 1, nha_may: 1, nghien_cuu: 1, nha_titan: 1 };
Ki.prototype.levelFor = function (t, x, z) {
  if (!LEVEL[t]) return;
  let T = this.terrain,
    e = T.s,
    r = oe[t].r,
    D = DOOR[t],
    zo = D ? D.out : 0,
    R0 = r + 2,
    R1 = r + 13,
    /* khoảng cách tới "viên thuốc" gồm chân nhà và lối ra trước cửa */
    dist = (X, Z) => Math.hypot(X - x, Z - Math.max(z, Math.min(z + Math.max(0, zo - r * 0.5), Z))),
    s = 0,
    k = 0,
    each = (f) => {
      for (let o = Math.max(0, Math.floor((z - R1) / e)); o <= Math.min(T.nz - 1, Math.ceil((z + zo + R1) / e)); o++)
        for (let a = Math.max(0, Math.floor((x - R1) / e)); a <= Math.min(T.nx - 1, Math.ceil((x + R1) / e)); a++) {
          let d = dist(a * e, o * e);
          d <= R1 && f(o * T.nx + a, d);
        }
    };
  each((i, d) => d <= r * 0.8 && ((s += T.base[i]), k++));
  if (!k) return;
  let h = s / k;
  each((i, d) => {
    if (T.fixed && T.fixed[i] && d > R0) return;
    let u = d <= R0 ? 0 : (d - R0) / (R1 - R0);
    u = u * u * (3 - 2 * u);
    T.base[i] = h + (T.base[i] - h) * u;
    T.h[i] = T.base[i] + (T.h[i] - T.base[i]) * (d <= R0 ? 0 : 1);
    d <= R0 && (T.h[i] = T.base[i]);
  });
  this.events.push({ k: "level", x, z: z + zo / 2, r: R1 + zo / 2 + 2 });
};
