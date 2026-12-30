/**
 * Hình hai sĩ quan cầm cờ (V58): nạp mô hình, chọn động tác, súng lục, ngã, ảnh thẻ quân. Luật ở units/si-quan.js; ở đây CHỈ LÀ HÌNH.
 *  - Mô hình: data/nhan_vat/chinhUy.js (window.__CU) và siQuan.js (window.__SQ), chuyển từ GLB bằng tools/sieu_chien_binh/chuyen_glb.py.
 *    Mỗi mô hình có bốn clip: Dung, Di, Ban, Phat_co. Tà áo, áo choàng và lá cờ có khớp vải riêng (ta…, f…); cán cờ gắn bàn tay trái, súng lục gắn bàn tay phải.
 *    Mỗi lưới có hai mức: bản đầy đủ và bản đuôi "_xa" (cùng xương, cùng ảnh), sqhMuc chọn một theo cỡ hiện trên màn hình.
 *  - Sĩ Quan SM dùng nguyên bộ xương của Praetor nên hai chân bước như mọi siêu chiến binh (giap-nang.js). Chính Ủy bước theo clip Di, nhịp theo quãng đường đi thật.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* s: đơn vị bản đồ trên 1 mét mô hình; ban: giây nổ súng trong clip Ban; giat: sau phát súng chừng này giây thì về thế ngắm; ngam: giây của thế ngắm; buoc: mét đi được trong một vòng clip Di;
   nong: đầu nòng lúc nổ [sang trái, cao, tới trước], đơn vị bản đồ; the: khung ảnh thẻ [bề rộng, độ cao giữa ảnh, lệch sang phải] */
const SQH_H = {
  chinh_uy: { bien: "__CU", s: 5.22, ban: 0.5, giat: 0.9, ngam: 0.45, buoc: 1.345, nong: [-0.39, 8.58, 5.77], the: [13.6, 9, 1.5] },
  si_quan: { bien: "__SQ", s: 5.84, ban: 0.8, giat: 0.7, ngam: 0.7, nong: [-0.99, 13.72, 8.87], the: [18.5, 12.6, 2.1], sm: 1 },
};
const SQH_M = {};
/* mức chi tiết: người cao dưới chừng 45 điểm ảnh thì dùng lưới _xa; khoảng đệm để không nhấp nháy lúc phóng to thu nhỏ */
const SQH_XA = [4.4, 5];
function sqhMuc(V, m, luon) {
  const z = V.zoom * V.ratio,
    X = (m.luoi ||= (() => {
      const L = [];
      m.root.traverse((o) => o.isMesh && L.push([o, /_xa$/.test(o.name) || /_xa$/.test((o.parent && o.parent.name) || "")]));
      return L;
    })()),
    xa = !luon && z < SQH_XA[m.xa ? 1 : 0] && X.some((x) => x[1]);
  if (m.xa === xa) return;
  m.xa = xa;
  for (const x of X) x[0].visible = x[1] === xa;
}
/* như lính mới: giữ đúng màu áo, màu cờ của mô hình; chỉ nhuộm khi người chơi chọn màu quân khác (mau-quan.js) */
function sqhSon(m) {
  Of(m);
  const f = m.onBeforeCompile;
  m.onBeforeCompile = (o) => (f(o), mqShader(o, !1), (o.uniforms.sonK = MQ.KL));
  m.customProgramCacheKey = () => "si-quan";
  return m;
}
async function sqhNap() {
  for (const k in SQH_H) {
    const C = SQH_H[k],
      goi = globalThis[C.bien];
    if (SQH_M[k] || !goi) continue;
    try {
      const m = await glbScene(await gzUnpack(goi), sqhSon);
      globalThis[C.bien] = null;
      if (C.sm) {
        /* dáng đi của siêu chiến binh trộn hai clip bước và chạy; sĩ quan dùng chung một clip cho cả hai */
        m.clips.Walking = m.clips.Di;
        m.clips.Running = m.clips.Di.clone();
      }
      m.root.scale.setScalar(C.s);
      m.root.rotation.order = "YXZ";
      m.mixer = new yp(m.root);
      m.act = {};
      for (const c in m.clips) {
        m.act[c] = m.mixer.clipAction(m.clips[c]);
        m.act[c].play();
        m.act[c].setEffectiveWeight(0);
      }
      m.st = { key: "", from: "", fade: 1, fromT: 0, ph: 0 };
      SQH_M[k] = m;
    } catch (e) {
      console.error(k + ": không dựng được mô hình", e);
    }
  }
}
/* thân dự phòng khi thiếu tệp mô hình, cũng là chỗ lấy tỉ lệ và hộp bao cho thanh máu, vùng chọn */
function sqhThemMau(baked) {
  baked.chinh_uy = { ...baked.xa_thu, key: "chinh_uy" };
  baked.si_quan = { ...baked.phao_thu, key: "si_quan" };
}
/* động tác cầm cờ lúc này: [clip, giây] hoặc ["", 0] khi đứng, đi thường. S: trạng thái hình của riêng người này */
function sqhClip(M, C, S, now, di) {
  /* M.fire nhảy lên ở đúng bước mô phỏng nổ súng */
  M.fire > (S.lua || 0) + 0.01 && (S.no = now);
  S.lua = M.fire || 0;
  const t = now - (S.no ?? -99);
  if (t < 2.1 && !(di && t > C.giat)) return ["Ban", t < C.giat ? C.ban + t : C.giat + C.ban > 1.45 ? Math.min(C.ngam, t - C.giat) : Math.min(1.4, C.ban + t)];
  /* phất cờ: vừa vào tổ, và thỉnh thoảng khi đứng yên */
  if (S.phat === void 0) S.phat = now + 3 + (M.id % 7);
  if (now > S.phat + 3.55 || di) S.phat = Math.max(S.phat, now + 9 + (M.id % 5) * 1.7);
  return now >= S.phat && !di ? ["Phat_co", now - S.phat] : ["", 0];
}
Gf.prototype.sqhDraw = function (M, g, dt, terr) {
  const C = SQH_H[M.type],
    m = glbBody(SQH_M[M.type], M, this.scene),
    S = m.st,
    dt0 = dt,
    sc = C.s * (M.state === "board" ? Ri(wr - 0.25 - (this.boarding.get(M) || 0), 0.06, 1) : 1) * (M.born !== void 0 ? Ri((g.time - M.born) / 0.35, 0.3, 1) : 1),
    nang = py(this, M, dt),
    nguyen = sc < C.s * 0.999;
  sqhMuc(this, m);
  dt = Math.min(dt, 0.05);
  /* quãng vừa đi, để biết đang đứng hay đang bước */
  const dx = M.x - (S.x ?? M.x),
    dz = M.z - (S.z ?? M.z),
    l = Math.hypot(dx, dz);
  S.x = M.x;
  S.z = M.z;
  dt0 > 0 && (S.v = (S.v || 0) + ((l < 12 ? l / dt0 : 0) - (S.v || 0)) * (1 - Math.exp(-dt / 0.08)));
  const di = S.v > 1.2,
    [clip, tt] = sqhClip(M, C, S, g.time, di);
  if (C.sm) {
    const X = gnSmBuoc(this, M, m, terr, sc, dt0, nang, !0, nguyen);
    X && gnSmClip(m, X, S, clip, tt, dt);
    gnTra(m);
    m.mixer.update(0);
    X && gnSmTuThe(this, M, m, X, dt0);
    return;
  }
  /* Chính Ủy: trộn đứng, đi, bắn, phất cờ */
  m.root.position.set(M.x, terr.at(M.x, M.z) + nang, M.z);
  m.root.scale.setScalar(sc);
  ddGoc(this, M, m.root, dt0);
  S.pha = ((S.pha || 0) + l / (C.buoc * C.s)) % 1;
  S.ph = (S.ph + dt) % 1e4;
  const den = 1 - Math.exp(-dt / 0.07),
    W = (S.w ||= { di: 0, tay: 0, ten: "Phat_co", t: 0 });
  W.di += (+di - W.di) * den;
  W.tay += (+!!clip - W.tay) * den;
  clip && ((W.ten = clip), (W.t = tt));
  const dat = (k, t, w) => {
    const A = m.act[k];
    A.time = Math.min(t, A.getClip().duration - 0.001);
    A.setEffectiveWeight(w);
  };
  dat("Di", S.pha * m.act.Di.getClip().duration, W.di * (1 - W.tay));
  dat("Dung", S.ph % m.act.Dung.getClip().duration, (1 - W.di) * (1 - W.tay));
  dat("Ban", W.ten === "Ban" ? W.t : 0, W.ten === "Ban" ? W.tay : 0);
  dat("Phat_co", W.ten === "Phat_co" ? W.t : 0, W.ten === "Phat_co" ? W.tay : 0);
  sqhChanTra(m);
  m.mixer.update(0);
  W.tay > 0.02 && W.di > 0.02 && sqhChanDi(m, S.pha, Math.min(W.di, W.tay));
};
/* vừa đi vừa bắn, phất cờ: hai chân và tà áo vẫn theo clip Di, thân trên theo clip đang đánh */
const SQH_CHAN = ["thL", "shL", "ftL", "goiL", "thR", "shR", "ftR", "goiR"];
function sqhChanDi(m, pha, w) {
  const X = (m.chanDi ||= [...SQH_CHAN, ...Object.keys(m.by).filter((k) => /^ta\d/.test(k))].map((k) => {
    const T = m.act.Di.getClip().tracks,
      tr = T.find((q) => q.name === k + ".quaternion"),
      td = k[0] === "t" && k[1] === "a" && T.find((q) => q.name === k + ".position");
    return { b: m.by[k], f: tr && tr.createInterpolant(), g: td && td.createInterpolant(), d: m.act.Di.getClip().duration, q0: new an(), p0: new nt(), on: !1 };
  }));
  for (const x of X) {
    if (!x.f || !x.b) continue;
    x.q0.copy(x.b.quaternion);
    x.on = !0;
    x.b.quaternion.slerp(GN_Q1.fromArray(x.f.evaluate(pha * x.d)), w);
    x.g && (x.p0.copy(x.b.position), x.b.position.lerp(GT_V.fromArray(x.g.evaluate(pha * x.d)), w));
  }
}
/* trả xương chân về giá trị của bộ trộn, gọi trước mixer.update */
function sqhChanTra(m) {
  for (const x of m.chanDi || []) x.on && (x.b.quaternion.copy(x.q0), x.g && x.b.position.copy(x.p0), (x.on = !1));
}
/* ngã ngửa, cờ đổ theo người; nằm vài giây rồi chìm */
Gf.prototype.sqhNgaMoi = function (t) {
  const y = this.heightAt(t.x, t.z),
    to = t.type === "si_quan" ? 1.7 : 1;
  (this.sqhNga ||= []).push({ id: t.id, type: t.type, x: t.x, z: t.z, yaw: t.yaw, t: 0, nam: 7, dap: 0 });
  this.flash1(t.x, y + 5 * to, t.z, 5 * to, [4, 2.2, 0.9], 0.08);
  this.sparks(t.x, y + 5 * to, t.z, 12, 17, [4, 2, 0.7], 0.85 * to, 0.4);
  for (let i = 0; i < 3; i++) this.puff(t.x, y + 4, t.z, 1.4 * to, 4.6 * to, 1 + ft() * 0.6, 0.24, 0.45, (ft() - 0.5) * 3, 3, (ft() - 0.5) * 3, 0.1 * i);
};
Gf.prototype.sqhNgaVe = function (e, terr, trong) {
  const L = this.sqhNga;
  if (!L || !L.length) return;
  for (const c of L) {
    c.t += e;
    if (!trong(c.x, c.z)) continue;
    const C = SQH_H[c.type],
      m = glbBody(SQH_M[c.type], c, this.scene),
      k = gtDo(c.t),
      hx = -Math.sin(c.yaw),
      hz = -Math.cos(c.yaw),
      goc = k * (Math.PI / 2 - 0.05),
      chim = Math.max(0, (c.t - c.nam) / GTV.chim);
    sqhMuc(this, m);
    C.sm && gnTra(m);
    C.sm || sqhChanTra(m);
    for (const a in m.act) m.act[a].setEffectiveWeight(0);
    m.act.Dung.time = 0;
    m.act.Dung.setEffectiveWeight(1);
    m.mixer.update(0);
    if (!c.dap && k >= 1) (c.dap = 1), this.dustRing(c.x + hx * C.s * 0.9, c.z + hz * C.s * 0.9, C.sm ? 4.5 : 2.6, 8, 0.4);
    GT_Q.setFromAxisAngle(GT_V.set(hz, 0, -hx), goc);
    GT_Q2.setFromAxisAngle(GT_Y, c.yaw);
    m.root.quaternion.copy(GT_Q.multiply(GT_Q2));
    m.root.position.set(c.x, terr.at(c.x, c.z) + vucHinh(c.x, c.z) + Math.sin(goc) * 0.32 * C.s - chim * C.s, c.z);
    m.root.scale.setScalar(C.s);
  }
  this.sqhNga = L.filter((c) => c.t < c.nam + GTV.chim);
};
/* cuối mỗi khung hình: bản mô hình không ai dùng thì về kho */
function sqhXong() {
  for (const k in SQH_M) glbFree(SQH_M[k]);
}
/* súng lục nổ: chớp, khói đầu nòng, vỏ đạn, vệt đạn tới đích */
Gf.prototype.sqBan = function (t) {
  const yaw = Math.atan2(t.tx - t.x, t.tz - t.z),
    l = lmDiem(this, SQH_H[t.sm ? "si_quan" : "chinh_uy"].nong, t.x, t.z, yaw),
    k = t.sm ? 1.7 : 1,
    u = [t.tx, this.heightAt(t.tx, t.tz) + 2.2 + (t.ty || 0), t.tz];
  this.flash1(...l, 4.6 * k, [5, 2.9, 0.9], 0.09);
  this.puff(l[0], l[1], l[2], 0.9 * k, 3.4 * k, 0.7, 0.5, 0.36, Math.sin(yaw) * 6, 1.6, Math.cos(yaw) * 6);
  this.gtVo(l, yaw, 0.17 * k);
  this.fx.length > 900 ? this.beam(l, u, 0.26 * k, 0.08, 16753200, 3) : this.gtDan(l, u, 0.34 * k, GT_DAN, () => this.gtCham(u, 1.35 * k, yaw));
};
/* ảnh thẻ quân: thế đứng cầm cờ */
Gf.prototype.sqhIcon = function (loai, e = 112, cv = !1) {
  const m = SQH_M[loai],
    C = SQH_H[loai],
    i = this.renderer,
    o = new Ni(),
    prev = m.root.parent;
  o.environment = this.env;
  for (const Y of this.lights) o.add(Y.clone());
  prev && prev.remove(m.root);
  o.add(m.root);
  C.sm ? gnTra(m) : sqhChanTra(m);
  sqhMuc(this, m, !0);
  m.root.visible = !0;
  m.root.position.set(0, 0, 0);
  m.root.quaternion.setFromAxisAngle(GT_Y, 0.42);
  m.root.scale.setScalar(C.s);
  for (const k in m.act) m.act[k].setEffectiveWeight(0);
  m.act.Dung.time = 0.5;
  m.act.Dung.setEffectiveWeight(1);
  m.mixer.update(0);
  m.root.updateMatrixWorld(!0);
  const [f, y, lx] = C.the,
    x = new Ui(-f / 2, f / 2, f / 2, -f / 2, 0.1, 400),
    g = new On(e, e, { samples: 4 }),
    mc = i.getClearColor(new Lt()),
    ca = i.getClearAlpha(),
    b = new Uint8Array(e * e * 4);
  x.position.set(lx, y + 60 * Math.sin(0.3), 60 * Math.cos(0.3));
  x.lookAt(new nt(lx, y, 0));
  i.setClearColor(0, 0);
  i.setRenderTarget(g);
  i.clear();
  i.render(o, x);
  i.readRenderTargetPixels(g, 0, 0, e, e, b);
  i.setRenderTarget(null);
  i.setClearColor(mc, ca);
  g.dispose();
  o.remove(m.root);
  prev && prev.add(m.root);
  m.root.visible = !1;
  const w = document.createElement("canvas");
  w.width = w.height = e;
  const ctx = w.getContext("2d"),
    _ = ctx.createImageData(e, e);
  for (let Y = 0; Y < e; Y++)
    for (let j = 0; j < e; j++) {
      const K = ((e - 1 - Y) * e + j) * 4,
        Q = (Y * e + j) * 4,
        ot = b[K + 3];
      for (let q = 0; q < 3; q++) _.data[Q + q] = Math.pow(Math.min(1, b[K + q] / Math.max(1, ot)), 1 / 2.2) * 255;
      _.data[Q + 3] = ot;
    }
  ctx.putImageData(_, 0, 0);
  return cv ? w : w.toDataURL("image/png");
};
