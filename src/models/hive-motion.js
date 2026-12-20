/**
 * Chuyển động bầy quái: phân tán, bước đi, pha trộn khung xương.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const hiveMotion = new WeakMap();

function hiveDisperse(g) {
  const hash = g.mhash,
    units = g.mons;
  for (let u of units) {
    let d = HiveConfig[u.type],
      f = Nt[u.type];
    if (!d || !f) continue;
    let size = d.size * d.scale,
      air = u.alt > 1;
    u.hx = Math.max(u.r, size * d.width);
    u.hz = Math.max(u.r, size * d.depth);
    u.hMax = Math.max(u.hx, u.hz);
    u.hAir = air;
    u.hFixed = !!(u.den || f.static || u.atk > 0 || u.stunU > g.time);
    u.hInv = u.hFixed ? 0 : 1 / (u.r * u.r * (f.boss ? 3 : 1));
    u.hSin = Math.sin(u.yaw);
    u.hCos = Math.cos(u.yaw);
  }
  for (let pass = 0; pass < 2; pass++) {
    hash.build(units);
    for (let u of units) {
      if (u.under || u.leap || !u.hMax || u.hp <= 0) continue;
      hash.each(u.x, u.z, u.hMax * 2 + 0.4, (v) => {
        if (
          u === v ||
          v.under ||
          v.leap ||
          v.hp <= 0 ||
          v.hAir !== u.hAir ||
          v.hMax > u.hMax ||
          (v.hMax === u.hMax && v.id > u.id) ||
          !(u.hInv + v.hInv)
        )
          return;
        let dx = u.x - v.x,
          dz = u.z - v.z,
          gap = dx * dx + dz * dz;
        if (gap > (u.hMax + v.hMax) ** 2) return;
        gap = Math.sqrt(gap);
        if (gap > 0.0001) {
          dx /= gap;
          dz /= gap;
        } else {
          let rnd = (u.id * 17 + v.id * 31) * 2.39996;
          dx = Math.cos(rnd);
          dz = Math.sin(rnd);
        }
        let a = dx * u.hSin + dz * u.hCos,
          b = dx * v.hSin + dz * v.hCos,
          reach =
            Math.sqrt(u.hx * u.hx + (u.hz * u.hz - u.hx * u.hx) * a * a) +
            Math.sqrt(v.hx * v.hx + (v.hz * v.hz - v.hx * v.hx) * b * b);
        if (gap >= reach) return;
        let shift = Math.min((reach - gap) * 0.68, 0.45 + 0.16 * Math.min(u.r, v.r)),
          sum = u.hInv + v.hInv;
        function push(e, r) {
          if (!r) return;
          if (e.hAir) {
            e.x = Math.max(0, Math.min(g.data.w - 0.01, e.x + dx * r));
            e.z = Math.max(0, Math.min(g.data.h - 0.01, e.z + dz * r));
          } else g.move(e, dx, dz, r);
        }
        push(u, (shift * u.hInv) / sum);
        push(v, (-shift * v.hInv) / sum);
      });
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
