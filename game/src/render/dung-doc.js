/**
 * Đứng theo dốc: thân quân và quái nghiêng theo mặt đất dưới chân (V42.2).
 *  - Xe, pháo, quái bò: cả thân nằm theo mặt dốc.
 *  - Quân đi hai chân: thân chỉ ngả nhẹ, chân phía cao co lên, chân phía thấp hạ xuống cho chạm đất.
 *  - Titan T-35 và thợ mỏ có phép tính chân riêng (titan-gait.js, miner-render.js) nên không đi qua đây. Máy bay, quái bay không nghiêng.
 * Chỉ dùng khi vẽ: độ nghiêng cất trong WeakMap, không ghi vào con quân, nên mô phỏng, va chạm, tầm bắn, kết quả trận không đổi.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* k: phần nghiêng theo dốc; m: nghiêng tối đa (độ); f, s: nửa khoảng đo dọc và ngang thân (ô); l: chân tự với xuống đất */
const DD_XE = {
  xe_tang: { k: 1, m: 36, f: 7.5, s: 5 },
  phao: { k: 1, m: 34, f: 10, s: 10 },
  ten_lua: { k: 1, m: 36, f: 9.5, s: 4.3 },
  xe_cho: { k: 1, m: 36, f: 9.5, s: 4.3 },
  phong_khong: { k: 1, m: 36, f: 8, s: 4 },
  phun_lua: { k: 1, m: 36, f: 8, s: 5 },
  cong_thanh: { k: 1, m: 34, f: 8.8, s: 4.8 },
  titan36: { k: 0.85, m: 24, f: 10, s: 10 },
};
const DD_QUAI = {
  /* dáng cao, đứng thẳng */
  chua: { k: 0.4, m: 14 },
  s04: { k: 0.45, m: 16 },
  s07: { k: 0.4, m: 14 },
  b01: { k: 0.4, m: 12 },
};
const DD_LOAI = new Map();
const DD_CON = new WeakMap();
function ddLoai(u) {
  let K = DD_LOAI.get(u.type);
  if (K !== undefined) return K;
  const q = Nt[u.type],
    e = ee[u.type];
  K = null;
  if (q) {
    if (!q.fly && !q.fa) {
      const a = Math.max(1.6, Math.min(20, q.r * (q.boss ? 0.65 : 0.95)));
      K = { k: q.boss ? 0.8 : 0.95, m: q.boss ? 20 : 34, f: a, s: a, ...DD_QUAI[u.type] };
    }
  } else if (e && !e.aircraft && u.type !== "titan" && u.type !== "tho_mo") {
    const a = Math.max(1.8, Math.min(4, e.r * 0.6));
    K = DD_XE[u.type] || { k: 0.3, m: 13, f: a, s: a, l: !0 };
  }
  K && (K.t = Math.tan((K.m * Math.PI) / 180));
  DD_LOAI.set(u.type, K);
  return K;
}
/* chênh độ cao giữa một điểm quanh thân và giữa thân. Vách đứng không phải chỗ đặt bánh, đặt chân: lùi vào nửa khoảng, vẫn vướng thì bỏ (NaN) */
function ddChenh(T, B, x, z, dx, dz, a, h) {
  for (let q = 1; q > 0.4; q -= 0.5) {
    const px = x + dx * a * q,
      pz = z + dz * a * q,
      d = T.at(px, pz) - h;
    if (Math.abs(d) < a * q * 1.2 && B.codeAt(px, pz) !== 2) return d / q;
  }
  return NaN;
}
/* độ dốc dưới thân (gx, gz: số ô cao lên khi đi một ô theo x, z) và phần nâng thân u, đo theo đúng chiều dài, chiều rộng của thân */
function ddDo(T, B, x, z, yaw, f, s, out) {
  const h = T.at(x, z),
    c = Math.cos(yaw),
    n = Math.sin(yaw);
  let a = ddChenh(T, B, x, z, n, c, f, h),
    b = ddChenh(T, B, x, z, -n, -c, f, h),
    l = ddChenh(T, B, x, z, c, -n, s, h),
    r = ddChenh(T, B, x, z, -c, n, s, h);
  a !== a && (a = b === b ? -b : 0);
  b !== b && (b = -a);
  l !== l && (l = r === r ? -r : 0);
  r !== r && (r = -l);
  const p = (a - b) / (2 * f),
    q = (l - r) / (2 * s);
  out.gx = n * p + c * q;
  out.gz = c * p - n * q;
  /* chỗ lõm: thân gác lên hai đầu; chỗ lồi: thân nằm trên đỉnh lồi */
  out.u = Math.max(0, Math.min(f * 0.3, (a + b + l + r) / 4));
  return out;
}
const DD_TAM = { gx: 0, gz: 0, u: 0 };
/* độ nghiêng của một con ở khung hình này: chuyển êm khi mặt đất đổi độ dốc. null: loại này không nghiêng */
function ddCon(v, u, yaw, dt) {
  const K = ddLoai(u);
  if (!K) return null;
  let D = DD_CON.get(u);
  if (D && D.khung === v.frame) return D;
  const g = v.game,
    o = ddDo(g.terrain, g.map, u.x, u.z, yaw, K.f, K.s, DD_TAM);
  if (!D || v.time - D.luc > 0.5 || (u.x - D.x) ** 2 + (u.z - D.z) ** 2 > 400) {
    D || DD_CON.set(u, (D = { K, qx: 0, qz: 0, qw: 1 }));
    D.gx = o.gx;
    D.gz = o.gz;
    D.u = o.u;
  } else {
    const w = 1 - Math.exp(-dt * 9);
    D.gx += (o.gx - D.gx) * w;
    D.gz += (o.gz - D.gz) * w;
    D.u += (o.u - D.u) * w;
  }
  D.khung = v.frame;
  D.luc = v.time;
  D.x = u.x;
  D.z = u.z;
  /* phần nghiêng của thân: kx, kz; phần còn lại rx, rz để chân tự với */
  let kx = D.gx * K.k,
    kz = D.gz * K.k,
    t = Math.sqrt(kx * kx + kz * kz);
  t > K.t && ((kx *= K.t / t), (kz *= K.t / t));
  D.kx = kx;
  D.kz = kz;
  D.rx = D.gx - kx;
  D.rz = D.gz - kz;
  /* phép quay ngắn nhất đưa trục đứng về pháp tuyến (-kx, 1, -kz) */
  const n = 1 / Math.sqrt(kx * kx + kz * kz + 1),
    m = 1 / Math.sqrt(2 * (1 + n));
  D.qx = -kz * n * m;
  D.qz = kx * n * m;
  D.qw = (1 + n) * m;
  D.nx = -kx * n;
  D.ny = n;
  D.nz = -kz * n;
  return D;
}
/* q = nghiêng × quay quanh trục đứng một góc yaw */
function ddQuay(D, yaw, q) {
  const s = Math.sin(yaw / 2),
    c = Math.cos(yaw / 2);
  return q.set(D.qx * c - D.qz * s, D.qw * s, D.qz * c + D.qx * s, D.qw * c);
}
/* đặt gốc của một mô hình có khung xương */
function ddGoc(v, u, root, dt, lech = 0) {
  const D = ddCon(v, u, u.yaw, dt);
  if (!D) return (root.rotation.set(0, u.yaw, 0), null);
  root.quaternion.copy(ddQuay(D, u.yaw, DD_Q));
  root.position.x += D.nx * lech;
  root.position.z += D.nz * lech;
  root.position.y += D.u + (D.ny - 1) * lech;
  return D;
}
const DD_Q = new an(),
  DD_Q2 = new an(),
  DD_V = new nt(),
  DD_V2 = new nt();
/* khung xương người (Mixamo): trả khớp về đúng chỗ bộ trộn hoạt ảnh để lại, gọi trước mixer.update */
function ddChanTra(m) {
  for (const c of m.ddChan || []) c.on && (c.hip.position.copy(c.p0), c.foot.quaternion.copy(c.q0), (c.on = !1));
}
/* sau mixer.update: hạ chân phía thấp, co chân phía cao, bàn chân nằm theo mặt dốc */
function ddChan(m, u) {
  const D = DD_CON.get(u);
  if (!D || Math.abs(D.rx) + Math.abs(D.rz) < 0.02) return;
  if (!m.ddChan) {
    m.ddChan = [];
    const tim = (t) => {
      let r = null;
      m.root.traverse((o) => !r && o.name.endsWith(t) && (r = o));
      return r;
    };
    for (const t of ["Left", "Right"]) {
      const hip = tim(t + "UpLeg"),
        foot = tim(t + "Foot");
      hip && foot && m.ddChan.push({ hip, foot, p0: new nt(), q0: new an(), on: !1 });
    }
  }
  m.root.updateMatrixWorld(!0);
  for (const c of m.ddChan) {
    c.p0.copy(c.hip.position);
    c.q0.copy(c.foot.quaternion);
    c.on = !0;
    c.foot.getWorldPosition(DD_V);
    const dy = Math.max(-2.2, Math.min(2.2, D.rx * (DD_V.x - m.root.position.x) + D.rz * (DD_V.z - m.root.position.z)));
    /* dời khớp hông theo phương đứng của bản đồ */
    c.hip.getWorldPosition(DD_V2);
    DD_V2.y += dy;
    c.hip.position.copy(c.hip.parent.worldToLocal(DD_V2));
    /* bàn chân áp theo mặt đất: phần nghiêng còn thiếu, tính trong hệ của ống chân */
    const l = Math.min(1, 0.55 / (Math.hypot(D.rx, D.rz) || 1));
    DD_Q.setFromUnitVectors(DD_V.set(0, 1, 0), DD_V2.set(-D.rx * l, 1, -D.rz * l).normalize());
    c.foot.parent.getWorldQuaternion(DD_Q2);
    DD_Q.multiply(DD_Q2);
    DD_Q2.invert().multiply(DD_Q);
    c.foot.quaternion.premultiply(DD_Q2);
  }
}
/* một điểm trên thân (đầu nòng, ống phóng): (px, pz) là chỗ của điểm đó khi thân đứng thẳng, cao H. Trả về chỗ thật khi thân nghiêng theo dốc.
   Lệnh bắn chỉ mang tọa độ và loại súng nên đo lại mặt đất tại chỗ */
function ddDiem(v, loai, x, z, yaw, px, pz, H) {
  const g = v.game,
    h = v.heightAt(x, z),
    K = ddLoai({ type: loai });
  if (!K || !g) return [px, h + H, pz];
  const o = ddDo(g.terrain, g.map, x, z, yaw, K.f, K.s, DD_TAM);
  let kx = o.gx * K.k,
    kz = o.gz * K.k,
    t = Math.sqrt(kx * kx + kz * kz);
  t > K.t && ((kx *= K.t / t), (kz *= K.t / t));
  const n = 1 / Math.sqrt(kx * kx + kz * kz + 1);
  DD_Q.set(-kz * n, 0, kx * n, 1 + n).normalize();
  DD_V.set(px - x, H, pz - z).applyQuaternion(DD_Q);
  return [x + DD_V.x, h + o.u + DD_V.y, z + DD_V.z];
}
