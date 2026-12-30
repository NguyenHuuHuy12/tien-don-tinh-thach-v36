/**
 * Chương 2 "Tiếng đáp": phần mô phỏng riêng, chạy trên khung của campaign.js.
 *  - campWorld(ch): đổi giữa thế giới gốc (Chương 1, mọi chế độ khác) và dải sáu bản đồ mới (data/ban_do/chuong2.js, chỉ tải khi vào Chương 2);
 *  - ra quân theo nhóm: mỗi nhóm có nơi ra, nơi tới (mỏ, nhà máy hoặc căn cứ) và độ trễ (waves[].grp trong campaign-2-script.js);
 *  - quái có đích riêng (m.cg): đi theo bảng đường của đích đó, tới nơi thì phá hoặc chiếm, xong mới quay về căn cứ;
 *  - mọi quái đặc biệt đều là chỉ huy: chết thì nhóm dưới quyền đứng yên 2 giây (luật campLeads có sẵn);
 *  - đợt "bầy đã học": chọn quân theo sát thương người chơi vừa gây ở đợt TRƯỚC, đánh vào cửa ít quân nhất; trong đợt không gọi thêm quân khắc chế;
 *  - số liệu trận (C.st) cho lời báo cáo sau trận; câu nhắc qua bộ đàm theo tình huống (C.rd).
 */
Object.assign(CAMP_MON, {
  "Bọ Nổ": "no",
  "Giáp Trùng": "giap",
  "Gai Bắn": "gai",
  "Tế Tinh": "te",
  "Dơi Tinh Thể": "doi",
  "Phi Thạch": "phi",
  "Vương Thạch": "s04",
  "Não Vực": "s05",
  "Liệp Giáp Thạch": "s06",
  "Địa Long": "s07",
  "Thiên Não Thạch": "s08",
  "Bào Tử Pháo": "s09",
  "Hỏa Độc Thạch": "s10",
  "Sơn Hoàng Thạch": "s11",
});
/* chỉ huy bầy đàn: Chương 1 chỉ có Não Vực (s05); Chương 2 mọi quái đặc biệt */
const CAMP_LD = new Set(["s04", "s05", "s06", "s07", "s08", "s09", "s10", "s11"]);
/* máu chỉ huy so với bản gốc (45.000 – 160.000), để cả nhóm quân đầu trận hạ được trong khoảng nửa phút */
const CAMP_SPK = { s04: 0.3, s05: 0.4, s06: 0.17, s07: 0.28, s08: 0.8, s09: 0.32, s10: 0.3, s11: 0.28 };
/* đang chơi một màn của Chương 2 */
var camp2On = (g) => !!(g && g.camp && CAMP_DATA[g.camp.mi].ch === 2);
/* Chương 2: vỏ ổ dày, bom và đạn hạm đội chỉ xuyên được một phần: một lượt pháo kích lấy khoảng một phần ba máu ổ (không có hệ số này thì một lượt F phá xong một ổ) */
const CAMP2_BOMB_DEN = 0.125;
/* độ khó sáu màn M07–M12, nối vào các bảng theo màn của Chương 1 */
CAMP_HP_K.push(2, 2.1, 1.9, 1.75, 2, 2.1);
CAMP_DMG_K.push(1.4, 1.5, 1.45, 1.4, 1.42, 1.42);
CAMP_BIG_K.push(1.1, 0.8, 0.8, 0.42, 0.5, 0.46);
CAMP_BIG_D.push(0.5, 0.45, 0.45, 0.42, 0.42, 0.42);
CAMP_DRIP.push([5.4, 3, 1.5], [4.5, 2.5, 1.5], [5.4, 3, 1.8], [6.2, 3.72, 2.17], [5.8, 3.48, 2.03], [7.7, 5.6, 2.8]);
CAMP_PAY.push([420, 240, 130], [460, 280, 170], [480, 290, 180], [540, 330, 210], [560, 340, 220], [640, 460, 260]);
CAMP_DEN_K.push(0.8, 0.8, 0.8, 0.8, 0.8, 0.9);
CAMP_DEN_PAY.push(0.5, 0.5, 0.5, 0.5, 0.5, 0.6);
/* hệ số quân số quái thường từng màn (Boss và chỉ huy luôn đúng số đã ghi) */
const CAMP2_MUL = { M07: 2.25, M08: 2.2, M09: 1.8, M10: 1.7, M11: 2.1, M12: 2 };
/* hai màn Chương 1 xoay quanh một mỏ (M01 dạy chiếm mỏ, M03 giữ mỏ M10): căn cứ tự đào chậm hơn, mỏ cho nhiều hơn, tổng khi giữ được mỏ vẫn như cũ */
const CAMP_DIG = { M01: 0.6, M03: 0.5 };
/* sản lượng mỏ phụ từng màn so với bình thường; ở Chương 2, ba mỏ cùng chạy vẫn phải cân nhắc từng lượt mua */
const CAMP2_MINE = { M01: 1.6, M03: 2, M07: 0.42, M08: 0.45, M09: 0.6, M10: 0.55, M11: 0.4, M12: 0.5 };
/* trong một màn, đợt đầu nhẹ hơn 20%, đợt cuối nặng hơn 15%; Đồn Cũ bị ép ngay từ đầu vì đã có sẵn tường và trụ */
const CAMP2_RAMP = { M11: [1.05, 1.15] };
var campRamp = (id, wi) => {
  let [a, b] = CAMP2_RAMP[id] || [0.8, 1.15];
  return a + ((b - a) * wi) / (CAMP_S[id].waves.length - 1);
};
var campMul = (id, name, n, wi) => (n < 2 || CAMP_LD.has(CAMP_MON[name]) || campIsBoss(CAMP_MON[name]) ? n : Math.max(1, Math.round(n * CAMP2_MUL[id] * campRamp(id, wi))));
/* quân số ghi trên bảng lấy đúng từ danh sách ra quân (gọi một lần khi nạp, sau campaign-2-script.js) */
function camp2Rosters() {
  CAMP_DATA.forEach((M, mi) => {
    if (M.ch !== 2) return;
    let g = { camp: { mi, goals: [] }, defs: [], works: [], mines: [] },
      H = { g, mine: () => ({ held: !0 }), mk: (k) => M.marks[k], deps: () => (CAMP_S[M.id].deps || []).map(([id]) => ({ id, w: 1 })) };
    M.waves.forEach((W, i) => {
      let X = CAMP_S[M.id].waves[i];
      if (W.auto || !X) return;
      let R = {},
        raw = {};
      for (let [r] of typeof X.grp === "function" ? X.grp(H) : X.grp) for (let [k, n] of Object.entries(r)) ((R[k] = (R[k] || 0) + campMul(M.id, k, n, i)), (raw[k] = (raw[k] || 0) + n));
      for (let k of new Set([...Object.keys(raw), ...Object.keys(W.roster)])) raw[k] !== W.roster[k] && console.error(`Lệch quân số ${M.id} đợt ${i + 1}: ${k} ${raw[k]} / ${W.roster[k]}`);
      W.roster = Object.fromEntries(Object.keys(W.roster).map((k) => [k, R[k]]));
      W.enemy = Object.entries(W.roster)
        .map(([a, n]) => n + " " + a)
        .join(" + ");
    });
  });
}

/* ---------- đổi thế giới ---------- */
var CW = { 1: null, 2: null, at: 1, job: null };
/* tải và giải mã dải bản đồ Chương 2 (một lần) */
function campWorldLoad() {
  if (CW[2]) return Promise.resolve();
  return (CW.job ||= (async () => {
    await new Promise((ok, no) => {
      if (globalThis.__C2) return ok();
      let s = document.createElement("script");
      s.src = "data/ban_do/chuong2.js";
      s.onload = ok;
      s.onerror = () => no(new Error("Không tải được bản đồ Chương 2"));
      document.head.append(s);
    });
    let raw = globalThis.__C2,
      W = 5400,
      H = 600,
      N = W * H,
      ds = new DecompressionStream("deflate"),
      w = ds.writable.getWriter();
    globalThis.__C2 = null;
    w.write(new Uint8Array(Fh(raw.z)));
    w.close();
    let pl = new Uint8Array(await new Response(ds.readable).arrayBuffer()),
      B = pl.subarray(0, N),
      G = pl.subarray(N, 2 * N),
      A = pl.subarray(2 * N, 3 * N),
      rgba = new Uint8Array(N * 4),
      code = new Uint8Array(N);
    for (let z = 0; z < H; z++)
      for (let x = 0; x < W; x++) {
        let k = z * W + x,
          o = ((z + (x >= 2700 ? 600 : 0)) * 2700 + (x >= 2700 ? x - 2700 : x)) * 4;
        rgba[o + 1] = G[k];
        rgba[o + 2] = B[k];
        rgba[o + 3] = A[k];
        code[k] = (G[k] & 15) + 48;
      }
    /* độ cao dùng cho mô phỏng: lưới 2 ô, cùng cách ghi với bản đồ gốc */
    let hb = new Uint8Array(2701 * 301);
    for (let z = 0; z <= 300; z++) for (let x = 0; x <= 2700; x++) hb[z * 2701 + x] = Math.round((B[Math.min(599, z * 2) * W + Math.min(5399, x * 2)] * 0.25 + 1) * 6);
    let list = Object.values(CAMP2_MAPS),
      all = (k) => list.flatMap((m) => m[k]),
      P = all("points"),
      data = {
        version: 8,
        w: W,
        h: H,
        grid: new TextDecoder("latin1").decode(code),
        hb,
        bases: [0, 1, 2].map((i) => ({ name: "Bãi " + (i + 1), x: P[i].x, z: P[i].z, color: "#22d3ee" })),
        nests: list.map((m, i) => ({ x: m.ox + 860, z: 300, boss: !1, tier: 3, line: i })),
        dens: all("dens"),
        mines: all("mines"),
        caches: all("caches"),
        props: [],
        marks: list.flatMap((m) => Object.entries(m.marks).map(([id, k]) => ({ id, ...k, note: k.note || "" }))),
        points: P,
        zones: list.map((m) => ({ x0: m.ox, x1: m.ox + 900, name: m.zone })),
        lines: list.map((m) => m.ox + 900),
      },
      img = new Image();
    img.src = "assets/chien_dich/chuong2_ban_do.webp";
    try {
      await img.decode();
    } catch (e) {}
    data.art = ue.art;
    CW[2] = { ue: data, ha: img, D: { B, rgba, objs: new Float32Array(Fh(raw.objs)) } };
  })().catch((e) => {
    CW.job = null;
    throw e;
  }));
}
/* thế giới đang dùng = ch: 1, 2 (dải của Chương 1, Chương 2) hoặc mã một bản đồ Thử thách đã tải (src/world/arena-maps.js).
   Gọi trước khi mở bất kỳ trận nào; không đổi thì không tốn gì */
function campWorld(ch) {
  if (CW.at === ch) return;
  let D = window.__MAPD,
    cur = CW.at,
    to = CW[ch];
  /* giữ lại mặt đất của thế giới cũ kèm chỗ đã san (mỏ, bệ căn cứ) để lúc quay lại khỏi san lần nữa */
  CW[cur] ||= { ue, ha };
  CW[cur].D = D.luu();
  D.doi(to.D);
  ue = to.ue;
  ha = to.ha;
  CW.at = ch;
  vt.setData(ue);
  Zm();
}

/* ---------- đích riêng của quái ---------- */
/* đích số k có khóa 40 + k trong bảng đường đi (0–2 là căn cứ) */
Ki.prototype.baseOf = function (t) {
  return t >= 40 ? (this.camp ? this.camp.goals : this.goals)[t - 40] : this.bases[t];
};
Ki.prototype.campGoal = function (id) {
  let C = this.camp,
    M = CAMP_DATA[C.mi],
    pt = typeof id === "string" ? null : { x: id.x + M.ox, z: id.z, name: "" };
  /* điểm đi vòng (không có tên mốc): khóa theo toạ độ */
  pt && (id = `@${id.x},${id.z}`);
  let k = C.goals.findIndex((g) => g.id === id);
  if (k < 0) {
    let p = pt || M.marks[id];
    k = C.goals.length;
    C.goals.push({ id, i: 40 + k, goal: 1, x: p.x, z: p.z, hp: 1e12, max: 1e12, state: "goal", line: -1, alarm: 0, name: p.name || id, chase: null });
  }
  let g = C.goals[k];
  g.mine = this.mines.find((m) => m.id === id) || null;
  g.w = this.works.find((w) => w.dep === id && w.hp > 0) || null;
  return g;
};
/* tới nơi và xong việc (mỏ đã mất, nhà máy đã sập, hoặc đứng đó quá lâu) thì sang đích kế, hết đích thì về căn cứ */
Ki.prototype.campGoals = function (dt) {
  let C = this.camp;
  if (!C.goals.length) return;
  for (let g of C.goals) g.w && !(g.w.hp > 0) && (g.w = null);
  for (let m of C.mons) {
    if (!m.cg || !(m.hp > 0)) continue;
    let g = C.goals[m.cg - 40],
      d = At(m.x - g.x, m.z - g.z),
      done = g.mine ? !g.mine.held && d < 70 && g.mine.cap <= 0 : g.dep ? !g.w : d < 30;
    /* đứng ở nơi đó mà không có ai để đánh (kể cả quái bay lượn trên một điểm trống) cũng tính là đã tới */
    (d < 34 || (!g.w && m.attacking && !m.tu && d < 170)) && (m.cgT = (m.cgT || 0) + dt);
    if (!done && !(m.cgT > (g.mine || g.dep ? 40 : 10))) continue;
    m.cgT = 0;
    /* vừa qua một điểm đi vòng: đi tiếp chặng sau */
    if (m.cgQ && m.cgQ.length) {
      m.cg = m.cgQ.shift();
      continue;
    }
    /* nhà máy: còn cái khác thì đánh tiếp; mỏ: hai phần ba về căn cứ, phần còn lại sang mỏ gần nhất còn trong tay ta */
    let nx = null;
    if (g.dep) nx = C.goals.filter((q) => q.dep && q.w && q !== g).sort((a, b) => At(a.x - m.x, a.z - m.z) - At(b.x - m.x, b.z - m.z))[0];
    else if (g.mine && m.id % 3 === 0) nx = C.goals.filter((q) => q.mine && q.mine.held && q !== g).sort((a, b) => At(a.x - m.x, a.z - m.z) - At(b.x - m.x, b.z - m.z))[0];
    m.cg = nx ? nx.i : 0;
  }
};
/* sức giữ của ta quanh một mốc: quân tính theo giá trị, trụ tính bằng hai lính */
function campForce(g, p, r) {
  let n = 0;
  for (let d of g.defs) d.hp > 0 && !ee[d.type].worker && d.state !== "board" && At(d.x - p.x, d.z - p.z) < r && (n += d.max > 4000 ? 3 : d.max > 2000 ? 2 : 1);
  for (let w of g.works) w.hp > 0 && oe[w.type].range && w.type !== "sua_chua" && At(w.x - p.x, w.z - p.z) < r && (n += 3);
  return n;
}
/* mốc yếu nhất trong danh sách */
function campWeak(g, ids, r = 70, f = campForce) {
  let M = CAMP_DATA[g.camp.mi].marks;
  return ids.map((id) => [f(g, M[id], r), id]).sort((a, b) => a[0] - b[0])[0][1];
}
/* sức phòng không quanh một mốc */
function campAir(g, p, r) {
  return g.defs.reduce((n, d) => n + (d.hp > 0 && (d.type === "phong_khong" || ee[d.type].aircraft) && At(d.x - p.x, d.z - p.z) < r ? 2 : 0), 0);
}

/* ---------- ra quân theo nhóm ---------- */
Ki.prototype.camp2Go = function (X, W) {
  let C = this.camp,
    H = campH(this),
    G = W.auto ? this.camp2Auto(X, H) : typeof X.grp === "function" ? X.grp(H) : X.grp,
    M = CAMP_DATA[C.mi];
  C.tgt = null;
  for (let [roster, from, to, dl = 0, via = null] of G) {
    let k = 0,
      goal = typeof to === "function" ? to(H) : to || null;
    typeof to === "function" && (C.tgt = goal);
    for (let [name, n0] of Object.entries(roster)) for (let i = 0, n = W.auto ? n0 : campMul(M.id, name, n0, C.wi); i < n; i++) C.pend.push({ type: CAMP_MON[name], t: this.time + dl + k++ * 0.2, i: k, from, to: goal, via });
  }
  if (C.tgt && X.call) this.campRadio(...X.call(M.marks[C.tgt].name || C.tgt, C.tgt), { x: M.marks[C.tgt].x, z: M.marks[C.tgt].z, name: C.tgt });
};
/* bầy đã học: xem sát thương của người chơi trong 90 giây cuối đợt trước, chốt quân một lần cho đợt này */
Ki.prototype.camp2Auto = function (X, H) {
  let C = this.camp,
    t1 = C.lastWaveEnd ?? this.time,
    L = C.dmgLog.filter((e) => e.t >= t1 - 90 && e.t <= t1),
    tot = L.reduce((a, e) => a + e.d, 0) || 1,
    by = (c) => L.reduce((a, e) => a + (e.c === c ? e.d : 0), 0) / tot,
    inf = this.defs.filter((d) => d.hp > 0 && CAMP_INF.has(d.type)),
    clump = inf.length >= 10 && inf.some((d) => inf.filter((q) => At(q.x - d.x, q.z - d.z) <= 35).length >= inf.length * 0.55),
    gate = X.gates[0].length > 1 ? campWeak(this, X.gates.map((g) => g[0]), 60) : null,
    P = X.gates.find((g) => g[0] === gate) || X.gates[0],
    Q = X.gates.filter((g) => g !== P),
    b = (X.boost || 1) * CAMP2_MUL[C.id] * campRamp(C.id, C.wi),
    n = (k) => Math.round(k * b),
    R,
    why;
  if (by("arty") >= 0.4) ((R = { "Não Vực": 1, "Vương Dực": n(8), "Khuyển Thạch": n(16) }), (why = "Pháo gánh phần lớn đợt trước. Chúng đưa Vương Dực và Khuyển Thạch chạy nhanh để vượt tầm pháo."));
  else if (by("aa") >= 0.25) ((R = { "Não Vực": 1, "Cự Thạch": n(4), "Giáp Trùng": n(5), "Bọ Mảnh": n(12) }), (why = "Đợt trước phòng không bắn nhiều. Lần này chúng ở hết dưới đất, giáp dày đi trước."));
  else if (clump) ((R = { "Não Vực": 1, "Mẫu Bào Tử": n(4), "Phun Axit": n(5), "Bọ Nổ": n(10) }), (why = "Bộ binh đứng dồn một chỗ. Chúng đưa Mẫu Bào Tử và Bọ Nổ tới đúng chỗ đó."));
  else if (by("inf") >= 0.5) ((R = { "Não Vực": 1, "Giáp Trùng": n(7), "Gai Bắn": n(7), "Bọ Mảnh": n(10) }), (why = "Đạn nhỏ hạ phần lớn đợt trước. Chúng đổi sang Giáp Trùng, đạn nhỏ bắn không thủng."));
  else ((R = { "Não Vực": 1, "Khuyển Thạch": n(12), "Bọ Nổ": n(8), "Gai Bắn": n(5) }), (why = "Xe tăng hạ phần lớn đợt trước. Chúng đưa bọn chạy nhanh và Bọ Nổ tới sát xe."));
  C.autoRoster = R;
  C.autoWhy = why + (gate ? ` Cửa chúng chọn: ${gate}.` : "");
  C.tgt = gate;
  /* hai phần ba vào cửa yếu nhất, phần còn lại chia cho các cửa khác */
  let main = {},
    side = {};
  for (let [k, v] of Object.entries(R)) {
    let a = v === 1 ? 1 : Math.ceil(v * 0.66);
    main[k] = a;
    v - a > 0 && (side[k] = v - a);
  }
  let G = [[main, P[1], P[2] || null, 0]];
  Q.length && Object.keys(side).length && G.push([side, Q[this.rnd() * Q.length | 0][1], null, 8]);
  return G;
};
/* đặt một con quái ra bản đồ */
Ki.prototype.camp2Spawn = function (p) {
  let C = this.camp,
    mi = C.mi,
    M = CAMP_DATA[mi],
    dens = p.from === "den" ? this.mons.filter((m) => m.den && m.hp > 0 && !m.campSleep) : null,
    o = dens && dens.length ? dens[p.i % dens.length] : M.marks[dens ? CAMP_S[M.id].denOut || "X45" : p.from],
    r = dens && dens.length ? 26 : 16,
    boss = campIsBoss(p.type),
    lead = CAMP_LD.has(p.type),
    x = o.x + (this.rnd() - 0.5) * r * 2,
    z = Math.max(14, Math.min(586, o.z + (this.rnd() - 0.5) * r * 2)),
    c = Nt[p.type].fly ? 0 : hm(Nt[p.type].pr || Nt[p.type].r),
    q = Nt[p.type].fly ? [x, z] : this.map.nearestOk(x, z, c, 60) || this.map.nearestOk(x, z, 0, 60) || [x, z],
    hpK = CAMP_HP_K[mi] * (1 + C.wi * 0.025),
    dmgK = CAMP_DMG_K[mi],
    m = this.spawnMon(p.type, q[0], q[1], 0, boss ? CAMP_BOSS_K * (p.type === "b01" ? Math.max(1.2, CAMP_BIG_K[mi]) : CAMP_BIG_K[mi]) : lead ? CAMP_SPK[p.type] * hpK : hpK, dmgK);
  if (!m) return void C.pend.push({ ...p, done: !1, t: this.time + 1 });
  m.campW = C.wi;
  Nt[p.type].legion && (m.dmg = boss ? CAMP_BIG_D[mi] : dmgK * 0.6);
  /* có đích riêng thì chỉ đánh những gì gần đường đi */
  m.see = p.to ? 62 : 150;
  p.to && (m.cg = this.campGoal(p.to).i);
  /* nhóm đi vòng: tới lần lượt từng điểm via rồi mới tới đích (hoặc về căn cứ). Quái bay thì cứ bay thẳng */
  if (p.via && !Nt[p.type].fly) ((m.cgQ = [...p.via.map((v) => this.campGoal(v).i), m.cg || 0]), (m.cg = m.cgQ.shift()));
  p.hold && (m.hold = p.hold);
  C.mons.push(m);
  lead && (m.bornT = this.time);
  if (boss) (C.bossAt = C.bossAt ?? this.time), this.events.push({ k: "boss", x: m.x, z: m.z, type: p.type, name: Nt[p.type].name });
};

/* ---------- số liệu trận cho lời báo cáo ---------- */
var campStat = () => ({ lost: {}, lostN: 0, thoN: 0, tru: 0, mined: [0, 0, 0], lead: 0, fast: 0, boss: 0, mineLost: 0, den: 0 });
Ki.prototype.campCount = function () {
  let C = this.camp,
    S = C.st;
  for (let e of this.events) {
    if (e.stC) continue;
    e.stC = 1;
    if (e.k === "down") ((S.lost[e.type] = (S.lost[e.type] || 0) + 1), e.type === "tho_mo" ? S.thoN++ : S.lostN++);
    else if (e.k === "bdown") S.tru++;
    else if (e.k === "minelost") S.mineLost++;
    else if (e.k === "den") S.den++;
  }
  for (let m of C.mons)
    if (m.hp <= 0 && !m.stD) {
      m.stD = 1;
      campIsBoss(m.type) ? S.boss++ : CAMP_LD.has(m.type) && (S.lead++, this.time - (m.bornT ?? 0) <= 60 && S.fast++);
    }
};
{
  /* quái đứng ở đích riêng: đánh vào nhà máy thì nhà máy mất máu, mỏ thì không có máu */
  let hb = Ki.prototype.hitBase;
  Ki.prototype.hitBase = function (t, e) {
    if (!t.goal) return hb.call(this, t, e);
    t.w && t.w.hp > 0 && this.hurt(t.w, e);
  };
  /* quái bay có đích là nhà máy: hai phần ba số con đánh thẳng vào đó */
  let fp = Ki.prototype.faPick;
  Ki.prototype.faPick = function (r, o) {
    let g = r.cg && this.camp ? this.camp.goals[r.cg - 40] : null;
    if (g && g.w && g.w.hp > 0 && r.id % 3 && At(g.x - r.x, g.z - r.z) < o.fa.see + 14) return g.w;
    let v = fp.call(this, r, o);
    /* axit và bom bào tử rơi xuống đất, không tới được máy bay: đừng lượn mãi dưới một chiếc máy bay, đi tiếp tới đích */
    return this.camp && v && o.fa.kind !== "claw" && ee[v.type]?.aircraft ? null : v;
  };
}

/* ---------- bộ đàm: câu nhắc theo tình huống ---------- */
/* mỗi khóa chỉ nói một lần trong màn; `learn` = kiến thức chung, đã nghe ở màn trước thì không nhắc lại */
Ki.prototype.campRadio = function (key, who, text, at) {
  let C = this.camp;
  if (C.rd[key]) return !1;
  C.rd[key] = this.time;
  this.events.push({ k: "campradio", key, who, text, at });
  return !0;
};
const CAMP_RADIO = [
  { key: "mat_mo", who: "B", when: (H) => H.g.mines.find((m) => m.held && m.ne && !m.nf && m.cap < 0.7), text: (m) => `${m.id} không còn ai giữ và quái đang ở đó. Tổ gần nhất, quay lại ngay.`, at: (m) => ({ x: m.x, z: m.z, name: m.id }) },
  { key: "tho", who: "P", glow: "w_nha_khai_thac", when: (H) => H.C.st.thoN > 0, text: () => "Một thợ mỏ vừa ngã, và căn cứ không còn người thay. Cho lính đứng giữa máy khoan và phía quái tới. Muốn có thợ mới phải xây Nhà Máy Khai Thác." },
  { key: "het_tho", who: "P", glow: "w_nha_khai_thac", when: (H) => H.g.noMiner(), text: () => "Thợ cuối cùng đã ngã. Không có thợ thì mỏ nào cũng đứng. Nhấn U, đặt một Nhà Máy Khai Thác ngay cạnh căn cứ." },
  { key: "can_cu", who: "B", when: (H) => H.base().hp < H.base().max * 0.5, text: () => "Căn cứ còn nửa máu. Bỏ mục tiêu xa, kéo hết về đây.", at: (_, H) => ({ x: H.base().x, z: H.base().z, name: "Căn cứ" }) },
  { key: "chi_huy", learn: 1, who: "P", when: (H) => H.C.mons.find((m) => m.hp > 0 && CAMP_LD.has(m.type) && H.g.canSee(m)), text: (m) => `${Nt[m.type].name} kìa. Chọn quân rồi bấm thẳng vào nó. Nó ngã thì cả nhóm đứng sững hai giây.`, at: (m) => ({ x: m.x, z: m.z, name: Nt[m.type].name }) },
  { key: "sung", who: "B", when: (H) => H.C.st.lead > 0 && H.C.mons.some((m) => m.hp > 0 && m.stunU > H.g.time), text: () => "Chúng đứng sững rồi. Bắn đi, hai giây thôi." },
  { key: "boss50", who: "P", when: (H) => H.C.mons.find((m) => m.hp > 0 && campIsBoss(m.type) && m.hp < m.max * 0.5), text: (m) => `${Nt[m.type].name} còn nửa máu. Đừng đổi mục tiêu lúc này.`, at: (m) => ({ x: m.x, z: m.z, name: "Boss" }) },
  { key: "khong_pk", learn: 1, who: "P", glow: "d_phong_khong", when: (H) => H.C.mons.filter((m) => m.hp > 0 && (m.alt || 0) > 5).length >= 3 && !H.g.defs.some((d) => d.hp > 0 && d.type === "phong_khong"), text: () => "Trên trời có quái mà ta chưa có khẩu phòng không nào. Nhấn N, thả ngay cạnh căn cứ." },
  {
    key: "ngoai_tam_pk",
    who: "P",
    /* quái bay đang đánh quân ta ở chỗ không khẩu phòng không nào với tới */
    when: (H) => {
      let P = H.g.defs.filter((d) => d.hp > 0 && (d.type === "phong_khong" || d.type === "zephyr")),
        F = H.C.mons.filter((m) => m.hp > 0 && (m.alt || 0) > 5 && m.tu && H.g.canSee(m) && !P.some((d) => At(d.x - m.x, d.z - m.z) < 108));
      return P.length && F.length >= 3 ? F[0] : null;
    },
    text: () => "Quái bay đang đánh lính ta ở chỗ nằm ngoài tầm mọi khẩu phòng không. Kéo một khẩu tới đó, hoặc thả thêm một khẩu.",
    at: (m) => ({ x: m.tu.x, z: m.tu.z, name: "Cần phòng không" }),
    glow: "d_phong_khong",
  },
  { key: "giap", learn: 1, who: "B", glow: "d_ong_phong", when: (H) => H.C.mons.filter((m) => m.hp > 0 && m.type === "giap" && H.g.canSee(m)).length >= 2 && H.units("ong_phong") + H.units("xe_tang") < 4, text: () => "Đạn Xạ Thủ không thủng lưng Giáp Trùng. Nhấn C gọi Lính Chống Tăng." },
  { key: "no", learn: 1, who: "B", when: (H) => H.C.mons.filter((m) => m.hp > 0 && m.type === "no" && H.g.canSee(m)).length >= 3, text: () => "Bọ Nổ. Bắn từ xa, đừng để chúng chạy vào giữa đội hình." },
  { key: "te", learn: 1, who: "P", when: (H) => H.C.mons.find((m) => m.hp > 0 && m.type === "te" && H.g.canSee(m)), text: () => "Có Tế Tinh đi cùng. Nó còn sống thì mọi con quanh nó đều hồi máu.", at: (m) => ({ x: m.x, z: m.z, name: "Tế Tinh" }) },
  { key: "thua_quan", who: "P", when: (H) => H.C.phase === "wave" && H.g.res[0] > 900 && H.g.res[1] > 500 && H.g.res[2] > 350, text: () => "Kho đang đầy mà tuyến thì mỏng. Gọi thêm xe tăng hoặc pháo đi, để dành cũng không mang về được." },
];
Ki.prototype.campTalk = function (H) {
  let C = this.camp,
    S = CAMP_S[C.id];
  if ((C.rdT = (C.rdT || 0) - 0.25) > 0) return;
  for (let r of S.radio ? [...S.radio, ...CAMP_RADIO] : CAMP_RADIO) {
    if (C.rd[r.key] || (r.learn && campKnown(r.key))) continue;
    let v = r.when(H);
    if (!v) continue;
    this.campRadio(r.key, r.who, typeof r.text === "function" ? r.text(v, H) : r.text, r.at ? r.at(v, H) : null);
    r.glow && (C.rdGlow = { id: r.glow, u: this.time + 14 });
    r.learn && campLearn(r.key);
    C.rdT = 9;
    return;
  }
};
/* kiến thức đã nghe ở màn trước (lưu cùng tiến trình chiến dịch, thêm trường mới, không đụng trường cũ) */
var campKnown = (k) => !!(campProg().know || {})[k];
function campLearn(k) {
  let P = campProg();
  P.know = { ...(P.know || {}), [k]: 1 };
  campSaveProg(P);
}

/* ---------- lời báo cáo sau trận, lấy từ số liệu thật ---------- */
var campNum = (n) => Math.round(n).toLocaleString("vi-VN");
/* hai câu báo cáo ghép từ số liệu thật của trận, dùng cho cả hai chương; câu nói về hạm đội chỉ có ở Chương 2 */
function campDebrief(won) {
  let C = mt.camp,
    S = C.st,
    g = mt,
    ore = S.mined.reduce((a, b) => a + b, 0),
    dem = (ks) => ks.reduce((n, k) => n + (S.lost[k] || 0), 0),
    nhom = [
      [dem(["xe_tang", "phong_khong", "ten_lua", "phun_lua"]), "xe"],
      [dem(["phao", "cong_thanh"]), "khẩu pháo"],
      [dem(["typhon", "zephyr"]), "máy bay"],
      [dem(["praetor", "atlas", "inferno"]), "Siêu Chiến Binh"],
      [dem(["titan", "titan36"]), "Titan"],
    ],
    men = S.lostN - nhom.reduce((n, q) => n + q[0], 0),
    L = [];
  if (!S.lostN) L.push({ speaker: "B", text: won ? "Điểm danh xong. Không thiếu ai. Tôi đếm lại lần nữa cho chắc, vẫn đủ." : "Lính còn đủ, mà căn cứ thì không. Tôi đứng sai chỗ." });
  else {
    let p = [];
    men > 0 && p.push(`${men} lính`);
    for (let [n, t] of nhom) n > 0 && p.push(`${n} ${t}`);
    S.thoN > 0 && p.push(`${S.thoN} thợ mỏ`);
    L.push({ speaker: "B", text: `Ta mất ${p.length > 1 ? p.slice(0, -1).join(", ") + " và " + p[p.length - 1] : p[0]}. ` + (S.tru ? `${S.tru} công trình đổ. ` : "Công trình còn nguyên. ") + (S.lostN > 40 ? "Tôi sẽ tự viết thư cho từng nhà." : S.lostN > 15 ? "Đội hình phải lập lại từ đầu." : "Phần còn lại vẫn đứng được gác.") });
  }
  L.push({
    speaker: "P",
    text:
      `${campNum(g.kills)} con bị hạ` +
      (S.boss ? `, trong đó có ${S.boss} Boss` : "") +
      (S.lead ? `${S.boss ? " và" : ", trong đó có"} ${S.lead} chỉ huy bầy` : "") +
      `. Mỏ đưa lên được ${campNum(ore)} quặng. ` +
      (S.den ? `${S.den} ổ quái đã phá. ` : "") +
      (S.mineLost > 2 ? `Mỏ phụ đổi chủ ${S.mineLost} lần, lần sau phải giữ chắc hơn.` : CAMP_DATA[C.mi].ch !== 2 ? "" : won ? (ore > 3000 ? "Hạm đội có thêm một tuần." : "Không nhiều, nhưng đủ để tàu chưa phải tắt đèn.") : "Số đó không đổi lại được chỗ vừa mất."),
  });
  return L;
}
