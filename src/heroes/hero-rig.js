/**
 * Hỏa Ngục, Tiêu Dung: tải mô hình, khung xương, tư thế cầm vũ khí, ống dẫn; giáp vai Bạt Sơn.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* ---- Hỏa Ngục / Tiêu Dung: dữ liệu, nạp tài nguyên ---- */
let HRQ;
let HRV;
let HRM;

const HRA = {};

const HRD = {
  hoa_nguc: { sense: 150, fly: false, pref: 46, reach: 82, cone: 0.3 },
  tieu_dung: {
    sense: 170,
    fly: true,
    pref: 100,
    min: 52,
    max: 128,
    range: 150,
    rof: 0.5,
    shotDmg: 450,
  },
};

const HRS = {
  // chiêu thức: hồi (giây), thời gian
  hoa_nguc: {
    flame: { cd: 1.6, dur: 3.4, wind: 0.35, dps: 2300 },
    sweep: { cd: 15, dur: 2.6, wind: 0.3, dps: 2300, r: 66 },
    sea: { cd: 24, dur: 1.7, wind: 0.8 },
    nova: { cd: 70, dur: 2.8, wind: 1.5, r: 105, dmg: 9000 },
  },
  tieu_dung: {
    burst: { cd: 10, dur: 1.5, wind: 0.35, n: 6, dmg: 1200 },
    gren: { cd: 11, dur: 1.0, wind: 0.55, T: 0.95, r: 30, life: 9, imp: 1500 },
    rain: { cd: 55, dur: 2.4, wind: 0.7, n: 5, T: 0.9, r: 36, life: 11, imp: 1500 },
  },
};

const HR_NAMES = { hoa_nguc: "Hỏa Ngục", tieu_dung: "Tiêu Dung" };

function hrGrunge() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d");
  x.fillStyle = "#fff";
  x.fillRect(0, 0, 256, 256);
  let s = 7;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 2600; i++) {
    const v = Math.floor(150 + rnd() * 105);
    x.fillStyle = `rgba(${v},${v},${v},${0.25 + rnd() * 0.4})`;
    x.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 1 + rnd() * 3);
  }
  for (let i = 0; i < 60; i++) {
    x.strokeStyle = `rgba(${rnd() < 0.5 ? 30 : 240},${rnd() < 0.5 ? 30 : 240},${rnd() < 0.5 ? 30 : 240},${0.12 + rnd() * 0.2})`;
    x.lineWidth = 0.6 + rnd();
    x.beginPath();
    const a = rnd() * 256,
      b = rnd() * 256;
    x.moveTo(a, b);
    x.lineTo(a + (rnd() - 0.5) * 60, b + (rnd() - 0.5) * 60);
    x.stroke();
  }
  const t = new In(c);
  t.wrapS = t.wrapT = 1000;
  t.colorSpace = "srgb";
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

async function hrUnpack(b64) {
  const bin = atob(b64),
    n = bin.length,
    u = new Uint8Array(n);
  for (let i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
  const ab = await new Response(
    new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))
  ).arrayBuffer();
  return new Uint8Array(ab);
}

let HR_LOADED = false;

async function hrLoadAssets() {
  if (HR_LOADED || !globalThis.__HR) return;
  HR_LOADED = true;
  HRQ = an;
  HRV = nt;
  HRM = Kt;
  const data = globalThis.__HR;
  globalThis.__HR = null;
  const GR = hrGrunge();
  for (const ty of Object.keys(data)) {
    try {
      const bytes = await hrUnpack(data[ty]);
      const m = await bsBuild(
        {
          Bone: bh,
          Object3D: Ue,
          Group: te,
          Skeleton: Mu,
          SkinnedMesh: _u,
          BufferGeometry: se,
          BufferAttribute: ae,
          Matrix4: Kt,
          MeshStandardMaterial: jn,
          Texture: In,
          Color: Lt,
        },
        bytes,
        (mat) => {
          if ((mat.name || "").endsWith("_g")) mat.map = GR;
          return Of(mat);
        }
      );
      hrSetup(m, ty);
      for (const mt of m.mats) mt.envMapIntensity = 0.9;
      HRA[ty] = m;
    } catch (e) {
      console.error("Siêu chiến binh " + ty + ": không dựng được mô hình", e);
      HRA[ty] = false;
    }
    data[ty] = null;
  }
}

/* ---- Hỏa Ngục / Tiêu Dung: tạo dáng theo thủ tục (không có clip dựng sẵn) ----
   Cần các lớp three do mã dán vào định nghĩa trước: HRQ (Quaternion), HRV (Vector3), HRM (Matrix4). Đơn vị mô hình: mét, hướng +Z, trái = +X. */
const HR_A = 0.56;
const HR_B = 0.55;
const HR_HL = [0, -0.12, -0.03];
const HR_TILT = 0.26;

const hrT = { q: null };
const HR_AX = {};
const HR_S = {};

function hrInitScratch() {
  if (HR_S.q1) return;
  HR_AX.x = new HRV(1, 0, 0);
  HR_AX.y = new HRV(0, 1, 0);
  HR_AX.z = new HRV(0, 0, 1);
  for (const k of ["q1", "q2", "q3", "q4", "q5"]) HR_S[k] = new HRQ();
  for (const k of ["v1", "v2", "v3", "v4", "v5", "v6"]) HR_S[k] = new HRV();
  HR_S.m1 = new HRM();
  HR_S.m2 = new HRM();
  HR_S.inv = new HRM();
}

const hrClamp = (x, a, b) => (x < a ? a : x > b ? b : x);

const hrSm = (x) => {
  x = hrClamp(x, 0, 1);
  return x * x * (3 - 2 * x);
};

const hrAng = (a) => {
  a %= Math.PI * 2;
  return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a;
};

/* Euler YXZ -> quaternion (ghi vào out) */
function hrQ(out, rx, ry, rz) {
  const a = HR_S.q4,
    b = HR_S.q5;
  out.setFromAxisAngle(HR_AX.y, ry);
  a.setFromAxisAngle(HR_AX.x, rx);
  out.multiply(a);
  b.setFromAxisAngle(HR_AX.z, rz);
  out.multiply(b);
  return out;
}

/* Euler (z=0) sao cho quay (0,-1,0) về hướng d (cùng quy ước với lúc dựng mô hình) */
function hrEulerFor(d) {
  const l = d.length() || 1,
    y = d.y / l;
  return [-Math.acos(hrClamp(-y, -1, 1)), Math.atan2(d.x, d.z)];
}

function hrSetup(m, type) {
  hrInitScratch();
  const nb = m.nb;
  m.restFlat = new Float32Array(nb * 10);
  for (let j = 0; j < nb; j++) m.restFlat.set(m.rest[j], j * 10);
  m.type = type;
  m.bi = (n) => {
    const i = m.boneIndex[n];
    return i === undefined ? -1 : i;
  };
  m.B = (n) => {
    const i = m.boneIndex[n];
    return i === undefined ? null : m.bones[i];
  };
  m.hoseLen = { L: [], R: [] };
  for (const s of ["L", "R"])
    for (let i = 1; i <= 8; i++) {
      const a = m.rest[m.boneIndex["hose" + s + i]],
        b = i < 8 ? m.rest[m.boneIndex["hose" + s + (i + 1)]] : null;
      m.hoseLen[s].push(
        b ? Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) : m.hoseLen[s][i - 2] || 0.3
      );
    }
  m.st = {
    ph: 0,
    rw: 0,
    hv: null,
    t: 0,
    ready: 0,
    rec: 0,
    spin: 0,
    tw: 0,
    pitch: 0,
    crouch: 0,
    up: 0,
    pow: 0,
    sv: 0,
  };
  m.zero = true;
}

/* quay xương: rest × Euler(rx,ry,rz) */
function hrRot(m, name, rx, ry, rz) {
  const i = m.boneIndex[name];
  if (i === undefined) return;
  const r = m.rest[i],
    b = m.bones[i];
  hrQ(HR_S.q1, rx, ry, rz);
  b.quaternion.set(r[3], r[4], r[5], r[6]).multiply(HR_S.q1);
}

function hrMove(m, name, dx, dy, dz) {
  const i = m.boneIndex[name];
  if (i === undefined) return;
  const r = m.rest[i];
  m.bones[i].position.set(r[0] + dx, r[1] + dy, r[2] + dz);
}

/* st: ph (pha chạy, rad), rw (trọng số chạy 0..1), t (giây), tw (xoắn thân), pitch (góc ngắm, + là lên),
       ready (0 = hạ súng, 1 = giương súng), crouch, spin, rec (giật), pow (0..1 gồng/nạp), up (giơ súng lên trời), glow */
function hrBody(m, S) {
  const w = S.rw,
    s0 = Math.sin(S.ph),
    c0 = Math.cos(S.ph),
    t = S.t,
    br = Math.sin(t * 1.7) * 0.012,
    cr = S.crouch || 0;
  hrMove(m, "pelvis", 0, -0.05 * cr - w * 0.035 * Math.abs(c0), 0);
  hrRot(m, "pelvis", 0.04 * w + 0.1 * cr, -w * 0.1 * s0, 0);
  hrRot(m, "spine", 0.05 + 0.1 * w + 0.16 * cr + br, S.tw * 0.45 + w * 0.1 * s0, 0);
  hrRot(m, "chest", 0.02 + 0.05 * w + br * 0.5, S.tw * 0.55, 0);
  hrRot(m, "neck", -0.03 * w, -S.tw * 0.15, 0);
  hrRot(m, "head", -0.04 - 0.12 * cr, -S.tw * 0.25 - w * 0.05 * s0, 0);
  for (const sd of ["L", "R"]) {
    const ph = sd === "L" ? S.ph : S.ph + Math.PI,
      s = Math.sin(ph),
      c = Math.cos(ph),
      sx = sd === "L" ? 1 : -1;
    const th = -(w * 0.55 * s) - 0.06 * (sd === "L" ? 0 : 0) - cr * 0.62 + (1 - w) * 0.03 * sx;
    const kn = w * (0.16 + 0.8 * Math.max(0, c)) + cr * 1.15;
    hrRot(m, "thigh." + sd, th, 0, -0.035 * sx * (1 - w * 0.6));
    hrRot(m, "knee." + sd, kn, 0, 0);
    hrRot(m, "ankle." + sd, -(th + kn) * 0.9, 0, 0);
    hrRot(m, "fskirt." + sd, th * 0.6, 0, 0);
    hrRot(m, "bskirt." + sd, th * 0.5, 0, 0);
    hrRot(m, "sskirt." + sd, 0, 0, sx * -0.05 * w);
  }
  hrRot(m, "loin", -0.05 + 0.12 * w * Math.sin(S.ph * 2), 0, 0);
  hrRot(m, "pack", -0.02 * w * Math.cos(S.ph * 2) - 0.03 * cr, 0, 0);
}

/* IK hai đốt trong hệ mô hình. Trả về [qUpper, qFore] (toàn cục, hệ mô hình). */
function hrSolveArm(Sh, P, pole, l, qOutU, qOutF, Whand) {
  const W = HR_S.v4,
    hp = HR_S.v5,
    d = HR_S.v6,
    q = HR_S.q3;
  // khởi tạo cổ tay ≈ P lùi 0,12 theo hướng cánh tay
  d.copy(P).sub(Sh);
  const L0 = d.length() || 1;
  W.copy(P).addScaledVector(d, -0.12 / L0);
  let eU = 0,
    eV = 0,
    fx = 0,
    fy = 0,
    E = null;
  const ret = { eU: [0, 0], eF: [0, 0], E: new HRV(), W: new HRV() };
  for (let it = 0; it < 6; it++) {
    const r = hrArmGeom(Sh, W, pole, ret);
    hrQ(q, ret.eF[0], ret.eF[1], 0);
    hp.set(l[0], l[1], l[2]).applyQuaternion(q).add(W);
    W.add(HR_S.v3.copy(P).sub(hp));
  }
  hrArmGeom(Sh, W, pole, ret);
  hrQ(qOutU, ret.eU[0], ret.eU[1], 0);
  hrQ(qOutF, ret.eF[0], ret.eF[1], 0);
  if (Whand) Whand.copy(ret.W);
  return ret;
}

function hrArmGeom(Sh, W, pole, ret) {
  const d = HR_S.v1.copy(W).sub(Sh),
    L = Math.min(d.length(), HR_A + HR_B - 0.004) || 0.01;
  d.normalize();
  const x = (HR_A * HR_A - HR_B * HR_B + L * L) / (2 * L),
    h = Math.sqrt(Math.max(HR_A * HR_A - x * x, 0));
  const p = HR_S.v2.copy(pole);
  p.addScaledVector(d, -p.dot(d));
  if (p.lengthSq() < 1e-6) p.set(0, -1, 0);
  p.normalize();
  const E = ret.E.copy(Sh).addScaledVector(d, x).addScaledVector(p, h),
    Wn = ret.W.copy(Sh).addScaledVector(d, L);
  const dU = HR_S.v3.copy(E).sub(Sh),
    dF = HR_S.v1.copy(Wn).sub(E);
  const a = hrEulerFor(dU),
    b = hrEulerFor(dF);
  ret.eU = a;
  ret.eF = b;
  return ret;
}

/* lấy vị trí xương trong hệ mô hình */
function hrPos(m, bone, out) {
  return out.setFromMatrixPosition(bone.matrixWorld).applyMatrix4(HR_S.inv);
}

function hrRotM(m, bone, out) {
  HR_S.m2.multiplyMatrices(HR_S.inv, bone.matrixWorld);
  return out.setFromRotationMatrix(HR_S.m2);
}

/* cánh tay + vật cầm. targets[sd] = {P: điểm nắm (hệ mô hình), obj: tên xương vật cầm, Q: hướng vật cầm (hệ mô hình)} */
function hrArms(m, S, targets) {
  for (const sd of ["L", "R"]) {
    const sx = sd === "L" ? 1 : -1,
      ua = m.B("upperarm." + sd),
      fa = m.B("forearm." + sd),
      hd = m.B("hand." + sd),
      tg = targets[sd];
    if (!tg) continue;
    const Sh = hrPos(m, ua, new HRV()),
      qU = new HRQ(),
      qF = new HRQ(),
      qp = new HRQ();
    const pole = new HRV(sx * 0.55, -1, -0.35).applyAxisAngle(HR_AX.y, S.tw);
    hrSolveArm(Sh, tg.P, pole, HR_HL, qU, qF);
    hrRotM(m, ua.parent, qp);
    ua.quaternion.copy(qp).invert().multiply(qU);
    fa.quaternion.copy(qU).invert().multiply(qF);
    const hr = m.rest[m.boneIndex["hand." + sd]];
    hd.quaternion.set(hr[3], hr[4], hr[5], hr[6]);
    if (tg.obj) {
      const ob = m.B(tg.obj);
      if (ob) ob.quaternion.copy(qF).invert().multiply(tg.Q);
    }
    const dy = HR_S.v1.set(0, -1, 0).applyQuaternion(qU).y,
      el = Math.acos(hrClamp(-dy, -1, 1));
    for (let k = 1; k <= 3; k++)
      hrRot(m, "lame" + k + "." + sd, 0, 0, -sx * el * (0.16 + 0.07 * k));
  }
}

const HR_FORE = [0, -0.1, 0.27];

/* vị trí điểm nắm theo trạng thái; trả về targets cho hrArms */
function hrTargets(m, S) {
  const C = hrPos(m, m.B("chest"), new HRV()),
    tw = S.tw,
    rd = hrSm(S.ready),
    up = S.up || 0,
    T = {};
  const pe = (() => {
    const p = -0.42 + (S.pitch + 0.42) * rd;
    return p + (1.25 - p) * up;
  })();
  const Qg = hrQ(new HRQ(), -pe, tw, 0),
    aim = new HRV(0, 0, 1).applyQuaternion(Qg);
  const off = (a, b) =>
    new HRV(a[0] + (b[0] - a[0]) * rd, a[1] + (b[1] - a[1]) * rd, a[2] + (b[2] - a[2]) * rd);
  if (m.type === "hoa_nguc") {
    for (const sd of ["L", "R"]) {
      const sx = sd === "L" ? 1 : -1,
        o = off([sx * 0.64, -0.62, 0.56], [sx * 0.6, -0.3, 0.78]);
      const P = o.applyAxisAngle(HR_AX.y, tw).add(C);
      P.y += Math.sin(pe) * 0.3 + up * 0.45;
      P.addScaledVector(aim, -(S.rec || 0) * 0.1);
      T[sd] = { P, obj: "gun." + sd, Q: Qg };
    }
  } else {
    const o = off([-0.26, -0.5, 0.5], [-0.2, -0.26, 0.72]),
      P = o.applyAxisAngle(HR_AX.y, tw).add(C);
    P.y += Math.sin(pe) * 0.35 + up * 0.3;
    P.addScaledVector(aim, -(S.rec || 0) * 0.13);
    T.R = { P, obj: "rifle", Q: Qg };
    T.L = { P: new HRV(HR_FORE[0], HR_FORE[1], HR_FORE[2]).applyQuaternion(Qg).add(P), obj: null };
  }
  S.aimDir = aim;
  S.pe = pe;
  S.Qg = Qg;
  return T;
}

/* ống dẫn lửa: Bézier có lò xo ở hai điểm điều khiển (độ trễ khi chạy) */
function hrHoses(m, S) {
  const dt = Math.min(0.05, S.dt || 0.016),
    v = HR_S.v1,
    tmp = HR_S.v2,
    q = HR_S.q2;
  if (!S.hv) S.hv = {};
  for (const sd of ["L", "R"]) {
    const sx = sd === "L" ? 1 : -1,
      tank = m.B("tank." + sd),
      port = m.B("hoseport." + sd);
    if (!tank || !port) continue;
    const P0 = new HRV(0, 0.62, 0).applyMatrix4(tank.matrixWorld).applyMatrix4(HR_S.inv),
      P3 = hrPos(m, port, new HRV());
    hrRotM(m, port, q);
    const back = new HRV(0, 0, -1).applyQuaternion(q);
    const c1t = P0.clone().add(new HRV(sx * 0.3, 0.52, -0.04)),
      c2t = P3.clone()
        .addScaledVector(back, 0.62)
        .add(new HRV(sx * 0.14, 0.1 - 0.22, 0));
    let h = S.hv[sd];
    if (!h) h = S.hv[sd] = { c1: c1t.clone(), c2: c2t.clone(), v1: new HRV(), v2: new HRV() };
    for (const [c, vv, tt] of [
      [h.c1, h.v1, c1t],
      [h.c2, h.v2, c2t],
    ]) {
      tmp.copy(tt).sub(c).multiplyScalar(90);
      tmp.addScaledVector(vv, -11);
      vv.addScaledVector(tmp, dt);
      c.addScaledVector(vv, dt);
    }
    const pts = [],
      N = 8;
    for (let i = 0; i <= N; i++) {
      const u = i / N,
        a = (1 - u) ** 3,
        b = 3 * u * (1 - u) ** 2,
        c = 3 * u * u * (1 - u),
        d = u ** 3;
      pts.push(
        new HRV()
          .addScaledVector(P0, a)
          .addScaledVector(h.c1, b)
          .addScaledVector(h.c2, c)
          .addScaledVector(P3, d)
      );
    }
    for (let i = 0; i < N; i++) {
      const bone = m.B("hose" + sd + (i + 1));
      if (!bone) continue;
      const dd = pts[i + 1].clone().sub(pts[i]),
        len = dd.length() || 0.01;
      dd.multiplyScalar(1 / len);
      bone.position.copy(pts[i]);
      bone.quaternion.setFromUnitVectors(HR_AX.y, dd);
      bone.scale.set(1, len / m.hoseLen[sd][i], 1);
    }
  }
}

/* tạo dáng toàn bộ: gọi SAU KHI đã đặt root.position/rotation/scale */
function hrPoseHero(m, S) {
  hrInitScratch();
  S.dt = S.dt || 0.016;
  bsApply(m, m.restFlat);
  hrBody(m, S);
  m.root.updateMatrixWorld(true);
  HR_S.inv.copy(m.root.matrixWorld).invert();
  const T = hrTargets(m, S);
  hrArms(m, S, T);
  m.root.updateMatrixWorld(true);
  const t = S.t,
    w = S.rw;
  if (m.type === "hoa_nguc") {
    for (const sd of ["L", "R"]) {
      const sx = sd === "L" ? 1 : -1;
      hrRot(m, "vent." + sd, 0, 0, sx * S.spin);
      hrRot(
        m,
        "tank." + sd,
        0,
        0,
        sx * Math.sin(t * 38) * 0.035 * (S.pow || 0) + sx * w * 0.02 * Math.sin(S.ph * 2)
      );
    }
    m.root.updateMatrixWorld(true);
    hrHoses(m, S);
  } else {
    for (let i = 1; i <= 5; i++) {
      const k = i * 0.45;
      hrRot(
        m,
        "antA" + i,
        Math.sin(t * 2.6 + k) * 0.05 * i * (0.4 + w) - w * 0.06 * Math.cos(S.ph * 2 + k),
        Math.sin(t * 1.9 + k * 1.3) * 0.035 * i,
        Math.sin(t * 2.2 + k * 0.7) * 0.045 * i
      );
    }
    hrRot(m, "mag", (S.reload || 0) * 0.5, 0, 0);
    hrMove(m, "mag", 0, -(S.reload || 0) * 0.25, 0);
  }
  m.root.updateMatrixWorld(true);
}

/* ---- Giáp vai nhiều khớp của Bạt Sơn: vòm lớn + 4 tấm trượt mỗi bên, gắn vào xương 05_Shoulder.L/R, trượt theo độ nâng của cánh tay ---- */
function bsPauldAttach(m, D, T) {
  const dec = (s) => {
    const b = atob(s),
      u = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return new Float32Array(u.buffer);
  };
  const matBy = (n) => m.mats.find((x) => x.name === n) || m.mats[0];
  const meshes = (parts, mirror) =>
    parts.map((p) => {
      const P = dec(p.p),
        N = dec(p.n),
        U = dec(p.u);
      if (mirror) {
        for (let i = 0; i < P.length; i += 3) {
          P[i] = -P[i];
          N[i] = -N[i];
        }
        const sw = (a, k) => {
          for (let t = 0; t < a.length / k; t += 3)
            for (let c = 0; c < k; c++) {
              const x = a[(t + 1) * k + c];
              a[(t + 1) * k + c] = a[(t + 2) * k + c];
              a[(t + 2) * k + c] = x;
            }
        };
        sw(P, 3);
        sw(N, 3);
        sw(U, 2);
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.BufferAttribute(P, 3));
      g.setAttribute("normal", new T.BufferAttribute(N, 3));
      g.setAttribute("uv", new T.BufferAttribute(U, 2));
      const me = new T.Mesh(g, matBy(p.m));
      me.frustumCulled = false;
      me.name = "giap_vai";
      return me;
    });
  const pa = {
    sides: [],
    q0: new T.Quaternion(),
    qa: new T.Quaternion(),
    qb: new T.Quaternion(),
    v: new T.Vector3(),
    r0: new T.Vector3(),
  };
  for (const sd of ["L", "R"]) {
    const mir = sd === "R",
      sx = mir ? -1 : 1,
      bone = m.bones[m.boneIndex["05_Shoulder." + sd]],
      arm = m.bones[m.boneIndex["06_UpperArm." + sd]];
    if (!bone || !arm) continue;
    const mk = (o, f) => {
      const g = new T.Group();
      g.position.set(o.pivot[0] * sx, o.pivot[1], o.pivot[2]);
      for (const me of meshes(o.parts, mir)) g.add(me);
      bone.add(g);
      return { g, f };
    };
    pa.sides.push({
      bone,
      arm,
      rest: new T.Vector3(D.rest[0] * sx, D.rest[1], D.rest[2]),
      items: [mk(D.L.dome, D.L.dome.f), ...D.L.lames.map((l) => mk(l, l.f))],
    });
  }
  m.pa = pa;
  return pa;
}

async function bsPauldInit(m) {
  if (!globalThis.__BP) return;
  const s = globalThis.__BP;
  globalThis.__BP = null;
  try {
    const D = JSON.parse(new TextDecoder().decode(await hrUnpack(s)));
    bsPauldAttach(m, D, {
      Mesh: Jt,
      Group: te,
      BufferGeometry: se,
      BufferAttribute: ae,
      Quaternion: an,
      Vector3: nt,
    });
  } catch (e) {
    console.error("Bạt Sơn: không dựng được giáp vai", e);
  }
}

function bsPauldPose(m) {
  const pa = m.pa;
  if (!pa) return;
  for (const s of pa.sides) {
    pa.v.copy(s.rest).applyQuaternion(s.arm.quaternion); // hướng cánh tay hiện tại (hệ xương đòn)
    pa.qa.setFromUnitVectors(s.rest, pa.v); // xoay "gập/dạng" thuần, bỏ phần xoay dọc trục tay
    pa.qb.copy(s.bone.quaternion).invert();
    pa.qa.premultiply(pa.qb);
    pa.qb.copy(s.bone.quaternion);
    pa.qa.multiply(pa.qb); // sang hệ xương vai
    for (const it of s.items) it.g.quaternion.slerpQuaternions(pa.q0, pa.qa, it.f);
  }
}
