/**
 * Dáng máy của Pháo Binh (V58): bốn chân thủy lực, tính riêng cho từng khẩu ở mỗi khung hình thay cho đoạn chuyển động dựng sẵn (xe-moi.js).
 *  - Bàn chân ghim trên mặt đất của bản đồ. Nhịp bước chạy theo quãng đường thân đi thật (kể cả lúc hành quân nhanh, lúc xoay tại chỗ), nên chân không trượt.
 *  - Bước theo cặp chéo: nhấc thẳng, đưa tới đều tốc độ, dập xuống. Đi chậm thì cả bốn chân đứng chờ giữa hai cặp bước.
 *  - Khớp cứng như máy: háng xoay quanh trục đứng rồi gập, gối gập trong mặt phẳng đứng qua háng và cổ chân. Thân nặng, rung rồi tắt sau mỗi cú dập.
 *  - Triển khai: từng cặp chân xòe ra, thân hạ xuống và khựng lại ở chốt. Bắn: nòng giật mạnh, trở về đều đều; hạ nòng nạp đạn rồi nâng lên trước phát kế.
 * CHỈ LÀ HÌNH: không ghi gì vào quân, không dùng số ngẫu nhiên của trận.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const PBH = {
  /* chỗ đặt chân lúc đi, đơn vị mô hình [ngang, dọc] tính từ háng; thứ tự FR, FL, BR, BL như trong mô hình */
  xa: [
    [-0.31, 0.1],
    [0.31, 0.1],
    [-0.29, -0.11],
    [0.31, -0.11],
  ],
  cap: [1, 0, 0, 1], // cặp chéo: FL và BR đi trước, FR và BL đi sau
  le: 0.045, // chân sau của cặp dập trễ hơn chừng này phần vòng bước: nghe thành hai tiếng liền nhau
  nua: 0.215, // nửa quãng một bàn chân đứng yên, đơn vị mô hình
  bay: 0.4, // giây một chân ở trên không
  cao: 0.115, // nhấc cao bao nhiêu
  ha: 0.065, // thân thấp hơn tư thế gốc khi đi
  haBan: 0.062, // khi đã triển khai
  loxo: [15, 0.34], // lò xo thân: tần số (rad/giây), độ tắt
  gac: 0.17, // góc hạ nòng để nạp đạn
};
const PB_CON = new WeakMap();
const PB_M = new Kt(),
  PB_I = new Kt(),
  PB_V = new nt();
/* chỗ nối hai đốt gập gọn như bản lề: thu hẹp vùng da mềm quanh khớp */
function pbGat(g) {
  const a = g.attributes.aS.array;
  for (let i = 2; i < a.length; i += 4) a[i] < 255 && (a[i] = Math.max(0, Math.min(255, Math.round(127.5 + (a[i] - 127.5) * 2.4))));
}
/* đo chân từ tư thế gốc một lần */
var PB_K = null;
function pbDo() {
  const L = XE.L.phao,
    g = (n) => L.goc[L.ten.indexOf(n)],
    C = [];
  for (const s of ["FR", "FL", "BR", "BL"]) {
    const H = g("up" + s),
      K = g("lo" + s),
      A = g("ft" + s),
      l = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
      x = A[0] - H[0],
      z = A[2] - H[2],
      d = Math.hypot(x, z);
    C.push({ H, K, A, l1: l(K, H), l2: l(A, K), ox: x / d, oz: z / d, j: L.ten.indexOf("up" + s) });
  }
  /* khung xương của từng đốt ở tư thế gốc: hướng đốt, pháp tuyến mặt phẳng chân */
  for (const c of C) {
    c.f1 = pbKhung(c.K[0] - c.H[0], c.K[1] - c.H[1], c.K[2] - c.H[2], c.ox, c.oz, new Float64Array(9));
    c.f2 = pbKhung(c.A[0] - c.K[0], c.A[1] - c.K[1], c.A[2] - c.K[2], c.ox, c.oz, new Float64Array(9));
  }
  return (PB_K = { C, T: g("turret"), G: g("gun"), jt: L.ten.indexOf("turret"), jg: L.ten.indexOf("gun"), co: C[0].A[1] });
}
/* khung trực chuẩn theo hàng: a dọc đốt, n vuông góc mặt phẳng đứng chứa (ox, oz), c = n × a */
function pbKhung(x, y, z, ox, oz, F) {
  let l = Math.sqrt(x * x + y * y + z * z) || 1;
  x /= l;
  y /= l;
  z /= l;
  let nx = oz,
    ny = 0,
    nz = -ox,
    d = nx * x + nz * z;
  nx -= d * x;
  ny -= d * y;
  nz -= d * z;
  l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
  nx /= l;
  ny /= l;
  nz /= l;
  F[0] = x;
  F[1] = y;
  F[2] = z;
  F[3] = nx;
  F[4] = ny;
  F[5] = nz;
  F[6] = ny * z - nz * y;
  F[7] = nz * x - nx * z;
  F[8] = nx * y - ny * x;
  return F;
}
/* phép quay đưa khung f sang khung F: R = Fᵀ·f */
function pbQuay(F, f, R) {
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R[r * 3 + c] = F[r] * f[c] + F[3 + r] * f[3 + c] + F[6 + r] * f[6 + c];
  return R;
}
const PB_F = new Float64Array(9),
  PB_R = new Float64Array(9),
  PB_B = new Float64Array(9),
  PB_T = new Float64Array(9),
  PB_G = new Float64Array(9);
/* đưa tới: tăng tốc nhanh, chạy đều, hãm nhanh */
const pbDeu = (k, a = 0.16) => (k <= 0 ? 0 : k >= 1 ? 1 : k < a ? (k * k) / (2 * a * (1 - a)) : k > 1 - a ? 1 - ((1 - k) * (1 - k)) / (2 * a * (1 - a)) : (k - a / 2) / (1 - a));
/* độ cao bàn chân trên không: bật lên nhanh, giữ, dập xuống nhanh dần */
const pbCao = (u) => (u < 0.24 ? 1 - (1 - u / 0.24) ** 2 : u < 0.72 ? 1 : 1 - ((u - 0.72) / 0.28) ** 2);
/* tiến tới đích với tốc độ đều như trục thủy lực */
const pbToi = (a, b, d) => (a < b ? Math.min(b, a + d) : Math.max(b, a - d));
function pbCon(M, terr) {
  let G = PB_CON.get(M);
  if (!G) PB_CON.set(M, (G = { p: Array.from({ length: 4 }, () => ({ x: 0, y: 0, z: 0, ax: 0, ay: 0, az: 0, u: -1, w: 0 })), moi: 1 }));
  return G;
}
/* mặt đất dưới bàn chân; mép vách thì coi như ngang với thân */
function pbDat(terr, x, z, h) {
  const y = terr.at(x, z);
  return Math.abs(y - h) > 7 ? h : y;
}
/* điểm đứng của chân k lúc nghỉ (kieu 0: thế đi, 1: thế triển khai), trên bản đồ */
function pbNha(M, yw, s, k, kieu, dich, o) {
  const c = PB_K.C[k],
    x = kieu ? c.A[0] : c.H[0] + PBH.xa[k][0],
    z = kieu ? c.A[2] : c.H[2] + PBH.xa[k][1] + dich,
    S = Math.sin(yw),
    C = Math.cos(yw);
  o[0] = M.x + (x * C + z * S) * s;
  o[1] = M.z + (z * C - x * S) * s;
  return o;
}
const PB_O = [0, 0];
/* một bước thời gian của dáng máy. dt: giây trận */
function pbBuoc(v, G, M, yw, s, terr, dt) {
  const K = PB_K,
    dx = M.x - G.x,
    dz = M.z - G.z,
    ds = Math.hypot(dx, dz),
    dw = Math.atan2(Math.sin(yw - G.yw), Math.cos(yw - G.yw)),
    v0 = G.v;
  G.x = M.x;
  G.z = M.z;
  G.yw = yw;
  const vm = dt > 0 ? (ds + Math.abs(dw) * 0.55 * s) / dt : 0;
  G.v += (vm - G.v) * Math.min(1, dt * 9);
  if (dt > 0) G.wv += (dw / dt - G.wv) * Math.min(1, dt * 8);
  if (ds > 1e-4) (G.hx += (dx / ds - G.hx) * Math.min(1, dt * 8)), (G.hz += (dz / ds - G.hz) * Math.min(1, dt * 8));
  const di = G.v > 0.8 || (M.state === "move" && M.setup <= 0),
    nua = PBH.nua * s,
    Lc = nua * 2 + PBH.bay * G.v,
    nhac = Math.max(0.12, Math.min(0.46, (PBH.bay * G.v) / Lc)),
    h = terr.at(M.x, M.z);
  /* thế đứng: gập máy để đi hay xòe ra để bắn */
  const kieu = M.state === "move" || M.state === "board" ? 0 : 1;
  if (di) {
    const q = ds + Math.abs(dw) * 0.55 * s;
    let bay = 0,
      voi = 0;
    for (let k = 0; k < 4; k++) (G.p[k].u >= 0 || G.p[k].hen > 0) && bay++, (voi = Math.max(voi, G.xa[k]));
    /* cặp vừa rồi đã dập xuống hết: đứng chờ cả bốn chân một quãng, rồi tới lượt cặp kia; có chân bị kéo căng thì nhấc sớm */
    if (!bay) {
      G.quang += q;
      let cang = 0;
      for (let k = 0; k < 4; k++) PBH.cap[k] === G.luot && (cang = Math.max(cang, G.xa[k]));
      if (G.quang >= Lc * (0.5 - nhac - PBH.le) || cang > 1.004) {
        for (let k = 0; k < 4; k++) PBH.cap[k] === G.luot && (G.p[k].hen = k > 1 ? PBH.le * Lc + 1e-6 : 1e-6);
        G.luot ^= 1;
        G.quang = 0;
      }
    }
    for (let k = 0; k < 4; k++) {
      const p = G.p[k];
      if (p.hen > 0) (p.hen -= Math.max(q, 1e-5)) <= 0 && pbNhac(p);
      if (p.u < 0) continue;
      /* chân đang trụ mà căng quá thì chân trên không phải vội hơn */
      p.u += Math.max(q / (nhac * Lc), dt / (PBH.bay * 1.15)) * (1 + Math.min(1.5, Math.max(0, voi - 1) * 25));
      const con = Math.max(0, 1 - p.u) * nhac * Lc,
        l = Math.hypot(G.hx, G.hz) || 1;
      /* đang xoay thì đặt chân đón trước góc xoay */
      pbNha(M, yw + Math.max(-0.4, Math.min(0.4, (G.wv * (con + nua)) / Math.max(vm, 4))), s, k, 0, 0, PB_O);
      const r = ds > 1e-4 ? con + nua * 0.96 : 0;
      p.tx = PB_O[0] + (G.hx / l) * r;
      p.tz = PB_O[1] + (G.hz / l) * r;
    }
    G.cho = 0;
  } else {
    /* đứng lại: đặt nốt chân đang nhấc, rồi từng cặp về chỗ */
    let ban = 0;
    for (const p of G.p) p.u >= 0 && ban++;
    G.cho = ban ? 0.07 : G.cho - dt;
    if (!ban && G.cho <= 0) {
      let bc = -1,
        bd = 0.9;
      for (let k = 0; k < 4; k++) {
        const d = pbLech(G, M, yw, s, k, kieu);
        d > bd && ((bd = d), (bc = PBH.cap[k]));
      }
      if (bc >= 0) for (let k = 0; k < 4; k++) PBH.cap[k] === bc && pbLech(G, M, yw, s, k, kieu) > 0.35 && pbNhac(G.p[k]);
    }
    for (let k = 0; k < 4; k++) {
      const p = G.p[k];
      if (p.u < 0) continue;
      p.u += dt / 0.34;
      pbNha(M, yw, s, k, kieu, kieu ? 0 : PBH.cap[k] ? 0.15 : 0, PB_O);
      p.tx = PB_O[0];
      p.tz = PB_O[1];
    }
    /* bắt đầu đi thì cặp FL, BR nhấc ngay */
    G.quang = 1e9;
    G.luot = 0;
    for (const p of G.p) p.hen = 0;
  }
  /* chân trên không, và cú dập */
  for (let k = 0; k < 4; k++) {
    const p = G.p[k];
    if (p.u < 0) continue;
    if (p.u >= 1) {
      p.u = -1;
      p.x = p.tx;
      p.z = p.tz;
      p.y = pbDat(terr, p.x, p.z, h);
      const m = di ? 1 : 0.8,
        c = K.C[k];
      G.yv -= 0.34 * m;
      G.zv -= 0.14 * m * (di ? 1 : 0);
      G.pv += 0.32 * m * Math.sign(c.H[2]);
      G.rv -= 0.42 * m * Math.sign(c.H[0]);
      G.qv += 0.5 * m;
      G.cham.push(p.x, p.y, p.z, m);
      continue;
    }
    const e = pbDeu((p.u - 0.1) / 0.8);
    p.x = p.ax + (p.tx - p.ax) * e;
    p.z = p.az + (p.tz - p.az) * e;
    const y1 = pbDat(terr, p.tx, p.tz, h);
    p.y = p.ay + (y1 - p.ay) * e + pbCao(p.u) * PBH.cao * s * (di ? 1 : 0.75);
  }
  /* thân nghiêng theo mặt đất dưới bốn chân, và hạ xuống khi có chân phải với xa */
  const Y = [0, 1, 2, 3].map((k) => (G.p[k].u < 0 ? G.p[k].y : pbDat(terr, G.p[k].tx, G.p[k].tz, h))),
    kep = (a, b) => Math.max(-b, Math.min(b, a)),
    le = Math.min(1, dt * 11);
  G.dy += (kep((Y[0] + Y[1] + Y[2] + Y[3]) / 4 - h, 2.6) / s - G.dy) * le;
  G.dp += (kep(-0.92 * ((Y[0] + Y[1] - Y[2] - Y[3]) / 2 / s / 1.05), 0.42) - G.dp) * le;
  G.dr += (kep(0.9 * ((Y[1] + Y[3] - Y[0] - Y[2]) / 2 / s / 0.95), 0.36) - G.dr) * le;
  let sut = 0;
  const S = Math.sin(yw),
    C = Math.cos(yw);
  for (let k = 0; k < 4; k++) {
    const p = G.p[k],
      c = K.C[k],
      H = c.H,
      l = (c.l1 + c.l2) * 0.985,
      r = Math.hypot(p.x - M.x - (H[0] * C + H[2] * S) * s, p.z - M.z - (H[2] * C - H[0] * S) * s) / s,
      cao = H[1] + G.hb + G.dy - H[2] * G.dp + H[0] * G.dr - K.co - (p.y - h) / s;
    G.xa[k] = p.u < 0 ? Math.hypot(r, cao - G.sut) / l : 0;
    p.u < 0 && (sut = Math.max(sut, cao - Math.sqrt(Math.max(0.03, l * l - r * r))));
  }
  G.sut = pbToi(G.sut, Math.min(0.16, sut), dt * (sut > G.sut ? 1.4 : 0.35));
  /* độ cao thân: trục thủy lực chạy đều, tới chốt thì khựng */
  const dat = kieu && G.p.every((p) => p.u < 0) && M.setup > 0.45,
    hb = kieu ? (dat ? -PBH.haBan : -0.018) : -PBH.ha;
  if (G.hb !== hb) {
    G.hb = pbToi(G.hb, hb, dt * 0.13);
    if (G.hb === hb) (G.yv += 0.3 * Math.sign(-1)), (G.hiss = dat ? 1 : 0);
  }
  /* phát bắn mới */
  if (M.fire > G.fire + 0.2) (G.zv -= 0.95), (G.pv -= 1.15), (G.yv -= 0.62), (G.hat = 1), (G.ve = 1);
  G.fire = M.fire;
  const f = M.fire > 0 ? 1 - M.fire / 0.9 : 1;
  G.giat = f < 0.05 ? f / 0.05 : f < 0.13 ? 1 : f < 0.95 ? 1 - (f - 0.13) / 0.82 : 0;
  if (G.ve && G.giat === 0) (G.ve = 0), (G.zv += 0.1), (G.qv -= 0.35);
  /* hạ nòng nạp đạn sau khi nòng về chỗ, nâng lên khóa lại trước phát kế */
  const nap = kieu && M.setup >= 1 && G.hat && f >= 1 && M.cd > 1.5 ? PBH.gac : 0;
  if (G.gac !== nap) {
    G.gac = pbToi(G.gac, nap, dt * 0.3);
    G.gac === nap && (G.qv += nap ? 0.5 : -0.5);
  }
  if (kieu === 0) G.hat = 0;
  /* lò xo của thân và nòng; đổi tốc độ thì thân chúi, ngửa */
  const gt = dt > 0 ? Math.max(-60, Math.min(60, (G.v - v0) / dt)) : 0,
    ngua = Math.max(-0.05, Math.min(0.05, -gt * 0.0016)),
    [w, z] = PBH.loxo;
  for (let i = 0, n = Math.max(1, Math.ceil(dt * 90)), d = dt / n; i < n; i++) {
    G.yv += (-w * w * G.y - 2 * z * w * G.yv) * d;
    G.y += G.yv * d;
    G.zv += (-w * w * 0.7 * G.zz - 2 * z * w * G.zv) * d;
    G.zz += G.zv * d;
    G.pv += (-w * w * (G.pp - ngua) - 2 * z * w * G.pv) * d;
    G.pp += G.pv * d;
    G.rv += (-w * w * G.r - 2 * z * w * G.rv) * d;
    G.r += G.rv * d;
    G.qv += (-24 * 24 * G.q - 2 * 0.2 * 24 * G.qv) * d;
    G.q += G.qv * d;
  }
}
function pbNhac(p) {
  p.u = p.hen = 0;
  p.ax = p.tx = p.x;
  p.ay = p.y;
  p.az = p.tz = p.z;
}
function pbLech(G, M, yw, s, k, kieu) {
  pbNha(M, yw, s, k, kieu, kieu ? 0 : PBH.cap[k] ? 0.15 : 0, PB_O);
  return Math.hypot(G.p[k].x - PB_O[0], G.p[k].z - PB_O[1]);
}
/* đặt cả bốn chân vào chỗ ngay: mới sinh, vừa quay lại màn hình, vừa bị hất đi */
function pbDatLai(G, M, yw, s, terr) {
  const kieu = M.state === "move" || M.state === "board" ? 0 : 1,
    h = terr.at(M.x, M.z);
  Object.assign(G, { x: M.x, z: M.z, yw, v: 0, hx: Math.sin(yw), hz: Math.cos(yw), quang: 1e9, luot: 0, cho: 0, hb: kieu ? -PBH.haBan : -PBH.ha, y: 0, yv: 0, zz: 0, zv: 0, pp: 0, pv: 0, r: 0, rv: 0, q: 0, qv: 0, gac: 0, hat: 0, giat: 0, fire: M.fire || 0, ve: 0, wv: 0, dy: 0, dp: 0, dr: 0, sut: 0, xa: [0, 0, 0, 0], hiss: 0, cham: [], moi: 0 });
  for (let k = 0; k < 4; k++) {
    const p = G.p[k];
    pbNha(M, yw, s, k, kieu, kieu ? 0 : PBH.cap[k] ? 0.15 : 0, PB_O);
    p.x = p.tx = PB_O[0];
    p.z = p.tz = PB_O[1];
    p.y = pbDat(terr, p.x, p.z, h);
    p.u = -1;
    p.hen = 0;
  }
}
/* W·[R|p] ghi vào hàng o của ảnh khớp */
function pbGhi(D, o, W, R, px, py, pz) {
  const e = W.elements;
  for (let r = 0; r < 3; r++) {
    const a = e[r],
      b = e[r + 4],
      c = e[r + 8];
    D[o + r * 4] = a * R[0] + b * R[3] + c * R[6];
    D[o + r * 4 + 1] = a * R[1] + b * R[4] + c * R[7];
    D[o + r * 4 + 2] = a * R[2] + b * R[5] + c * R[8];
    D[o + r * 4 + 3] = a * px + b * py + c * pz + e[r + 12];
  }
}
function pbGoc(p, r, w, R) {
  /* quay w quanh trục đứng, rồi chúi p, rồi nghiêng r (như lmGoc) */
  const a = Math.cos(w),
    b = Math.sin(w),
    c = Math.cos(p),
    d = Math.sin(p),
    e = Math.cos(r),
    f = Math.sin(r);
  R[0] = a * e + b * d * f;
  R[1] = -a * f + b * d * e;
  R[2] = b * c;
  R[3] = c * f;
  R[4] = c * e;
  R[5] = -d;
  R[6] = -b * e + a * d * f;
  R[7] = b * f + a * d * e;
  R[8] = a * c;
  return R;
}
function pbNhan(A, B, R) {
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
  return R;
}
const PB_Y = [1, 0, 0, 0, 1, 0, 0, 0, 1];
/* gọi ngay sau R.push trong vòng vẽ quân: thay tư thế dựng sẵn của hàng vừa ghi. W: ma trận đặt khẩu pháo lên bản đồ, nang: độ cao đang bị hất lên */
Gf.prototype.pbDraw = function (R, M, W, yw, s, terr, nang) {
  if (!R.n) return;
  const K = PB_K || pbDo(),
    G = pbCon(M, terr),
    t = this.game.time;
  let dt = t - (G.luc ?? -9);
  G.luc = t;
  if (G.moi || dt > 0.5 || dt < 0 || Math.abs(s - G.s) > 0.01 * s || Math.hypot(M.x - G.x, M.z - G.z) > 14) pbDatLai(G, M, yw, s, terr), (dt = 0);
  G.s = s;
  dt > 0 && pbBuoc(this, G, M, yw, s, terr, dt);
  if (nang > 0.6) G.moi = 1;
  /* thân quay quanh tâm khối, không quanh mặt đất */
  const D = R.jt.data,
    g = (R.n - 1) * R.jt.w,
    B = pbGoc(G.pp + G.dp, G.r + G.dr, 0, PB_B),
    cy = 0.5,
    bx = -B[1] * cy,
    by = cy - B[4] * cy + G.hb + G.y + G.dy - G.sut,
    bz = -B[7] * cy + G.zz;
  pbGhi(D, g, W, B, bx, by, bz);
  /* tháp, nòng */
  const T = K.T,
    U = K.G,
    tw = Math.atan2(Math.sin(M.aim - yw), Math.cos(M.aim - yw)),
    tx = B[0] * T[0] + B[1] * T[1] + B[2] * T[2] + bx,
    ty = B[3] * T[0] + B[4] * T[1] + B[5] * T[2] + by,
    tz = B[6] * T[0] + B[7] * T[1] + B[8] * T[2] + bz,
    RT = pbNhan(B, pbGoc(0, 0, tw, PB_R), PB_T);
  pbGhi(D, g + K.jt * 12, W, RT, tx, ty, tz);
  const ux = U[0] - T[0],
    uy = U[1] - T[1] - 0.052 * G.giat,
    uz = U[2] - T[2] - 0.165 * G.giat,
    RG = pbNhan(RT, pbGoc(G.gac + G.q * 0.5, 0, 0, PB_R), PB_G);
  pbGhi(D, g + K.jg * 12, W, RG, RT[0] * ux + RT[1] * uy + RT[2] * uz + tx, RT[3] * ux + RT[4] * uy + RT[5] * uz + ty, RT[6] * ux + RT[7] * uy + RT[8] * uz + tz);
  /* chân */
  PB_I.copy(W).invert();
  for (let k = 0; k < 4; k++) {
    const c = K.C[k],
      p = G.p[k],
      H = c.H,
      o = g + c.j * 12,
      hx = B[0] * H[0] + B[1] * H[1] + B[2] * H[2] + bx,
      hy = B[3] * H[0] + B[4] * H[1] + B[5] * H[2] + by,
      hz = B[6] * H[0] + B[7] * H[1] + B[8] * H[2] + bz;
    let ax, ay, az;
    if (nang > 0.6) (ax = c.A[0]), (ay = c.A[1] - 0.03), (az = c.A[2]);
    else PB_V.set(p.x, p.y, p.z).applyMatrix4(PB_I), (ax = PB_V.x), (ay = PB_V.y + K.co), (az = PB_V.z);
    let ex = ax - hx,
      ey = ay - hy,
      ez = az - hz,
      l = Math.sqrt(ex * ex + ey * ey + ez * ez);
    const lm = (c.l1 + c.l2) * 0.998;
    if (l > lm) {
      /* quá tầm với: bàn chân theo chân, không giãn chân */
      const q = lm / l;
      ex *= q;
      ey *= q;
      ez *= q;
      ax = hx + ex;
      ay = hy + ey;
      az = hz + ez;
      l = lm;
    }
    let ox = ex,
      oz = ez,
      d = Math.sqrt(ox * ox + oz * oz);
    d < 0.05 ? ((ox = c.ox), (oz = c.oz)) : ((ox /= d), (oz /= d));
    const ix = ex / l,
      iy = ey / l,
      iz = ez / l,
      /* gối gập lên và ra ngoài trong mặt phẳng đứng */
      m = iy + (ox * ix + oz * iz) * 0.6;
    let kx = ox * 0.6 - m * ix,
      ky = 1 - m * iy,
      kz = oz * 0.6 - m * iz;
    d = Math.sqrt(kx * kx + ky * ky + kz * kz) || 1;
    const ca = Math.max(-1, Math.min(1, (c.l1 * c.l1 + l * l - c.l2 * c.l2) / (2 * c.l1 * l))),
      a1 = c.l1 * ca,
      a2 = (c.l1 * Math.sqrt(1 - ca * ca)) / d,
      gx = ix * a1 + kx * a2,
      gy = iy * a1 + ky * a2,
      gz = iz * a1 + kz * a2;
    pbGhi(D, o, W, pbQuay(pbKhung(gx, gy, gz, ox, oz, PB_F), c.f1, PB_R), hx, hy, hz);
    pbGhi(D, o + 12, W, pbQuay(pbKhung(ex - gx, ey - gy, ez - gz, ox, oz, PB_F), c.f2, PB_R), hx + gx, hy + gy, hz + gz);
    /* bàn đế xoay theo cẳng chân quanh trục đứng, luôn áp mặt đất */
    const co = ox * c.ox + oz * c.oz,
      si = ox * c.oz - oz * c.ox;
    PB_Y[0] = PB_Y[8] = co;
    PB_Y[2] = si;
    PB_Y[6] = -si;
    pbGhi(D, o + 24, W, PB_Y, ax, ay, az);
  }
  /* bụi: mỗi cú dập, và lúc thân hạ xuống chốt */
  for (let i = 0; i < G.cham.length; i += 4) {
    if (this.zoom < 3.2) continue;
    const a0 = ft() * Ns;
    for (let q = 0; q < 3; q++) {
      const a = a0 + (q / 3) * Ns;
      this.puff(G.cham[i] + Math.cos(a) * 1.3, G.cham[i + 1] + 0.5, G.cham[i + 2] + Math.sin(a) * 1.3, 1, 3.4 + ft() * 1.4, 0.55, 0.3, 0.55, Math.cos(a) * 3.2, 0.8, Math.sin(a) * 3.2);
    }
  }
  G.cham.length = 0;
  if (G.hiss) {
    G.hiss = 0;
    this.zoom > 3.2 && this.dustRing(M.x, M.z, 5, 6, 0.3);
  }
};
/* cho bài kiểm tra đọc trạng thái chân của một khẩu */
Gf.prototype.pbXem = (M) => PB_CON.get(M);
