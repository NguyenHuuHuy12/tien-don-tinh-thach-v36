/**
 * Không quân phe người: T07 Typhon (yểm trợ mặt đất) và T21 Zephyr (hỏa lực tên lửa).
 * Bay thẳng qua mọi địa hình ở độ cao riêng, không dùng đường đi mặt đất. Lệnh di chuyển của người chơi đưa máy bay tới điểm
 * (dàn quanh điểm khi chọn nhiều chiếc); khi không có lệnh, máy bay giữ chỗ, tự tìm mục tiêu và tiến lên đánh trong 90 ô quanh chỗ đứng.
 *  - T07 TripleBurst (2,2 giây, hồi 3 giây tính từ lúc bắt đầu): chỉ đánh mục tiêu mặt đất. Xoay mũi về mục tiêu rồi bắn 12 viên
 *    từ 0,45 đến 1,55 giây (mỗi 0,1 giây), đạn tới sau 0,2 giây, 95 mỗi viên, lan 1,5 ô. Mục tiêu chết thì đổi mục tiêu trong tầm,
 *    không còn thì bỏ viên. Ưu tiên cụm quái nhỏ.
 *  - T21 MissileSalvo (3 giây, hồi 7,5 giây): đánh cả bay lẫn mặt đất. 6 tên lửa ở 0,60 / 0,85 / 1,10 / 1,35 / 1,60 / 1,85 giây
 *    luân phiên hai mạn, bay 0,75 giây, 480 mỗi quả, lan 6 ô chỉ trên tầng của mục tiêu (bay hoặc mặt đất).
 *    Ưu tiên quái bay hạng nặng, sau đó cụm quái mặt đất.
 * Mốc bắn chạy theo điều kiện thời gian trước < mốc ≤ thời gian mới; máy bay chết thì hủy các mốc còn lại, đạn đã phóng vẫn bay.
 * Quái chỉ đánh mặt đất (cận chiến) không đánh được máy bay; quái bay và quái bắn xa thì đánh được.
 * Kích thước hiển thị gấp 3 cỡ gốc (AC_SIZE, acBody trong models/air-models.js); máu, sát thương, tốc độ, tầm bắn, giá, bán kính trúng đòn
 * (r) giữ nguyên. Độ cao: bụng máy bay cách điểm đất cao nhất dưới thân "clear" ô, bay qua công trình thì nâng lên trên nóc.
 */
const AC = {
  typhon: { clear: 13, muz: [0.06, -0.57, 0.44], atk: "TripleBurst", dur: 2.2, ev: [0.45, 0.55, 0.65, 0.75, 0.85, 0.95, 1.05, 1.15, 1.25, 1.35, 1.45, 1.55], travel: 0.2, splash: 1.5, air: !1, gnd: !0 },
  zephyr: { clear: 19, muz: [0.2, -0.1, 0.25], atk: "MissileSalvo", dur: 3, ev: [0.6, 0.85, 1.1, 1.35, 1.6, 1.85], travel: 0.75, splash: 6, air: !0, gnd: !0 },
};
const AC_LEASH = 90;
var acAir = (m) => (m.alt || 0) > 5;
/* độ cao tuyệt đối cần bay: trên điểm đất cao nhất dưới thân, và trên nóc công trình, căn cứ, mỏ phụ ở dưới */
Ki.prototype.acHigh = function (n, A) {
  let B = acBody(n.type),
    T = this.terrain,
    c = Math.cos(n.yaw),
    s = Math.sin(n.yaw),
    R = Math.max(B.hx, B.hz) * 0.8,
    g = T.at(n.x, n.z),
    top = -1e9,
    /* đang bay thì nhìn trước thêm 40 ô theo hướng bay để kịp nâng lên trước khi tới vách */
    far = B.hz + (n.walking > 0 || n.acDest ? 40 : 0),
    over = (x, z, r, h) => At(x - n.x, z - n.z) < R + r && (top = Math.max(top, T.at(x, z) + h + 3));
  for (let u = -1; u <= 1; u += 0.5)
    for (let v = -B.hz; v <= far; v += 5) g = Math.max(g, T.at(n.x + u * B.hx * c + v * s, n.z + v * c - u * B.hx * s));
  for (let w of this.works) over(w.x, w.z, w.r, oe[w.type].h || 12);
  for (let b of this.bases) b.hp > 0 && b.state !== "flying" && over(b.x, b.z, kn, 11.5 + 18.5 * (kn / (8 * _i)));
  for (let m of this.mines) over(m.x, m.z, 6, 16.5);
  return Math.max(g + A.clear, top) + B.hy;
};
/* điểm đầu nòng trên bản đồ: p = [ngang, cao, dọc] theo đơn vị mô hình; trả về [x, z, độ cao so với mặt đất tại đó] */
Ki.prototype.acMuz = function (n, p) {
  let k = acBody(n.type).k,
    c = Math.cos(n.yaw),
    s = Math.sin(n.yaw),
    x = n.x + (p[0] * c + p[2] * s) * k,
    z = n.z + (p[2] * c - p[0] * s) * k;
  return [x, z, this.terrain.at(n.x, n.z) + n.alt + p[1] * k - this.terrain.at(x, z)];
};
/* chọn mục tiêu */
Ki.prototype.acPick = function (n, K, A, R) {
  let best = null,
    bs = 1e9;
  this.mhash.each(n.x, n.z, R + 12, (m) => {
    if (m.hp <= 0 || m.under || !this.canSee(m)) return;
    let air = acAir(m);
    if (air ? !A.air : !A.gnd) return;
    let d = At(m.x - n.x, m.z - n.z) - m.r;
    if (d > R) return;
    let N = Nt[m.type],
      c = 0;
    this.mhash.each(m.x, m.z, 9, (q) => q.hp > 0 && acAir(q) === air && At(q.x - m.x, q.z - m.z) < (n.type === "typhon" ? 6 : 8) && c++);
    let s =
      n.type === "typhon"
        ? d * 0.05 - c * 3 + (N.big || N.boss ? 6 : 0)
        : air && (N.special || N.boss || m.max >= 3000)
          ? -1e4 - m.max * 0.001 + d * 0.01
          : d * 0.02 - c * 4 - Math.min(20, m.hp / 2000);
    /* ổ quái: bắn khi có lệnh đánh ổ, còn không thì chỉ khi không còn mục tiêu nào khác */
    m.den ? (s = n.foc === m.id ? -500 : 5e3 + d) : n.foc === m.id && (s = -2e4);
    s < bs && ((bs = s), (best = m));
  });
  return best;
};
Ki.prototype.acStep = function (n, K, t) {
  let A = AC[n.type],
    l = n.x,
    u = n.z,
    y0 = n.yaw;
  if (n.hp <= 0) return void (n.ac = null);
  /* độ cao tuyệt đối đổi từ từ nên bay qua vách không bị giật; alt là phần so với mặt đất ngay bên dưới */
  n.acY === void 0 && ((n.acY = this.terrain.at(n.x, n.z) + Math.max(n.alt || 0, acBody(n.type).hy + 1)), (n.acYT = this.acHigh(n, A)));
  n.acY += (n.acYT - n.acY) * Math.min(1, t * (n.acYT > n.acY ? 1.8 : 0.9));
  n.cd > 0 && (n.cd -= t);
  n.hit > 0 && (n.hit -= t);
  n.fire > 0 && (n.fire -= t);
  n.acPost || (n.acPost = [n.x, n.z]);
  let sp = K.speed * this.mul(n.type, "spd") * t,
    Z = n.ac;
  if (Z) {
    let t0 = Z.t;
    Z.t += t;
    A.ev.forEach((m, i) => t0 < m && Z.t >= m && this.acShot(n, K, A, Z, i));
    Z.t >= A.dur && (n.ac = null);
  }
  if (((n.think -= t), n.think <= 0)) (n.think = 0.3), (n.target = this.acPick(n, K, A, K.sight)), (n.acYT = this.acHigh(n, A));
  let tg = n.target;
  tg && (tg.hp <= 0 || tg.under || n.mute) && (tg = n.target = null);
  if (n.acDest) {
    /* lệnh di chuyển: bay thẳng tới điểm */
    let dx = n.acDest[0] - n.x,
      dz = n.acDest[1] - n.z,
      d = At(dx, dz);
    if (d < 1.5) ((n.acPost = n.acDest), (n.acDest = null), (n.state = "idle"));
    else {
      let k = Math.min(d, sp);
      ((n.x += (dx / d) * k), (n.z += (dz / d) * k), Z || (n.yaw = Zn(n.yaw, Math.atan2(dx, dz), t * 2.2)), (n.state = "move"));
    }
  } else if (tg && !Z) {
    let dx = tg.x - n.x,
      dz = tg.z - n.z,
      d = At(dx, dz) - tg.r,
      want = Math.atan2(dx, dz);
    n.yaw = Zn(n.yaw, want, t * 2.4);
    if (d > K.range * 0.9 && !n.still && At(n.x - n.acPost[0], n.z - n.acPost[1]) < AC_LEASH) {
      let k = Math.min(sp, d - K.range * 0.8);
      ((n.x += (dx / (d + tg.r)) * k), (n.z += (dz / (d + tg.r)) * k));
    } else if (d <= K.range && n.cd <= 0 && Math.abs(uc(want - n.yaw)) < 0.25) {
      n.ac = { t: 0, u: tg, side: 0 };
      n.cd = K.rof;
    }
  } else if (!Z) {
    /* không có việc: về chỗ đứng */
    let dx = n.acPost[0] - n.x,
      dz = n.acPost[1] - n.z,
      d = At(dx, dz);
    d > 2 && ((n.x += (dx / d) * Math.min(d, sp * 0.8)), (n.z += (dz / d) * Math.min(d, sp * 0.8)), (n.yaw = Zn(n.yaw, Math.atan2(dx, dz), t * 2)));
  } else if (Z.u && Z.u.hp > 0) n.yaw = Zn(n.yaw, Math.atan2(Z.u.x - n.x, Z.u.z - n.z), t * 2);
  /* giãn cách giữa các máy bay theo kích thước thân */
  for (let q of this.defs) {
    if (q === n || q.hp <= 0 || !ee[q.type].aircraft) continue;
    let dx = n.x - q.x,
      dz = n.z - q.z,
      d = At(dx, dz),
      D = 0.42 * (acBody(n.type).size + acBody(q.type).size);
    if (d >= D) continue;
    d < 0.01 && ((dx = Math.cos(n.id)), (dz = Math.sin(n.id)), (d = 1));
    let k = ((D - d) * Math.min(0.5, t * 0.9)) / d;
    ((n.x += dx * k), (n.z += dz * k), n.acDest || (n.acPost = [n.acPost[0] + dx * k, n.acPost[1] + dz * k]));
  }
  n.x = Math.max(4, Math.min(this.data.w - 4, n.x));
  n.z = Math.max(4, Math.min(this.data.h - 4, n.z));
  n.alt = n.acY - this.terrain.at(n.x, n.z);
  n.aim = n.yaw;
  n.lx = n.x;
  n.lz = n.z;
  /* nghiêng theo hướng rẽ (cho hoạt ảnh BankLeft / BankRight) */
  let turn = uc(n.yaw - y0) / Math.max(t, 1e-3);
  n.acBank = (n.acBank || 0) + (Math.max(-1, Math.min(1, turn / 0.9)) - (n.acBank || 0)) * Math.min(1, t * 4);
  n.walking = At(n.x - l, n.z - u) > 0.05 * t ? 0.2 : 0;
  n.anim = (n.anim || 0) + t / 2;
};
Ki.prototype.acShot = function (n, K, A, Z, i) {
  let tg = Z.u;
  if (!(tg && tg.hp > 0 && !tg.under && At(tg.x - n.x, tg.z - n.z) - tg.r <= K.range + 4)) {
    tg = Z.u = this.acPick(n, K, A, K.range);
    if (!tg) return;
  }
  let air = acAir(tg),
    dmg = K.dmg * this.mul(n.type, "dmg");
  if (n.type === "typhon") {
    /* ba nòng dưới mũi, bắn luân phiên */
    let [sx, sz, sy] = this.acMuz(n, [A.muz[0] * ((i % 3) - 1), A.muz[1], A.muz[2]]);
    this.shells.push(mkShell({
      kind: "tank",
      sx,
      sz,
      sy,
      tx: tg.x + (this.rnd() - 0.5) * 1.5,
      tz: tg.z + (this.rnd() - 0.5) * 1.5,
      t: 0,
      T: A.travel,
      dmg,
      splash: A.splash,
      arc: 0,
      src: n,
    }));
    n.fire = 0.12;
    i % 3 === 0 && this.events.push({ k: "ac_gun", x: n.x, z: n.z, id: n.id });
  } else {
    let [sx, sz, sy] = this.acMuz(n, [A.muz[0] * (i % 2 ? 1 : -1), A.muz[1], A.muz[2]]);
    this.shells.push(mkShell({
      kind: "rocket",
      sx,
      sz,
      sy,
      /* mục tiêu bay: tên lửa bay tới đúng độ cao của nó */
      ty: air ? (tg.alt || 0) + (Nt[tg.type].h || 6) * 0.4 : 0,
      tx: tg.x + (tg.vx || 0) * A.travel,
      tz: tg.z + (tg.vz || 0) * A.travel,
      t: 0,
      T: A.travel,
      dmg,
      splash: A.splash,
      arc: 2,
      src: n,
      layer: air ? "air" : "ground",
    }));
    n.fire = 0.3;
  }
};
/* lệnh di chuyển cho máy bay: bay thẳng, dàn quanh điểm; phần còn lại đi theo lệnh mặt đất như cũ */
{
  let ord = Ki.prototype.order;
  Ki.prototype.order = function (t, e, n) {
    let air = this.defs.filter((h) => t.has(h.id) && ee[h.type]?.aircraft);
    if (!air.length) return ord.call(this, t, e, n);
    /* dàn xoắn ốc, khoảng cách theo chiếc lớn nhất trong nhóm */
    let D = Math.max(...air.map((h) => acBody(h.type).size)) * 0.95;
    air.forEach((h, k) => {
      let a = k * 2.4,
        r = D * Math.sqrt(k);
      h.acDest = [e + Math.cos(a) * r, n + Math.sin(a) * r];
      h.state = "move";
      h.ac = null;
    });
    let rest = new Set([...t].filter((id) => !air.some((h) => h.id === id)));
    rest.size && ord.call(this, rest, e, n);
    return !0;
  };
}
