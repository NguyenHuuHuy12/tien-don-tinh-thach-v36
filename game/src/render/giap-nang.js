/**
 * Dáng đi giáp nặng (V47): lính, Pháo Thủ Nặng và Tổ Hợp SM bước, chạy, dừng, xoay như người mặc giáp nặng có khung trợ lực.
 *  - Bàn chân trụ đứng yên trên mặt đất (tọa độ bản đồ), chân kia bước tới chỗ đặt kế tiếp. Nhịp chân tính theo quãng đường thật nên không trượt ở mọi tốc độ.
 *  - Thân có khối lượng: đổ người khi lấy đà, ngả lại khi hãm, lún gối lúc bàn chân chạm đất, vai và súng đi trễ hơn hông, dừng thì ghìm thế rồi mới đứng yên.
 *  - Chân giải bằng IK hai đốt (hông, gối, cổ chân). Cổ chân của lính là khớp thêm lúc nạp (gnBake), tách theo độ cao của đỉnh nên lưới không rách, bảng LOD không đổi.
 * CHỈ LÀ HÌNH: trạng thái cất trong WeakMap, không ghi gì vào con quân. Tốc độ, tầm bắn, va chạm, kết quả trận y như cũ.
 * Đơn vị trong tệp này: mét của mô hình (nhân tỉ lệ s ra ô bản đồ), giây, rad. Hệ của mô hình: +Z trước mặt, +X bên trái, +Y lên.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* cut: độ cao tách bàn chân khỏi ống chân; nang: khối lượng (0 nhẹ, 1 rất nặng); st: độ dài chân trụ quét được khi đi, chạy (theo độ dài chân);
   cr: hạ hông khi đứng, ghìm, đi, chạy; ld: đổ người khi đi, chạy; vai: vai lắc (xoay, nghiêng); bui: cỡ bụi khi dậm chân; nhon: bàn chân nhón nhiều hay ít (bàn chân dài thì ít);
   chay: nhanh tới đâu thì chuyển từ bước sang chạy; rong, so: thế đứng rộng ra bao nhiêu, chân nào trước */
const GN_CHUNG = { cut: 0.17, nang: 0.35, st: [0.98, 1.06], cr: [0.05, 0.13, 0.1, 0.145], ld: [0.16, 0.46], vai: [0.12, 0.075], bui: 0.55, nhon: 1, chay: 0.46, rong: [1.12, 0.82, 0.6], so: [0.15, -0.13] };
const GN = {
  xa_thu: {},
  ban_tia: { nang: 0.3, ld: [0.15, 0.42] },
  ong_phong: { nang: 0.45, vai: [0.1, 0.085], ld: [0.16, 0.44], rong: [1.05, 0.8, 0.62] },
  cong_binh: { nang: 0.4 },
  phao_thu: { cut: 0.3, nang: 0.9, st: [0.8, 0.95], cr: [0.03, 0.07, 0.07, 0.11], ld: [0.11, 0.26], vai: [0.09, 0.1], bui: 1.5, nhon: 0.58, chay: 0.55, rong: [1.05, 0.92, 0.8], so: [0.2, -0.16] },
};
for (const k in GN) GN[k] = { ...GN_CHUNG, ...GN[k] };
/* thế đứng tấn (V55, theo video mẫu): lúc bắn thì dang rộng hai chân trước sau, thân nghiêng, hông hạ thấp; lúc chém thì bước một chân tới.
   the: so = chân trái, chân phải trước hay sau (mét), ro = rộng thêm bao nhiêu lần, ha = hạ hông thêm (phần của chân), T = giây một bước, mui = hướng mũi từng bàn chân, hong = hông xoay;
   giat: mỗi phát bắn đẩy [thân ngả ra sau, súng hất lên, hông lùi] (rad/giây, rad/giây, m/giây) */
const GN_TAN = (so, ro, ha, T, mui, hong) => ({ so, ro, ha, T, mui, hong }),
  GN_BAN = {
    xa_thu: { the: GN_TAN([0.4, -0.42], 1.15, 0.075, 0.17, [0.06, -0.8], -0.42), giat: [-0.55, -1, -0.35] },
    ban_tia: { the: GN_TAN([0.46, -0.48], 1.15, 0.1, 0.18, [0.04, -0.85], -0.46), giat: [-1.5, -2, -1.1] },
    ong_phong: { the: GN_TAN([0.4, -0.46], 1.3, 0.1, 0.19, [0.1, -0.7], -0.35), giat: [-1.7, -1.6, -1.3] },
    cong_binh: { the: GN_TAN([0.3, -0.26], 1.15, 0.05, 0.19, [0.12, -0.3], 0), giat: [0, 0, 0] },
    phao_thu: { the: GN_TAN([0.34, -0.36], 1.3, 0.05, 0.24, [0.15, -0.55], -0.25), giat: [-1.1, -0.8, -0.8] },
  },
  /* hai nhát chém: nhát chéo bước chân phải tới, nhát đâm bước chân trái tới */
  GN_CHEM = [GN_TAN([-0.12, 0.42], 1.25, 0.1, 0.13, [0.35, -0.05], 0.15), GN_TAN([0.52, -0.42], 1.15, 0.12, 0.13, [0.05, -0.7], -0.2)],
  GN_NGAM = new Set(["aim", "fire", "ready", "attack"]);
const gnMem = (x) => ((x = x < 0 ? 0 : x > 1 ? 1 : x), x * x * (3 - 2 * x)),
  gnKep = (x, a, b) => (x < a ? a : x > b ? b : x),
  gnGoc = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));

/* ---------- chuẩn bị mô hình (lính dựng bằng khớp) ---------- */
/* thêm hai khớp cổ chân ftL, ftR và đo chân từ lưới. Gọi ngay sau khi nướng mô hình, trước khi dựng lô vẽ */
function gnBake(b, C) {
  const N = b.names,
    J = b.joints,
    i = (n) => N.indexOf(n),
    sh = [i("shL"), i("shR")],
    th = [i("thL"), i("thR")];
  if (sh[0] < 0 || sh[1] < 0 || !b.geos[sh[0]] || !b.geos[sh[1]]) return;
  const at = (j) => b.rest.slice(j * 3, j * 3 + 3),
    chan = [];
  for (let f = 0; f < 2; f++) {
    const H = at(th[f]),
      K = at(sh[f]),
      P = b.geos[sh[f]].attributes.position.array;
    let x0 = 9,
      x1 = -9,
      z0 = 9,
      z1 = -9;
    for (let k = 0; k < P.length; k += 3)
      if (P[k + 1] + K[1] < C.cut * 0.6) {
        x0 = Math.min(x0, P[k] + K[0]);
        x1 = Math.max(x1, P[k] + K[0]);
        z0 = Math.min(z0, P[k + 2] + K[2]);
        z1 = Math.max(z1, P[k + 2] + K[2]);
      }
    chan.push(gnChan(H, K, [(x0 + x1) / 2, C.cut * 0.92, z0 + (z1 - z0) * 0.36], z0, z1));
  }
  b.gn = { C, chan, hong: [0, (chan[0].H[1] + chan[1].H[1]) / 2, (chan[0].H[2] + chan[1].H[2]) / 2], leg: chan[0].l1 + chan[0].l2, cao: chan[0].H[1] - chan[0].A[1], dau: i("head") < 0 ? [0, 1.7, 0] : at(i("head")), van: 1.75, nhun: 1 };
  const tay = i("arms") >= 0 ? at(i("arms")) : i("padL") >= 0 ? [0, at(i("padL"))[1], at(i("padL"))[2]] : i("armL") >= 0 ? [0, at(i("armL"))[1], at(i("armL"))[2]] : b.gn.dau;
  b.gn.tay = tay;
  /* vai trò của từng khớp: 0 thân, 1 đầu, 2 tay và súng, 3–8 đùi, ống chân, bàn chân (trái rồi phải) */
  const cha = b.cha,
    duoi = (j, t) => {
      for (; j > 0; j = cha[j]) if (t.includes(N[j])) return !0;
      return !1;
    };
  b.gn.vai = N.map((n, j) => ({ thL: 3, shL: 4, thR: 6, shR: 7 })[n] ?? (n === "head" ? 1 : duoi(j, ["arms", "rarm", "gun", "upperL", "upperR", "lowerL", "lowerR", "armL", "armR"]) ? 2 : 0));
  b.gn.vai.push(5, 8);
  /* bảng hoạt ảnh thêm hai cột cổ chân, mặc định đi theo ống chân */
  for (const k in b.clips) {
    const c = b.clips[k],
      d = new Float32Array(c.n * (J + 2) * 16);
    for (let q = 0; q < c.n; q++) {
      d.set(c.data.subarray(q * J * 16, (q + 1) * J * 16), q * (J + 2) * 16);
      for (let f = 0; f < 2; f++) d.set(c.data.subarray((q * J + sh[f]) * 16, (q * J + sh[f] + 1) * 16), (q * (J + 2) + J + f) * 16);
    }
    c.data = d;
  }
  b.joints = J + 2;
  N.push("ftL", "ftR");
  b.aim.push(!1, !1);
  b.got.push(0, 0);
  b.geos.push(null, null);
  b.glass.push(null, null);
  /* đỉnh của ống chân nằm dưới cao độ này thuộc về bàn chân */
  b.tach = new Map([
    [sh[0], [J, C.cut - at(sh[0])[1]]],
    [sh[1], [J + 1, C.cut - at(sh[1])[1]]],
  ]);
}
/* số đo một chân: H hông, K gối, A cổ chân ở tư thế gốc; gót, mũi theo trục Z. r1, r2: hệ trục gốc của đùi và ống chân */
function gnChan(H, K, A, z0, z1) {
  const v = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    dai = (a) => Math.hypot(a[0], a[1], a[2]),
    he = (d) => {
      /* cột: bên (gần trục X nhất), dọc xương, tích có hướng */
      const l = dai(d),
        y = d.map((q) => q / l),
        s = [1 - y[0] * y[0], -y[0] * y[1], -y[0] * y[2]],
        m = dai(s),
        x = s.map((q) => q / m);
      return [...x, ...y, x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    },
    a = v(H, K),
    b = v(K, A);
  return { H, K, A, KA: b, l1: dai(a), l2: dai(b), r1: he(a), r2: he(b), rg: he(a.map((q, i) => q / dai(a) + b[i] / dai(b))), got: z0 - A[2], mui: (z1 - A[2]) * 0.62, ya: A[1], x: A[0] };
}

/* ---------- trạng thái ---------- */
const GN_CON = new WeakMap();
function gnMoi(M) {
  const F = () => ({ dat: !0, x: 0, z: 0, y: 0, w: 0, ax: 0, az: 0, aw: 0, bx: 0, bz: 0, bw: 0, s: 0, T: 0, th: 0, t0: 0, cao: 0, nho: 1 });
  /* k, kp, lk, lp, mix: động tác thân trên đang phát, động tác trước đó và độ trộn; cham: các bàn chân vừa chạm đất (x, y, z, độ mạnh) */
  return gnLai({ the: null, ph: (M.id * 0.37) % 1, tho: (M.id * 1.7) % 10, k: "", kp: 0, lk: "", lp: 0, mix: 1, khung: -1, luc: -9, bay: 0, ch: [F(), F()], cham: [] }, M);
}
/* đặt lại: con quân vừa hiện ra, vừa bị dời đi xa, hoặc vừa xong một đòn có dáng riêng */
function gnLai(G, M) {
  G.x = G.tx = M.x;
  G.z = G.tz = M.z;
  G.hy = G.fy = G.tl = M.yaw;
  G.vx = G.vz = G.wx = G.wz = G.sp = G.hv = G.fv = G.y = G.yv = G.p = G.pv = G.r = G.rv = G.tw = G.tv = G.sway = G.ghim = G.chay = G.im = G.xh = G.bl = G.bv = 0;
  G.be = 0.64;
  G.di = G.lui = G.xoay = G.quay = !1;
  G.khoi = !0;
  G.cham.length = 0;
  return G;
}
/* chỗ đứng của chân f (0 trái, 1 phải) quanh điểm (x, z): lệch ngang a, lệch dọc d (mét) */
function gnNha(G, B, f, x, z, yaw, a, d, s, o) {
  const c = Math.cos(yaw),
    n = Math.sin(yaw),
    X = B.chan[f].x * a * s,
    Z = d * s;
  o[0] = x + X * c + Z * n;
  o[1] = z - X * n + Z * c;
  return o;
}
const GN_O = [0, 0],
  GN_NG = (f) => (f ? -0.1 : 0.12); // mũi chân hơi mở ra ngoài
function gnDung(G, B, s, T) {
  for (let f = 0; f < 2; f++) {
    const F = G.ch[f],
      o = gnNha(G, B, f, G.x, G.z, G.hy, B.C.rong[0], B.C.so[f], s, GN_O);
    F.dat = !0;
    F.x = o[0];
    F.z = o[1];
    F.y = T.at(o[0], o[1]);
    F.w = G.hy + GN_NG(f);
    F.th = F.cao = 0;
  }
}
const gnXa = (F, o, w, s) => Math.hypot(F.x - o[0], F.z - o[1]) / s + Math.abs(gnGoc(F.w - w)) * 0.22;
function gnNhac(F) {
  F.dat = !1;
  F.ax = F.x;
  F.az = F.z;
  F.aw = F.w;
  F.t0 = F.th;
  F.s = 0;
}
/* bàn chân chạm đất: thân lún xuống, đổ nhẹ về trước, tay súng trĩu theo */
function gnCham(G, B, F, f, T, manh) {
  F.dat = !0;
  F.x = F.bx;
  F.z = F.bz;
  F.w = F.bw;
  F.y = T.at(F.x, F.z);
  F.cao = 0;
  F.s = 0;
  const n = B.C.nang,
    k = B.leg / 0.89;
  G.yv -= (0.36 + 0.4 * n) * k * manh;
  G.pv += (0.4 - 0.12 * n) * manh;
  G.tv = G.tv + (0.9 - 0.4 * n) * manh;
  G.rv += (f ? 0.22 : -0.22) * manh;
  G.cham.length < 4 && G.cham.push(F.x, F.y, F.z, manh);
}
/* một nhịp nhỏ h giây: (tx, tz) chỗ của con quân theo mô phỏng lúc này */
function gnNhip(G, B, M, T, s, tx, tz, h, ngam) {
  const C = B.C,
    n = C.nang;
  /* thân đi theo con quân với độ trễ nhỏ: khởi hành và dừng lại có quán tính */
  let k = 1 - Math.exp(-h / (0.06 + 0.03 * n)),
    nx = G.x + (tx - G.x) * k,
    nz = G.z + (tz - G.z) * k,
    ex = tx - nx,
    ez = tz - nz,
    e = Math.hypot(ex, ez),
    cap = 0.24 * s;
  e > cap && ((nx = tx - (ex * cap) / e), (nz = tz - (ez * cap) / e));
  const dx = nx - G.x,
    dz = nz - G.z,
    di = Math.hypot(dx, dz);
  G.x = nx;
  G.z = nz;
  G.vx = dx / h;
  G.vz = dz / h;
  k = 1 - Math.exp(-h / 0.11);
  const ax = (G.vx - G.wx) / 0.11 / s,
    az = (G.vz - G.wz) / 0.11 / s;
  G.wx += (G.vx - G.wx) * k;
  G.wz += (G.vz - G.wz) * k;
  const v = Math.hypot(G.wx, G.wz) / s;
  G.sp = v;
  const di0 = G.di;
  /* con quân vừa đứng lại (im): chân sau bước lên ghìm thế ngay, thân còn trôi tới một chút rồi khựng */
  G.di = v > (di0 ? 0.13 : 0.24) && G.im < 0.04;
  /* ---- hướng hông ---- */
  let muon;
  if (G.di) {
    /* vừa lùi vừa bắn: hông quay về phía địch, chân bước lùi */
    const lech = Math.abs(gnGoc(M.aim - M.yaw));
    G.xoay = ngam && v < 1.9 && lech > (G.xoay ? 1.6 : 1.95);
    muon = M.yaw + (G.xoay ? Math.PI : 0);
    /* mặt hướng một đằng, thân đi về đằng sau: bước lùi (gót nhấc sau, mũi chạm trước) */
    const doc = (G.wx * Math.sin(G.hy) + G.wz * Math.cos(G.hy)) / (v * s || 1);
    G.lui = doc < (G.lui ? -0.15 : -0.45);
    G.quay = !0;
  } else {
    G.lui = G.xoay = !1;
    muon = M.yaw;
    const l = Math.abs(gnGoc(muon - G.hy));
    G.quay = G.quay ? l > 0.03 || Math.abs(G.hv) > 0.2 : l > 0.32;
    G.quay || (muon = G.hy);
  }
  {
    const w = G.di ? 11 - 3 * n : 8.5 - 2.5 * n,
      d = gnGoc(muon - G.hy);
    G.hv += (d * w * w - G.hv * 1.9 * w) * h;
    G.hv = gnKep(G.hv, -7, 7);
    G.hy += G.hv * h;
  }
  /* ---- hướng ngực: quay trước hông, hơi quá đà rồi về ---- */
  {
    const w = 15 - 4 * n,
      dich = !B.sm && M.state === "move" ? (G.xoay || ngam || Math.abs(gnGoc(M.aim - M.yaw)) < 1.4 ? M.aim : M.yaw) : M.yaw,
      d = gnGoc(dich - G.fy);
    G.fv += (d * w * w - G.fv * 1.5 * w) * h;
    G.fy += G.fv * h;
    const q = gnGoc(G.fy - G.hy);
    Math.abs(q) > B.van && (G.fy = G.hy + B.van * Math.sign(q));
  }
  /* ---- nhịp chân ---- */
  const fr = v / Math.sqrt(9.8 * B.leg),
    chay = gnMem((fr - C.chay) / 0.3);
  G.chay += (chay - G.chay) * (1 - Math.exp(-h / 0.12));
  const R = G.chay,
    /* quãng thân đi được khi một chân làm trụ, phần chu kỳ chân đó ở trên đất, độ dài một chu kỳ hai bước */
    tru = B.leg * (C.st[0] + (C.st[1] - C.st[0]) * R) * gnKep(0.42 + fr * 1.6, 0.42, 1) * (G.lui ? 0.72 : 1),
    be = 0.64 - 0.21 * R,
    S = (tru / be) * s,
    L = G.ch;
  G.be = be;
  const vl = v > 0.05 ? 1 / Math.hypot(G.wx, G.wz) : 0,
    ux = G.wx * vl,
    uz = G.wz * vl;
  if (G.di) {
    if (!di0) {
      /* cất bước: chân nào đang ở phía sau hơn thì nhấc trước */
      let f = L[0].dat && L[1].dat ? ((L[0].x - L[1].x) * ux + (L[0].z - L[1].z) * uz < 0 ? 0 : 1) : L[0].dat ? 1 : 0;
      G.ph = (be + (L[f].dat ? 0 : L[f].s * (1 - be)) + (f ? 0.5 : 0)) % 1;
    }
    /* chân trụ bị kéo giãn quá tầm với (đổi hướng gấp): đẩy nhanh nhịp để nhấc chân đó lên. Chân vừa đặt xuống phía trước thì không tính, thân đang đi tới nó */
    let voi = 0;
    for (let f = 0; f < 2; f++) L[f].dat && (L[f].x - G.x) * ux + (L[f].z - G.z) * uz < 0 && (voi = Math.max(voi, Math.hypot(L[f].x - G.x, L[f].z - G.z) / s - B.leg * 0.63));
    G.ph = (G.ph + di / S + Math.min(0.13, (voi / B.leg) * h * 60)) % 1;
    for (let f = 0; f < 2; f++) {
      const F = L[f],
        u = (G.ph + f * 0.5) % 1;
      if (u < be) {
        if (!F.dat) gnCham(G, B, F, f, T, 0.55 + 0.6 * R);
        else {
          const q = u / be,
            /* chỉ nhón gót khi bàn chân đã ở phía sau thân */
            sau = -((F.x - G.x) * Math.sin(F.w) + (F.z - G.z) * Math.cos(F.w)) / (s * B.leg * 0.15),
            g = q < 0.2 ? 0 : G.lui ? -0.2 * gnMem((q - 0.7) / 0.3) : (0.5 + 0.34 * R) * C.nhon * gnMem((q - 0.62) / 0.38) * gnKep(sau, 0, 1);
          F.th += gnKep(g - F.th, -13 * h, 15 * h);
        }
      } else {
        F.dat && gnNhac(F);
        F.s = (u - be) / (1 - be);
        /* chỗ đặt chân: dưới hông lúc chạm đất, đưa tới trước gần nửa quãng làm trụ */
        const con = (1 - u) * S + tru * s * 0.43,
          o = gnNha(G, B, f, G.x + ux * con, G.z + uz * con, G.hy, C.rong[1] + (C.rong[2] - C.rong[1]) * R, 0, s, GN_O);
        if (F.s < 0.86) {
          F.bx = o[0];
          F.bz = o[1];
          F.bw = G.hy + GN_NG(f) * 0.5;
        }
        const q = F.s,
          e1 = 0.45 * q + 0.55 * gnMem(q);
        F.x = F.ax + (F.bx - F.ax) * e1;
        F.z = F.az + (F.bz - F.az) * e1;
        F.w = F.aw + gnGoc(F.bw - F.aw) * e1;
        F.y = T.at(F.x, F.z);
        const cd = 0.1 + 0.2 * R,
          pk = G.lui ? 0.12 : (0.78 + 0.5 * R) * C.nhon,
          cuoi = G.lui ? 0.2 * C.nhon : -0.16 + 0.1 * R;
        F.cao = B.leg * cd * Math.sin(Math.PI * Math.pow(q, 0.8 - 0.12 * R));
        F.th = q < 0.32 ? F.t0 + (pk - F.t0) * gnMem(q / 0.32) : pk + (cuoi - pk) * gnMem((q - 0.32) / 0.56);
      }
    }
    G.ghim = Math.min(1, G.ghim + h * (1.5 + 3 * R));
  } else {
    /* đứng lại hoặc xoay tại chỗ: chân đang bay hạ xuống thế đứng, rồi chân còn lệch thì bước theo */
    /* đang bắn thì giữ thế ghìm, chùng gối */
    G.ghim = Math.max(ngam ? Math.min(0.45, G.ghim + h * 2) : 0, G.ghim - h * 1.35);
    /* thế: chỗ đặt chân riêng của đòn đang đánh (sm-don.js) */
    const the = G.the,
      bung = the ? 1 : 1 + 0.12 * G.ghim,
      ro = C.rong[0] * bung * (the ? the.ro : 1),
      so = the ? the.so : C.so;
    let bay = -1,
      xa = -1,
      dmax = G.quay || the ? 0.1 : di0 || G.khoi ? 0.07 : 0.16;
    for (let f = 0; f < 2; f++) {
      const F = L[f],
        o = gnNha(G, B, f, G.x, G.z, G.hy, ro, so[f] * bung, s, GN_O),
        w = G.hy + (the && the.mui ? the.mui[f] : GN_NG(f));
      if (!F.dat) {
        bay = f;
        F.bx = o[0];
        F.bz = o[1];
        F.bw = w;
      } else {
        const q = gnXa(F, o, w, s) / (B.leg / 0.89);
        q > dmax && ((dmax = q), (xa = f));
      }
    }
    for (let f = 0; f < 2; f++) L[f].dat && (L[f].th *= Math.max(0, 1 - h * 9));
    if (bay < 0 && xa >= 0) {
      gnNhac(L[xa]);
      L[xa].T = the ? the.T : 0.24 + 0.1 * n;
      const o = gnNha(G, B, xa, G.x, G.z, G.hy, ro, so[xa] * bung, s, GN_O);
      L[xa].bx = o[0];
      L[xa].bz = o[1];
      L[xa].bw = G.hy + (the && the.mui ? the.mui[xa] : GN_NG(xa));
      L[xa].nho = Math.min(1, dmax / 0.4);
      bay = xa;
    }
    G.khoi = xa >= 0;
    for (let f = 0; f < 2; f++) {
      const F = L[f];
      if (F.dat) continue;
      di0 && (F.nho = 1);
      F.s = Math.min(1, F.s + h / (F.T || 0.26 + 0.08 * n));
      const q = F.s,
        e1 = gnMem(q),
        cao = F.cao;
      F.x = F.ax + (F.bx - F.ax) * e1;
      F.z = F.az + (F.bz - F.az) * e1;
      F.w = F.aw + gnGoc(F.bw - F.aw) * e1;
      F.y = T.at(F.x, F.z);
      const c1 = B.leg * (0.05 + 0.07 * (F.nho ?? 1)) * Math.sin(Math.PI * Math.pow(q, 0.8));
      F.cao = cao > c1 + 0.03 ? Math.max(c1, cao - h * 2.6) : c1;
      F.th += (0.3 * Math.sin(Math.PI * q) * (1 - q) - F.th) * Math.min(1, h * 16);
      if (q >= 1) {
        gnCham(G, B, F, f, T, 0.4 + 0.55 * (F.nho ?? 1));
        F.T = 0;
      }
    }
  }
  /* ---- thân: ba lò xo (cao thấp, đổ trước sau, nghiêng hai bên) ---- */
  G.tho += h;
  const xa = (F) => (F.dat ? Math.hypot(F.x - G.x, F.z - G.z) / s : 0),
    c = Math.cos(G.hy),
    q = Math.sin(G.hy),
    ap = ax * q + az * c, // gia tốc về trước, m/giây²
    al = ax * c - az * q, // gia tốc sang trái
    vp = v > 0.05 ? ux * q + uz * c : 0,
    ld = G.di ? (C.ld[0] + (C.ld[1] - C.ld[0]) * R) * vp * (ngam ? 0.6 : 1) : 0.02 + 0.03 * G.ghim,
    ns = M.state === "move" ? 1 : 1.25,
    pT = ld + gnKep(ap * 0.013 * ns, -0.24, 0.2),
    rT = gnKep(-al * 0.012, -0.17, 0.17),
    w1 = 17 - 5 * n,
    w2 = 9.5 - 2.5 * n,
    /* chân trụ ở quá xa thì hạ hông xuống cho với tới */
    voi = B.cao - Math.sqrt(Math.max(0.2, (B.leg * 0.99) ** 2 - gnKep(Math.max(xa(L[0]), xa(L[1])) - 0.12 * B.leg, 0, 9) ** 2)),
    ha = -B.cao * (G.di ? C.cr[2] + (C.cr[3] - C.cr[2]) * R : C.cr[0] + (C.cr[1] - C.cr[0]) * G.ghim + (G.the && G.the.ha ? G.the.ha : 0));
  G.yv += ((Math.min(ha, -gnKep(voi, 0, 0.3 * B.leg)) - G.y) * w1 * w1 - G.yv * 1.15 * w1) * h;
  G.y += G.yv * h;
  G.pv += ((pT - G.p) * w2 * w2 - G.pv * 1.05 * w2) * h;
  G.p += G.pv * h;
  G.rv += ((rT - G.r) * w2 * w2 - G.rv * 1.05 * w2) * h;
  G.r += G.rv * h;
  /* tay súng: lò xo riêng, trễ theo thân */
  const w3 = 13 - 4 * n;
  G.tv = G.tv + (-G.tw * w3 * w3 - G.tv * 0.95 * w3 - G.pv * 3.2) * h;
  G.tw = gnKep(G.tw + G.tv * h, -0.16, 0.16);
  k = 1 - Math.exp(-h / 0.13);
  G.tl += (gnGoc(G.fy - G.tl)) * k;
  /* hông xoay theo thế tấn; hông bị phát bắn đẩy lùi rồi đàn hồi về */
  G.xh += ((!G.di && G.the && G.the.hong ? G.the.hong : 0) - G.xh) * (1 - Math.exp(-h / 0.09));
  G.bv += (-G.bl * 90 - G.bv * 13) * h;
  G.bl += G.bv * h;
  G.sway += ((G.di ? (ngam ? 0.45 : 1) : 0) - G.sway) * (1 - Math.exp(-h / 0.12));
}
const GN_BUOC = 1 / 50;
/* cập nhật một con trong khung hình này. dt = 0 (tạm dừng): giữ nguyên tư thế */
function gnCon(v, M, B, s, dt, ngam, nguyen) {
  let G = GN_CON.get(M);
  const T = v.game.terrain;
  if (!G || nguyen || !(Math.abs(G.y + G.p + G.hy) < 1e6) || v.time - G.luc > 0.6 || (M.x - G.x) ** 2 + (M.z - G.z) ** 2 > 300) {
    G ? gnLai(G, M) : GN_CON.set(M, (G = gnMoi(M)));
    gnDung(G, B, s, T);
    G.y = -B.cao * B.C.cr[0];
  } else if (G.khung !== v.frame && dt > 0) {
    const n = Math.min(14, Math.ceil(dt / GN_BUOC)),
      h = Math.min(dt, 0.28) / n;
    G.im = Math.hypot(M.x - G.tx, M.z - G.tz) < 0.1 * s * dt ? G.im + dt : 0;
    for (let i = 1; i <= n; i++) gnNhip(G, B, M, T, s, G.tx + ((M.x - G.tx) * i) / n, G.tz + ((M.z - G.tz) * i) / n, h, ngam);
  }
  G.tx = M.x;
  G.tz = M.z;
  G.khung = v.frame;
  G.luc = v.time;
  return G;
}

/* ---------- dựng tư thế ---------- */
/* ma trận 3 hàng × 4 cột, xếp theo hàng: đúng thứ tự của ảnh dữ liệu khớp */
const gnMt = () => new Float64Array(12),
  GN_M = { goc: gnMt(), than: gnMt(), dau: gnMt(), tay: gnMt(), a: gnMt(), b: gnMt(), c: gnMt(), ch: [gnMt(), gnMt(), gnMt(), gnMt(), gnMt(), gnMt()], hong: gnMt(), goi: [gnMt(), gnMt()], g: gnMt() };
function gnNhan(o, a, b) {
  for (let r = 0; r < 12; r += 4) {
    const x = a[r],
      y = a[r + 1],
      z = a[r + 2];
    o[r] = x * b[0] + y * b[4] + z * b[8];
    o[r + 1] = x * b[1] + y * b[5] + z * b[9];
    o[r + 2] = x * b[2] + y * b[6] + z * b[10];
    o[r + 3] = x * b[3] + y * b[7] + z * b[11] + a[r + 3];
  }
  return o;
}
/* quay quanh điểm c: Rx(p) · Rz(r) · Ry(w), rồi dời (dx, dy, dz) */
function gnXoay(o, p, r, w, c, dx = 0, dy = 0, dz = 0) {
  const cp = Math.cos(p),
    sp = Math.sin(p),
    cr = Math.cos(r),
    sr = Math.sin(r),
    cw = Math.cos(w),
    sw = Math.sin(w);
  /* Rx·Rz */
  const a = cr,
    b = -sr,
    d = cp * sr,
    e = cp * cr,
    f = -sp,
    g = sp * sr,
    h = sp * cr,
    i = cp;
  o[0] = a * cw;
  o[1] = b;
  o[2] = a * sw;
  o[4] = d * cw - f * sw;
  o[5] = e;
  o[6] = d * sw + f * cw;
  o[8] = g * cw - i * sw;
  o[9] = h;
  o[10] = g * sw + i * cw;
  o[3] = c[0] + dx - (o[0] * c[0] + o[1] * c[1] + o[2] * c[2]);
  o[7] = c[1] + dy - (o[4] * c[0] + o[5] * c[1] + o[6] * c[2]);
  o[11] = c[2] + dz - (o[8] * c[0] + o[9] * c[1] + o[10] * c[2]);
  return o;
}
const GN_H = [0, 0, 0],
  GN_A = [0, 0, 0],
  GN_Q = new an(),
  GN_K = new Kt();
/* IK một chân trong hệ của thân: hông h, cổ chân a, hướng gối (px, pz) → ma trận đùi, ống chân, và ốp gối (J, nếu có): nằm giữa hai đốt */
function gnIK(c, h, a, px, pz, D, O, J) {
  let dx = a[0] - h[0],
    dy = a[1] - h[1],
    dz = a[2] - h[2],
    l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-4;
  const mx = (c.l1 + c.l2) * 0.9985,
    mn = Math.abs(c.l1 - c.l2) + 0.05;
  dx /= l;
  dy /= l;
  dz /= l;
  if (l > mx) {
    a[0] = h[0] + dx * mx;
    a[1] = h[1] + dy * mx;
    a[2] = h[2] + dz * mx;
    l = mx;
  } else if (l < mn) l = mn;
  /* f: phía gối gập, vuông góc với đường hông–cổ chân */
  let k = px * dx + pz * dz,
    fx = px - k * dx,
    fy = -k * dy,
    fz = pz - k * dz,
    m = Math.sqrt(fx * fx + fy * fy + fz * fz) || 1e-4;
  fx /= m;
  fy /= m;
  fz /= m;
  const ca = (c.l1 * c.l1 + l * l - c.l2 * c.l2) / (2 * c.l1 * l),
    sa = Math.sqrt(Math.max(0, 1 - ca * ca)),
    ux = dx * ca + fx * sa,
    uy = dy * ca + fy * sa,
    uz = dz * ca + fz * sa,
    kx = h[0] + ux * c.l1,
    ky = h[1] + uy * c.l1,
    kz = h[2] + uz * c.l1;
  let wx = a[0] - kx,
    wy = a[1] - ky,
    wz = a[2] - kz;
  m = Math.sqrt(wx * wx + wy * wy + wz * wz) || 1e-4;
  wx /= m;
  wy /= m;
  wz /= m;
  /* trục bên = f × d, luôn về phía +X */
  const sx = fy * dz - fz * dy,
    sy = fz * dx - fx * dz,
    sz = fx * dy - fy * dx;
  gnHe(D, c.r1, sx, sy, sz, ux, uy, uz, h[0], h[1], h[2]);
  gnHe(O, c.r2, sx, sy, sz, wx, wy, wz, kx, ky, kz);
  if (J) {
    m = Math.sqrt((ux + wx) ** 2 + (uy + wy) ** 2 + (uz + wz) ** 2) || 1e-4;
    gnHe(J, c.rg, sx, sy, sz, (ux + wx) / m, (uy + wy) / m, (uz + wz) / m, kx, ky, kz);
  }
}
/* phép quay đưa hệ trục gốc r (bên, dọc, tích) về hệ mới (s, d, s×d), đặt tại (x, y, z) */
function gnHe(o, r, sx, sy, sz, dx, dy, dz, x, y, z) {
  const tx = sy * dz - sz * dy,
    ty = sz * dx - sx * dz,
    tz = sx * dy - sy * dx;
  o[0] = sx * r[0] + dx * r[3] + tx * r[6];
  o[1] = sx * r[1] + dx * r[4] + tx * r[7];
  o[2] = sx * r[2] + dx * r[5] + tx * r[8];
  o[4] = sy * r[0] + dy * r[3] + ty * r[6];
  o[5] = sy * r[1] + dy * r[4] + ty * r[7];
  o[6] = sy * r[2] + dy * r[5] + ty * r[8];
  o[8] = sz * r[0] + dz * r[3] + tz * r[6];
  o[9] = sz * r[1] + dz * r[4] + tz * r[7];
  o[10] = sz * r[2] + dz * r[5] + tz * r[8];
  o[3] = x;
  o[7] = y;
  o[11] = z;
}
/* cổ chân khi bàn chân nghiêng th: th > 0 nhón trên mũi, th < 0 tựa trên gót. o = [cao, tới trước] so với điểm đặt */
function gnCoChan(c, th, o) {
  const z = th > 0 ? c.mui : c.got,
    C = Math.cos(th),
    S = Math.sin(th);
  /* điểm tựa (0, z); cổ chân ở (ya, 0): quay quanh trục X */
  o[0] = c.ya * C + z * S;
  o[1] = z + c.ya * S - z * C;
  return o;
}
const GN_CC = [0, 0];
/* gốc của con quân: chỗ, hướng hông, độ nghiêng theo dốc, tỉ lệ. Trả về cao độ của gốc */
function gnGocMt(G, s, y, D, nang) {
  D ? ddQuay(D, G.hy, GN_Q) : GN_Q.set(0, Math.sin(G.hy / 2), 0, Math.cos(G.hy / 2));
  const E = GN_K.makeRotationFromQuaternion(GN_Q).elements,
    g = GN_M.goc,
    y0 = y + (D ? D.u : 0) + nang;
  g[0] = E[0] * s;
  g[1] = E[4] * s;
  g[2] = E[8] * s;
  g[3] = G.x;
  g[4] = E[1] * s;
  g[5] = E[5] * s;
  g[6] = E[9] * s;
  g[7] = y0;
  g[8] = E[2] * s;
  g[9] = E[6] * s;
  g[10] = E[10] * s;
  g[11] = G.z;
  return y0;
}
/* dáng thân lúc này: hông lệch (ox, oy, oz) và xoay hx; ngực đổ p, nghiêng r, xoay w; đầu (dp, dr, dw), tay súng (tp, tr, ty) xoay thêm so với ngực */
const GN_T = { ox: 0, oy: 0, oz: 0, hx: 0, p: 0, r: 0, w: 0, dp: 0, dr: 0, dw: 0, tp: 0, tr: 0, ty: 0, ct: 0 };
function gnThan(G, B) {
  const t = GN_T,
    C = B.C,
    R = G.chay,
    k = B.leg / 0.89,
    sw = G.sway,
    u = 2 * Math.PI * G.ph,
    cg = Math.cos(u),
    ct = Math.cos(u - Math.PI * G.be),
    vx = C.vai[0] * (1 + 0.45 * R);
  t.ct = ct * sw;
  /* hông: hạ thấp, nhún hai lần mỗi chu kỳ, đổ sang chân trụ, xoay theo chân bước */
  t.ox = (0.052 - 0.02 * R + 0.02 * C.nang) * k * ct * sw;
  t.oy = G.y - (0.024 + 0.034 * R) * k * B.nhun * Math.cos(2 * u - 1.3) * sw;
  t.oz = -0.11 * k * Math.sin(G.p);
  t.hx = -0.13 * (1 + 0.3 * R) * cg * sw;
  t.p = G.p;
  t.r = G.r - C.vai[1] * (1 - 0.25 * R) * ct * sw;
  t.w = gnGoc(G.fy - G.hy) + vx * cg * sw;
  /* đầu giữ thẳng tầm nhìn: bù phần lớn độ đổ, nghiêng, lắc của ngực. Trục bù nằm theo ngực nên xoay theo góc lệch ngực và hông */
  const cl = Math.cos(t.w),
    sl = Math.sin(t.w),
    rr = t.r * cl + t.p * sl;
  t.dp = -(t.p * cl - t.r * sl) * 0.72 + G.tw * 0.25;
  t.dr = -rr * 0.6;
  t.dw = -vx * cg * sw * 0.75;
  t.tp = G.tw + 0.035 * Math.cos(2 * u - 2.1) * sw * (0.5 + R);
  t.tr = -rr * 0.2;
  t.ty = gnKep(-gnGoc(G.fy - G.tl) * 0.22, -0.12, 0.12) - vx * 0.3 * cg * sw;
  /* đứng yên: thở và dồn trọng lượng chậm từ chân này sang chân kia */
  const y = 1 - sw,
    d = Math.sin(G.tho * 0.62) * y;
  t.ox += 0.016 * k * d;
  t.r -= 0.014 * d;
  t.oy -= 0.007 * k * (1 + Math.sin(G.tho * 1.7)) * y;
  t.p += 0.008 * Math.sin(G.tho * 1.7 + 0.6) * y;
  return t;
}
/* một chân trong hệ của gốc: khớp hông đã đặt ở GN_H. Kết quả: đùi m.a, ống chân m.b, bàn chân m.c (đỉnh của bàn chân vẫn ở hệ của ống chân, gốc tại gối). Trả về độ nhón */
function gnMotChan(G, B, f, s, y0, nang, D) {
  const c = B.chan[f],
    F = G.ch[f],
    g = GN_M.goc,
    /* điểm đặt bàn chân: từ bản đồ về hệ của gốc */
    wx = F.x - G.x,
    wy = F.y + nang - y0,
    wz = F.z - G.z,
    i2 = 1 / (s * s),
    lx = (g[0] * wx + g[4] * wy + g[8] * wz) * i2,
    ly = (g[1] * wx + g[5] * wy + g[9] * wz) * i2,
    lz = (g[2] * wx + g[6] * wy + g[10] * wz) * i2,
    yw = gnGoc(F.w - G.hy),
    cy = Math.cos(yw),
    sy = Math.sin(yw);
  let th = F.th;
  for (let i = 0; ; i++) {
    gnCoChan(c, th, GN_CC);
    GN_A[0] = lx + sy * GN_CC[1];
    GN_A[1] = ly + F.cao + GN_CC[0];
    GN_A[2] = lz + cy * GN_CC[1];
    if (i > 7 || !F.dat) break;
    /* chân trụ với không tới thì tựa mũi chân (bàn chân ở phía sau) hoặc tựa gót (ở phía trước) thay vì bị kéo lê */
    const dx = GN_A[0] - GN_H[0],
      dz = GN_A[2] - GN_H[2],
      e = Math.hypot(dx, GN_A[1] - GN_H[1], dz) - (c.l1 + c.l2) * 0.997,
      sau = dx * sy + dz * cy <= 0;
    if (e <= 0 || th > 1.05 || th < -0.6) break;
    th += (0.04 + e * 1.6) * (sau ? 1 : -1);
  }
  /* gối hướng theo bàn chân, mở nhẹ ra ngoài */
  const ho = yw * 0.6 + (f ? -0.1 : 0.1),
    a = GN_M.c,
    K = c.KA,
    ch = Math.cos(th),
    sh = Math.sin(th);
  gnIK(c, GN_H, GN_A, Math.sin(ho), Math.cos(ho), GN_M.a, GN_M.b, B.da ? GN_M.g : null);
  /* bàn chân: hướng, độ nhón, nằm theo phần dốc mà thân chưa nghiêng tới */
  a[0] = cy;
  a[1] = sy * sh;
  a[2] = sy * ch;
  a[4] = 0;
  a[5] = ch;
  a[6] = -sh;
  a[8] = -sy;
  a[9] = cy * sh;
  a[10] = cy * ch;
  if (D && F.dat && Math.abs(D.rx) + Math.abs(D.rz) > 0.02) {
    const t = Math.min(1, 0.55 / (Math.hypot(D.rx, D.rz) || 1)),
      c2 = Math.cos(G.hy),
      s2 = Math.sin(G.hy),
      ex = (D.rx * c2 - D.rz * s2) * t,
      ez = (D.rx * s2 + D.rz * c2) * t;
    /* cắt đứng: y += ex·x + ez·z (độ dốc nhỏ) */
    for (let j = 0; j < 3; j++) a[4 + j] += ex * a[j] + ez * a[8 + j];
  }
  a[3] = GN_A[0] - (a[0] * K[0] + a[1] * K[1] + a[2] * K[2]);
  a[7] = GN_A[1] - (a[4] * K[0] + a[5] * K[1] + a[6] * K[2]);
  a[11] = GN_A[2] - (a[8] * K[0] + a[9] * K[1] + a[10] * K[2]);
  return th;
}
/* đứng ngang sườn dốc: chân phía thấp không với tới đất thì hạ cả hông xuống vừa đủ (gối bên cao gập thêm). Đang bước thì chân tự nhón, không cần */
function gnHaHong(G, B, s, y0, nang, t) {
  const y = 1 - G.sway,
    g = GN_M.goc,
    i2 = 1 / (s * s);
  let e = 0;
  if (y < 0.05) return 0;
  for (let f = 0; f < 2; f++) {
    const c = B.chan[f],
      F = G.ch[f];
    if (!F.dat) continue;
    const wx = F.x - G.x,
      wy = F.y + nang - y0,
      wz = F.z - G.z,
      dx = (g[0] * wx + g[4] * wy + g[8] * wz) * i2 - c.H[0] - t.ox,
      dz = (g[2] * wx + g[6] * wy + g[10] * wz) * i2 - c.H[2] - t.oz,
      l = (c.l1 + c.l2) * 0.985;
    e = Math.max(e, c.H[1] + t.oy - ((g[1] * wx + g[5] * wy + g[9] * wz) * i2 + F.cao + c.ya) - Math.sqrt(Math.max(0, l * l - dx * dx - dz * dz)));
  }
  return Math.min(e, 0.2 * B.leg) * y;
}
/* lính dựng bằng khớp: tính mọi ma trận của con này vào GN_M (đã nhân với gốc). y: cao độ mặt đất dưới thân, D: độ nghiêng theo dốc, nang: phần nâng khỏi đất */
function gnTuThe(G, B, s, y, D, nang) {
  const m = GN_M,
    g = m.goc,
    y0 = gnGocMt(G, s, y, D, nang),
    t = gnThan(G, B);
  t.oz += G.bl;
  D && (t.oy -= gnHaHong(G, B, s, y0, nang, t));
  gnNhan(m.than, g, gnXoay(m.a, t.p, t.r, t.w, B.hong, t.ox, t.oy, t.oz));
  gnNhan(m.dau, m.than, gnXoay(m.b, t.dp, t.dr, t.dw, B.dau));
  gnNhan(m.tay, m.than, gnXoay(m.b, t.tp, t.tr, t.ty, B.tay));
  /* mô hình có hông riêng: hông xoay theo một phần khi ngực vặn mạnh, đổ nhẹ theo ngực, nghiêng theo chân trụ */
  if (B.da) {
    t.hx += 0.3 * t.w + G.xh;
    gnNhan(m.hong, g, gnXoay(m.a, t.p * 0.35, -t.ct * 0.0135 * B.leg / B.chan[0].H[0], t.hx, B.hong, t.ox, t.oy, t.oz));
  }
  const c1 = Math.cos(t.hx),
    s1 = Math.sin(t.hx);
  for (let f = 0; f < 2; f++) {
    const H = B.chan[f].H,
      Z = H[2] - B.hong[2];
    GN_H[0] = H[0] * c1 + Z * s1 + t.ox;
    GN_H[1] = H[1] + t.oy - t.ct * (f ? -1 : 1) * 0.0135 * B.leg;
    GN_H[2] = B.hong[2] - H[0] * s1 + Z * c1 + t.oz;
    gnMotChan(G, B, f, s, y0, nang, D);
    gnNhan(m.ch[f * 3], g, m.a);
    gnNhan(m.ch[f * 3 + 1], g, m.b);
    gnNhan(m.ch[f * 3 + 2], g, m.c);
    B.da && gnNhan(m.goi[f], g, m.g);
  }
}
/* chọn động tác thân trên và độ trộn sang động tác mới */
function gnTren(G, k, p, dt) {
  if (k !== G.k) {
    G.lk = G.k;
    G.lp = G.kp;
    G.mix = G.lk ? 0 : 1;
    G.k = k;
  }
  G.kp = p;
  G.mix = Math.min(1, G.mix + dt / (k === "fire" || k === "attack" || k === "danh" || k === "danh2" ? 0.06 : 0.17));
}
/* ghi một con vào lô vẽ */
jh.prototype.pushGn = function (G) {
  if (this.n >= this.cap && !this.lon()) return;
  const b = this.b,
    a = b.clips[G.k] || b.clips.idle,
    h = b.joints,
    p = a.data,
    d = kr.elements,
    out = this.jt.data,
    m = GN_M,
    vai = b.gn.vai,
    R = b.rest;
  let c, l, u;
  if (a.loop) {
    const f = (G.kp - Math.floor(G.kp)) * a.n;
    c = (f | 0) % a.n;
    u = f - (f | 0);
    l = (c + 1) % a.n;
  } else {
    const f = Ri(G.kp, 0, 1) * (a.n - 1);
    c = f | 0;
    u = f - c;
    l = Math.min(a.n - 1, c + 1);
  }
  const cu = G.mix < 1 ? b.clips[G.lk] || b.clips.idle : null,
    pat = cu ? (cu.loop ? Math.floor((G.lp - Math.floor(G.lp)) * cu.n) % cu.n : Math.round(Ri(G.lp, 0, 1) * (cu.n - 1))) * h : 0;
  let q = this.n * this.jt.w;
  for (let k = 0; k < this.nj; k++, q += 12) {
    const f = this.use[k],
      z = vai[f];
    if (z > 2) {
      const M = z < 9 ? m.ch[z - 3] : z === 9 ? m.hong : m.goi[z - 10];
      for (let i = 0; i < 12; i++) out[q + i] = M[i];
      /* hông của lưới da: ma trận tính theo gốc của cả người, đổi về gốc khớp */
      if (z === 9) {
        const x = R[f * 3],
          y = R[f * 3 + 1],
          w = R[f * 3 + 2];
        for (let r = 0; r < 12; r += 4) out[q + r + 3] += M[r] * x + M[r + 1] * y + M[r + 2] * w;
      }
      continue;
    }
    const x = (c * h + f) * 16,
      y = (l * h + f) * 16;
    for (let i = 0; i < 15; i++) d[i] = p[x + i] + (p[y + i] - p[x + i]) * u;
    if (cu) {
      d[3] = d[7] = d[11] = 0;
      d[15] = 1;
      hiveBlend(kr, cu.data, (pat + f) * 16, G.mix);
    }
    const M = z === 1 ? m.dau : z === 2 ? m.tay : m.than;
    for (let r = 0; r < 12; r += 4) {
      const A = M[r],
        B = M[r + 1],
        C = M[r + 2];
      out[q + r] = A * d[0] + B * d[1] + C * d[2];
      out[q + r + 1] = A * d[4] + B * d[5] + C * d[6];
      out[q + r + 2] = A * d[8] + B * d[9] + C * d[10];
      out[q + r + 3] = A * d[12] + B * d[13] + C * d[14] + M[r + 3];
    }
  }
  this.n++;
};
/* bụi tung lên khi bàn chân dậm xuống: chỉ khi nhìn đủ gần, có hạn mức cho cả màn hình để không tốn card đồ họa */
function gnBui(v, G, B, s, dt) {
  const L = G.cham;
  if (!L.length) return;
  v.gnHan === void 0 && (v.gnHan = 6);
  if (v.gnLuc !== v.frame) {
    v.gnLuc = v.frame;
    v.gnHan = Math.min(8, v.gnHan + dt * 26);
  }
  const co = B.C.bui;
  for (let i = 0; i < L.length; i += 4) {
    const k = L[i + 3];
    if (v.zoom < (co > 1 ? 5 : 8) || k < (co > 1 ? 0.4 : 0.8) || v.gnHan < 1) continue;
    v.gnHan -= co > 1 ? 0.7 : 1;
    const g = co * s * 0.3 * (0.7 + 0.3 * k),
      a = ft() * Ns;
    v.puff(L[i] + Math.cos(a) * g * 0.4, L[i + 1] + g * 0.35, L[i + 2] + Math.sin(a) * g * 0.4, g * 0.8, g * (2.4 + ft()), 0.5 + 0.25 * co, 0.32, 0.3 + 0.1 * k, Math.cos(a) * g * 1.6, 0.7, Math.sin(a) * g * 1.6);
  }
  L.length = 0;
}
/* bị hất lên rồi rơi xuống: ghìm thế lúc chạm đất */
function gnBay(G, B, s, terr, nang) {
  nang > 0.6 ? ((G.bay = 1), gnDung(G, B, s, terr)) : G.bay && ((G.bay = 0), (G.yv -= 1.4), (G.ghim = 1));
}
/* cho bài kiểm tra tools/kiem_thu/buoc_chan.py đọc trạng thái bước chân của một con */
Gf.prototype.gnXem = (M) => GN_CON.get(M);
/* thay cho cách vẽ cũ của lính: gọi từ vòng vẽ quân trong renderer.js */
Gf.prototype.gnDraw = function (M, e, terr, P, D, clip, ph) {
  const R = this.rig[M.type],
    B = R.b.gn,
    s = this.baked[M.type].scale * P,
    ngam = M.target?.hp > 0 || (clip !== "walk" && clip !== "idle"),
    nang = py(this, M, e),
    G0 = GN_CON.get(M),
    C = GN_BAN[M.type],
    danh = clip === "danh";
  if (G0 && C) {
    /* mỗi lần áp sát đổi một nhát: chém chéo, đâm thẳng */
    danh && G0.mlA !== M.mlA && ((G0.mlA = M.mlA), (G0.mlN = (G0.mlN || 0) + 1), (G0.vet = null));
    const k = (G0.mlN || 0) & 1;
    danh && k && M.type !== "phao_thu" && (clip = "danh2");
    G0.the = danh ? GN_CHEM[M.type === "phao_thu" ? 0 : k] : GN_NGAM.has(clip) ? C.the : null;
    /* phát bắn mới: cả người bị đẩy, không chỉ có hai tay */
    if (clip === "fire" && (G0.k !== "fire" || ph < G0.kp - 0.2)) (G0.pv += C.giat[0]), (G0.tv += C.giat[1]), (G0.bv += C.giat[2]);
    /* lưỡi kiếm chạm: dồn cả người tới trước */
    danh && ph >= 0.3 && !(G0.mlP >= 0.3) && ((G0.pv += 0.9), (G0.bv += 0.9));
    G0.mlP = danh ? ph : 0;
  }
  const G = gnCon(this, M, B, s, e, ngam, P < 0.999);
  gnBay(G, B, s, terr, nang);
  if (M.type === "phao_thu" && clip === "walk") M.spray > 0 ? ((clip = "attack"), (ph = this.game.time * 5 + M.id * 0.3)) : M.fire > 0 && ((clip = "fire"), (ph = 1 - M.fire / 0.8));
  if (clip === "walk" || clip === "idle") {
    clip = G.di ? "walk" : "idle";
    G.di && (ph = (G.ph + 0.25) % 1);
  }
  gnTren(G, clip, ph, e);
  gnTuThe(G, B, s, terr.at(G.x, G.z), D, nang);
  const n0 = R.n;
  R.pushGn(G);
  danh && R.n > n0 && luoiVe(this, R, G, M.type, ph, s, e);
  gnBui(this, G, B, s, e);
};

/* ---------- Tổ Hợp SM: mô hình có xương người (Mixamo) ---------- */
/* thân trên lấy từ clip Walking, Running và clip đứng, chỉnh cho trùng nhịp với bước chân thật; hông, lưng, đầu cộng thêm trọng lượng; hai chân giải bằng IK.
   Đòn đánh có dáng riêng (chém, lao, phun lửa...) giữ nguyên clip gốc, chuyển qua lại trong 0,15 giây. pha: chỗ bàn chân trái chạm đất trong clip */
const GN_SM = {
  praetor: { nang: 0.8, st: [0.98, 1.06], cr: [0.02, 0.07, 0.07, 0.115], ld: [0.15, 0.38], vai: [0.1, 0.07], bui: 1.35, chay: 0.38, rong: [1.12, 0.86, 0.66], so: [0.36, -0.42], dung: "Combat_Stance", lap: 1 },
  inferno: { nang: 0.85, st: [0.98, 1.06], cr: [0.09, 0.13, 0.08, 0.12], ld: [0.14, 0.34], vai: [0.1, 0.075], bui: 1.35, chay: 0.38, rong: [1.08, 0.86, 0.7], so: [0.2, -0.16], dung: "A_Song_Diem" },
  atlas: { nang: 0.85, st: [0.98, 1.06], cr: [0.07, 0.12, 0.08, 0.12], ld: [0.14, 0.34], vai: [0.1, 0.075], bui: 1.35, chay: 0.38, rong: [1.1, 0.86, 0.7], so: [0.32, -0.26], dung: "Standing_Reload" },
  /* Sĩ Quan SM (si-quan-render.js): cùng bộ xương Praetor, tay giữ cờ và súng theo clip */
  si_quan: { nang: 0.8, st: [0.98, 1.06], cr: [0.02, 0.07, 0.07, 0.115], ld: [0.15, 0.38], vai: [0.1, 0.07], bui: 1.35, chay: 0.38, rong: [1.0, 0.86, 0.66], so: [0.2, -0.2], dung: "Dung", lap: 1 },
};
for (const k in GN_SM) GN_SM[k] = { ...GN_CHUNG, ...GN_SM[k] };
const GN_PHA = { Walking: 0.225, Running: 0.29 },
  GN_XG = ["Hips", "Spine", "Spine1", "Spine2", "Neck", "Head"],
  GN_XC = ["UpLeg", "Leg", "Foot", "ToeBase"],
  GN_Q1 = new an(),
  GN_Q2 = new an(),
  GN_Q3 = new an(),
  GN_V = new nt();
/* tìm xương và đo chân từ tư thế gốc của da (mỗi bản sao một lần) */
function gnXuong(m, loai) {
  if (m.gnX !== void 0) return m.gnX;
  let sk = null;
  const by = {};
  m.root.traverse((o) => {
    o.isSkinnedMesh && !sk && (sk = o.skeleton);
    (o.isBone || o.name === "SwordGrip" || o.name === "ShieldPivot") && (by[o.name.replace(/^mixamorig[_:]?/, "")] = o);
  });
  const ten = [...GN_XG, ...["Left", "Right"].flatMap((t) => GN_XC.map((k) => t + k))];
  if (!sk || ten.some((t) => !by[t]) || !m.act.Walking || !m.act.Running) return (m.gnX = null);
  const goc = (b) => {
      const M = sk.boneInverses[sk.bones.indexOf(b)].clone().invert(),
        q = new an(),
        p = new nt();
      M.decompose(p, q, new nt());
      return { p: p.toArray(), q };
    },
    X = { b: ten.map((t) => by[t]), q0: ten.map(() => new an()), p0: new nt(), on: !1, w: 0, d: 0, B: null, R: [] };
  const chan = [];
  for (let f = 0; f < 2; f++) {
    const [H, K, A, T] = GN_XC.map((k) => goc(by[(f ? "Right" : "Left") + k]));
    const c = gnChan(H.p, K.p, A.p, A.p[2] - 0.17, 0);
    c.mui = Math.max(0.1, T.p[2] - A.p[2]);
    chan.push(c);
    X.R.push([H.q, K.q, A.q, T.q]);
  }
  /* khung cho tư thế đòn (sm-don.js) và các xương tay cần trả lại mỗi khung hình */
  X.sd = smdKhung(loai, (b) => ((b = goc(b)), { p: new nt().fromArray(b.p), q: b.q }), by);
  X.bt = X.sd ? X.sd.tay.flatMap((t) => t.x) : [];
  X.vai = !X.sd && by.LeftShoulder && by.RightShoulder ? [by.LeftShoulder, by.RightShoulder] : null;
  X.pv = [new nt(), new nt()];
  X.qt = X.bt.map(() => new an());
  X.B = { C: GN_SM[loai], sm: !0, chan, hong: goc(by.Hips).p, leg: chan[0].l1 + chan[0].l2, cao: chan[0].H[1] - chan[0].A[1], van: 0.7, nhun: 0.35 };
  return (m.gnX = X);
}
/* trả xương về đúng giá trị của bộ trộn hoạt ảnh, gọi trước mixer.update (bộ trộn chỉ ghi khi giá trị của clip đổi) */
function gnTra(m) {
  const X = m.gnX;
  if (!X || !X.on) return;
  X.b.forEach((b, i) => b.quaternion.copy(X.q0[i]));
  X.bt.forEach((b, i) => b.quaternion.copy(X.qt[i]));
  X.b[0].position.copy(X.p0);
  X.vai && X.vai.forEach((b, i) => b.position.copy(X.pv[i]));
  X.on = !1;
}
/* cập nhật bước chân, đặt gốc của mô hình. ik: đòn lúc này có dùng chân tính theo bước thật hay không */
function gnSmBuoc(v, M, m, terr, s, dt, nang, ik, nguyen) {
  const X = gnXuong(m, M.type);
  if (!X) return null;
  const B = X.B;
  /* mô hình trong kho vừa chuyển sang con khác */
  if (m.st.cua !== M) {
    m.st.cua = M;
    nguyen = !0;
    X.d = 0;
  }
  X.w = nguyen ? +ik : gnKep(X.w + (ik ? dt : -dt) / PR_FADE, 0, 1);
  const G = gnCon(v, M, B, s, dt, !1, nguyen || X.w <= 0);
  gnBay(G, B, s, terr, nang);
  X.d += (+G.di - X.d) * (1 - Math.exp(-dt / 0.07));
  const D = ddCon(v, M, G.hy, Math.min(dt, 0.05)),
    y0 = (X.y0 = gnGocMt(G, s, terr.at(G.x, G.z), D, nang));
  m.root.position.set(G.x, y0, G.z);
  m.root.quaternion.copy(GN_Q);
  m.root.scale.setScalar(s);
  X.G = G;
  X.D = D;
  X.s = s;
  X.nang = nang;
  return X;
}
/* đặt giờ và tỉ trọng các clip. clip = "" : dáng đi đứng (trộn đứng, bước, chạy theo tốc độ thật); ngược lại là đòn đánh ở giây tt */
function gnSmClip(m, X, S, clip, tt, dt) {
  const G = X.G,
    C = X.B.C;
  if (clip !== S.key) {
    S.from = S.key;
    S.fromT = S.lastT;
    S.co = S.dau;
    S.fade = S.dau ? 0 : 1;
    S.key = clip;
  }
  S.dau = 1;
  S.fade = Math.min(1, S.fade + dt / PR_FADE);
  S.lastT = tt;
  S.ph = (S.ph || 0) + dt;
  for (const k in m.act) m.act[k].setEffectiveWeight(0);
  const dat = (k, t, w) => {
      const A = m.act[k];
      if (!A || w <= 0) return;
      A.time = Math.min(t, A.getClip().duration - 0.001);
      A.setEffectiveWeight(A.getEffectiveWeight() + w);
    },
    di = (w) => {
      const dai = (k) => m.act[k].getClip().duration;
      /* đang bắn thì vừa đi vừa giữ súng ở thế ngắm, chỉ có chân bước */
      const d = X.d * (1 - (G.ban ? G.ban.giu : 0));
      dat(C.dung, C.lap ? S.ph % dai(C.dung) : 0, (1 - d) * w);
      dat("Walking", ((G.ph + GN_PHA.Walking) % 1) * dai("Walking"), d * (1 - G.chay) * w);
      dat("Running", ((G.ph + GN_PHA.Running) % 1) * dai("Running"), d * G.chay * w);
    };
  S.fade < 1 && S.co && (S.from ? dat(S.from, S.fromT, 1 - S.fade) : di(1 - S.fade));
  clip ? dat(clip, tt, S.fade) : di(S.fade);
}
/* ma trận xoay (hàng) → quaternion */
function gnQua(o, q) {
  GN_K.set(o[0], o[1], o[2], 0, o[4], o[5], o[6], 0, o[8], o[9], o[10], 0, 0, 0, 0, 1);
  return q.setFromRotationMatrix(GN_K).normalize();
}
/* xoay thêm một xương theo trục của gốc mô hình. P: hướng của xương cha trong gốc, sau đó thành hướng của chính xương này */
function gnThem(P, b, p, r, w) {
  gnQua(gnXoay(GN_M.a, p, r, w, GN_0), GN_Q1);
  GN_Q2.copy(P).invert().multiply(GN_Q1).multiply(P);
  b.quaternion.premultiply(GN_Q2);
  P.multiply(b.quaternion);
}
const GN_0 = [0, 0, 0];
/* sau mixer.update: cộng trọng lượng vào hông, lưng, đầu rồi giải hai chân */
function gnSmTuThe(v, M, m, X, dt) {
  const w = X.w * X.w * (3 - 2 * X.w),
    G = X.G,
    B = X.B,
    b = X.b,
    D = X.D;
  if (w <= 0) return void (G.cham.length = 0);
  for (let i = 0; i < b.length; i++) X.q0[i].copy(b[i].quaternion);
  for (let i = 0; i < X.bt.length; i++) X.qt[i].copy(X.bt[i].quaternion);
  X.p0.copy(b[0].position);
  X.vai && X.vai.forEach((k, i) => X.pv[i].copy(k.position));
  X.on = !0;
  const d = X.sd && G.don && G.don.w > 0.001 ? G.don : null,
    t = gnThan(G, B),
    P = GN_Q3,
    ban = G.ban && !d ? G.ban : null;
  ban && smdBanHong(ban, t, w);
  /* hông */
  const e = gnXoay(GN_M.a, t.p * 0.45 * w, t.r * 0.7 * w, t.hx * w, B.hong, t.ox * w, t.oy * w, t.oz * w),
    h = b[0].position,
    x = h.x,
    y = h.y,
    z = h.z;
  h.set(e[0] * x + e[1] * y + e[2] * z + e[3], e[4] * x + e[5] * y + e[6] * z + e[7], e[8] * x + e[9] * y + e[10] * z + e[11]);
  b[0].quaternion.premultiply(gnQua(e, GN_Q1));
  P.copy(b[0].quaternion);
  const vw = (t.w - t.hx) * 0.5 * w;
  gnThem(P, b[1], t.p * 0.3 * w, t.r * 0.15 * w, vw);
  gnThem(P, b[2], (t.p * 0.25 + t.tp * 0.5) * w, t.r * 0.15 * w, vw);
  ban ? smdBanNguc(X, ban, P, w) : P.multiply(b[3].quaternion);
  P.multiply(b[4].quaternion);
  gnThem(P, b[5], (t.dp - t.tp * 0.5) * w, t.dr * w, t.dw * w);
  d && smdThan(X, d, t);
  /* chân */
  for (let f = 0; f < 2; f++) {
    const i = 6 + f * 4,
      F = G.ch[f],
      R = X.R[f];
    GN_V.copy(b[i].position).applyQuaternion(b[0].quaternion).add(b[0].position);
    GN_H[0] = GN_V.x;
    GN_H[1] = GN_V.y;
    GN_H[2] = GN_V.z;
    const th = gnMotChan(G, B, f, X.s, X.y0, X.nang, D);
    /* P: hướng trong gốc của xương cha */
    P.copy(b[0].quaternion);
    const dat = (k, q) => {
      GN_Q2.copy(P).invert().multiply(q);
      b[i + k].quaternion.slerp(GN_Q2, w);
      P.copy(q);
    };
    dat(0, gnQua(GN_M.a, GN_Q1).multiply(R[0]));
    dat(1, gnQua(GN_M.b, GN_Q1).multiply(R[1]));
    dat(2, gnQua(GN_M.c, GN_Q1).multiply(R[2]));
    /* mũi giày nằm sát đất khi gót nhấc lên */
    const g = th > 0 ? (F.dat ? th : th * Math.max(0, 1 - F.s * 3)) : 0;
    dat(3, GN_Q1.setFromAxisAngle(GN_V.set(1, 0, 0), -g).premultiply(gnQua(GN_M.c, GN_Q)).multiply(R[3]));
  }
  d && smdTay(X, d);
  gnBui(v, G, B, X.s, dt);
}
