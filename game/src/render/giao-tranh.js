/**
 * Hình của giao tranh nặng tay (V51): đạn nổ hạng nặng bay thật từ nòng tới đích, vỏ đạn rơi, quái trúng đạn khựng lại,
 * xác văng theo hướng đòn, lăn, nằm lại rồi mới chìm xuống đất; con lớn đổ gục; lính ngã xuống chứ không nổ như xe; đòn báng súng; cú xung phong.
 * CHỈ LÀ HÌNH: không ghi gì vào quân, quái, trận đấu; ngẫu nhiên lấy từ ft() của phần vẽ.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const GTV = {
  toc: 300, // ô/giây của viên đạn nổ
  xac: 56, // số xác nằm lại nhiều nhất; con mới tới thì con cũ nhất chìm sớm
  nam: [5, 8], // giây nằm lại (con nhỏ)
  namTo: [8, 11], // con lớn
  chim: 1.6, // giây chìm xuống đất
  roi: 46, // gia tốc rơi, cùng số với tia lửa
  linh: 40, // số lính ngã còn hiện nhiều nhất
};
const GT_M = new Kt(),
  GT_N = new Kt(),
  GT_V = new nt(),
  GT_S = new nt(),
  GT_Q = new an(),
  GT_Q2 = new an(),
  GT_Y = new nt(0, 1, 0);

/* ---------- đạn ---------- */
/* một viên đạn nổ bay từ a tới b. to: cỡ; mau: màu vệt; trung: việc lúc chạm */
Gf.prototype.gtDan = function (a, b, to, mau, trung) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1,
    life = d / GTV.toc;
  this.fx.push({ k: 3, a, b, w: to, d, life, t: 0, color: mau, trung });
};
/* vẽ một viên đang bay (vòng fx của renderer.js gọi). Trả về true khi đã chạm đích */
Gf.prototype.gtBay = function (M, ve) {
  const k = Math.min(1, M.t / M.life),
    dai = Math.min(0.9, 11 / M.d),
    q = Math.max(0, k - dai),
    P = (t) => [M.a[0] + (M.b[0] - M.a[0]) * t, M.a[1] + (M.b[1] - M.a[1]) * t, M.a[2] + (M.b[2] - M.a[2]) * t];
  ve(P(q), P(k), M.w);
  if (k >= 1 && M.trung) M.trung(), (M.trung = null);
};
const GT_DAN = new Lt(16752696).multiplyScalar(3.4),
  GT_DONG = [13214790, 9068588];
/* chỗ đạn chạm: chớp, tia lửa, dịch quái bắn ra */
Gf.prototype.gtCham = function (p, to, a) {
  this.flash1(p[0], p[1], p[2], 2.6 * to, [5, 2.6, 0.7], 0.06);
  this.sparks(p[0], p[1], p[2], 2, 13 * to, [4, 1.9, 0.6], 0.6, 0.28);
  if (ft() < 0.45) this.sparks(p[0], p[1], p[2], 2, 9 * to, [1.5, 0.35, 1.5], 0.95 * to, 0.45);
  if (ft() < 0.3) this.puff(p[0], p[1], p[2], 0.8 * to, 3 * to, 0.5, 0.3, 0.5, Math.sin(a) * 5, 2.5, Math.cos(a) * 5);
};
/* vỏ đạn bật sang phải súng */
Gf.prototype.gtVo = function (p, a, to) {
  if (this.zoom < 6) return;
  const c = Math.cos(a),
    s = Math.sin(a),
    v = 6 + ft() * 5;
  this.debris.emit(p[0] - s * 2.4, p[1] - 0.3, p[2] - c * 2.4, -c * v + s * (ft() - 0.5) * 3, 7 + ft() * 5, s * v + c * (ft() - 0.5) * 3, to, GT_DONG[(ft() * 2) | 0], 1.1);
};
Gf.prototype.gtBan = function (t, nang) {
  const yaw = nang ? t.aim : Math.atan2(t.tx - t.x, t.tz - t.z),
    l = lmDiem(this, nang ? LM_NONG.phao_thu : LM_NONG.xa_thu, t.x, t.z, yaw),
    xoe = nang ? 3 : 1.6,
    day = this.fx.length > 900;
  this.flash1(...l, nang ? 6 : 3.1, [5, 2.6, 0.65], 0.066);
  ft() < (nang ? 0.3 : 0.22) && this.puff(l[0], l[1], l[2], 0.8, nang ? 3.8 : 2.8, 0.6, 0.42, 0.34, Math.sin(yaw) * 5, 1.5, Math.cos(yaw) * 5);
  this.gtVo(l, yaw, nang ? 0.2 : 0.15);
  for (let i = 0; i < (nang ? 2 : 1); i++) {
    const u = [t.tx + (ft() - 0.5) * xoe, this.heightAt(t.tx, t.tz) + 1.7 + (t.ty || 0), t.tz + (ft() - 0.5) * xoe];
    if (day) this.beam(l, u, 0.2, 0.07, 16753200, 3);
    else this.gtDan(l, u, nang ? 0.3 : 0.27, GT_DAN, () => this.gtCham(u, nang ? 1.15 : 1, yaw));
  }
};

/* ---------- đòn giáp lá cà, xung phong ---------- */
Gf.prototype.gtEv = function (t) {
  const e = (x, z) => this.heightAt(x, z);
  switch (t.k) {
    case "mlee": {
      const to = t.type === "phao_thu" ? 1.8 : 1,
        a = t.yaw,
        x = t.tx - Math.sin(a) * t.r * 0.7,
        z = t.tz - Math.cos(a) * t.r * 0.7,
        y = e(x, z) + 2.4;
      this.flash1(x, y, z, 3.4 * to, [4, 3, 1.8], 0.07);
      this.sparks(x, y, z, 7 * to, 16 * to, [4, 2.2, 0.9], 0.75, 0.32);
      this.sparks(x, y, z, 5 * to, 13 * to, [1.6, 0.4, 1.7], 1.05, 0.45);
      this.puff(x, e(x, z) + 0.8, z, 1.2 * to, 4.2 * to, 0.6, 0.34, 0.5, Math.sin(a) * 9, 1.4, Math.cos(a) * 9);
      to > 1 && this.dustRing(x, z, 3.4, 8);
      return !0;
    }
    case "xung":
      this.dustRing(t.x, t.z, 5, 11);
      this.chunks_(t.x, t.z, 5, 11, 0.4, [4867688, 2894404]);
      return !0;
    case "xungno": {
      const y = e(t.x, t.z) + 2.5,
        a = t.yaw;
      this.flash1(t.x, y, t.z, 15, [2.4, 3.4, 5], 0.13);
      this.ring(t.x, t.z, 1, t.r * 1.5, 0.36, 12442623, 1.5);
      this.dustRing(t.x, t.z, t.r * 0.8, 16);
      this.sparks(t.x, y, t.z, 18, 26, [3.4, 3, 2.4], 1, 0.45);
      this.chunks_(t.x, t.z, 12, 18, 0.55, [4867688, 2894404, 6957672]);
      for (let i = 0; i < 6; i++) this.puff(t.x, y - 1.5, t.z, 2, 8, 0.9, 0.36, 0.6, Math.sin(a + (i - 2.5) * 0.3) * 18, 2, Math.cos(a + (i - 2.5) * 0.3) * 18);
      this.jolt(t.x, t.z, 0.8);
      return !0;
    }
  }
  return !1;
};

/* ---------- xác quái ---------- */
/* độ cao tâm thân (ô bản đồ) đo một lần từ hộp bao của mô hình */
const gtTam = (b) => b.gtTam || (b.gtTam = b.box ? Math.max(0.4, ((b.box.max.y + b.box.min.y) / 2) * b.scale) : 1.5);
/* loài còn dùng cách biến mất cũ: quái bay có clip Death, ổ quái (công trình) */
const gtRieng = (k) => !!(Nt[k]?.fa || Nt[k]?.den);
Gf.prototype.gtXac = function (t) {
  const N = Nt[t.type],
    c = { ...t, t: 0 };
  if (!gtRieng(t.type)) {
    const to = !!(N.big || N.boss || N.titan || N.special),
      co = t.kx === t.kx;
    let dx = co ? t.x - t.kx : Math.sin(t.yaw + Math.PI),
      dz = co ? t.z - t.kz : Math.cos(t.yaw + Math.PI),
      l = Math.hypot(dx, dz);
    if (l < 0.05) (dx = ft() - 0.5), (dz = ft() - 0.5), (l = Math.hypot(dx, dz) || 1);
    dx /= l;
    dz /= l;
    const g = (ft() - 0.5) * (to ? 0.5 : 0.8),
      a = Math.cos(g),
      b = Math.sin(g),
      m = Math.min(1.6, t.kd || 0.2),
      nhe = Math.min(1, 2.4 / Math.max(1, t.r));
    c.to = to;
    c.dx = dx * a - dz * b;
    c.dz = dx * b + dz * a;
    c.v = to ? 0 : (7 + 20 * m) * nhe;
    c.vy = to ? 0 : (6 + 13 * m) * nhe;
    c.h = Math.max(0, t.alt || 0);
    c.goc = 0;
    /* quay quanh trục nằm ngang, đổ về phía văng; con nhỏ lật ngửa hẳn, con lớn đổ gục nghiêng người */
    c.dich = to ? 1.25 + ft() * 0.2 : Math.PI * (ft() < 0.3 ? 3 : 1) * (0.92 + ft() * 0.16);
    c.lan = to ? 0 : c.dich * (1.9 + m);
    c.nam = to ? GTV.namTo[0] + ft() * (GTV.namTo[1] - GTV.namTo[0]) : GTV.nam[0] + ft() * (GTV.nam[1] - GTV.nam[0]);
    c.pha = ft();
    c.roi = 0;
    c.dap = 0;
  }
  this.corpses.push(c);
  let n = 0;
  for (let i = this.corpses.length - 1; i >= 0; i--) {
    const q = this.corpses[i];
    if (q.dich !== void 0 && ++n > GTV.xac && q.nam > q.t) q.nam = q.t;
  }
};
/* bước rơi, lăn của một xác rồi đẩy vào lô vẽ. Trả về false khi đã chìm hết */
Gf.prototype.gtVeXac = function (c, e, terr, trong) {
  const b = this.baked[c.type];
  c.t += e;
  if (c.t > c.nam + GTV.chim) return !1;
  const tam = gtTam(b),
    X = Math.min(e, 0.1);
  if (c.to) {
    /* đổ gục: chậm rồi nhanh dần, chạm đất thì tung bụi, rung màn hình */
    if (c.goc < c.dich) {
      c.lan += (0.5 + 5.5 * Math.sin(Math.min(1.5, c.goc + 0.08))) * X;
      c.goc = Math.min(c.dich, c.goc + c.lan * X);
      c.goc >= c.dich && ((c.x += 0), this.dustRing(c.x + c.dx * tam, c.z + c.dz * tam, c.r * 0.9, 14), this.jolt(c.x, c.z, Math.min(1, c.r * 0.08)));
    }
    c.h > 0 && (c.h = Math.max(0, c.h - (c.roi += GTV.roi * X) * X));
  } else if (c.v > 0.05 || c.h > 0 || c.goc < c.dich) {
    const o = c.h > 0 || c.vy > 0;
    c.x += c.dx * c.v * X;
    c.z += c.dz * c.v * X;
    if (o) {
      c.vy -= GTV.roi * X;
      c.h += c.vy * X;
      if (c.h <= 0) {
        /* chạm đất: nảy một lần rồi trượt */
        c.h = 0;
        c.vy = c.dap++ || c.vy > -7 ? 0 : -c.vy * 0.28;
        c.v *= 0.55;
        c.dap === 1 && this.zoom > 6 && trong(c.x, c.z) && this.puff(c.x, terr.at(c.x, c.z) + 0.6, c.z, c.r * 0.5, c.r * 1.7, 0.6, 0.3, 0.42, c.dx * 4, 1, c.dz * 4);
      }
    } else c.v *= Math.exp(-7 * X);
    c.goc = Math.min(c.dich, c.goc + c.lan * X);
  }
  const R = this.rig[c.type];
  if (!trong(c.x, c.z, c.to ? c.r * 2 : 0) || R.n >= R.cap) return !0;
  const s = b.scale,
    chim = Math.max(0, (c.t - c.nam) / GTV.chim),
    y = terr.at(c.x, c.z) + vucHinh(c.x, c.z);
  /* trục quay nằm ngang, vuông góc hướng văng */
  GT_Q.setFromAxisAngle(GT_V.set(c.dz, 0, -c.dx), c.goc);
  GT_Q2.setFromAxisAngle(GT_Y, c.yaw);
  GT_Q.multiply(GT_Q2);
  if (c.to) {
    /* quay quanh mép chân phía đổ */
    const m = c.r * 0.55,
      sn = Math.sin(c.goc),
      cs = Math.cos(c.goc),
      /* gốc mô hình nằm cách mép chân -m theo hướng văng */
      X0 = -m * cs,
      Y0 = m * sn;
    GT_M.compose(GT_V.set(c.x + c.dx * (m + X0), y + c.h + Y0 * 0.6 - chim * c.r * 1.7, c.z + c.dz * (m + X0)), GT_Q, GT_S.setScalar(s));
  } else {
    /* quay quanh tâm thân; nằm xuống thì tâm thấp hơn lúc đứng */
    const nam = Math.min(1, c.goc / c.dich),
      cao = tam * (1 - 0.22 * nam) + c.h - chim * tam * 2.4;
    GT_V.set(0, -tam, 0).applyQuaternion(GT_Q);
    GT_M.compose(GT_S.set(c.x + GT_V.x, y + cao + GT_V.y, c.z + GT_V.z), GT_Q, GT_V.setScalar(s));
  }
  R.push(GT_M, "idle", c.pha);
  /* xác tắt viền sáng: nhìn là biết con nào còn sống. Xác luôn xếp sau con sống trong lô vẽ */
  R.noMask++;
  this.gtTat.add(c.type);
  return !0;
};

/* ---------- lính ngã ---------- */
Gf.prototype.gtNga = function (t) {
  const b = this.baked[t.type],
    y = this.heightAt(t.x, t.z);
  if (!b || !b.clips.nga) return !1;
  const L = this.gtLinh || (this.gtLinh = []);
  for (let i = 0; i <= L.length - GTV.linh; i++) L[i].nam = Math.min(L[i].nam, L[i].t);
  L.push({ type: t.type, x: t.x, z: t.z, yaw: t.yaw, sau: ft() < 0.72 ? -1 : 1, lech: (ft() - 0.5) * 0.7, t: 0, nam: 7 + ft() * 2, no: t.type === "phao_thu" ? 0.75 : 0, dap: 0, day: 2 + ft() * 3 });
  /* phát trúng cuối: tia lửa từ giáp, một cụm khói, không nổ tung */
  this.flash1(t.x, y + 5, t.z, 5, [4, 2.2, 0.9], 0.08);
  this.sparks(t.x, y + 5, t.z, 12, 17, [4, 2, 0.7], 0.85, 0.4);
  this.chunks_(t.x, t.z, 4, 11, 0.32, [8161694, 4410460, 1514017]);
  for (let i = 0; i < 3; i++) this.puff(t.x, y + 4, t.z, 1.4, 4.6, 1 + ft() * 0.6, 0.24, 0.45, (ft() - 0.5) * 3, 3, (ft() - 0.5) * 3, 0.1 * i);
  return !0;
};
/* ngã: đầu gối khuỵu trong 0,25 giây đầu (clip "nga"), rồi cả người đổ ngửa hoặc đổ sấp, nảy nhẹ, nằm lại */
const gtDo = (t) => {
  const k = Math.max(0, t - 0.16) / 0.52;
  if (k < 1) return k * k * (0.55 + 0.45 * k);
  const q = (k - 1) / 0.35;
  return q < 1 ? 1 - 0.055 * Math.sin(Math.PI * q) : 1;
};
Gf.prototype.gtVeLinh = function (e, terr, trong) {
  const L = this.gtLinh;
  if (!L || !L.length) return;
  for (const c of L) {
    c.t += e;
    const b = this.baked[c.type],
      R = this.rig[c.type],
      k = gtDo(c.t),
      s = b.scale,
      a = c.yaw + c.lech * k,
      hx = Math.sin(a) * c.sau,
      hz = Math.cos(a) * c.sau;
    if (k < 1 && c.t < 0.7) (c.x += hx * c.day * e), (c.z += hz * c.day * e);
    if (c.no && c.t > c.no) {
      /* khẩu súng quay nòng và bệ tên lửa cháy nổ nhỏ sau khi ngã */
      c.no = 0;
      this.blasts.boom(c.x, c.z, 3.4, { power: 0.55, shock: !1 });
      this.jolt(c.x, c.z, 0.25);
    }
    if (!c.dap && k >= 1) {
      c.dap = 1;
      trong(c.x, c.z) && this.dustRing(c.x + hx * s * 0.9, c.z + hz * s * 0.9, 2.6, 7, 0.36);
    }
    if (c.t > c.nam + GTV.chim || !trong(c.x, c.z) || R.n >= R.cap) continue;
    const chim = Math.max(0, (c.t - c.nam) / GTV.chim),
      goc = k * (Math.PI / 2 - 0.04);
    GT_Q.setFromAxisAngle(GT_V.set(hz, 0, -hx), goc);
    GT_Q2.setFromAxisAngle(GT_Y, a);
    GT_Q.multiply(GT_Q2);
    /* nằm xuống: gót tựa đất, lưng dày chừng 0,3 m nên nâng cả người lên bấy nhiêu */
    GT_M.compose(GT_V.set(c.x, terr.at(c.x, c.z) + vucHinh(c.x, c.z) + Math.sin(goc) * 0.3 * s - chim * s * 0.75, c.z), GT_Q, GT_S.setScalar(s));
    R.push(GT_M, "nga", Math.min(1, c.t / 0.8));
  }
  this.gtLinh = L.filter((c) => c.t < c.nam + GTV.chim);
};

/* ---------- mỗi khung ---------- */
Gf.prototype.gtVe = function (g, e, terr, trong) {
  const song = [];
  for (const k of this.gtTat || []) this.rig[k].noMask = 0;
  this.gtTat = new Set();
  for (const c of this.corpses) (c.dich === void 0 || this.gtVeXac(c, e, terr, trong)) && song.push(c);
  this.corpses = song;
  this.gtVeLinh(e, terr, trong);
  /* bụi cuốn sau người đang xung phong */
  for (const M of g.defs)
    if (M.xpU > g.time && ft() < e * 26 && trong(M.x, M.z)) {
      const a = M.yaw + Math.PI + (ft() - 0.5) * 0.9;
      this.puff(M.x + Math.sin(a) * 3, terr.at(M.x, M.z) + 1, M.z + Math.cos(a) * 3, 2, 7.5, 0.9, 0.36, 0.5, Math.sin(a) * 9, 2.4, Math.cos(a) * 9);
    }
};
/* quái vừa trúng đạn: giật ngửa ra sau rồi về; trả về góc (rad) */
const gtGiat = (M, t) => {
  const d = t - M.lastHit;
  return d >= 0 && d < 0.18 ? 0.2 * Math.sin((Math.PI * d) / 0.18) : 0;
};
