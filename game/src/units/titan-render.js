/**
 * Titan T-35: phần dựng hình (gắn thêm vào lớp dựng hình Gf).
 * Hoạt ảnh phối hợp theo nhóm khớp (chân, thân, tay phải + Gatling, tay trái + Plasma, 10 ụ phòng không, hiệu ứng):
 * mỗi nhóm chỉ do một hoạt ảnh (hoặc hai khi đang chuyển 0,2 giây) điều khiển nên các khớp không tranh nhau.
 * Khi game điều khiển vị trí: chân dùng Walk_InPlace, thời gian lấy từ pha bước chân của mô phỏng (bước chân trùng sát thương).
 * Sau hoạt ảnh: vặn thân trên theo hướng ngắm, quay nòng Gatling theo tốc độ nòng, xoay từng ụ phòng không theo mục tiêu thật,
 * khuỵu chân khi quá nhiệt. Hiệu ứng dựng sẵn được bật/tắt theo hoạt ảnh; nút đang ẩn thì không vẽ (bớt lệnh vẽ).
 */
/* khớp do mã chỉnh thêm sau khi trộn hoạt ảnh */
var TT_CODED = ["Reactor", "Elbow_R", "Elbow_L", "Pelvis", "Knee_L", "Knee_R", "Femur_L", "Femur_R", "Ankle_L", "Ankle_R", "Rotor_7"];
var TT_TMP = { v: null, q: null, q2: null, m: null };
function ttTmp() {
  if (!TT_TMP.v) {
    TT_TMP.v = new nt();
    TT_TMP.v2 = new nt();
    TT_TMP.q = new an();
    TT_TMP.q2 = new an();
    TT_TMP.m = new Kt();
    TT_TMP.ax = new nt(0, 1, 0);
    TT_TMP.az = new nt(0, 0, 1);
    TT_TMP.axx = new nt(1, 0, 0);
    TT_TMP.e = new Bo(0, 0, 0, "YXZ");
  }
  return TT_TMP;
}
/* ngân sách hiệu ứng nổ đầy đủ cho đạn Titan: tối đa ~16 vụ/giây, và chỉ khi nằm trong màn hình */
function ttBoomOk(s, x, z) {
  let now = s.time;
  s.ttBB === void 0 && ((s.ttBB = 5), (s.ttBT = now));
  s.ttBB = Math.min(5, s.ttBB + (now - s.ttBT) * 5);
  s.ttBT = now;
  let b = s.bounds(10);
  if (!(x > b[0] && x < b[1] && z > b[2] && z < b[3])) return !1;
  if (s.ttBB < 1) return !1;
  s.ttBB--;
  return !0;
}
/* rung camera theo khoảng cách tới Titan, không cộng dồn (lấy mức lớn nhất, trần 1,8) và không chớp trắng màn hình */
function ttJolt(s, x, z, n) {
  if (typeof tr !== "undefined" && tr) return;
  let b = s.bounds(30),
    k = x > b[0] && x < b[1] && z > b[2] && z < b[3] ? 1 : 0.12;
  s.shake = Math.min(1.8, Math.max(s.shake, n * k));
}
/* độ chi tiết hiệu ứng theo khoảng cách camera (mức phóng): 1 gần, 0,3 khi thu nhỏ hết */
var ttLod = (s) => Math.max(0.3, Math.min(1, (s.zoom - 2.6) / 6));
/* đầu nòng thật của Titan trong khung vừa vẽ (thế giới): "gat" Gatling, "pl" Plasma, "aa" ụ thứ i, "sam" giàn tên lửa bên i (-1 phải, 1 trái).
   Mô phỏng vẫn dùng điểm bắn cố định TT_PT, TT_AA; chỉ hình lửa, vệt đạn được kéo về đúng nòng. Chưa vẽ lần nào thì trả null. */
const TT_NONG = { gat: ["Rotor_7", 0.45], pl: ["Charge_0382", 0], aa: ["AA_0", 0.118], sam: ["SAM_", 0.02] };
function ttMui(k, i) {
  if (!TTA || !TTA.root.visible) return null;
  let [nm, z] = TT_NONG[k],
    o = TTA.by[k === "aa" || k === "sam" ? nm + i : nm];
  if (!o) return null;
  let v = ttTmp().v2.set(0, 0, z);
  o.updateWorldMatrix(!0, !1);
  v.applyMatrix4(o.matrixWorld);
  return [v.x, v.y, v.z];
}
/* đạn mới rời nòng: kéo điểm vẽ p từ điểm bắn của mô phỏng (g) về đầu nòng thật, nhạt dần theo w từ 1 tới 0 */
function ttKeo(p, g, w, q) {
  if (w > 0 && q) for (let i = 0; i < 3; i++) p[i] += (q[i] - g[i]) * w;
  return p;
}
function ttEvent(s, t) {
  let h = (x, z) => s.heightAt(x, z),
    L = ttLod(s);
  switch (t.k) {
    case "tt_gat": {
      let y = h(t.x, t.z) + t.y,
        N = ttMui("gat");
      N && ((t.x = N[0]), (y = N[1]), (t.z = N[2]));
      ft() < 0.6 && s.flash1(t.x, y, t.z, t.q ? 4 : 5.5, [2.2, 1.5, 0.7], 0.06);
      ft() < 0.5 * L && s.flame(t.x + Math.sin(t.aim) * 2, y, t.z + Math.cos(t.aim) * 2, 1.6, 3.5, 0.08, [2.4, 1.1, 0.3]);
      ft() < 0.35 * L && s.puff(t.x, y, t.z, 2, 7, 0.9, 0.42, 0.5, Math.sin(t.aim) * 7, 2, Math.cos(t.aim) * 7);
      if (t.q && ft() < 0.5 * L) {
        /* vỏ đạn rơi */
        let rx = Math.cos(t.aim),
          rz = -Math.sin(t.aim);
        s.sparks(t.x - rx * 3, y - 2, t.z - rz * 3, 1, 6, [2.6, 1.8, 0.6], 0.5, 0.7);
      }
      return !0;
    }
    case "tt_qend": {
      let y = h(t.x, t.z);
      ft() < 0.6 * L && s.sparks(t.x, y + 1, t.z, 3, 14, [4, 2, 0.6], 0.6, 0.35);
      ft() < 0.4 * L && s.puff(t.x, y + 0.5, t.z, 1.5, 5, 0.8, 0.4, 0.6, 0, 1.5, 0);
      ft() < 0.25 && s.scorch.add(s.game.terrain, t.x, t.z, 2.2);
      return !0;
    }
    case "tt_aa": {
      let a = ttMui("aa", t.i) || [t.x + (t.b ? 0.3 : -0.3), h(t.x, t.z) + t.y, t.z],
        b = [t.tx, h(t.tx, t.tz) + t.ty, t.tz];
      s.beam(a, b, 0.35, 0.06, t.icpt ? 16764006 : 16757580, 2.2);
      ft() < 0.5 * L && s.flash1(a[0], a[1], a[2], 2, [2.4, 1.8, 0.8], 0.05);
      ft() < 0.5 * L && s.sparks(b[0], b[1], b[2], t.icpt ? 6 : 2, 12, [4, 2.4, 0.8], 0.5, 0.25);
      t.icpt && s.flash1(b[0], b[1], b[2], 4, [2.6, 2, 0.8], 0.12);
      return !0;
    }
    case "tt_charge":
      return !0;
    case "tt_pl": {
      let y = h(t.x, t.z) + t.y,
        N = ttMui("pl");
      N && ((t.x = N[0]), (y = N[1]), (t.z = N[2]));
      s.flash1(t.x, y, t.z, t.big ? 16 : 11, [0.8, 1.8, 3.4], 0.16);
      s.ring(t.x, t.z, 3, 22, 0.4, 5298431, 1.5);
      ttJolt(s, t.x, t.z, 0.45);
      return !0;
    }
    case "tt_plboom": {
      let y = h(t.x, t.z);
      s.explode(t.x, t.z, t.r, "plasma");
      s.ring(t.x, t.z, 2, t.r * 2.4, 0.55, 5298431, 2);
      s.flash1(t.x, y + 6, t.z, t.big ? 18 : 13, [1, 2, 3.4], 0.18);
      s.scorch.add(s.game.terrain, t.x, t.z, t.r * 0.9);
      ttJolt(s, t.x, t.z, t.big ? 0.9 : 0.6);
      return !0;
    }
    case "tt_mboom":
      ttBoomOk(s, t.x, t.z) ? s.explode(t.x, t.z, t.r, "rocket") : s.blasts.boom(t.x, t.z, t.r, { power: 0.6, meteors: !1, burn: !1 });
      return !0;
    case "tt_sam":
      return !0;
    case "tt_stomp":
      for (let k = 0; k < 3; k++) s.ring(t.x, t.z, 2 + k * 3, 22 + k * 9, 0.45 + k * 0.12, 13087836, 1.1 - k * 0.2);
      s.dustRing(t.x, t.z, 12, Math.round(16 * L), 0.7);
      s.chunks_(t.x, t.z, Math.round(16 * L), 16, 0.7, [4867688, 2894404]);
      s.scorch.add(s.game.terrain, t.x, t.z, 6);
      ttJolt(s, t.x, t.z, 0.8);
      return !0;
    case "tt_step": {
      s.ring(t.x, t.z, 2, 26, 0.6, 9133914, 0.9);
      s.dustRing(t.x, t.z, 9, Math.round(10 * L), 0.5);
      L > 0.5 && s.chunks_(t.x, t.z, 5, 10, 0.5, [4867688, 2894404]);
      ttJolt(s, t.x, t.z, 0.4);
      return !0;
    }
    case "tt_wstomp": {
      for (let k = 0; k < 6; k++) s.ring(t.x, t.z, 3 + k * 2, 14 + k * 6, 0.5 + k * 0.12, 13087836, 1.3 - k * 0.15);
      s.dustRing(t.x, t.z, 18, Math.round(22 * L), 0.9);
      s.chunks_(t.x, t.z, Math.round(36 * L), 26, 0.9, [4867688, 2894404, 6511224]);
      s.leaveRubble(t.x, t.z, 12, Math.round(14 * L), 0.9);
      s.scorch.add(s.game.terrain, t.x, t.z, 10);
      ttJolt(s, t.x, t.z, 1.4);
      return !0;
    }
    case "tt_wfire":
      s.flash1(t.x, h(t.x, t.z) + 4, t.z, 16, [0.8, 1.7, 3], 0.25);
      s.ring(t.x, t.z, 2, 18, 0.5, 5298431, 2);
      ttJolt(s, t.x, t.z, 0.8);
      return !0;
    case "tt_wcrack": {
      for (let j = 0; j < t.n; j++) {
        let a = t.a0 + (j / t.n) * Math.PI * 2,
          dx = Math.sin(a),
          dz = Math.cos(a);
        for (let q = 0; q < 5; q++) {
          let x0 = t.x + dx * (t.len * q) / 5,
            z0 = t.z + dz * (t.len * q) / 5,
            x1 = t.x + dx * (t.len * (q + 1)) / 5,
            z1 = t.z + dz * (t.len * (q + 1)) / 5;
          s.beam([x0, h(x0, z0) + 0.6, z0], [x1, h(x1, z1) + 0.6, z1], t.w * 0.9, t.T, 1730047, 1.1);
          s.beam([x0, h(x0, z0) + 0.7, z0], [x1, h(x1, z1) + 0.7, z1], t.w * 0.3, t.T, 16777215, 1.3);
        }
        s.scorch.add(s.game.terrain, t.x + dx * t.len * 0.5, t.z + dz * t.len * 0.5, t.w * 2);
      }
      return !0;
    }
    case "tt_fimp":
      s.flash1(t.x, h(t.x, t.z) + t.y, t.z, 14, [2.6, 1.9, 1], 0.14);
      s.sparks(t.x, h(t.x, t.z) + t.y, t.z, Math.round(26 * L), 30, [5, 3, 1], 0.8, 0.4);
      s.ring(t.x, t.z, 3, 30, 0.4, 16767641, 1.6);
      ttJolt(s, t.x, t.z, 1.2);
      return !0;
    case "tt_fbeam": {
      let a = [t.x, h(t.x, t.z) + t.y, t.z],
        b = [t.ex, h(t.ex, t.ez) + 6, t.ez];
      s.beam(a, b, 9, 0.35, 1730047, 1.2);
      s.beam(a, b, 3.5, 0.3, 16777215, 1.6);
      s.flash1(a[0], a[1], a[2], 16, [1, 2, 3.2], 0.2);
      return !0;
    }
    case "tt_fboom":
      s.explode(t.x, t.z, t.r, "plasma");
      s.ring(t.x, t.z, 3, t.r * 2.2, 0.6, 5298431, 2);
      ttJolt(s, t.x, t.z, 1);
      return !0;
    case "tt_quake":
      s.ring(t.x, t.z, 4, t.r * 1.4, 0.55, 13087836, 1.2);
      s.dustRing(t.x, t.z, t.r * 0.6, Math.round(14 * L), 0.6);
      ttJolt(s, t.x, t.z, 0.6);
      return !0;
    case "tt_rcharge":
    case "tt_heat":
    case "tt_cast":
      return !0;
  }
  return !1;
}
/* thời gian trong clip của từng kỹ năng (kéo dài hoạt ảnh gốc cho đủ thời lượng kỹ năng) */
function ttActClip(m, A) {
  let t = A.t,
    D = m.dur;
  switch (A.k) {
    case "Q": {
      let K = TTK.Q,
        loop = 3.41 - 1.05;
      return ["Q_Scissor_Sweep", t < K.wind ? t : t < K.wind + K.fire ? 1.05 + ((t - K.wind) % loop) : Math.min(D.Q_Scissor_Sweep - 0.001, 3.41 + (t - K.wind - K.fire))];
    }
    case "W":
      return ["W_Fault_Line", Math.min(t, D.W_Fault_Line - 0.001)];
    case "F":
      return ["F_Plasma_Punch", Math.min(t, D.F_Plasma_Punch - 0.001)];
    case "E": {
      let a = 1.06,
        b = 3.489,
        end = TTK.E.dur,
        tail = D.E_Sky_Net - b;
      return ["E_Sky_Net", t < a ? t : t < end - tail ? a + ((t - a) % (b - a)) : Math.min(D.E_Sky_Net - 0.001, b + (t - (end - tail)))];
    }
    case "S":
      return ["Seismic_Stomp", Math.min(t * TTK.S.rate, D.Seismic_Stomp - 0.001)];
    case "R": {
      let K = TTK.R,
        c;
      if (t < K.deploy) c = (t / K.deploy) * 1.65;
      else if (t < K.assault) c = 1.65 + ((t - K.deploy) % 1.85);
      else if (t < K.charge) c = 3.5 + ((t - K.assault) / (K.charge - K.assault)) * 0.44;
      else if (t < K.beamEnd) c = 3.94 + ((t - K.charge) / (K.beamEnd - K.charge)) * 1.42;
      else c = Math.min(D.R_Fortress_Protocol - 0.001, 5.36 + (t - K.beamEnd) * 0.62);
      return ["R_Fortress_Protocol", c];
    }
  }
  return null;
}
/* chọn hoạt ảnh cho từng nhóm khớp */
function ttPick(m, M, g) {
  let T = M.tt || {},
    A = T.act,
    D = m.dur,
    out = {},
    G = T.gait,
    walk = G && G.on > 0,
    wt = G ? ((((G.qph + (G.ph - G.qph) * IPK) % 1) + 1) % 1) * D.Walk_InPlace : 0,
    stand = ["Gatling_Burst", 0];
  let ac = A ? ttActClip(m, A) : null;
  /* chân: chỉ các chiêu có động tác chân mới dùng hoạt ảnh; đi, đứng, xoay do ttLegs giải khớp theo điểm đặt chân thật */
  out.act = 1;
  if (A && A.k === "R" && A.t < TTK.R.deploy) out.legs = ["Seismic_Stomp", (A.t / TTK.R.deploy) * 1.85];
  else if (ac && A.k !== "E") out.legs = ac;
  else ((out.legs = stand), (out.act = 0));
  /* Plasma: tích 1,5 giây ứng với đoạn đầu Plasma_Overload, sau khi bắn chạy nốt clip */
  let pl = T.pl || {},
    plT = pl.ch >= 0 ? (pl.ch / TTK.pl.charge) * m.plFire : g.time - (M.ttPlT || -99) < D.Plasma_Overload - m.plFire ? m.plFire + (g.time - M.ttPlT) : -1;
  let gatOn = T.gat && T.gat.spin > 0.05,
    gt = gatOn ? 0.9 + ((g.time * 1.0) % 2.6) : 0;
  if (ac && A.k !== "E" && A.k !== "S") out.torso = out.armR = out.armL = out.fx = ac;
  else {
    out.armL = plT >= 0 ? ["Plasma_Overload", plT] : walk ? ["Walk_InPlace", wt] : stand;
    out.armR = gatOn ? ["Gatling_Burst", gt] : walk ? ["Walk_InPlace", wt] : stand;
    out.torso = plT >= 0 ? ["Plasma_Overload", plT] : gatOn ? ["Gatling_Burst", gt] : walk ? ["Walk_InPlace", wt] : stand;
    out.fx = A && A.k === "E" ? ac : plT >= 0 ? ["Plasma_Overload", plT] : walk ? ["Walk_InPlace", wt] : null;
  }
  let aaOn = T.aa && T.aa.some((u) => u.fire > 0);
  out.aa = ac && (A.k === "E" || A.k === "R") ? ac : aaOn ? ["AA_Barrage", (g.time * 1.3) % D.AA_Barrage] : ["AA_Barrage", 0];
  return out;
}
Gf.prototype.ttDraw = function (M, g, dt, terr) {
  let m = TTA;
  if (!m) return;
  m.added || (this.scene.add(m.root), (m.added = !0));
  dt = Math.min(dt, 0.05);
  m.seen = !0;
  m.bigT = performance.now() / 1e3;
  bigWake(m);
  let T = M.tt || {},
    X = ttTmp(),
    sc = TT_S * (M.born !== void 0 ? Ri((g.time - M.born) / 0.5, 0.4, 1) : 1),
    y = terr.at(M.x, M.z) + (M.floor || 0);
  m.root.visible = m.root.matrixWorldAutoUpdate = !0;
  m.root.position.set(M.x, y + m.footY * sc, M.z);
  m.root.rotation.set(0, M.yaw, 0);
  m.root.scale.setScalar(sc);
  /* đưa các khớp được chỉnh thêm bằng mã về tư thế nghỉ trước khi trộn hoạt ảnh: khớp nào clip đang phát không điều khiển
     thì không bị cộng dồn phép xoay / dịch qua từng khung (lỗi thân trên quay mất kiểm soát), rồi buộc bộ trộn ghi lại (mixForce) */
  for (let nm of TT_CODED) {
    let o = m.by[nm],
      r = m.rest[nm];
    o && r && (o.quaternion.copy(r.q), o.position.copy(r.p));
  }
  /* nhóm khớp */
  let want = ttPick(m, M, g);
  for (let gk of TT_GROUPS) {
    let S = m.st[gk],
      w = want[gk];
    for (let a of S.on) a.setEffectiveWeight(0);
    S.on.length = 0;
    if (!w) {
      S.key = "";
      S.lay.length = 0;
      continue;
    }
    let [clip, tt] = w,
      one = gk === "fx" || gk === "legs";
    /* mỗi hoạt ảnh đang dùng là một lớp có trọng số; đổi qua đổi lại giữa chừng vẫn liền mạch, không nhảy tư thế */
    let me = S.lay.find((q) => q.k === clip);
    if (!me || one) {
      one && (S.lay.length = 0);
      S.lay.push((me = { k: clip, t: tt, w: S.lay.length ? 0 : 1 }));
    }
    S.key = clip;
    me.t = tt;
    let sum = 0;
    for (let q of S.lay) {
      q.w = q === me ? Math.min(1, q.w + dt / 0.25) : q.w - dt / 0.25;
      q.w > 0 && (sum += q.w);
    }
    S.lay = S.lay.filter((q) => q.w > 0);
    for (let q of S.lay) {
      let a = m.sub[q.k] && m.sub[q.k][gk];
      if (!a) continue;
      a.time = Math.max(0, Math.min(q.t, m.dur[q.k] - 0.001));
      a.setEffectiveWeight(q.w / sum);
      S.on.push(a);
    }
  }
  mixForce(m, m.mixer, TT_CODED);
  m.mixer.update(0);
  let heat = g.time < (T.heatU || 0) ? Math.min(1, (T.heatU - g.time) / 1, (g.time - (T.heatU - 8)) / 0.8) : 0;
  ttLegs(m, M, terr, dt, IPK, want.act, y, sc, heat);
  /* vặn thân trên về hướng ngắm (khi kỹ năng không tự điều khiển thân) */
  let A = T.act,
    own = A && A.k !== "E" && A.k !== "S",
    tw = own ? (A.k === "R" || A.k === "Q" ? uc((M.aim ?? M.yaw) - M.yaw) * 0.5 : 0) : Math.max(-1.3, Math.min(1.3, uc((M.aim ?? M.yaw) - M.yaw)));
  m.twist = (m.twist || 0) + (tw - (m.twist || 0)) * Math.min(1, dt * 6);
  let R = m.by.Reactor;
  X.q.setFromAxisAngle(X.ax, m.twist);
  R.quaternion.premultiply(X.q);
  /* R giai đoạn 3: ngả thân về trước chống phản lực */
  if (A && A.k === "R" && A.t >= TTK.R.assault && A.t < TTK.R.beamEnd) {
    X.q.setFromAxisAngle(X.axx, 0.12);
    R.quaternion.premultiply(X.q);
  }
  /* nòng Gatling quay theo tốc độ nòng (tăng 0,8 giây, giảm 1 giây theo mô phỏng) */
  let spin = T.gat ? T.gat.spin : 0;
  m.spin = (m.spin + dt * spin * 34) % (Math.PI * 2);
  let Ro = m.by.Rotor_7;
  Ro && m.rest.Rotor_7 && (X.q.setFromAxisAngle(X.az, m.spin), Ro.quaternion.copy(m.rest.Rotor_7.q).multiply(X.q));
  /* giật nhẹ cánh tay theo từng phát bắn */
  let Er = m.by.Elbow_R;
  Er && T.gat && T.gat.recoil > 0 && (Er.position.z -= T.gat.recoil * 0.018);
  let El = m.by.Elbow_L;
  El && g.time - (M.ttPlT || -99) < 0.35 && (El.position.z -= (1 - (g.time - M.ttPlT) / 0.35) * 0.05);
  /* ụ phòng không quay và nâng nòng theo mục tiêu thật */
  if (T.aa) {
    R.updateWorldMatrix(!0, !1);
    X.m.copy(R.matrixWorld).invert();
    for (let i = 0; i < 10; i++) {
      let o = m.by["AA_0" + i],
        u = T.aa[i];
      if (!o) continue;
      if (u.aim && u.fire > -1.2) {
        X.v.set(u.aim[0], terr.at(u.aim[0], u.aim[2]) + u.aim[1], u.aim[2]).applyMatrix4(X.m).sub(o.position);
        let yaw = Math.atan2(X.v.x, X.v.z),
          pit = -Math.atan2(X.v.y, Math.hypot(X.v.x, X.v.z));
        X.e.set(Math.max(-1.45, Math.min(0.1, pit)), yaw, 0, "YXZ");
        X.q.setFromEuler(X.e);
        u.q || (u.q = o.quaternion.clone());
        u.q.slerp(X.q, Math.min(1, dt * 10));
        o.quaternion.copy(u.q);
      } else if (u.q) {
        u.q.slerp(m.rest["AA_0" + i].q, Math.min(1, dt * 3));
        o.quaternion.copy(u.q);
      }
    }
  }
  /* nút hiệu ứng đang ẩn (thu nhỏ về 0) thì không vẽ */
  for (let o of m.fxNodes) o.visible = o.scale.x > 1e-3;
  /* đạn và hiệu ứng liên tục */
  ttDrawProj(this, M, g, dt, terr);
  M.hit > 0 && ft() < dt * 8 && this.sparks(M.x, y + 40, M.z, 3, 12, [4, 1.4, 0.8], 0.7, 0.3);
};
function ttDrawProj(s, M, g, dt, terr) {
  let T = M.tt;
  if (!T) return;
  let L = ttLod(s),
    X = ttTmp();
  ttStreakInit(s);
  ttDrawProjRest(s, M, g, dt, terr);
}
function ttStreakInit(s) {
  s.ttStreak ||
    (s.ttStreak = (a, b, w, r, gc, bl) => {
      let c = s.ttSC || (s.ttSC = new Lt());
      s.streak(a, b, w, c.setRGB(r, gc, bl), s.ttM || (s.ttM = new Kt()), s.ttV || (s.ttV = new nt()), s.ttQ || (s.ttQ = new an()), s.ttV2 || (s.ttV2 = new nt()), s.ttZ || (s.ttZ = new nt(0, 0, 1)), s.ttV3 || (s.ttV3 = new nt()));
    });
}
function ttDrawProjRest(s, M, g, dt, terr) {
  let T = M.tt,
    L = ttLod(s),
    X = ttTmp();
  for (let p of T.proj) {
    if (p.k === "pb") {
      let x0 = p.x - p.dx * p.go,
        z0 = p.z - p.dz * p.go,
        [x, y, z] = ttKeo([p.x, terr.at(p.x, p.z) + p.y, p.z], [x0, terr.at(x0, z0) + p.sy, z0], 1 - p.go / 45, p.go < 45 && ttMui("pl")),
        k = p.big ? 1.5 : 1,
        dai = Math.min(14, p.go);
      s.light.push(x, y, z, 9 * k, 0.5, 1.2, 2.6);
      s.flare.push(x, y, z, 6 * k, 0.9, 1.8, 3, 1, s.time * 8);
      s.flare.push(x, y, z, 2.6 * k, 2.4, 2.4, 2.6, 1, 0);
      dai > 1 && s.ttStreak([x - p.dx * dai, y, z - p.dz * dai], [x, y, z], 2.4 * k, 0.15, 0.6, 1.8);
      ft() < L && s.flame(x, y, z, 3 * k, 1, 0.18, [0.5, 1.6, 4]);
    } else if (p.k === "ms") {
      if (p.t < 0) continue;
      let sp = Math.hypot(p.vx, p.vy, p.vz) || 1,
        P = [p.x, p.y, p.z];
      if (p.t < 0.6) {
        /* tên lửa vừa rời giàn: bên trái hay phải theo phía nó đang bay ra */
        let c = Math.cos(M.aim ?? M.yaw),
          sn = Math.sin(M.aim ?? M.yaw),
          b = (p.x - M.x) * c - (p.z - M.z) * sn > 0 ? 1 : -1,
          lx = TT_PT.samL[0] * b * TT_S,
          lz = TT_PT.samL[2] * TT_S;
        ttKeo(P, [M.x + lx * c + lz * sn, terr.at(M.x, M.z) + TT_PT.samL[1] * TT_S, M.z - lx * sn + lz * c], 1 - p.t / 0.6, ttMui("sam", b));
      }
      let bx = P[0] - (p.vx / sp) * 3,
        by = P[1] - (p.vy / sp) * 3,
        bz = P[2] - (p.vz / sp) * 3;
      s.ttStreak([bx, by, bz], P, 0.6, 0.8, 0.8, 0.9);
      s.flare.push(bx, by, bz, 4, 5, 2.6, 0.7, 1, ft() * 6);
      s.light.push(bx, by, bz, 4, 3, 1.4, 0.3);
      ft() < 0.7 * L && s.puff(bx, by, bz, 0.9, 3.6, 0.9 + ft() * 0.5, 0.6, 0.5, 0, 1, 0);
    } else if (p.k === "qb") {
      let x0 = p.x - p.dx * p.go,
        z0 = p.z - p.dz * p.go,
        [x, y, z] = ttKeo([p.x, terr.at(p.x, p.z) + p.y * Math.max(0.15, 1 - p.go / p.len), p.z], [x0, terr.at(x0, z0) + p.y, z0], 1 - p.go / 25, p.go < 25 && ttMui("gat"));
      s.ttStreak([x - p.dx * 9, y, z - p.dz * 9], [x, y, z], 0.7, 4, 2.2, 0.8);
      s.light.push(x, y, z, 3, 3, 1.6, 0.5);
    }
  }
  /* Plasma đang tích: lõi đầu nòng sáng dần từ xanh sang trắng */
  let pl = T.pl;
  if (pl && pl.ch >= 0 && TTA) {
    let o = TTA.by.Charge_0382 || TTA.by.Plasma,
      k = Math.min(1, pl.ch / TTK.pl.charge);
    o.getWorldPosition(X.v);
    s.light.push(X.v.x, X.v.y, X.v.z, 5 + k * 6, 0.4 + k * 1.6, 1 + k * 1.2, 2.4);
    s.flare.push(X.v.x, X.v.y, X.v.z, 2 + k * 4, 0.5 + k * 2, 1.2 + k * 1.2, 2.6, 1, s.time * 5);
  }
  /* R: tích năng lượng và luồng plasma hủy diệt (đọc trạng thái mô phỏng) */
  let A = T.act;
  if (A && A.k === "R" && TTA) {
    let K = TTK.R,
      o = TTA.by.Charge_0382 || TTA.by.Plasma;
    o.getWorldPosition(X.v);
    if (A.t >= K.assault && A.t < K.charge) {
      let k = (A.t - K.assault) / (K.charge - K.assault);
      s.light.push(X.v.x, X.v.y, X.v.z, 8 + k * 14, 0.5 + k * 1.5, 1.2 + k * 1.2, 2.6);
      s.flare.push(X.v.x, X.v.y, X.v.z, 4 + k * 8 + Math.sin(s.time * 40) * 1.5, 0.8 + k * 1.6, 1.6 + k, 2.8, 1, s.time * 3);
      ft() < 0.5 && s.ring(M.x, M.z, 30 * (1 - k) + 8, 8, 0.3, 5298431, 1.2);
    }
    if (A.t >= K.charge && A.t < K.beamEnd && A.beamA !== void 0) {
      let a = A.beamA,
        dx = Math.sin(a),
        dz = Math.cos(a),
        b = [X.v.x + dx * K.len, terr.at(X.v.x + dx * K.len, X.v.z + dz * K.len) + 6, X.v.z + dz * K.len],
        st = [X.v.x, X.v.y, X.v.z];
      s.ttStreak(st, b, K.w * 1.1, 0.06, 0.25, 0.9);
      s.ttStreak(st, b, K.w * 0.55, 0.25, 0.8, 1.8);
      s.ttStreak(st, b, K.w * 0.18, 1.6, 1.7, 1.8);
      for (let q = 1; q <= 3; q++) {
        let f = q / 3;
        s.light.push(st[0] + (b[0] - st[0]) * f, st[1] + (b[1] - st[1]) * f, st[2] + (b[2] - st[2]) * f, 14, 0.3, 0.8, 1.8);
      }
      ft() < 0.3 && s.flash1(st[0], st[1], st[2], 10, [0.8, 1.6, 2.6], 0.06);
      ft() < L && s.sparks(b[0], b[1], b[2], 4, 20, [2, 3, 6], 0.7, 0.4);
      ttJolt(s, M.x, M.z, 0.35);
    }
  }
  /* vùng thiêu đốt và khe nứt plasma: lửa xanh rải theo ngân sách */
  let B = T.burn;
  if (B && B.pts.length)
    for (let j = 0; j < Math.ceil(5 * L); j++) {
      let q = B.pts[(ft() * B.pts.length) | 0],
        x = q[0] + (ft() - 0.5) * q[2] * 1.6,
        z = q[1] + (ft() - 0.5) * q[2] * 1.6;
      s.flame(x, terr.at(x, z) + 0.5, z, 2, 5, 0.6, [0.6, 1.6, 4], 0, 3, 0);
    }
  let C = T.crack;
  if (C)
    for (let j = 0; j < Math.ceil(6 * L); j++) {
      let a = C.a0 + (((ft() * TTK.W.cracks) | 0) / TTK.W.cracks) * Math.PI * 2,
        d = ft() * TTK.W.len,
        x = C.x + Math.sin(a) * d,
        z = C.z + Math.cos(a) * d;
      s.flame(x, terr.at(x, z) + 0.4, z, 1.6, 6, 0.5, [0.5, 1.8, 5], 0, 6, 0);
    }
}
Gf.prototype.ttEnd = function () {
  let m = TTA;
  if (!m || !m.added) return;
  m.seen || (m.root.visible = !1);
  m.seen = !1;
};
/* ảnh thẻ Titan */
Gf.prototype.ttIcon = function (e = 112, cv = !1) {
  let m = TTA;
  if (!m) return "";
  let i = this.renderer,
    o = new Ni();
  o.environment = this.env;
  for (let Y of this.lights) o.add(Y.clone());
  let prev = m.root.parent;
  prev && prev.remove(m.root);
  o.add(m.root);
  m.root.visible = !0;
  m.root.position.set(0, m.footY, 0);
  m.root.rotation.set(0, 0.55, 0);
  m.root.scale.setScalar(1);
  for (let k in m.sub) for (let g in m.sub[k]) m.sub[k][g].setEffectiveWeight(0);
  for (let g in m.sub.Gatling_Burst) (m.sub.Gatling_Burst[g].time = 0), m.sub.Gatling_Burst[g].setEffectiveWeight(g === "fx" ? 0 : 1);
  m.mixer.update(0);
  for (let f of m.fxNodes) f.visible = !1;
  m.root.updateMatrixWorld(!0);
  let f = m.height * 1.08,
    q = new nt(0, m.height * 0.5, 0),
    x = new Ui(-f / 2, f / 2, f / 2, -f / 2, 0.01, 40);
  x.position.set(q.x, q.y + 6 * Math.sin(0.42), q.z + 6 * Math.cos(0.42));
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
  for (let k in m.st) (m.st[k].key = ""), (m.st[k].on.length = m.st[k].lay.length = 0);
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
/* ảnh thẻ tạm khi gói mô hình Titan còn đang nạp nền */
function ttIconWait(e = 112, cv = !1, label = "T-35") {
  let c = document.createElement("canvas");
  c.width = c.height = e;
  let x = c.getContext("2d");
  x.fillStyle = "#1a2433";
  x.beginPath();
  x.moveTo(e * 0.3, e * 0.95);
  x.lineTo(e * 0.36, e * 0.55);
  x.lineTo(e * 0.18, e * 0.5);
  x.lineTo(e * 0.25, e * 0.22);
  x.lineTo(e * 0.75, e * 0.22);
  x.lineTo(e * 0.82, e * 0.5);
  x.lineTo(e * 0.64, e * 0.55);
  x.lineTo(e * 0.7, e * 0.95);
  x.closePath();
  x.fill();
  x.fillStyle = "#4fc3ff";
  x.beginPath();
  x.arc(e * 0.5, e * 0.36, e * 0.06, 0, 7);
  x.fill();
  x.fillStyle = "#ffb04a";
  x.font = `bold ${(e * 0.16) | 0}px sans-serif`;
  x.textAlign = "center";
  x.fillText(label, e * 0.5, e * 0.18);
  return cv ? c : c.toDataURL("image/png");
}
