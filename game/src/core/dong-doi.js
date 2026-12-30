/**
 * Chơi chung tối đa ba người (V52): phần luật. Trận nào không có g.dd thì mọi thứ ở đây đứng ngoài, trận một mình chạy y như trước.
 *  - g.dd = {n, ten, mau, cmd, kho, pool, lg, grp, dan, cap, thu, diff0, di}: dữ liệu trơn, cất được cùng mốc trận.
 *      kho[p]: tài nguyên của người p; lg[p], grp[p]: hàng đợi, biên chế và chín quân đoàn của người p; dan[p]: loại đạn pháo của người p; di[p]: 1 là đã rời hẳn.
 *  - Chung cả đội: căn cứ, công trình, nghiên cứu, nâng cấp, thợ mỏ, lượt hồi Pháo kích và Mưa Thép, thẻ giữa đợt. Nội tại của hai chỉ huy cộng cho cả đội (hai nhóm quân khác nhau nên không chồng).
 *  - Riêng từng người: tài nguyên, quân (d.pl), khoang quân, giới hạn quân, quân đoàn. Lệnh chỉ tới được quân của chính người ra lệnh.
 *  - DD_CP là người đang được xét: −1 lúc mô phỏng chạy, chỗ ngồi của người ra lệnh lúc thi hành lệnh, chỗ ngồi của mình lúc giao diện đọc trận.
 *      g.res, g.lg, g.cmd, g.warhead, g.rts.grp trên trận chơi chung là cửa đọc theo DD_CP nên phần còn lại của game không phải biết có mấy người.
 *  - Thu nhập trong một bước dồn vào pool rồi chia đều cuối bước.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const DD_CFG = {
  max: 3,
  cap: [0, 400, 200, 133], // giới hạn quân mỗi người theo số người
  von: [0, 1, 0.75, 0.6], // vốn đầu trận mỗi người so với chơi một mình
  thu: [0, 1, 1.25, 1.5], // tổng thu nhập cả đội so với chơi một mình, chia đều cho từng người
  quai: [0, 1, 1.75, 2], // sức của đợt quái (V56 hạ từ 2,1 và 2,4: máy đánh ba người ở 2,4 dừng sớm hơn chơi một mình)
  mau: ["#4db4ff", "#ffb02e", "#62e08c"],
  tenMau: ["lam", "cam", "lục"],
};
/* đang xét người nào, và có đang ở bên trong mô phỏng hoặc bên trong một lệnh hay không */
var DD_CP = -1;
var DD_TRONG = 0;
/* giới hạn quân áp cho người đang xét */
var dcOf = (g) => (g.dd && DD_CP >= 0 ? g.dd.cap : dc);
/* chạy f dưới tên người p */
function ddLa(p, f) {
  let c = DD_CP;
  DD_CP = p;
  try {
    return f();
  } finally {
    DD_CP = c;
  }
}
/* những người còn trong trận */
var ddNguoi = (D) => D.ten.map((_, p) => p).filter((p) => !D.di[p]);
/* F: bộ tham số như freeMake; N: [{ten, cmd}] theo chỗ ngồi */
function ddMake(F, N) {
  let n = N.length,
    d0 = F.opt.diff || 1,
    g = freeMake({ ...F, opt: { ...F.opt, cmd: N[0].cmd, diff: d0 * DD_CFG.quai[n] } }),
    vk = () => ({ seq: 0, at: 0, q: [], ros: {}, own: {}, done: 0 });
  g.dd = {
    n,
    ten: N.map((p) => p.ten),
    cmd: N.map((p) => p.cmd),
    mau: DD_CFG.mau.slice(0, n),
    kho: N.map(() => Qw.map((v) => Math.round((v * DD_CFG.von[n]) / 10) * 10)),
    pool: [0, 0, 0],
    lg: N.map(vk),
    grp: N.map(() => Array.from({ length: 10 }, () => [])),
    dan: N.map(() => ""),
    di: N.map(() => 0),
    cap: DD_CFG.cap[n],
    thu: DD_CFG.thu[n],
    diff0: d0,
  };
  rtsOf(g);
  sqAll(g);
  ddGan(g);
  if (g.data.khu) return kmDung(g), g;
  /* toán canh đầu trận: người đầu giữ toán có sẵn, mỗi người sau được thêm một tổ Xạ Thủ */
  for (let q of g.pods) q.kind === "unit" && (q.pl = 0);
  let b = g.bases[0];
  for (let p = 1; p < n; p++) {
    let s = g.map.nearestOk(b.x + (p % 2 ? 26 : -26), b.z + (p % 2 ? 1 : -1) * (kn + 34), 1, 60) || [b.x, b.z];
    DD_TRONG++;
    ddLa(p, () => g.dropSquad("xa_thu", s[0], s[1], ee.xa_thu.squad));
    DD_TRONG--;
  }
  return g;
}
/* đếm quân theo người (p < 0: cả đội), giống armyCount và rainCount trong app/commanders.js, logistics.js */
function ddDem(g, p, rain) {
  let D = g.dd,
    ok = (u, pl) => (u.source === "steelRain") === rain && (p < 0 || pl === p),
    n = 0,
    m = (t) => (rain ? 1 : choT(t));
  for (let d of g.defs) !ee[d.type].worker && ok(d, d.pl) && (n += m(d.type));
  for (let q of g.pods) !q.done && q.kind === "unit" && q.miner === void 0 && ok(khUs(q)[0] || q, (khUs(q)[0] || q).pl) && (n += rain ? khN(q) : khCho(q));
  for (let b of g.bases) for (let c of b.cargo || []) c.u && ok(c.u, c.u.pl) && (n += m(c.u.type));
  for (let s of g.stored) if (s.us && s.sealed) for (let u of s.us) ok(u, u.pl) && (n += m(u.type));
  if (!rain) for (let w of g.works) for (let j of w.jobs || []) (p < 0 || j.pl === p) && (n += choT(j.type));
  if (!rain) D.lg.forEach((L, i) => (p < 0 || p === i) && L.q.forEach((o) => o.paid && (n += choL(o.type))));
  return n;
}
/* gắn các cửa đọc và hàm thay thế lên trận g. Gọi lại sau khi mở mốc trận; tất cả đều không liệt kê được nên không lọt vào mốc */
function ddGan(g) {
  let D = g.dd,
    P = Object.getPrototypeOf(g),
    cua = (o, k, get, set) => (delete o[k], Object.defineProperty(o, k, { get, set, enumerable: !1, configurable: !0 })),
    ham = (k, f) => Object.defineProperty(g, k, { value: f, enumerable: !1, configurable: !0, writable: !0 });
  cua(g, "res", () => (DD_CP < 0 ? D.pool : D.kho[DD_CP]), (v) => (DD_CP < 0 ? (D.pool = v) : (D.kho[DD_CP] = v)));
  cua(g, "lg", () => (DD_CP < 0 ? null : D.lg[DD_CP]), (v) => DD_CP < 0 || (D.lg[DD_CP] = v));
  cua(g, "cmd", () => D.cmd[Math.max(0, DD_CP)], () => {});
  cua(g, "warhead", () => D.dan[Math.max(0, DD_CP)], (v) => (D.dan[Math.max(0, DD_CP)] = v));
  cua(g.rts, "grp", () => (DD_CP < 0 ? D.grp.flat() : D.grp[DD_CP]), (v) => DD_CP < 0 || (D.grp[DD_CP] = v));
  ham("armyCount", () => ddDem(g, DD_CP, !1));
  ham("rainCount", () => ddDem(g, DD_CP, !0));
  ham("spawnDef", (t, x, z, o) => {
    let p = o && o.pl !== void 0 ? o.pl : ee[t].worker ? -1 : Math.max(0, DD_CP);
    return ddLa(p, () => P.spawnDef.call(g, t, x, z, o));
  });
  ham("dropPod", (t, x, z, T, r) => P.dropPod.call(g, t, x, z, T, { pl: t === "tho_mo" ? -1 : DD_CP, ...r }));
  ham("lgLand", (d, n) => ddLa(d.pl, () => P.lgLand.call(g, d, n)));
  ham("stepWorks", (t) => {
    for (let p = 0; p < D.n; p++) ddLa(p, () => g.lgStep(t));
    P.stepWorks.call(g, t);
    vtStep(g, t);
  });
  /* phần của mỗi người, cho giao diện */
  ham("incomeOf", (t) => {
    let r = P.incomeOf.call(g, t);
    /* phần căn cứ chia đều, phần mỏ là mỏ của riêng người đang xét */
    return DD_CP < 0 ? r : [(r[0] * D.thu) / ddNguoi(D).length, r[1]];
  });
  /* giao diện chỉ được xem: không để lại dấu vết trong sổ biên chế */
  for (let k of ["rosClaim", "rosStat"])
    ham(k, (...a) => {
      if (DD_TRONG) return P[k].apply(g, a);
      let L = lgOf(g),
        o = { ...L.own };
      try {
        return P[k].apply(g, a);
      } finally {
        L.own = o;
      }
    });
  ham("grpGet", (n) => {
    if (DD_TRONG) return P.grpGet.call(g, n);
    let G = g.rts.grp[n];
    return g.defs.filter((d) => d.hp > 0 && G.includes(d.id));
  });
  ham("step", (dt) => {
    let c = DD_CP,
      A = ddNguoi(D),
      M = [0, 1, 2].map((k) => A.reduce((s, p) => s + D.kho[p][k], 0) / (A.length || 1));
    D.pool = M.slice();
    DD_CP = -1;
    DD_TRONG++;
    try {
      P.step.call(g, dt);
    } finally {
      DD_TRONG--;
      DD_CP = c;
    }
    /* phần tăng giảm trong bước chia đều */
    for (let k = 0; k < 3; k++) {
      let v = D.pool[k] - M[k];
      v > 0 && (v *= D.thu);
      if (v) for (let p of A) D.kho[p][k] = Math.max(0, D.kho[p][k] + v / A.length);
    }
  });
  for (let k of Object.keys(DD_LENH)) ham(k, (...a) => (DD_TRONG || !KB.on || g !== mt ? P[k].apply(g, a) : khGui(g, k, a)));
}
/* ---------- lệnh qua mạng ----------
 * Mỗi lệnh là tên hàm của trận và kiểu từng tham số: u tập mã quân của mình, l danh sách mã đó, p tập mã khoang, w tập mã công trình, i danh sách mã của chung (đoạn tường), m một con quái, c lệnh quân (issue), v giá trị trơn. */
const DD_LENH = {
  build: "vvv",
  drop: "vvv",
  strikeAt: "vv",
  steelRain: "vv",
  tiaBan: "vv",
  carpetAt: "vv",
  rtsForm: "uv",
  smSan: "uv",
  sqVao: "uv",
  launchStored: "pvv",
  issue: "c",
  upgrade: "v",
  research: "v",
  cancelResearch: "v",
  logistics: "v",
  addModule: "vv",
  tyMake: "v",
  tyCancel: "v",
  tyCut: "v",
  callWave: "",
  setWarhead: "uv",
  pack: "uw",
  rtsDrop: "uv",
  rtsPri: "uv",
  order: "uvv",
  attackDen: "um",
  denNear: "uvv",
  lgAdd: "vvvv",
  lgCancel: "v",
  rosTake: "v",
  rosOn: "vv",
  rosSet: "vvv",
  rosPut: "vvv",
  grpSet: "vuv",
  fbSet: "uv",
  cardPick: "v",
  tgBuild: "vvvv",
  tgSell: "i",
  lcSend: "lv",
  lcCall: "v",
  lcFree: "v",
  barrOn: "v",
  rpSet: "vvv",
  vtGui: "vvvv",
};
/* xét trước ở máy mình để báo ngay lý do; "" là gửi đi được */
const DD_XET = {
  build: (g, t, x, z) => (oe[t].wall ? "Kéo một vạch để xây tường" : g.canBuild(t) || g.spot(t, x, z, g.stored.find((a) => a.sealed && a.w && a.type === t))),
  drop: (g, t, x, z) => g.canDrop(t) || (tyIs(t) ? "" : g.dropWhy(t, x, z)),
  steelRain: (g, x, z) => g.rainWhy(x, z),
  tiaBan: (g, x, z) => g.tiaWhy(x, z),
  launchStored: (g, I, x, z) => (g.nearDen(x, z) ? "Quá gần ổ quái: chọn chỗ khác" : g.map.nearestOk(x, z, 3, 30) ? "" : "Không đáp được xuống đó"),
  upgrade: (g, t) => g.upgradeInfo(t).why,
  research: (g, t) => g.researchInfo(t).why,
  logistics: (g, t) => g.logiInfo(t).why,
  tyMake: (g, t) => g.tyWhy(t),
  setWarhead: (g, I, e) => (e && !g.tech[e] ? "Chưa nghiên cứu loại đạn này" : ""),
  pack: (g) => (g.packCd > 0 ? `Khoang chuyển quân đang nạp lại, còn ${Math.ceil(g.packCd)} giây` : ""),
  cardPick: (g, id) => (id ? g.cardWhy(id) : ""),
  tgBuild: (g, a, b, c, d) => {
    let P = g.tgPlan(a, b, c, d);
    return P.n ? "" : P.why;
  },
  vtGui: (g, q, a, b, c) => vtWhy(g, DD_CP, q, [a, b, c]),
  lgAdd: (g, t) => (tyIs(t) && !g.tyYard() ? "Cần Nhà Máy Lắp Ráp Titan trước khi xếp hàng Titan" : lgTypes().includes(t) ? "" : "Không đặt được loại này"),
};
/* giá trị trả ngay cho giao diện, đúng kiểu mà hàm gốc trả khi làm được */
const DD_TRA = {
  strikeAt: (g) => g.strike.charges >= 1,
  carpetAt: (g) => g.carpet.charges >= 1 && !g.carpet.run,
  rtsForm: (g, I) => {
    let n = g.rtsUnits(I).length;
    return n ? { ok: !0, n } : { ok: !1, why: "Chưa chọn quân nào" };
  },
  issue: (g, c) => {
    let all = g.rtsUnits(c.ids || []),
      L = all.filter((d) => !ee[d.type].worker),
      no = (why) => ({ ok: !1, n: 0, skip: 0, why });
    if (!all.length) return no("Chưa chọn quân nào");
    if (!L.length) return c.k === "move" || c.k === "regroup" || c.k === "retreat" ? { ok: !0, n: all.length, skip: 0, x: c.x, z: c.z } : no("Thợ mỏ chỉ nhận lệnh di chuyển");
    if (c.k === "mute") {
      let G = L.filter(rtsGun);
      return G.length ? { ok: !0, n: G.length, skip: all.length - G.length, on: c.on ?? !G.every((d) => d.mute) } : no("Đơn vị đang chọn không có súng để ngừng bắn");
    }
    let o = { ...c, tgt: c.tgt || null },
      why = g.rtsWhy(o, L);
    return why ? no(why) : { ok: !0, n: L.length, skip: 0, queued: c.q ? 1 : 0, x: o.x, z: o.z };
  },
  order: (g, I) => g.rtsUnits(I).length > 0,
  attackDen: (g, I, m) => (m && m.hp > 0 ? g.rtsUnits(I).filter((d) => !ee[d.type].worker).length : 0),
  grpSet: (g, n, I) => g.rtsUnits(I).filter((d) => !ee[d.type].worker).length,
  fbSet: (g, I, on) => {
    let S = g.sqWhole(I),
      L = g.defs.filter((d) => S.has(d.id) && d.hp > 0 && fbCan(d));
    return L.length ? { n: L.length, on: on ?? (L.every((d) => !d.nf) ? 0 : 1) } : null;
  },
  smSan: (g, I, on) => {
    let S = g.sqWhole(I),
      L = g.defs.filter((d) => S.has(d.id) && d.hp > 0 && d.team && d.team.one);
    return L.length ? { n: L.length, on: on ?? (L.every((d) => d.san) ? 0 : 1) } : null;
  },
  sqVao: (g, I, id) => {
    let s = g.defs.find((d) => I.has(d.id) && sqhLa(d) && d.hp > 0),
      why = id ? g.sqVaoWhy(s, g.defs.find((d) => d.id === id)) : s && s.sq ? "" : "Sĩ quan đang không ở tổ nào";
    return { n: why ? 0 : 1, why, on: id ? 1 : 0 };
  },
  rosTake: (g, n) => new Set(g.grpGet(n).filter((d) => d.source !== "steelRain").map((d) => lgKind(d.type))).size,
  rosOn: () => 0,
  lgCancel: () => !0,
  tyCancel: () => !0,
  callWave: () => void 0,
  rtsDrop: () => void 0,
  rtsPri: () => void 0,
  denNear: () => void 0,
  rosSet: () => void 0,
  rosPut: () => void 0,
  barrOn: () => void 0,
  rpSet: () => void 0,
  tyCut: () => void 0,
};
/* quân này có phải của người p không. Thợ mỏ (pl −1) là của chung */
var ddCua = (d, p) => d.pl === p || d.pl < 0;
/* thi hành một lệnh đã tới lượt: chạy giống hệt nhau trên mọi máy. Trả về kết quả của hàm gốc */
function ddLam(g, p, k, a) {
  let kieu = DD_LENH[k];
  if (kieu === void 0 || !Array.isArray(a) || !(p >= 0 && p < g.dd.n)) return "Lệnh lạ";
  let loc = (I) => {
      let S = new Set(I);
      return g.defs.filter((d) => S.has(d.id) && ddCua(d, p)).map((d) => d.id);
    },
    b = [];
  for (let i = 0; i < kieu.length; i++) {
    let v = a[i],
      t = kieu[i];
    if (t === "u") v = new Set(loc(v || []));
    else if (t === "l") v = loc(v || []);
    else if (t === "i") v = v || [];
    else if (t === "p") {
      let S = new Set(v || []);
      v = new Set(g.stored.filter((s) => S.has(s.id) && (!s.us || ddCua(s.us[0], p))).map((s) => s.id));
    } else if (t === "w") {
      let S = new Set(v || []);
      v = new Set(g.works.filter((w) => S.has(w.id) && (w.pl === void 0 || w.pl === p)).map((w) => w.id));
    } else if (t === "m") v = g.mons.find((m) => m.id === v && m.hp > 0) || null;
    else if (t === "c") v = { ...v, ids: loc((v && v.ids) || []) };
    else if (v === null) v = void 0;
    b.push(v);
  }
  /* tên đội hình do máy khác gửi: lạ thì bỏ, nếu không bảng nhóm quân sẽ hỏng khi đọc tới */
  let fm = (v) => typeof v === "string" && Object.hasOwn(RTS_FORM, v);
  if (k === "rtsForm" && !fm(b[1])) return "Không có đội hình này";
  if (k === "issue" && b[0].fm !== void 0 && !fm(b[0].fm)) delete b[0].fm;
  let c = DD_CP;
  DD_CP = p;
  DD_TRONG++;
  try {
    return Object.getPrototypeOf(g)[k].apply(g, b);
  } catch (e) {
    /* lệnh hỏng thì mọi máy cùng hỏng giống nhau: ghi lại, trận vẫn chạy tiếp */
    console.error(`Lệnh ${k} của trận chung bị lỗi: ` + (e && e.stack));
    return "Lệnh không thực hiện được";
  } finally {
    DD_TRONG--;
    DD_CP = c;
  }
}
/* người p rời hẳn: quân, khoang và tài nguyên chia cho những người còn lại */
function ddRoi(g, p) {
  let D = g.dd;
  if (D.di[p]) return;
  D.di[p] = 1;
  let A = ddNguoi(D);
  if (!A.length) return;
  vtRoi(g, p);
  let theo = new Map(),
    cho = (u) => {
      if (u.pl !== p) return;
      let k = u.sq || u.team || u.bat || "q" + u.id;
      theo.has(k) || theo.set(k, A[theo.size % A.length]);
      u.pl = theo.get(k);
    };
  for (let d of g.everyUnit()) ee[d.type].worker || cho(d);
  for (let q of g.pods) q.done || q.us || cho(q);
  for (let w of g.works) w.pl === p && (w.pl = A[0]);
  kmGiao(g, p, A[0]);
  for (let w of g.works) for (let j of w.jobs || []) j.pl === p && (j.pl = A[0]);
  for (let o of D.lg[p].q) o.paid && o.paid.forEach((v, k) => (D.kho[p][k] += v));
  D.lg[p] = { seq: 0, at: 0, q: [], ros: {}, own: {}, done: 0 };
  D.grp[p] = Array.from({ length: 10 }, () => []);
  for (let k = 0; k < 3; k++) {
    for (let q of A) D.kho[q][k] += D.kho[p][k] / A.length;
    D.kho[p][k] = 0;
  }
}
/* người p vào lại: nhận phần thu nhập từ lúc này, quân đã chia thì thôi */
function ddVe(g, p) {
  g.dd.di[p] = 0;
  kmTra(g, p);
}
/* trước khi chụp trận để gửi cho máy bị lệch: mọi máy cùng bỏ các bản nhớ tạm không nằm trong bản chụp, để chạy tiếp vẫn khớp nhau */
function ddDon(g) {
  g.fjob && (g.want.add(g.fjob.t), (g.fjob = null));
  RTS_FLOW.delete(g);
  for (let m of g.mons) m.cast && (m.cast = new MonU().cast);
}
/* tổng kiểm trạng thái trận: hai máy khớp nhau thì ra cùng một số */
var DD_F = new Float64Array(1);
var DD_I = new Int32Array(DD_F.buffer);
function ddTong(g) {
  let h = 2166136261,
    f = (v) => {
      DD_F[0] = v;
      h = Math.imul(h ^ DD_I[0], 16777619);
      h = Math.imul(h ^ DD_I[1], 16777619);
    };
  f(g.time), f(g.seed), f(g.wave), f(g.nextId), f(g.kills), f(g.timeToWave);
  for (let k of g.dd.kho) for (let v of k) f(v);
  for (let d of g.defs) f(d.id), f(d.x), f(d.z), f(d.hp), f(d.pl);
  for (let m of g.mons) f(m.id), f(m.x), f(m.z), f(m.hp);
  for (let w of g.works) f(w.id), f(w.hp), f(w.prog);
  for (let s of g.tg) f(s.id), f(s.hp);
  for (let b of g.bases) f(b.hp);
  for (let m of g.mines) f(m.cap), f(m.pl);
  for (let d of g.defs) if (d.xe) for (let v of d.xe.hang) f(v);
  return h >>> 0;
}
