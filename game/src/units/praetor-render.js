/**
 * Praetor: phần dựng hình (gắn thêm vào lớp dựng hình Gf). Chọn hoạt ảnh theo trạng thái mô phỏng,
 * chuyển giữa hai hoạt ảnh trong 0,15 giây, khiên phát sáng xanh khi lao và khi dựng Pháo Đài,
 * tường chắn lục giác phía trước, vệt kiếm vàng cam hình bán nguyệt, rung camera khi húc và chém trúng quái lớn.
 */
const PR_FADE = 0.15;
let PR_WALL = null;
function prWallTex() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, "rgba(40,140,255,0)");
  g.addColorStop(0.25, "rgba(40,150,255,.25)");
  g.addColorStop(1, "rgba(60,170,255,.55)");
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 128);
  x.strokeStyle = "rgba(170,230,255,.85)";
  x.lineWidth = 2;
  const R = 11,
    h = R * Math.sqrt(3);
  for (let row = 0; row < 8; row++)
    for (let col = 0; col < 13; col++) {
      const cx = col * R * 1.5 * 1.33 + 8,
        cy = row * h + (col % 2 ? h / 2 : 0);
      x.beginPath();
      for (let k = 0; k < 7; k++) {
        const a = (k / 6) * Math.PI * 2;
        x[k ? "lineTo" : "moveTo"](cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      }
      x.stroke();
    }
  const t = new In(c);
  t.needsUpdate = !0;
  return t;
}
Gf.prototype.prDraw = function (M, g, dt, terr) {
  if (!PRA) return;
  let m = glbBody(PRA, M, this.scene, (q) => this.prPrep(q), ["Aegis", "Edge"]);
  const dt0 = dt;
  dt = Math.min(dt, 0.05);
  let p = M.pr || {},
    S = m.st,
    sc =
      PR_S *
      (M.state === "board" ? Ri(wr - 0.25 - (this.boarding.get(M) || 0), 0.06, 1) : 1) *
      (M.born !== void 0 ? Ri((g.time - M.born) / 0.35, 0.3, 1) : 1),
    nang = py(this, M, dt),
    y = terr.at(M.x, M.z) + nang;
  /* đi, đứng: dáng giáp nặng theo bước chân thật (render/giap-nang.js); đòn đánh: tư thế của render/sm-don.js */
  const G = GN_CON.get(M);
  G && smdPraetor(M, G, g.time, dt);
  let X = gnSmBuoc(this, M, m, terr, sc, dt0, nang, !0, sc < PR_S * 0.999);
  X && gnSmClip(m, X, S, "", 0, dt);
  gnTra(m);
  ddChanTra(m);
  m.mixer.update(0);
  X && gnSmTuThe(this, M, m, X, dt0);
  if (X && X.sd && X.G.don) {
    const d = X.G.don;
    smdVet(this, X, d, X.G, dt);
    /* nhịp thứ ba là húc khiên: chớp xanh ngay trước khiên */
    if (d.moi && d.nhip === 2 && !p.act) {
      const a = Math.sin(M.yaw) * 9.5,
        b = Math.cos(M.yaw) * 9.5;
      this.flash1(M.x + a, y + 8.5, M.z + b, 9, [1.2, 2.8, 5.2], 0.1);
      this.sparks(M.x + a, y + 8.5, M.z + b, 5, 20, [1.4, 3, 5.2], 0.6, 0.35);
    }
    d.moi = !1;
  }
  X && X.w > 0.5 || ddChan(m, M);
  /* khiên sáng khi lao và khi dựng Pháo Đài */
  let glow = p.fT > 0 ? 1 : p.act === "A" && p.t > PRK.A.wind && p.t < PRK.A.wind + PRK.A.dash ? 1 : 0;
  S.glow = (S.glow || 0) + (glow - (S.glow || 0)) * Math.min(1, dt * 8);
  m.aegis && (m.aegis.emissiveIntensity = m.aeg0 * (1 + 4 * S.glow));
  m.edge && (m.edge.emissiveIntensity = 1 + (p.act === "S" || p.swing > 0.3 ? 2.5 : 0));
  /* tường chắn lục giác */
  if (p.fT > 0) {
    let H = 16,
      k = Math.min(1, (PRK.F.dur - p.fT) / 0.6, p.fT / 0.4);
    m.wall.visible = !0;
    m.wall.position.set(M.x, y - 1, M.z);
    m.wall.rotation.set(0, M.yaw, 0);
    m.wall.scale.set(0.35 + 0.65 * k, H * k, 0.35 + 0.65 * k);
    m.wall.material.opacity = (0.55 + 0.25 * Math.sin(g.time * 6)) * Math.max(0.35, p.shield / (p.shieldMax || 1));
  } else m.wall.visible = !1;
  if (p.act === "A" && p.vm > 5 && ft() < dt * 20)
    this.puff(M.x, y + 1, M.z, 2, 6, 0.6, 0.4, 0.5, -Math.sin(M.yaw) * 6, 2, -Math.cos(M.yaw) * 6);
  M.hit > 0 && ft() < dt * 8 && this.sparks(M.x, y + 10, M.z, 3, 12, [4, 1.4, 0.8], 0.7, 0.3);
};
/* mỗi bản mô hình có tường chắn riêng, vật liệu khiên và lưỡi kiếm riêng (sáng theo đòn của chính nó) */
Gf.prototype.prPrep = function (m) {
  let R = PRK.F.width / 2 / Math.sin(PRK.F.half),
    geo = (PRA.wallGeo ||= new Bi(R, R * 0.92, 1, 40, 1, !0, -PRK.F.half, PRK.F.half * 2).translate(0, 0.5, 0));
  m.wall = new Jt(geo, new Qe({ map: (PR_WALL ||= prWallTex()), opacity: 0.7, transparent: !0, blending: 2, depthWrite: !1, side: 2 }));
  m.wall.visible = !1;
  this.scene.add(m.wall);
  m.own && ((m.aegis = m.own.get("Aegis") || null), (m.edge = m.own.get("Edge") || null));
  PRA.aeg0 ??= PRA.aegis ? PRA.aegis.emissiveIntensity : 1;
  m.aeg0 = PRA.aeg0;
};
Gf.prototype.prEnd = function () {
  glbFree(PRA, (m) => (m.wall.visible = !1));
  smdVetXong(this);
};
/* sự kiện kỹ năng */
function prArc(s, x, z, yaw, r, big) {
  let y = s.heightAt(x, z) + 8,
    n = 12,
    P = (k) => {
      let a = yaw + Math.PI / 2 - (k / n) * Math.PI;
      return [x + Math.sin(a) * r, y + Math.sin((k / n) * Math.PI) * 2, z + Math.cos(a) * r];
    };
  for (let k = 0; k < n; k++) {
    let a = P(k),
      b = P(k + 1);
    s.beam(a, b, big ? 2.4 : 1.4, 0.35, 16756800, 2.4);
    s.beam(a, b, big ? 0.9 : 0.5, 0.3, 16777215, 3);
  }
}
function prEvent(s, t) {
  let h = (x, z) => s.heightAt(x, z);
  switch (t.k) {
    case "pr_cast":
      t.s === "F"
        ? (s.ring(t.x, t.z, 4, 26, 0.6, 4492031, 1.6), s.flash1(t.x, h(t.x, t.z) + 8, t.z, 18, [1, 2.6, 5], 0.2))
        : t.s === "A"
          ? s.dustRing(t.x, t.z, 6, 8, 0.4)
          : t.s === "D" && s.flash1(t.x, h(t.x, t.z) + 9, t.z, 10, [5, 3, 1.2], 0.12);
      return !0;
    case "pr_bash": {
      let y = h(t.x, t.z) + 5;
      s.flash1(t.x, y, t.z, t.big ? 16 : 8, [1.2, 2.6, 5], 0.12);
      s.sparks(t.x, y, t.z, t.big ? 10 : 4, 20, [1.4, 3, 5.2], 0.6, 0.4);
      s.jolt(t.x, t.z, t.big ? 0.6 : 0.25);
      return !0;
    }
    case "pr_slash":
      /* nhát thường: vệt sáng đi theo đúng lưỡi kiếm (sm-don.js); tuyệt chiêu thêm sóng kiếm rộng bằng tầm chém */
      t.big && prArc(s, t.x, t.z, t.yaw, t.r * 0.85, t.big);
      t.hit && s.jolt(t.x, t.z, t.big ? 0.4 : 0.2);
      return !0;
    case "pr_hit": {
      let y = h(t.x, t.z) + 6;
      s.sparks(t.x, y, t.z, 3, 16, [4.4, 2.6, 0.9], 0.5, 0.3);
      s.flash1(t.x, y, t.z, 6, [4, 2.6, 1], 0.07);
      return !0;
    }
    case "pr_thrust": {
      let y = h(t.x, t.z) + 8;
      s.flash1(t.x, y, t.z, t.big ? 18 : 10, [5, 3.4, 1.4], 0.14);
      s.sparks(t.x, y, t.z, t.big ? 12 : 6, 26, [4.6, 2.8, 1], 0.7, 0.4);
      t.j === 2 && (s.jolt(t.x, t.z, 0.5), s.dustRing(t.x, t.z, 6, 8, 0.4));
      return !0;
    }
    case "pr_break":
      s.ring(t.x, t.z, 3, 20, 0.4, 16756800, 1.6);
      return !0;
    case "pr_block": {
      let y = h(t.x, t.z) + 7;
      s.flash1(t.x, y, t.z, 14, [1, 2.8, 5.4], 0.16);
      s.sparks(t.x, y, t.z, 6, 18, [1, 2.6, 5], 0.5, 0.3);
      return !0;
    }
    case "pr_shield_end":
      s.sparks(t.x, h(t.x, t.z) + 8, t.z, t.broke ? 14 : 6, 22, [1, 2.6, 5], 0.6, 0.4);
      return !0;
  }
  return !1;
}
/* ảnh thẻ quân: tư thế Combat_Stance */
Gf.prototype.prIcon = function (e = 112, cv = !1) {
  let m = PRA;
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
  m.root.scale.setScalar(PR_S);
  for (let k in m.act) m.act[k].setEffectiveWeight(0);
  m.act.Combat_Stance.time = 0.5;
  m.act.Combat_Stance.setEffectiveWeight(1);
  m.mixer.update(0);
  m.root.updateMatrixWorld(!0);
  let f = 19,
    p = new nt(0, 7.6, 0),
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
