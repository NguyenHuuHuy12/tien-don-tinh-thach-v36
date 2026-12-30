/**
 * Đòn đánh của Tổ Hợp SM (V55), dựng theo ba đoạn video mẫu của chủ dự án: chém và bắn của chiến binh giáp nặng.
 *  - Praetor: chuỗi bốn đòn nối nhau (chém chéo xuống, vung ngược lên, húc khiên, bổ thẳng). Mỗi đòn: lấy đà, chém rất nhanh, ghìm thế, rồi chính thế ghìm đó thành đà cho đòn sau.
 *    Cả thân xoay theo kiếm, chùng gối, bước một chân tới. Tuyệt chiêu, lúc lao, lúc chạy và lúc dựng khiên có dáng riêng.
 *  - ATLAS, Inferno: đứng tấn rộng khi bắn, cả người giật theo phát bắn rồi về chậm.
 * Tư thế viết trong hệ của mô hình (mét, +X bên trái, +Y lên, +Z trước mặt, gốc ở mặt đất dưới chân), đổi sang hệ của ngực lúc nạp nên thân nhún, nghiêng thì tay và kiếm theo.
 * CHỈ LÀ HÌNH: đọc trạng thái trận, không ghi gì vào con quân; sát thương vẫn tính ở praetor-sim.js đúng lúc như cũ.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* tư thế: than = [hông xoay, ngực xoay, đổ tới trước, nghiêng, hông lệch trái, hông lên, hông tới trước]; kiem = cổ tay phải; luoi = hướng lưỡi kiếm; khien = cổ tay trái; mat = khiên quay mặt về đâu; dinh = cạnh trên của khiên */
const SMD_THE = {
  /* thủ thế: khiên che trước, kiếm giơ sau vai */
  thu: { than: [-0.4, -0.55, 0.3, 0, 0, -0.16, 0], kiem: [-0.78, 1.95, -0.2], luoi: [-0.15, 1, -0.3], khien: [0.12, 1.5, 0.68], mat: [-0.05, 0.05, 1], dinh: [0.22, 1, 0] },
  /* đòn 1: từ trên vai phải chém chéo xuống bên trái */
  w1: { than: [-0.5, -0.98, 0.02, 0.05, 0, -0.08, -0.12], kiem: [-0.5, 2.62, -0.3], luoi: [-0.3, 0.45, -0.85], khien: [0.3, 1.6, 0.6], mat: [0.1, 0, 1], dinh: [0.15, 1, 0] },
  c1: { than: [-0.02, 0.05, 0.36, 0, 0, -0.22, 0.2], kiem: [-0.1, 1.85, 0.95], luoi: [0.15, 0.2, 1], khien: [0.62, 1.5, 0.28], mat: [0.8, 0, 0.6], dinh: [0, 1, 0.1] },
  e1: { than: [0.45, 0.98, 0.6, -0.06, 0.04, -0.36, 0.28], kiem: [0.5, 1.02, 0.62], luoi: [0.85, -0.38, 0.3], khien: [0.62, 1.45, -0.42], mat: [0.75, 0.1, -0.65], dinh: [0, 1, 0.2] },
  h1: { than: [0.5, 1.08, 0.62, -0.07, 0.05, -0.38, 0.3], kiem: [0.58, 0.98, 0.5], luoi: [0.92, -0.36, 0.1], khien: [0.55, 1.42, -0.5], mat: [0.68, 0.1, -0.72], dinh: [0, 1, 0.2] },
  /* đòn 2: vung ngược từ dưới trái lên trên phải */
  w2: { than: [0.45, 1.15, 0.5, -0.05, 0.03, -0.34, 0.16], kiem: [0.62, 1.12, 0.24], luoi: [0.7, -0.2, -0.7], khien: [0.52, 1.45, -0.5], mat: [0.65, 0.1, -0.75], dinh: [0, 1, 0.2] },
  c2: { than: [0, 0.1, 0.26, 0, 0, -0.22, 0.24], kiem: [-0.05, 1.5, 0.98], luoi: [0.1, 0.08, 1], khien: [0.66, 1.48, 0.15], mat: [0.85, 0, 0.5], dinh: [0, 1, 0.1] },
  e2: { than: [-0.5, -0.95, 0.06, 0.08, -0.04, -0.1, 0.16], kiem: [-0.95, 2.05, 0.2], luoi: [-0.85, 0.52, -0.1], khien: [0.2, 1.55, 0.62], mat: [0.15, 0, 1], dinh: [0.15, 1, 0] },
  h2: { than: [-0.55, -1.05, 0.03, 0.09, -0.05, -0.1, 0.14], kiem: [-0.98, 2.12, 0.02], luoi: [-0.8, 0.58, -0.3], khien: [0.18, 1.55, 0.6], mat: [0.1, 0, 1], dinh: [0.15, 1, 0] },
  /* đòn 3: thu khiên rồi húc cả vai và khiên tới trước */
  w3: { than: [-0.15, -0.4, 0.16, 0, 0, -0.3, -0.2], kiem: [-0.88, 1.85, -0.2], luoi: [-0.4, 0.8, -0.45], khien: [0.34, 1.45, 0.34], mat: [0.2, 0, 1], dinh: [0.1, 1, 0] },
  c3: { than: [-0.62, -0.98, 0.44, 0, 0, -0.32, 0.42], kiem: [-0.85, 1.7, -0.3], luoi: [-0.4, 0.6, -0.7], khien: [0.02, 1.55, 1.2], mat: [0, 0.05, 1], dinh: [0.12, 1, 0] },
  e3: { than: [-0.68, -1.06, 0.5, 0, 0, -0.35, 0.5], kiem: [-0.85, 1.68, -0.32], luoi: [-0.4, 0.62, -0.68], khien: [0, 1.52, 1.28], mat: [0, 0.05, 1], dinh: [0.12, 1, 0] },
  h3: { than: [-0.66, -1.04, 0.46, 0, 0, -0.35, 0.44], kiem: [-0.82, 1.75, -0.32], luoi: [-0.35, 0.7, -0.62], khien: [0.02, 1.52, 1.18], mat: [0, 0.05, 1], dinh: [0.12, 1, 0] },
  /* đòn 4: giơ thẳng quá đầu rồi bổ xuống */
  w4: { than: [-0.4, -0.72, -0.12, 0, 0, -0.04, 0.1], kiem: [-0.32, 2.78, -0.2], luoi: [-0.05, 0.35, -0.95], khien: [0.34, 1.62, 0.6], mat: [0.1, 0, 1], dinh: [0.1, 1, 0] },
  c4: { than: [-0.05, 0.02, 0.42, 0, 0, -0.24, 0.3], kiem: [-0.1, 1.9, 1.02], luoi: [0, 0.22, 1], khien: [0.64, 1.5, 0.3], mat: [0.8, 0, 0.6], dinh: [0, 1, 0.1] },
  e4: { than: [0.18, 0.4, 0.82, -0.04, 0.02, -0.48, 0.34], kiem: [0.06, 0.92, 0.95], luoi: [0.12, -0.5, 0.88], khien: [0.72, 1.35, 0.05], mat: [0.85, 0.1, 0.35], dinh: [0, 1, 0.3] },
  h4: { than: [0.2, 0.46, 0.84, -0.04, 0.02, -0.5, 0.34], kiem: [0.1, 0.88, 0.9], luoi: [0.16, -0.52, 0.86], khien: [0.72, 1.33, 0], mat: [0.88, 0.1, 0.3], dinh: [0, 1, 0.3] },
  /* Hoành Trảm: xoay hẳn người ra sau rồi quét nửa vòng */
  wS: { than: [-0.7, -1.4, 0.05, 0.06, -0.04, -0.12, -0.18], kiem: [-0.8, 2.3, -0.62], luoi: [-0.25, 0.25, -0.95], khien: [0.16, 1.6, 0.62], mat: [0, 0, 1], dinh: [0.1, 1, 0] },
  mS: { than: [-0.35, -0.75, 0.2, 0.03, -0.02, -0.2, 0.02], kiem: [-0.92, 1.72, 0.42], luoi: [-0.95, 0.1, 0.3], khien: [0.4, 1.55, 0.55], mat: [0.3, 0, 0.95], dinh: [0.1, 1, 0] },
  cS: { than: [0.05, 0.1, 0.32, 0, 0, -0.26, 0.2], kiem: [-0.05, 1.55, 1.02], luoi: [0, 0, 1], khien: [0.66, 1.5, 0.2], mat: [0.85, 0, 0.5], dinh: [0, 1, 0] },
  eS: { than: [0.75, 1.5, 0.42, -0.08, 0.05, -0.38, 0.24], kiem: [0.72, 1.28, 0.15], luoi: [0.72, -0.12, -0.7], khien: [0.4, 1.45, -0.62], mat: [0.4, 0.1, -0.9], dinh: [0, 1, 0.1] },
  hS: { than: [0.8, 1.62, 0.44, -0.09, 0.05, -0.42, 0.24], kiem: [0.68, 1.22, 0], luoi: [0.55, -0.14, -0.82], khien: [0.34, 1.42, -0.66], mat: [0.3, 0.1, -0.95], dinh: [0, 1, 0.1] },
  /* Xuyên Phá: rút kiếm về hông, đâm thẳng, ghì, xé ngang, hất ngược lên */
  wD: { than: [-0.62, -1.15, 0.2, 0, 0, -0.32, -0.22], kiem: [-0.72, 1.42, -0.42], luoi: [0.12, 0.03, 1], khien: [0.1, 1.55, 0.72], mat: [0, 0, 1], dinh: [0.1, 1, 0] },
  cD: { than: [0.28, 0.55, 0.42, 0, 0, -0.36, 0.5], kiem: [-0.05, 1.5, 1.28], luoi: [0, 0.03, 1], khien: [0.68, 1.5, 0.1], mat: [0.85, 0, 0.45], dinh: [0, 1, 0] },
  gD: { than: [0.34, 0.66, 0.5, 0, 0, -0.42, 0.6], kiem: [-0.02, 1.48, 1.4], luoi: [0, 0.03, 1], khien: [0.68, 1.48, 0.02], mat: [0.88, 0, 0.4], dinh: [0, 1, 0] },
  xD: { than: [-0.3, -0.6, 0.18, 0.05, -0.03, -0.3, 0.3], kiem: [-0.85, 1.5, 0.62], luoi: [-0.75, 0.08, 0.66], khien: [0.32, 1.5, 0.62], mat: [0.2, 0, 1], dinh: [0.1, 1, 0] },
  lD: { than: [0.4, 0.95, 0.66, -0.06, 0.04, -0.48, 0.24], kiem: [0.42, 0.95, 0.55], luoi: [0.6, -0.72, 0.3], khien: [0.6, 1.4, -0.3], mat: [0.8, 0.1, -0.5], dinh: [0, 1, 0.2] },
  uD: { than: [0.02, 0.1, 0.24, 0, 0, -0.2, 0.34], kiem: [-0.08, 1.6, 1.05], luoi: [0.05, 0.25, 1], khien: [0.66, 1.5, 0.15], mat: [0.85, 0, 0.5], dinh: [0, 1, 0] },
  eD: { than: [-0.42, -0.85, -0.16, 0.05, -0.02, 0, 0.2], kiem: [-0.55, 2.7, 0.22], luoi: [-0.3, 0.92, -0.25], khien: [0.34, 1.65, 0.6], mat: [0.2, 0, 1], dinh: [0.1, 1, 0] },
  /* lao: cả người gập sau khiên, kiếm kéo thấp phía sau */
  lao: { than: [-0.3, -0.55, 0.36, 0, 0, -0.16, 0.05], kiem: [-0.82, 1.12, -0.5], luoi: [-0.28, -0.3, -0.9], khien: [0.1, 1.5, 0.95], mat: [0, 0.36, 1], dinh: [0.05, 1, -0.3] },
  lay: { than: [-0.45, -0.75, 0.55, 0, 0, -0.42, -0.14], kiem: [-0.85, 1.1, -0.45], luoi: [-0.3, -0.05, -0.95], khien: [0.12, 1.25, 0.72], mat: [0, 0.05, 1], dinh: [0.05, 1, 0.1] },
  phanh: { than: [-0.35, -0.7, 0.05, 0, 0, -0.34, -0.1], kiem: [-0.85, 1.6, -0.3], luoi: [-0.35, 0.5, -0.8], khien: [0.12, 1.45, 0.72], mat: [0, 0, 1], dinh: [0.1, 1, 0] },
  /* chạy: vai chúi, khiên bên trái, kiếm kéo thấp bên phải */
  chay: { than: [0, -0.22, 0.1, 0, 0, 0, 0], kiem: [-0.88, 1.2, -0.2], luoi: [-0.36, -0.52, -0.78], khien: [0.5, 1.5, 0.52], mat: [0.4, 0.32, 0.92], dinh: [0.06, 1, -0.28] },
  /* Pháo Đài: đóng khiên xuống, tựa vai vào khiên */
  chan: { than: [-0.42, -0.62, 0.42, 0, 0, -0.34, 0.12], kiem: [-0.82, 1.6, -0.35], luoi: [-0.22, 0.55, -0.8], khien: [0.08, 1.32, 0.95], mat: [0, 0.02, 1], dinh: [0.04, 1, 0] },
};
/* đòn thường: bốn nhịp, giờ tính từ lúc trận đấu tính trúng. [giây, tư thế, cách đi tới tư thế kế: 0 êm, 1 nhanh dần, 2 chậm dần, 3 đều] */
const smdNhip = (w, c, e, h, w2) => [[0, w, 1], [0.08, c, 2], [0.16, e, 3], [0.27, h, 0], [0.47, w2, 3], [0.8, w2, 0], [1.2, "thu", 3]];
const SMD_CHUOI = {
  C0: smdNhip("w1", "c1", "e1", "h1", "w2"),
  C1: smdNhip("w2", "c2", "e2", "h2", "w3"),
  C2: smdNhip("w3", "c3", "e3", "h3", "w4"),
  C3: smdNhip("w4", "c4", "e4", "h4", "w1"),
  /* tuyệt chiêu: giờ của chiêu trong praetor-sim.js (S trúng ở 0,4; D trúng ở 0,55, 0,95, 1,35; A: đà 0,3, lao 1,2, dừng 0,3, chém ở +0,35) */
  S: [[0, "thu", 0], [0.25, "wS", 3], [0.31, "wS", 1], [0.37, "mS", 3], [0.4, "cS", 3], [0.46, "eS", 2], [0.6, "hS", 3], [0.78, "hS", 0], [1.1, "thu", 3]],
  D: [[0, "thu", 0], [0.36, "wD", 3], [0.46, "wD", 1], [0.55, "cD", 2], [0.7, "gD", 3], [0.82, "gD", 1], [0.95, "xD", 0], [1.18, "lD", 3], [1.26, "lD", 1], [1.35, "uD", 2], [1.44, "eD", 3], [1.85, "eD", 0], [2.4, "thu", 3]],
  A: [[0, "thu", 0], [0.2, "lay", 3], [0.3, "lay", 1], [0.4, "lao", 3], [1.5, "lao", 2], [1.62, "phanh", 0], [1.98, "w1", 3], [2.07, "w1", 1], [2.15, "c1", 2], [2.23, "e1", 3], [2.36, "h1", 0], [2.5, "w2", 3]],
  T: [[0, "thu", 3]],
  L: [[0, "lao", 3]],
  R: [[0, "chay", 3]],
  F: [[0, "chan", 3]],
};
/* thế chân lúc ra đòn: so = chân trái, chân phải đứng trước hay sau (mét); ro = rộng hơn thế thường bao nhiêu lần; ha = hạ hông; T = giây một bước. Mỗi đòn đổi chân để người luôn bước tới theo kiếm */
const SMD_CHAN = {
  thu: { so: [0.34, -0.34], ro: 1.25, ha: 0, T: 0.2 },
  phai: { so: [-0.34, 0.46], ro: 1.15, ha: 0, T: 0.17 },
  trai: { so: [0.56, -0.4], ro: 1.15, ha: 0, T: 0.17 },
};
const SMD_BUOC = { C0: ["phai", "phai"], C1: ["phai", "trai"], C2: ["trai", "phai"], C3: ["phai", "phai"], S: ["trai", "phai"], D: ["trai", "phai"], A: ["trai", "phai"], T: ["thu", "thu"], F: ["thu", "thu"] },
  SMD_DOI = { C0: 9, C1: 0.24, C2: 0.24, C3: 9, S: 0.2, D: 0.34, A: 1.95, T: 9, F: 9 };

const SMD_V1 = new nt(),
  SMD_V2 = new nt(),
  SMD_V3 = new nt(),
  SMD_V4 = new nt(),
  SMD_V5 = new nt(),
  SMD_V6 = new nt(),
  SMD_Q1 = new an(),
  SMD_Q2 = new an(),
  SMD_Q3 = new an(),
  SMD_Q4 = new an(),
  SMD_Q5 = new an(),
  SMD_M = new Kt(),
  SMD_N = 22;
/* hướng thân: đổ p, nghiêng r (theo trước mặt), xoay w */
const smdQuay = (q, p, r, w) => gnQua(gnXoay(GN_M.a, p, r, w, GN_0), q);
/* phần của đốt sống i (0 hông, 1, 2, 3 ngực) trong độ đổ và độ xoay */
const SMD_DO = [0.3, 0.55, 0.8, 1];
function smdDot(q, v, i) {
  const k = i / 3;
  return smdQuay(q, v[2] * SMD_DO[i], v[3] * SMD_DO[i], v[0] + (v[1] - v[0]) * k);
}
/* số đo khung xương ở tư thế gốc. goc(xương) → { p, q } trong hệ của mô hình */
function smdKhung(loai, goc, by) {
  if (loai !== "praetor" || !by.SwordGrip || !by.ShieldPivot) return null;
  const g = (n) => goc(by[n]),
    v = (a, b) => new nt().subVectors(b.p, a.p),
    H = g("Hips"),
    S = [H, g("Spine"), g("Spine1"), g("Spine2")],
    co = g("Neck"),
    dau = g("Head"),
    K = { hong: H.p.clone(), q: S.map((x) => x.q), noi: [v(S[0], S[1]), v(S[1], S[2]), v(S[2], S[3])], co: co.q, dau: dau.q, tay: [], the: {} };
  for (const t of ["Left", "Right"]) {
    const a = g(t + "Arm"),
      e = g(t + "ForeArm"),
      h = g(t + "Hand");
    K.tay.push({
      x: ["Shoulder", "Arm", "ForeArm", "Hand"].map((n) => by[t + n]),
      vai: g(t + "Shoulder").q.clone().premultiply(S[3].q.clone().invert()),
      l1: v(a, e).length(),
      l2: v(e, h).length(),
      /* trục gập khuỷu trong hệ của xương cánh tay: đo từ các clip gốc */
      gap: new nt(0.87, 0, t === "Left" ? -0.49 : 0.49).normalize(),
    });
  }
  K.nam = by.SwordGrip;
  K.khien = by.ShieldPivot;
  /* đổi mọi tư thế sang hệ của ngực */
  for (const n in SMD_THE) K.the[n] = smdDoi(K, SMD_THE[n]);
  return K;
}
function smdDoi(K, T) {
  const o = new Float64Array(SMD_N),
    q = new an(),
    P = new nt().copy(K.hong);
  T.than.forEach((x, i) => (o[i] = x));
  P.x += o[4];
  P.y += o[5];
  P.z += o[6];
  for (let i = 0; i < 3; i++) P.add(new nt().copy(K.noi[i]).applyQuaternion(smdDot(q, o, i)));
  smdDot(q, o, 3).invert();
  const cho = (a, i) => new nt(a[0], a[1], a[2]).sub(P).applyQuaternion(q).toArray(o, i),
    huong = (a, i) => new nt(a[0], a[1], a[2]).normalize().applyQuaternion(q).toArray(o, i);
  cho(T.kiem, 7);
  huong(T.luoi, 10);
  cho(T.khien, 13);
  huong(T.mat, 16);
  huong(T.dinh, 19);
  return o;
}
/* tư thế của chuỗi k ở giây t, ghi vào o */
function smdLay(K, k, t, o) {
  const C = SMD_CHUOI[k];
  let i = 0;
  while (i < C.length - 1 && t >= C[i + 1][0]) i++;
  const a = K.the[C[i][1]],
    b = K.the[C[Math.min(C.length - 1, i + 1)][1]],
    d = i < C.length - 1 ? C[i + 1][0] - C[i][0] : 1;
  let u = i < C.length - 1 ? gnKep((t - C[i][0]) / d, 0, 1) : 0;
  const e = C[i][2];
  u = e === 0 ? u * u * (3 - 2 * u) : e === 1 ? u * u : e === 2 ? 1 - (1 - u) * (1 - u) : u;
  for (let j = 0; j < SMD_N; j++) o[j] = a[j] + (b[j] - a[j]) * u;
  return o;
}

/* ---------- trạng thái đòn của Praetor ---------- */
/* giờ của trận nhảy theo bước 1/30 giây; hình chạy theo khung nên giữ một đồng hồ riêng và kéo dần về giờ trận */
function smdGio(S, k, t, dt) {
  if (S.dk !== k) {
    S.dk = k;
    S.dt = t;
    return;
  }
  S.dt += dt;
  Math.abs(S.dt - t) > 0.07 ? (S.dt = t) : (S.dt += (t - S.dt) * Math.min(1, dt * 6));
}
/* chọn chuỗi và giờ của Praetor lúc này. Trả về độ mạnh muốn có (0 thì để clip gốc) */
function smdPraetor(M, G, now, dt) {
  const p = M.pr || {},
    d = G.don || (G.don = { n: p.swingN || 0, luc: -9, nhip: -1, w: 0, v: new Float64Array(SMD_N), cu: new Float64Array(SMD_N), tron: 1, dk: "", dt: 0, k: "" });
  if ((p.swingN || 0) !== d.n) {
    d.n = p.swingN || 0;
    d.moi = !0;
    d.nhip = now - d.luc > 1.3 ? 0 : (d.nhip + 1) % 4;
    d.luc = now - (p.swing > 0 ? Math.max(0, ee.praetor.rof - p.swing) : 0);
  }
  const u = now - d.luc;
  let k = "",
    t = 0,
    w = 1;
  if (p.act === "A") {
    /* lao tới nơi sớm thì trận đấu nhảy thẳng sang lúc dừng: giờ chiêu vẫn đúng */
    k = "A";
    t = p.t;
  } else if (p.act) (k = p.act), (t = p.t);
  else if (p.fT > 0) k = "F";
  else if (u < 1.7 && !(G.di && u > 0.6)) (k = "C" + d.nhip), (t = u);
  else if (M.xpU > now) k = "L";
  else if (G.di && G.chay > 0.05) (k = "R"), (w = gnMem(G.chay * 1.6));
  else if (u < 3) k = "T";
  if (k && k !== d.k) {
    /* chuyển từ thế đang có sang chuỗi mới; đang chém liên tiếp thì hai chuỗi đã nối sẵn */
    d.cu.set(d.v);
    d.tron = d.w < 0.02 ? 1 : 0;
    d.toc = k[0] === "C" ? 0.06 : k === "R" || k === "T" ? 0.25 : 0.12;
  }
  d.k = k;
  d.truoc = d.dt;
  k && smdGio(d, k, t, dt);
  const muon = k ? w : 0,
    nhanh = k[0] === "C" ? 14 : 7;
  d.w += gnKep(muon - d.w, -4.5 * dt, nhanh * dt);
  d.tron = Math.min(1, d.tron + dt / (d.toc || 0.12));
  /* thế chân */
  const B = SMD_BUOC[k];
  G.the = B ? SMD_CHAN[d.dt < SMD_DOI[k] ? B[0] : B[1]] : null;
  return d;
}
/* ghi tư thế lúc này vào xương: thân (trước khi giải chân) */
function smdThan(X, d, t) {
  const K = X.sd,
    v = d.v,
    b = X.b,
    w = d.w;
  if (d.k) {
    smdLay(K, d.k, d.dt, v);
    if (d.k === "R" || d.k === "L" || d.k === "A") {
      /* tay đưa nhẹ theo bước chân khi chạy, lao */
      const s = Math.sin(2 * Math.PI * X.G.ph) * X.G.sway;
      v[9] += 0.09 * s;
      v[8] += 0.03 * Math.abs(s);
      v[15] -= 0.06 * s;
    }
    if (d.tron < 1) {
      const u = d.tron * d.tron * (3 - 2 * d.tron);
      for (let j = 0; j < SMD_N; j++) v[j] = d.cu[j] + (v[j] - d.cu[j]) * u;
    }
  }
  if (w <= 0.001) return;
  const c = SMD_V;
  /* trọng lượng của thân (lò xo trong giap-nang.js) cộng vào thế đòn */
  const chay = d.k === "R" || d.k === "L" || (d.k === "A" && d.dt > 0.3 && d.dt < 1.5);
  c[0] = v[0] + t.hx;
  c[1] = v[1] + (chay ? t.w : gnKep(t.w, -0.25, 0.25));
  c[2] = v[2] + (chay ? t.p : t.p * 0.5);
  c[3] = v[3] + t.r;
  let q = SMD_Q1;
  /* hông */
  SMD_V1.set(K.hong.x + v[4] + t.ox, K.hong.y + v[5] + t.oy, K.hong.z + v[6] + t.oz);
  b[0].position.lerp(SMD_V1, w);
  smdDot(q, c, 0).multiply(K.q[0]);
  b[0].quaternion.slerp(q, w);
  const cha = SMD_Q2.copy(q);
  for (let i = 1; i < 4; i++) {
    smdDot(q, c, i).multiply(K.q[i]);
    b[i].quaternion.slerp(SMD_Q3.copy(cha).invert().multiply(q), w);
    cha.copy(q);
  }
  /* cổ, đầu: mắt vẫn nhìn về phía trước */
  const dw = gnKep(c[1] * 0.35, -0.5, 0.5);
  smdQuay(q, c[2] * 0.45, c[3] * 0.4, c[1] * 0.6).multiply(K.co);
  b[4].quaternion.slerp(SMD_Q3.copy(cha).invert().multiply(q), w);
  cha.copy(q);
  smdQuay(q, c[2] * 0.22, 0, dw).multiply(K.dau);
  b[5].quaternion.slerp(SMD_Q3.copy(cha).invert().multiply(q), w);
}
const SMD_V = new Float64Array(4);
/* hai tay: giải khuỷu theo chỗ của cổ tay, xoay bàn tay theo lưỡi kiếm và mặt khiên */
function smdTay(X, d) {
  const w = d.w,
    v = d.v,
    K = X.sd,
    b = X.b;
  if (w <= 0.001) return;
  /* ngực lúc này */
  const P = SMD_V1.copy(b[0].position),
    Q = SMD_Q1.copy(b[0].quaternion);
  for (let i = 1; i < 4; i++) {
    P.add(SMD_V2.copy(b[i].position).applyQuaternion(Q));
    Q.multiply(b[i].quaternion);
  }
  const N = SMD_Q2.copy(Q).multiply(SMD_Q3.copy(K.q[3]).invert());
  for (let f = 0; f < 2; f++) {
    const T = K.tay[f],
      [vai, tren, duoi, ban] = T.x,
      o = f ? 7 : 13;
    vai.quaternion.slerp(T.vai, w);
    /* gốc cánh tay */
    const Qs = SMD_Q3.copy(Q).multiply(vai.quaternion),
      A = SMD_V2.copy(vai.position).applyQuaternion(Q).add(P).add(SMD_V3.copy(tren.position).applyQuaternion(Qs)),
      /* chỗ cổ tay muốn tới */
      D = SMD_V3.set(v[o], v[o + 1], v[o + 2]).applyQuaternion(N).add(P).sub(A);
    let l = D.length() || 1e-4;
    D.divideScalar(l);
    l = gnKep(l, Math.abs(T.l1 - T.l2) + 0.06, (T.l1 + T.l2) * 0.997);
    /* khuỷu chỉ ra ngoài và xuống; tay vắt sang bên kia thì khuỷu chỉ xuống */
    const ben = f ? -1 : 1,
      vat = gnKep((-ben * v[o] + 0.15) / 0.6, 0, 1),
      C = SMD_V4.set(ben * (1 - 0.75 * vat), -0.7 - 0.3 * vat, -0.3 + 0.2 * vat).applyQuaternion(N);
    C.addScaledVector(D, -C.dot(D)).normalize();
    const ca = (T.l1 * T.l1 + l * l - T.l2 * T.l2) / (2 * T.l1 * l),
      sa = Math.sqrt(Math.max(0, 1 - ca * ca)),
      U = SMD_V5.copy(D).multiplyScalar(ca).addScaledVector(C, sa),
      F = SMD_V6.copy(D).multiplyScalar(l).addScaledVector(U, -T.l1).normalize(),
      H = C.crossVectors(U, F).normalize();
    /* hệ của xương: Y dọc xương, trục gập khuỷu trùng H */
    smdXuong(SMD_Q4, T.gap, H, U);
    tren.quaternion.slerp(SMD_Q5.copy(Qs).invert().multiply(SMD_Q4), w);
    const Qt = Qs.copy(SMD_Q4);
    smdXuong(SMD_Q4, T.gap, H, F);
    /* bàn tay: chuôi kiếm và tay nắm khiên tự xoay trong clip gốc nên lấy hướng của chúng ở đúng khung này */
    const R = SMD_Q5;
    if (f) {
      const L = D.set(v[10], v[11], v[12]).applyQuaternion(N).normalize(),
        e = SMD_X1.set(0, 1, 0).applyQuaternion(K.nam.quaternion),
        /* hướng lưỡi kiếm trong hệ của bàn tay: e = k·Y + phần ngang n */
        k = e.y,
        m = Math.sqrt(Math.max(1e-6, 1 - k * k)),
        nx = e.x / m,
        nz = e.z / m,
        /* bàn tay gần thẳng với cẳng tay nhất mà lưỡi kiếm vẫn đúng hướng */
        y = U.copy(F).addScaledVector(L, -F.dot(L));
      y.lengthSq() < 1e-4 && y.set(0, -1, 0).addScaledVector(L, L.y);
      y.normalize().multiplyScalar(m).addScaledVector(L, k);
      const h = L.addScaledVector(y, -k).normalize(),
        x = H.crossVectors(y, h);
      /* h = nx·X + nz·Z, x = nx·(Y×X) + nz·(Y×Z) = nz·X − nx·Z */
      const X1 = SMD_X1.copy(h).multiplyScalar(nx).addScaledVector(x, nz),
        Z1 = SMD_X2.copy(h).multiplyScalar(nz).addScaledVector(x, -nx);
      R.setFromRotationMatrix(SMD_M.makeBasis(X1, y, Z1));
    } else {
      const z = D.set(v[16], v[17], v[18]).applyQuaternion(N).normalize(),
        y = U.set(v[19], v[20], v[21]).applyQuaternion(N);
      y.addScaledVector(z, -y.dot(z)).normalize();
      R.setFromRotationMatrix(SMD_M.makeBasis(H.crossVectors(y, z), y, z)).multiply(SMD_QV.copy(K.khien.quaternion).invert());
    }
    /* cẳng tay xoay theo nửa độ vặn của bàn tay để da không bị thắt */
    const x1 = D.set(1, 0, 0).applyQuaternion(SMD_Q4),
      x2 = U.set(1, 0, 0).applyQuaternion(R);
    x2.addScaledVector(F, -x2.dot(F));
    if (x2.lengthSq() > 0.05) {
      const g = Math.atan2(H.crossVectors(x1, x2).dot(F), x1.dot(x2));
      SMD_Q4.premultiply(SMD_QV.setFromAxisAngle(F, gnKep(g, -2.4, 2.4) * 0.5));
    }
    duoi.quaternion.slerp(Qt.invert().multiply(SMD_Q4), w);
    ban.quaternion.slerp(SMD_Q4.invert().multiply(R), w);
  }
}
const SMD_QV = new an(),
  SMD_X1 = new nt(),
  SMD_X2 = new nt(),
  SMD_M2 = new Kt();
/* phép quay đưa trục Y của xương về u và trục gập a (vuông góc Y) về h (vuông góc u) */
function smdXuong(q, a, h, u) {
  SMD_M.makeBasis(h, u, SMD_X1.crossVectors(h, u));
  SMD_X2.set(0, 1, 0);
  SMD_M2.makeBasis(a, SMD_X2, SMD_X1.crossVectors(a, SMD_X2)).transpose();
  return q.setFromRotationMatrix(SMD_M.multiply(SMD_M2));
}

/* ---------- vệt lưỡi kiếm: dải sáng đi đúng theo đường lưỡi kiếm vừa quét ---------- */
const SMD_VET = { song: 0.2, doan: 4, toi: 1536, goc: 0.95, mui: 1.93, mau: [2.6, 1.25, 0.3], sac: 1.7 },
  /* chỉ có vệt trong lúc lưỡi kiếm thật sự chém (giây của chuỗi) */
  SMD_CAT = { C0: [0, 0.2], C1: [0, 0.2], C2: [9, 9], C3: [0, 0.2], S: [0.3, 0.5], D: [0.46, 0.62, 0.82, 1.02, 1.26, 1.48], A: [2.06, 2.3] };
/* ghi chỗ của lưỡi kiếm lúc này rồi dựng dải. Đậm nhạt theo tốc độ mũi kiếm so với thân, nên lấy đà và ghìm thế thì không có vệt */
function smdVet(v, X, d, G, dt) {
  const L = d.vet || (d.vet = []),
    C = SMD_VET;
  for (const o of L) o.t += dt;
  while (L.length && L[0].t > C.song) L.shift();
  const cat = SMD_CAT[d.k];
  if (dt > 0 && d.w > 0.4 && cat) {
    let mo = !1;
    for (let i = 0; i < cat.length; i += 2) d.dt >= cat[i] && d.dt <= cat[i + 1] && (mo = !0);
    const g = X.sd.nam;
    g.updateWorldMatrix(!0, !1);
    const a = SMD_V1.set(0, C.goc, 0).applyMatrix4(g.matrixWorld),
      b = SMD_V2.set(0, C.mui, 0).applyMatrix4(g.matrixWorld),
      n = L[L.length - 1],
      o = { t: 0, a: [a.x, a.y, a.z], b: [b.x, b.y, b.z], x: b.x - G.x, y: b.y, z: b.z - G.z, k: 0 };
    if (d.mk) {
      const e = Math.hypot(o.x - d.mk.x, o.y - d.mk.y, o.z - d.mk.z) / X.s / dt;
      o.k = mo && d.mk.v === v.frame - 1 ? gnKep((e - 9) / 16, 0, 1) : 0;
    }
    o.v = v.frame;
    d.mk = o;
    (o.k > 0 || (n && n.k > 0)) && L.push(o);
  } else d.mk = null;
  vetGhi(v, L, C.mau, C.sac, C.song);
}
/* lưới chung của mọi dải sáng trong khung hình: mỗi điểm của dải là một cặp đỉnh (gốc, mũi) */
function vetLuoi(v) {
  let V = v.smVet;
  if (V) return V;
  const n = SMD_VET.toi,
    g = new se(),
    ix = new Uint16Array((n - 1) * 6);
  g.setAttribute("position", new ae(new Float32Array(n * 6), 3).setUsage(Kn));
  g.setAttribute("color", new ae(new Float32Array(n * 6), 3).setUsage(Kn));
  for (let i = 0; i < n - 1; i++) ix.set([i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3], i * 6);
  g.setIndex(new ae(ix, 1));
  V = v.smVet = new Jt(g, new Qe({ vertexColors: !0, transparent: !0, blending: 2, depthWrite: !1, side: 2 }));
  V.frustumCulled = !1;
  V.renderOrder = 3;
  V.n = 0;
  v.scene.add(V);
  return V;
}
/* thêm một cặp điểm (a, b) với độ sáng ka, kb */
function vetCap(V, a, b, mau, ka, kb) {
  if (V.n >= SMD_VET.toi) return;
  const P = V.geometry.attributes.position.array,
    M = V.geometry.attributes.color.array,
    o = V.n++ * 6;
  for (let j = 0; j < 3; j++) {
    P[o + j] = a[j];
    P[o + 3 + j] = b[j];
    M[o + j] = mau[j] * ka;
    M[o + 3 + j] = mau[j] * kb;
  }
}
const VET_A = [0, 0, 0],
  VET_B = [0, 0, 0];
/* dải theo các mẫu L (cũ tới mới): { t tuổi, a gốc, b mũi, k độ mạnh }. Đường cong Catmull-Rom để máy chạy ít khung hình vẫn thấy cung tròn */
function vetGhi(v, L, mau, sac, song) {
  const N = L.length;
  if (N < 2) return;
  const V = vetLuoi(v),
    D = SMD_VET.doan,
    ghi = (i, u, sang) => {
      const q1 = L[i],
        q0 = L[Math.max(0, i - 1)],
        q2 = L[Math.min(N - 1, i + 1)],
        q3 = L[Math.min(N - 1, i + 2)],
        u2 = u * u,
        u3 = u2 * u,
        h0 = -0.5 * u3 + u2 - 0.5 * u,
        h1 = 1.5 * u3 - 2.5 * u2 + 1,
        h2 = -1.5 * u3 + 2 * u2 + 0.5 * u,
        h3 = 0.5 * u3 - 0.5 * u2;
      for (let j = 0; j < 3; j++) {
        VET_A[j] = h0 * q0.a[j] + h1 * q1.a[j] + h2 * q2.a[j] + h3 * q3.a[j];
        VET_B[j] = h0 * q0.b[j] + h1 * q1.b[j] + h2 * q2.b[j] + h3 * q3.b[j];
      }
      vetCap(V, VET_A, VET_B, mau, 0, sac * sang * (q1.k + (q2.k - q1.k) * u) * Math.pow(Math.max(0, 1 - (q1.t + (q2.t - q1.t) * u) / song), 1.6));
    };
  /* hai điểm trùng nhau không màu ở hai đầu để dải này không dính sang dải khác */
  ghi(0, 0, 0);
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < D; j++) ghi(i, j / D, 1);
  ghi(N - 1, 0, 1);
  ghi(N - 1, 0, 0);
}
/* ---------- lưỡi plasma đầu nòng của lính thường lúc áp sát ---------- */
/* dai: lưỡi dài bao nhiêu mét (0: không có lưỡi, chỉ có vệt của cụm nòng quay); mau: màu */
const LUOI = {
    xa_thu: { dai: 0.62, mau: [0.55, 1.7, 3.4] },
    ban_tia: { dai: 0.5, mau: [0.55, 1.7, 3.4] },
    ong_phong: { dai: 0.55, mau: [0.55, 1.7, 3.4] },
    cong_binh: { dai: 0.55, mau: [0.55, 1.7, 3.4] },
    phao_thu: { dai: 0, mau: [2.4, 1, 0.28] },
  },
  LUOI_P = [new nt(), new nt(), new nt()];
/* R: lô vẽ vừa ghi con này xong, G: trạng thái, t: phần của đòn đã qua (0..1), s: tỉ lệ */
function luoiVe(v, R, G, loai, t, s, dt) {
  const C = LUOI[loai],
    K = LMOI.L[loai],
    k = R.use.indexOf(R.b.names.indexOf("gun"));
  if (!C || !K || k < 0) return;
  const D = R.jt.data,
    q = (R.n - 1) * R.jt.w + k * 12,
    n = K.nong,
    moc = gnMem(t / 0.16) * (1 - gnMem((t - 0.82) / 0.18)),
    diem = (o, x, z) => {
      let p0 = n[0] + x,
        p1 = n[1],
        p2 = n[2] + z;
      if (K.goc0) {
        const g = K.goc0.R,
          a = g[0] * p0 + g[1] * p1 + g[2] * p2,
          b = g[3] * p0 + g[4] * p1 + g[5] * p2;
        p2 = g[6] * p0 + g[7] * p1 + g[8] * p2;
        p0 = a;
        p1 = b;
      }
      return o.set(D[q] * p0 + D[q + 1] * p1 + D[q + 2] * p2 + D[q + 3], D[q + 4] * p0 + D[q + 5] * p1 + D[q + 6] * p2 + D[q + 7], D[q + 8] * p0 + D[q + 9] * p1 + D[q + 10] * p2 + D[q + 11]);
    },
    [A, B, E] = LUOI_P,
    L = G.vet || (G.vet = []);
  diem(A, 0, C.dai ? -0.04 : -0.75);
  diem(B, 0, C.dai ? C.dai * moc : 0.05);
  const a = A.toArray(),
    b = B.toArray();
  if (C.dai && moc > 0.05) {
    /* lưỡi: hai mảnh vuông góc nhau, nhọn dần về mũi, lõi trắng */
    const V = vetLuoi(v);
    diem(E, 1, C.dai * moc);
    E.sub(B).normalize();
    for (let i = 0; i < 2; i++) {
      i && E.cross(SMD_V1.subVectors(B, A).normalize());
      const w = 0.055 * s,
        x = [a[0] - E.x * w, a[1] - E.y * w, a[2] - E.z * w],
        y = [a[0] + E.x * w, a[1] + E.y * w, a[2] + E.z * w];
      vetCap(V, x, y, C.mau, 0, 0);
      vetCap(V, x, y, C.mau, 1.6, 1.6);
      vetCap(V, b, b, C.mau, 2.2, 2.2);
      vetCap(V, b, b, C.mau, 0, 0);
    }
  }
  for (const o of L) o.t += dt;
  while (L.length && L[0].t > 0.17) L.shift();
  dt > 0 && t > 0.24 && t < 0.66 && L.push({ t: 0, a, b, k: gnMem((t - 0.24) / 0.1) });
  vetGhi(v, L, C.mau, 1.5, 0.17);
}
/* hết lượt vẽ quân trong khung hình: đẩy mọi dải sáng lên card đồ họa một lần */
function smdVetXong(v) {
  const V = v.smVet;
  if (!V) return;
  V.visible = V.n > 1;
  if (V.n) {
    V.geometry.setDrawRange(0, (V.n - 1) * 6);
    V.geometry.attributes.position.needsUpdate = !0;
    V.geometry.attributes.color.needsUpdate = !0;
  }
  V.n = 0;
}

/* ---------- ATLAS, Inferno: đứng tấn khi bắn, cả người giật theo phát bắn ----------
   hong: hông xoay nghiêng người (chân trái trước), ha: hạ hông, chum: lưng đổ tới trước (ngực vẫn ngang để nòng không chúi),
   lui: hai vai và súng lùi về sau (mét), hat: nòng hất lên, nga: hông bị đẩy lùi (mét), tat: giật tắt nhanh hay chậm (1/giây) */
const SMD_BAN = {
  atlas: { hong: -0.55, ha: 0.17, chum: 0.16, lui: 0.115, hat: 0.1, nga: 0.045, tat: 7, chan: { so: [0.56, -0.44], ro: 1.12, T: 0.2, mui: [0.05, -0.62] } },
  inferno: { hong: 0, ha: 0.16, chum: 0.12, lui: 0.06, hat: 0.05, nga: 0.05, tat: 5, chan: { so: [0.36, -0.36], ro: 1.4, T: 0.2, mui: [0.2, -0.28] } },
};
const SMD_BAN_F = { so: [0.68, -0.62], ro: 1.2, T: 0.24, mui: [0.05, -0.75] };
/* một phát giật mới: a độ mạnh, ben: phía tay bắn (Inferno: 1 trái, -1 phải) */
function smdGiat(b, a, ben, tat) {
  b.r0 = b.r;
  b.a = Math.max(a, b.r * 0.5);
  b.ben0 = b.ben;
  b.ben1 = ben;
  b.t = 0;
  b.tat = tat;
}
function smdBan(M, loai, G, now, dt) {
  const C = SMD_BAN[loai],
    p = (loai === "atlas" ? M.at : M.inf) || {},
    b = G.ban || (G.ban = { C, n: p.shots || 0, luc: -9, tan: 0, giu: 0, r: 0, r0: 0, a: 0, t: 9, tat: 7, ben: 0, ben0: 0, ben1: 0, rung: 0, cua: "", F: 0 });
  let tan = 0,
    giu = 0,
    rung = 0;
  G.the = null;
  if (loai === "atlas") {
    if ((p.shots || 0) !== b.n) {
      b.n = p.shots || 0;
      b.luc = now;
      smdGiat(b, p.act === "A" ? 1.15 : 1, 0, C.tat);
    }
    if (p.act === "F") {
      /* thay lõi xong thì xuống tấn, nén người chờ, cả thân run theo lõi đang nạp; khai hỏa thì bị đẩy lùi hẳn */
      tan = gnMem((p.t - 1.9) / 0.6);
      giu = 1;
      rung = p.t > 2.6 && p.t < 3.5 ? 0.35 + 0.65 * ((p.t - 2.6) / 0.9) : 0;
      p.t >= 3.55 && b.F < 3.55 && smdGiat(b, 3.6, 0, 3.2);
      b.F = p.t;
      p.t > 1.7 && (G.the = SMD_BAN_F);
    } else {
      b.F = 0;
      p.act === "A" && (giu = 1);
      const u = now - b.luc;
      if (!p.act && u < 1.1) (tan = 1), (giu = 1), (G.the = C.chan);
    }
  } else {
    const f = infFiring(p);
    if (f && f !== b.cua) smdGiat(b, f.length > 1 ? 1.3 : 1, f.length > 1 ? 0 : f === "L" ? 1 : -1, C.tat);
    b.cua = f;
    f && (b.luc = now);
    /* luồng lửa đẩy liên tục: giữ một phần độ giật và run đều suốt lúc phun */
    rung = f ? 0.6 : 0;
    if (p.act === "A" || p.act === "B" || (!p.act && now - b.luc < 0.8)) (tan = 1), (G.the = C.chan);
  }
  G.di && (tan *= 0.25);
  b.tan += gnKep(tan - b.tan, -2.6 * dt, 5 * dt);
  b.giu += gnKep(giu - b.giu, -2.5 * dt, 7 * dt);
  b.rung += (rung - b.rung) * Math.min(1, dt * 12);
  b.t += dt;
  /* giật: lên rất nhanh (0,035 giây) rồi về chậm */
  const u = b.t / 0.035;
  b.r = u < 1 ? b.r0 + (b.a - b.r0) * u : b.a * Math.exp(-(b.t - 0.035) * b.tat);
  b.ben = b.ben0 + (b.ben1 - b.ben0) * Math.min(1, b.t / 0.09);
  loai === "inferno" && b.cua && (b.r = Math.max(b.r, 0.45));
}
/* cộng thế tấn và độ giật vào t (gnThan) trước khi dựng hông */
function smdBanHong(b, t, w) {
  const C = b.C,
    s = b.tan * w,
    r = b.r * w;
  t.hx += C.hong * s;
  t.oy -= C.ha * s + 0.012 * r;
  t.oz -= C.nga * r - 0.05 * s;
  t.p += C.chum * s;
  /* ngực ngả ngược lại phần đổ của lưng để nòng súng vẫn ngang, kể cả khi vừa chạy vừa bắn */
  b.bu = -C.chum * s - 0.85 * (t.p - C.chum * s) * b.giu * w;
}
/* lưng, ngực, hai vai */
function smdBanNguc(X, b, P, w) {
  const C = b.C,
    r = b.r * w,
    n = b.rung * w,
    T = b.t * 60,
    /* run: hai nhịp lệch nhau, biên độ nhỏ */
    q = n * 0.013 * (Math.sin(T * 1.7) + 0.6 * Math.sin(T * 2.9 + 1));
  gnThem(P, X.b[3], b.bu - C.hat * r + q, 0.02 * r * b.ben, 0.09 * r * b.ben + q * 0.5);
  /* hai vai cùng súng lùi về sau theo hướng của ngực */
  if (X.vai) {
    SMD_V1.set(0, 0.012 * r, -C.lui * r).applyQuaternion(SMD_Q1.copy(P).invert());
    for (let i = 0; i < 2; i++) X.vai[i].position.addScaledVector(SMD_V1, C.hong ? 1 : 0.35 + (b.ben ? 0.65 * Math.max(0, i ? -b.ben : b.ben) : 0.65));
  }
}
