/**
 * Năm lính mới (V48): Xạ Thủ, Bắn Tỉa, Lính Chống Tăng, Thợ Sửa, Pháo Thủ Nặng dùng mô hình người và vũ khí do người dùng giao.
 *  - Lưới, trọng số khớp, bảng mức chi tiết dựng sẵn bằng tools/linh_moi (dữ liệu: data/nhan_vat/linh.js). Mỗi đỉnh theo tối đa hai khớp nên khuỷu, gối, eo gập liền mặt.
 *  - Động tác thân trên tính lúc nạp: chỉ khai báo ngực, đầu, chỗ và hướng của súng; hai tay tự với tới tay cầm bằng IK. Hai chân do render/giap-nang.js lo.
 *  - lmTuThe trả ma trận da (đưa đỉnh từ tư thế gốc thẳng tới tư thế mới); bảng động tác cất ma trận tính từ gốc khớp, xem jGoc trong render/joint-batch.js.
 * CHỈ LÀ HÌNH: không đụng tới mô phỏng. Đơn vị: mét của mô hình, rad. +Z trước mặt, +X bên trái, +Y lên.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* ---------- toán nhỏ: vectơ 3 số, phép quay 9 số xếp theo hàng ---------- */
const lmV = {
  cong: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  tru: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  cham: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  huong: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dai: (a) => Math.hypot(a[0], a[1], a[2]),
  dv: (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  /* phần của a vuông góc với b (b dài 1), đã chuẩn hóa */
  vg: (a, b) => lmV.dv(lmV.cong(a, b, -lmV.cham(a, b))),
};
const lmNhan = (a, b) => {
    const o = new Array(9);
    for (let r = 0; r < 9; r += 3) for (let c = 0; c < 3; c++) o[r + c] = a[r] * b[c] + a[r + 1] * b[3 + c] + a[r + 2] * b[6 + c];
    return o;
  },
  lmXoay = (R, v) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]],
  lmDao = (R) => [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]],
  /* quay quanh trục a (dài 1) một góc g */
  lmTruc = (a, g) => {
    const c = Math.cos(g),
      s = Math.sin(g),
      k = 1 - c,
      [x, y, z] = a;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  },
  /* w quay trái, p chúi xuống, r nghiêng phải: Ry(w) · Rx(p) · Rz(r) */
  lmGoc = (p = 0, r = 0, w = 0) => lmNhan(lmTruc([0, 1, 0], w), lmNhan(lmTruc([1, 0, 0], p), lmTruc([0, 0, 1], r))),
  /* đưa hệ ba vectơ (a, b, c) về (a2, b2, c2) */
  lmHe = (a, b, c, a2, b2, c2) => {
    const o = new Array(9);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a2[i] * a[j] + b2[i] * b[j] + c2[i] * c[j];
    return o;
  },
  /* một phần k của phép quay R */
  lmPhan = (R, k) => {
    const g = Math.acos(Math.max(-1, Math.min(1, (R[0] + R[4] + R[8] - 1) / 2)));
    if (g < 1e-4) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
    return lmTruc(lmV.dv([R[7] - R[5], R[2] - R[6], R[3] - R[1]]), g * k);
  };
const LM_KHOP = ["hong", "torso", "head", "padL", "upperL", "lowerL", "handL", "padR", "upperR", "lowerR", "handR", "thL", "goiL", "shL", "ftL", "thR", "goiR", "shR", "ftR", "gun", "quay"];
/**
 * Một tư thế: t = { nguc: [p, r, w], dau: [p, r, w], sung: [x, y, z, p, r, w], tayL, tayR, quay, xuay, nhun }
 *  nguc, dau, sung đều tính trong hệ của người (đầu và súng không cộng thêm góc ngực). tay*: { cam: tên chỗ nắm trên súng hoặc null, d: [x, y, z] chỗ cổ tay khi không nắm súng, h: hướng, khuyu: hướng khuỷu tay, xoay: xoay bàn tay quanh lòng bàn tay }
 * Trả về mảng LM_KHOP.length × 12 (ma trận da).
 */
function lmTuThe(L, t, out = new Float32Array(LM_KHOP.length * 12), at = 0) {
  const K = L.khop,
    V = lmV,
    I = [1, 0, 0, 0, 1, 0, 0, 0, 1],
    /* R: phép quay của khớp, p: chỗ mới của khớp, g: chỗ gốc */
    ghi = (ten, R, p, g) => {
      const o = at + LM_KHOP.indexOf(ten) * 12,
        q = lmXoay(R, g);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) out[o + r * 4 + c] = R[r * 3 + c];
        out[o + r * 4 + 3] = p[r] - q[r];
      }
    };
  for (const k of LM_KHOP) ghi(k, I, K[k], K[k]);
  const Rn = lmGoc(...t.nguc),
    pn = V.cong(K.torso, t.nhun || [0, 0, 0]),
    theo = (v) => V.cong(lmXoay(Rn, V.tru(v, K.torso)), pn);
  ghi("torso", Rn, pn, K.torso);
  ghi("head", lmGoc(...t.dau), theo(K.head), K.head);
  const [x, y, z, sp, sr, sw] = t.sung,
    Rs = lmGoc(sp, sr, sw),
    ps = [x, y, z],
    tren = (v) => V.cong(lmXoay(Rs, v), ps);
  /* Thợ Sửa: ống dẫn của đèn cắt nối từ súng về ba lô nên khớp gun có tư thế gốc riêng (L.goc0) */
  if (L.goc0) ghi("gun", lmNhan(Rs, lmDao(L.goc0.R)), ps, L.goc0.p);
  else ghi("gun", Rs, ps, [0, 0, 0]);
  if (L.truc_quay) {
    /* cụm nòng quay quanh trục dọc của súng */
    const R = lmNhan(Rs, lmTruc([0, 0, 1], t.quay || 0));
    ghi("quay", R, tren(L.truc_quay), L.truc_quay);
  } else ghi("quay", lmNhan(Rn, lmGoc(...(t.may || [0, 0, 0]))), theo(K.quay), K.quay);
  /* chân co, duỗi (chỉ dùng cho dáng ngã; lúc đứng, đi thì giap-nang.js giải chân riêng): [đùi chúi, đùi dạng, gối gập] */
  if (t.chan)
    for (const s of ["L", "R"]) {
      const [dp, dr, gp] = t.chan[s],
        H = K["th" + s],
        G = K["sh" + s],
        F = K["ft" + s],
        R1 = lmGoc(dp, dr, 0),
        R2 = lmNhan(R1, lmGoc(gp, 0, 0)),
        g1 = V.cong(lmXoay(R1, V.tru(G, H)), H);
      ghi("th" + s, R1, H, H);
      K["goi" + s] && ghi("goi" + s, lmNhan(R1, lmGoc(gp / 2, 0, 0)), V.cong(lmXoay(R1, V.tru(K["goi" + s], H)), H), K["goi" + s]);
      ghi("sh" + s, R2, g1, G);
      ghi("ft" + s, R2, V.cong(lmXoay(R2, V.tru(F, G)), g1), F);
    }
  for (const s of ["L", "R"]) {
    const T = t["tay" + s] || {},
      tr = s === "L",
      H = L["tay" + s],
      S0 = K["upper" + s],
      E0 = K["lower" + s],
      W0 = K["hand" + s];
    /* bàn tay */
    let Rh, wr;
    if (T.cam !== null) {
      let C = L.cam[T.cam || s];
      if (T.sang && T.trong > 0) {
        /* tay đang chuyển từ chỗ nắm này sang chỗ nắm kia */
        const B = L.cam[T.sang],
          k = T.trong;
        C = { p: V.cong(lmTron(C.p, B.p, k), [0, -0.12, 0], Math.sin(Math.PI * k) * 0.8), n: V.dv(lmTron(C.n, B.n, k)), t: V.dv(lmTron(C.t, B.t, k)) };
      }
      let n = lmXoay(Rs, C.n),
        a = lmXoay(Rs, C.t);
      n = V.vg(n, a);
      if (T.lan) n = lmXoay(lmTruc(a, T.lan), n);
      if (T.xoay) a = lmXoay(lmTruc(n, T.xoay), a);
      const d = tr ? V.huong(a, n) : V.huong(n, a);
      Rh = lmHe(H.d, H.n, H.t, d, n, a);
      wr = V.tru(tren(V.cong(C.p, T.lech || [0, 0, 0])), lmXoay(Rh, V.tru(H.g, W0)));
    } else {
      Rh = lmNhan(Rn, lmGoc(...(T.h || [0, 0, 0])));
      wr = theo(T.d || W0);
    }
    /* cánh tay: hai đốt */
    const S = theo(V.cong(S0, T.vai || [0, 0, 0])),
      a0 = V.dv(V.tru(E0, S0)),
      b0 = V.dv(V.tru(W0, E0)),
      l1 = V.dai(V.tru(E0, S0)),
      l2 = V.dai(V.tru(W0, E0));
    let dv = V.tru(wr, S),
      l = V.dai(dv);
    const mx = (l1 + l2) * 0.998;
    L.voi = Math.max(L.voi || 0, l - mx);
    dv = V.dv(dv);
    l > mx && (l = mx);
    l = Math.max(l, Math.abs(l1 - l2) + 0.02);
    const wr2 = V.cong(S, dv, l),
      k = V.vg(T.khuyu || [tr ? 0.5 : -0.5, -1, -0.15], dv),
      ca = Math.max(-1, Math.min(1, (l1 * l1 + l * l - l2 * l2) / (2 * l1 * l))),
      E = V.cong(V.cong(S, dv, l1 * ca), k, l1 * Math.sqrt(1 - ca * ca)),
      a1 = V.dv(V.tru(E, S)),
      b1 = V.dv(V.tru(wr2, E)),
      /* phía khuỷu gập vào: gốc là phía trước mặt, hơi vào trong */
      f0 = V.vg([tr ? -0.35 : 0.35, 0, 1], a0),
      f1 = V.vg(V.cong(b1, k, -1e-3), a1),
      h0 = V.huong(a0, f0),
      h1 = V.huong(a1, f1),
      Ru = lmHe(a0, f0, h0, a1, f1, h1),
      hb = V.vg(h0, b0),
      hb1 = V.vg(h1, b1);
    let Rl = lmHe(b0, hb, V.huong(b0, hb), b1, hb1, V.huong(b1, hb1));
    /* cẳng tay xoay theo một phần của bàn tay */
    const u = V.vg(lmXoay(Rh, H.t), b1),
      v = V.vg(lmXoay(Rl, H.t), b1),
      g = Math.atan2(V.cham(V.huong(v, u), b1), V.cham(u, v));
    Rl = lmNhan(lmTruc(b1, g * 0.55), Rl);
    ghi("upper" + s, Ru, S, S0);
    ghi("lower" + s, Rl, E, E0);
    ghi("hand" + s, Rh, wr2, W0);
    /* mảng giáp vai: theo ngực và một phần cánh tay */
    ghi("pad" + s, lmNhan(lmPhan(lmNhan(Ru, lmDao(Rn)), T.pad ?? 0.42), Rn), S, S0);
  }
  return out;
}
/* ---------- tư thế mốc và động tác ---------- */
/* idle: lúc đứng, đi; aim: lúc ngắm bắn (nòng thẳng trước mặt). Số đo theo mét của mô hình, xem lmTuThe */
const LM_THE = {
  xa_thu: {
    idle: { nguc: [0.06, 0, -0.32], dau: [0.03, 0, 0], sung: [-0.15, 1.3, 0.13, 0.52, -0.15, 0.6], tayL: { xoay: 0.6, khuyu: [0.8, -1, 0] }, tayR: { khuyu: [-1, -1, -0.5] } },
    walk: { nguc: [0.06, 0, -0.25], dau: [0.03, 0, 0], sung: [-0.17, 1.27, 0.15, 0.22, -0.3, 0.75], tayL: { xoay: 0.6, khuyu: [0.8, -1, 0] }, tayR: { khuyu: [-1, -1, -0.5] } },
    aim: { nguc: [0.23, 0, -0.68], dau: [0.1, 0.1, 0.03], sung: [-0.13, 1.47, 0.25, 0, 0, 0], tayL: { xoay: 0.5, khuyu: [0.5, -1, 0] }, tayR: { khuyu: [-0.9, -0.9, -0.2] } },
  },
  ban_tia: {
    idle: { nguc: [0.05, 0, -0.32], dau: [0.03, 0, 0], sung: [-0.17, 1.27, 0.12, 0.3, -0.15, 0.62], tayL: { xoay: 0.6, khuyu: [0.8, -1, 0] }, tayR: { khuyu: [-1, -1, -0.5] } },
    aim: { nguc: [0.24, 0, -0.7], dau: [0.12, 0.12, 0.03], sung: [-0.13, 1.47, 0.28, 0, 0, 0], tayL: { xoay: 0.5, khuyu: [0.5, -1, 0] }, tayR: { khuyu: [-0.9, -0.9, -0.2] } },
  },
  ong_phong: {
    idle: { nguc: [0.05, 0.03, -0.15], dau: [0.02, -0.05, 0.1], sung: [-0.27, 1.59, 0.2, -0.25, 0, 0.05], tayL: { khuyu: [0.8, -1, 0] }, tayR: { khuyu: [-0.7, -1, 0] } },
    aim: { nguc: [0.16, 0.03, -0.42], dau: [0.04, 0.05, 0], sung: [-0.27, 1.61, 0.22, 0, 0, 0], tayL: { khuyu: [0.8, -1, 0] }, tayR: { khuyu: [-0.7, -1, 0] } },
  },
  phao_thu: {
    idle: { nguc: [0.06, 0, -0.45], dau: [0.04, 0, 0], sung: [-0.42, 1.8, 0.0, 0.2, 0, 0.5], tayL: { khuyu: [1, -0.6, 0.3] }, tayR: { khuyu: [-1, 0.2, -0.9] } },
    aim: { nguc: [0.12, 0, -0.7], dau: [0.08, 0, 0], sung: [-0.4, 1.86, -0.04, 0, 0, 0], tayL: { khuyu: [1, -0.6, 0.3], vai: [0, 0, 0.06] }, tayR: { khuyu: [-1, 0.2, -0.9] } },
  },
  cong_binh: {
    idle: { nguc: [0.04, 0, 0], dau: [0.04, 0, 0], sung: [-0.3, 1.22, 0.3, -0.35, 0, 0.25], tayL: { cam: null }, tayR: { khuyu: [-0.8, -1, -0.5] }, may: [0, 0, 0] },
    aim: { nguc: [0.14, 0, 0.2], dau: [0.17, 0, 0], sung: [-0.22, 1.3, 0.42, -0.4, 0, 0.1], tayL: { cam: null }, tayR: { khuyu: [-0.8, -1, -0.5] }, may: [0.28, 0, 0.1] },
  },
};
/* trộn hai tư thế: mọi con số nội suy, còn lại lấy của tư thế gần hơn */
function lmTron(a, b, k) {
  if (typeof a === "number" && typeof b === "number") return a + (b - a) * k;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => lmTron(v, b[i], k));
  if (a && b && typeof a === "object" && typeof b === "object") {
    const o = {};
    for (const i in { ...a, ...b }) o[i] = lmTron(a[i] === undefined ? lmKhong(b[i]) : a[i], b[i] === undefined ? lmKhong(a[i]) : b[i], k);
    return o;
  }
  return k < 0.5 ? a : b;
}
const lmKhong = (v) => (typeof v === "number" ? 0 : Array.isArray(v) ? v.map(lmKhong) : v);
/* cộng thêm: { nguc, dau, sung, nhun, may } */
function lmThem(p, d) {
  const o = { ...p };
  for (const k in d) o[k] = (p[k] || lmKhong(d[k])).map((v, i) => v + d[k][i]);
  return o;
}
const lmM = (x) => ((x = x < 0 ? 0 : x > 1 ? 1 : x), x * x * (3 - 2 * x)),
  LM_2P = 2 * Math.PI,
  /* giật khi bắn: bật ra rất nhanh rồi về từ từ (t 0..1) */
  lmGiat = (t) => (t < 0.12 ? lmM(t / 0.12) : (1 - lmM((t - 0.12) / 0.88)) ** 2),
  lmDung = (P, t, n = 1) => {
    /* đứng: thở, đảo mắt quan sát, súng nhích theo hơi thở */
    const a = Math.sin(LM_2P * t),
      b = Math.sin(LM_2P * t * 2 + 0.7);
    return lmThem(P.idle, { nguc: [0.012 * b * n, 0, 0.03 * a], dau: [0.02 * b, 0.02 * a, 0.3 * a], sung: [0, 0.006 * b * n, 0, 0.012 * b, 0, 0.03 * a] });
  },
  lmDi = (P, t, n = 1) => {
    /* đi, chạy: phần nặng do giap-nang.js thêm theo bước chân; ở đây chỉ có súng đung đưa ngang và nảy nhẹ mỗi bước */
    const a = Math.sin(LM_2P * t),
      c = Math.cos(LM_2P * t * 2);
    return lmThem(P.walk || P.idle, { sung: [0.018 * a * n, 0.012 * c * n, 0.008 * c * n, 0.025 * c, 0.05 * a, 0.05 * a] });
  };
/* áp sát (units/giao-tranh-sim.js: trúng ở t = 0,4): lưỡi plasma bật ở đầu nòng (sm-don.js), lấy đà rồi chém rất nhanh, ghìm thế một nhịp, thu súng về ngắm.
   Mỗi nhát là bốn mốc: lấy đà, chạm, cuối nhát, ghìm. Hai nhát thay nhau: chém chéo từ trên vai phải xuống, đâm thẳng. Pháo Thủ Nặng quét ngang cả cụm nòng quay */
const LM_CHEM = {
  danh: [
    { nguc: [-0.02, 0.04, -1.05], dau: [0.06, 0, 0.1], sung: [-0.34, 1.62, 0.02, -0.95, 0.2, -0.35] },
    { nguc: [0.3, 0, -0.1], dau: [0, 0, 0], sung: [-0.06, 1.42, 0.36, -0.05, 0.1, 0.02] },
    { nguc: [0.46, -0.05, 0.72], dau: [-0.1, 0, -0.1], sung: [0.2, 1.12, 0.32, 0.62, 0, 0.72] },
    { nguc: [0.48, -0.05, 0.8], dau: [-0.1, 0, -0.1], sung: [0.22, 1.1, 0.3, 0.68, 0, 0.82] },
  ],
  danh2: [
    { nguc: [0.12, 0, -1.15], dau: [0.05, 0, 0.1], sung: [-0.36, 1.24, -0.08, 0.02, 0, -0.04] },
    { nguc: [0.32, 0, -0.2], dau: [0, 0, 0], sung: [-0.1, 1.36, 0.5, 0, 0, 0] },
    { nguc: [0.38, 0, 0], dau: [-0.05, 0, 0], sung: [-0.06, 1.36, 0.6, -0.02, 0, 0] },
    { nguc: [0.38, 0, 0], dau: [-0.05, 0, 0], sung: [-0.06, 1.35, 0.58, 0.02, 0, 0] },
  ],
  nang: [
    { nguc: [0.05, 0.03, -1.15], dau: [0.05, 0, 0.15], sung: [-0.5, 1.78, -0.12, -0.12, 0, -0.5] },
    { nguc: [0.2, 0, -0.1], dau: [0, 0, 0], sung: [-0.2, 1.66, 0.12, 0.08, 0, 0.1] },
    { nguc: [0.26, -0.03, 0.55], dau: [0, 0, 0], sung: [0.02, 1.62, 0.14, 0.14, 0, 0.85] },
    { nguc: [0.26, -0.03, 0.62], dau: [0, 0, 0], sung: [0.04, 1.6, 0.12, 0.14, 0, 0.95] },
  ],
};
const lmDanh = (P, t, ten) => {
  const [w, c, e, h] = LM_CHEM[ten].map((q) => ({ ...P.aim, ...q }));
  return t < 0.2 ? lmTron(P.aim, w, lmM(t / 0.2)) : t < 0.27 ? w : t < 0.4 ? lmTron(w, c, ((t - 0.27) / 0.13) ** 1.6) : t < 0.5 ? lmTron(c, e, 1 - (1 - (t - 0.4) / 0.1) ** 2) : t < 0.7 ? lmTron(e, h, (t - 0.5) / 0.2) : lmTron(h, P.aim, lmM((t - 0.7) / 0.3));
};
/* trúng đạn, khuỵu gối, buông người: đi cùng phép đổ cả thân trong giao-tranh.js */
const lmNga = (P, t) => {
  const k = lmM(t / 0.45),
    r = lmM((t - 0.35) / 0.65);
  return {
    ...lmThem(lmTron(P.idle, P.aim, 0.4 * (1 - k)), { nguc: [-0.2 * k + 0.08 * r, 0.1 * k, 0.16 * k], dau: [-0.34 * k + 0.1 * r, 0.12 * k, 0.3 * r], sung: [0.02 * k, -0.1 * k - 0.05 * r, -0.03 * k, 0.3 * k, 0.15 * r, 0.12 * k] }),
    chan: { L: [-0.62 * k + 0.12 * r, 0.1 * r, 1.15 * k - 0.35 * r], R: [-0.25 * k + 0.05 * r, -0.14 * r, 0.6 * k - 0.25 * r] },
  };
};
/* mỗi động tác: số khung, có lặp không, tư thế theo t (0..1) */
const LM_CLIP = {
  xa_thu: {
    idle: [24, !0, (P, t) => lmDung(P, t)],
    walk: [24, !0, (P, t) => lmDi(P, t)],
    raise: [12, !1, (P, t) => lmTron(P.idle, P.aim, lmM(t))],
    aim: [2, !1, (P) => P.aim],
    fire: [14, !1, (P, t) => lmThem(P.aim, { nguc: [-0.05 * lmGiat(t), 0, -0.05 * lmGiat(t)], dau: [-0.02 * lmGiat(t), 0, 0], sung: [0, 0.012 * lmGiat(t), -0.085 * lmGiat(t), -0.085 * lmGiat(t), 0, 0] })],
    reload: [32, !1, (P, t) => {
      /* nghiêng súng, tay trái rời ốp lót tới băng đạn, xuống túi đạn ở thắt lưng, đưa lên lắp lại */
      const w = lmM(t / 0.16) * (1 - lmM((t - 0.84) / 0.16)),
        p = lmThem(P.idle, { sung: [0.02 * w, 0.07 * w, 0.02 * w, -0.45 * w, 0.4 * w, -0.25 * w], dau: [0.2 * w, 0, 0.12 * w], nguc: [0.04 * w, 0, 0.08 * w] }),
        x = lmM((t - 0.06) / 0.16) * (1 - lmM((t - 0.8) / 0.16)),
        rut = lmM((t - 0.26) / 0.16) * (1 - lmM((t - 0.5) / 0.18)),
        dap = Math.exp(-(((t - 0.72) / 0.03) ** 2));
      return { ...p, sung: p.sung.map((v, i) => v + (i === 1 ? 0.02 * dap : 0)), tayL: { ...p.tayL, sang: "M", trong: x, xoay: 0.6 * (1 - x), lech: [0.2 * rut, -0.17 * rut, -0.26 * rut] } };
    }],
  },
  ban_tia: {
    idle: [24, !0, (P, t) => lmDung(P, t, 0.8)],
    walk: [24, !0, (P, t) => lmDi(P, t)],
    ready: [14, !1, (P, t) => lmTron(P.idle, P.aim, lmM(t))],
    fire: [24, !1, (P, t) => lmThem(P.aim, { nguc: [-0.13 * lmGiat(t), 0, -0.1 * lmGiat(t)], dau: [-0.05 * lmGiat(t), 0, 0], sung: [0, 0.04 * lmGiat(t), -0.15 * lmGiat(t), -0.2 * lmGiat(t), 0, 0] })],
  },
  ong_phong: {
    idle: [24, !0, (P, t) => lmDung(P, t, 0.8)],
    walk: [24, !0, (P, t) => lmDi(P, t, 0.7)],
    ready: [14, !1, (P, t) => lmTron(P.idle, P.aim, lmM(t))],
    fire: [24, !1, (P, t) => lmThem(P.aim, { nguc: [-0.16 * lmGiat(t), 0, -0.09 * lmGiat(t)], dau: [-0.05 * lmGiat(t), 0, 0], sung: [0, 0.03 * lmGiat(t), -0.12 * lmGiat(t), -0.13 * lmGiat(t), 0, 0] })],
  },
  phao_thu: {
    idle: [24, !0, (P, t) => lmDung(P, t, 1.2)],
    walk: [24, !0, (P, t) => lmDi(P, t, 1.6)],
    /* loạt tên lửa trên vai: người ngả lại, ghìm */
    fire: [28, !1, (P, t) => {
      const g = lmGiat(t) + 0.55 * lmGiat(Math.max(0, (t - 0.28) / 0.72)) * (t > 0.28 ? 1 : 0);
      return lmThem(lmTron(P.idle, P.aim, 0.5), { nguc: [-0.13 * g, 0, 0.12], dau: [-0.05 * g, 0, 0], sung: [0, 0.03 * g, -0.05 * g, -0.05 * g, 0, 0] });
    }],
    /* súng quay nòng: cụm tám nòng quay 3/8 vòng mỗi lượt nên lặp liền mạch */
    attack: [24, !0, (P, t) => {
      const r = Math.sin(LM_2P * t * 3),
        q = Math.sin(LM_2P * t * 5 + 1);
      return { ...lmThem(P.aim, { nguc: [-0.012 + 0.008 * r, 0.006 * q, 0], sung: [0.004 * q, 0.006 * r, -0.03 + 0.012 * r, 0.006 * q, 0, 0.005 * r] }), quay: (LM_2P * 3 * t) / 8 };
    }],
  },
  cong_binh: {
    idle: [24, !0, (P, t) => {
      const a = Math.sin(LM_2P * t),
        b = Math.sin(LM_2P * t * 2);
      return lmThem(lmDung(P, t), { may: [0.07 * b, 0.05 * a, 0.12 * a] });
    }],
    walk: [24, !0, (P, t, L) => {
      const a = Math.sin(LM_2P * t),
        W = L.khop.handL;
      return { ...lmThem(lmDi(P, t), { may: [0.05 * Math.cos(LM_2P * t * 2), 0, 0.03 * a] }), tayL: { cam: null, d: [W[0] + 0.03, W[1] + 0.012 * Math.abs(a), W[2] - 0.05 - 0.09 * a], h: [0.2 * a, 0, 0] } };
    }],
    /* đưa đèn cắt tới trước, rê nhẹ; tay máy cúi theo */
    fire: [24, !1, (P, t) => {
      const w = lmM(t / 0.28) * (1 - lmM((t - 0.72) / 0.28)),
        r = Math.sin(LM_2P * t * 2);
      return lmThem(lmTron(P.idle, P.aim, w), { sung: [0.02 * r * w, 0.008 * r * w, 0, 0, 0, 0.05 * r * w] });
    }],
  },
};
for (const k in LM_CLIP) {
  LM_CLIP[k].danh = [28, !1, (P, t) => lmDanh(P, t, k === "phao_thu" ? "nang" : "danh")];
  k === "phao_thu" || (LM_CLIP[k].danh2 = [28, !1, (P, t) => lmDanh(P, t, "danh2")]);
  LM_CLIP[k].nga = [16, !1, lmNga];
}
/* một khung của động tác */
const lmClip = (L, loai, k, t) => lmTuThe(L, LM_CLIP[loai][k][2](LM_THE[loai], t, L));
/* ---- phần nối với game ---- */
const LMOI = { mat: null, L: {} };
/* giải mã ba ảnh bề mặt: màu, gờ nổi, nhám + kim loại */
async function lmAnh(A) {
  const [map, normalMap, mr] = (await Promise.all([A.mau, A.phap, A.mr].map(artImg))).map((r, i) => {
    const t = new In(r);
    i || (t.colorSpace = ln);
    t.flipY = !1;
    t.anisotropy = 4;
    t.needsUpdate = !0;
    return t;
  });
  return { map, normalMap, roughnessMap: mr, metalnessMap: mr };
}
/* gọi một lần trước khi dựng hình: giải mã lưới, ảnh */
async function lmNap() {
  const D = window.__LINH;
  if (!D) throw new Error("Thiếu data/nhan_vat/linh.js");
  LMOI.mat = lmVat(await lmAnh(D.anh));
  for (const k in D.loai) LMOI.L[k] = lmLuoi(D.loai[k]);
  D.anh = D.loai = null;
}
/* kim loại, độ nhám, gờ nổi lấy từ ảnh của mô hình. Màu sơn: giữ đúng màu của mô hình, chỉ nhuộm lại khi người chơi chọn màu khác (mau-quan.js) */
function lmVat(T) {
  return lmSon(new jn({ ...T, roughness: 1, metalness: 1 }));
}
/* phủ cách tô màu trên lên một vật liệu có sẵn (dùng chung cho lính, xe, Titan T-35) */
function lmSon(m) {
  m.envMapIntensity = 1.1;
  Of(m);
  const f = m.onBeforeCompile;
  m.onBeforeCompile = (o) => {
    f(o);
    mqShader(o, !1);
    o.uniforms.sonK = MQ.KL;
    /* kính mũ, đèn trên giáp tự sáng nhẹ; viền sáng mảnh cho người nổi khỏi nền đất tối */
    o.fragmentShader = o.fragmentShader
      /* mảng giáp trắng: ghì bớt để dưới nắng còn thấy khối, không cháy thành trắng phẳng; chỗ tối giữ nguyên */
      .replace("diffuseColor.rgb = son(sonG);", "diffuseColor.rgb = son(sonG); diffuseColor.rgb /= 1.0 + 0.7 * max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));")
      .replace("#include <emissivemap_fragment>", "{ float g = smoothstep(0.12, 0.45, min(sonG.g, sonG.b) - sonG.r); totalEmissiveRadiance += sonG * g * 0.7; }")
      .replace("gl_FragColor.rgb = acesFit(gl_FragColor.rgb);", "gl_FragColor.rgb = acesFit(gl_FragColor.rgb) + vec3(0.05, 0.062, 0.08) * pow(1.0 - clamp(normal.z, 0.0, 1.0), 2.6);");
  };
  m.customProgramCacheKey = () => "linh-moi";
  return m;
}
function lmLuoi(d) {
  const P = Float32Array.from(new Int16Array(Fh(d.p)), (v) => v * d.q),
    g = new se(),
    lv = [],
    I = d.lv.map((q) => lodRead(q)),
    all = new Uint16Array(I.reduce((s, q) => s + q.length, 0));
  let at = 0;
  I.forEach((q, i) => {
    all.set(q, at);
    lv.push({ at, n: q.length, err: d.lv[i].e });
    at += q.length;
  });
  g.setAttribute("position", new ae(P, 3));
  /* pháp tuyến 8 bit, bốn byte mỗi đỉnh */
  const n3 = new Int8Array(Fh(d.nr)),
    n4 = new Int8Array(d.n * 4),
    j1 = new Uint8Array(Fh(d.j1)),
    j2 = new Uint8Array(Fh(d.j2)),
    w = new Uint8Array(Fh(d.w)),
    /* khớp thứ nhất, khớp thứ hai, phần của khớp thứ nhất (0..255) */
    aS = new Uint8Array(d.n * 4);
  for (let i = 0; i < d.n; i++) {
    for (let c = 0; c < 3; c++) n4[i * 4 + c] = n3[i * 3 + c];
    aS[i * 4] = j1[i];
    aS[i * 4 + 1] = j2[i];
    aS[i * 4 + 2] = w[i];
  }
  g.setAttribute("normal", new ae(n4, 4, !0));
  g.setAttribute("uv", new ae(new Uint16Array(Fh(d.uv)), 2, !0));
  g.setAttribute("aS", new ae(aS, 4));
  g.setIndex(new ae(all, 1));
  g.userData = { lv, mark: 0, total: lv[0].n };
  return { ...d, p: null, nr: null, uv: null, j1: null, j2: null, w: null, lv: null, geo: g };
}
/* đầu nòng lúc bắn, đo trong game (đã khuỵu gối, chồm người): [sang trái, cao, tới trước], đơn vị của bản đồ. dui: miệng sau ống phóng; vai: hai bệ tên lửa trên vai */
const LM_NONG = {
  xa_thu: [-1.16, 6.95, 6.2],
  ban_tia: [-0.98, 6.53, 7.74],
  ong_phong: [-1.75, 8.1, 4.85],
  cong_binh: [-1.3, 5.2, 5.15],
  phao_thu: [-2.18, 7.28, 8.28],
  dui: [-1.57, 8.75, -2.6],
  vai: [2.6, 12.95, 1.3],
};
/* điểm ấy trên bản đồ khi người đứng ở (x, z) quay về hướng yaw */
function lmDiem(view, n, x, z, yaw) {
  const a = Math.sin(yaw),
    c = Math.cos(yaw);
  return [x + a * n[2] + c * n[0], view.heightAt(x, z) + n[1], z + c * n[2] - a * n[0]];
}
/* đạn của Chống Tăng và tên lửa vai của Pháo Thủ: trận đấu tính đạn đi từ thân người, khi vẽ thì cho đi từ đúng miệng nòng rồi nhập dần vào đường bay thật. k: 0 lúc rời nòng, 1 lúc tới đích */
function lmDan(d, p, k) {
  const y = d.src && d.src.type;
  if (k >= 1 || !((d.kind === "plasma" && y === "ong_phong") || (d.kind === "mini" && y === "phao_thu"))) return p;
  const u = Math.atan2(d.tx - d.sx, d.tz - d.sz),
    a = Math.sin(u) * (1 - k),
    c = Math.cos(u) * (1 - k),
    N = LM_NONG;
  let s, h, f;
  if (d.kind === "plasma") (s = N.ong_phong[0] - 1.9), (h = N.ong_phong[1] - d.sy), (f = N.ong_phong[2] - 5);
  else (s = Math.round((d.T - 0.55) / 0.12) & 1 ? -N.vai[0] : N.vai[0]), (h = N.vai[1] - d.sy), (f = N.vai[2]);
  p[0] += a * f + c * s;
  p[1] += h * (1 - k);
  p[2] += c * f - a * s;
  return p;
}
const LM_TI_LE = { xa_thu: 3.48, ban_tia: 3.5, ong_phong: 3.5, cong_binh: 3.5, phao_thu: 3.5 };
/* thêm năm lính vào bảng mô hình đã nướng (renderer.js): cùng dạng với kết quả của Um rồi bakeOne */
function lmThemMau(baked) {
  const J = LM_KHOP.length;
  for (const k in LMOI.L) {
    const L = LMOI.L[k],
      K = L.khop,
      P = L.geo.attributes.position.array,
      S = L.geo.attributes.aS.array,
      /* chỗ của từng khớp ở tư thế gốc */
      goc = Float32Array.from(LM_KHOP.flatMap((j) => (j === "gun" && L.goc0 ? L.goc0.p : j === "quay" && L.truc_quay ? L.truc_quay : K[j]))),
      clips = {};
    for (const c in LM_CLIP[k]) {
      const [n, loop, f] = LM_CLIP[k][c],
        d = new Float32Array(n * J * 16),
        m = new Float32Array(J * 12);
      for (let i = 0; i < n; i++) {
        lmTuThe(L, f(LM_THE[k], loop ? i / n : i / (n - 1), L), m);
        /* xếp theo cột như Matrix4, tính từ gốc khớp: các bước trộn động tác dùng chung với lính cũ */
        for (let j = 0; j < J; j++) {
          const o = (i * J + j) * 16;
          for (let r = 0; r < 3; r++) {
            for (let q = 0; q < 4; q++) d[o + q * 4 + r] = m[j * 12 + r * 4 + q];
            for (let q = 0; q < 3; q++) d[o + 12 + r] += m[j * 12 + r * 4 + q] * goc[j * 3 + q];
          }
          d[o + 15] = 1;
        }
      }
      clips[c] = { n, loop, data: d };
    }
    /* gót và mũi của từng bàn chân, hộp bao ở tư thế đứng */
    const de = [9, -9, 9, -9],
      box = new Vn(),
      v = new nt(),
      A = clips.idle.data;
    for (let i = 0; i < P.length / 3; i++) {
      const x = P[i * 3],
        y = P[i * 3 + 1],
        z = P[i * 3 + 2],
        f = LM_KHOP[S[i * 4]] === "ftL" ? 0 : LM_KHOP[S[i * 4]] === "ftR" ? 1 : -1;
      f >= 0 && y < 0.12 && ((de[f * 2] = Math.min(de[f * 2], z)), (de[f * 2 + 1] = Math.max(de[f * 2 + 1], z)));
      const o = S[i * 4] * 16,
        g = S[i * 4] * 3,
        X = x - goc[g],
        Y = y - goc[g + 1],
        Z = z - goc[g + 2];
      box.expandByPoint(v.set(A[o] * X + A[o + 4] * Y + A[o + 8] * Z + A[o + 12], A[o + 1] * X + A[o + 5] * Y + A[o + 9] * Z + A[o + 13], A[o + 2] * X + A[o + 6] * Y + A[o + 10] * Z + A[o + 14]));
    }
    const ch = ["L", "R"].map((s, f) => gnChan(K["th" + s], K["goi" + s], L.co_chan[f], de[f * 2], de[f * 2 + 1])),
      vai = { hong: 9, torso: 0, head: 1, thL: 3, shL: 4, ftL: 5, thR: 6, shR: 7, ftR: 8, goiL: 10, goiR: 11, quay: L.truc_quay ? 2 : 0 };
    baked[k] = {
      key: k,
      hai: goc, // da hai khớp: xem jointMat
      one: { use: Int16Array.from(LM_KHOP, (_, i) => i), solid: L.geo, glass: null },
      geos: null,
      glass: null,
      clips,
      aim: LM_KHOP.map(() => !1),
      pivot: new nt(),
      scale: LM_TI_LE[k] * 1.5,
      joints: J,
      names: LM_KHOP,
      rest: goc,
      cha: LM_KHOP.map(() => -1),
      /* mặt đất nằm thấp bao nhiêu so với đầu gối */
      got: LM_KHOP.map((j) => (/^sh[LR]$/.test(j) ? -K[j][1] : 0)),
      tris: L.geo.userData.total / 3,
      trisV: L.geo.userData.total / 3,
      box,
      art: LMOI.mat,
      gn: {
        C: GN[k],
        da: !0,
        chan: ch,
        hong: K.hong,
        leg: ch[0].l1 + ch[0].l2,
        cao: (ch[0].H[1] + ch[1].H[1] - ch[0].A[1] - ch[1].A[1]) / 2,
        dau: K.head,
        tay: [0, K.upperL[1], K.upperL[2]],
        van: 1.75,
        nhun: 1,
        vai: LM_KHOP.map((j) => vai[j] ?? 2),
      },
    };
  }
}
