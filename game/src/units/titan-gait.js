/**
 * Titan T-35: dáng đi và quán tính (gắn thêm vào lớp trận đấu Ki và phần dựng hình).
 *
 * Mô phỏng (30 bước/giây, không phụ thuộc FPS):
 *  - ttDrive: thân có quán tính. Tốc độ và tốc độ xoay tăng giảm dần, xoay gần đúng hướng rồi mới bước, hãm trước khi tới đích.
 *  - ttGait: mỗi bàn chân có MỘT điểm đặt cố định trên mặt đất (tọa độ bản đồ). Chân trụ đứng yên tuyệt đối, chỉ một chân được nhấc mỗi lúc.
 *    Chân nào lệch chỗ đứng lý tưởng nhiều hơn thì bước. Lúc bàn chân chạm đất mới tính sát thương bước chân (ttStep) nên hình và luật luôn khớp.
 * Dựng hình:
 *  - ttLegs: giải khớp hông, gối, cổ chân (IK hai đốt) để bàn chân nằm đúng điểm đặt, theo cao độ mặt đất từng bên.
 *    Hông nhún, đổ trọng tâm sang chân trụ, lún xuống khi chạm đất bằng lò xo giảm chấn. Chiêu có động tác chân (dậm, đấm, quét) cộng thêm vào điểm đặt.
 *  - mixForce: buộc bộ trộn hoạt ảnh ghi lại mọi khớp. Bộ trộn của three.js chỉ ghi khớp khi giá trị khác lần trước; phần dựng hình lại đưa khớp về
 *    tư thế nghỉ đầu mỗi khung, nên ở những khung mà mô phỏng chưa bước (màn hình 60 khung, mô phỏng 30 bước) khớp nhảy về tư thế nghỉ:
 *    đó là lỗi chân Titan giật liên tục trước bản V42.
 */
const TTG = {
  accel: 1.3, // tăng tốc, ô/giây²
  brake: 2.2, // hãm, ô/giây²
  turn: 0.45, // xoay thân tối đa, rad/giây
  turnA: 1.1, // gia tốc xoay, rad/giây²
  period: 1.8, // giây cho một bước (chu kỳ Walk_InPlace 3,6 giây có hai bước)
  swing: 0.62, // phần thời gian chân ở trên không trong một bước
  lift: 3.6, // nhấc chân cao, ô
  reach: 5.6, // chân trụ được lệch khỏi chỗ đứng tối đa, ô
  off: [
    [TT_PT.footR[0] * TT_S, TT_PT.footR[2] * TT_S],
    [TT_PT.footL[0] * TT_S, TT_PT.footL[2] * TT_S],
  ],
};
/* ---------- mô phỏng ---------- */
function ttFootHome(x, z, yaw, f, out) {
  let c = Math.cos(yaw),
    s = Math.sin(yaw),
    o = TTG.off[f];
  out[0] = x + o[0] * c + o[1] * s;
  out[1] = z - o[0] * s + o[1] * c;
  out[2] = yaw;
  return out;
}
/* mỗi chân: p = điểm đang đặt [x, z, hướng]; a/b = điểm nhấc và điểm hạ của bước đang đi; c/q = vị trí hiện tại và ở bước mô phỏng trước [x, z, độ cao, hướng, độ chúi] */
function ttGaitNew(n) {
  let G = { x: n.x, z: n.z, yaw: n.yaw, vx: 0, vz: 0, wy: 0, sw: -1, s: 0, T: 1, rest: 9, last: 1, ph: 0, qph: 0, on: 0, land: [9, 9], f: [] };
  for (let f = 0; f < 2; f++) {
    let p = ttFootHome(n.x, n.z, n.yaw, f, [0, 0, 0]);
    G.f.push({ p, a: p.slice(), b: p.slice(), c: [p[0], p[1], 0, p[2], 0], q: [p[0], p[1], 0, p[2], 0] });
  }
  return G;
}
Ki.prototype.ttGait = function (n, dt, hold) {
  let T = n.tt,
    G = T.gait || (T.gait = ttGaitNew(n)),
    dx = n.x - G.x,
    dz = n.z - G.z;
  /* dịch chuyển tức thời (thả từ tàu, triệu hồi): đặt lại chân */
  if (dx * dx + dz * dz > 36) {
    G = T.gait = ttGaitNew(n);
    dx = dz = 0;
  }
  let k = Math.min(1, dt * 7),
    dy = uc(n.yaw - G.yaw);
  G.vx += (dx / dt - G.vx) * k;
  G.vz += (dz / dt - G.vz) * k;
  G.wy += (dy / dt - G.wy) * k;
  G.x = n.x;
  G.z = n.z;
  G.yaw = n.yaw;
  let v = At(G.vx, G.vz),
    w = Math.abs(G.wy),
    /* đi nhanh hoặc đang xoay thì bước mau hơn, để chân trụ không bị kéo quá tầm khớp */
    P = Math.max(0.55, Math.min(TTG.period, v > 0.1 ? (TTG.reach * 1.55) / v : 9, w > 0.05 ? 0.42 / w : 9)),
    Ts = P * TTG.swing,
    Td = P - Ts;
  T.moved = v;
  G.qph = G.ph;
  for (let F of G.f) for (let i = 0; i < 5; i++) F.q[i] = F.c[i];
  G.land[0] += dt;
  G.land[1] += dt;
  /* chỗ hạ chân: chỗ đứng dưới hông tại lúc chạm đất, đưa tới trước nửa quãng thân sẽ đi khi chân này làm trụ */
  let aim = (f, left, out) => {
    let lead = left + (P + Td) * 0.5,
      ry = Math.max(-0.5, Math.min(0.5, G.wy * lead)),
      fx = G.vx * lead,
      fz = G.vz * lead,
      l = At(fx, fz),
      m = G.vx * left,
      q = G.vz * left,
      cap = TTG.reach + At(m, q);
    l > cap && ((fx *= cap / l), (fz *= cap / l));
    return ttFootHome(n.x + fx, n.z + fz, n.yaw + ry, f, out);
  };
  let far = (p, q) => At(p[0] - q[0], p[1] - q[1]) + Math.abs(uc(p[2] - q[2])) * 9;
  if (G.sw >= 0) {
    let F = G.f[G.sw];
    G.s += dt / G.T;
    if (G.s < 0.8) aim(G.sw, Math.max(0, 1 - G.s) * G.T, F.b);
    if (G.s >= 1) {
      for (let i = 0; i < 3; i++) F.p[i] = F.b[i];
      G.last = G.sw;
      G.land[G.sw] = 0;
      let f = G.sw;
      G.sw = -1;
      G.rest = 0;
      this.ttStep(n, f, F.p);
    }
  } else if ((G.rest += dt) >= Td) {
    let best = -1,
      /* đang ra chiêu bằng chân thì giữ nguyên chỗ đứng, trừ khi thân đã bị đưa đi quá xa */
      bd = hold ? 7 : v > 0.25 || w > 0.08 ? 0.9 : 1.5,
      t = [0, 0, 0];
    for (let f = 0; f < 2; f++) {
      let e = far(G.f[f].p, aim(f, Ts, t)) - (f === G.last ? 0.8 : 0);
      e > bd && ((bd = e), (best = f));
    }
    if (best >= 0) {
      let F = G.f[best];
      G.sw = best;
      G.s = 0;
      G.T = Ts;
      for (let i = 0; i < 3; i++) F.a[i] = F.p[i];
      aim(best, Ts, F.b);
    }
  }
  /* vị trí chân ở bước này: nhấc thẳng lên trước, đưa tới, hạ xuống nhanh dần (nặng) */
  for (let f = 0; f < 2; f++) {
    let F = G.f[f],
      c = F.c;
    if (f === G.sw) {
      let s = G.s,
        u = Math.max(0, Math.min(1, (s - 0.12) / 0.76)),
        g = u * u * (3 - 2 * u),
        h = s < 0.55 ? Math.sin((s / 0.55) * Math.PI * 0.5) : 1 - Math.pow((s - 0.55) / 0.45, 1.8);
      c[0] = F.a[0] + (F.b[0] - F.a[0]) * g;
      c[1] = F.a[1] + (F.b[1] - F.a[1]) * g;
      c[2] = Math.max(0, h) * TTG.lift * (0.55 + 0.45 * Math.min(1, At(F.b[0] - F.a[0], F.b[1] - F.a[1]) / 5));
      c[3] = F.a[2] + uc(F.b[2] - F.a[2]) * g;
      c[4] = Math.sin(Math.min(1, s * 1.15) * Math.PI) * (s < 0.5 ? 0.2 : 0.1);
    } else ((c[0] = F.p[0]), (c[1] = F.p[1]), (c[2] = 0), (c[3] = F.p[2]), (c[4] = 0));
  }
  /* pha cho tay và thân đung đưa theo bước: chân phải chạm đất ở mốc steps[0], chân trái ở steps[1] */
  G.on = G.sw >= 0 ? 1 : Math.max(0, G.on - dt / 0.9);
  let L = TTK.walk.steps,
    want = G.sw >= 0 ? L[1 - G.sw] + 0.5 * G.s : L[G.last],
    dp = want - G.ph;
  dp -= Math.floor(dp + 0.25);
  G.ph += Math.max(0, Math.min(dp, dt * 1.2));
  T.walkPh = ((G.ph % 1) + 1) % 1;
};
/* chỗ bàn chân f đang đặt, dạng [x, độ cao, z] như ttPt */
function ttFootAt(T, f) {
  let p = T.gait.f[f].p;
  return [p[0], 0, p[1]];
}
/* lái thân: nhận hướng muốn đi, tốc độ tối đa, quãng đường còn lại; trả về quãng đường đi trong bước này */
Ki.prototype.ttDrive = function (n, h, vmax, left, dt) {
  let T = n.tt,
    d = n.adD > 0 && n.ad ? n.ad : h,
    err = ttSpin(n, Math.atan2(d[0], d[1]), dt),
    fit = Math.max(0, Math.min(1, (Math.cos(err) - 0.45) / 0.45)),
    v = Math.min(vmax * fit, Math.sqrt(2 * TTG.brake * 0.8 * Math.max(0, left)) + 0.12),
    V = T.v || 0;
  T.v = v > V ? Math.min(v, V + TTG.accel * dt) : Math.max(v, V - TTG.brake * dt);
  T.dir = d;
  T.drv = 1;
  /* đang xoay tại chỗ thì chưa tính là kẹt đường */
  fit < 0.5 && (n.stuck = 0);
  return Math.min(left, T.v * dt);
};
/* xoay thân về hướng a, có gia tốc và hãm; trả về góc còn lệch */
function ttSpin(n, a, dt) {
  let T = n.tt,
    err = uc(a - n.yaw),
    w = Math.sign(err) * Math.min(TTG.turn, Math.sqrt(2 * TTG.turnA * 0.8 * Math.abs(err)), Math.abs(err) / dt),
    W = T.w || 0;
  T.w = W + Math.max(-TTG.turnA * dt, Math.min(TTG.turnA * dt, w - W));
  Math.abs(err) < 0.004 && Math.abs(T.w) < TTG.turnA * dt * 1.01 && (T.w = 0);
  n.yaw = uc(n.yaw + T.w * dt);
  T.spun = 1;
  return uc(a - n.yaw);
}
/* trôi theo quán tính khi vừa thôi lệnh đi hoặc vừa vào chiêu: hãm dần chứ không đứng khựng */
Ki.prototype.ttCoast = function (n, dt) {
  let T = n.tt;
  if (!T.drv && T.v > 0) {
    T.v = Math.max(0, T.v - TTG.brake * dt);
    T.v > 0 && T.dir && !n.exit && this.move(n, T.dir[0], T.dir[1], T.v * dt);
  }
  if (!T.spun && T.w) {
    T.w = Math.abs(T.w) <= TTG.turnA * dt ? 0 : T.w - Math.sign(T.w) * TTG.turnA * dt;
    n.exit || (n.yaw = uc(n.yaw + T.w * dt));
  }
  T.drv = T.spun = 0;
};
/* ---------- dựng hình ---------- */
/* buộc bộ trộn ghi lại các khớp trong danh sách ở lần update tới: đặt vào ô nhớ so sánh của lần trước một số không khớp nào có.
   Phải là số thường, không được là NaN: khớp mà không hoạt ảnh nào điều khiển trong khung đó được trộn từ chính ô nhớ này với hệ số 0, và NaN nhân 0 vẫn là NaN.
   Bản V42 tới V42.3 dùng NaN nên mỗi lần T-35 đấm F (hoạt ảnh không có vị trí đùi) là thân biến mất vĩnh viễn. */
const MIX_KHAC = 1e9;
function mixForce(m, mixer, names) {
  let L = m.mixL;
  if (!L) {
    L = m.mixL = [];
    let B = mixer._bindings || [],
      set = new Set(names);
    for (let i = 0; i < (mixer._nActiveBindings ?? B.length); i++) {
      let nd = B[i].binding && B[i].binding.node;
      nd && set.has(nd.name) && L.push(B[i]);
    }
  }
  let o = (mixer._accuIndex | 0) + 1;
  for (let b of L) b.buffer[o * b.valueSize] = MIX_KHAC;
}
var TLG = null;
function ttLegTmp() {
  if (TLG) return TLG;
  let V = () => new nt(),
    Q = () => new an();
  return (TLG = { pq: Q(), pp: V(), fq: [Q(), Q()], kq: [Q(), Q()], aq: [Q(), Q()], ap: [V(), V()], u: V(), v: V(), w: V(), k: V(), h: V(), p: V(), s: V(), q: Q(), q2: Q(), q3: Q(), m: new Kt(), e: new Bo(0, 0, 0, "YXZ") });
}
/* hướng dọc xương d và trục ngang của khớp a (đơn vị, gần vuông góc với d) -> phép xoay.
   Dùng trục ngang chứ không dùng hướng gập: khi đùi giơ ngang, hướng gập trùng hướng xương và khớp sẽ lật */
function ttFrame(X, d, a, out) {
  X.w.crossVectors(a, d).normalize();
  X.s.crossVectors(d, X.w);
  X.m.makeBasis(X.s, d, X.w);
  return out.setFromRotationMatrix(X.m);
}
/* đo khung chân ở tư thế đứng một lần */
function ttLegRig(m) {
  let X = ttLegTmp(),
    z = new nt(0, 0, 1),
    side = new nt(),
    R = { L: [], stand: null };
  for (let s of ["R", "L"]) {
    let hip = m.rest["Femur_" + s].p.clone(),
      k0 = m.by["Knee_" + s].position.clone(),
      a0 = m.by["Ankle_" + s].position.clone(),
      l = { hip, k0, a0, l1: k0.length(), l2: a0.length(), qf: new an(), qk: new an(), F: m.by["Femur_" + s], K: m.by["Knee_" + s], A: m.by["Ankle_" + s] };
    side.crossVectors(X.u.copy(k0).add(a0).normalize(), z).normalize();
    ttFrame(X, X.u.copy(k0).normalize(), side, l.qf).invert();
    ttFrame(X, X.u.copy(a0).normalize(), side, l.qk).invert();
    R.L.push(l);
  }
  R.body = m.by.T35;
  R.pel = m.by.Pelvis;
  return R;
}
/* đọc tư thế chân mà hoạt ảnh đang phát tạo ra, tính theo gốc mô hình */
function ttLegRead(R, X) {
  let B = R.body,
    P = R.pel;
  X.pq.copy(B ? B.quaternion : X.pq.identity()).multiply(P.quaternion);
  X.pp.copy(P.position);
  B && X.pp.applyQuaternion(B.quaternion).add(B.position);
  for (let f = 0; f < 2; f++) {
    let l = R.L[f];
    X.fq[f].copy(X.pq).multiply(l.F.quaternion);
    X.kq[f].copy(X.fq[f]).multiply(l.K.quaternion);
    X.aq[f].copy(X.kq[f]).multiply(l.A.quaternion);
    X.ap[f].copy(l.F.position).applyQuaternion(X.pq).add(X.pp);
    X.ap[f].add(X.u.copy(l.K.position).applyQuaternion(X.fq[f]));
    X.ap[f].add(X.u.copy(l.A.position).applyQuaternion(X.kq[f]));
  }
}
/* M: Titan (đã nội suy x, z, yaw), kf: tỉ lệ giữa hai bước mô phỏng, act: chiêu có động tác chân, base: cao độ mặt đất dưới thân, sc: hệ số phóng */
function ttLegs(m, M, terr, dt, kf, act, base, sc, heat) {
  let X = ttLegTmp(),
    R = m.legRig || (m.legRig = ttLegRig(m)),
    T = M.tt,
    G = T && T.gait,
    S = m.lg;
  ttLegRead(R, X);
  if (!R.stand) {
    /* tư thế đứng chuẩn: khớp nghỉ */
    R.stand = { p: new nt(), a: [new nt(), new nt()] };
    let zero = new an();
    R.stand.p.copy(m.rest.Pelvis.p);
    R.body && R.stand.p.add(m.restBody);
    for (let f = 0; f < 2; f++) R.stand.a[f].copy(R.stand.p).add(R.L[f].hip).add(R.L[f].k0).add(R.L[f].a0);
    zero.identity();
  }
  if (!S || S.id !== M.id) {
    S = m.lg = { id: M.id, dp: new nt(), dq: new an(), da: [new nt(), new nt()], daq: [new an(), new an()], y: 0, vy: 0, x: 0, vx: 0, g: null, tilt: [new an(), new an()], land: [9, 9], pit: 0, rol: 0, lv: 0 };
  }
  if (!G) return;
  /* 1. phần chuyển động của chiêu so với tư thế đứng: cộng thêm vào điểm đặt chân, vào và ra đều êm */
  let ka = Math.min(1, dt * (act ? 22 : 9));
  if (act) {
    S.dp.lerp(X.u.copy(X.pp).sub(R.stand.p), ka);
    S.dq.slerp(X.pq, ka);
    for (let f = 0; f < 2; f++) (S.da[f].lerp(X.u.copy(X.ap[f]).sub(R.stand.a[f]), ka), S.daq[f].slerp(X.aq[f], ka));
  } else {
    X.q.identity();
    S.dp.multiplyScalar(1 - ka);
    S.dq.slerp(X.q, ka);
    for (let f = 0; f < 2; f++) (S.da[f].multiplyScalar(1 - ka), S.daq[f].slerp(X.q, ka));
  }
  let cy = Math.cos(M.yaw),
    sy = Math.sin(M.yaw),
    A = X.ap,
    gy = 0,
    sw = G.sw,
    sp = sw >= 0 ? G.s : 0;
  /* 2. bàn chân: điểm đặt trên bản đồ -> hệ của mô hình */
  for (let f = 0; f < 2; f++) {
    let F = G.f[f],
      c = F.c,
      q = F.q,
      x = q[0] + (c[0] - q[0]) * kf,
      z = q[1] + (c[1] - q[1]) * kf,
      up = q[2] + (c[2] - q[2]) * kf,
      yaw = q[3] + uc(c[3] - q[3]) * kf,
      pit = q[4] + (c[4] - q[4]) * kf,
      g = terr.at(x, z) + (M.floor || 0),
      dx = x - M.x,
      dz = z - M.z,
      yl = uc(yaw - M.yaw),
      /* cổ chân nằm sau tâm bàn chân */
      zb = R.stand.a[f].z - TTG.off[f][1] / TT_S,
      xb = R.stand.a[f].x - TTG.off[f][0] / TT_S;
    /* mặt đất nghiêng dưới bàn chân */
    let e = 3.5,
      nx = Math.max(-0.35, Math.min(0.35, (terr.at(x + e, z) - terr.at(x - e, z)) / (2 * e))),
      nz = Math.max(-0.35, Math.min(0.35, (terr.at(x, z + e) - terr.at(x, z - e)) / (2 * e)));
    X.u.set(-(nx * cy - nz * sy), 1, -(nx * sy + nz * cy)).normalize();
    X.q.setFromUnitVectors(X.v.set(0, 1, 0), X.u);
    S.tilt[f].slerp(X.q, Math.min(1, dt * 12));
    X.q2.setFromEuler(X.e.set(pit, yl, 0, "YXZ"));
    X.aq[f].copy(S.tilt[f]).multiply(X.q2).multiply(S.daq[f]);
    let c2 = Math.cos(yl),
      s2 = Math.sin(yl);
    A[f].set((dx * cy - dz * sy) / sc + xb * c2 + zb * s2, (g - base + up) / sc + R.stand.a[f].y, (dx * sy + dz * cy) / sc - xb * s2 + zb * c2).add(S.da[f]);
    gy += (g - base) / sc / 2;
  }
  /* 3. hông: lún khi chạm đất, đổ sang chân trụ, nghiêng nhẹ theo đà */
  S.g === null && (S.g = gy);
  S.g += (gy - S.g) * Math.min(1, dt * 5);
  for (let f = 0; f < 2; f++) {
    G.land[f] < S.land[f] - 0.02 && (S.vy -= 0.34);
    S.land[f] = G.land[f];
  }
  let wx = sw >= 0 ? (sw ? -1 : 1) * 0.045 * Math.sin(Math.PI * Math.min(1, sp * 0.8 + 0.1)) : 0,
    hz = Math.min(dt, 0.034),
    v = (G.vx * sy + G.vz * cy) / TT_S,
    acc = Math.max(-0.12, Math.min(0.12, ((v - S.lv) / Math.max(dt, 1e-3)) * 1.1));
  /* bàn chân 0 là chân phải (phía -X): nhấc chân phải thì trọng tâm sang trái (+X) */
  S.lv += (v - S.lv) * Math.min(1, dt * 4);
  S.vx += ((wx - S.x) * 26 - S.vx * 9) * hz;
  S.x += S.vx * hz;
  S.vy += (-(S.y - (sw >= 0 ? 0.014 * Math.sin(Math.PI * sp) : 0)) * 95 - S.vy * 11) * hz;
  S.y += S.vy * hz;
  S.pit += (0.02 + acc - 0.02 * (v < 0.01 ? 1 : 0) - S.pit) * Math.min(1, dt * 3);
  S.rol += (-S.x * 0.55 - S.rol) * Math.min(1, dt * 6);
  X.pp.copy(R.stand.p).add(S.dp);
  X.pp.x += S.x;
  X.pp.y += S.y + S.g - 0.06 * (heat || 0);
  X.q.setFromEuler(X.e.set(S.pit, 0, S.rol, "YXZ"));
  X.pq.copy(X.q).multiply(S.dq);
  let low = X.pp.y - 0.3;
  /* 4. hạ hông vừa đủ để cả hai chân với tới điểm đặt */
  for (let it = 0; it < 2; it++)
    for (let f = 0; f < 2; f++) {
      let l = R.L[f],
        r = (l.l1 + l.l2) * 0.972;
      X.h.copy(l.hip).applyQuaternion(X.pq).add(X.pp);
      let ex = A[f].x - X.h.x,
        ez = A[f].z - X.h.z,
        h2 = r * r - ex * ex - ez * ez,
        top = A[f].y + Math.sqrt(Math.max(0.05, h2));
      X.h.y > top && (X.pp.y -= X.h.y - top);
    }
  X.pp.y = Math.max(X.pp.y, low);
  /* 5. ghi khớp */
  let B = R.body;
  if (B) {
    X.q.copy(B.quaternion).invert();
    R.pel.position.copy(X.pp).sub(B.position).applyQuaternion(X.q);
    R.pel.quaternion.copy(X.q).multiply(X.pq);
  } else (R.pel.position.copy(X.pp), R.pel.quaternion.copy(X.pq));
  X.q3.copy(X.pq).invert();
  for (let f = 0; f < 2; f++) {
    let l = R.L[f];
    /* mục tiêu cổ chân trong hệ hông */
    X.k.copy(A[f]).sub(X.pp).applyQuaternion(X.q3).sub(l.hip);
    let d = Math.max(0.2, Math.min((l.l1 + l.l2) * 0.996, X.k.length()));
    X.u.copy(X.k).normalize();
    /* gối gập về phía trước, nửa theo thân nửa theo bàn chân */
    X.p.set(0, 0, 1).applyQuaternion(X.aq[f]).applyQuaternion(X.q3);
    X.p.y = 0;
    X.p.normalize();
    X.p.z += 1;
    X.p.addScaledVector(X.u, -X.p.dot(X.u)).normalize();
    let ca = Math.max(-1, Math.min(1, (l.l1 * l.l1 + d * d - l.l2 * l.l2) / (2 * l.l1 * d))),
      h = Math.sqrt(1 - ca * ca) * l.l1;
    /* v: hướng đùi, sau đó hướng cẳng chân */
    X.v.copy(X.u).multiplyScalar(ca * l.l1).addScaledVector(X.p, h);
    X.k.copy(X.u).multiplyScalar(d).sub(X.v);
    X.h.crossVectors(X.u, X.p).normalize();
    ttFrame(X, X.v.normalize(), X.h, X.q).multiply(l.qf);
    l.F.position.copy(l.hip);
    l.F.quaternion.copy(X.q);
    ttFrame(X, X.k.normalize(), X.h, X.q2).multiply(l.qk);
    l.K.quaternion.copy(X.q).invert().multiply(X.q2);
    /* cổ chân giữ bàn chân phẳng theo mặt đất, không quay theo cẳng chân */
    l.A.quaternion.copy(X.pq).multiply(X.q2).invert().multiply(X.aq[f]);
  }
}
