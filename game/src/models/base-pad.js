/**
 * Bệ đáp Siêu Căn Cứ: nền thép mười sáu cạnh, vòng tấm giáp, vạch vàng đen, dải đèn xanh, bốn càng giữ, đường ống ra hai cụm máy.
 * Mỗi khu có một bệ (SUP.pads). Khi căn cứ đứng trên thì chỉ thấy vành ngoài; khi còn trống thì thấy cả dấu đáp ở giữa.
 * Dựng bằng cùng bộ khối với các công trình khác, gộp thành một lưới tĩnh. Đơn vị: 1 = 2 ô bản đồ; căn cứ bán kính 18, bệ 21,4.
 */
function PadKit({ V: t, add: f, box: m, cyl: y, ball: b, torus: w, taper: v, tube: S, M: h }) {
  const B = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos;
  let F = new te(),
    add = (geo, mat, p, rot) => f(F, geo, mat, p, rot),
    at = (r, a, hh = 0) => t(sin(a) * r, hh, cos(a) * r);
  /* nền ba bậc, mép vát */
  add(new Bi(21, 21.6, 0.16, 16), h.black, t(0, 0.02, 0), [0, B / 32, 0]);
  add(new Bi(20.4, 20.9, 0.16, 16), h.armor2, t(0, 0.12, 0), [0, B / 32, 0]);
  add(new Bi(17.9, 18.1, 0.1, 32), h.black, t(0, 0.2, 0));
  /* vòng tấm giáp giữa chân căn cứ và mép bệ */
  for (let k = 0; k < 32; k++) {
    let a = ((k + 0.5) * B) / 32,
      z = k % 4 === 0 ? 0.16 : k % 2 ? 0.1 : 0.12;
    add(m(3.42, z, 1.72, 0.05), k % 2 ? h.armor : h.armor2, at(19.2, a, 0.2), [0, a, 0]);
    k % 2 && add(m(2.3, 0.03, 0.16, 0.01), h.black, at(19.35, a, 0.262), [0, a, 0]);
    for (let s of [1, -1]) add(y(0.07, 0.05, "y", 8), h.steel, at(18.6, a + s * 0.07, 0.27));
  }
  /* vạch vàng đen quanh mép */
  for (let k = 0; k < 96; k++) {
    let a = (k * B) / 96;
    add(m(0.74, 0.06, 0.42, 0.01), k % 2 ? h.warn : h.black, at(20.36, a, 0.215), [0, a + 0.42, 0]);
  }
  /* dải đèn: một vòng sát chân căn cứ, một vòng mép ngoài */
  add(w(18.12, 0.07, "y", 96), h.cyan, t(0, 0.27, 0));
  add(w(20.82, 0.045, "y", 96), h.cyan, t(0, 0.2, 0));
  /* mười sáu cột đèn */
  for (let k = 0; k < 16; k++) {
    let a = ((k + 0.5) * B) / 16,
      big = k % 4 === 0;
    add(y(0.24, 0.2, "y", 8), h.armor2, at(20.75, a, 0.26));
    add(y(0.1, big ? 1.5 : 0.8, "y", 8), h.steel, at(20.75, a, big ? 1 : 0.65));
    add(b(big ? 0.2 : 0.14, 10, 8), big ? h.orange : h.cyan, at(20.75, a, big ? 1.82 : 1.1));
    big && add(w(0.27, 0.04, "y", 14), h.warn, at(20.75, a, 1.5));
  }
  /* bốn càng giữ căn cứ ở bốn góc chéo */
  for (let k = 0; k < 4; k++) {
    let a = B / 8 + (k * B) / 4;
    add(m(2.3, 0.62, 1.5, 0.12), h.armor, at(19.5, a, 0.52), [0, a, 0]);
    add(m(1.7, 0.42, 1.1, 0.1), h.armor2, at(19.2, a, 0.98), [-0.25, a, 0]);
    add(m(1.1, 0.34, 1.25, 0.08), h.warn, at(18.45, a, 1.2), [0.3, a, 0]);
    for (let s of [1, -1]) {
      let u = t(cos(a) * s * 0.72, 0, -sin(a) * s * 0.72);
      v(F, at(20.1, a, 0.6).add(u), at(18.6, a, 1.25).add(u), 0.13, 0.09, h.steel, 8);
      add(m(0.12, 0.1, 0.9, 0.02), h.cyan, at(19.75, a, 0.86).add(u), [0, a, 0]);
    }
  }
  /* hai cụm máy ở mép bắc và nam, ống dẫn vào chân căn cứ */
  for (let a of [Math.PI, 0]) {
    let q = (x, hh, r) => at(r, a, hh).add(t(cos(a) * x, 0, -sin(a) * x));
    add(m(2.5, 0.95, 1.05, 0.12), h.armor2, q(0, 0.72, 20.1), [0, a, 0]);
    add(m(2.1, 0.12, 0.8, 0.03), h.warn, q(0, 1.24, 20.1), [0, a, 0]);
    for (let s of [-0.7, 0, 0.7]) add(y(0.27, 0.36, "y", 12), h.black, q(s, 1.42, 20.1)), add(w(0.27, 0.05, "y", 14), h.orange, q(s, 1.6, 20.1));
    for (let s of [-0.9, -0.3, 0.3, 0.9]) S(F, [q(s, 0.8, 19.6), q(s * 1.1, 0.72, 19), q(s * 1.15, 0.42, 18.5), q(s * 1.15, 0.36, 17.7)], 0.11, s * s > 0.5 ? h.black : h.steel);
  }
  /* dấu đáp: chỉ thấy khi bệ còn trống */
  for (let [r, c] of [[15.4, h.cyan], [9.6, h.warn], [4.2, h.cyan]]) add(w(r, 0.1, "y", 72), c, t(0, 0.26, 0));
  for (let k = 0; k < 8; k++) {
    let a = (k * B) / 8;
    add(m(0.34, 0.05, 4.8, 0.01), k % 2 ? h.steel : h.warn, at(12.5, a, 0.262), [0, a, 0]);
    k % 2 || [0, 1.1, 2.2].forEach((o) => [1, -1].forEach((s) => add(m(0.26, 0.05, 1.3, 0.01), h.orange, at(6 + o, a, 0.265).add(t(cos(a) * s * 0.42, 0, -sin(a) * s * 0.42)), [0, a - s * 0.75, 0])));
  }
  for (let k = 0; k < 24; k++) {
    let a = ((k + 0.5) * B) / 24;
    add(m(1.5, 0.04, 2.6, 0.03), k % 3 ? h.armor2 : h.armor, at(7, a, 0.245), [0, a, 0]);
    add(m(2.9, 0.04, 2.3, 0.03), k % 2 ? h.armor2 : h.black, at(12.4, a, 0.24), [0, a, 0]);
  }
  add(m(2.6, 0.06, 0.6, 0.02), h.steel, t(0, 0.27, 0));
  for (let s of [1, -1]) add(m(0.6, 0.06, 3, 0.02), h.steel, t(s * 1.2, 0.27, 0));
  return F;
}
