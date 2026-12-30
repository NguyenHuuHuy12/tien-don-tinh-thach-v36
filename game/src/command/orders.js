/**
 * Đường xử lý lệnh chung cho mọi lối ra lệnh: chuột, phím, nút, thẻ mặt trận, bản đồ nhỏ, bản đồ chiến thuật, lệnh nối hàng và kế hoạch lúc dừng.
 *  - mt.issue({k, ids, x, z, tgt, pts, r, fm, q, src}) -> {ok, n, skip, why, x, z}: xét điều kiện rồi nhận hoặc từ chối kèm lý do.
 *      k = khóa trong RTS_ORD; tgt = {t: "m" quái | "d" quân | "w" công trình | "b" căn cứ, id}; q = nối vào hàng (Shift).
 *  - Lệnh sống trong g.rts.ord dưới dạng dữ liệu thuần: {id, k, ids, x, z, r, tgt, pts, i, fm, src, t, st, next}. Mỗi quân thuộc đúng một lệnh (d.rt).
 *      Vì vậy mốc lưu giữa màn cất được cả lệnh đang làm, hàng chờ và quân đoàn.
 *  - rtsStep chạy trong mô phỏng, xét lại đích và quân mỗi RTS_CFG.think giây trận; giao diện không bao giờ tự đổi vị trí quân.
 *  - Trận không có lệnh nào từ đây (bố cục Cổ điển) thì mô phỏng chạy y như trước.
 * d.still: không đuổi; d.mute: ngừng bắn; d.rtK: hệ số tốc độ đi cùng nhóm; d.rtB: độ lệch ngang giữ đội hình khi đang đi.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
function rtsOf(g) {
  return (g.rts ||= { seq: 0, ord: [], grp: Array.from({ length: 10 }, () => []), fm: {} });
}
/* đường đi tính gần đây, dùng chung cho cả nhóm. Không thuộc trạng thái trận: mất đi thì tính lại */
const RTS_FLOW = new WeakMap();
Ki.prototype.rtsFlow = function (x, z, cls, L, near = 0) {
  let p = this.map.nearestOk(x, z, cls, 40);
  if (!p) return null;
  let C = RTS_FLOW.get(this) || [],
    k = `${Math.round(p[0] / 2)},${Math.round(p[1] / 2)},${cls}`,
    reach = (F) => L.every((d) => this.map.distAt(F, d.x, d.z) < Zs),
    h = C.find((q) => q.k === k && this.time - q.t < 5 && q.t <= this.time);
  if (h && reach(h.f)) return h.f;
  RTS_FLOW.set(this, C);
  let f = this.map.flow(p[0], p[1], near ? { cls, maxDist: near } : { cls, stop: L.map((d) => [d.x, d.z]) });
  C.unshift({ k, t: this.time, f });
  C.length > 16 && (C.length = 16);
  return f;
};
/* ---------- quân nào làm được gì ---------- */
var rtsAlive = (d) => d.hp > 0 && d.state !== "board";
var rtsAir = (m) => m.alt > 5 || !!Nt[m.type].fly;
function rtsHits(d, m) {
  let K = ee[d.type],
    air = rtsAir(m);
  if (K.worker || K.kind === "heal") return !1;
  if (K.airOnly) return air;
  if (K.aircraft) return air ? !!AC[d.type].air : !!AC[d.type].gnd;
  if (!air || K.air || d.type === "cong_thanh" || d.team) return !0;
  return !1;
}
var rtsGun = (d) => !ee[d.type].worker && ee[d.type].kind !== "heal";
/* tầm dùng để quyết định dừng lại đánh */
Ki.prototype.rtsReach = function (d) {
  let K = ee[d.type];
  return Math.min(RTS_CFG.haltR, d.team ? 60 : this.rangeOf(d) || K.range || 10) + d.r;
};
/* con quái gần nhất mà d thấy và bắn được trong tầm */
Ki.prototype.rtsSee = function (d, R = this.rtsReach(d)) {
  let best = null,
    bd = 1e9,
    mn0 = ee[d.type].minRange || 0;
  this.mhash.each(d.x, d.z, R + 12, (m) => {
    if (m.hp <= 0 || m.under || !this.canSee(m) || !rtsHits(d, m)) return;
    let q = At(m.x - d.x, m.z - d.z) - m.r;
    if (q > R || q + m.r < mn0) return;
    m.den && (q += 500);
    q < bd && ((bd = q), (best = m));
  });
  return best;
};
Ki.prototype.rtsUnits = function (ids) {
  let S = ids instanceof Set ? ids : new Set(ids);
  return this.defs.filter((d) => S.has(d.id) && rtsAlive(d) && !ee[d.type].xe);
};
Ki.prototype.rtsTgt = function (t) {
  if (!t) return null;
  if (t.t === "m") return this.mons.find((m) => m.id === t.id && m.hp > 0) || null;
  if (t.t === "d") return this.defs.find((d) => d.id === t.id && rtsAlive(d)) || null;
  if (t.t === "w") return this.works.find((w) => w.id === t.id && w.hp > 0) || null;
  if (t.t === "b") return this.bases[t.id]?.hp > 0 ? this.bases[t.id] : null;
  return null;
};
/* người đang được hộ tống ngã xuống: theo tiếp người gần nhất còn sống trong cùng tổ; hết tổ mới coi là mất đối tượng */
Ki.prototype.rtsNoiTo = function (q) {
  if (q.tgt.t !== "d" || !q.tsq) return null;
  let b = null,
    bd = 1e9;
  for (let d of this.defs) {
    if (d.sq !== q.tsq || !rtsAlive(d) || q.ids.includes(d.id)) continue;
    let k = At(d.x - q.px, d.z - q.pz);
    k < bd && ((bd = k), (b = d));
  }
  b && (q.tgt = { t: "d", id: b.id });
  return b;
};
Ki.prototype.rtsName = function (t) {
  let o = this.rtsTgt(t);
  if (!o) return "";
  return t.t === "m" ? (o.den ? "ổ " + o.den : Nt[o.type].name) : t.t === "d" ? ee[o.type].name : t.t === "w" ? oe[o.type].name : o.name;
};
/* điểm rút về: quanh căn cứ hoặc công trình sửa chữa, không có quái đã thấy trong 60 ô, gần nhóm nhất */
Ki.prototype.rtsSafe = function (L) {
  let x = L.reduce((s, d) => s + d.x, 0) / L.length,
    z = L.reduce((s, d) => s + d.z, 0) / L.length,
    C = [],
    add = (cx, cz, R) => {
      for (let i = 0; i < 12; i++) {
        let a = (i / 12) * us,
          p = this.map.nearestOk(cx + Math.sin(a) * R, cz + Math.cos(a) * R, 1, 10);
        p && C.push(p);
      }
    };
  for (let b of this.bases) b.hp > 0 && b.state !== "flying" && add(b.x, b.z, kn + 34);
  for (let w of this.works) w.type === "sua_chua" && w.prog >= 1 && add(w.x, w.z, 18);
  let best = null,
    bs = 1e9;
  for (let p of C) {
    let foe = 0;
    this.mhash.each(p[0], p[1], 60, (m) => m.hp > 0 && this.canSee(m) && At(m.x - p[0], m.z - p[1]) < 60 && foe++);
    let s = At(p[0] - x, p[1] - z) + foe * 60;
    s < bs && ((bs = s), (best = p));
  }
  return best;
};
/* ---------- nhận lệnh ---------- */
Ki.prototype.issue = function (c) {
  let K = RTS_ORD[c.k],
    no = (why) => ({ ok: !1, n: 0, skip: 0, why });
  if (this.state !== "play") return no("Trận đã kết thúc");
  if (!K) return no("Không có lệnh này");
  let all = this.rtsUnits(c.ids || []),
    W = all.filter((d) => ee[d.type].worker),
    L = all.filter((d) => !ee[d.type].worker);
  if (!all.length) return no("Chưa chọn quân nào");
  if (c.k === "mute") {
    let G = L.filter(rtsGun);
    if (!G.length) return no("Đơn vị đang chọn không có súng để ngừng bắn");
    let on = c.on ?? !G.every((d) => d.mute);
    for (let d of G) (d.mute = on ? 1 : void 0), on && (d.target = null);
    return { ok: !0, n: G.length, skip: all.length - G.length, on };
  }
  /* thợ mỏ chỉ nghe lệnh đi, theo luật cũ: nghe lệnh 20 giây rồi tự tìm mỏ */
  if (!L.length) {
    if (c.k !== "move" && c.k !== "regroup" && c.k !== "retreat") return no("Thợ mỏ chỉ nhận lệnh di chuyển");
    let p = c.k === "retreat" && c.x === void 0 ? this.rtsSafe(W) : [c.x, c.z];
    return p && this.order(new Set(W.map((d) => d.id)), p[0], p[1]) ? { ok: !0, n: W.length, skip: 0, x: p[0], z: p[1] } : no("Thợ mỏ không tới được chỗ đó");
  }
  let o = { k: c.k, x: c.x, z: c.z, r: c.r || RTS_CFG.zoneR, tgt: c.tgt || null, pts: c.pts ? c.pts.map((p) => [p[0], p[1]]) : null, fm: c.fm || this.rtsFmOf(L), src: c.src || "", t: this.time },
    why = this.rtsWhy(o, L);
  if (why) return no(why);
  let able = o.k === "focus" ? L.filter((d) => rtsHits(d, this.rtsTgt(o.tgt)) || !rtsGun(d)) : o.k === "escort" && o.tgt.t === "d" ? L.filter((d) => d.id !== o.tgt.id) : L,
    ids = able.map((d) => d.id);
  if (!ids.length) return no("Không đơn vị nào đang chọn làm được lệnh này");
  let skip = all.length - ids.length,
    n = ids.length;
  if (c.q) {
    /* nối hàng: chia theo lệnh từng người đang làm; ai rảnh thì làm ngay */
    let R = rtsOf(this),
      free = [],
      G = new Map();
    for (let d of able) {
      let cur = d.rt && R.ord.find((q) => q.id === d.rt);
      if (!cur || (cur.st === "stay" && !cur.next.length)) free.push(d.id);
      else G.has(cur) ? G.get(cur).push(d.id) : G.set(cur, [d.id]);
    }
    for (let [cur, A] of G) {
      if (cur.next.length >= RTS_CFG.queue) return no(`Hàng lệnh đã đủ ${RTS_CFG.queue} mốc`);
      let q = cur;
      /* chỉ một phần của nhóm được chọn: tách phần đó ra để hàng của người khác giữ nguyên */
      if (A.length < cur.ids.length) q = this.rtsSplit(cur, A);
      q.next.push({ ...o });
    }
    if (!free.length) return { ok: !0, n, skip, queued: 1, x: o.x, z: o.z };
    ids = free;
  }
  let z = this.rtsBegin(o, ids);
  if (!z.n) return no(z.why || "Không có đường tới chỗ đó");
  /* thợ mỏ nằm chung trong lựa chọn: lệnh đi thì đi cùng, theo luật cũ */
  W.length && c.k === "move" && !c.q && (this.order(new Set(W.map((d) => d.id)), o.x, o.z), (skip -= W.length), (n += W.length));
  return { ok: !0, n: n - z.no, skip: skip + z.no, queued: c.q ? 1 : 0, x: o.x, z: o.z, id: z.id };
};
/* lý do không làm được, "" là được. Dùng cả lúc nhận lệnh lẫn lúc tới lượt trong hàng */
Ki.prototype.rtsWhy = function (o, L) {
  let pt = (x, z) => x >= 0 && z >= 0 && x < this.map.W && z < this.map.H && this.map.nearestOk(x, z, 0, 24);
  if (o.k === "move" || o.k === "attack" || o.k === "zone" || o.k === "regroup") return pt(o.x, o.z) ? "" : "Không có chỗ đứng ở đó";
  if (o.k === "retreat") {
    if (o.x === void 0) {
      let p = this.rtsSafe(L);
      if (!p) return "Không còn chỗ an toàn nào để rút về";
      (o.x = p[0]), (o.z = p[1]);
    }
    return pt(o.x, o.z) ? "" : "Không có chỗ đứng ở đó";
  }
  if (o.k === "patrol") {
    let P = (o.pts || []).filter((p) => pt(p[0], p[1]));
    if (P.length < 2) return "Tuần tra cần ít nhất hai mốc đi tới được";
    o.pts = P;
    (o.x = P[0][0]), (o.z = P[0][1]);
    return "";
  }
  if (o.k === "focus") {
    let m = o.tgt && o.tgt.t === "m" && this.rtsTgt(o.tgt);
    if (!m) return "Mục tiêu không còn nữa";
    if (this.needSight && !(m.den ? m.known : m.seen)) return "Không còn nhìn thấy mục tiêu";
    if (!L.some((d) => rtsHits(d, m))) return rtsAir(m) ? "Quân đang chọn không bắn được mục tiêu bay" : "Quân đang chọn chỉ bắn được mục tiêu bay";
    (o.x = m.x), (o.z = m.z);
    return "";
  }
  if (o.k === "escort") {
    let u = o.tgt && o.tgt.t !== "m" && this.rtsTgt(o.tgt);
    if (!u) return "Đối tượng hộ tống không còn nữa";
    if (o.tgt.t === "d" && L.every((d) => d.id === o.tgt.id)) return "Không thể tự hộ tống chính mình";
    (o.x = u.x), (o.z = u.z);
    return "";
  }
  return "";
};
Ki.prototype.rtsSplit = function (cur, ids) {
  let R = rtsOf(this),
    S = new Set(ids),
    q = { ...cur, id: ++R.seq, ids: ids.slice(), next: cur.next.map((x) => ({ ...x })), rel: null };
  cur.ids = cur.ids.filter((id) => !S.has(id));
  for (let d of this.defs) S.has(d.id) && (d.rt = q.id);
  R.ord.push(q);
  return q;
};
/* rời lệnh cũ, xóa mọi trạng thái lệnh đặt lên quân */
Ki.prototype.rtsDrop = function (ids, keepMute = !1) {
  if (!this.rts) return;
  let S = ids instanceof Set ? ids : new Set(ids);
  for (let d of this.defs)
    if (S.has(d.id)) {
      d.rt = 0;
      d.still = void 0;
      d.rtK = d.rtB = void 0;
      keepMute || (d.mute = void 0);
    }
  for (let q of this.rts.ord) q.ids = q.ids.filter((id) => !S.has(id));
  this.rts.ord = this.rts.ord.filter((q) => q.ids.length);
};
/* bắt đầu một lệnh cho danh sách ids; trả về số quân nhận */
Ki.prototype.rtsBegin = function (o, ids, next = []) {
  let R = rtsOf(this),
    L = this.rtsUnits(ids);
  this.rtsDrop(ids, o.k !== "attack" && o.k !== "focus");
  if (!L.length) return { n: 0, no: 0, why: "Không còn ai trong nhóm" };
  let q = Object.assign(o, { id: ++R.seq, ids: L.map((d) => d.id), st: "go", i: 0, next, at: this.time, th: 0, calm: this.time, see: this.time, rel: null });
  R.ord.push(q);
  let no = 0;
  for (let d of L) {
    d.rt = q.id;
    d.foc = null;
    /* thợ sửa trong khu được giao do rtsMend dẫn đi, không tự đuổi theo người bị thương ngoài khu */
    d.still = o.k === "hold" || o.k === "retreat" || (o.k === "zone" && !rtsGun(d)) ? 1 : void 0;
  }
  if (o.k === "hold") {
    for (let d of L) this.rtsHalt(d);
    q.st = "stay";
  } else if (o.k === "focus") {
    let m = this.rtsTgt(o.tgt);
    m.den && this.denWake(m);
    for (let d of L) d.foc = m.id;
    this.rtsClose(q, L, m);
  } else if (o.k === "escort") no = this.rtsGuardPost(q, L, this.rtsTgt(o.tgt));
  else no = this.rtsSend(q, L, o.x, o.z);
  if (no >= L.length) {
    this.rtsDrop(q.ids, !0);
    return { n: 0, no, why: "Không có đường tới chỗ đó cho loại quân đang chọn" };
  }
  return { n: L.length - no, no, id: q.id };
};
/* dừng tại chỗ */
Ki.prototype.rtsHalt = function (d) {
  if (d.exit) return;
  if (ee[d.type].aircraft) return void ((d.acDest = null), (d.acPost = [d.x, d.z]), (d.state = "idle"));
  if (d.state === "move") (d.state = "idle"), (d.field = null), (d.slot = null);
  d.post = [d.x, d.z];
  d.tt && ((d.tt.home = [d.x, d.z]), (d.tt.userMove = 0), (d.tt.hunting = 0));
};
/* đặt một quân mặt đất đi tới ô slot theo đường F (cùng trạng thái mà Ki.order đặt) */
Ki.prototype.rtsWalk = function (d, slot, F) {
  d.slot = slot;
  d.field = F;
  d.state = "move";
  d.target = null;
  d.dm = d.atO = !1;
  d.ad = null;
  d.adD = 0;
  d.stuck = 0;
  d.lx = d.x;
  d.lz = d.z;
  d.rally = void 0;
  d.rtL = 1e9;
};
/* đưa cả nhóm tới (cx, cz) theo đội hình; trả về số quân không có đường. back: về đúng chỗ cũ đã xếp */
Ki.prototype.rtsSend = function (q, L, cx, cz) {
  let air = L.filter((d) => ee[d.type].aircraft),
    lead = new Map();
  /* Tổ Hợp SM: một người dẫn nhận lệnh, hai người kia tự giữ đội hình của tổ */
  for (let d of L) d.team && !d.team.one && lead.set(d.team, this.smLead(d.team) || d);
  let G = L.filter((d) => !ee[d.type].aircraft && (!d.team || d.team.one)).concat([...lead.values()]),
    n = G.length,
    x0 = G.reduce((s, d) => s + d.x, 0) / (n || 1),
    z0 = G.reduce((s, d) => s + d.z, 0) / (n || 1),
    D = At(cx - x0, cz - z0),
    fx,
    fz,
    no = 0;
  if (D > 14) (fx = (cx - x0) / D), (fz = (cz - z0) / D);
  else {
    /* dồn tại chỗ: quay mặt về phía quái đã thấy gần nhất, không có thì nhìn về phía quái thường tới */
    let m = this.rtsNearFoe(cx, cz, 160);
    if (m) (fx = m.x - cx), (fz = m.z - cz);
    else (fx = q.fx ?? 1), (fz = q.fz ?? 0);
    let k = At(fx, fz) || 1;
    (fx /= k), (fz /= k);
  }
  q.fx = fx;
  q.fz = fz;
  if (n) {
    let F = new Map(),
      ok = [];
    for (let cls of new Set(G.map((d) => d.cls))) {
      let A = G.filter((d) => d.cls === cls && !d.exit),
        f = this.rtsFlow(cx, cz, cls, A);
      f && F.set(cls, f);
    }
    for (let d of G) {
      let f = F.get(d.cls);
      !f || (!d.exit && !this.reaches(f, d)) ? (no += d.team && !d.team.one ? L.filter((u) => u.team === d.team).length : 1) : ok.push(d);
    }
    q.slots = {};
    q.fix = 0;
    let S = ok.length ? this.rtsSlots(ok, cx, cz, fx, fz, q.fm || "hop", F) : new Map(),
      rel = {};
    for (let [d, s] of S) {
      rel[d.id] = [(s[0] - cx) * fx + (s[1] - cz) * fz, (s[0] - cx) * fz - (s[1] - cz) * fx];
      q.slots[d.id] = s;
      if (d.exit) d.exit.go = s;
      else this.rtsWalk(d, s, F.get(d.cls));
    }
    q.rel = rel;
  }
  /* máy bay: lớp bay riêng, dàn hàng sau lưng nhóm mặt đất */
  air.forEach((d, k) => {
    let W = acBody(d.type).size * 0.95,
      s = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * W,
      b = n ? W * 0.8 : 0;
    d.acDest = [Rc(cx - fx * b + fz * s, 4, this.data.w - 4), Rc(cz - fz * b - fx * s, 4, this.data.h - 4)];
    d.rtA = d.acDest;
    d.state = "move";
    d.ac = null;
  });
  no && this.events.push({ k: "noway", n: no });
  return no;
};
/* về đúng ô đã xếp từ đầu; ai chưa có ô thì xếp lại cả nhóm */
Ki.prototype.rtsBack = function (q, L) {
  for (let d of L) {
    let s = q.slots && q.slots[d.id];
    if (ee[d.type].aircraft || (d.team && !d.team.one && !s)) continue;
    if (!s) return void this.rtsSend(q, L, q.x, q.z);
  }
  for (let d of L) {
    /* cả nhóm đang đi theo tổ hợp SM thì lệnh chưa có bảng ô */
    let s = q.slots && q.slots[d.id];
    if (ee[d.type].aircraft) (d.acDest = d.rtA || [q.x, q.z]), (d.state = "move");
    else if (s && At(s[0] - d.x, s[1] - d.z) > 1.5) {
      let f = this.rtsFlow(q.x, q.z, d.cls, [d]);
      f && this.reaches(f, d) && this.rtsWalk(d, s, f);
    }
  }
};
Ki.prototype.rtsNearFoe = function (x, z, R) {
  let best = null,
    bd = R;
  this.mhash.each(x, z, R, (m) => {
    if (m.hp <= 0 || m.den || !this.canSee(m)) return;
    let d = At(m.x - x, m.z - z);
    d < bd && ((bd = d), (best = m));
  });
  return best;
};
/* tiến tới đúng tầm bắn mục tiêu m. lim: [x, z, r] không được ra khỏi vòng này. Trả về true nếu có lệnh đi */
Ki.prototype.rtsNear = function (d, m, lim) {
  let K = ee[d.type],
    R = d.team ? 30 : this.rangeOf(d) || K.range || 10,
    dist = At(m.x - d.x, m.z - d.z),
    mn0 = K.minRange || 0,
    D = Math.max(mn0 ? mn0 + 10 : 0, R <= 14 ? m.r + d.r + 1 : m.r + R * 0.8),
    x = m.x + ((d.x - m.x) / (dist || 1)) * D,
    z = m.z + ((d.z - m.z) / (dist || 1)) * D;
  if (lim) {
    let e = At(x - lim[0], z - lim[1]);
    if (e > lim[2]) {
      /* mục tiêu nằm ngoài vòng: chỉ tiến tới mép vòng nếu từ đó bắn tới */
      let X = lim[0] + ((x - lim[0]) / e) * lim[2],
        Z = lim[1] + ((z - lim[1]) / e) * lim[2];
      if (At(X - m.x, Z - m.z) - m.r > R + d.r) return !1;
      (x = X), (z = Z);
    }
  }
  if (K.aircraft) return (d.acDest = [x, z]), (d.state = "move"), !0;
  let p = this.map.nearestOk(x, z, d.cls, 14);
  if (!p) return !1;
  let F = this.rtsFlow(p[0], p[1], d.cls, [d], Math.min(260, dist * 1.8 + 60));
  if (!F || !this.reaches(F, d)) return !1;
  this.rtsWalk(d, p, F);
  return !0;
};
/* dồn hỏa lực: ai chưa tới tầm hoặc đứng quá gần (pháo) thì đi, ai đủ tầm và nhìn thấy thì đứng bắn */
Ki.prototype.rtsClose = function (q, L, m) {
  for (let d of L) {
    if (d.exit) {
      d.exit.go = [m.x + (d.x - m.x) * 0.2, m.z + (d.z - m.z) * 0.2];
      continue;
    }
    if (d.team) {
      /* tổ SM tự phối hợp chiêu, chỉ được báo mục tiêu chính */
      m.hp > 0 && ((d.team.focus = m), (d.team.focusT = this.time + 2));
      if (!d.team.one && this.smLead(d.team) !== d) continue;
    }
    if (!rtsGun(d)) {
      /* thợ sửa đi sau lưng nhóm */
      At(d.x - m.x, d.z - m.z) > 75 && !(d.rtT > this.time) && ((d.rtT = this.time + 1.5), this.rtsNear(d, { x: m.x, z: m.z, r: 22 }, null));
      continue;
    }
    let K = ee[d.type],
      R = d.team ? 34 : this.rangeOf(d) || K.range || 10,
      e = At(m.x - d.x, m.z - d.z),
      far = K.kind === "arty" || K.kind === "rocket",
      eye = far || K.aircraft || d.tt || rtsAir(m) || d.type === "cong_thanh" ? null : { x: d.x, z: d.z, y: this.eyeY(d.type, d.x, d.z) },
      ok = e - m.r <= R * (d.state === "move" ? 0.88 : 0.99) + (far ? 0 : d.r) && e >= (K.minRange || 0) + (far ? 2 : 0) && (!eye || this.shot(eye, m));
    if (ok) {
      (d.state === "move" || d.acDest) && this.rtsHalt(d);
      continue;
    }
    if (d.rtT > this.time) continue;
    d.rtT = this.time + 1;
    if (eye && e - m.r <= R * 0.8) {
      /* đủ gần mà bị vách che: tìm chỗ đứng khác nhìn thấy mục tiêu */
      let p = this.denSpot(m, d.x, d.z, m.r + R * 0.6, d.cls, (K.h || 6) * 0.8, !0),
        F = p && this.rtsFlow(p[0], p[1], d.cls, [d], 260);
      F && this.reaches(F, d) && this.rtsWalk(d, p, F);
    } else this.rtsNear(d, m, null);
  }
};
/* hộ tống: đứng quanh mục tiêu, chừa khoảng theo cỡ của nó */
Ki.prototype.rtsGuardPost = function (q, L, u) {
  let vx = u.x - (q.px ?? u.x),
    vz = u.z - (q.pz ?? u.z),
    s = At(vx, vz),
    off = (u.r || (q.tgt.t === "b" ? kn : 2)) + 8;
  /* mục tiêu đang đi thì đi trước mặt nó một chút, đứng yên thì đứng phía quái thường tới */
  let m = s > 1 ? null : this.rtsNearFoe(u.x, u.z, 140),
    fx = s > 1 ? vx / s : m ? (m.x - u.x) / (At(m.x - u.x, m.z - u.z) || 1) : q.fx ?? 1,
    fz = s > 1 ? vz / s : m ? (m.z - u.z) / (At(m.x - u.x, m.z - u.z) || 1) : q.fz ?? 0;
  q.px = u.x;
  q.pz = u.z;
  q.x = u.x + fx * off;
  q.z = u.z + fz * off;
  return this.rtsSend(q, L, q.x, q.z);
};
/* thợ sửa trong khu được giao: chữa ai trước */
Ki.prototype.rtsPri = function (ids, v) {
  if (this.rts) for (let q of this.rts.ord) q.k === "zone" && q.ids.every((i) => ids.has(i)) && (q.pri = v);
};
Ki.prototype.rtsFmOf = function (L) {
  let R = rtsOf(this);
  for (let d of L) if (R.fm[d.id]) return R.fm[d.id];
  return "hop";
};
/* đổi đội hình: xếp lại ngay quanh chỗ nhóm đang đứng hoặc đích đang đi tới */
Ki.prototype.rtsForm = function (ids, fm) {
  let L = this.rtsUnits(ids).filter((d) => !ee[d.type].worker),
    R = rtsOf(this);
  if (!L.length) return { ok: !1, why: "Chưa chọn quân nào" };
  for (let d of L) R.fm[d.id] = fm;
  let done = new Set();
  for (let q of R.ord.slice()) {
    let A = L.filter((d) => d.rt === q.id);
    if (!A.length) continue;
    A.forEach((d) => done.add(d.id));
    A.length < q.ids.length && (q = this.rtsSplit(q, A.map((d) => d.id)));
    q.fm = fm;
    if (q.k === "focus") continue;
    if (q.k === "hold") {
      let cx = A.reduce((s, d) => s + d.x, 0) / A.length,
        cz = A.reduce((s, d) => s + d.z, 0) / A.length;
      this.rtsSend(q, A, cx, cz);
    } else if (q.k === "patrol") this.rtsSend(q, A, q.pts[q.i][0], q.pts[q.i][1]);
    else this.rtsSend(q, A, q.x, q.z);
    q.st !== "fight" && (q.st = "go");
  }
  let rest = L.filter((d) => !done.has(d.id));
  if (rest.length) {
    let cx = rest.reduce((s, d) => s + d.x, 0) / rest.length,
      cz = rest.reduce((s, d) => s + d.z, 0) / rest.length;
    this.rtsBegin({ k: "regroup", x: cx, z: cz, r: RTS_CFG.zoneR, tgt: null, pts: null, fm, src: "đội hình", t: this.time }, rest.map((d) => d.id));
  }
  return { ok: !0, n: L.length };
};
/* ---------- thi hành trong mô phỏng ---------- */
Ki.prototype.rtsStep = function (dt) {
  let R = this.rts;
  if (!R.ord.length) return;
  if ((R.at = (R.at || 0) - dt) > 0) return;
  R.at = RTS_CFG.think;
  let M = new Map();
  for (let d of this.defs) d.rt && M.set(d.id, d);
  for (let q of R.ord.slice()) {
    let L = [];
    for (let id of q.ids) {
      let d = M.get(id);
      d && rtsAlive(d) && d.rt === q.id && L.push(d);
    }
    if (L.length < q.ids.length) q.ids = L.map((d) => d.id);
    if (!L.length) continue;
    this.rtsRun(q, L);
  }
  R.ord = R.ord.filter((q) => q.ids.length && !q.end);
};
/* xong một lệnh: sang lệnh kế trong hàng, hoặc đứng lại */
Ki.prototype.rtsDone = function (q, L, why) {
  q.end = 1;
  why && this.events.push({ k: "rts", t: "end", why, ord: q.k, x: q.x, z: q.z });
  while (q.next.length) {
    let n = q.next.shift(),
      no = this.rtsWhy(n, L);
    n.fm = q.fm;
    n.t = this.time;
    if (no) {
      this.events.push({ k: "rts", t: "skip", why: no, ord: n.k, x: n.x, z: n.z });
      continue;
    }
    let ids = (n.k === "focus" ? L.filter((d) => rtsHits(d, this.rtsTgt(n.tgt)) || !rtsGun(d)) : L).map((d) => d.id),
      z = this.rtsBegin(n, ids, q.next);
    if (z.n) return;
    this.events.push({ k: "rts", t: "skip", why: z.why, ord: n.k, x: n.x, z: n.z });
  }
  /* rút lui xong thì ở yên tại chỗ an toàn, không chạy ra đuổi */
  if (q.k === "retreat") {
    q.end = 0;
    q.k = "hold";
    q.st = "stay";
    return;
  }
  for (let d of L) {
    d.rt = 0;
    d.rtK = d.rtB = void 0;
    q.k === "focus" && (d.foc = null);
  }
};
var rtsHome = (d) => (ee[d.type].aircraft ? !d.acDest : d.state !== "move" && !d.exit);
Ki.prototype.rtsRun = function (q, L) {
  let T = this.time,
    K = RTS_ORD[q.k];
  if (q.k === "hold") return;
  if (q.k === "focus") {
    let m = this.rtsTgt(q.tgt);
    if (!m) return this.rtsDone(q, L, "Đã hạ mục tiêu.");
    let seen = !this.needSight || (m.den ? m.known : m.seen) || m.under;
    if (seen && !m.under) (q.x = m.x), (q.z = m.z), (q.see = T);
    else if (T - q.see > (L.some((d) => At(d.x - q.x, d.z - q.z) < 35) ? RTS_CFG.lost : 20)) return this.rtsDone(q, L, "Mất dấu mục tiêu, thôi dồn hỏa lực.");
    if (seen && !m.under) this.rtsClose(q, L, m);
    else if (!(q.th > T)) {
      /* tới chỗ thấy lần cuối */
      q.th = T + 2;
      this.rtsClose(q, L, { x: q.x, z: q.z, r: m.r, alt: m.alt, type: m.type });
    }
    return;
  }
  if (q.k === "escort") {
    let u = this.rtsTgt(q.tgt) || this.rtsNoiTo(q);
    if (!u) return this.rtsDone(q, L, "Đối tượng hộ tống đã mất. Nhóm dừng lại chờ lệnh.");
    q.tsq = (q.tgt.t === "d" && u.sq) || 0;
    if (this.rtsFight(q, L, [u.x, u.z, RTS_CFG.escortR])) return;
    this.rtsSettle(L);
    let far = At(u.x - q.px, u.z - q.pz);
    if ((far > 7 && !(q.th > T)) || (q.st === "fight" && T - q.calm > RTS_CFG.back)) {
      q.th = T + 0.9;
      q.st = "go";
      this.rtsGuardPost(q, L, u);
    }
    this.rtsCruise(q, L);
    return;
  }
  if (q.k === "zone") {
    this.rtsMend(q, L);
    if (this.rtsFight(q, L, [q.x, q.z, q.r])) return;
    if (q.st === "fight" && T - q.calm > RTS_CFG.back) (q.st = "go"), this.rtsBack(q, L);
    this.rtsSettle(L);
    q.st === "go" && L.every(rtsHome) && !this.rtsTidy(q, L) && ((q.st = "stay"), (q.fix = 0));
    /* có lệnh nối hàng thì thủ xong một lượt yên tĩnh mới đi tiếp */
    if (q.st === "stay" && q.next.length && T - q.calm > 3) return this.rtsDone(q, L, "");
    this.rtsCruise(q, L);
    return;
  }
  if (q.k === "attack" || q.k === "patrol") {
    if (this.rtsFight(q, L, null)) return;
    let p = q.k === "patrol" ? q.pts[q.i] : [q.x, q.z];
    if (q.st === "fight") {
      if (T - q.calm < RTS_CFG.clear) return;
      q.st = "go";
      this.rtsSend(q, L, p[0], p[1]);
    }
  }
  this.rtsCruise(q, L);
  this.rtsSettle(L);
  /* tới nơi: ai cũng đứng lại. Người kẹt sau cùng không được giữ cả nhóm mãi */
  let home = L.filter(rtsHome).length;
  if (home < L.length && !(home >= L.length * 0.85 && T - (q.most ||= T) > 12)) return;
  q.most = 0;
  if (q.k !== "retreat" && this.rtsTidy(q, L)) return;
  q.fix = 0;
  if (q.k === "patrol") {
    if (q.next.length) return this.rtsDone(q, L, "");
    q.i = (q.i + 1) % q.pts.length;
    (q.x = q.pts[q.i][0]), (q.z = q.pts[q.i][1]);
    if (this.rtsSend(q, L, q.x, q.z) >= L.length) this.events.push({ k: "rts", t: "skip", why: "Mốc tuần tra này không tới được, chuyển mốc kế.", ord: q.k, x: q.x, z: q.z });
    return;
  }
  this.rtsDone(q, L, "");
};
/* thợ sửa giữ khu: tới chỗ người cần chữa nhất trong vòng, xong thì về ô cũ. Mỗi thợ một người, không ra khỏi vòng */
Ki.prototype.rtsMend = function (q, L) {
  let H = L.filter((d) => ee[d.type].kind === "heal");
  if (!H.length || (q.mt > this.time && q.mt - this.time < 1)) return;
  q.mt = this.time + 0.75;
  let A = [],
    p = q.pri || 0;
  this.dhash.each(q.x, q.z, q.r + 8, (u) => {
    u.hp > 0 && u.hp < u.max && !u.rad && u.state !== "board" && At(u.x - q.x, u.z - q.z) <= q.r && A.push([u, u.hp / u.max - (p === 1 && u.r > 2.5 ? 1 : 0)]);
  });
  for (let b of this.bases) b.hp > 0 && b.hp < b.max && At(b.x - q.x, b.z - q.z) - kn <= q.r && A.push([b, b.hp / b.max - (p === 2 ? 1 : 0)]);
  /* tường và lô cốt trong khu */
  for (let s of tgNear(this, q.x, q.z, q.r)) s.prog >= 1 && s.hp < s.max * 0.98 && A.push([s, s.hp / s.max]);
  for (let w of this.works) w.type === "lo_cot" && w.hp > 0 && w.prog >= 1 && w.hp < w.max && At(w.x - q.x, w.z - q.z) <= q.r && A.push([w, w.hp / w.max]);
  A.sort((a, b) => a[1] - b[1]);
  let took = new Map();
  for (let d of H) {
    if (d.exit) continue;
    let R = ee[d.type].range,
      c = null,
      cs = 1e9;
    for (let [u, v] of A) {
      if (u === d) continue;
      /* người thứ hai tới cùng một chỗ chỉ khi không còn ai khác cần */
      let s = v + (took.get(u) || 0) * 0.6 + At(u.x - d.x, u.z - d.z) / 400;
      s < cs && ((cs = s), (c = u));
    }
    if (!c) {
      /* yên: về ô của mình */
      let s = q.slots && q.slots[d.id];
      if (q.st !== "go" && s && d.state !== "move" && At(s[0] - d.x, s[1] - d.z) > 4) {
        let f = this.rtsFlow(q.x, q.z, d.cls, [d]);
        f && this.reaches(f, d) && this.rtsWalk(d, s, f);
      }
      continue;
    }
    took.set(c, (took.get(c) || 0) + 1);
    let cr = c.r || kn;
    if (At(c.x - d.x, c.z - d.z) - cr <= R * 0.85) d.state === "move" && q.st !== "go" && this.rtsHalt(d);
    else if (!(d.rtT > this.time)) (d.rtT = this.time + 1.5), this.rtsNear(d, { x: c.x, z: c.z, r: cr }, [q.x, q.z, q.r]);
  }
};
/* xe to đi qua hay đẩy lính ra khỏi ô, hoặc có người dừng sớm vì bị chắn: về lại ô, tối đa hai lượt */
Ki.prototype.rtsTidy = function (q, L) {
  if ((q.fix || 0) >= 2 || !q.slots) return !1;
  q.fix = (q.fix || 0) + 1;
  let n = 0;
  for (let d of L) {
    let s = q.slots[d.id];
    if (!s || !rtsHome(d) || d.tt || d.target?.hp > 0 || At(s[0] - d.x, s[1] - d.z) <= 4) continue;
    let f = this.rtsFlow(q.x, q.z, d.cls, [d]);
    f && this.reaches(f, d) && (this.rtsWalk(d, s, f), n++);
  }
  return n > 0;
};
/* gần tới ô mà bị đồng đội đứng chắn, 4,5 giây không nhích thêm được: đứng lại ngay đó, đừng chen đẩy mãi */
Ki.prototype.rtsSettle = function (L) {
  for (let d of L) {
    if (d.state !== "move" || !d.slot || d.exit) continue;
    let l = At(d.slot[0] - d.x, d.slot[1] - d.z);
    if (l > 26 + d.r) d.rtL = 1e9;
    else if (!(l > (d.rtL ?? 1e9) - 1)) (d.rtL = l), (d.rtU = this.time);
    else if (this.time - d.rtU > 4.5) (d.rtL = 1e9), this.rtsHalt(d);
  }
};
/* có đánh nhau thì dừng, người chưa tới tầm vào tiếp sức. lim: vòng không được ra khỏi. Trả về true khi đang giao chiến */
Ki.prototype.rtsFight = function (q, L, lim) {
  let T = this.time,
    hot = [],
    cold = [];
  for (let d of L) {
    if (d.exit || !rtsGun(d)) continue;
    if (d.team && !d.team.one && this.smLead(d.team) !== d) continue;
    let m = d.target && d.target.hp > 0 && !d.target.under && rtsHits(d, d.target) && d.target.den === void 0 && At(d.target.x - d.x, d.target.z - d.z) - d.target.r <= this.rtsReach(d) + 2 ? d.target : this.rtsSee(d);
    if (m && m.den && q.k !== "attack") m = null;
    m ? hot.push([d, m]) : cold.push(d);
  }
  if (lim) {
    /* thủ vùng, hộ tống: quái đã thấy vào trong vòng (nới 12 ô) là chặn, dù chưa ai đủ tầm */
    let best = null,
      bd = 1e9;
    this.mhash.each(lim[0], lim[1], lim[2] + 14, (m) => {
      if (m.hp <= 0 || m.den || m.under || !this.canSee(m)) return;
      let e = At(m.x - lim[0], m.z - lim[1]) - m.r;
      e < lim[2] + 12 && e < bd && ((bd = e), (best = m));
    });
    best && !hot.length && cold.length && hot.push([null, best]);
  }
  if (!hot.length) return !1;
  q.calm = T;
  q.st = "fight";
  /* tiến công: hai nửa tổ thay nhau bước lên (units/giao-tranh-sim.js); những người khác đứng lại bắn */
  let tien = q.k === "attack" && !lim;
  for (let [d, m] of hot) if (d) (!tien || !m || !this.gtTien(d, m)) && (d.state === "move" || d.acDest) && !(d.tt && d.tt.hunting) && this.rtsHalt(d), (d.rtK = d.rtB = void 0);
  for (let d of cold) {
    if (ee[d.type].halt && lim) continue;
    let m = null,
      bd = lim ? 1e9 : RTS_CFG.near;
    for (let [u, w] of hot) {
      if (!rtsHits(d, w)) continue;
      let e = u ? Math.min(At(u.x - d.x, u.z - d.z), At(w.x - d.x, w.z - d.z)) : At(w.x - d.x, w.z - d.z);
      e < bd && ((bd = e), (m = w));
    }
    if (!m || d.rtT > T) continue;
    d.rtT = T + 1.2;
    d.rtK = d.rtB = void 0;
    this.rtsNear(d, m, lim ? [lim[0], lim[1], lim[2] + 4] : null);
  }
  return !0;
};
/* đi theo đội hình: mỗi người lệch dần về chỗ của mình quanh tâm nhóm khi đất trống; vào khe hẹp thì thôi lệch, cả nhóm tự nối đuôi */
Ki.prototype.rtsCruise = function (q, L) {
  let K = RTS_ORD[q.k],
    A = L.filter((d) => d.state === "move" && d.field && !d.tt && !ee[d.type].aircraft),
    off = () => {
      for (let d of A) d.rtK = d.rtB = void 0;
    };
  if (!q.rel || A.length < 3 || q.k === "retreat") return off();
  let x = 0,
    z = 0,
    hx = 0,
    hz = 0,
    v = 1e9;
  for (let d of A) {
    (x += d.x), (z += d.z);
    if (d.hx === d.hx) (hx += d.hx || 0), (hz += d.hz || 0);
    v = Math.min(v, ee[d.type].speed * this.mul(d.type, "spd"));
  }
  x /= A.length;
  z /= A.length;
  let s = At(hx, hz);
  if (s < A.length * 0.35 || At(q.x - x, q.z - z) < 50) return off();
  hx /= s;
  hz /= s;
  let k = q.dx === void 0 ? 1 : 0.4;
  q.dx = (q.dx || 0) * (1 - k) + hx * k;
  q.dz = (q.dz || 0) * (1 - k) + hz * k;
  let l = At(q.dx, q.dz) || 1,
    fx = q.dx / l,
    fz = q.dz / l,
    R = 0,
    y0 = 0,
    n = 0;
  for (let d of A) {
    let r = q.rel[d.id];
    r && ((R += r[0]), (y0 += r[1]), n++);
  }
  if (!n) return off();
  R /= n;
  y0 /= n;
  for (let d of A) {
    let r = q.rel[d.id];
    if (!r) continue;
    let f = r[0] - R,
      t = r[1] - y0,
      wx = x + fx * f + fz * t,
      wz = z + fz * f - fx * t,
      ex = wx - d.x,
      ez = wz - d.z,
      e = At(ex, ez),
      ahead = ex * fx + ez * fz;
    /* chỗ mong muốn đứng được và đi thẳng tới được, phía trước cũng thoáng: lệch về đó */
    d.rtB = e > 2 && this.map.ok(wx, wz, d.cls) && this.map.line(d.x, d.z, wx + fx * 10, wz + fz * 10, d.cls) ? [((ex - fx * ahead) / Math.max(14, e)) * 0.7, ((ez - fz * ahead) / Math.max(14, e)) * 0.7] : void 0;
    d.rtK = K.pace ? Math.max(0.3, Math.min(1, (v / (ee[d.type].speed * this.mul(d.type, "spd"))) * (1 + Math.max(-0.6, ahead / 25)))) : void 0;
  }
};
/* câu ngắn cho giao diện: quân này đang làm gì */
Ki.prototype.rtsSay = function (d) {
  let q = d.rt && this.rts && this.rts.ord.find((o) => o.id === d.rt);
  if (!q) return d.state === "move" ? "Đang đi" : "Chờ lệnh";
  let K = RTS_ORD[q.k];
  return K.s + (q.st === "fight" ? " · đang đánh" : "") + (q.next.length ? ` · nối ${q.next.length}` : "");
};
/* ---------- quân đoàn 1–9 ---------- */
Ki.prototype.grpGet = function (n) {
  if (!this.rts) return [];
  let G = this.rts.grp[n],
    A = this.defs.filter((d) => G.includes(d.id) && d.hp > 0);
  /* bỏ hẳn ID đã chết; quân đang ở trong khoang (stored) vẫn còn thuộc quân đoàn */
  if (A.length < G.length) {
    let in_ = new Set(this.stored.flatMap((s) => (s.us || []).map((u) => u.id)));
    this.rts.grp[n] = G.filter((id) => in_.has(id) || A.some((d) => d.id === id));
  }
  return A;
};
Ki.prototype.grpSet = function (n, ids, add) {
  let R = rtsOf(this),
    L = this.rtsUnits(ids).filter((d) => !ee[d.type].worker).map((d) => d.id);
  if (!L.length) return 0;
  R.grp[n] = add ? [...new Set([...R.grp[n], ...L])] : L;
  return L.length;
};
/* ---------- móc nối vào mô phỏng có sẵn ---------- */
{
  let sd = Ki.prototype.stepDefs;
  Ki.prototype.stepDefs = function (t) {
    this.rts && this.rtsStep(t);
    sd.call(this, t);
  };
}
/* Titan, Pháo Công Thành: có lệnh dồn hỏa lực thì vũ khí chính bắn đúng mục tiêu đó khi nó ở trong tầm */
for (let name of ["ttGatPick", "ttPlPick"]) {
  let f = Ki.prototype[name];
  Ki.prototype[name] = function (n, foes, cells, R) {
    let m = n.foc && foes.find((q) => q.id === n.foc);
    return m && m.hp > 0 && !ttAir(m) && ttDist(n, m) <= R ? m : f.call(this, n, foes, cells, R);
  };
}
{
  let tp = Ki.prototype.t6Pick;
  Ki.prototype.t6Pick = function (n, foes, w, x = n.x, z = n.z, R = 60, used) {
    let m = (w === "twin" || w === "hunt") && n.foc && foes.find((q) => q.id === n.foc);
    return m && m.hp > 0 && !ttAir(m) && At(m.x - x, m.z - z) - m.r <= R ? m : tp.call(this, n, foes, w, x, z, R, used);
  };
  let cf = Ki.prototype.ctFarthest;
  Ki.prototype.ctFarthest = function (n) {
    let m = n.foc && this.mons.find((q) => q.id === n.foc);
    return m && m.hp > 0 && !m.under && this.canSee(m) && At(m.x - n.x, m.z - n.z) - m.r <= this.rangeOf(n) ? m : cf.call(this, n);
  };
}
