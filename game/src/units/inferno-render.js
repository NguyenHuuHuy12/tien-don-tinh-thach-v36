/**
 * Inferno: phần dựng hình (gắn thêm vào lớp dựng hình Gf). Lửa chính là lưới JetL/JetR trong các clip A_/S_/D_/F_;
 * phần này chọn clip theo trạng thái mô phỏng, chuyển động tác trong 0,15 giây và thêm tàn lửa bay ra từ hai đầu nòng.
 */
function infPick(M) {
  let p = M.inf || {};
  if (p.act === "B") return [INFK.basic.clip, INFK.basic.f0 / 30 + p.t];
  if (p.act) return [INFK[p.act].clip, p.t];
  return ["", 0];
}
/* khung nào trong cửa sổ phun của chiêu hiện tại */
function infFiring(p) {
  if (!p || !p.act) return "";
  let f = p.act === "B" ? INFK.basic.f0 + p.t * 30 : p.t * 30,
    W = p.act === "B" ? [[4, 18, "L"], [19, 33, "R"]] : INFK[p.act].win,
    o = "";
  for (let [a, b, h] of W) f >= a && f <= b && (o += h);
  return o;
}
Gf.prototype.infDraw = function (M, g, dt, terr) {
  if (!INFA) return;
  let m = glbBody(INFA, M, this.scene);
  const dt0 = dt;
  dt = Math.min(dt, 0.05);
  let p = M.inf || {},
    S = m.st,
    sc =
      INF_S *
      (M.state === "board" ? Ri(wr - 0.25 - (this.boarding.get(M) || 0), 0.06, 1) : 1) *
      (M.born !== void 0 ? Ri((g.time - M.born) / 0.35, 0.3, 1) : 1),
    nang = py(this, M, dt),
    y = terr.at(M.x, M.z) + nang;
  /* đi, đứng: dáng giáp nặng theo bước chân thật (render/giap-nang.js); đòn đánh: clip riêng của đòn */
  let [clip, tt] = infPick(M),
    G = GN_CON.get(M);
  G && smdBan(M, "inferno", G, g.time, dt);
  let X = gnSmBuoc(this, M, m, terr, sc, dt0, nang, !clip || p.act === "A" || p.act === "B" || p.act === "S", sc < INF_S * 0.999);
  X && gnSmClip(m, X, S, clip, tt, dt);
  gnTra(m);
  ddChanTra(m);
  m.mixer.update(0);
  X && gnSmTuThe(this, M, m, X, dt0);
  X && X.w > 0.5 || ddChan(m, M);
  /* tàn lửa và khói từ đầu nòng đang phun */
  let fire = infFiring(p);
  if (fire) {
    m.root.updateMatrixWorld(!0);
    let v = this.infV || (this.infV = [new nt(), new nt()]);
    for (let h of fire) {
      let mz = m.by["Muzzle_" + h];
      mz.getWorldPosition(v[0]);
      v[1].set(0, 0, 1).transformDirection(mz.matrixWorld);
      let R = (p.act === "B" ? INFK.basic.range : INFK[p.act].range) * INF_S;
      for (let j = 0; j < 3; j++) {
        if (ft() > dt * 30) continue;
        let f = 0.15 + ft() * 0.85,
          d = R * f,
          w = (ft() - 0.5) * d * 0.35,
          x = v[0].x + v[1].x * d + v[1].z * w,
          z = v[0].z + v[1].z * d - v[1].x * w;
        this.flame(x, v[0].y - f * 3, z, 1.5 + f * 4, 4 + f * 9, 0.35 + ft() * 0.2, [3.2, 1.3 - f * 0.5, 0.25], v[1].x * 12, 3, v[1].z * 12);
      }
      ft() < dt * 5 && this.sparks(v[0].x + v[1].x * R * 0.7, v[0].y, v[0].z + v[1].z * R * 0.7, 2, 12, [4.4, 2, 0.6], 0.5, 0.3);
    }
  }
  M.hit > 0 && ft() < dt * 8 && this.sparks(M.x, y + 10, M.z, 3, 12, [4, 1.4, 0.8], 0.7, 0.3);
};
Gf.prototype.infEnd = function () {
  glbFree(INFA);
};
function infEvent(s, t) {
  if (t.k === "inf_cast") {
    t.s === "F" && (s.ring(t.x, t.z, 4, 40, 0.6, 16737826, 1.6), s.jolt(t.x, t.z, 0.35));
    t.s === "D" && s.ring(t.x, t.z, 4, 30, 0.5, 16737826, 1.4);
    t.s === "S" && s.dustRing(t.x, t.z, 6, 8, 0.4);
  }
  return !0;
}
/* ảnh thẻ quân: đang phun Song Diệm */
Gf.prototype.infIcon = function (e = 112, cv = !1) {
  let m = INFA;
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
  m.root.scale.setScalar(INF_S);
  for (let k in m.act) m.act[k].setEffectiveWeight(0);
  m.act.A_Song_Diem.time = 0.4;
  m.act.A_Song_Diem.setEffectiveWeight(1);
  m.mixer.update(0);
  m.root.updateMatrixWorld(!0);
  let f = 21,
    p = new nt(0, 7.4, 2),
    x = new Ui(-f / 2, f / 2, f / 2, -f / 2, 0.1, 400);
  x.position.set(p.x, p.y + 60 * Math.sin(0.42), p.z + 60 * Math.cos(0.42));
  x.lookAt(p);
  let g = new On(e, e, { samples: 4 }),
    mc = i.getClearColor(new Lt()),
    ca = i.getClearAlpha(),
    b = new Uint8Array(e * e * 4);
  (i.setClearColor(0, 0),
    i.setRenderTarget(g),
    i.clear(),
    i.render(o, x),
    i.readRenderTargetPixels(g, 0, 0, e, e, b),
    i.setRenderTarget(null),
    i.setClearColor(mc, ca),
    g.dispose());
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
