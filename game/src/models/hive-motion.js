/**
 * Chuyển động bầy quái: phân tán, bước đi, pha trộn khung xương.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const hiveMotion = new WeakMap();

/* bộ nhớ dùng lại giữa các bước: vị trí, kích thước, hướng của từng con ở dạng mảng số */
let HV = null;
let HG = null;
/* số đo thân theo loại, tính một lần cho mỗi con (tính lại nếu bán kính đổi) */
function hiveBody(u) {
  let d = HiveConfig[u.type],
    f = Nt[u.type];
  if (!d || !f) return (u.hc = { r: u.r, ok: !1 });
  let size = d.size * d.scale,
    x = Math.max(u.r, size * d.width),
    z = Math.max(u.r, size * d.depth);
  return (u.hc = { r: u.r, ok: !0, x, z, m: Math.max(x, z), inv: 1 / (u.r * u.r * (f.boss ? 3 : 1)), titan: !!f.titan, fix: !!(u.den || f.static) });
}
/* Ổ quái đứng ngay trên lối ra quân mà bảng đường không biết tới nó. Con đi thẳng vào thân ổ bị đẩy lùi đúng bằng bước chân của mình
   nên đứng chôn chân, con sau dồn lên con trước. Gặp ổ thì chọn một phía mà vòng qua: xét điểm trên mép ổ xoay 65 độ về mỗi phía, phía
   nào đi được và gần đích hơn; giữ phía đó, 2,5 giây không nhích được thì đổi phía. Hai bên đều là vách thì vòng mãi không qua:
   chạm ổ quá 7 giây thì được đi xuyên qua 3 giây. Con to hơn cả ổ (Boss) thì bước qua ổ, không vòng (xem hiveDisperse).
   w: con quái, e: ổ, (nx, nz): hướng từ ổ ra con quái, R: khoảng cách giữ với tâm ổ, step: quãng vừa bị đẩy lùi */
function hiveRound(g, w, e, nx, nz, R, step) {
  const T = g.time;
  if (!(w.skT > T - 0.5) || w.attacking || w.hold) return; // không phải đang tự đi theo bảng đường
  const ax = w.skX - w.x,
    az = w.skZ - w.z;
  if (ax * nx + az * nz > -0.25 * Math.sqrt(ax * ax + az * az)) return; // đang đi ra xa hoặc đã đi ngang qua ổ
  let s = w.rdS;
  if (w.rdE !== e.id || !(T - w.rdT < 1.5)) {
    const M = g.map,
      at = (q) => {
        const x = e.x + (nx * 0.4226 - nz * 0.9063 * q) * R,
          z = e.z + (nz * 0.4226 + nx * 0.9063 * q) * R;
        if (!M.ok(x, z, 0)) return 1e9;
        const d = w.skF ? M.distAt(w.skF, x, z) : At(w.skX - x, w.skZ - z) * 5;
        return (d < Zs ? d : 5e8) + (M.ok(x, z, w.cls) ? 0 : 60);
      };
    s = w.rdS = at(1) <= at(-1) ? 1 : -1;
    (w.rdE !== e.id || !(T - w.rdT < 4)) && (w.rdC = T);
    w.rdE = e.id;
    w.rdX = w.x;
    w.rdZ = w.z;
    w.rdB = T;
  } else if (T - w.rdB > 2.5) {
    if (At(w.x - w.rdX, w.z - w.rdZ) < 3) s = w.rdS = -s;
    w.rdX = w.x;
    w.rdZ = w.z;
    w.rdB = T;
  }
  w.rdT = T;
  if (T - w.rdC > 7) ((w.jamU = T + 3), (w.rdC = T + 3));
  g.move(w, -nz * s, nx * s, step);
}
/* đẩy các con đè lên nhau ra theo hình thân (dài, rộng, hướng quay): hai lượt mỗi bước */
function hiveDisperse(g) {
  const hash = g.mhash,
    units = g.mons,
    n = units.length;
  if (!HV || HV.n < n) {
    const m = Math.ceil(n * 1.5) + 64,
      F = () => new Float64Array(m);
    HV = { n: m, X: F(), Z: F(), A: F(), B: F(), M: F(), I: F(), S: F(), C: F(), st: new Uint8Array(m), next: new Int32Array(m), used: new Int32Array(m), nu: 0 };
    HG = null;
  }
  /* lưới riêng, ô 4 đơn vị: quái nhỏ chỉ phải xét vài ô quanh mình (lưới chung ô lớn, mỗi con phải lướt qua cả trăm con ở xa) */
  const s = 4,
    w = Math.ceil(g.data.w / s) + 1,
    wm = w - 1,
    hm_ = Math.ceil(g.data.h / s);
  (HG && HG.length === w * (hm_ + 1)) || ((HG = new Int32Array(w * (hm_ + 1)).fill(-1)), (HV.nu = 0));
  const head = HG,
    next = HV.next,
    used = HV.used;
  /* A, B: nửa rộng, nửa dài; M: số lớn hơn; I: nghịch đảo khối lượng (0 = đứng yên); st: 0 bỏ qua, 1 dưới đất, 2 trên không, 3 dưới đất và không lùi */
  const { X, Z, A, B, M, I, S, C, st } = HV,
    now = g.time,
    W1 = g.data.w - 0.01,
    H1 = g.data.h - 0.01;
  for (let i = 0; i < n; i++) {
    const u = units[i],
      c = u.hc && u.hc.r === u.r ? u.hc : hiveBody(u);
    if (!c.ok || u.under || u.leap || !(u.hp > 0) || u.jamU > now) {
      st[i] = 0;
      continue;
    }
    st[i] = u.alt > 1 ? 2 : c.titan ? 3 : 1;
    X[i] = u.x;
    Z[i] = u.z;
    A[i] = c.x * c.x;
    B[i] = c.z * c.z - A[i];
    M[i] = c.m;
    I[i] = c.fix || u.atk > 0 || u.stunU > now ? 0 : c.inv;
    S[i] = Math.sin(u.yaw);
    C[i] = Math.cos(u.yaw);
  }
  for (let pass = 0; pass < 2; pass++) {
    for (let k = 0; k < HV.nu; k++) head[used[k]] = -1;
    let nu = 0;
    for (let i = 0; i < n; i++) {
      if (!st[i]) continue;
      const k = Math.max(0, Math.min(hm_, (Z[i] / s) | 0)) * w + Math.max(0, Math.min(wm, (X[i] / s) | 0));
      head[k] < 0 && (used[nu++] = k);
      next[i] = head[k];
      head[k] = i;
    }
    HV.nu = nu;
    for (let i = 0; i < n; i++) {
      const si = st[i];
      if (!si) continue;
      const m = M[i],
        R = m * 2 + 0.4,
        u = units[i],
        c0 = Math.max(0, ((X[i] - R) / s) | 0),
        c1 = Math.min(wm, ((X[i] + R) / s) | 0),
        r0 = Math.max(0, ((Z[i] - R) / s) | 0),
        r1 = Math.min(hm_, ((Z[i] + R) / s) | 0),
        iu = I[i];
      for (let r = r0; r <= r1; r++)
        for (let k = r * w + c0, k1 = r * w + c1; k <= k1; k++)
          for (let p = head[k]; p >= 0; p = next[p]) {
            const mv = M[p];
            /* mỗi cặp chỉ xét một lần, do con to hơn (bằng nhau thì con đứng sau trong danh sách) */
            if (mv > m || (mv === m && p >= i) || p === i || !st[p] || (st[p] === 2) !== (si === 2)) continue;
            /* con to hơn cả ổ thì bước qua ổ: lối vừa cỡ nó thường chỉ có một, mà ổ nằm giữa lối thì nó đứng đó mãi */
            if (units[p].den && !u.den) continue;
            /* Sơn Hoàng Thạch (st 3) đi rất chậm: mỗi con hộ vệ đứng trước mặt chỉ đẩy nó lùi một chút, nhưng cả đàn cộng lại
               nhanh hơn bước chân của nó và nó đứng chôn chân. Con nhỏ phải tự dạt ra, nó không lùi */
            const wu = si === 3 && st[p] !== 3 ? 0 : iu,
              wv = st[p] === 3 && si !== 3 ? 0 : I[p],
              sum = wu + wv;
            if (!sum) continue;
            let dx = X[i] - X[p],
              dz = Z[i] - Z[p],
              gap = dx * dx + dz * dz;
            const mm = m + mv;
            if (gap > mm * mm) continue;
            gap = Math.sqrt(gap);
            const v = units[p];
            if (gap > 0.0001) {
              dx /= gap;
              dz /= gap;
            } else {
              const a = (u.id * 17 + v.id * 31) * 2.39996;
              dx = Math.cos(a);
              dz = Math.sin(a);
            }
            const a = dx * S[i] + dz * C[i],
              b = dx * S[p] + dz * C[p],
              reach = Math.sqrt(A[i] + B[i] * a * a) + Math.sqrt(A[p] + B[p] * b * b);
            if (gap >= reach) continue;
            const shift = Math.min((reach - gap) * 0.68, 0.45 + 0.16 * Math.min(u.r, v.r)),
              du = (shift * wu) / sum,
              dv = (-shift * wv) / sum;
            if (si === 2) {
              if (du) {
                u.x = X[i] = Math.max(0, Math.min(W1, X[i] + dx * du));
                u.z = Z[i] = Math.max(0, Math.min(H1, Z[i] + dz * du));
              }
              if (dv) {
                v.x = X[p] = Math.max(0, Math.min(W1, X[p] + dx * dv));
                v.z = Z[p] = Math.max(0, Math.min(H1, Z[p] + dz * dv));
              }
            } else {
              if (du) {
                g.move(u, dx, dz, du);
                X[i] = u.x;
                Z[i] = u.z;
              }
              if (dv) {
                g.move(v, dx, dz, dv);
                X[p] = v.x;
                Z[p] = v.z;
              }
              if (dv && u.den) {
                hiveRound(g, v, u, -dx, -dz, reach + 1, Math.min(0.6, -dv));
                X[p] = v.x;
                Z[p] = v.z;
              }
            }
          }
    }
  }
  hash.build(units);
}

function hiveStep(u, kind, phase, time, groundTime) {
  const meta = HiveConfig[u.type];
  if (!meta) return null;
  let r = hiveMotion.get(u);
  if (!r) {
    r = {
      x: u.x,
      z: u.z,
      angle: u.yaw,
      clock: time,
      kind,
      phase,
      last: kind,
      lastT: phase,
      mix: 1,
      walk: ((u.id || 0) * 0.371) % 1,
    };
    hiveMotion.set(u, r);
  }
  const dt = Math.min(0.12, Math.max(0, time - r.clock)),
    distance = Math.hypot(u.x - r.x, u.z - r.z);
  r.x = u.x;
  r.z = u.z;
  r.clock = time;
  let yaw = u.yaw - r.angle;
  r.angle += Math.atan2(Math.sin(yaw), Math.cos(yaw)) * (1 - Math.exp(-dt * 18));
  if (!Number.isFinite(r.angle)) r.angle = u.yaw || 0;
  if ((meta.legs.length || meta.feet.length) && kind === "walk") {
    const span = meta.legs.length
      ? (meta.legs.length >= 10 ? 0.108 : meta.legs.length >= 8 ? 0.137 : 0.169) / 0.59
      : (u.type === "coc" ? 0.098 : 0.168) / 0.6;
    let advance = Math.min(dt * 4.1, distance / (span * meta.size * meta.scale));
    r.walk = (r.walk + advance) % 1;
    phase = r.walk;
  }
  if (kind === "idle") phase = time * 0.52 + (u.id || 0) * 0.127;
  if (!["wall", "tunnel", "o_quai"].includes(u.type) && kind !== "attack") {
    if (u.lastHit > 0 && groundTime - u.lastHit < 0.09 && groundTime - (r.hurt ?? -1) > 0.75)
      r.hurt = groundTime;
    if (groundTime - (r.hurt ?? -1) < 0.28) {
      kind = "hurt";
      phase = (groundTime - r.hurt) / 0.28;
    }
  }
  if (u.stunU > groundTime) {
    kind = "idle";
    phase = r.kind === "idle" ? r.phase : 0;
  }
  if (kind !== r.kind) {
    r.last = r.kind;
    r.lastT = r.phase;
    r.mix = 0;
  }
  r.mix = Math.min(1, r.mix + dt / (kind === "attack" ? 0.083 : 0.144));
  r.kind = kind;
  r.phase = phase;
  return r;
}

const hMat = new Kt();
const hA = new nt();
const hB = new nt();
const hScale = new nt();
const hScale2 = new nt();
const hQ = new an();
const hQ2 = new an();

function hiveBlend(out, src, off, mix) {
  hMat.fromArray(src, off);
  hMat.decompose(hA, hQ, hScale);
  out.decompose(hB, hQ2, hScale2);
  let a = mix * mix * (3 - 2 * mix);
  out.compose(hA.lerp(hB, a), hQ.slerp(hQ2, a), hScale.lerp(hScale2, a));
}
