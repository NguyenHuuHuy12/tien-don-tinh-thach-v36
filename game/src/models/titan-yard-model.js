/**
 * Mô hình Nhà Máy Lắp Ráp Titan (nha_titan) và các bộ phận chuyển động của nó:
 *  - nha_titan: sân lắp ráp hở mặt trước, lòng rộng 57 ô, cao 70 ô (T-35 rộng 50 ô, cao 66 ô nên đứng lọt và đi thẳng ra được);
 *    lưng là khối nhà máy sáu tầng, hai bên là bốn trụ giàn thép đỡ đường ray cẩu, giữa sân là bàn xoay;
 *  - titan_cau: cầu trục chạy dọc ray trên đỉnh, móc cẩu lên xuống;
 *  - titan_tay: tay máy hàn bám trụ giàn, phần dựng hình cho nó leo theo mức đang lắp;
 *  - titan_cua: cánh cổng thấp trước sân, trượt sang hai bên khi Titan bước ra.
 * Chất liệu và ảnh phủ dùng chung với Nhà Máy Khai Thác (mfArt trong models/mine-factory.js). 1 đơn vị mô hình = 8 ô bản đồ, mặt trước là +z.
 */
const TY_U = 8;
function YardKit({ THREE: T, art: AR, V: t, add: f, box: m, cyl: y, ball: b, torus: w, taper: v, tube: S, joint: G, rig: at, M: h }) {
  const B = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos,
    P = (anh, k, u) => (Object.assign(k.userData, { anh }, u), k),
    O = (o, k) => ((k.userData.o = o), k),
    SC = TY_U / 1.5;
  /* trụ giàn thép vuông cạnh 2a, từ y0 tới y1 */
  function mast(D, x, z, a, y0, y1, n) {
    let C = [[1, 1], [-1, 1], [-1, -1], [1, -1]],
      at_ = (i, q) => t(x + C[i][0] * a, y0 + (y1 - y0) * q, z + C[i][1] * a);
    for (let i = 0; i < 4; i++) f(D, m(0.11, y1 - y0, 0.11, 0.015), h.armor2, t(x + C[i][0] * a, (y0 + y1) / 2, z + C[i][1] * a));
    for (let j = 0; j <= n; j++)
      for (let i = 0; i < 4; i++) {
        v(D, at_(i, j / n), at_((i + 1) % 4, j / n), 0.034, 0.034, h.steel, 5);
        j < n && ((i + j) % 2 ? v(D, at_(i, j / n), at_((i + 1) % 4, (j + 1) / n), 0.022, 0.022, h.warn, 4) : v(D, at_((i + 1) % 4, j / n), at_(i, (j + 1) / n), 0.022, 0.022, h.warn, 4));
      }
  }
  /* lan can vàng quanh một sàn */
  function rail(D, x, yy, z, W, L) {
    for (let s of [1, -1]) {
      O(12, f(D, m(W, 0.03, 0.03, 0.005), h.warn, t(x, yy + 0.2, z + (s * L) / 2)));
      O(12, f(D, m(0.03, 0.03, L, 0.005), h.warn, t(x + (s * W) / 2, yy + 0.2, z)));
      for (let q of [1, -1]) O(12, f(D, m(0.03, 0.22, 0.03, 0.005), h.warn, t(x + (s * W) / 2, yy + 0.1, z + (q * L) / 2)));
    }
  }
  function build() {
    let R = new te(),
      D = G(R, "base"),
      F1 = G(R, "fan1", t(-1.35, 6.42, -3.35)),
      F2 = G(R, "fan2", t(1.35, 6.42, -3.35)),
      K = G(R, "table", t(0, 0.05, 0)),
      L = G(R, "beacon", t(0, 7.5, -3.3));
    /* ---------- nền: tấm thép ghép, mỏng 0,5 ô vì Titan bước trên đó ---------- */
    f(D, y(4.72, 0.6, "y", 8), h.black, t(0, -0.27, 0), [0, B / 16, 0]);
    for (let i = -5; i <= 5; i++)
      for (let k = -5; k <= 5; k++) {
        let x = i * 0.84,
          z = k * 0.84;
        Math.abs(x) + Math.abs(z) < 5.75 && Math.max(Math.abs(x), Math.abs(z)) < 4.21 && Math.hypot(x, z) > 2.2 && f(D, m(0.82, 0.05, 0.82, 0.012), (i + k) & 1 ? h.armor2 : h.armor, t(x, 0.035, z));
      }
    for (let k = 0; k < 8; k++) {
      let a = ((k + 0.5) * B) / 8 + B / 16;
      k !== 7 && O(5, f(D, m(0.3, 0.16, 0.3, 0.03), h.orange, t(sin(a) * 4.5, 0.1, cos(a) * 4.5), [0, a, 0]));
    }
    /* đường ra: hai dải vạch vàng đen, mũi tên, đèn dẫn */
    for (let s of [1, -1]) {
      for (let k = 0; k < 10; k++) O(6, f(D, m(0.26, 0.04, 0.4, 0.01), h.warn, t(s * 3.3, 0.075, 0.1 + k * 0.43)));
      for (let k = 0; k < 6; k++) O(8, f(D, m(0.07, 0.05, 0.22, 0.01), h.cyan, t(s * 2.95, 0.08, 1.2 + k * 0.5)));
      /* ba mũi tên chỉ lối ra */
      for (let k = 0; k < 3; k++) O(8, f(D, m(0.09, 0.03, 0.62, 0.01), h.cyan, t(s * 0.21, 0.075, 2.75 + k * 0.42), [0, s * -0.72, 0]));
    }
    /* ---------- bàn xoay đỡ Titan ---------- */
    P("noc", f(K, y(2.35, 0.06, "y", 40), h.armor, t(0, 0.05, 0)));
    O(6, f(K, w(2.36, 0.045, "y", 48), h.warn, t(0, 0.07, 0)));
    O(8, f(K, w(1.72, 0.022, "y", 48), h.cyan, t(0, 0.085, 0)));
    for (let k = 0; k < 12; k++) {
      let a = (k * B) / 12;
      f(K, m(0.16, 0.05, 0.42, 0.015), k % 3 ? h.armor2 : h.orange, t(sin(a) * 2.04, 0.085, cos(a) * 2.04), [0, a, 0]);
    }
    for (let s of [1, -1]) f(K, m(0.72, 0.05, 1.3, 0.02), h.black, t(s * 0.92, 0.085, 0.15));
    /* ---------- lưng: khối nhà máy sáu tầng ---------- */
    let zb = -3.42;
    P("tuongA", f(D, m(4.3, 2.0, 1.36, 0.08), h.armor, t(0, 1.05, zb)));
    P("tuongB", f(D, m(4.1, 2.0, 1.2, 0.08), h.armor, t(0, 3.05, zb)));
    P("tuongA", f(D, m(3.9, 2.0, 1.1, 0.08), h.armor, t(0, 5.05, zb)));
    for (let [yy, W] of [[0.12, 4.5], [2.06, 4.44], [4.06, 4.24], [6.06, 4.04]]) f(D, m(W, 0.18, 1.5, 0.04), h.armor2, t(0, yy + 0.02, zb));
    P("mai", f(D, m(3.96, 0.12, 1.24, 0.03), h.armor, t(0, 6.18, zb)));
    /* ngách giữa: nhìn vào trong xưởng, hai dải đèn đứng */
    P("khoang", f(D, m(1.7, 1.75, 0.06, 0.01), h.black, t(0, 1.12, zb + 0.7)));
    P("khoang", f(D, m(1.7, 1.6, 0.06, 0.01), h.black, t(0, 3.06, zb + 0.62)));
    P("cua", f(D, m(1.7, 1.6, 0.06, 0.01), h.armor2, t(0, 5.02, zb + 0.57)));
    for (let s of [1, -1]) {
      f(D, m(0.24, 6.0, 0.36, 0.04), h.armor2, t(s * 1.02, 3.1, zb + 0.6));
      for (let k = 0; k < 9; k++) O(14, f(D, m(0.07, 0.42, 0.05, 0.01), h.cyan, t(s * 1.02, 0.6 + k * 0.62, zb + 0.79)));
      f(D, m(0.22, 6.0, 0.3, 0.04), h.armor2, t(s * 1.94, 3.1, zb + 0.55));
      for (let k = 0; k < 3; k++) O(6, f(D, m(0.27, 0.3, 0.34, 0.03), h.warn, t(s * 1.94, 0.34 + k * 2.0, zb + 0.56)));
      /* ống dẫn chạy dọc */
      for (let q of [1.3, 1.46, 1.62]) {
        f(D, y(0.055, 5.6, "y", 10), q === 1.46 ? h.steel : h.black, t(s * q, 3.0, zb + 0.72));
        for (let k = 0; k < 4; k++) f(D, w(0.07, 0.022, "y", 12), h.orange, t(s * q, 0.9 + k * 1.5, zb + 0.72));
      }
      /* cánh xiên hai bên lưng */
      P(s > 0 ? "tuongB" : "tuongA", f(D, m(1.7, 4.1, 0.9, 0.06), h.armor, t(s * 2.98, 2.1, -2.82), [0, -s * 0.785, 0]));
      f(D, m(1.8, 0.16, 1.0, 0.04), h.armor2, t(s * 2.98, 4.2, -2.82), [0, -s * 0.785, 0]);
      f(D, m(1.8, 0.16, 1.0, 0.04), h.armor2, t(s * 2.98, 2.1, -2.82), [0, -s * 0.785, 0]);
      for (let k = 0; k < 3; k++) O(k === 1 ? 8 : 14, f(D, m(0.9, 0.09, 0.05, 0.01), h.cyan, t(s * 2.64, 1.0 + k * 1.2, -2.48), [0, -s * 0.785, 0]));
      P("silo", f(D, y(0.36, 2.0, "y", 20), h.armor, t(s * 2.72, 5.2, -3.0)));
      P("noc", f(D, b(0.36, 18, 10), h.armor, t(s * 2.72, 6.2, -3.0))).scale.set(1, 0.4, 1);
      f(D, w(0.375, 0.03, "y", 22), h.orange, t(s * 2.72, 6.1, -3.0));
      S(D, [t(s * 2.72, 6.3, -3.0), t(s * 2.5, 6.55, -3.1), t(s * 2.1, 6.5, -3.2), t(s * 1.85, 6.3, -3.3)], 0.055, h.steel);
      /* quạt gió trên nóc */
      let F = s < 0 ? F1 : F2;
      f(D, y(0.52, 0.2, "y", 24), h.black, t(s * 1.35, 6.3, -3.35));
      f(D, w(0.52, 0.06, "y", 24), h.armor2, t(s * 1.35, 6.42, -3.35));
      for (let k = 0; k < 6; k++) {
        let a = (k * B) / 6;
        f(F, m(0.14, 0.02, 0.4, 0.006), h.armor, t(s * 1.35 + sin(a) * 0.24, 6.42, -3.35 + cos(a) * 0.24), [0, a, 0.35]);
      }
      f(F, y(0.08, 0.06, "y", 10), h.orange, t(s * 1.35, 6.44, -3.35));
    }
    /* phòng điều khiển trên nóc, cột đèn báo */
    P("may", f(D, m(1.1, 0.56, 0.8, 0.06), h.armor, t(0, 6.52, -3.3)));
    for (let k = 0; k < 4; k++) O(8, f(D, m(0.2, 0.16, 0.04, 0.008), h.cyan, t(-0.36 + k * 0.24, 6.6, -2.89)));
    f(D, m(1.22, 0.08, 0.92, 0.02), h.armor2, t(0, 6.84, -3.3));
    f(D, y(0.035, 0.7, "y", 6), h.steel, t(0, 7.15, -3.3));
    O(9, f(L, b(0.11, 10, 8), h.red, t(0, 7.52, -3.3)));
    f(L, m(0.26, 0.07, 0.04, 0.01), h.steel, t(0, 7.52, -3.24));
    /* ---------- bốn trụ giàn đỡ ray cẩu ---------- */
    let Y1 = 8.55;
    for (let sx of [1, -1])
      for (let sz of [-1.62, 1.62]) {
        let x = sx * 3.98;
        P("tuongA", f(D, m(0.92, 0.5, 0.92, 0.06), h.armor2, t(x, 0.28, sz)), { noc: "nen" });
        O(6, f(D, m(0.96, 0.13, 0.96, 0.03), h.warn, t(x, 0.52, sz)));
        mast(D, x, sz, 0.27, 0.5, Y1, 11);
        for (let q of [2.7, 5.1, 7.4]) {
          f(D, m(0.86, 0.05, 0.86, 0.01), h.armor2, t(x, q, sz));
          rail(D, x, q, sz, 0.84, 0.84);
        }
        for (let q of [3.4, 6.0]) {
          f(D, m(0.14, 0.22, 0.26, 0.03), h.black, t(x - sx * 0.4, q, sz));
          O(8, f(D, m(0.04, 0.15, 0.19, 0.01), h.cyan, t(x - sx * 0.49, q, sz)));
        }
      }
    for (let sx of [1, -1]) {
      f(D, m(0.24, 0.3, 5.4, 0.04), h.armor, t(sx * 3.98, Y1 + 0.12, -0.5));
      O(6, f(D, m(0.27, 0.1, 5.42, 0.02), h.warn, t(sx * 3.98, Y1 - 0.05, -0.5)));
      f(D, m(0.08, 0.06, 5.3, 0.01), h.steel, t(sx * 3.98, Y1 + 0.3, -0.5));
      O(9, f(D, b(0.09, 10, 8), h.red, t(sx * 3.98, Y1 + 0.36, 2.16)));
      /* chống xiên vào lưng nhà máy */
      v(D, t(sx * 3.98, Y1, -3.1), t(sx * 2.3, 6.1, -3.4), 0.09, 0.09, h.armor2, 8);
      v(D, t(sx * 3.98, 5.1, -1.9), t(sx * 3.4, 4.2, -2.6), 0.07, 0.07, h.steel, 8);
    }
    f(D, m(8.2, 0.26, 0.26, 0.04), h.armor, t(0, Y1 + 0.1, -3.1));
    /* ---------- bên phải: cụm máy phát, bên trái: giá để nòng pháo và thùng hàng ---------- */
    P("may", f(D, m(0.8, 1.5, 2.0, 0.06), h.armor, t(4.02, 0.85, 0)));
    P("gio", f(D, m(0.05, 0.9, 1.2, 0.02), h.armor2, t(3.6, 0.9, 0)));
    f(D, m(0.86, 0.1, 2.06, 0.03), h.armor2, t(4.02, 1.62, 0));
    for (let k = 0; k < 3; k++) f(D, y(0.15, 0.4, "y", 12), h.black, t(4.02, 1.85, -0.6 + k * 0.6)), f(D, w(0.16, 0.03, "y", 14), h.orange, t(4.02, 2.03, -0.6 + k * 0.6));
    for (let k = 0; k < 3; k++) {
      f(D, y(0.12, 1.9, "z", 14), k === 1 ? h.steel : h.armor2, t(-4.0 + (k - 1) * 0.28, 0.42 + (k === 1 ? 0.24 : 0), 0));
      f(D, w(0.13, 0.03, "z", 14), h.orange, t(-4.0 + (k - 1) * 0.28, 0.42 + (k === 1 ? 0.24 : 0), 0.7));
    }
    for (let s of [1, -1]) f(D, m(0.86, 0.3, 0.14, 0.02), h.warn, t(-4.0, 0.2, s * 0.7));
    for (let [x, z, a, k] of [[-3.4, 3.1, 0.3, 0], [-3.1, 2.7, -0.2, 1], [-3.62, 2.66, 0.1, 1], [3.5, 2.86, 0.2, 0], [3.2, 3.24, -0.3, 1]]) {
      f(D, m(0.42, 0.34, 0.38, 0.03), k ? h.armor2 : h.warn, t(x, 0.22, z), [0, a, 0]);
      f(D, m(0.44, 0.05, 0.4, 0.01), h.black, t(x, 0.24, z), [0, a, 0]);
    }
    AR && mfArt(T, R, h, AR.tex, 0.1, 100);
    return at(
      R,
      (J, c, q) => {
        let a = q * B;
        J.fan1.rotation.y = a * 5;
        J.fan2.rotation.y = -a * 5;
        J.beacon.rotation.y = a * 2;
      },
      { idle: 48 },
      SC
    );
  }
  /* cầu trục: dầm ngang, xe con chạy ngang, móc cẩu */
  function crane() {
    let R = new te(),
      D = G(R, "beam"),
      C = G(R, "car", t(0, 0, 0)),
      H = G(R, "hook", t(0, 0, 0));
    for (let s of [1, -1]) {
      f(D, m(8.1, 0.3, 0.1, 0.02), h.armor, t(0, 0.1, s * 0.2));
      O(6, f(D, m(8.1, 0.08, 0.12, 0.01), h.warn, t(0, -0.08, s * 0.2)));
      P("may", f(D, m(0.5, 0.4, 0.9, 0.05), h.armor2, t(s * 3.98, 0.08, 0)));
      O(8, f(D, m(0.1, 0.1, 0.6, 0.02), h.cyan, t(s * 3.7, -0.12, 0)));
    }
    for (let k = 0; k < 13; k++) f(D, m(0.06, 0.06, 0.4, 0.01), h.steel, t(-3.6 + k * 0.6, 0.12, 0));
    P("may", f(C, m(0.7, 0.42, 0.72, 0.06), h.armor2, t(0, 0.42, 0)));
    f(C, y(0.17, 0.6, "x", 14), h.orange, t(0, 0.4, 0));
    O(9, f(C, b(0.07, 8, 6), h.red, t(0.24, 0.68, 0.2)));
    for (let s of [1, -1]) f(C, y(0.022, 1.0, "y", 6), h.steel, t(s * 0.12, -0.42, 0));
    f(H, m(0.36, 0.26, 0.26, 0.04), h.warn, t(0, -0.95, 0));
    for (let s of [1, -1]) f(H, y(0.02, 0.7, "y", 6), h.steel, t(s * 0.12, -0.5, 0));
    f(H, w(0.15, 0.045, "z", 16), h.steel, t(0, -1.2, 0));
    AR && mfArt(T, R, h, AR.tex, 0.1, 100);
    return at(
      R,
      (J, c, q) => {
        let a = q * B,
          x = 1.9 * sin(a);
        J.car.position.x += x;
        J.hook.position.x += x;
        J.hook.position.y -= 0.35 * (0.5 - 0.5 * cos(a * 2));
      },
      { idle: 96 },
      SC
    );
  }
  /* tay máy hàn: gốc bám trụ ở (0,0,0), vươn về phía +z */
  function arm() {
    let R = new te(),
      D = G(R, "seat"),
      A = G(R, "upper", t(0, 0, 0.3)),
      E = G(A, "fore", t(0, 0.42, 1.12)),
      Q = G(E, "torch", t(0, -0.3, 2.28));
    P("may", f(D, m(0.76, 0.62, 0.5, 0.05), h.armor, t(0, 0, 0)));
    O(6, f(D, m(0.8, 0.12, 0.54, 0.02), h.warn, t(0, -0.3, 0)));
    f(A, y(0.2, 0.5, "x", 16), h.orange, t(0, 0, 0.3));
    for (let s of [1, -1]) v(A, t(s * 0.15, 0, 0.3), t(s * 0.12, 0.42, 1.12), 0.1, 0.075, h.armor2, 8);
    v(A, t(0, 0.14, 0.4), t(0, 0.52, 1.02), 0.045, 0.045, h.steel, 8);
    f(E, y(0.16, 0.42, "x", 16), h.orange, t(0, 0.42, 1.12));
    v(E, t(0, 0.42, 1.12), t(0, -0.3, 2.28), 0.1, 0.06, h.armor, 8);
    v(E, t(0, 0.56, 1.2), t(0, -0.08, 2.1), 0.03, 0.03, h.black, 6);
    f(Q, b(0.09, 10, 8), h.steel, t(0, -0.3, 2.28));
    v(Q, t(0, -0.3, 2.28), t(0, -0.38, 2.62), 0.045, 0.02, h.black, 8);
    O(8, f(Q, b(0.045, 8, 6), h.cyan, t(0, -0.385, 2.64)));
    AR && mfArt(T, R, h, AR.tex, 0.1, 60);
    return at(
      R,
      (J, c, q) => {
        let a = q * B;
        if (c === "work") {
          J.upper.rotation.set(0.16 * sin(a), 0.3 * sin(a * 2), 0);
          J.fore.rotation.set(-0.2 * sin(a * 1 + 0.7), 0.16 * cos(a * 3), 0);
          J.torch.rotation.x = 0.4 * sin(a * 2 + 1);
        } else {
          /* nghỉ: gập tay lên cao, không chắn đường Titan */
          J.upper.rotation.set(-1.05, 0, 0);
          J.fore.rotation.set(2.2 + 0.02 * sin(a), 0, 0);
        }
      },
      { idle: 24, work: 96 },
      SC
    );
  }
  /* cánh cổng thấp */
  function gate() {
    let R = new te(),
      D = G(R, "leaf");
    P("tuongB", f(D, m(2.9, 0.86, 0.16, 0.03), h.armor, t(0, 0.52, 0)));
    O(6, f(D, m(2.92, 0.2, 0.2, 0.02), h.warn, t(0, 0.98, 0)));
    O(6, f(D, m(2.92, 0.14, 0.2, 0.02), h.warn, t(0, 0.12, 0)));
    for (let k = 0; k < 4; k++) f(D, m(0.12, 0.96, 0.22, 0.02), h.armor2, t(-1.32 + k * 0.88, 0.54, 0));
    for (let k = 0; k < 3; k++) O(9, f(D, m(0.3, 0.06, 0.04, 0.008), h.orange, t(-0.88 + k * 0.88, 0.72, 0.1)));
    AR && mfArt(T, R, h, AR.tex, 0.1, 60);
    return at(R, () => {}, { idle: 2 }, SC);
  }
  return { nha_titan: build, titan_cau: crane, titan_tay: arm, titan_cua: gate };
}
/* vị trí các bộ phận chuyển động trong sân (đơn vị ô bản đồ, so với tâm nhà) */
const TY_P = {
  cauY: 8.98 * TY_U, // độ cao cầu trục
  cauZ: [-2.6 * TY_U, 1.4 * TY_U], // cầu trục chạy trong khoảng này
  tay: [[3.98, 1.62], [-3.98, 1.62], [3.98, -1.62], [-3.98, -1.62]].map(([x, z]) => [x * TY_U, z * TY_U]),
  cong: 4.0 * TY_U, // cổng trước
  san: 0.8, // mặt bàn xoay cao hơn đất
};
