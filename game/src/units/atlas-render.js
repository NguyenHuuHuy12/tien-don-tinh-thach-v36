/**
 * ATLAS và Tổ Hợp SM: phần dựng hình (gắn thêm vào lớp dựng hình Gf).
 * Hiệu ứng: đạn plasma xanh, sóng xung kích khi bật lùi, lựu đạn nổ, tích plasma và tia Xuyên Tuyến.
 * Ảnh thẻ Tổ Hợp SM ghép từ ảnh của ba chiến binh. Mô hình chọn clip theo trạng thái, chuyển động tác trong 0,15 giây.
 */
/* miệng nòng của ATLAS có mã id, theo tư thế vừa vẽ; không thấy trên màn hình thì trả null */
function atNong(id) {
  if (ATLA && ATLA.pool)
    for (const [M, m] of ATLA.pool.use)
      if (M.id === id && m.root.visible && m.by.Muzzle && m.by.Plasma_Rifle.visible) {
        m.by.Muzzle.updateWorldMatrix(!0, !1);
        return SMD_V1.setFromMatrixPosition(m.by.Muzzle.matrixWorld).toArray();
      }
  return null;
}
function atEvent(s, t) {
  let h = (x, z) => s.heightAt(x, z);
  switch (t.k) {
    case "at_shot": {
      /* đạn đi từ đúng miệng nòng của con vừa bắn */
      let a = atNong(t.id) || [t.x, h(t.x, t.z) + 11, t.z],
        b = [t.tx + (ft() - 0.5) * 2, h(t.tx, t.tz) + (t.ty || 3), t.tz + (ft() - 0.5) * 2];
      s.beam(a, b, t.big ? 1.1 : 0.7, t.big ? 0.14 : 0.1, 6347007, t.big ? 3 : 2.4);
      s.flash1(a[0], a[1], a[2], t.big ? 9 : 7, [1, 2.8, 5], 0.07);
      ft() < 0.5 && s.sparks(a[0], a[1], a[2], 2, 16, [1.2, 3, 5.4], 0.45, 0.22);
      s.sparks(b[0], b[1], b[2], t.big ? 6 : 3, 14, [1.2, 3, 5.4], 0.5, 0.3);
      return !0;
    }
    case "at_wave":
      s.ring(t.x, t.z, 2, t.r * 1.2, 0.45, 6347007, 1.8);
      s.dustRing(t.x, t.z, 6, 9, 0.4);
      s.flash1(t.x, h(t.x, t.z) + 4, t.z, 16, [1.2, 2.8, 5], 0.15);
      s.jolt(t.x, t.z, 0.3);
      return !0;
    case "at_gren":
      s.flash1(t.x, h(t.x, t.z) + 12, t.z, 5, [4, 3, 1.4], 0.06);
      return !0;
    case "at_boom":
      s.explode(t.x, t.z, t.r, "rocket");
      s.ring(t.x, t.z, 4, t.r * 1.3, 0.5, 16756800, 1.8);
      s.jolt(t.x, t.z, 0.55);
      return !0;
    case "at_charge":
      s.ring(t.x, t.z, 3, 18, t.T + 0.2, 6347007, 1.6);
      s.flash1(t.x, h(t.x, t.z) + 11, t.z, 14, [1.6, 3.4, 6], t.T);
      return !0;
    case "at_beam": {
      let dx = Math.sin(t.aim),
        dz = Math.cos(t.aim),
        a = atNong(t.id) || [t.x + dx * 8, h(t.x, t.z) + 11, t.z + dz * 8],
        ex = t.x + dx * t.len,
        ez = t.z + dz * t.len,
        b = [ex, Math.max(h(ex, ez) + 4, a[1] - 4), ez];
      s.beam(a, b, t.w * 1.6, 0.6, 1730047, 1.3);
      s.beam(a, b, t.w * 0.7, 0.5, 6347007, 2.6);
      s.beam(a, b, t.w * 0.25, 0.4, 16777215, 4);
      s.flash1(a[0], a[1], a[2], 22, [1.6, 3.4, 6], 0.16);
      s.jolt(t.x, t.z, 0.6);
      for (let k = 1; k <= 8; k++) {
        let f = k / 8;
        s.sparks(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, 2, 18, [1.2, 3, 6], 0.5, 0.3);
      }
      return !0;
    }
    case "at_cast":
      return !0;
  }
  return !1;
}
/* ảnh thẻ Tổ Hợp SM: Inferno bên trái, ATLAS bên phải, Praetor ở giữa phía trước */
Gf.prototype.smIcon = function (e = 112, cv = !1) {
  let c = document.createElement("canvas");
  c.width = c.height = e;
  let x = c.getContext("2d"),
    put = (t, dx, k) => {
      let im = this.icon(t, e, !1, !0);
      if (!im || typeof im === "string") return;
      let w = e * k;
      x.drawImage(im, (e - w) / 2 + dx * e, e - w, w, w);
    };
  put("inferno", -0.2, 0.82);
  put("atlas", 0.2, 0.82);
  put("praetor", 0, 0.9);
  return cv ? c : c.toDataURL("image/png");
};
function atPick(M) {
  let p = M.at || {};
  if (p.act) return [{ A: "A_Dot_Kich", S: "S_Bat_Lui", D: "D_Luu_Dan", F: "F_Xuyen_Tuyen" }[p.act], p.t];
  return ["", 0];
}
Gf.prototype.atDraw = function (M, g, dt, terr) {
  if (!ATLA) return;
  let m = glbBody(ATLA, M, this.scene);
  const dt0 = dt;
  dt = Math.min(dt, 0.05);
  let p = M.at || {},
    S = m.st,
    sc =
      AT_S *
      (M.state === "board" ? Ri(wr - 0.25 - (this.boarding.get(M) || 0), 0.06, 1) : 1) *
      (M.born !== void 0 ? Ri((g.time - M.born) / 0.35, 0.3, 1) : 1),
    nang = py(this, M, dt),
    y = terr.at(M.x, M.z) + nang;
  /* đi, đứng: dáng giáp nặng theo bước chân thật (render/giap-nang.js); đòn đánh: clip riêng của đòn */
  let [clip, tt] = atPick(M),
    G = GN_CON.get(M);
  G && smdBan(M, "atlas", G, g.time, dt);
  /* Đột Kích và Xuyên Tuyến: thân trên theo clip, chân bước theo quãng đường thật */
  let X = gnSmBuoc(this, M, m, terr, sc, dt0, nang, !clip || p.act === "A" || p.act === "F", sc < AT_S * 0.999);
  X && gnSmClip(m, X, S, clip, tt, dt);
  gnTra(m);
  ddChanTra(m);
  m.mixer.update(0);
  X && gnSmTuThe(this, M, m, X, dt0);
  X && X.w > 0.5 || ddChan(m, M);
  M.hit > 0 && ft() < dt * 8 && this.sparks(M.x, y + 10, M.z, 3, 12, [4, 1.4, 0.8], 0.7, 0.3);
};
Gf.prototype.atEnd = function () {
  glbFree(ATLA);
};
/* ảnh thẻ ATLAS: tư thế ngắm */
Gf.prototype.atIcon = function (e = 112, cv = !1) {
  let m = ATLA;
  if (!m) return "";
  let i = this.renderer,
    o = new Ni();
  o.environment = this.env;
  for (let Y of this.lights) o.add(Y.clone());
  let prev = m.root.parent;
  prev && prev.remove(m.root);
  o.add(m.root);
  m.root.visible = !0;
  m.root.position.set(0, 0, 0);
  m.root.rotation.set(0, 0.62, 0);
  m.root.scale.setScalar(AT_S);
  for (let k in m.act) m.act[k].setEffectiveWeight(0);
  m.act.Standing_Reload.time = 0;
  m.act.Standing_Reload.setEffectiveWeight(1);
  m.mixer.update(0);
  m.root.updateMatrixWorld(!0);
  let f = 20,
    q = new nt(0, 7.6, 1.5),
    x = new Ui(-f / 2, f / 2, f / 2, -f / 2, 0.1, 400);
  x.position.set(q.x, q.y + 60 * Math.sin(0.42), q.z + 60 * Math.cos(0.42));
  x.lookAt(q);
  let G = new On(e, e, { samples: 4 }),
    mc = i.getClearColor(new Lt()),
    ca = i.getClearAlpha(),
    b = new Uint8Array(e * e * 4);
  (i.setClearColor(0, 0),
    i.setRenderTarget(G),
    i.clear(),
    i.render(o, x),
    i.readRenderTargetPixels(G, 0, 0, e, e, b),
    i.setRenderTarget(null),
    i.setClearColor(mc, ca),
    G.dispose());
  o.remove(m.root);
  prev && prev.add(m.root);
  m.root.visible = !1;
  let w = document.createElement("canvas");
  w.width = w.height = e;
  let ctx = w.getContext("2d"),
    _ = ctx.createImageData(e, e);
  for (let Y = 0; Y < e; Y++)
    for (let j = 0; j < e; j++) {
      let K = ((e - 1 - Y) * e + j) * 4,
        Q = (Y * e + j) * 4,
        ot = b[K + 3];
      for (let tt = 0; tt < 3; tt++)
        _.data[Q + tt] = Math.pow(Math.min(1, b[K + tt] / Math.max(1, ot)), 1 / 2.2) * 255;
      _.data[Q + 3] = ot;
    }
  ctx.putImageData(_, 0, 0);
  return cv ? w : w.toDataURL("image/png");
};
