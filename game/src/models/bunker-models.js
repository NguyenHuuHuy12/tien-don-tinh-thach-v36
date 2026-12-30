/**
 * Mô hình tường phòng thủ và Lô Cốt (V45), dựng bằng khối, phủ ảnh dùng chung với Nhà Máy Khai Thác (mfArt).
 *  - tuong: một đoạn tường dài 10 ô, dọc trục x, mặt nhìn ra ±z. Bốn tấm chắn p0…p3 trên một bệ thấp. Kiểu "ha": tấm chắn hạ xuống bệ cho quân ta qua;
 *      "nut", "vo": hư nhẹ và hư nặng. Phần dựng hình co dãn theo chiều dài thật của từng đoạn.
 *  - tuong_tru: cột nối hai đoạn.
 *  - lo_cot: lô cốt tám cạnh, lỗ châu mai quanh thân, tháp súng máy đôi trên nóc xoay theo hướng ngắm.
 * Kx() trong monster-models.js gọi hàm này và đưa bộ khối vào.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const FORT_U = 3; // một đơn vị mô hình tường = 3 ô
const FORT_L = 10; // chiều dài gốc của đoạn tường
function FortKit({ THREE: T, art: AR, V: t, add: f, box: m, cyl: y, ball: b, torus: w, taper: v, joint: G, rig: at, M: h }) {
  const B = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos,
    P = (anh, k, u) => (Object.assign(k.userData, { anh }, u), k),
    O = (o, k) => ((k.userData.o = o), k),
    /* hộp trơn 12 tam giác cho phần khuất hoặc quá mảnh, mắt không thấy cạnh vát: một trận có thể có 80 đoạn tường */
    c0 = (F, A, I) => new T.BoxGeometry(F, A, I),
    /* tam giác xanh của phe ta */
    tri = (D, x, yy, z, r, rx) => {
      O(12, f(D, y(r * 1.3, 0.035, "z", 3), h.warn, t(x, yy, z), rx));
      O(14, f(D, y(r, 0.06, "z", 3), h.cyan, t(x, yy, z), rx));
    };
  function wall() {
    let R = new te(),
      D = G(R, "base"),
      W = 0.835;
    /* bệ thấp, chân choãi hai bên */
    f(D, c0(3.36, 1.6, 0.8), h.black, t(0, -0.6, 0));
    f(D, c0(3.36, 0.4, 0.88), h.black, t(0, 0.1, 0));
    f(D, c0(3.36, 0.1, 0.98), h.armor2, t(0, 0.3, 0));
    for (let s of [1, -1]) O(6, f(D, c0(3.36, 0.05, 0.05), h.warn, t(0, 0.36, s * 0.46)));
    for (let k = 0; k < 4; k++) {
      let x = (k - 1.5) * W,
        p = G(R, "p" + k, t(x, 0.3, 0));
      /* tấm chắn: lõi đen, hai mặt giáp nghiêng vào trong, gờ đứng */
      f(p, c0(W - 0.06, 1.9, 0.3), h.black, t(x, 1.28, 0));
      for (let s of [1, -1]) {
        P(k & 1 ? "tuongB" : "tuongA", f(p, m(W - 0.03, 1.24, 0.13, 0.03), h.armor, t(x, 0.96, s * 0.27), [s * -0.1, 0, 0]));
        P("may", f(p, m(W - 0.1, 0.46, 0.12, 0.03), h.armor2, t(x, 1.93, s * 0.19), [s * -0.16, 0, 0]));
        for (let q of [-1, 1]) f(p, c0(0.08, 1.5, 0.1), h.steel, t(x + q * (W / 2 - 0.09), 1.1, s * 0.33), [s * -0.1, 0, 0]);
        /* lỗ châu mai */
        f(p, c0(W * 0.5, 0.1, 0.06), h.black, t(x, 1.66, s * 0.25));
      }
      /* gờ trên sơn cam */
      O(6, f(p, m(W - 0.02, 0.16, 0.44, 0.03), h.warn, t(x, 2.28, 0)));
      f(p, c0(W * 0.6, 0.1, 0.3), h.armor2, t(x, 2.4, 0));
      if (k === 1) for (let s of [1, -1]) tri(p, x, 1.12, s * 0.355, 0.17, [s * -0.1, 0, 0]);
    }
    AR && mfArt(T, R, h, AR.tex, 0.045, 64);
    return at(
      R,
      (J, c, q) => {
        if (c === "ha") {
          let e = q * q * (3 - 2 * q);
          for (let k = 0; k < 4; k++) J["p" + k].position.y -= 2.02 * e;
        } else if (c === "nut") {
          J.p0.rotation.z += 0.045;
          J.p0.rotation.x += 0.05;
          J.p2.position.y -= 0.16;
          J.p2.rotation.x -= 0.09;
          J.p3.rotation.z -= 0.03;
        } else if (c === "vo") {
          J.p0.rotation.x += 0.3;
          J.p0.position.y -= 0.5;
          J.p1.rotation.z += 0.09;
          J.p1.position.y -= 0.16;
          J.p2.rotation.x -= 0.22;
          J.p2.position.y -= 1.0;
          J.p3.rotation.z -= 0.13;
          J.p3.rotation.x += 0.08;
        }
      },
      { idle: 1, ha: 14, nut: 1, vo: 1 },
      FORT_U / 1.5
    );
  }
  function post() {
    let R = new te(),
      D = G(R, "base");
    f(D, y(0.62, 1.7, "y", 8, 0.62), h.black, t(0, -0.65, 0), [0, B / 16, 0]);
    f(D, y(0.68, 0.3, "y", 8, 0.56), h.black, t(0, 0.2, 0), [0, B / 16, 0]);
    f(D, y(0.46, 2.35, "y", 8, 0.4), h.armor, t(0, 1.4, 0), [0, B / 16, 0]);
    for (let k = 0; k < 4; k++) {
      let a = (k * B) / 4 + B / 8;
      f(D, m(0.14, 1.9, 0.16, 0.03), h.armor2, t(sin(a) * 0.42, 1.15, cos(a) * 0.42), [0, a, 0]);
    }
    f(D, w(0.45, 0.05, "y", 16), h.steel, t(0, 0.72, 0));
    O(5, f(D, y(0.47, 0.13, "y", 8), h.orange, t(0, 2.2, 0), [0, B / 16, 0]));
    f(D, y(0.5, 0.16, "y", 8, 0.4), h.armor2, t(0, 2.6, 0), [0, B / 16, 0]);
    O(14, f(D, y(0.2, 0.12, "y", 10), h.cyan, t(0, 2.72, 0)));
    f(D, y(0.26, 0.06, "y", 10), h.black, t(0, 2.67, 0));
    AR && mfArt(T, R, h, AR.tex, 0.04, 80);
    return at(R, () => {}, { idle: 1 }, FORT_U / 1.5);
  }
  function bunker() {
    let R = new te(),
      D = G(R, "base"),
      I = G(R, "turret", t(0, 2.2, 0)),
      g = G(I, "gun", t(0, 2.52, 0.3)),
      R8 = (k) => (k * B) / 8;
    /* nền và ụ chắn nghiêng quanh chân */
    f(D, y(2.12, 0.5, "y", 8), h.black, t(0, -0.1, 0), [0, B / 16, 0]);
    O(6, f(D, w(2.0, 0.045, "y", 8), h.orange, t(0, 0.17, 0), [0, B / 16, 0]));
    for (let k = 0; k < 8; k++) {
      let a = R8(k),
        c = cos(a),
        s = sin(a),
        door = k === 6;
      /* mặt tường dưới: giáp dày, ngả vào trong */
      P(k & 1 ? "tuongA" : "tuongB", f(D, m(1.42, 1.06, 0.3, 0.05), h.armor, t(s * 1.62, 0.66, c * 1.62), [-0.16, a, 0]));
      f(D, m(1.2, 0.34, 0.42, 0.06), h.armor2, t(s * 1.78, 0.28, c * 1.78), [-0.1, a, 0]);
      /* khe bắn: nền tối lùi vào, hai mép thép, ánh đèn bên trong */
      f(D, m(1.2, 0.34, 0.12, 0.01), h.black, t(s * 1.4, 1.32, c * 1.4), [0, a, 0]);
      door || O(5, f(D, m(0.78, 0.05, 0.05, 0.008), h.orange, t(s * 1.475, 1.24, c * 1.475), [0, a, 0]));
      f(D, m(1.3, 0.09, 0.3, 0.015), h.steel, t(s * 1.56, 1.17, c * 1.56), [0, a, 0]);
      /* cột góc */
      let e = a + B / 16;
      f(D, m(0.3, 1.62, 0.34, 0.05), h.armor2, t(sin(e) * 1.68, 0.86, cos(e) * 1.68), [-0.1, e, 0]);
      O(12, f(D, m(0.2, 0.12, 0.06, 0.01), h.warn, t(sin(e) * 1.83, 0.5, cos(e) * 1.83), [-0.1, e, 0]));
      if (door) {
        /* cửa sau */
        f(D, m(0.72, 1.2, 0.2, 0.04), h.black, t(s * 1.76, 0.72, c * 1.76), [0, a, 0]);
        P("cua", f(D, m(0.56, 1.02, 0.12, 0.02), h.armor2, t(s * 1.86, 0.68, c * 1.86), [0, a, 0]));
        O(6, f(D, m(0.76, 0.1, 0.26, 0.02), h.warn, t(s * 1.8, 1.34, c * 1.8), [0, a, 0]));
      }
    }
    /* mái dày chìa ra che khe bắn */
    P("mai", f(D, y(1.98, 0.3, "y", 8, 1.84), h.armor, t(0, 1.64, 0), [0, B / 16, 0]));
    O(6, f(D, y(2.0, 0.07, "y", 8), h.warn, t(0, 1.5, 0), [0, B / 16, 0]));
    f(D, y(1.5, 0.24, "y", 8, 1.1), h.armor2, t(0, 1.9, 0), [0, B / 16, 0]);
    for (let k = 0; k < 8; k += 2) {
      let e = R8(k) + B / 16;
      f(D, m(0.34, 0.12, 0.5, 0.03), h.armor2, t(sin(e) * 1.45, 1.84, cos(e) * 1.45), [0.12, e, 0]);
    }
    /* tam giác xanh trên mái, phía trước */
    for (let a of [R8(1), R8(5)]) {
      O(12, f(D, y(0.36, 0.05, "y", 3), h.warn, t(sin(a) * 1.44, 1.86, cos(a) * 1.44), [0.1 * cos(a), a, -0.1 * sin(a)]));
      O(14, f(D, y(0.27, 0.08, "y", 3), h.cyan, t(sin(a) * 1.44, 1.87, cos(a) * 1.44), [0.1 * cos(a), a, -0.1 * sin(a)]));
    }
    /* ống thông hơi, ăng-ten */
    f(D, y(0.12, 0.34, "y", 10), h.steel, t(-1.05, 1.98, -0.75));
    f(D, y(0.17, 0.08, "y", 10), h.armor2, t(-1.05, 2.18, -0.75));
    f(D, y(0.018, 1.3, "y", 5), h.steel, t(1.05, 2.5, -0.85));
    O(9, f(D, b(0.05, 8, 6), h.red, t(1.05, 3.16, -0.85)));
    /* tháp súng máy đôi */
    f(D, y(0.62, 0.16, "y", 14), h.black, t(0, 2.08, 0));
    f(D, w(0.62, 0.04, "y", 18), h.steel, t(0, 2.14, 0));
    P("may", f(I, y(0.58, 0.5, "y", 10, 0.44), h.armor, t(0, 2.42, 0)));
    f(I, m(0.5, 0.2, 0.44, 0.05), h.armor2, t(0, 2.72, -0.16));
    O(5, f(I, m(0.3, 0.06, 0.05, 0.01), h.orange, t(0, 2.78, 0.08)));
    for (let s of [1, -1]) {
      f(I, m(0.16, 0.44, 0.66, 0.05), h.armor2, t(s * 0.52, 2.5, 0.06));
      f(g, y(0.085, 0.5, "z", 10), h.black, t(s * 0.2, 2.52, 0.62));
      f(g, y(0.05, 1.1, "z", 8), h.steel, t(s * 0.2, 2.52, 1.1));
      f(g, y(0.075, 0.2, "z", 8), h.black, t(s * 0.2, 2.52, 1.66));
    }
    f(g, m(0.62, 0.34, 0.3, 0.05), h.armor, t(0, 2.52, 0.44));
    f(I, m(0.34, 0.3, 0.3, 0.04), h.warn, t(0.0, 2.42, -0.52));
    AR && mfArt(T, R, h, AR.tex, 0.05, 72);
    return at(
      R,
      (J, c, q) => {
        if (c === "fire") {
          let e = q < 0.3 ? q / 0.3 : (1 - q) / 0.7;
          J.gun.position.z -= 0.16 * e;
        }
      },
      { idle: 1, fire: 6 },
      2.8,
      { aim: ["turret", "gun"], pivot: t(0, 0, 0) }
    );
  }
  /* ba thùng quặng hở nắp trên sàn xe viện trợ (render/xe-cho.js): dài dọc trục z, đáy ở y = 0 */
  function crate() {
    let R = new te(),
      D = G(R, "base");
    for (let k = -1; k <= 1; k++) {
      let z = k * 1.36;
      f(D, c0(2.5, 0.12, 1.16), h.black, t(0, 0.1, z));
      /* bốn vách, lòng tối */
      for (let s of [1, -1]) {
        P(k ? "tuongA" : "tuongB", f(D, m(0.12, 0.98, 1.2, 0.03), h.armor, t(s * 1.3, 0.56, z), [0, 0, s * -0.05]));
        P("may", f(D, m(2.52, 0.98, 0.1, 0.03), h.armor2, t(0, 0.56, z + s * 0.57)));
        f(D, c0(2.36, 0.8, 0.03), h.black, t(0, 0.6, z + s * 0.5));
        f(D, c0(0.03, 0.8, 0.96), h.black, t(s * 1.2, 0.6, z));
        /* gờ miệng sơn cam, đai thép, đèn nhỏ */
        O(6, f(D, c0(0.18, 0.1, 1.26), h.warn, t(s * 1.33, 1.07, z)));
        O(6, f(D, c0(2.72, 0.1, 0.14), h.warn, t(0, 1.07, z + s * 0.58)));
        for (let q of [-1, 1]) f(D, m(0.16, 1.06, 0.16, 0.03), h.steel, t(s * 1.34, 0.54, z + q * 0.54));
        O(14, f(D, c0(0.05, 0.07, 0.5), h.cyan, t(s * 1.385, 0.78, z)));
      }
    }
    AR && mfArt(T, R, h, AR.tex, 0.05, 40);
    return at(R, () => {}, { idle: 1 }, FORT_U / 1.5);
  }
  return { tuong: wall, tuong_tru: post, lo_cot: bunker, thung_xe: crate };
}
