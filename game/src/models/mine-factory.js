/**
 * Mô hình Nhà Máy Khai Thác (nha_khai_thac): sảnh máy rỗng có hai cửa cuốn cao 13 ô (thợ mỏ cao 11 ô, đi lọt từ trong ra), giàn khoan thép
 * với mũi xoắn, băng tải chở quặng qua mái lên hai si-lô, phễu quặng. Cánh cửa là mô hình riêng (cua_kt), phần dựng hình cuốn lên hạ xuống.
 * Khối dựng bằng mã; mặt phủ ảnh như các công trình khác: ảnh ghép ở data/mo_hinh/mohinh10.js (tools/nha_khai_thac/ghep_anh.py),
 * mfArt bên dưới gán mảnh ảnh, chất liệu và bóng khuất. 1 đơn vị mô hình = 7,05 ô bản đồ.
 * Kx() trong monster-models.js gọi hàm này và đưa bộ khối vào. Mặt trước là +z, khung ngắm trong trận nhìn từ phía -x, +z.
 */
/* mảnh ảnh: [ô, x0, y0, x1, y1] tính bằng điểm ảnh trong ô 512x512; ô đánh số 0-5 theo hàng */
const MF_ANH = {
  mai: [0, 0, 0, 512, 512],
  tuongA: [1, 0, 0, 512, 256],
  tuongB: [1, 0, 256, 512, 512],
  cua: [2, 4, 4, 252, 508],
  silo: [2, 260, 4, 508, 508],
  khoang: [3, 2, 2, 254, 254],
  pheu: [3, 262, 6, 506, 250],
  bang: [3, 4, 260, 124, 508],
  ong: [3, 132, 260, 252, 508],
  noc: [3, 264, 264, 504, 504],
  nen: [4, 0, 0, 512, 512],
  may: [5, 0, 0, 512, 256],
  gio: [5, 4, 260, 252, 508],
  giang: [5, 260, 260, 508, 508],
};
/* phủ ảnh cho cả mô hình: mỗi khối một mảnh ảnh theo chất liệu và hướng mặt (userData.anh chọn mảnh, userData.o chọn ô chất liệu) */
function mfArt(T, root, h, tex, q = 0.062, ny = 72) {
  let mat = stoneMat(T, tex, 19),
    /* [ô chất liệu, mảnh cho mặt đứng, mảnh cho mặt trên] */
    K = new Map([
      [h.armor, [2, ["tuongA", "tuongB"], ["mai"]]],
      [h.armor2, [1, ["may", "tuongB"], ["nen", "mai"]]],
      [h.black, [0, ["may"], ["nen"]]],
      [h.steel, [3, ["ong"], ["ong"]]],
      [h.warn, [12, ["nen"], ["nen"]]],
      [h.orange, [5, ["nen"], ["nen"]]],
      [h.cyan, [14, ["may"], ["mai"]]],
      [h.red, [9, ["nen"], ["nen"]]],
      [h.crystal, [10, ["pheu"], ["pheu"]]],
      [h.crystal2, [10, ["pheu"], ["pheu"]]],
      [h.rock, [4, ["nen"], ["nen"]]],
      [h.rock2, [4, ["nen"], ["nen"]]],
    ]),
    AX = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0], [0, 1, 0], [0, -1, 0]],
    /* ngược với phép chiếu trong stoneMat: điểm ảnh trong ô -> toạ độ chiếu */
    inv = [(x, y) => [x, 1 - y, 0], (x, y) => [0, 1 - y, 1 - x], (x, y) => [1 - x, 1 - y, 0], (x, y) => [0, 1 - y, x], (x, y) => [x, 0, y], (x, y) => [x, 0, 1 - y]],
    L = [],
    seed = 7;
  root.updateMatrixWorld(!0);
  root.traverse((m) => m.isMesh && !m.material.transparent && L.push(m));
  /* lưới ô rỗng/đặc để tính bóng khuất */
  let nx = 100,
    nz = 100,
    V = new Uint8Array(nx * ny * nz),
    cell = (x, y, z) => {
      let a = Math.floor(x / q + nx / 2),
        b = Math.floor(y / q),
        c = Math.floor(z / q + nz / 2);
      return a < 0 || b < 0 || c < 0 || a >= nx || b >= ny || c >= nz ? -1 : (c * ny + b) * nx + a;
    },
    W = [];
  for (let m of L) {
    let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    m.material.flatShading && g.computeVertexNormals();
    let P = g.attributes.position,
      p = P.clone().applyMatrix4(m.matrixWorld);
    W.push([m, g, p]);
    for (let i = 0; i < p.count; i += 3) {
      let A = [0, 1, 2].map((j) => [p.getX(i + j), p.getY(i + j), p.getZ(i + j)]),
        n = Math.min(60, Math.ceil(Math.max(Math.hypot(A[0][0] - A[1][0], A[0][1] - A[1][1], A[0][2] - A[1][2]), Math.hypot(A[0][0] - A[2][0], A[0][1] - A[2][1], A[0][2] - A[2][2])) / (q * 0.8)) || 1);
      for (let a = 0; a <= n; a++)
        for (let b = 0; b <= n - a; b++) {
          let u = a / n,
            v = b / n,
            c = cell(...[0, 1, 2].map((k) => A[0][k] + (A[1][k] - A[0][k]) * u + (A[2][k] - A[0][k]) * v));
          c >= 0 && (V[c] = 1);
        }
    }
  }
  let dirs = [];
  for (let i = 0; i < 26; i++) {
    let y = 1 - (2 * (i + 0.5)) / 26,
      r = Math.sqrt(1 - y * y);
    dirs.push([Math.cos(i * 2.39996) * r, y, Math.sin(i * 2.39996) * r]);
  }
  for (let [m, g, p] of W) {
    let [id, side, top] = K.get(m.material) || [1, ["may"], ["nen"]],
      S = m.userData,
      P = g.attributes.position,
      N = g.attributes.normal,
      n = P.count,
      rp = new Float32Array(n * 3),
      rn = new Float32Array(n * 3),
      uv = new Float32Array(n * 2),
      oc = new Float32Array(n),
      wn = N.clone().applyNormalMatrix(new T.Matrix3().getNormalMatrix(m.matrixWorld));
    S.o !== undefined && (id = S.o);
    g.computeBoundingBox();
    let B = g.boundingBox,
      sz = [B.max.x - B.min.x, B.max.y - B.min.y, B.max.z - B.min.z];
    seed = (seed * 16807 + 11) % 2147483647;
    let ro = [(seed % 97) / 97, (seed % 61) / 61];
    for (let i = 0; i < n; i += 3) {
      let e = [0, 0, 0];
      for (let j = 0; j < 3; j++) (e[0] += N.getX(i + j)), (e[1] += N.getY(i + j)), (e[2] += N.getZ(i + j));
      let a = e.map(Math.abs),
        ax = a[1] >= a[0] && a[1] >= a[2] ? 1 : a[0] > a[2] ? 0 : 2,
        up = wn.getY(i) + wn.getY(i + 1) + wn.getY(i + 2) > 2,
        list = S.anh ? [S.anh] : up ? top : side,
        name = S.anh && S.noc && up ? S.noc : list[seed % list.length],
        [tile, x0, y0, x1, y1] = MF_ANH[name],
        /* mảnh có hình trọn vẹn thì phủ kín mặt khối, mảnh vân thì cắt theo cỡ thật (130 điểm ảnh một đơn vị) */
        whole = !!S.anh,
        [ia, ib] = ax === 1 ? [0, 2] : ax === 0 ? [2, 1] : [0, 1],
        cu = whole ? 1 : Math.min(1, Math.max(0.06, (sz[ia] * 130) / (x1 - x0))),
        cv = whole ? 1 : Math.min(1, Math.max(0.06, (sz[ib] * 130) / (y1 - y0)));
      for (let j = i; j < i + 3; j++) {
        let c = [P.getX(j) - B.min.x, P.getY(j) - B.min.y, P.getZ(j) - B.min.z],
          fu = sz[ia] > 1e-6 ? c[ia] / sz[ia] : 0.5,
          fv = sz[ib] > 1e-6 ? c[ib] / sz[ib] : 0.5;
        ax === 1 || (fv = 1 - fv);
        S.xoay && ([fu, fv] = [fv, fu]);
        let X = (x0 + (x1 - x0) * (ro[0] * (1 - cu) + fu * cu)) / 512,
          Y = (y0 + (y1 - y0) * (ro[1] * (1 - cv) + fv * cv)) / 512;
        rp.set(inv[tile](Math.min(0.99, Math.max(0.01, X)), Math.min(0.99, Math.max(0.01, Y))), j * 3);
        rn.set(AX[tile], j * 3);
        uv[j * 2] = ((id % 4) + 0.05 + 0.9 * fu) / 4;
        uv[j * 2 + 1] = ((id >> 2) + 0.05 + 0.9 * fv) / 4;
        /* bóng khuất: bắn 26 tia ngắn, chỉ tính các tia nằm phía ngoài mặt */
        let nX = wn.getX(j),
          nY = wn.getY(j),
          nZ = wn.getZ(j),
          hit = 0,
          all = 0;
        for (let [dx, dy, dz] of dirs) {
          let d = dx * nX + dy * nY + dz * nZ;
          if (d < 0.15) continue;
          all += d;
          for (let k = 2; k < 13; k++) {
            let s = k * q * 1.05,
              y = p.getY(j) + dy * s + nY * q * 0.6;
            if (y < 0) {
              hit += d * (1 - k / 16);
              break;
            }
            let c = cell(p.getX(j) + dx * s + nX * q * 0.6, y, p.getZ(j) + dz * s + nZ * q * 0.6);
            if (c >= 0 && V[c]) {
              hit += d * (1 - k / 16);
              break;
            }
          }
        }
        oc[j] = Math.max(0.12, 1 - 1.15 * (hit / (all || 1)));
      }
    }
    g.setAttribute("restPos", new T.BufferAttribute(rp, 3));
    g.setAttribute("restNormal", new T.BufferAttribute(rn, 3));
    g.setAttribute("uv", new T.BufferAttribute(uv, 2));
    g.setAttribute("occl", new T.BufferAttribute(oc, 1));
    m.geometry = g;
    m.material = mat;
  }
}
function MineKit({ THREE: T, art: AR, V: t, add: f, box: m, cyl: y, ball: b, torus: w, taper: v, rock: N, shard: X, tube: S, joint: G, rig: at, M: h }) {
  const B = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos,
    /* gán mảnh ảnh / ô chất liệu cho một khối */
    P = (anh, k, u) => (Object.assign(k.userData, { anh }, u), k),
    O = (o, k) => ((k.userData.o = o), k);
  /* hai cửa: tâm x, bề rộng, mép trên */
  const CX = [-0.36, 1.26],
    CW = 1.34,
    CT = 1.96;
  function build() {
    let R = new te(),
      D = G(R, "base"),
      TX = -2.02,
      TZ = -0.62,
      A = G(R, "auger", t(TX, 1.5, TZ)),
      L = G(R, "beacon", t(TX, 4.5, TZ)),
      F = G(R, "fan", t(2.36, 1.5, -0.62));
    /* nền mỏng tám cạnh (người đi trên đó nên chỉ cao 0,7 ô), viền sơn cam, bốn trụ đèn ở mép sau và hai bên */
    f(D, y(2.95, 0.5, "y", 8), h.black, t(0, -0.19, 0), [0, B / 16, 0]);
    for (let i = -3; i <= 3; i++)
      for (let k = -3; k <= 3; k++) {
        let x = i * 0.8,
          z = k * 0.8;
        Math.abs(x) + Math.abs(z) < 3.5 && Math.hypot(x, z) < 2.66 && f(D, m(0.78, 0.05, 0.78, 0.012), (i + k) & 1 ? h.armor2 : h.armor, t(x, 0.07, z));
      }
    O(6, f(D, w(2.84, 0.05, "y", 8), h.orange, t(0, 0.08, 0), [0, B / 16, 0]));
    for (let a of [0.4, 2.0, 2.75, 3.6, 4.4, 5.9]) {
      O(12, f(D, m(0.24, 0.5, 0.24, 0.05), h.warn, t(sin(a) * 2.62, 0.32, cos(a) * 2.62), [0, a, 0]));
      O(9, f(D, b(0.08, 8, 6), h.orange, t(sin(a) * 2.62, 0.64, cos(a) * 2.62)));
    }
    /* ---------- sảnh máy rỗng: x từ -1.3 tới 2.2, z từ -1.5 tới 0.76 ---------- */
    let x0 = -1.3,
      x1 = 2.2,
      xc = 0.45,
      zf = 0.76,
      zb = -1.5;
    f(D, m(3.44, 0.04, 2.2, 0.01), h.black, t(xc, 0.1, -0.37));
    P("khoang", f(D, m(3.3, 2.1, 0.06, 0.01), h.black, t(xc, 1.12, zb + 0.16)));
    f(D, m(3.5, 2.36, 0.14, 0.04), h.armor, t(xc, 1.24, zb));
    for (let s of [x0, x1]) f(D, m(0.14, 2.36, 2.24, 0.04), h.armor, t(s, 1.24, -0.37));
    /* cột cửa và đà cửa */
    for (let [q, wd] of [[-1.18, 0.28], [0.45, 0.28], [2.08, 0.28]]) {
      f(D, m(wd, 2.36, 0.3, 0.04), h.armor2, t(q, 1.24, zf));
      O(6, f(D, m(wd + 0.03, 0.34, 0.33, 0.03), h.warn, t(q, 0.3, zf)));
      f(D, y(0.05, 0.05, "z", 8), h.orange, t(q, 1.7, zf + 0.17));
    }
    f(D, m(3.56, 0.46, 0.34, 0.05), h.armor, t(xc, 2.2, zf));
    for (let q of CX) {
      O(8, f(D, m(CW * 0.86, 0.07, 0.07, 0.015), h.cyan, t(q, 2.03, zf + 0.17)));
      f(D, m(CW, 0.16, 0.12, 0.02), h.black, t(q, 2.02, zf - 0.12));
      /* ray và đèn sàn dẫn ra ngoài */
      for (let s of [1, -1]) {
        O(6, f(D, m(0.09, 0.05, 1.7, 0.01), h.warn, t(q + s * CW * 0.52, 0.115, zf + 0.92)));
        O(14, f(D, m(0.035, 0.03, 1.5, 0.004), h.cyan, t(q + s * CW * 0.36, 0.115, zf + 0.9)));
        f(D, m(0.045, 0.03, 2.1, 0.004), h.steel, t(q + s * 0.3, 0.13, -0.4));
      }
      for (let k = 0; k < 5; k++) f(D, m(CW * 0.6, 0.02, 0.09, 0.004), h.steel, t(q, 0.105, zf + 0.3 + k * 0.3));
      /* dốc thoải ở mép nền */
      f(D, m(CW * 1.12, 0.05, 0.5, 0.01), h.black, t(q, 0.04, zf + 1.98), [0.16, 0, 0]);
    }
    /* huy hiệu cuốc chéo giữa hai cửa */
    f(D, w(0.24, 0.04, "z", 20), h.warn, t(0.45, 2.24, zf + 0.2));
    f(D, y(0.22, 0.04, "z", 20), h.black, t(0.45, 2.24, zf + 0.17));
    for (let s of [1, -1]) {
      v(D, t(0.45 - s * 0.14, 2.11, zf + 0.235), t(0.45 + s * 0.13, 2.35, zf + 0.235), 0.018, 0.018, h.steel, 6);
      v(D, t(0.45 + s * 0.04, 2.4, zf + 0.235), t(0.45 + s * 0.2, 2.27, zf + 0.235), 0.027, 0.01, h.orange, 5);
    }
    /* ---------- mái: tấm giáp, khối máy, giếng trời, lan can ---------- */
    P("mai", f(D, m(3.62, 0.16, 2.42, 0.05), h.armor, t(xc, 2.48, -0.37)));
    for (let k = 0; k < 4; k++) {
      let q = -0.82 + k * 0.84;
      f(D, m(0.62, 0.2, 0.52, 0.05), k & 1 ? h.armor : h.armor2, t(q, 2.64, 0.28));
      f(D, m(0.5, 0.05, 0.08, 0.01), h.cyan, t(q, 2.7, 0.56));
    }
    P("gio", f(D, m(0.7, 0.26, 0.62, 0.05), h.armor2, t(1.62, 2.68, -0.5)));
    P("gio", f(D, m(0.7, 0.26, 0.62, 0.05), h.armor2, t(0.82, 2.68, -0.5)));
    for (let k = 0; k < 6; k++) f(D, m(0.06, 0.09, 2.44, 0.012), h.armor2, t(-1.26 + k * 0.684, 2.57, -0.37));
    for (let s of [zf + 0.1, zb - 0.02]) {
      O(12, f(D, m(3.5, 0.035, 0.035, 0.006), h.warn, t(xc, 2.86, s)));
      for (let k = 0; k <= 7; k++) O(12, f(D, m(0.035, 0.3, 0.035, 0.006), h.warn, t(-1.28 + k * 0.494, 2.72, s)));
    }
    for (let q of [1.86, 2.12]) {
      f(D, y(0.12, 0.95, "y", 12), h.black, t(q, 3.0, -1.15));
      f(D, w(0.135, 0.03, "y", 14), h.orange, t(q, 3.44, -1.15));
      f(D, w(0.13, 0.025, "y", 14), h.steel, t(q, 3.1, -1.15));
    }
    /* tường hông trái có cửa gió, tường hông phải có quạt */
    P("gio", f(D, m(0.05, 1.0, 1.0, 0.02), h.armor2, t(x0 - 0.09, 1.3, 0.1)));
    f(D, w(0.36, 0.07, "x", 20), h.armor2, t(2.33, 1.5, -0.62));
    f(D, y(0.33, 0.04, "x", 18), h.black, t(2.3, 1.5, -0.62));
    for (let k = 0; k < 5; k++) {
      let a = (k * B) / 5;
      f(F, m(0.04, 0.27, 0.115, 0.008), h.armor, t(2.36, 1.5 + cos(a) * 0.16, -0.62 + sin(a) * 0.16), [a, 0.5, 0]);
    }
    f(F, b(0.065, 8, 6), h.orange, t(2.39, 1.5, -0.62));
    /* ---------- giàn khoan cao 4,6 ---------- */
    P("tuongA", f(D, m(1.3, 0.5, 1.3, 0.08), h.armor2, t(TX, 0.3, TZ)), { noc: "nen" });
    f(D, w(0.48, 0.08, "y", 20), h.warn, t(TX, 0.58, TZ));
    f(D, w(0.37, 0.035, "y", 20), h.orange, t(TX, 0.63, TZ));
    let leg = (sx, sz, q) => {
        let r = 0.56 - 0.34 * q;
        return t(TX + sx * r, 0.54 + 3.4 * q, TZ + sz * r);
      },
      C4 = [[1, 1], [-1, 1], [-1, -1], [1, -1]],
      Z4 = [0, 0.2, 0.4, 0.6, 0.8, 1];
    for (let [i, k] of C4) v(D, leg(i, k, 0), leg(i, k, 1), 0.066, 0.046, h.warn, 6);
    for (let q of Z4.slice(1, 5)) C4.forEach(([i, k], j) => v(D, leg(i, k, q), leg(...C4[(j + 1) % 4], q), 0.03, 0.03, h.steel, 5));
    for (let j = 0; j < 5; j++)
      C4.forEach(([i, k], n) => ((n + j) % 2 ? v(D, leg(i, k, Z4[j]), leg(...C4[(n + 1) % 4], Z4[j + 1]), 0.02, 0.02, h.steel, 4) : v(D, leg(...C4[(n + 1) % 4], Z4[j]), leg(i, k, Z4[j + 1]), 0.02, 0.02, h.steel, 4)));
    /* sàn đứng giữa giàn, thang */
    f(D, m(1.0, 0.05, 1.0, 0.01), h.armor2, t(TX, 2.24, TZ));
    for (let s of [1, -1]) {
      O(12, f(D, m(1.02, 0.03, 0.03, 0.005), h.warn, t(TX, 2.5, TZ + s * 0.5)));
      O(12, f(D, m(0.03, 0.03, 1.02, 0.005), h.warn, t(TX + s * 0.5, 2.5, TZ)));
      for (let q of [1, -1]) O(12, f(D, m(0.03, 0.28, 0.03, 0.005), h.warn, t(TX + s * 0.5, 2.38, TZ + q * 0.5)));
    }
    P("noc", f(D, m(0.72, 0.2, 0.72, 0.05), h.armor, t(TX, 4.02, TZ)));
    f(D, w(0.19, 0.05, "x", 14), h.steel, t(TX, 4.2, TZ));
    f(D, y(0.03, 0.26, "y", 6), h.black, t(TX, 4.24, TZ));
    O(9, f(L, b(0.1, 10, 8), h.red, t(TX, 4.42, TZ)));
    f(L, m(0.24, 0.07, 0.04, 0.01), h.steel, t(TX, 4.42, TZ + 0.06));
    f(A, y(0.075, 3.1, "y", 8), h.steel, t(TX, 2.0, TZ));
    for (let k = 0; k < 14; k++) {
      let a = k * 0.9,
        p = f(A, y(0.3 - k * 0.005, 0.034, "y", 14), k % 2 ? h.steel : h.armor2, t(TX, 0.62 + k * 0.105, TZ));
      p.rotation.set(0.2 * cos(a), 0, 0.2 * sin(a));
    }
    f(A, y(0.3, 0.42, "y", 10), h.armor, t(TX, 2.9, TZ));
    f(A, w(0.31, 0.035, "y", 18), h.cyan, t(TX, 2.82, TZ));
    f(A, m(0.8, 0.13, 0.13, 0.02), h.black, t(TX, 3.04, TZ));
    f(A, m(0.13, 0.13, 0.8, 0.02), h.black, t(TX, 3.04, TZ));
    /* đất đá và tinh thể quanh hố khoan */
    N(D, t(TX - 0.3, 0.18, TZ + 1.0), t(0.34, 0.24, 0.28), 3, h.rock, 1, 0.26, 0.1);
    N(D, t(TX + 0.3, 0.16, TZ + 1.1), t(0.24, 0.16, 0.2), 7, h.rock2, 1, 0.26, 0.1);
    N(D, t(TX - 0.62, 0.16, TZ + 0.6), t(0.24, 0.2, 0.22), 11, h.rock2, 1, 0.26, 0.1);
    X(D, t(TX - 0.32, 0.3, TZ + 1.0), t(-0.3, 1, 0.25), 0.55, 0.1, h.crystal);
    X(D, t(TX - 0.12, 0.26, TZ + 1.12), t(0.2, 1, 0.45), 0.42, 0.08, h.crystal2);
    X(D, t(TX - 0.6, 0.24, TZ + 0.66), t(-0.5, 1, 0), 0.46, 0.08, h.crystal);
    /* ---------- phễu quặng sau lưng giàn khoan ---------- */
    let hx = -1.32,
      hz = -2.08;
    P("giang", f(D, m(0.66, 1.1, 0.56, 0.03), h.armor2, t(hx, 0.6, hz)));
    P("tuongA", f(D, new Bi(0.98, 0.56, 0.56, 4, 1), h.armor, t(hx, 1.4, hz), [0, Math.PI / 4, 0]));
    f(D, new Bi(1.03, 0.98, 0.1, 4, 1), h.orange, t(hx, 1.7, hz), [0, Math.PI / 4, 0]);
    P("pheu", f(D, m(1.2, 0.05, 1.2, 0.01), h.black, t(hx, 1.71, hz)));
    for (let k = 0; k < 15; k++) {
      let a = k * 2.4,
        r = 0.135 * Math.sqrt(k);
      X(D, t(hx + cos(a) * r, 1.68, hz + sin(a) * r), t(cos(a) * r * 1.1, 1, sin(a) * r * 1.1), 0.72 - 0.56 * r, 0.13 - 0.05 * r, k % 3 ? h.crystal : h.crystal2);
    }
    /* ---------- băng tải từ phễu vắt qua mái ra si-lô ---------- */
    let BX = (q) => -0.86 + 2.3 * q,
      BY = (q) => 2.05 + 1.0 * q,
      BZ = -1.98,
      tilt = Math.atan2(1.0, 2.3),
      len = Math.hypot(2.3, 1.0);
    P("bang", f(D, m(len, 0.08, 0.42, 0.015), h.black, t(BX(0.5), BY(0.5), BZ), [0, 0, tilt]), { xoay: 1 });
    for (let s of [1, -1]) f(D, m(len + 0.04, 0.15, 0.055, 0.01), h.warn, t(BX(0.5), BY(0.5) + 0.03, BZ + s * 0.235), [0, 0, tilt]);
    for (let k = 0; k <= 8; k++) f(D, y(0.042, 0.44, "z", 8), h.steel, t(BX(k / 8), BY(k / 8) + 0.02, BZ));
    for (let q of [0.12, 0.62]) for (let s of [1, -1]) v(D, t(BX(q), 0.1, BZ + s * 0.3), t(BX(q), BY(q), BZ + s * 0.2), 0.045, 0.034, h.steel, 5);
    for (let k = 0; k < 5; k++) {
      let o = G(R, "ore" + k, t(BX(0), BY(0) + 0.12, BZ));
      N(o, t(BX(0), BY(0) + 0.12, BZ), t(0.11, 0.09, 0.11), 21 + k, h.rock, 0, 0.24, 0);
      X(o, t(BX(0) + 0.02, BY(0) + 0.15, BZ + 0.03), t(0.3 - 0.2 * (k % 3), 1, 0.2 * (k % 2)), 0.24, 0.045, k % 2 ? h.crystal2 : h.crystal);
    }
    /* ---------- hai si-lô ---------- */
    for (let [sx, sz, r, H] of [[1.52, -2.12, 0.5, 2.55], [2.42, -1.42, 0.38, 2.1]]) {
      P("silo", f(D, y(r, H, "y", 22), h.armor, t(sx, 0.1 + H / 2, sz)));
      P("noc", f(D, b(r, 20, 10), h.armor, t(sx, 0.1 + H, sz))).scale.set(1, 0.42, 1);
      for (let q of [0.03, 0.97]) f(D, w(r + 0.014, 0.034, "y", 24), q > 0.9 ? h.orange : h.steel, t(sx, 0.1 + H * q, sz));
      f(D, y(r * 0.3, 0.14, "y", 10), h.black, t(sx, 0.14 + H + r * 0.42, sz));
    }
    S(D, [t(2.42, 2.4, -1.42), t(2.3, 2.62, -1.66), t(1.9, 2.8, -1.95), t(1.52, 2.9, -2.12)], 0.06, h.steel);
    S(D, [t(2.42, 0.5, -1.06), t(2.44, 0.6, -0.9), t(2.34, 0.7, -0.75), t(2.2, 0.72, -0.72)], 0.07, h.black);
    /* ---------- xe goòng chở quặng, thùng hàng ở sân ---------- */
    P("tuongB", f(D, m(0.72, 0.34, 0.46, 0.05), h.armor2, t(2.3, 0.38, 0.72), [0, 0.35, 0]));
    P("pheu", f(D, m(0.62, 0.06, 0.38, 0.01), h.black, t(2.3, 0.55, 0.72), [0, 0.35, 0]));
    for (let k = 0; k < 5; k++) X(D, t(2.1 + k * 0.1, 0.54, 0.62 + (k % 3) * 0.09), t(0.4 * sin(k * 2), 1, 0.3 * cos(k * 3)), 0.24, 0.05, k % 2 ? h.crystal : h.crystal2);
    for (let [q, z] of [[2.04, 0.5], [2.04, 0.92], [2.56, 0.5], [2.56, 0.92]]) f(D, y(0.1, 0.07, "z", 12), h.black, t(q, 0.18, z));
    for (let [q, z, a, k] of [[-1.72, 1.22, 0.3, 0], [-1.3, 1.62, -0.2, 1], [-1.86, 0.72, 0.1, 1]]) {
      f(D, m(0.4, 0.32, 0.36, 0.03), k ? h.armor2 : h.warn, t(q, 0.25, z), [0, a, 0]);
      f(D, m(0.42, 0.05, 0.38, 0.01), h.black, t(q, 0.27, z), [0, a, 0]);
    }
    AR && mfArt(T, R, h, AR.tex);
    return at(
      R,
      (J, c, q) => {
        let a = q * B;
        J.auger.rotation.y = -a * 3;
        J.auger.position.y += 0.18 * sin(a * 2) - 0.08;
        J.beacon.rotation.y = a * 2;
        J.fan.rotation.x = a * 4;
        for (let k = 0; k < 5; k++) {
          let s = (q * 2 + k / 5) % 1,
            e = Math.min(1, s * 9, (1 - s) * 9);
          J["ore" + k].position.x += 2.26 * s;
          J["ore" + k].position.y += 0.98 * s;
          J["ore" + k].scale.setScalar(Math.max(0.001, e));
        }
      },
      { idle: 48 },
      4.7
    );
  }
  /* cánh cửa cuốn: treo từ mép trên xuống, phần dựng hình co theo chiều cao khi mở */
  function door() {
    let R = new te(),
      D = G(R, "leaf");
    P("cua", f(D, m(CW, CT - 0.12, 0.07, 0.015), h.armor2, t(0, -(CT - 0.12) / 2, 0)));
    O(6, f(D, m(CW, 0.12, 0.1, 0.015), h.warn, t(0, -(CT - 0.12) + 0.06, 0.01)));
    AR && mfArt(T, R, h, AR.tex);
    return at(R, () => {}, { idle: 2 }, 4.7);
  }
  return { nha_khai_thac: build, cua_kt: door };
}
/* chỗ treo cánh cửa (đơn vị ô bản đồ, so với tâm nhà): [x, y mép trên, z] */
const MF_CUA = [
  [-0.36 * 7.05, 1.98 * 7.05, 0.62 * 7.05],
  [1.26 * 7.05, 1.98 * 7.05, 0.62 * 7.05],
];
