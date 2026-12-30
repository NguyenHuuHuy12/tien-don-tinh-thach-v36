/**
 * Pháo Công Thành: phần mô phỏng (gắn thêm vào lớp trận đấu Ki).
 * Khi đứng yên: định vị kẻ địch xa nhất trong tầm (ưu tiên quái, sau mới tới ổ quái), quay tháp,
 * tích năng ee.cong_thanh.wind giây rồi bắn tia: mọi kẻ địch nằm trong dải rộng beamW, dài range
 * theo hướng nòng đều nhận dmg. Hồi chiêu rof giây. Đang di chuyển thì không bắn.
 */
Ki.prototype.stepSiege = function (n, i, dt, o) {
  let c = n.ct || (n.ct = { ph: 0, t: 0, tg: null, think: 0, shots: 0 });
  if (n.state === "move") {
    c.ph = 0;
    c.t = 0;
    c.tg = null;
    return !1;
  }
  n.anim += dt * 0.25;
  if (o) {
    c.ph = 0;
    c.t = 0;
    return !0;
  }
  if (c.ph === 0) {
    c.think -= dt;
    if (c.think <= 0) {
      c.think = 0.4;
      c.tg = this.ctFarthest(n);
    }
    let m = c.tg;
    if (!m || m.hp <= 0 || !this.canSee(m)) return !0;
    let a = Math.atan2(m.x - n.x, m.z - n.z);
    n.aim = Zn(n.aim, a, dt * 1.4);
    if (n.cd > 0 || Math.abs(uc(a - n.aim)) > 0.05) return !0;
    c.ph = 1;
    c.t = 0;
    this.events.push({ k: "ct_charge", x: n.x, z: n.z, id: n.id, T: i.wind });
    return !0;
  }
  c.t += dt;
  let m = c.tg;
  m && m.hp > 0 && (n.aim = Zn(n.aim, Math.atan2(m.x - n.x, m.z - n.z), dt * 0.6));
  if (c.t < i.wind) return !0;
  this.ctFire(n, i);
  c.ph = 0;
  c.t = 0;
  c.tg = null;
  c.shots++;
  n.cd = i.rof;
  n.fire = 1;
  return !0;
};
/* kẻ địch xa nhất trong tầm và trong tầm nhìn; ổ quái chỉ chọn khi không còn quái */
Ki.prototype.ctFarthest = function (n) {
  let R = this.rangeOf(n),
    best = null,
    bd = -1,
    den = null,
    dd = -1;
  for (let m of this.mons) {
    if (m.hp <= 0 || m.under || !this.canSee(m)) continue;
    let d = At(m.x - n.x, m.z - n.z) - m.r;
    if (d > R) continue;
    if (m.den) {
      d > dd && ((dd = d), (den = m));
      continue;
    }
    d > bd && ((bd = d), (best = m));
  }
  if (!best) return den;
  /* V56: trong những con thấy được, chọn hướng mà dải tia quét trúng nhiều máu quái nhất */
  let L = this.mons.filter((m) => m.hp > 0 && !m.under && !m.den && this.canSee(m) && At(m.x - n.x, m.z - n.z) - m.r <= R),
    H = ee[n.type].beamW / 2,
    k = Math.max(1, Math.floor(L.length / 24)),
    bs = 0;
  for (let i = 0; i < L.length; i += k) {
    let t = L[i],
      l = At(t.x - n.x, t.z - n.z) || 1,
      dx = (t.x - n.x) / l,
      dz = (t.z - n.z) / l,
      s = 0;
    for (let m of L) {
      let rx = m.x - n.x,
        rz = m.z - n.z;
      rx * dx + rz * dz > 0 && Math.abs(rx * dz - rz * dx) <= H + m.r && (s += Math.min(m.hp, ee[n.type].dmg));
    }
    s > bs && ((bs = s), (best = t));
  }
  return best;
};
/* bắn tia: dải thẳng rộng beamW, dài range, tính từ tâm xe theo hướng nòng */
Ki.prototype.ctFire = function (n, i) {
  let dx = Math.sin(n.aim),
    dz = Math.cos(n.aim),
    L = this.rangeOf(n),
    H = i.beamW / 2,
    dmg = i.dmg * this.mul(n.type, "dmg"),
    hit = 0,
    kill = 0;
  for (let m of this.mons) {
    if (m.hp <= 0) continue;
    let rx = m.x - n.x,
      rz = m.z - n.z,
      along = rx * dx + rz * dz;
    if (along < 0 || along > L + m.r) continue;
    if (Math.abs(rx * dz - rz * dx) > H + m.r) continue;
    if (this.damage(m, dmg, { src: n }) > 0) {
      hit++;
      m.hp <= 0 && kill++;
    }
  }
  n.ct.hit = hit;
  n.ct.kill = kill;
  this.events.push({ k: "ct_beam", x: n.x, z: n.z, aim: n.aim, len: L, w: i.beamW, id: n.id, hit });
};
