/**
 * Hình Xe viện trợ (V53): khung gầm và bánh lấy từ Xe Phóng Tên Lửa (mô hình người dùng giao, data/nhan_vat/xe.js), bỏ tháp và giàn phóng, trên sàn đặt ba thùng quặng hở nắp.
 *  - Mỗi thùng một loại quặng, tinh thể trong thùng đầy theo phần của loại đó trên chuyến xe. Xe rỗng thì thùng trống.
 *  - Khung gầm vẽ chung lô với các xe khác (render/xe-moi.js); thùng và tinh thể là lưới riêng của từng xe, trên sân nhiều nhất ba chiếc.
 * CHỈ LÀ HÌNH: không đụng tới mô phỏng.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
XE_TL.xe_cho = 13.5;
XE_CLIP.xe_cho = { idle: XE_CLIP.ten_lua.idle, walk: XE_CLIP.ten_lua.walk };
/* lưới khung gầm: bỏ mọi tam giác thuộc tháp và giàn phóng, giữ các mức chi tiết */
function vtLuoi() {
  const A = XE.L.ten_lua,
    S = A.geo.attributes.aS.array,
    I = A.geo.index.array,
    bo = new Set(["turret", "pod"].map((n) => A.ten.indexOf(n))),
    g = new se(),
    lv = [],
    L = [];
  let at = 0;
  for (const q of A.geo.userData.lv) {
    const o = [];
    for (let i = q.at; i < q.at + q.n; i += 3) bo.has(S[I[i] * 4]) || o.push(I[i], I[i + 1], I[i + 2]);
    L.push(o);
    lv.push({ at, n: o.length, err: q.err });
    at += o.length;
  }
  for (const k of ["position", "normal", "uv", "aS"]) g.setAttribute(k, A.geo.attributes[k]);
  g.setIndex(new ae(Uint16Array.from(L.flat()), 1));
  g.userData = { lv, mark: 0, total: lv[0].n };
  XE.L.xe_cho = { ...A, geo: g };
}
/* tâm bộ thùng trên sàn xe và khoảng cách hai thùng, theo đơn vị của mô hình xe */
const VTV = { y: 0.555, z: -0.42, b: 0.302, M: new Kt(), Q: new Kt(), cap: 6 * 3 * 16, cr: null, n: 0 };
/* tinh thể trong thùng: chỗ đứng [x, z], cao, to, ngả; cố định để không nhảy hình */
const VTV_CAY = Array.from({ length: 16 }, (_, k) => {
  const r = (q) => bgHs(k * 7 + q, 91 + q * 13);
  return { x: (((k % 8) + 0.5) / 8 - 0.5) * 0.48 + (r(1) - 0.5) * 0.04, z: (k < 8 ? -1 : 1) * 0.055 + (r(2) - 0.5) * 0.05, h: 0.15 + r(3) * 0.13, w: 0.028 + r(4) * 0.016, a: (r(5) - 0.5) * 0.5, b: (r(6) - 0.5) * 0.5, c: r(7) * 6.28, l: 0.75 + r(8) * 0.5 };
});
/* thùng và quặng của xe M; B là ma trận của thân xe */
Gf.prototype.vtDraw = function (M, B) {
  const V = VTV,
    k = this.baked.thung_xe.scale / this.baked.xe_cho.scale;
  V.M.copy(B);
  this.rig.thung_xe.push(V.Q.makeScale(k, k, k).setPosition(0, V.y, V.z).premultiply(V.M), "idle", 0);
  const L = M.xe.hang,
    s = Math.max(...L);
  if (!(s > 0)) return;
  if (!V.cr) {
    V.cr = new $n(mnShard(), Of(new jn({ vertexColors: !0, roughness: 0.22, metalness: 0.15, flatShading: !0, emissive: new Lt(0.07, 0.012, 0.15), envMapIntensity: 1.3 })), V.cap);
    V.cr.frustumCulled = !1;
    V.cr.setColorAt(0, new Lt(1, 1, 1));
    this.scene.add(V.cr);
    V.o = new Ue();
    V.c = new Lt();
  }
  /* đang bốc hoặc đang dỡ thì quặng dâng lên, hạ xuống */
  const E = M.xe,
    day = E.st === "boc" ? Math.min(1, E.t / VTX.boc) : E.st === "giao" ? 1 - Math.min(1, E.t / VTX.giao) : 1;
  for (let r = 0; r < 3; r++) {
    if (!(L[r] > 0)) continue;
    const f = (0.35 + 0.65 * (L[r] / s)) * day,
      n = Math.ceil(VTV_CAY.length * Math.min(1, 0.45 + 0.55 * (L[r] / s)));
    for (let i = 0; i < n && V.n < V.cap; i++) {
      const q = VTV_CAY[(i * 5) % 16];
      V.o.position.set(q.x, V.y + 0.06, V.z + (r - 1) * V.b + q.z);
      V.o.rotation.set(q.a, q.c, q.b, "XZY");
      V.o.scale.set(q.w, q.h * f + 0.09 * f, q.w);
      V.o.updateMatrix();
      V.cr.setMatrixAt(V.n, V.o.matrix.premultiply(V.M));
      const t = MN_VEIN[r];
      V.cr.setColorAt(V.n++, V.c.setRGB(t[0] * q.l, t[1] * q.l, t[2] * q.l));
    }
  }
};
/* cuối khung: chốt số tinh thể đã xếp */
Gf.prototype.vtEnd = function () {
  const V = VTV;
  if (!V.cr) return;
  V.cr.count = V.n;
  V.cr.visible = V.n > 0;
  if (V.n) (V.cr.instanceMatrix.needsUpdate = !0), (V.cr.instanceColor.needsUpdate = !0);
  V.n = 0;
};
