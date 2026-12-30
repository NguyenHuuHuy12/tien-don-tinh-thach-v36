/**
 * Tổ đội bộ binh và cấp kinh nghiệm (V43): phần mô phỏng.
 *  - g.sqs = {seq, at, bat, wv, L: {[id]: {id, t, m: [id quân], peak, to, tt, nx}}} là dữ liệu trơn nên mốc lưu cất được. d.sq = số tổ, 0 là không thuộc tổ nào.
 *      ct: {[lượt mua]: [số người còn đang trên khoang, giữ chỗ tới giây nào]}, chỗ đã hứa nên lượt mua khác không chen vào làm một lượt bị xé đôi.
 *      t: loại quân; peak: quân số lúc đông nhất kể từ lần ghép gần nhất; to: đang đi ghép vào tổ nào, tt: từ lúc nào; nx: lần xét kế.
 *  - Vào tổ: lính vừa đáp hoặc vừa ra khỏi nhà lính nhập vào tổ cùng loại còn chỗ ở gần, không có thì lập tổ mới. Một lần mua luôn ở chung một tổ.
 *  - Ghép tổ: tổ còn không quá nửa quân số, đã yên súng, sẽ đi tới tổ cùng loại gần nhất còn đủ chỗ rồi nhập vào. Hai tổ thiếu người đứng cạnh nhau thì nhập luôn.
 *      Ai giữ cấp người nấy. Tổ đang Giữ vị trí không tự đi nhưng vẫn nhận người. Tổ Mưa Thép chỉ ghép với tổ Mưa Thép (sqRain), luôn ngoài giới hạn quân.
 *  - Cấp: d.xp là số đợt đã đánh thật (đủ LV_CFG.need giây giao chiến) và còn sống; d.lv = 0…4. Máu, sát thương cộng theo lvK, tính trên chỉ số gốc.
 *  - Mọi lệnh của người chơi đi qua issue, order, rtsBegin; SQ_AI = 1 đánh dấu đoạn máy tự ra lệnh, ngoài đoạn đó lệnh nào tới cũng hủy việc tự động.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var SQ_AI = 0;
function sqAll(g) {
  return (g.sqs ||= { seq: 0, at: 0, bat: 0, wv: 0, L: {} });
}
/* ba người của Mưa Thép và chiến dịch là Tổ Hợp SM ba loại (units/sm-team.js), không phải tổ đội */
var sqKind = (d) => SQ_CAP[d.type] > 0 && !d.untarget && !d.rescue && !(d.team && !d.team.one);
/* quân Mưa Thép có chỉ số riêng và nằm ngoài giới hạn, nên không ghép chung với quân mua */
var sqRain = (d) => d.source === "steelRain";
var sqOut = (d) => d.state === "board" || !!d.exit || !!d.lc || !!d.lcGo;
/* tổ của một quân (null: không thuộc tổ nào) */
Ki.prototype.sqGet = function (d) {
  return (d && d.sq && this.sqs && this.sqs.L[d.sq]) || null;
};
/* mọi người còn sống cùng tổ với quân id, kể cả nó. Giao diện chọn quân dùng. Không đọc s.m vì danh sách đó nửa giây mới dựng lại một lần, còn cả người vừa chết */
Ki.prototype.sqMates = function (id) {
  let d = this.defs.find((q) => q.id === id);
  return d && d.sq ? this.defs.filter((q) => q.sq === d.sq && q.hp > 0).map((q) => q.id) : [id];
};
/* thêm cả tổ của từng người trong danh sách */
Ki.prototype.sqWhole = function (ids) {
  let S = ids instanceof Set ? ids : new Set(ids);
  if (!this.sqs) return S;
  let out = new Set(S),
    Q = new Set();
  for (let d of this.defs) d.sq && S.has(d.id) && Q.add(d.sq);
  if (Q.size) for (let d of this.defs) d.hp > 0 && Q.has(d.sq) && out.add(d.id);
  return out;
};
function sqPut(s, d) {
  d.sq = s.id;
  s.m.includes(d.id) || s.m.push(d.id);
  s.peak = Math.max(s.peak, s.m.length);
}
/* số chỗ tổ s đang giữ cho người của các lượt mua chưa đáp hết */
function sqDue(g, s) {
  let n = 0;
  if (s.ct) for (let b in s.ct) s.ct[b][1] > g.time ? (n += s.ct[b][0]) : delete s.ct[b];
  return n;
}
var sqGrps = (g, id) => (g.rts ? g.rts.grp.reduce((a, L, n) => (L.includes(id) && a.push(n), a), []) : []);
/* lính mới vào tổ. pod: khoang hoặc tùy chọn lúc sinh quân ({bat, batN} một lần mua, lg quân đoàn đã đặt) */
Ki.prototype.sqEnter = function (d, pod) {
  if (!sqKind(d)) return;
  let S = sqAll(this),
    cap = SQ_CAP[d.type],
    b = (pod && pod.bat) || 0,
    n = (pod && pod.batN) || 1,
    lg = (pod && pod.lg) || 0,
    best = null,
    host = null,
    bd = SQ_CFG.join;
  if (b) for (let s of Object.values(S.L)) if (s.ct && s.ct[b] && s.t === d.type) best = s;
  if (!best)
    for (let q of this.defs) {
      if (q === d || q.type !== d.type || q.pl !== d.pl || !(q.hp > 0) || !q.sq || q.rally !== d.rally || sqRain(q) !== sqRain(d)) continue;
      let e = At(q.x - d.x, q.z - d.z);
      if (e >= bd || (d.rally === void 0 && (sqOut(q) || q.state === "move" || q.fall))) continue;
      let s = S.L[q.sq];
      if (!s || s.to || s.m.length + sqDue(this, s) + n > cap || (lg && !sqGrps(this, q.id).includes(lg))) continue;
      (bd = e), (best = s), (host = q);
    }
  if (!best) best = S.L[++S.seq] = { id: S.seq, t: d.type, m: [], peak: 0, to: 0, tt: 0, nx: 0, ct: {} };
  if (b) {
    let c = (best.ct ||= {});
    c[b] ||= [n, this.time + SQ_CFG.due];
    --c[b][0] > 0 || delete c[b];
  }
  sqPut(best, d);
  smTo(this, best, d);
  host && this.sqAdopt([d], host);
};
/* người mới nhận lệnh, quân đoàn và công tắc của tổ đang nhận */
Ki.prototype.sqAdopt = function (A, h) {
  let ids = A.map((d) => d.id),
    q = h.rt && this.rts && this.rts.ord.find((o) => o.id === h.rt);
  this.rtsDrop(ids);
  for (let d of A) {
    d.mute = h.mute;
    d.nf = h.nf;
    d.foc = h.foc;
    d.still = h.still;
    if (q) (d.rt = q.id), q.ids.includes(d.id) || q.ids.push(d.id);
  }
  if (this.rts)
    for (let L of this.rts.grp) {
      if (L.includes(h.id)) for (let i of ids) L.includes(i) || L.push(i);
    }
};
/* tổ s nhập vào tổ t */
Ki.prototype.sqJoin = function (s, t, U) {
  let A = U.get(s.id) || [],
    h = (U.get(t.id) || [])[0];
  if (!A.length || !h) return;
  /* tổ nhận cũng vào quân đoàn của tổ tới, để không quân đoàn nào mất người */
  if (this.rts) for (let L of this.rts.grp) if (L.includes(A[0].id)) for (let d of U.get(t.id)) L.includes(d.id) || L.push(d.id);
  for (let d of A) sqPut(t, d), smTo(this, t, d);
  t.peak = t.m.length;
  if (s.ct) t.ct = { ...t.ct, ...s.ct };
  /* sĩ quan của tổ tới sang theo, trừ khi tổ nhận đã có sĩ quan */
  if (s.sqh) {
    let o = this.defs.find((d) => d.id === s.sqh);
    o && (t.sqh ? (o.sq = 0) : ((o.sq = t.id), (t.sqh = o.id), A.push(o)));
    s.sqh = 0;
  }
  s.m = [];
  delete this.sqs.L[s.id];
  this.sqAdopt(A, h);
  U.set(t.id, U.get(t.id).concat(A));
  U.delete(s.id);
  let x = h.x,
    z = h.z;
  this.events.push({ k: "sqmerge", t: t.t, x, z, n: t.m.length, id: h.id });
  typeof swMerge === "function" && swMerge(this, x, z);
};
/* ---------- nhịp chung: dựng lại danh sách, đếm giao chiến, chấm cấp, ghép tổ ---------- */
Ki.prototype.sqStep = function (dt) {
  let S = sqAll(this);
  if ((S.at -= dt) > 0) return;
  S.at = SQ_CFG.tick;
  let T = this.time,
    U = new Map(),
    odd = [],
    SI = [];
  for (let s of Object.values(S.L)) (s.m = []), (s.sqh = 0);
  for (let d of this.everyUnit()) {
    if (!(d.hp > 0)) continue;
    T - d.fgT < 1.2 && (d.fg += SQ_CFG.tick);
    if (!sqKind(d)) {
      sqhLa(d) && d.sq && SI.push(d);
      continue;
    }
    let s = S.L[d.sq];
    if (!s || s.t !== d.type) {
      odd.push(d);
      continue;
    }
    s.m.push(d.id);
    U.has(s.id) ? U.get(s.id).push(d) : U.set(s.id, [d]);
  }
  /* quân có từ trước khi chia tổ (bản lưu cũ, sân tập): lập tổ tại chỗ */
  for (let d of odd) {
    d.sq = 0;
    this.sqEnter(d);
    U.has(d.sq) ? U.get(d.sq).push(d) : U.set(d.sq, [d]);
  }
  for (let s of Object.values(S.L)) s.m.length || delete S.L[s.id];
  /* sĩ quan của từng tổ; tổ đã hết người hoặc đã có sĩ quan khác thì sĩ quan này đứng riêng */
  for (let d of SI) {
    let s = S.L[d.sq];
    s && !s.sqh ? (s.sqh = d.id) : (d.sq = 0);
  }
  this.lvTick();
  this.sqMerge(U);
};
Ki.prototype.sqMerge = function (U) {
  let S = this.sqs,
    T = this.time,
    I = new Map(),
    info = (s) => {
      let a = I.get(s.id);
      if (a) return a;
      let L = U.get(s.id) || [],
        n = L.length || 1,
        x = 0,
        z = 0,
        f = -99,
        ok = L.length > 0;
      for (let d of L) {
        (x += d.x), (z += d.z);
        d.fgT > f && (f = d.fgT);
        (sqOut(d) || d.fall || d.rally !== void 0) && (ok = !1);
      }
      I.set(s.id, (a = { L, n: L.length + sqDue(this, s), x: x / n, z: z / n, calm: T - f > SQ_CFG.calm, ok, q: 0, foe: -1 }));
      let r = L[0] && L[0].rt;
      r && this.rts && (a.q = this.rts.ord.find((o) => o.id === r) || 0);
      return a;
    },
    foe = (a) => {
      if (a.foe < 0) a.foe = this.rtsNearFoe(a.x, a.z, SQ_CFG.foe) ? 1 : 0;
      return a.foe;
    };
  for (let s of Object.values(S.L)) {
    if (!S.L[s.id]) continue;
    let cap = SQ_CAP[s.t],
      a = info(s);
    if (s.to) {
      let t = S.L[s.to],
        b = t && info(t);
      if (!t || !a.ok || !b.ok || a.n + b.n > sqMax(s.t) || T - s.tt > SQ_CFG.walk || foe(a)) {
        s.to = 0;
        s.nx = T + SQ_CFG.redo;
        continue;
      }
      if (a.L.every((d) => At(d.x - b.x, d.z - b.z) < SQ_CFG.near + 6 || d.state !== "move")) {
        if (At(a.x - b.x, a.z - b.z) < SQ_CFG.join + 8) this.sqJoin(s, t, U), I.delete(t.id);
        else s.to = 0;
      }
      continue;
    }
    if (T < s.nx || !a.ok || a.n >= cap) continue;
    s.nx = T + 1;
    let few = a.n <= s.peak / 2;
    if (!few && (a.n > cap / 2 || !a.calm)) continue;
    /* đang làm lệnh dở thì để làm xong: chỉ ghép với tổ cùng lệnh, hoặc khi đã đứng yên theo lệnh */
    if (a.q && a.q.st !== "stay" && a.q.k !== "hold") continue;
    let still = !!a.q,
      best = null,
      /* đang giao tranh thì chỉ gộp với tổ đứng ngay cạnh, không bỏ chỗ đi tìm */
      bd = few && a.calm ? SQ_CFG.seek : SQ_CFG.near,
      G = sqGrps(this, a.L[0].id);
    for (let t of Object.values(S.L)) {
      if (t === s || t.t !== s.t || t.to) continue;
      let b = info(t);
      if (!b.ok || b.L[0].pl !== a.L[0].pl || sqRain(b.L[0]) !== sqRain(a.L[0]) || a.n + b.n > (few ? sqMax(s.t) : cap) || b.n < a.n || (b.n === a.n && few && b.n <= t.peak / 2 && t.id > s.id)) continue;
      let e = At(a.x - b.x, a.z - b.z);
      if (e >= bd) continue;
      /* tổ đang được giao chỗ chỉ gộp trong cùng một lệnh; tổ nhận đang đi thì chờ nó dừng */
      if (still ? b.q !== a.q : b.q && b.q.st !== "stay" && b.q.k !== "hold") continue;
      if (!b.q && b.L[0].state === "move") continue;
      let H = sqGrps(this, b.L[0].id);
      if (G.length && H.length && !G.some((n) => H.includes(n))) continue;
      (bd = e), (best = t);
    }
    if (!best) {
      s.nx = T + SQ_CFG.redo;
      continue;
    }
    let b = info(best);
    if (bd > SQ_CFG.near && still && a.q.k === "hold") continue;
    if (bd <= SQ_CFG.near) {
      this.sqJoin(s, best, U);
      I.delete(best.id);
      continue;
    }
    if (foe(a) || !b.calm || foe(b)) continue;
    SQ_AI = 1;
    let go = this.order(new Set(a.L.map((d) => d.id)), b.x, b.z);
    SQ_AI = 0;
    go ? ((s.to = best.id), (s.tt = T)) : (s.nx = T + SQ_CFG.redo * 3);
  }
};
/* ---------- cấp ---------- */
/* một đợt vừa xong: ai đánh đủ lâu và còn sống thì được một điểm */
Ki.prototype.lvCredit = function () {
  let C = this.card && this.card.act,
    k = C && C.id === "huan" && this.wave >= C.w ? 2 : 1,
    M = new Map();
  for (let d of this.everyUnit()) d.sq && d.hp > 0 && M.set(d.sq, Math.max(M.get(d.sq) || 0, d.fg));
  let up = 0;
  for (let d of this.everyUnit()) {
    let f = d.fg;
    d.fg = 0;
    if (!(d.hp > 0) || LV_CFG.no[d.type] || d.untarget) continue;
    if (f < LV_CFG.need && !(f >= LV_CFG.part && (M.get(d.sq) || 0) >= LV_CFG.need)) continue;
    d.xp += k;
    let n = 0;
    while (n < 4 && d.xp >= LV_CFG.xp[n + 1]) n++;
    n > d.lv && (this.lvSet(d, n), up++);
  }
  up && this.events.push({ k: "lvup", n: up });
};
/* đặt cấp: giữ nguyên tỷ lệ máu */
Ki.prototype.lvSet = function (d, n) {
  if (LV_CFG.no[d.type]) return;
  n = Math.max(0, Math.min(4, n | 0));
  let k = lvK(n) / lvK(d.lv);
  d.max *= k;
  d.hp *= k;
  d.lv = n;
  d.xp = Math.max(d.xp, LV_CFG.xp[n]);
  d.lvT = this.time;
};
/* đợt nào vừa xong. Thử thách: dọn gần hết đợt, hoặc đợt kế đã ra; chiến dịch: màn báo hoàn thành đợt */
Ki.prototype.lvTick = function () {
  let S = this.sqs,
    C = this.camp;
  if (C) {
    if (C.phase === "wave") S.wv = 1;
    else if (S.wv) (S.wv = 0), this.lvCredit();
    return;
  }
  if (!this.free && (this.sandbox || !(this.total < 1e6))) return;
  if (S.wv && this.time - S.wt > 25 && !this.queue.length && !this.bossWait.length && this.foes() < 3) (S.wv = 0), this.lvCredit();
};
{
  let lw = Ki.prototype.launchWave;
  Ki.prototype.launchWave = function () {
    let S = sqAll(this);
    S.wv && this.lvCredit();
    let r = lw.call(this);
    S.wv = 1;
    S.wt = this.time;
    return r;
  };
  let sd = Ki.prototype.stepDefs;
  Ki.prototype.stepDefs = function (t) {
    this.sqStep(t);
    this.coStep(t);
    this.rainStep();
    this.fbStep(t);
    this.smSanStep(t);
    sd.call(this, t);
  };
  /* lệnh tới từ người chơi (hoặc từ kịch bản): thôi tự ghép, thôi tự rút */
  let or = Ki.prototype.order;
  Ki.prototype.order = function (ids, x, z) {
    SQ_AI || this.sqStop(ids);
    return or.call(this, ids, x, z);
  };
  let bg = Ki.prototype.rtsBegin;
  Ki.prototype.rtsBegin = function (o, ids, next) {
    SQ_AI || this.sqStop(ids);
    o.k === "hold" || this.lcFor(ids, o.x, o.z);
    return bg.call(this, o, ids, next);
  };
  let is = Ki.prototype.issue;
  Ki.prototype.issue = function (c) {
    /* một người nhận lệnh là cả tổ nhận lệnh */
    return is.call(this, c.ids && this.sqs ? { ...c, ids: [...this.sqWhole(c.ids)] } : c);
  };
}
Ki.prototype.sqStop = function (ids) {
  let S = ids instanceof Set ? ids : new Set(ids);
  for (let d of this.defs) {
    if (!S.has(d.id)) continue;
    let s = this.sqGet(d);
    s && (s.to = 0);
    (d.fall || d.fb) && ((d.fall = 0), (d.fb = void 0), (d.still = void 0));
    /* lệnh tay thì tổ siêu chiến binh thôi Săn chỉ huy */
    d.san && ((d.san = d.sanG = 0), (d.sanB = void 0));
  }
};
