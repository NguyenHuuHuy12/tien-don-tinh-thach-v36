/**
 * Pháo Công Thành: phần dựng hình (gắn thêm vào lớp dựng hình Gf).
 * Thân xe vẽ chung lô với các xe khác (render/xe-moi.js). Ở đây: quay tháp theo hướng nòng, hạ nòng khi tích năng, giật nòng khi bắn,
 * quầng tích năng ở đầu nòng, tia năng lượng xanh lõi trắng khi bắn.
 */
let CT_GLOW = null;
function ctGlowTex() {
  if (CT_GLOW) return CT_GLOW;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d"),
    g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(170,230,255,.85)");
  g.addColorStop(0.6, "rgba(40,140,255,.3)");
  g.addColorStop(1, "rgba(0,60,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  CT_GLOW = new In(c);
  CT_GLOW.needsUpdate = !0;
  return CT_GLOW;
}
/* phần nhớ của từng xe: độ hạ nòng, độ giật, chỗ đầu nòng, quầng sáng */
Gf.prototype.ctInst = function (M) {
  this.ctPool || (this.ctPool = new Map());
  let k = this.ctPool.get(M.id);
  if (!k) {
    k = { e: 0, rec: 0, seen: 0, mw: null, glow: new bu(new yh({ map: ctGlowTex(), color: 0xbfe8ff, blending: 2, transparent: !0, depthWrite: !1 })) };
    k.glow.visible = !1;
    this.scene.add(k.glow);
    this.ctPool.set(M.id, k);
  }
  return k;
};
/* m: ma trận của thân xe, quay: ma trận quay tháp quanh trụ (renderer.js), Q, ot: động tác của thân */
Gf.prototype.ctDraw = function (M, m, quay, Q, ot, D, g, dt) {
  const R = this.rig.cong_thanh,
    k = this.ctInst(M),
    c = M.ct || {},
    n = R.n;
  dt = Math.min(dt, 0.05);
  k.seen = this.ctFrame;
  const ch = c.ph === 1 ? Math.min(1, c.t / ee.cong_thanh.wind) : 0;
  c.shots !== k.shots && (k.shots !== void 0 && c.shots && (k.rec = 1), (k.shots = c.shots));
  k.rec *= Math.exp(-dt * CTS.giat);
  /* hạ nòng khi tích năng, giữ thấp tới khi nòng trượt về xong */
  k.e += ((ch > 0 || k.rec > 0.12 ? 1 : 0) - k.e) * Math.min(1, dt * CTS.ha);
  k.rec > 0.12 && (k.e = Math.max(k.e, 0.999));
  R.push(m, Q === "walk" ? Q : "idle", Q === "walk" ? ot : M.anim, quay, k.rec > 0.12 ? ["fire", 1 - k.rec] : ["aim", k.e], null, D);
  if (R.n === n) return;
  /* đầu nòng thật trên bản đồ: đọc lại ma trận của nòng vừa ghi */
  const L = XE.L.cong_thanh,
    j = L.ten.indexOf("gun"),
    o = (R.n - 1) * R.jt.w + j * 12,
    A = R.jt.data,
    v = lmV.tru(L.diem.nong[0], L.goc[j]);
  k.mw = (k.mw || new nt()).set(...[0, 4, 8].map((r) => A[o + r] * v[0] + A[o + r + 1] * v[1] + A[o + r + 2] * v[2] + A[o + r + 3]));
  if (ch > 0) {
    let s = 2 + ch * 9 + Math.sin(g.time * 40) * ch;
    k.glow.visible = !0;
    k.glow.position.copy(k.mw);
    k.glow.scale.set(s, s, 1);
    k.glow.material.opacity = 0.35 + 0.65 * ch;
    ft() < dt * 30 * ch &&
      this.sparks(k.mw.x, k.mw.y, k.mw.z, 1, 10 + ch * 10, [1, 2.6, 4.6], 0.35, 0.25);
  } else if (k.rec > 0.5) {
    let s = 10 * k.rec;
    k.glow.visible = !0;
    k.glow.position.copy(k.mw);
    k.glow.scale.set(s, s, 1);
    k.glow.material.opacity = k.rec;
  } else k.glow.visible = !1;
};
/* gọi cuối mỗi khung: tắt quầng sáng của xe ngoài màn hình, bỏ phần nhớ của xe đã mất */
Gf.prototype.ctEnd = function (g) {
  if (!this.ctPool) return;
  let alive = new Set(g.defs.map((d) => d.id));
  for (let [id, k] of this.ctPool) {
    if (!alive.has(id)) {
      this.scene.remove(k.glow);
      this.ctPool.delete(id);
    } else if (k.seen !== this.ctFrame) k.glow.visible = !1;
  }
  this.ctFrame = (this.ctFrame || 0) + 1;
};
/* sự kiện từ mô phỏng: tích năng và bắn tia */
function ctEvent(s, t) {
  let h = (x, z) => s.heightAt(x, z),
    k = s.ctPool && s.ctPool.get(t.id);
  if (t.k === "ct_charge") {
    s.ring(t.x, t.z, 3, 16, t.T, 4492031, 1.3);
    return !0;
  }
  let dx = Math.sin(t.aim),
    dz = Math.cos(t.aim),
    a = k && k.mw ? [k.mw.x, k.mw.y, k.mw.z] : [t.x + dx * 12, h(t.x, t.z) + 13, t.z + dz * 12],
    ex = t.x + dx * t.len,
    ez = t.z + dz * t.len,
    b = [ex, Math.max(h(ex, ez) + 4, a[1] - 6), ez];
  s.beam(a, b, t.w * 0.9, 0.7, 1730047, 1.2);
  s.beam(a, b, t.w * 0.42, 0.6, 5622015, 2.4);
  s.beam(a, b, t.w * 0.14, 0.5, 16777215, 4);
  s.flash1(a[0], a[1], a[2], 26, [1.6, 3.4, 6], 0.18);
  s.ring(t.x, t.z, 4, 34, 0.5, 5622015, 1.6);
  s.dustRing && s.dustRing(t.x, t.z, 8, 10, 0.4);
  s.jolt(t.x, t.z, 0.75);
  let n = s.fx.length > 900 ? 5 : 14;
  for (let i = 1; i <= n; i++) {
    let f = i / n,
      x = a[0] + (b[0] - a[0]) * f,
      z = a[2] + (b[2] - a[2]) * f,
      y = a[1] + (b[1] - a[1]) * f;
    s.sparks(x, y, z, 3, 22, [1.2, 3, 6], 0.6, 0.35);
    i % 3 === 0 && s.flash1(x, y, z, 12, [1, 2.6, 5], 0.14);
  }
  s.flash1(b[0], b[1], b[2], 30, [1.6, 3.4, 6], 0.25);
  return !0;
}
