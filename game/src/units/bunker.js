/**
 * Lô Cốt (V45): bộ binh vào trong bắn ra.
 *  - Lô Cốt là một công trình thường trong g.works (thả bằng khoang, dời được, sửa được), có súng máy riêng (lcGun) nên không có ai bên trong vẫn bắn.
 *  - Chỗ: oe.lo_cot.slots = 8. Xạ Thủ chiếm 1 chỗ; Bắn Tỉa, Chống Tăng, Thợ Sửa mỗi người 2 chỗ. Vào theo cả tổ: tổ không đủ chỗ thì ở ngoài.
 *  - Người bên trong: d.lc = id lô cốt. Không nằm trong lưới dhash nên quái không nhắm, không trúng đòn (lô cốt chịu thay); tầm bắn +15 %, tự hồi máu chậm.
 *  - d.lcGo = id lô cốt đang đi tới. Nhận bất kỳ lệnh nào khác (đi, đánh, thủ vùng, rút) thì thôi vào, hoặc bước ra nếu đang ở trong. Lệnh Giữ vị trí thì ở lại.
 *  - Lô Cốt sập: mọi người chạy ra, mất một phần máu (LC.fall).
 *  - g.lcN = số người đang ở trong các lô cốt. Bằng 0 và không có lô cốt nào thì trận chạy y hệt như trước.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const LC = {
  slot: { xa_thu: 1, ban_tia: 2, ong_phong: 2, cong_binh: 2 },
  range: 1.15, // tầm bắn của người bên trong
  heal: 0.015, // phần máu hồi mỗi giây
  fall: 0.4, // lô cốt sập: mất chừng này phần máu tối đa
  low: 0.1, // nhưng không dưới chừng này
};
/* đang trong đoạn mã tự ra lệnh đi vào lô cốt: đừng coi lệnh đó là đổi ý */
var LC_ON = 0;
var lcIs = (w) => !!w && w.type === "lo_cot" && w.hp > 0;
var lcUp = (w) => lcIs(w) && w.prog >= 1 && w.packing === void 0;
Ki.prototype.lcGet = function (id) {
  return this.works.find((w) => w.id === id && lcIs(w)) || null;
};
Ki.prototype.lcIn = function (w) {
  return this.defs.filter((d) => d.lc === w.id && d.hp > 0);
};
/* số chỗ đã có người, tính cả người đang trên đường tới nếu go */
Ki.prototype.lcUsed = function (w, go = !1) {
  let n = 0;
  for (let d of this.defs) d.hp > 0 && (d.lc === w.id || (go && d.lcGo === w.id)) && (n += LC.slot[d.type] || 0);
  return n;
};
Ki.prototype.lcMates = function (t) {
  let n = 0;
  for (let d of this.defs) d.lc === t.lc && d.type === "xa_thu" && n++;
  return n;
};
/* ---------- vào ---------- */
/* đưa những người trong ids vào lô cốt w (id). Trả về "" hoặc lý do không làm được */
Ki.prototype.lcSend = function (ids, id) {
  if (this.state !== "play") return "Trận đã kết thúc";
  let w = this.lcGet(id);
  if (!w) return "Lô Cốt này không còn nữa";
  if (!lcUp(w)) return "Lô Cốt chưa dựng xong";
  let S = this.sqs ? this.sqWhole(ids) : new Set(ids),
    A = this.defs.filter((d) => S.has(d.id) && d.hp > 0 && LC.slot[d.type] && d.lc !== w.id && d.state !== "board" && !d.exit && !d.untarget);
  if (!A.length) return "Chỉ Xạ Thủ, Bắn Tỉa, Chống Tăng và Thợ Sửa vào được Lô Cốt";
  let G = new Map();
  for (let d of A) {
    let k = d.sq || "q" + d.id;
    G.has(k) ? G.get(k).push(d) : G.set(k, [d]);
  }
  for (let d of A) d.lcGo = 0;
  let free = oe.lo_cot.slots - this.lcUsed(w, !0),
    go = [],
    need = 99;
  for (let L of [...G.values()].sort((a, b) => At(a[0].x - w.x, a[0].z - w.z) - At(b[0].x - w.x, b[0].z - w.z))) {
    let n = L.reduce((s, d) => s + LC.slot[d.type], 0);
    n <= free ? ((free -= n), go.push(...L)) : (need = Math.min(need, n));
  }
  if (!go.length) return free ? `Lô Cốt chỉ còn ${free} chỗ, tổ này cần ${need} chỗ` : "Lô Cốt đã đủ người";
  let G2 = new Set(go.map((d) => d.id));
  this.rtsDrop(G2);
  this.sqStop(G2);
  this.lcOut(
    go.filter((d) => d.lc),
    w.x,
    w.z
  );
  LC_ON = 1;
  let far = go.filter((d) => At(d.x - w.x, d.z - w.z) > w.r + d.r + 4),
    ok = !far.length || this.order(new Set(far.map((d) => d.id)), w.x, w.z);
  LC_ON = 0;
  if (!ok) return "Không có đường tới Lô Cốt";
  for (let d of go) (d.lcGo = w.id), (d.lcN = 0), (d.foc = null);
  this.events.push({ k: "lcgo", x: w.x, z: w.z, n: go.length, left: A.length - go.length, id: w.id });
  return "";
};
/* nút "Gọi bộ binh gần đây": những tổ rảnh gần nhất vừa số chỗ còn lại (không gọi Thợ Sửa) */
Ki.prototype.lcCall = function (id) {
  let w = this.lcGet(id);
  if (!w) return "Lô Cốt này không còn nữa";
  let A = this.defs.filter((d) => d.hp > 0 && (!this.dd || d.pl === DD_CP) && LC.slot[d.type] && d.type !== "cong_binh" && !d.lc && !d.lcGo && d.state !== "board" && !d.exit && At(d.x - w.x, d.z - w.z) < 130);
  return A.length ? this.lcSend(new Set(A.map((d) => d.id)), id) : "Gần đây không có bộ binh nào rảnh";
};
Ki.prototype.lcPut = function (d, w) {
  d.lc = w.id;
  d.lcGo = d.lcN = 0;
  d.state = "idle";
  d.slot = d.field = d.target = d.chase = null;
  d.post = [w.x, w.z];
  d.still = d.mute = void 0;
  d.stun = d.jamT = d.slowT = d.lift = 0;
  d.pull = null;
  d.ab = 0;
  d.bk = void 0;
  d.x = w.x;
  d.z = w.z;
  d.qx = d.x;
  d.qz = d.z;
};
/* ---------- ra ---------- */
/* những người trong A bước ra, đứng về phía (tx, tz) nếu có, không thì về phía khuất quái */
Ki.prototype.lcOut = function (A, tx, tz) {
  let N = new Map();
  for (let d of A) {
    if (!d.lc) continue;
    let w = this.works.find((q) => q.id === d.lc) || { id: d.lc, x: d.x, z: d.z, r: oe.lo_cot.r },
      k = N.get(w.id) || { n: 0, a: 0 };
    if (!N.has(w.id)) {
      let m = tx === void 0 ? this.rtsNearFoe(w.x, w.z, 120) : null,
        b = this.bases[0];
      k.a = tx !== void 0 && At(tx - w.x, tz - w.z) > 1 ? Math.atan2(tx - w.x, tz - w.z) : m ? Math.atan2(w.x - m.x, w.z - m.z) : b ? Math.atan2(b.x - w.x, b.z - w.z) : 0;
      N.set(w.id, k);
    }
    let i = k.n++,
      a = k.a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.5,
      R = w.r + d.r + 1,
      x = w.x + Math.sin(a) * R,
      z = w.z + Math.cos(a) * R,
      p = this.map.ok(x, z, d.cls) ? [x, z] : this.map.nearestOk(x, z, d.cls, 20) || this.map.nearestOk(w.x, w.z, 0, 30) || [w.x, w.z];
    d.lc = d.lcGo = d.lcN = 0;
    d.x = d.qx = p[0];
    d.z = d.qz = p[1];
    d.lx = d.x;
    d.lz = d.z;
    d.post = [p[0], p[1]];
    d.yaw = d.aim = a;
    d.state = "idle";
    d.slot = d.field = d.target = null;
    d.still = void 0;
  }
};
Ki.prototype.lcEmpty = function (w) {
  let A = this.lcIn(w);
  this.lcOut(A);
  for (let d of this.defs) d.lcGo === w.id && (d.lcGo = 0);
  return A.length ? "" : "Trong Lô Cốt không có ai";
};
/* nút "Cho ra" */
Ki.prototype.lcFree = function (id) {
  let w = this.lcGet(id);
  if (!w) return "Lô Cốt này không còn nữa";
  let A = this.lcIn(w);
  this.rtsDrop(A.map((d) => d.id));
  return this.lcEmpty(w);
};
Ki.prototype.lcBreak = function (w) {
  let A = this.lcIn(w);
  this.lcOut(A);
  for (let d of A) (d.hp = Math.max(d.max * LC.low, d.hp - d.max * LC.fall)), (d.hit = 0.25);
  A.length && this.events.push({ k: "lcfall", x: w.x, z: w.z, n: A.length });
};
/* lệnh mới từ người chơi hoặc máy: ai đang trong lô cốt thì bước ra, ai đang tới thì thôi */
Ki.prototype.lcFor = function (ids, x, z) {
  if (LC_ON || !this.works.some((w) => w.type === "lo_cot")) return;
  let S = ids instanceof Set ? ids : new Set(ids),
    A = [];
  for (let d of this.defs) S.has(d.id) && ((d.lcGo = 0), d.lc && A.push(d));
  A.length && this.lcOut(A, x, z);
};
{
  let or = Ki.prototype.order;
  Ki.prototype.order = function (ids, x, z) {
    this.lcFor(ids, x, z);
    return or.call(this, ids, x, z);
  };
}
/* ---------- mỗi bước ---------- */
Ki.prototype.lcTick = function (t) {
  if (!this.lcN && !this.works.some((w) => w.type === "lo_cot")) return;
  let n = 0;
  for (let d of this.defs) {
    if (d.lc) {
      n++;
      continue;
    }
    if (!d.lcGo) continue;
    let w = this.lcGet(d.lcGo);
    if (!w || w.packing !== void 0 || d.fall || d.state === "board") {
      d.lcGo = 0;
      continue;
    }
    let e = At(d.x - w.x, d.z - w.z) - w.r - d.r;
    if (e < 4 || (d.state !== "move" && e < 14)) {
      this.lcPut(d, w);
      n++;
      this.events.push({ k: "lcin", x: w.x, z: w.z, id: w.id, n: this.lcIn(w).length });
    } else if (d.state !== "move") {
      /* bị chắn giữa đường: thử lại vài lần rồi thôi */
      if (d.lcN++ > 3) {
        d.lcGo = 0;
        continue;
      }
      LC_ON = 1;
      this.order(new Set([d.id]), w.x, w.z) || (d.lcGo = 0);
      LC_ON = 0;
    }
  }
  this.lcN = n;
};
/* một người bên trong: ngắm bắn từ lỗ châu mai phía mục tiêu. o = súng đang bị khóa (nhiễu, quá nhiệt, lệnh ngừng bắn) */
Ki.prototype.lcUnit = function (d, i, t, o) {
  let w = this.works.find((q) => q.id === d.lc);
  if (!w || w.packing !== void 0) return this.lcOut([d]);
  d.state = "idle";
  d.rad || (d.hp = Math.min(d.max, d.hp + d.max * LC.heal * t));
  /* mỗi người một lỗ, xòe quanh hướng đang ngắm */
  let a = d.aim + (((d.id * 7) % 5) - 2) * 0.24,
    R = w.r * 0.92;
  d.x = w.x + Math.sin(a) * R;
  d.z = w.z + Math.cos(a) * R;
  if (!o) i.kind === "heal" ? this.stepHeal(d, i, t, !0) : this.engage(d, i, t, !1);
  d.walking = 0;
};
/* súng máy trên nóc */
Ki.prototype.lcGun = function (t, n, e) {
  if (t.disarm > 0) {
    t.disarm -= e;
    return;
  }
  let i = this.rangeAt("lo_cot", t.x, t.z);
  t.think = (t.think || 0) - e;
  if (t.think <= 0) {
    t.think = 0.2;
    t.target = this.nearestMon(t.x, t.z, i + t.r, !0, 0, { x: t.x, z: t.z, y: this.eyeY("lo_cot", t.x, t.z) });
  }
  let o = t.target;
  if (!o || o.hp <= 0) return;
  let a = Math.atan2(o.x - t.x, o.z - t.z);
  t.aim = Zn(t.aim, a, e * 7);
  if (t.cd > 0 || Math.abs(uc(a - t.aim)) > 0.12 || At(o.x - t.x, o.z - t.z) - o.r - t.r > i + 0.4) return;
  t.cd = ctNap(this, t, n.rof, e);
  t.fire = 0.12;
  this.damage(o, n.dmg * (Nt[o.type].plate || 1), { src: t, direct: !0 });
  this.events.push({ k: "lcgun", x: t.x, z: t.z, tx: o.x, tz: o.z, ty: o.alt, aim: t.aim });
};
/* ---------- Thợ Sửa và Trạm Sửa Chữa vá tường, lô cốt ---------- */
/* chỗ công sự hư nặng nhất trong tầm R của người thợ t: [vật, điểm ưu tiên, x, z] */
Ki.prototype.fortFix = function (t, R) {
  let b = null,
    bq = 9;
  for (let s of tgNear(this, t.x, t.z, R)) {
    if (s.prog < 1 || s.hp >= s.max) continue;
    let q = s.hp / s.max - (s === t.rep ? 0.3 : 0);
    q < bq && ((bq = q), (b = s));
  }
  for (let w of this.works) {
    if (w.type !== "lo_cot" || !(w.hp > 0) || w.hp >= w.max || w.prog < 1 || At(w.x - t.x, w.z - t.z) - w.r > R) continue;
    let q = w.hp / w.max - (w === t.rep ? 0.3 : 0) - 0.05;
    q < bq && ((bq = q), (b = w));
  }
  if (!b) return null;
  let p = b.type === "tuong" ? tgFoot(b, t.x, t.z) : [b.x, b.z];
  return [b, bq, p[0], p[1]];
};
/* thợ rảnh: chỗ công sự hư ngoài tầm mà tới gần được, đứng lại vẫn còn cách quái một quãng */
Ki.prototype.fortGo = function (t, R) {
  let b = null,
    bq = 1;
  for (let s of [...tgNear(this, t.x, t.z, R + 30), ...this.works.filter((w) => w.type === "lo_cot" && w.hp > 0 && At(w.x - t.x, w.z - t.z) - w.r < R + 30)]) {
    if (s.prog < 1 || s.hp / s.max >= bq || s.hp > s.max * 0.97) continue;
    let d = At(s.x - t.x, s.z - t.z) || 1,
      k = Math.min(1, (R * 0.6) / d);
    if (this.rtsNearFoe(s.x + (t.x - s.x) * k, s.z + (t.z - s.z) * k, 14)) continue;
    (bq = s.hp / s.max), (b = s);
  }
  return b;
};
/* Trạm Sửa Chữa: phần máu dành riêng cho tường, không chia bớt phần của quân và nhà */
Ki.prototype.tgMend = function (w, R) {
  let L = tgNear(this, w.x, w.z, R)
    .filter((s) => s.prog >= 1 && s.hp < s.max)
    .sort((a, b) => a.hp / a.max - b.hp / b.max)
    .slice(0, 3);
  for (let s of L) {
    s.hp = Math.min(s.max, s.hp + (TG.sta * ctK(this, "repairRate") * (this.logiLv.F02 ? 1.5 : 1) * this.weather.healK(s)) / L.length);
    this.events.push({ k: "heal", x: w.x, z: w.z, tx: s.x, tz: s.z });
  }
};
