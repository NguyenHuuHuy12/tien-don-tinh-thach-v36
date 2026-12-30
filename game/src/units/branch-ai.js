/**
 * Trí tuệ từng binh chủng (V43): chọn mục tiêu, xê dịch quanh chỗ được giao, tự rút về chữa khi yếu.
 * Nguyên tắc: lệnh của người chơi đứng trên hết. Máy chỉ xê dịch quanh chỗ quân đang đứng (d.bk nhớ chỗ gốc), xong thì về, không tự bỏ tuyến,
 * không đụng tới quân đang đi theo lệnh. Giữ vị trí (d.still) thì đứng yên hoàn toàn.
 *  - Xạ Thủ: cả tổ dồn vào một con, kết liễu con sắp chết, để mắt quái bay.      - Bắn Tỉa: chỉ huy bầy và quái bắn xa trước, lùi khi bị áp sát.
 *  - Chống Tăng: con to nhất, không bắn thừa vào con đã đủ đạn đang bay tới.        - Pháo Thủ: loạt lựu đạn vào chỗ đông nhất trong tầm.
 *  - Thợ Sửa: chữa tổ đang rút trước, không lao vào chỗ có quái, lùi khi bị áp sát.  - Xe Tăng: đứng yên thì hạ giáp trước chắn đòn, bước ra che bộ binh.
 *  - Xe Phun Lửa: lao ngắn ra đốt rồi về chỗ.                                       - Phòng Không: con nguy hiểm trước, mỗi xe một con.
 *  - Pháo Binh, Xe Tên Lửa: chia nhau chỗ bắn, lùi khi quái chui vào trong tầm tối thiểu.
 *  - T07, T21: chọn mục tiêu như cũ, yếu thì bay về trạm sửa. Pháo Công Thành, Tổ Hợp SM và Titan giữ nguyên trí tuệ riêng đã có.
 * Rút về chữa: tổ (hoặc xe) còn dưới FB_CFG.hp máu thì về Trạm Sửa Chữa hoặc Thợ Sửa gần nhất, đủ FB_CFG.back thì quay lại đúng việc đang làm.
 *  Không rút khi: Giữ vị trí, đang đi theo lệnh, đang dồn hỏa lực, người chơi tắt (d.nf), không có chỗ chữa, quái đã áp sát căn cứ gần đó, hoặc cả khu đã có một phần ba quân đang rút.
 * d.fall = 1 lúc đang rút, d.fb = {x, z, q, o, t, h, ht}: chỗ cũ, lệnh cũ và lúc bắt đầu. Tất cả là dữ liệu trơn.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const AI_CFG = {
  tick: 0.5,
  brace: 0.6, // Xe Tăng đứng chắn chỉ nhận chừng này phần sát thương
  braceT: 1, // đứng yên bao lâu thì vào thế chắn
  taunt: 10, // quái thấy xe đang chắn gần hơn chừng này ô
  step: 16, // Xe Tăng được bước khỏi chỗ gốc tối đa chừng này để che bộ binh
  dash: 15, // Xe Phun Lửa lao ra tối đa chừng này
  shy: 18, // Bắn Tỉa, Thợ Sửa lùi khi quái mặt đất tới gần chừng này
  back: 24, // mỗi lần lùi
  gun: 42, // pháo, tên lửa mỗi lần lùi
  calm: 3, // yên bao lâu thì về chỗ gốc
};
/* ---------- chọn mục tiêu ---------- */
/* con quái có điểm nhỏ nhất trong tầm R mà quân t nhìn thấy; hàm điểm trả về số, càng nhỏ càng ưu tiên */
Ki.prototype.aiBest = function (t, R, eye, score, air = !0) {
  let best = null,
    bs = 1e9;
  this.mhash.each(t.x, t.z, R + 10, (m) => {
    if (!(m.hp > 0) || (!air && m.alt > 5) || !this.canSee(m)) return;
    let d = At(m.x - t.x, m.z - t.z) - m.r;
    if (d > R) return;
    let s = score(m, d);
    s < bs && this.shot(eye, m) && ((bs = s), (best = m));
  });
  return best;
};
/* sát thương đang trên đường bay tới con này */
var aiDue = (g, m) => (m.aiU > g.time ? m.aiD : 0);
Ki.prototype.aiPick = function (t, e, R, eye) {
  let y = t.type;
  /* tổ hộ vệ: con đang đe dọa sĩ quan trước (units/si-quan.js) */
  if (t.sq && this.coCo && SQ_CAP[y]) {
    let m = this.sqhGiu(t, R, eye, !!e.air);
    if (m) return m;
  }
  if (y === "xa_thu") {
    let s = this.sqGet(t),
      f = s ? s.tg : 0,
      hit = e.dmg * 3,
      m = this.aiBest(t, R, eye, (m, d) => (m.den ? d + 1e3 : d - (m.id === f ? 5 : 0) - (m.hp < hit ? 4 : 0) - (m.alt > 5 ? 6 : 0)));
    s && m && (s.tg = m.id);
    return m;
  }
  if (y === "ban_tia")
    return this.aiBest(t, R, eye, (m, d) => {
      let N = Nt[m.type];
      return d * 3 - (m.type === "te" ? 4e4 : m.den ? 1 : N.hp) - (CAMP_LD.has(m.type) ? 6e4 : N.shoot || N.spit || N.bomber ? 1500 : 0);
    });
  if (y === "ong_phong")
    return this.aiBest(t, R, eye, (m, d) => {
      let h = m.type === "te" ? 4e4 : m.den ? 1 : Nt[m.type].hp;
      /* đã đủ đạn đang bay tới thì nhường con khác */
      return d * 3 - h + (aiDue(this, m) >= m.hp + (m.shield || 0) ? 5e5 : 0);
    });
  if (y === "xe_tang")
    return this.aiBest(t, R, eye, (m, d) => (m.den ? d + 1e3 : d - (m.tu && m.tu !== t && !m.tu.build && ee[m.tu.type]?.inf ? 12 : 0) - (Nt[m.type].big ? 6 : 0)), !1);
  if (y === "phong_khong") {
    let N = new Map();
    for (let q of this.defs) q !== t && q.type === y && q.target && q.target.hp > 0 && N.set(q.target, (N.get(q.target) || 0) + 1);
    return this.aiBest(t, R, eye, (m, d) => {
      let K = Nt[m.type];
      if (!K.fly) return 1e9;
      return d * 0.3 - (K.boss ? 60 : K.special ? 40 : K.bomber ? 25 : 0) - (K.spore && (this.tech.N08 || this.tech.phong_khong) ? 50 : 0) - Math.min(20, m.hp / 400) + (N.get(m) || 0) * (m.hp > 6000 ? 4 : 18);
    });
  }
  return e.airOnly ? this.nearestFlyer(t.x, t.z, R, eye) : this.nearestMon(t.x, t.z, R, !!e.air, 0, eye);
};
/* chỗ đông quái nhất trong tầm, cho loạt lựu đạn của Pháo Thủ */
Ki.prototype.aiCrowd = function (t, R, m0) {
  let best = m0,
    bn = -1,
    k = 0;
  this.mhash.each(t.x, t.z, R, (m) => {
    if (!(m.hp > 0) || m.den || m.alt > 8 || !this.canSee(m) || At(m.x - t.x, m.z - t.z) > R || k++ > 24) return;
    let n = 0;
    this.mhash.each(m.x, m.z, 7, (q) => q.hp > 0 && At(q.x - m.x, q.z - m.z) < 7 && (n += Nt[q.type].big ? 5 : 1));
    n > bn && ((bn = n), (best = m));
  });
  return best;
};
/* pháo và tên lửa: chỗ đã có loạt đang bay tới thì bớt điểm, để các khẩu chia nhau */
Ki.prototype.aiZone = function (x, z, r) {
  let k = 1;
  if (this.aiZ) for (let q of this.aiZ) q[2] > this.time && At(q[0] - x, q[1] - z) < r * 0.9 && (k *= 0.5);
  return k;
};
Ki.prototype.aiShoot = function (x, z, T) {
  this.aiZ = (this.aiZ || []).filter((q) => q[2] > this.time);
  this.aiZ.push([x, z, this.time + T]);
};
/* ---------- xê dịch quanh chỗ được giao ---------- */
/* quân rảnh: không lệnh đang đi, không rút, không ở trong khoang, không bị giữ chỗ */
var aiFree = (g, d) => {
  if (d.still || d.fall || d.exit || d.lc || d.lcGo || d.rally !== void 0 || d.state === "board" || d.tt) return !1;
  let s = d.sq && g.sqGet(d);
  if (s && s.to) return !1;
  if (!d.rt) return d.state !== "move" || !!d.ab;
  let q = g.rts && g.rts.ord.find((o) => o.id === d.rt);
  return !!q && q.k === "zone" && q.st !== "go" && (d.state !== "move" || !!d.ab);
};
/* bước tới (x, z); nhớ chỗ gốc để về */
Ki.prototype.aiGo = function (d, x, z, lim) {
  let p = this.map.nearestOk(x, z, d.cls, 10);
  if (!p || At(p[0] - d.x, p[1] - d.z) < 3) return !1;
  let h = d.bk || [d.x, d.z];
  if (lim && At(p[0] - h[0], p[1] - h[1]) > lim) return !1;
  if (this.defs.some((q) => q !== d && q.hp > 0 && !ee[q.type].aircraft && At(q.x - p[0], q.z - p[1]) < q.r + d.r - 0.5)) return !1;
  let F = this.map.line(d.x, d.z, p[0], p[1], d.cls) ? this.map.flow(p[0], p[1], { cls: d.cls, maxDist: At(p[0] - d.x, p[1] - d.z) * 2 + 30 }) : null;
  if (!F || !this.reaches(F, d)) return !1;
  this.rtsWalk(d, p, F);
  d.bk = h;
  d.ab = 1;
  d.abT = this.time;
  return !0;
};
Ki.prototype.aiStep = function () {
  let T = this.time;
  for (let d of this.defs) {
    if (!(d.hp > 0)) continue;
    let y = d.type;
    if (y === "xe_tang") {
      let idle = d.state === "idle" && !d.exit;
      idle ? (d.brT = (d.brT || 0) + AI_CFG.tick) : (d.brT = 0);
      d.brace = d.brT >= AI_CFG.braceT ? 1 : 0;
    } else if (y !== "ban_tia" && y !== "cong_binh" && y !== "phao" && y !== "ten_lua") continue;
    if (!aiFree(this, d)) {
      d.fall || d.still || ((d.ab = 0), (d.bk = void 0));
      continue;
    }
    if (d.ab && d.state !== "move") d.ab = 0;
    let near = null,
      nd = 1e9,
      R = y === "xe_tang" ? 45 : y === "phao" || y === "ten_lua" ? ee[y].minRange : AI_CFG.shy;
    this.mhash.each(d.x, d.z, R + 8, (m) => {
      if (!(m.hp > 0) || m.den || m.alt > 5 || !this.canSee(m)) return;
      /* quái đang bị tường chặn thì chưa phải lùi */
      if (this.tgN && y !== "xe_tang" && this.tgCross(m.x, m.z, d.x, d.z)) return;
      let e = At(m.x - d.x, m.z - d.z) - m.r;
      if (y === "xe_tang" && !(m.tu && !m.tu.build && ee[m.tu.type]?.inf && At(m.tu.x - d.x, m.tu.z - d.z) < 26)) return;
      e < R && e < nd && ((nd = e), (near = m));
    });
    if (!near) {
      /* yên rồi thì về chỗ gốc (đang theo lệnh thủ vùng thì lệnh đó tự đưa về) */
      if (d.bk && !d.ab && T - (d.abT || 0) > AI_CFG.calm) {
        let h = d.bk;
        if (d.rt || At(h[0] - d.x, h[1] - d.z) < 3) d.bk = void 0;
        else this.aiGo(d, h[0], h[1]) ? (d.bk = h) : T - d.abT > 25 && (d.bk = void 0);
      }
      continue;
    }
    if (d.ab || T - (d.abT ?? -9) < 1.5) continue;
    if (y === "xe_tang") {
      /* đứng chen giữa con quái và người lính nó đang nhắm */
      let u = near.tu,
        e = At(near.x - u.x, near.z - u.z) || 1,
        k = u.r + d.r + 2,
        x = u.x + ((near.x - u.x) / e) * k,
        z = u.z + ((near.z - u.z) / e) * k;
      if (e < k + 3 || At(x - d.x, z - d.z) < 6) continue;
      this.aiGo(d, x, z, AI_CFG.step) || (d.abT = T);
      continue;
    }
    if (y === "phao" || y === "ten_lua") {
      /* còn mục tiêu ngoài tầm tối thiểu thì cứ bắn */
      if (d.target && d.target.hp > 0) continue;
    }
    let far = y === "phao" || y === "ten_lua" ? AI_CFG.gun : AI_CFG.back,
      ok = !1,
      a = At(d.x - near.x, d.z - near.z) || 1,
      ux = (d.x - near.x) / a,
      uz = (d.z - near.z) / a;
    /* lùi thẳng ra, vướng thì chếch hai bên; không đi quá xa chỗ gốc */
    for (let v of [0, 0.7, -0.7, 1.3, -1.3]) {
      let c = Math.cos(v),
        s = Math.sin(v);
      if ((ok = this.aiGo(d, d.x + (ux * c - uz * s) * far, d.z + (uz * c + ux * s) * far, far * 1.6))) break;
    }
    /* không còn đường lùi: đợi một nhịp rồi mới tìm lại, khỏi dò đường liên tục */
    ok || (d.abT = T);
  }
};
/* ---------- tự rút về chữa ---------- */
Ki.prototype.fbStep = function (dt) {
  let S = sqAll(this);
  if ((S.fa = (S.fa || 0) - dt) > 0) return;
  S.fa = AI_CFG.tick;
  this.aiStep();
  let T = this.time,
    G = [],
    M = new Map(),
    H = null,
    /* căn cứ đang bị đánh hoặc quái đã vào sát: từng khẩu súng đều cần, không ai rút */
    last = this.bases.filter((b) => b.hp > 0 && (b.alarm > 0 || this.rtsNearFoe(b.x, b.z, kn + FB_CFG.stand)));
  for (let d of this.defs) {
    if (!(d.hp > 0) || LV_CFG.no[d.type] || (d.team && !d.team.one) || d.untarget) continue;
    if (d.sq) {
      let a = M.get(d.sq);
      a ? a.push(d) : (M.set(d.sq, (a = [d])), G.push(a));
    } else if (d.hp < d.max * FB_CFG.back || d.fall) G.push([d]);
  }
  for (let A of G) {
    let hp = 0,
      mx = 0,
      f = 0,
      h = A[0];
    for (let d of A) (hp += d.hp), (mx += d.max), d.fall && f++;
    let k = hp / mx;
    if (f) {
      this.fbHold(A, k, hp);
      continue;
    }
    if (k > FB_CFG.hp || h.nf || T < (h.fbU || 0) || A.some((d) => sqOut(d) || d.still || d.rad || d.rally !== void 0 || d.stun > 0)) continue;
    if (last.some((b) => At(b.x - h.x, b.z - h.z) < kn + 130)) continue;
    let q = h.rt && this.rts && this.rts.ord.find((o) => o.id === h.rt);
    if (q ? q.k === "hold" || q.k === "focus" || q.k === "retreat" || ((q.k === "move" || q.k === "regroup") && q.st === "go") : A.some((d) => (d.state === "move" || d.acDest) && !d.ab)) continue;
    if (h.foc) continue;
    H ||= this.fbSpots();
    let p = this.fbSpot(A, H);
    if (!p) {
      for (let d of A) d.fbU = T + 5;
      continue;
    }
    /* cả khu: không quá một phần ba quân cùng rút */
    let n = 0,
      o = 0;
    for (let d of this.defs) {
      if (!(d.hp > 0) || ee[d.type].worker) continue;
      let b = d.fall && d.fb ? d.fb : d;
      if (At(b.x - h.x, b.z - h.z) > FB_CFG.area) continue;
      n++;
      d.fall && o++;
    }
    if (o && o + A.length > n * FB_CFG.part) continue;
    this.fbGo(A, q, p, hp);
  }
};
/* những nơi chữa được: [x, z, tầm chữa, người chữa] */
Ki.prototype.fbSpots = function () {
  let L = [];
  for (let w of this.works) w.type === "sua_chua" && w.prog >= 1 && w.hp > 0 && w.packing === void 0 && L.push([w.x, w.z, ctSua(this), null, w.r]);
  for (let d of this.defs) d.type === "cong_binh" && d.hp > 0 && !d.fall && !sqOut(d) && d.state !== "move" && L.push([d.x, d.z, ee.cong_binh.range, d, d.r]);
  return L;
};
Ki.prototype.fbSpot = function (A, H) {
  let h = A[0],
    best = null,
    bs = FB_CFG.far,
    B = this.bases[0];
  for (let s of H) {
    if (s[3] && A.includes(s[3])) continue;
    let e = At(s[0] - h.x, s[1] - h.z);
    if (e >= bs) continue;
    /* đang đứng trong tầm chữa rồi thì không cần đi đâu */
    if (e < s[2] * 0.8) return null;
    /* đứng phía sau người chữa, tức phía căn cứ */
    let bx = B ? B.x - s[0] : -1,
      bz = B ? B.z - s[1] : 0,
      l = At(bx, bz) || 1,
      k = Math.min(l * 0.6, s[4] + 9),
      p = ee[h.type].aircraft ? [s[0] + (bx / l) * k, s[1] + (bz / l) * k] : this.map.nearestOk(s[0] + (bx / l) * k, s[1] + (bz / l) * k, h.cls, 16);
    if (!p || this.rtsNearFoe(p[0], p[1], 30)) continue;
    (bs = e), (best = p);
  }
  return best;
};
Ki.prototype.fbGo = function (A, q, p, hp) {
  let ids = A.map((d) => d.id),
    h = A[0],
    old = q ? { k: q.k, x: q.x, z: q.z, r: q.r, tgt: q.tgt, pts: q.pts, i: q.i, fm: q.fm, src: q.src } : null,
    at = A.map((d) => d.bk || (ee[d.type].aircraft ? d.acPost || [d.x, d.z] : d.post || [d.x, d.z]));
  this.rtsDrop(ids, !0);
  SQ_AI = 1;
  let ok = !0;
  if (ee[h.type].aircraft) (h.acDest = p.slice()), (h.state = "move"), (h.ac = null);
  else ok = this.order(new Set(ids), p[0], p[1]);
  SQ_AI = 0;
  A.forEach((d, i) => {
    d.ab = 0;
    d.bk = void 0;
    d.brace = 0;
    if (!ok) return void (d.fbU = this.time + 10);
    d.fall = 1;
    d.still = 1;
    d.fb = { x: at[i][0], z: at[i][1], q: q ? q.id : 0, o: old, t: this.time, h: hp, ht: this.time };
  });
  if (!ok) {
    q && this.fbBack(A, q.id, old);
    return;
  }
  let s = this.sqGet(h);
  s && (s.to = 0);
  this.events.push({ k: "fall", id: h.id, t: h.type, n: A.length, x: h.x, z: h.z });
};
/* đang rút hoặc đang nằm chờ chữa */
Ki.prototype.fbHold = function (A, k, hp) {
  let T = this.time,
    f = A.find((d) => d.fb)?.fb;
  if (!f) {
    for (let d of A) d.fall = 0;
    return;
  }
  /* người mới nhập tổ thì theo tổ */
  for (let d of A) d.fb || ((d.fb = { ...f, x: f.x + (d.r || 1), z: f.z }), (d.fall = d.still = 1));
  let go = A.some((d) => d.state === "move" || d.acDest);
  if (go) f.ht = T;
  if (hp > f.h * 1.01) (f.h = hp), (f.ht = T);
  hp < f.h * 0.97 && (f.h = hp);
  if (k < FB_CFG.back && T - f.ht < FB_CFG.dry && T - f.t < FB_CFG.wait * (go ? 2 : 1) + 20) return;
  for (let d of A) {
    d.fall = 0;
    d.still = void 0;
    d.fbU = T + FB_CFG.redo * (k < FB_CFG.back ? 2 : 1);
  }
  this.fbBack(A, f.q, f.o);
  for (let d of A) d.fb = void 0;
};
/* quay lại việc đang làm: nhập lại lệnh cũ, giao lại lệnh cũ, hoặc về chỗ cũ */
Ki.prototype.fbBack = function (A, id, old) {
  let ids = A.map((d) => d.id),
    q = id && this.rts && this.rts.ord.find((o) => o.id === id),
    ok = !1;
  SQ_AI = 1;
  if (q) {
    for (let d of A) (d.rt = id), q.ids.includes(d.id) || q.ids.push(d.id);
    this.rtsBack(q, A);
    ok = !0;
  } else if (old) {
    let o = { ...old, t: this.time },
      L = this.rtsUnits(ids);
    if (!this.rtsWhy(o, L)) ok = this.rtsBegin(o, ids).n > 0;
  }
  if (!ok) {
    let h = A[0];
    if (ee[h.type].aircraft) (h.acDest = h.fb ? [h.fb.x, h.fb.z] : h.acPost), (h.state = "move");
    else {
      let n = A.length,
        f = (d) => d.fb || d;
      this.order(new Set(ids), A.reduce((s, d) => s + f(d).x, 0) / n, A.reduce((s, d) => s + f(d).z, 0) / n);
    }
  }
  SQ_AI = 0;
};
/* bật, tắt tự rút cho những quân đang chọn. on: 1 bật, 0 tắt, bỏ trống thì đảo */
Ki.prototype.fbSet = function (ids, on) {
  let S = this.sqWhole(ids),
    L = this.defs.filter((d) => S.has(d.id) && d.hp > 0 && fbCan(d));
  if (!L.length) return null;
  on ??= L.every((d) => !d.nf) ? 0 : 1;
  for (let d of L) d.nf = on ? 0 : 1;
  if (!on) {
    let A = L.filter((d) => d.fall);
    A.length && this.fbCancel(A);
  }
  return { n: L.length, on };
};
var fbCan = (d) => !LV_CFG.no[d.type] && !(d.team && !d.team.one);
/* tắt trong lúc đang rút: từng tổ quay lại việc cũ */
Ki.prototype.fbCancel = function (A) {
  let M = new Map();
  for (let d of A) {
    let k = d.sq || "x" + d.id;
    M.has(k) ? M.get(k).push(d) : M.set(k, [d]);
  }
  for (let L of M.values()) {
    let f = L.find((d) => d.fb)?.fb;
    for (let d of L) (d.fall = 0), (d.still = void 0);
    f && this.fbBack(L, f.q, f.o);
    for (let d of L) d.fb = void 0;
  }
};
/* lệnh đánh ổ, vào khoang: cũng là lệnh của người chơi */
for (let name of ["attackDen", "pack"]) {
  let f = Ki.prototype[name];
  Ki.prototype[name] = function (ids, ...a) {
    this.sqStop(ids);
    return f.call(this, ids, ...a);
  };
}
