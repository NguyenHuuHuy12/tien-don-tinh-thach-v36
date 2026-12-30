/**
 * Bầy quái trên 20 bản đồ Thử thách (V44): chọn cửa ra quân, bịt miệng hầm, chia quái đi nấp phục kích.
 *  1. Cửa: mỗi đợt có một cửa chính (hai đợt đầu chỉ một cửa, đợt 3–4 hai cửa, sau đó mọi cửa). Mũi đánh mỏ nào, đánh căn cứ thì ra từ cửa có
 *     đường ngắn tới chỗ đó nhiều hơn. Miệng hầm ở gần căn cứ chỉ mở từ đợt 4 và quân ra ít hơn. Phá ổ ở miệng hầm là bịt luôn cửa đó.
 *     Số quái, loại quái của đợt không đổi; kế hoạch chốt lúc đợt bắt đầu, chỉ con chưa kịp ra ở miệng hầm vừa bị bịt mới dời sang cửa khác.
 *  2. Phục kích: từ đợt 3, một phần nhỏ của đợt (12–20 %) tách ra, đi tới chỗ khuất gần mỏ của ta rồi nằm im. Quân ta chỉ thấy chúng khi tới gần
 *     (TTQ.thay ô). Chúng xông ra khi có người đi vào tầm, khi bị bắn, khi mỏ gần đó đang bị đánh, hoặc khi chờ quá lâu.
 * Chỉ chạy khi this.data.tt. Thuộc bundle game: không có import/export, dùng chung phạm vi theo thứ tự trong src/manifest.json.
 */
const TTQ = {
  ham: 4, // miệng hầm gần căn cứ mở từ đợt này
  hamK: 0.5, // và nhận ít quân hơn cửa thường
  chinh: 2.6, // cửa chính nhận gấp chừng này
  xa: 260, // chênh bao nhiêu ô đường đi thì cửa xa nhận ít hơn e lần
  phuc: 3, // phục kích từ đợt này
  phan: (t) => Math.min(0.2, 0.09 + 0.01 * t), // phần của đợt đi nấp
  nhom: (t) => (t < 6 ? 1 : t < 11 ? 2 : 3), // số chỗ nấp cùng lúc
  cho1: (r) => Math.round(r * 1.3), // một chỗ khuất bán kính r chứa được chừng này con
  thay: 26, // con đang nấp chỉ bị thấy trong chừng này ô
  vao: 24, // quân ta (kể cả thợ) vào gần chừng này thì xông ra
  cho: 80, // giây chờ lâu nhất
};
/* loài sống trong đầm axit: đứng dưới hồ không mất máu */
const TT_QUEN = new Set(["coc", "phun_axit"]);
/* cửa g còn mở không: miệng hầm mất ổ là bị bịt */
Ki.prototype.ttMo = function (g) {
  let o = this.data.cua[g].ham && this.data.dens.find((q) => q.dong && q.g === g);
  return !o || !!this.denAt(o.id);
};
/* chốt cửa cho đợt t. Bản đồ ghép (world/ban-do-ghep.js) chốt riêng cho từng nửa: đợt nào cũng có quái ra ở cả hai đầu */
Ki.prototype.ttChot = function (t) {
  let C = this.data.cua,
    G = C.map((_, g) => g),
    nua = this.data.ghep ? [G.filter((g) => C[g].x < this.data.w / 2), G.filter((g) => C[g].x >= this.data.w / 2)] : [G],
    P = nua.map((N, i) => this.ttNua(t, N, this.ttC?.chs ? this.ttC.chs[i] : this.ttC?.chinh)),
    gan = [],
    w = [];
  for (let q of P) for (let g in q.w) (w[g] = q.w[g]), (gan[g] = q.gan[g]);
  /* Boss và câu báo chọn một trong hai nửa */
  let i = P.length > 1 ? (this.rnd() * P.length) | 0 : 0;
  this.ttC = { chinh: P[i].chinh, chs: P.map((q) => q.chinh), gan, n: C.map(() => 0), w };
};
/* cửa chính, cửa phụ và phần của từng cửa trong nhóm cửa N; cu: cửa chính của đợt trước */
Ki.prototype.ttNua = function (t, N, cu) {
  let C = this.data.cua,
    xa = (g) => C[g].xa[0] ?? 1e4,
    giua = N.filter((g) => !C[g].ham).map(xa).sort((a, b) => a - b),
    tv = giua[giua.length >> 1] || 800,
    gan = {},
    mo = {},
    w = {};
  for (let g of N) {
    gan[g] = !!C[g].ham && xa(g) < 0.75 * tv;
    mo[g] = this.ttMo(g) && xa(g) < 1e4 && (!gan[g] || t >= TTQ.ham);
  }
  let L = N.filter((g) => mo[g] && !gan[g]),
    /* cửa chính: không lặp lại cửa chính của đợt trước nếu còn cửa khác */
    L1 = L.filter((g) => g !== cu),
    chinh = (L1.length ? L1 : L)[(this.rnd() * (L1.length || L.length)) | 0] ?? N[0],
    phu = t > 2 && t < 5 ? L.filter((g) => g !== chinh)[(this.rnd() * (L.length - 1)) | 0] : -1;
  for (let g of N) w[g] = !mo[g] ? 0 : g === chinh ? TTQ.chinh : t <= 2 ? 0 : gan[g] ? TTQ.hamK : t < 5 && g !== phu ? 0 : 0.7 + 0.6 * this.rnd();
  return { chinh, gan, w };
};
/* một chỗ ra quân. m: mỏ mà mũi này nhắm (bỏ trống là căn cứ); p: phần ra ở ổ gần, ổ xa, rìa bản đồ */
Ki.prototype.ttCho = function (m, p, dens, g0 = -1) {
  let C = this.data.cua,
    T = this.ttC,
    k = m ? this.data.mines.findIndex((q) => q.id === m.id) + 1 : 0,
    d = C.map((c) => c.xa[k] ?? 1e4),
    /* miệng hầm nằm sát nơi bị đánh: không lấy nó làm mốc, kẻo các cửa thường bị coi là quá xa */
    lo = Math.min(...d.filter((_, g) => T.w[g] > 0 && !T.gan[g])),
    W = T.w.map((w, g) => w * Math.exp(-Math.max(0, d[g] - lo) / TTQ.xa)),
    g = g0;
  if (g < 0) {
    let r = this.rnd() * W.reduce((a, b) => a + b, 0);
    g = W.findIndex((w) => (r -= w) < 0 && w > 0);
    g < 0 && (g = T.chinh);
  }
  T.n[g]++;
  let L = dens.filter((q) => q.g === g),
    z = this.rnd(),
    A = L.filter((q) => q.tier === 1),
    B = L.filter((q) => q.tier === 2),
    o = z < p[0] && A.length ? A : z < p[0] + p[1] && B.length ? B : null;
  if (o) {
    /* quanh miệng ổ, phía quay về căn cứ */
    let q = o[(this.rnd() * o.length) | 0],
      b = this.bases[0],
      a = Math.atan2(b.z - q.z, b.x - q.x) + (this.rnd() - 0.5) * 2.4,
      r = 12 + this.rnd() * 13;
    return { den: q.id, line: 0, g, x: q.x + Math.cos(a) * r, z: q.z + Math.sin(a) * r };
  }
  return { line: 0, g, ...this.ttRia(g) };
};
/* chỗ ở miệng cửa g; boss: ngay giữa miệng cửa */
Ki.prototype.ttRia = function (g, boss) {
  let N = this.data.nests.filter((n) => n.g === g && n.boss === !!boss),
    n = N[(this.rnd() * N.length) | 0],
    v = boss ? 12 : 1 + this.rnd() * 18,
    e = boss ? 0 : (this.rnd() - 0.5) * 11;
  return { x: n.x + n.ux * v - n.uz * e, z: n.z + n.uz * v + n.ux * e };
};
/* ổ e.den vừa bị phá khi con này chưa ra: ra ở miệng cửa cũ, cửa đã bịt thì sang cửa còn mở gần nhất */
Ki.prototype.ttDoi = function (e) {
  let C = this.data.cua,
    g = e.g;
  if (!this.ttMo(g)) {
    let L = C.map((c, i) => [i, At(c.x - C[g].x, c.z - C[g].z)]).filter(([i]) => this.ttMo(i));
    L.sort((a, b) => a[1] - b[1]);
    L.length && (g = L[0][0]);
  }
  return { g, ...this.ttRia(g) };
};
/* cửa cho Boss: cửa chính của đợt; đã bị bịt thì cửa thường đầu tiên còn mở */
Ki.prototype.ttBoss = function () {
  let g = this.ttC ? this.ttC.chinh : 0;
  this.ttMo(g) || (g = this.data.cua.findIndex((c, i) => !c.ham && this.ttMo(i)));
  return this.ttRia(Math.max(0, g), !0);
};
/* tên các cửa của đợt vừa chốt, cửa đông quân nhất trước (báo cho người chơi) */
Ki.prototype.ttTen = function () {
  let T = this.ttC,
    s = T.n.reduce((a, b) => a + b, 0) || 1;
  return T.n
    .map((n, g) => [n / s, this.data.cua[g].ten])
    .filter((q) => q[0] > 0.06)
    .sort((a, b) => b[0] - a[0])
    .map((q) => q[1]);
};

/* ---------- phục kích ---------- */
/* đích là một chỗ nấp, nằm chung bảng với đích là mỏ (swarm/hunt.js) */
Ki.prototype.napGoal = function (p) {
  let L = this.goals,
    g = L.find((q) => q.nap === p.id);
  g || L.push((g = { id: p.id, i: 40 + L.length, goal: 1, x: p.x, z: p.z, hp: 1e12, max: 1e12, state: "goal", line: -1, alarm: 0, name: "chỗ nấp " + p.id, chase: null, mine: null, nap: p.id, r: p.r }));
  return g;
};
/* tách một phần đợt t đi nấp, gọi sau khi đã chia mũi */
Ki.prototype.ttPhuc = function (t, dens) {
  if (t < TTQ.phuc || this.sandbox) return [];
  let giu = this.mines.filter((m) => m.held || m.cap > 0.3);
  if (!giu.length) return [];
  let L = this.data.an
    .map((p) => {
      let dm = Math.min(...giu.map((m) => At(m.x - p.x, m.z - p.z))),
        dq = 1e9;
      for (let d of this.defs) d.hp > 0 && (dq = Math.min(dq, At(d.x - p.x, d.z - p.z)));
      for (let w of this.works) w.hp > 0 && (dq = Math.min(dq, At(w.x - p.x, w.z - p.z)));
      /* đang trong tầm mắt quân ta thì không ai tới nấp ở đó */
      return { p, ok: dm < 210 && dq > 48 && p.nha > 130 && !this.frSee(p.x, p.z) && !(this.goals.find((g) => g.nap === p.id)?.m > 0), s: dm + 90 * this.rnd() };
    })
    .filter((q) => q.ok)
    .sort((a, b) => a.s - b.s)
    .slice(0, TTQ.nhom(t));
  if (!L.length) return [];
  /* chỉ quái chạy đất loại thường, không thuộc nhóm của chỉ huy nào */
  let Q = this.queue.filter((e) => e.w === t && !e.final && !e.tok && !Nt[e.type].fly && !Nt[e.type].special && !Nt[e.type].boss && !Nt[e.type].big && !Nt[e.type].brood && !Nt[e.type].boom),
    n = Math.min(Q.length, Math.round(this.queue.filter((e) => e.w === t).length * TTQ.phan(t)), L.reduce((a, q) => a + TTQ.cho1(q.p.r), 0)),
    C = L.map((q) => TTQ.cho1(q.p.r));
  for (let k = 0; k < n; k++) {
    let e = Q.splice((this.rnd() * Q.length) | 0, 1)[0],
      j = L.reduce((a, _, i) => (C[i] > C[a] ? i : a), 0),
      { p } = (C[j]--, L[j]),
      g = this.ttC.w.map((w, i) => [i, w > 0 ? (p.cua[i] ?? 1e4) : 1e5]).sort((a, b) => a[1] - b[1])[0][0];
    this.ttC.n[e.g]--;
    e.den = void 0;
    Object.assign(e, this.ttCho(null, [0, 0], dens, g));
    e.cg = this.napGoal(p).i;
  }
  return L.map((q) => q.p.id);
};
/* mỗi nửa giây (gọi từ huntStep): ai tới nơi thì nằm xuống; đủ điều kiện thì cả nhóm xông ra. m đang có cg là chỗ nấp */
Ki.prototype.napStep = function (g) {
  let L = this.mons.filter((m) => m.cg === g.i && m.hp > 0);
  if (!L.length) return void ((g.t = 0), (g.den = 0));
  let nam = 0,
    ra = "";
  for (let m of L) {
    !m.nap && At(m.x - g.x, m.z - g.z) < g.r + 4 && ((m.nap = this.time), (m.tu = null), (g.den ||= this.time));
    m.nap > 0 && nam++;
    /* chỉ tính lúc đã nằm xuống: dọc đường có thể mất máu vì lội đầm axit */
    m.nap > 0 && m.lastHit > m.nap && (ra = "bi_ban");
    /* đi đường đã đụng quân ta thì bỏ ý định nấp, đánh luôn */
    !m.nap && m.tu && At(m.tu.x - m.x, m.tu.z - m.z) < 26 && this.napRa(m, null);
  }
  if (!nam) return;
  for (let d of this.defs) if (d.hp > 0 && d.state !== "board" && !(d.alt > 5) && At(d.x - g.x, d.z - g.z) < TTQ.vao + d.r) ra ||= "vao_tam";
  for (let m of this.mines) m.held && m.ne > 0 && At(m.x - g.x, m.z - g.z) < 190 && (ra ||= "danh_cung");
  this.time - g.den > TTQ.cho && (ra ||= "cho_lau");
  /* những con khác của trận đã hết: đừng để người chơi phải đi tìm */
  !this.queue.length && this.foes() <= L.length + 4 && this.time - g.den > 12 && (ra ||= "con_lai");
  if (!ra) return;
  let m = this.mines.filter((q) => q.held && At(q.x - g.x, q.z - g.z) < 260).sort((a, b) => At(a.x - g.x, a.z - g.z) - At(b.x - g.x, b.z - g.z))[0];
  for (let q of L) this.napRa(q, m);
  g.den = 0;
  ra !== "con_lai" && this.events.push({ k: "phuc", x: g.x, z: g.z, n: nam, mo: m ? m.id : "", vi: ra });
};
Ki.prototype.napRa = function (m, mo) {
  m.nap = 0;
  m.think = 0;
  m.cgT = 0;
  m.cg = mo ? this.huntGoal(mo).i : void 0;
};
/* con đang nấp có lộ không: trong tầm mắt và có quân ta đứng đủ gần */
Ki.prototype.napLo = function (m) {
  let lo = !1;
  this.dhash.each(m.x, m.z, TTQ.thay, (d) => {
    !lo && d.hp > 0 && At(d.x - m.x, d.z - m.z) < TTQ.thay && (lo = !0);
  });
  return lo;
};
