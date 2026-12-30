/**
 * Titan T-36 Light: dựng hình. Một mẫu mô hình (data/nhan_vat/titan36.js) được nhân bản cho từng chiếc (tối đa 3),
 * mỗi chiếc có bộ xương và bộ trộn hoạt ảnh riêng; vật liệu, ảnh bề mặt và hình học dùng chung.
 * Lớp hoạt ảnh: thân (Chassis), từng chân (R0..L2: Link/Shin/Foot), xoay thân (Traverse), hai pháo chính, hai pháo vai,
 * pháo nóc, bệ phóng. Mỗi lớp chỉ do một clip (hai khi đang chuyển 0,2 giây) điều khiển.
 * Chân hỏng: lớp chân đó phát T36_Damage_<chân> và giữ tư thế cuối tới khi sửa, rồi đảo ngược để phục hồi.
 * Dịch chuyển gốc (nút T36) bị bỏ: vị trí do game điều khiển. Mọi mesh FX_ bị ẩn (đạn thật do game tạo).
 */
var T6M = null;
var T6_LOADING = null;
const T6_GROUPS = ["body", "R0", "R1", "R2", "L0", "L1", "L2", "torso", "cannon", "flak", "roof", "launch"];
function t6GroupOf(name) {
  let m = /^(Link|Shin|Foot)_([RL][012])$/.exec(name);
  if (m) return m[2];
  if (name === "Chassis") return "body";
  if (name === "Traverse") return "torso";
  if (/^Cannon_[RL]$/.test(name)) return "cannon";
  if (/^Flak_[RL]$/.test(name)) return "flak";
  if (name === "Heavy_AA") return "roof";
  if (/^Launcher_[RL]$/.test(name)) return "launch";
  return null;
}
function t6LoadScript() {
  if (T6_LOADING) return T6_LOADING;
  T6_LOADING = new Promise((ok) => {
    if (globalThis.__T36) return ok();
    let s = document.createElement("script");
    s.src = "data/nhan_vat/titan36.js";
    s.onload = s.onerror = () => ok();
    document.head.appendChild(s);
  }).then(() => t6LoadAsset());
  return T6_LOADING;
}
async function t6LoadAsset() {
  if (T6M !== null || !globalThis.__T36) return T6M;
  try {
    const bytes = await gzUnpack(globalThis.__T36);
    globalThis.__T36 = null;
    const J = glbRead(bytes).json;
    const m = await glbScene(bytes, (mat) => mqMat(mat), { bitmap: !0 });
    J.materials.forEach((jm, i) => {
      let a = (jm.pbrMetallicRoughness?.baseColorFactor || [1, 1, 1, 1])[3];
      (a < 1 || jm.alphaMode === "BLEND") && ((m.mats[i].transparent = !0), (m.mats[i].opacity = a), (m.mats[i].depthWrite = !1));
    });
    for (const o of m.objs) if (/^FX_/.test(o.name)) o.visible = !1;
    m.root.rotation.order = "YXZ";
    const bb = new Vn().setFromBufferAttribute(m.meshes[0].geometry.attributes.position);
    m.footY = -bb.min.y;
    m.height = bb.max.y - bb.min.y;
    /* clip con theo lớp; bỏ kênh của nút gốc T36 (dịch chuyển gốc) và mọi nút FX_ */
    m.sub = {};
    m.dur = {};
    m.live = new Set(["Traverse", "Chassis"]);
    for (const k in m.clips) {
      const c = m.clips[k],
        by = {};
      m.dur[k] = c.duration;
      for (const tr of c.tracks) {
        const nm = tr.name.split(".")[0],
          g = t6GroupOf(nm);
        g && ((by[g] ||= []).push(tr), m.live.add(nm));
      }
      m.sub[k] = {};
      for (const g in by) m.sub[k][g] = new $o(k + "|" + g, c.duration, by[g]);
    }
    m.inst = [];
    T6M = m;
    typeof Ac === "object" && typeof vt === "object" && vt && t6CardIcon();
    try {
      if (typeof vt === "object" && vt && vt.renderer) {
        let o = t6Make();
        o.root.visible = !1;
        vt.scene.add(o.root);
        o.added = !0;
        m.inst.push(o);
        vt.renderer.compile(o.root, vt.camera, vt.scene);
      }
    } catch (e) {}
  } catch (e) {
    console.error("Titan T-36: không dựng được mô hình", e);
    T6M = !1;
  }
  return T6M;
}
function t6CardIcon() {
  try {
    let im = vt.icon("titan36");
    if (!im) return;
    Ac.titan36 = im;
    let b = document.querySelector("#d_titan36 img");
    b && (b.src = im);
  } catch (e) {}
}
/* nhân bản một chiếc: bộ xương riêng, bộ trộn riêng */
function t6Make() {
  let m = T6M,
    root = m.root.clone(!0),
    by = {};
  root.traverse((o) => o.name && (by[o.name] = o));
  root.traverse((o) => {
    if (o.isSkinnedMesh) {
      let sk = o.skeleton,
        bones = sk.bones.map((b) => by[b.name]);
      o.bind(new Mu(bones, sk.boneInverses.map((x) => x.clone())), o.bindMatrix);
    }
  });
  let mixer = new yp(root),
    act = {};
  for (let k in m.sub) {
    act[k] = {};
    for (let g in m.sub[k]) {
      let a = mixer.clipAction(m.sub[k][g]);
      a.play();
      a.setEffectiveWeight(0);
      act[k][g] = a;
    }
  }
  let st = {};
  for (let g of T6_GROUPS) st[g] = { key: "", t: 0, from: "", fromT: 0, fade: 1, on: [] };
  let rest = {};
  for (let nm of ["Traverse", "Chassis"]) by[nm] && (rest[nm] = { q: by[nm].quaternion.clone(), p: by[nm].position.clone() });
  glbLean(root, m.live);
  return { root, by, mixer, act, st, rest, unit: null, seen: !1, added: !1, twist: 0, legT: {}, lastPh: 0 };
}
function t6Inst(s, M) {
  let m = T6M;
  if (!m) return null;
  let o = m.inst.find((q) => q.unit === M.id);
  if (!o) {
    o = m.inst.find((q) => q.unit === null || !s.game.defs.some((d) => d.id === q.unit));
    if (!o) {
      if (m.inst.length >= 6) return null;
      o = t6Make();
      m.inst.push(o);
    }
    o.unit = M.id;
    o.legT = {};
  }
  o.added || (s.scene.add(o.root), (o.added = !0));
  return o;
}
/* clip và thời điểm cho từng lớp */
function t6Pick(m, M, g) {
  let T = M.t6 || {},
    A = T.act,
    D = T.dodge && T.dodge.act,
    out = {},
    walk = (T.moved || 0) > 0.05,
    br = T.legs ? T.legs.filter((l) => l.off).length : 0,
    code = g.map.codeAt(M.x, M.z),
    idle = ["T36_Idle", (g.time * 1) % m.dur.T36_Idle];
  let body;
  if (A && A.k !== "E") body = [A.clip, Math.min(A.t, m.dur[A.clip] - 0.001)];
  else if (D) body = [D.side > 0 ? "T36_Dodge_Left" : "T36_Dodge_Right", Math.min(D.t, 0.599)];
  else if (br >= T6P.legs.immobileAt) body = ["T36_Immobilized", g.time % m.dur.T36_Immobilized];
  else if (walk) body = code === 9 ? ["T36_Climb", ((T.walkPh || 0) * 0.8) % m.dur.T36_Climb] : ["T36_Walk_InPlace", (T.walkPh || 0) * 0.8];
  else if (T.high && T.high.on) body = ["T36_High_Ground", Math.min(1.2, (T.high.t - 1) * 1.2)];
  else body = idle;
  out.body = body;
  for (let k of T6_LEGS) out[k] = body;
  out.torso = body;
  /* lớp vũ khí: chiêu E chỉ điều khiển vũ khí trên (vẫn đi được) */
  let up = A && (A.k === "E" || A.k === "R" || A.k === "Q" || A.k === "W") ? [A.clip, Math.min(A.t, m.dur[A.clip] - 0.001)] : null;
  let since = (k) => g.time - (M["t6L_" + k] || -99);
  out.cannon = up && A.k !== "E" ? up : since("c") < 0.3 ? ["T36_Twin_Cannons", Math.min(m.dur.T36_Twin_Cannons - 0.001, 0.05 + since("c"))] : body;
  out.flak = up ? up : since("f") < 0.25 ? ["T36_Anti_Air", (g.time * 2) % m.dur.T36_Anti_Air] : body;
  out.roof = up && A.k !== "Q" && A.k !== "W" ? up : since("h") < 1.2 ? ["T36_Roof_Hunter", Math.min(m.dur.T36_Roof_Hunter - 0.001, 1.0 + since("h"))] : body;
  out.launch = up && A.k !== "Q" && A.k !== "W" ? up : T.sam && T.sam.left > 0 ? ["T36_Missile_Salvo", Math.min(3.9, 0.9 + (T6W.sam.count - T.sam.left) * 0.25)] : body;
  return out;
}
Gf.prototype.t6Draw = function (M, g, dt, terr) {
  let o = t6Inst(this, M);
  if (!o) return;
  dt = Math.min(dt, 0.05);
  o.seen = !0;
  T6M.bigT = performance.now() / 1e3;
  bigWake(T6M);
  let m = T6M,
    T = M.t6 || {},
    X = ttTmp(),
    sc = (T6_H / m.height) * (M.born !== void 0 ? Ri((g.time - M.born) / 0.5, 0.4, 1) : 1),
    y = terr.at(M.x, M.z) + (M.floor || 0);
  o.root.visible = o.root.matrixWorldAutoUpdate = !0;
  o.root.position.set(M.x, y + m.footY * sc, M.z);
  ddGoc(this, M, o.root, dt, m.footY * sc);
  o.root.scale.setScalar(sc);
  /* về tư thế nghỉ trước khi trộn: tránh cộng dồn phép xoay thân trên qua từng khung */
  for (let nm in o.rest) (o.by[nm].quaternion.copy(o.rest[nm].q), o.by[nm].position.copy(o.rest[nm].p));
  let want = t6Pick(m, M, g);
  /* chân hỏng: phát Damage tới cuối rồi giữ; sửa xong thì đảo ngược */
  for (let L of T.legs || []) {
    let lt = o.legT[L.k] ?? 0,
      D = m.dur["T36_Damage_" + L.k] || 0.8;
    lt = L.off ? Math.min(D, lt + dt) : Math.max(0, lt - dt);
    o.legT[L.k] = lt;
    lt > 0 && (want[L.k] = ["T36_Damage_" + L.k, Math.min(D - 0.001, lt)]);
  }
  for (let gk of T6_GROUPS) {
    let S = o.st[gk],
      w = want[gk];
    for (let a of S.on) a.setEffectiveWeight(0);
    S.on = [];
    if (!w) continue;
    let [clip, tt] = w;
    if (clip !== S.key) {
      S.from = S.key;
      S.fromT = S.t;
      S.fade = 0;
      S.key = clip;
    }
    S.fade = Math.min(1, S.fade + dt / 0.2);
    S.t = tt;
    let a = o.act[clip] && o.act[clip][gk];
    if (a) {
      a.time = Math.max(0, Math.min(tt, m.dur[clip] - 0.001));
      a.setEffectiveWeight(S.fade);
      S.on.push(a);
    }
    let b = S.from && S.fade < 1 && o.act[S.from] && o.act[S.from][gk];
    if (b) {
      b.time = Math.max(0, Math.min(S.fromT, m.dur[S.from] - 0.001));
      b.setEffectiveWeight(1 - S.fade);
      S.on.push(b);
    }
  }
  mixForce(o, o.mixer, Object.keys(o.rest));
  o.mixer.update(0);
  /* xoay thân trên về hướng ngắm khi không có chiêu điều khiển thân */
  let A = T.act,
    own = A && (A.k === "R" || A.k === "Q" || A.k === "F"),
    tw = own ? (A.k === "R" ? 0 : uc((M.aim ?? M.yaw) - M.yaw) * 0.6) : uc((M.aim ?? M.yaw) - M.yaw);
  if (A && A.k === "R") tw = 0;
  o.twist += uc(tw - o.twist) * Math.min(1, dt * 7);
  X.q.setFromAxisAngle(X.ax, o.twist);
  o.by.Traverse.quaternion.premultiply(X.q);
  /* bụi bước chân theo mốc footfall của Walk_InPlace (chỉ hình ảnh) */
  if ((T.moved || 0) > 0.05) {
    let p0 = o.lastPh * 0.8,
      p1 = (T.walkPh || 0) * 0.8,
      ev = T6A.T36_Walk_InPlace.events;
    if (p1 !== p0)
      for (let e of ev) {
        let hit = p1 >= p0 ? e.time > p0 && e.time <= p1 : e.time > p0 || e.time <= p1;
        if (hit && ttLod(this) > 0.45 && ft() < 0.5) {
          let f = T6_FOOT[e.node.slice(5)];
          if (f) {
            let c = Math.cos(M.yaw),
              sn = Math.sin(M.yaw),
              x = M.x + f[0] * T6_S * c + f[2] * T6_S * sn,
              z = M.z - f[0] * T6_S * sn + f[2] * T6_S * c;
            this.dustRing(x, z, 3, 3, 0.35);
          }
        }
      }
  }
  o.lastPh = T.walkPh || 0;
  /* đánh dấu chỉ huy: vòng ngắm cam */
  if (T.mark && T.mark.hp > 0 && ft() < dt * 6) {
    let k = T.mark;
    this.ring(k.x, k.z, k.r + 4, k.r + 7, 0.25, 16748843, 1.3);
  }
  t6DrawProj(this, M, terr);
};
function t6DrawProj(s, M, terr) {
  let T = M.t6;
  if (!T) return;
  let L = ttLod(s);
  ttStreakInit(s);
  for (let p of T.proj) {
    if (p.k === "sh") {
      let y = terr.at(p.x, p.z) + p.y * Math.max(0.2, 1 - p.go / p.len);
      s.ttStreak([p.x - p.dx * 7, y, p.z - p.dz * 7], [p.x, y, p.z], p.big ? 1.2 : 0.8, 1.6, 1, 0.4);
      ft() < 0.4 && s.light.push(p.x, y, p.z, p.big ? 4 : 2.5, 2.4, 1.3, 0.4);
    } else if (p.k === "hk") {
      s.flare.push(p.x, p.y, p.z, 3, 4, 2.4, 0.8, 1, 0);
      s.light.push(p.x, p.y, p.z, 4, 2, 1.2, 0.3);
    } else if (p.k === "ms") {
      if (p.t < 0) continue;
      s.flare.push(p.x, p.y, p.z, 3, 5, 2.6, 0.7, 1, ft() * 6);
      ft() < 0.6 * L && s.puff(p.x, p.y, p.z, 0.8, 3.2, 0.9 + ft() * 0.4, 0.6, 0.5, 0, 1, 0);
    }
  }
}
Gf.prototype.t6End = function () {
  let m = T6M;
  if (!m) return;
  for (let o of m.inst) {
    o.seen || (o.root.visible = !1);
    o.seen = !1;
  }
};
function t6Event(s, t) {
  let h = (x, z) => s.heightAt(x, z),
    L = ttLod(s);
  switch (t.k) {
    case "t6_fire": {
      let y = h(t.x, t.z) + t.y,
        M = s.game.defs.find((d) => d.type === "titan36" && At(d.x - t.x, d.z - t.z) < 30);
      M && (M.t6L_c = s.time);
      ft() < 0.7 && s.flash1(t.x, y, t.z, t.big ? 6 : 3.5, [2.4, 1.6, 0.7], 0.06);
      ft() < 0.4 * L && s.puff(t.x, y, t.z, 1.4, 4, 0.7, 0.4, 0.5, Math.sin(t.a) * 5, 1.5, Math.cos(t.a) * 5);
      return !0;
    }
    case "t6_boom":
      t.big || ttBoomOk(s, t.x, t.z) ? s.explode(t.x, t.z, Math.max(2.5, t.r), t.big ? "tank" : "mini") : s.ring(t.x, t.z, 1, t.r * 1.5, 0.25, 10149119, 0.5);
      return !0;
    case "t6_flak": {
      let a = [t.x, h(t.x, t.z) + t.y, t.z],
        b = [t.tx, h(t.tx, t.tz) + t.ty, t.tz],
        M = s.game.defs.find((d) => d.type === "titan36" && At(d.x - t.x, d.z - t.z) < 30);
      M && (M.t6L_f = s.time);
      s.beam(a, b, 0.3, 0.05, t.icpt ? 16764006 : 16757580, 2);
      ft() < 0.5 * L && s.sparks(b[0], b[1], b[2], t.icpt ? 5 : 2, 10, [4, 2.4, 0.8], 0.4, 0.25);
      return !0;
    }
    case "t6_hunt": {
      let M = s.game.defs.find((d) => d.id === t.id);
      M && (M.t6L_h = s.time);
      s.flash1(t.x, h(t.x, t.z) + t.y, t.z, 6, [2.6, 1.8, 0.8], 0.08);
      return !0;
    }
    case "t6_hhit":
      s.flash1(t.x, t.y, t.z, 7, [3, 2, 1], 0.1);
      s.sparks(t.x, t.y, t.z, Math.round(10 * L), 18, [4, 2.4, 1], 0.5, 0.3);
      return !0;
    case "t6_launch":
      return !0;
    case "t6_mboom":
      t.air ? (s.flash1(t.x, t.y, t.z, t.r * 1.4, [3, 2.2, 1], 0.15), s.sparks(t.x, t.y, t.z, Math.round(16 * L), 24, [4, 2.6, 1], 0.6, 0.3)) : ttBoomOk(s, t.x, t.z) ? s.explode(t.x, t.z, t.r, "rocket") : s.ring(t.x, t.z, 1, t.r * 1.6, 0.3, 10149119, 0.6);
      return !0;
    case "t6_pulse":
      s.ring(t.x, t.z, 3, t.r * 1.5, 0.5, 13087836, 1.2);
      s.dustRing(t.x, t.z, t.r * 0.6, Math.round(12 * L), 0.5);
      ttJolt(s, t.x, t.z, 0.5);
      return !0;
    case "t6_takeoff":
      s.dustRing(t.x, t.z, 8, Math.round(12 * L), 0.5);
      return !0;
    case "t6_land":
      for (let k = 0; k < 3; k++) s.ring(t.x, t.z, 2 + k * 4, 12 + k * 7, 0.45 + k * 0.1, 13087836, 1.2 - k * 0.25);
      s.dustRing(t.x, t.z, 14, Math.round(18 * L), 0.7);
      s.chunks_(t.x, t.z, Math.round(18 * L), 18, 0.7, [4867688, 2894404]);
      ttJolt(s, t.x, t.z, 0.8);
      return !0;
    case "t6_markdead":
      s.ring(t.x, t.z, 2, t.r, 0.6, 16748843, 1.4);
      return !0;
    case "t6_leg":
      t.off && s.sparks(t.x, h(t.x, t.z) + 6, t.z, 14, 16, [4, 2, 0.8], 0.6, 0.35);
      return !0;
    case "t6_mark":
    case "t6_cast":
    case "t6_dodge":
    case "t6_high":
      return !0;
  }
  return !1;
}
Gf.prototype.t6Icon = function (e = 112, cv = !1) {
  let m = T6M;
  if (!m) return "";
  let o = m.inst[0] || (m.inst.push(t6Make()), m.inst[0]),
    i = this.renderer,
    sc = new Ni();
  sc.environment = this.env;
  for (let Y of this.lights) sc.add(Y.clone());
  let prev = o.root.parent;
  prev && prev.remove(o.root);
  sc.add(o.root);
  o.root.visible = !0;
  o.root.position.set(0, m.footY, 0);
  o.root.rotation.set(0, 0.6, 0);
  o.root.scale.setScalar(1);
  for (let k in o.act) for (let g in o.act[k]) o.act[k][g].setEffectiveWeight(0);
  for (let g in o.act.T36_Idle) ((o.act.T36_Idle[g].time = 0), o.act.T36_Idle[g].setEffectiveWeight(1));
  o.mixer.update(0);
  o.root.updateMatrixWorld(!0);
  let f = m.height * 1.25,
    q = new nt(0, m.height * 0.5, 0),
    x = new Ui(-f / 2, f / 2, f / 2, -f / 2, 0.01, 40);
  x.position.set(0, q.y + 6 * Math.sin(0.5), 6 * Math.cos(0.5));
  x.lookAt(q);
  let G = new On(e, e, { samples: 4 }),
    mc = i.getClearColor(new Lt()),
    ca = i.getClearAlpha(),
    b = new Uint8Array(e * e * 4);
  (i.setClearColor(0, 0), i.setRenderTarget(G), i.clear(), i.render(sc, x), i.readRenderTargetPixels(G, 0, 0, e, e, b), i.setRenderTarget(null), i.setClearColor(mc, ca), G.dispose());
  sc.remove(o.root);
  prev && prev.add(o.root);
  o.root.visible = !1;
  for (let k in o.st) ((o.st[k].key = ""), (o.st[k].on = []));
  let w = document.createElement("canvas");
  w.width = w.height = e;
  let ctx = w.getContext("2d"),
    _ = ctx.createImageData(e, e);
  for (let Y = 0; Y < e; Y++)
    for (let j = 0; j < e; j++) {
      let K = ((e - 1 - Y) * e + j) * 4,
        Q = (Y * e + j) * 4,
        ot = b[K + 3];
      for (let tt = 0; tt < 3; tt++) _.data[Q + tt] = Math.pow(Math.min(1, b[K + tt] / Math.max(1, ot)), 1 / 2.2) * 255;
      _.data[Q + 3] = ot;
    }
  ctx.putImageData(_, 0, 0);
  return cv ? w : w.toDataURL("image/png");
};
