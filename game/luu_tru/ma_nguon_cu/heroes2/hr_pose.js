/* ---- Hỏa Ngục / Tiêu Dung: tạo dáng theo thủ tục (không có clip dựng sẵn) ----
   Cần các lớp three do mã dán vào định nghĩa trước: HRQ (Quaternion), HRV (Vector3), HRM (Matrix4). Đơn vị mô hình: mét, hướng +Z, trái = +X. */
const HR_A = .56, HR_B = .55, HR_HL = [0, -.12, -.03], HR_TILT = .26;
const hrT = { q: null }, HR_AX = {}, HR_S = {};
function hrInitScratch() {
  if (HR_S.q1) return;
  HR_AX.x = new HRV(1, 0, 0); HR_AX.y = new HRV(0, 1, 0); HR_AX.z = new HRV(0, 0, 1);
  for (const k of ['q1', 'q2', 'q3', 'q4', 'q5']) HR_S[k] = new HRQ();
  for (const k of ['v1', 'v2', 'v3', 'v4', 'v5', 'v6']) HR_S[k] = new HRV();
  HR_S.m1 = new HRM(); HR_S.m2 = new HRM(); HR_S.inv = new HRM();
}
const hrClamp = (x, a, b) => x < a ? a : x > b ? b : x;
const hrSm = x => { x = hrClamp(x, 0, 1); return x * x * (3 - 2 * x); };
const hrAng = a => { a %= Math.PI * 2; return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a; };
/* Euler YXZ -> quaternion (ghi vào out) */
function hrQ(out, rx, ry, rz) {
  const a = HR_S.q4, b = HR_S.q5;
  out.setFromAxisAngle(HR_AX.y, ry); a.setFromAxisAngle(HR_AX.x, rx); out.multiply(a); b.setFromAxisAngle(HR_AX.z, rz); out.multiply(b); return out;
}
/* Euler (z=0) sao cho quay (0,-1,0) về hướng d (cùng quy ước với lúc dựng mô hình) */
function hrEulerFor(d) { const l = d.length() || 1, y = d.y / l; return [-Math.acos(hrClamp(-y, -1, 1)), Math.atan2(d.x, d.z)]; }

function hrSetup(m, type) {
  hrInitScratch();
  const nb = m.nb; m.restFlat = new Float32Array(nb * 10);
  for (let j = 0; j < nb; j++) m.restFlat.set(m.rest[j], j * 10);
  m.type = type; m.bi = n => { const i = m.boneIndex[n]; return i === undefined ? -1 : i; };
  m.B = n => { const i = m.boneIndex[n]; return i === undefined ? null : m.bones[i]; };
  m.hoseLen = { L: [], R: [] };
  for (const s of ['L', 'R']) for (let i = 1; i <= 8; i++) {
    const a = m.rest[m.boneIndex['hose' + s + i]], b = i < 8 ? m.rest[m.boneIndex['hose' + s + (i + 1)]] : null;
    m.hoseLen[s].push(b ? Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) : (m.hoseLen[s][i - 2] || .3));
  }
  m.st = { ph: 0, rw: 0, hv: null, t: 0, ready: 0, rec: 0, spin: 0, tw: 0, pitch: 0, crouch: 0, up: 0, pow: 0, sv: 0 };
  m.zero = true;
}
/* quay xương: rest × Euler(rx,ry,rz) */
function hrRot(m, name, rx, ry, rz) {
  const i = m.boneIndex[name]; if (i === undefined) return;
  const r = m.rest[i], b = m.bones[i];
  hrQ(HR_S.q1, rx, ry, rz); b.quaternion.set(r[3], r[4], r[5], r[6]).multiply(HR_S.q1);
}
function hrMove(m, name, dx, dy, dz) { const i = m.boneIndex[name]; if (i === undefined) return; const r = m.rest[i]; m.bones[i].position.set(r[0] + dx, r[1] + dy, r[2] + dz); }

/* st: ph (pha chạy, rad), rw (trọng số chạy 0..1), t (giây), tw (xoắn thân), pitch (góc ngắm, + là lên),
       ready (0 = hạ súng, 1 = giương súng), crouch, spin, rec (giật), pow (0..1 gồng/nạp), up (giơ súng lên trời), glow */
function hrBody(m, S) {
  const w = S.rw, s0 = Math.sin(S.ph), c0 = Math.cos(S.ph), t = S.t, br = Math.sin(t * 1.7) * .012, cr = S.crouch || 0;
  hrMove(m, 'pelvis', 0, -.05 * cr - w * .035 * Math.abs(c0), 0);
  hrRot(m, 'pelvis', .04 * w + .10 * cr, -w * .10 * s0, 0);
  hrRot(m, 'spine', .05 + .10 * w + .16 * cr + br, S.tw * .45 + w * .10 * s0, 0);
  hrRot(m, 'chest', .02 + .05 * w + br * .5, S.tw * .55, 0);
  hrRot(m, 'neck', -.03 * w, -S.tw * .15, 0); hrRot(m, 'head', -.04 - .12 * cr, -S.tw * .25 - w * .05 * s0, 0);
  for (const sd of ['L', 'R']) {
    const ph = sd === 'L' ? S.ph : S.ph + Math.PI, s = Math.sin(ph), c = Math.cos(ph), sx = sd === 'L' ? 1 : -1;
    const th = -(w * .55 * s) - .06 * (sd === 'L' ? 0 : 0) - cr * .62 + (1 - w) * .03 * sx;
    const kn = w * (.16 + .80 * Math.max(0, c)) + cr * 1.15;
    hrRot(m, 'thigh.' + sd, th, 0, -.035 * sx * (1 - w * .6));
    hrRot(m, 'knee.' + sd, kn, 0, 0);
    hrRot(m, 'ankle.' + sd, -(th + kn) * .9, 0, 0);
    hrRot(m, 'fskirt.' + sd, th * .6, 0, 0); hrRot(m, 'bskirt.' + sd, th * .5, 0, 0); hrRot(m, 'sskirt.' + sd, 0, 0, sx * -.05 * w);
  }
  hrRot(m, 'loin', -.05 + .12 * w * Math.sin(S.ph * 2), 0, 0);
  hrRot(m, 'pack', -.02 * w * Math.cos(S.ph * 2) - .03 * cr, 0, 0);
}

/* IK hai đốt trong hệ mô hình. Trả về [qUpper, qFore] (toàn cục, hệ mô hình). */
function hrSolveArm(Sh, P, pole, l, qOutU, qOutF, Whand) {
  const W = HR_S.v4, hp = HR_S.v5, d = HR_S.v6, q = HR_S.q3;
  // khởi tạo cổ tay ≈ P lùi 0,12 theo hướng cánh tay
  d.copy(P).sub(Sh); const L0 = d.length() || 1; W.copy(P).addScaledVector(d, -.12 / L0);
  let eU = 0, eV = 0, fx = 0, fy = 0, E = null;
  const ret = { eU: [0, 0], eF: [0, 0], E: new HRV(), W: new HRV() };
  for (let it = 0; it < 6; it++) {
    const r = hrArmGeom(Sh, W, pole, ret);
    hrQ(q, ret.eF[0], ret.eF[1], 0); hp.set(l[0], l[1], l[2]).applyQuaternion(q).add(W);
    W.add(HR_S.v3.copy(P).sub(hp));
  }
  hrArmGeom(Sh, W, pole, ret);
  hrQ(qOutU, ret.eU[0], ret.eU[1], 0); hrQ(qOutF, ret.eF[0], ret.eF[1], 0);
  if (Whand) Whand.copy(ret.W);
  return ret;
}
function hrArmGeom(Sh, W, pole, ret) {
  const d = HR_S.v1.copy(W).sub(Sh), L = Math.min(d.length(), HR_A + HR_B - .004) || .01; d.normalize();
  const x = (HR_A * HR_A - HR_B * HR_B + L * L) / (2 * L), h = Math.sqrt(Math.max(HR_A * HR_A - x * x, 0));
  const p = HR_S.v2.copy(pole); p.addScaledVector(d, -p.dot(d)); if (p.lengthSq() < 1e-6) p.set(0, -1, 0); p.normalize();
  const E = ret.E.copy(Sh).addScaledVector(d, x).addScaledVector(p, h), Wn = ret.W.copy(Sh).addScaledVector(d, L);
  const dU = HR_S.v3.copy(E).sub(Sh), dF = HR_S.v1.copy(Wn).sub(E);
  const a = hrEulerFor(dU), b = hrEulerFor(dF); ret.eU = a; ret.eF = b; return ret;
}
/* lấy vị trí xương trong hệ mô hình */
function hrPos(m, bone, out) { return out.setFromMatrixPosition(bone.matrixWorld).applyMatrix4(HR_S.inv); }
function hrRotM(m, bone, out) { HR_S.m2.multiplyMatrices(HR_S.inv, bone.matrixWorld); return out.setFromRotationMatrix(HR_S.m2); }

/* cánh tay + vật cầm. targets[sd] = {P: điểm nắm (hệ mô hình), obj: tên xương vật cầm, Q: hướng vật cầm (hệ mô hình)} */
function hrArms(m, S, targets) {
  for (const sd of ['L', 'R']) {
    const sx = sd === 'L' ? 1 : -1, ua = m.B('upperarm.' + sd), fa = m.B('forearm.' + sd), hd = m.B('hand.' + sd), tg = targets[sd];
    if (!tg) continue;
    const Sh = hrPos(m, ua, new HRV()), qU = new HRQ(), qF = new HRQ(), qp = new HRQ();
    const pole = new HRV(sx * .55, -1, -.35).applyAxisAngle(HR_AX.y, S.tw);
    hrSolveArm(Sh, tg.P, pole, HR_HL, qU, qF);
    hrRotM(m, ua.parent, qp);
    ua.quaternion.copy(qp).invert().multiply(qU);
    fa.quaternion.copy(qU).invert().multiply(qF);
    const hr = m.rest[m.boneIndex['hand.' + sd]]; hd.quaternion.set(hr[3], hr[4], hr[5], hr[6]);
    if (tg.obj) { const ob = m.B(tg.obj); if (ob) ob.quaternion.copy(qF).invert().multiply(tg.Q); }
    const dy = HR_S.v1.set(0, -1, 0).applyQuaternion(qU).y, el = Math.acos(hrClamp(-dy, -1, 1));
    for (let k = 1; k <= 3; k++) hrRot(m, 'lame' + k + '.' + sd, 0, 0, -sx * el * (.16 + .07 * k));
  }
}
const HR_FORE = [0, -.10, .27];
/* vị trí điểm nắm theo trạng thái; trả về targets cho hrArms */
function hrTargets(m, S) {
  const C = hrPos(m, m.B('chest'), new HRV()), tw = S.tw, rd = hrSm(S.ready), up = S.up || 0, T = {};
  const pe = (() => { const p = -.42 + (S.pitch + .42) * rd; return p + (1.25 - p) * up; })();
  const Qg = hrQ(new HRQ(), -pe, tw, 0), aim = new HRV(0, 0, 1).applyQuaternion(Qg);
  const off = (a, b) => new HRV(a[0] + (b[0] - a[0]) * rd, a[1] + (b[1] - a[1]) * rd, a[2] + (b[2] - a[2]) * rd);
  if (m.type === 'hoa_nguc') {
    for (const sd of ['L', 'R']) {
      const sx = sd === 'L' ? 1 : -1, o = off([sx * .64, -.62, .56], [sx * .60, -.30, .78]);
      const P = o.applyAxisAngle(HR_AX.y, tw).add(C); P.y += Math.sin(pe) * .30 + up * .45; P.addScaledVector(aim, -(S.rec || 0) * .10);
      T[sd] = { P, obj: 'gun.' + sd, Q: Qg };
    }
  } else {
    const o = off([-.26, -.50, .50], [-.20, -.26, .72]), P = o.applyAxisAngle(HR_AX.y, tw).add(C); P.y += Math.sin(pe) * .35 + up * .30; P.addScaledVector(aim, -(S.rec || 0) * .13);
    T.R = { P, obj: 'rifle', Q: Qg };
    T.L = { P: new HRV(HR_FORE[0], HR_FORE[1], HR_FORE[2]).applyQuaternion(Qg).add(P), obj: null };
  }
  S.aimDir = aim; S.pe = pe; S.Qg = Qg; return T;
}
/* ống dẫn lửa: Bézier có lò xo ở hai điểm điều khiển (độ trễ khi chạy) */
function hrHoses(m, S) {
  const dt = Math.min(.05, S.dt || .016), v = HR_S.v1, tmp = HR_S.v2, q = HR_S.q2;
  if (!S.hv) S.hv = {};
  for (const sd of ['L', 'R']) {
    const sx = sd === 'L' ? 1 : -1, tank = m.B('tank.' + sd), port = m.B('hoseport.' + sd); if (!tank || !port) continue;
    const P0 = new HRV(0, .62, 0).applyMatrix4(tank.matrixWorld).applyMatrix4(HR_S.inv), P3 = hrPos(m, port, new HRV());
    hrRotM(m, port, q); const back = new HRV(0, 0, -1).applyQuaternion(q);
    const c1t = P0.clone().add(new HRV(sx * .30, .52, -.04)), c2t = P3.clone().addScaledVector(back, .62).add(new HRV(sx * .14, .10 - .22, 0));
    let h = S.hv[sd]; if (!h) h = S.hv[sd] = { c1: c1t.clone(), c2: c2t.clone(), v1: new HRV(), v2: new HRV() };
    for (const [c, vv, tt] of [[h.c1, h.v1, c1t], [h.c2, h.v2, c2t]]) { tmp.copy(tt).sub(c).multiplyScalar(90); tmp.addScaledVector(vv, -11); vv.addScaledVector(tmp, dt); c.addScaledVector(vv, dt); }
    const pts = [], N = 8;
    for (let i = 0; i <= N; i++) { const u = i / N, a = (1 - u) ** 3, b = 3 * u * (1 - u) ** 2, c = 3 * u * u * (1 - u), d = u ** 3; pts.push(new HRV().addScaledVector(P0, a).addScaledVector(h.c1, b).addScaledVector(h.c2, c).addScaledVector(P3, d)); }
    for (let i = 0; i < N; i++) {
      const bone = m.B('hose' + sd + (i + 1)); if (!bone) continue;
      const dd = pts[i + 1].clone().sub(pts[i]), len = dd.length() || .01; dd.multiplyScalar(1 / len);
      bone.position.copy(pts[i]); bone.quaternion.setFromUnitVectors(HR_AX.y, dd); bone.scale.set(1, len / m.hoseLen[sd][i], 1);
    }
  }
}
/* tạo dáng toàn bộ: gọi SAU KHI đã đặt root.position/rotation/scale */
function hrPoseHero(m, S) {
  hrInitScratch(); S.dt = S.dt || .016;
  bsApply(m, m.restFlat);
  hrBody(m, S);
  m.root.updateMatrixWorld(true); HR_S.inv.copy(m.root.matrixWorld).invert();
  const T = hrTargets(m, S); hrArms(m, S, T);
  m.root.updateMatrixWorld(true);
  const t = S.t, w = S.rw;
  if (m.type === 'hoa_nguc') {
    for (const sd of ['L', 'R']) { const sx = sd === 'L' ? 1 : -1; hrRot(m, 'vent.' + sd, 0, 0, sx * S.spin); hrRot(m, 'tank.' + sd, 0, 0, sx * Math.sin(t * 38) * .035 * (S.pow || 0) + sx * w * .02 * Math.sin(S.ph * 2)); }
    m.root.updateMatrixWorld(true); hrHoses(m, S);
  } else {
    for (let i = 1; i <= 5; i++) { const k = i * .45; hrRot(m, 'antA' + i, Math.sin(t * 2.6 + k) * .05 * i * (.4 + w) - w * .06 * Math.cos(S.ph * 2 + k), Math.sin(t * 1.9 + k * 1.3) * .035 * i, Math.sin(t * 2.2 + k * .7) * .045 * i); }
    hrRot(m, 'mag', (S.reload || 0) * .5, 0, 0); hrMove(m, 'mag', 0, -(S.reload || 0) * .25, 0);
  }
  m.root.updateMatrixWorld(true);
}
