/**
 * Giao tranh áp sát (V51): lính giáp nặng đánh như đội xung kích, không chỉ đứng bắn.
 *  - Đòn giáp lá cà: quái đi bộ lọt vào sát người thì đập báng súng, đạp bật ra rồi bắn tiếp. Pháo Thủ Nặng quét cả khẩu súng quay nòng.
 *  - Tiến công luân phiên: lệnh Tiến công tới thì mỗi tổ chia hai nửa, nửa này bắn ghìm, nửa kia bước lên, rồi đổi; dừng khi đủ gần.
 *  - Xung phong: Praetor thấy địch ở tầm vừa thì lao tới, chạm địch thì hất văng cả cụm; Inferno chạy theo sát.
 * Chỉ dùng thời gian trận và số thứ tự của quân nên hai máy chạy cùng lệnh ra cùng kết quả.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const GT_CFG = {
  /* dmg: sát thương một đòn (chưa nhân nâng cấp, cấp); cd: giây giữa hai đòn; day: đẩy lùi bao nhiêu ô; choang: giây khựng; quet: đánh lan trong bán kính này */
  danh: {
    xa_thu: { dmg: 220, cd: 2.4, day: 3.2, choang: 0.35 },
    ban_tia: { dmg: 200, cd: 2.8, day: 3.2, choang: 0.35 },
    ong_phong: { dmg: 240, cd: 2.6, day: 3.4, choang: 0.4 },
    cong_binh: { dmg: 220, cd: 2.6, day: 3.2, choang: 0.35 },
    phao_thu: { dmg: 420, cd: 3.2, day: 5, choang: 0.5, quet: 5 },
  },
  tam: 3.2, // mép người tới mép quái gần hơn chừng này thì đánh
  xet: 0.25, // giây giữa hai lần tìm quái sát người
  vung: 0.5, // giây một đòn chiếm tay, trong lúc đó không bắn
  cham: 0.2, // giây từ lúc vung tới lúc trúng
  /* xung phong của Tổ Hợp SM. tu, den: khoảng cách bắt đầu; k: nhân tốc độ; dai: lao tối đa bao lâu; cd: giây hồi; r, dmg, day, choang: cú chạm (dmg còn nhân SM_DMG_K như mọi đòn của tổ) */
  xung: { tu: 12, den: 44, k: 1.6, dai: 1.7, cd: 9, r: 8, dmg: 3600, day: 6, choang: 0.7 },
  /* tiến công luân phiên. nhip: giây mỗi lượt; buoc: ô bước lên mỗi lượt; gan: tiến tới còn bao nhiêu phần tầm bắn; ep: quái gần hơn chừng này thì đứng lại bắn */
  luan: { nhip: 2.2, buoc: 6.5, ep: 17, gan: { xa_thu: 0.6, ong_phong: 0.72, phao_thu: 0.58 } },
};
const gtLon = (m) => {
  let N = Nt[m.type];
  return !!(N.big || N.boss || N.titan || N.special || N.legion || m.den);
};
/* hất quái nhỏ ra xa điểm (x, z): từng nấc một ô, vướng thì dừng ở đó */
Ki.prototype.gtDay = function (m, x, z, s, choang) {
  if (gtLon(m) || m.alt > 5 || m.under) return;
  let dx = m.x - x,
    dz = m.z - z,
    l = At(dx, dz) || 1,
    c = m.cls && !(m.squeeze > 0) && this.map.ok(m.x, m.z, m.cls) ? m.cls : 0;
  (dx /= l), (dz /= l);
  for (let q = s; q > 0; q -= 1) {
    let b = Math.min(1, q),
      nx = m.x + dx * b,
      nz = m.z + dz * b;
    if (!this.map.ok(nx, nz, c)) break;
    (m.x = nx), (m.z = nz);
  }
  m.stunU = Math.max(m.stunU || 0, this.time + choang);
};
/* mỗi bước của lính: đang vung thì trả về true (không bắn); quái sát người và đã hồi đòn thì vung */
Ki.prototype.gtDanh = function (d, dt) {
  let K = GT_CFG.danh[d.type],
    T = this.time;
  if (!K || d.lc || d.lift) return !1;
  if (d.mlT > 0) {
    let cu = d.mlT;
    d.mlT -= dt;
    let moc = GT_CFG.vung - GT_CFG.cham;
    if (cu > moc && d.mlT <= moc) this.gtTrung(d, K);
    return d.mlT > 0;
  }
  if (d.mlU > T) return !1;
  let best = null,
    bd = GT_CFG.tam;
  this.mhash.each(d.x, d.z, d.r + GT_CFG.tam + 10, (m) => {
    if (m.hp <= 0 || m.alt > 5 || m.under || m.den) return;
    let q = At(m.x - d.x, m.z - d.z) - m.r - d.r;
    q < bd && ((bd = q), (best = m));
  });
  if (!best) return (d.mlU = T + GT_CFG.xet), !1;
  d.mlU = T + K.cd + (d.id % 5) * 0.08;
  d.mlT = GT_CFG.vung;
  d.mlM = best;
  d.mlA = T;
  d.aim = Math.atan2(best.x - d.x, best.z - d.z);
  d.state === "move" || (d.yaw = d.aim);
  return !0;
};
/* lúc báng súng chạm quái */
Ki.prototype.gtTrung = function (d, K) {
  let m = d.mlM;
  d.mlM = null;
  if (!m || m.hp <= 0 || m.under || At(m.x - d.x, m.z - d.z) - m.r - d.r > GT_CFG.tam + 2.5) return;
  let k = this.mul(d.type, "dmg"),
    hit = (q, f) => {
      this.damage(q, K.dmg * f * k * (Nt[q.type].plate || 1), { src: d, direct: !0 });
      q.hp > 0 && this.gtDay(q, d.x, d.z, K.day, K.choang);
    },
    x = m.x,
    z = m.z;
  hit(m, 1);
  K.quet &&
    this.mhash.each(x, z, K.quet + 6, (q) => {
      q !== m && q.hp > 0 && !(q.alt > 5) && !q.under && !q.den && At(q.x - x, q.z - z) - q.r < K.quet && hit(q, 0.6);
    });
  this.events.push({ k: "mlee", id: d.id, type: d.type, x: d.x, z: d.z, yaw: d.aim, tx: x, tz: z, r: m.r });
};
/* Praetor lao vào địch m, dừng cách keep: trả về hệ số tốc độ của bước này */
Ki.prototype.gtXung = function (n, m, keep) {
  let X = GT_CFG.xung,
    T = this.time,
    d = At(m.x - n.x, m.z - n.z) - m.r - n.r;
  if (n.xpU > T) {
    if (d <= Math.max(3, keep - m.r - n.r + 1.5)) return this.gtCham(n, m), 1;
    return X.k;
  }
  if (n.xpC > T || n.still || d < X.tu || d > X.den || !this.smClear(n.x, n.z, m.x, m.z)) return 1;
  n.xpU = T + X.dai;
  n.xpC = T + X.cd;
  this.events.push({ k: "xung", id: n.id, type: n.type, x: n.x, z: n.z, tx: m.x, tz: m.z });
  return X.k;
};
/* con gần nhất trong tầm va chạm */
Ki.prototype.gtChamGan = function (n) {
  let m = null,
    bd = PRK.reach + 5;
  this.mhash.each(n.x, n.z, bd + 12, (q) => {
    if (q.hp <= 0 || q.alt > 5 || q.under || q.den) return;
    let e = At(q.x - n.x, q.z - n.z) - q.r;
    e < bd && ((bd = e), (m = q));
  });
  n.xpU = 0;
  m && this.gtCham(n, m);
};
Ki.prototype.gtCham = function (n, m) {
  let X = GT_CFG.xung,
    x = m.x,
    z = m.z;
  n.xpU = 0;
  this.mhash.each(x, z, X.r + 10, (q) => {
    if (q.hp <= 0 || q.alt > 5 || q.under || q.den || At(q.x - x, q.z - z) - q.r > X.r) return;
    this.damage(q, X.dmg * this.mul(n.type, "dmg") * (q === m ? 1 : 0.6), { src: n, direct: !0 });
    q.hp > 0 && this.gtDay(q, n.x, n.z, X.day, X.choang);
  });
  this.events.push({ k: "xungno", id: n.id, x: n.x + (x - n.x) * 0.65, z: n.z + (z - n.z) * 0.65, yaw: Math.atan2(x - n.x, z - n.z), r: X.r });
};
/* lệnh Tiến công tới, đang giao chiến: lính của mỗi tổ thay nhau bước lên. hot: [[quân, quái nó đang nhắm]…]. Trả về true nếu d đang bước lên theo lượt (đừng bắt nó dừng) */
Ki.prototype.gtTien = function (d, m) {
  let L = GT_CFG.luan,
    gan = L.gan[d.type],
    T = this.time;
  if (!gan || d.lc || d.still || d.fall || m.den || m.alt > 5) return !1;
  let dx = m.x - d.x,
    dz = m.z - d.z,
    l = At(dx, dz) || 1,
    e = l - m.r - d.r,
    du = e - Math.max(L.ep, this.rangeOf(d) * gan);
  if (d.gtU > T) return e > L.ep;
  if (du < 1.5 || d.state === "move" || ((Math.floor(T / L.nhip) + d.id) & 1) === 0) return !1;
  /* vướng đá, vách thì bước ngắn hơn; vẫn vướng thì đứng bắn */
  let s = Math.min(L.buoc, du),
    x,
    z;
  for (; ; s *= 0.5) {
    if (s < 1.5) return !1;
    x = d.x + (dx / l) * s;
    z = d.z + (dz / l) * s;
    if (this.map.ok(x, z, d.cls) && this.map.line(d.x, d.z, x, z, d.cls)) break;
  }
  /* đoạn ngắn và thông: đi thẳng, không cần tính bản đồ dẫn đường */
  this.rtsWalk(d, [x, z], { x, z });
  d.atO = !0;
  d.gtU = T + L.nhip;
  return !0;
};
