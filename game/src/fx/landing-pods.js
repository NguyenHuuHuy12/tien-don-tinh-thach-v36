/**
 * Khoang đổ bộ: rơi, nổ, thả quân, tia sét, vết cháy.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Zt = Math.random;
var Jo = Math.PI * 2;
var ry = {
  s04: [0.55, 0.2, 0.75],
  s05: [0.75, 0.25, 0.8],
  s06: [0.8, 0.3, 0.1],
  s07: [0.6, 0.45, 0.1],
  s08: [0.12, 0.45, 0.85],
  s09: [0.8, 0.55, 0.05],
  s10: [0.3, 0.65, 0.05],
  s11: [0.25, 0.75, 0.2],
};
var Is = class {
  constructor(t, e, n, { order: i = 4, ...r } = {}) {
    let o = new Qe({ transparent: !0, blending: Fn, depthWrite: !1, side: vn, ...r }),
      a = (this.mesh = new $n(e, o, n));
    ((a.frustumCulled = !1),
      a.instanceMatrix.setUsage(Kn),
      a.setColorAt(0, new Lt()),
      (a.count = 0),
      (a.renderOrder = i),
      t.add(a),
      (this.cap = n),
      (this.n = 0));
  }
  push(t, e) {
    this.n >= this.cap ||
      (this.mesh.setMatrixAt(this.n, t), this.mesh.setColorAt(this.n, e), this.n++);
  }
  flush() {
    let t = this.mesh;
    ((t.count = this.n),
      (t.visible = this.n > 0),
      (t.instanceMatrix.needsUpdate = !0),
      (t.instanceColor.needsUpdate = !0),
      (this.n = 0));
  }
};
function cy(s) {
  let t = s.scene,
    e = (r) => (r.rotateX(-Math.PI / 2), r),
    n = (s.legion = { lift: new Map(), drops: [], arcT: 0, rainKind: "" }),
    i = { depthTest: !1, order: 5 };
  ((n.ring = new Is(t, e(new $s(0.9, 1, 56)), 200, i)),
    (n.fill = new Is(t, e(new yr(1, 44)), 120, i)),
    (n.cone = new Is(t, e(new yr(1, 20, Math.PI * 1.5 - Math.PI / 6, Math.PI / 3)), 24, i)),
    (n.bar = new Is(t, new Wn(1, 0.12, 1), 60, i)),
    (n.thin = new Is(t, e(new $s(0.975, 1, 72)), 180)),
    (n.dot = new Is(t, e(new $s(0.72, 1, 16)), 420)),
    (n.dome = new Is(t, new Ys(1, 20, 9, 0, Jo, 0, Math.PI / 2), 120, { opacity: 0.5, side: Es })),
    (n.rain = new Is(t, new Wn(1, 1, 1), 900, { order: 6 })),
    (n.zig = new Is(t, new Wn(1, 1, 1), 900, { order: 6 })),
    (n.all = [n.ring, n.fill, n.cone, n.bar, n.thin, n.dot, n.dome, n.rain, n.zig]),
    ey(s));
}
function hy(s) {
  let t = s.legion;
  (t.lift.clear(), (t.drops.length = 0), (t.bolts = []), ny(s));
}
var ly = new Kt();
var uy = new an();
var fy = new nt();
var dy = new nt();
var kS = new nt(0, 1, 0);
var zS = new nt(0, 0, 1);
var Cm = new nt();
var oy = new Lt();
var un = (s, t, e, n, i = 1, r = n, o = 0) =>
  ly.compose(fy.set(s, t, e), uy.setFromAxisAngle(kS, o), dy.set(n, i, r));
var $h = (s, t, e, n, i, r, o) => {
  Cm.set(n - s, i - t, r - e);
  let a = Cm.length() || 0.001;
  return ly.compose(
    fy.set((s + n) / 2, (t + i) / 2, (e + r) / 2),
    uy.setFromUnitVectors(zS, Cm.divideScalar(a)),
    dy.set(o, o, a)
  );
};
var je = (s, t = 1) =>
  Array.isArray(s) ? oy.setRGB(s[0] * t, s[1] * t, s[2] * t) : oy.set(s).multiplyScalar(t);
function ay(s, t, e, n, i, r, o, a = 7) {
  let c = t[0],
    l = t[1],
    u = t[2];
  for (let h = 1; h <= a; h++) {
    let p = h / a,
      d = h === a ? 0 : n,
      f = t[0] + (e[0] - t[0]) * p + (Zt() - 0.5) * d,
      x = t[1] + (e[1] - t[1]) * p + (Zt() - 0.5) * d * 0.5,
      g = t[2] + (e[2] - t[2]) * p + (Zt() - 0.5) * d;
    (s.zig.push($h(c, l, u, f, x, g, i), je(r, o)), (c = f), (l = x), (u = g));
  }
}
function py(s, t, e) {
  let n = s.legion,
    i = t.lift > 0 ? Math.min(11, t.lift * 14) : 0,
    r = n.lift.get(t.id) || 0;
  /* đang đứng trên sàn nhà (units/door.js): cao hơn mặt đất một chút */
  let q = t.floor || 0;
  return !i && !r
    ? q
    : q + ((r += (i - r) * Math.min(1, e * 7)),
      r < 0.05 && !i ? (n.lift.delete(t.id), 0) : (n.lift.set(t.id, r), r));
}
function my(s, t, e, n) {
  let i = s.legion,
    r = t.terrain,
    o = s.time,
    a = s.calm,
    c = (d, f) => r.at(d, f);
  for (let d of t.tele) {
    if (!n(d.x, d.z, d.r + 6)) continue;
    let f = Math.min(1, d.t / d.dur),
      x = c(d.x, d.z) + 0.7,
      g = 0.75 + 0.25 * Math.sin(o * 14);
    if (d.shape === "circle" || d.shape === "ring")
      (i.ring.push(un(d.x, x, d.z, d.r), je(d.color, 0.85 * g)),
        d.shape === "circle"
          ? i.fill.push(un(d.x, x - 0.1, d.z, d.r * Math.max(0.05, f)), je(d.color, 0.22))
          : i.ring.push(un(d.x, x, d.z, d.r * (1.6 - 0.6 * f)), je(d.color, 0.5)));
    else if (d.shape === "cone")
      (i.cone.push(un(d.x, x, d.z, d.r, 1, d.r, d.aim), je(d.color, 0.16)),
        i.cone.push(
          un(d.x, x + 0.05, d.z, d.r * Math.max(0.05, f), 1, d.r * Math.max(0.05, f), d.aim),
          je(d.color, 0.3 * g)
        ));
    else if (d.shape === "line")
      (i.bar.push(un(d.x, x, d.z, 5, 1, d.r * 2, d.aim), je(d.color, 0.2 * g)),
        i.bar.push(un(d.x, x + 0.05, d.z, 0.7, 1, d.r * 2 * f, d.aim), je(d.color, 0.9)));
    else if (d.shape === "beam") {
      let m = c(d.tx, d.tz) + 3;
      (i.zig.push($h(d.x, x + 4, d.z, d.tx, m, d.tz, 0.7 + f), je(d.color, 0.5 * g)),
        i.ring.push(un(d.tx, m - 2.5, d.tz, 5 - 2 * f), je(d.color, g)));
    }
  }
  for (let d of t.hazards) {
    if (!n(d.x, d.z, d.r + 4)) continue;
    let f = Math.min(1, (d.dur - d.t) / 1.5, d.t * 3),
      x = c(d.x, d.z) + 0.5,
      g = d.rain ? [0.32, 0.5, 0.03] : d.kind === "acid" ? [0.16, 0.55, 0.04] : [0.75, 0.28, 0.02];
    (s.halos.push(un(d.x, x, d.z, d.r * 1.3), je(g, 0.45 * f)),
      i.thin.push(un(d.x, x + 0.15, d.z, d.r), je(g, 0.7 * f)));
    let m = e * d.r * 0.8 * f;
    for (let y = 0; y < m || Zt() < m - y; y++) {
      let b = Zt() * Jo,
        w = Math.sqrt(Zt()) * d.r * 0.9,
        k = d.x + Math.cos(b) * w,
        _ = d.z + Math.sin(b) * w;
      if (
        (d.kind === "fire"
          ? s.flame(k, c(k, _) + 1, _, 1.6, 3 + Zt() * 2, 0.45, [2.8, 1, 0.14], 0, 6, 0)
          : s.light.emit({
              x: k,
              y: c(k, _) + 0.5,
              z: _,
              s0: 0.7 + Zt(),
              s1: 2 + Zt(),
              life: 0.6 + Zt() * 0.5,
              r: g[0] * 3,
              gc: g[1] * 3.4,
              b: g[2] * 3,
              vy: 1.6,
            }),
        y > m)
      )
        break;
    }
  }
  for (let d of t.gravity) {
    if (!n(d.x, d.z, d.r + 4)) continue;
    let f = c(d.x, d.z) + 0.8,
      x = Math.min(1, d.t * 2, d.dur - d.t);
    for (let g = 0; g < 3; g++) {
      let m = (o * 0.55 + g / 3) % 1;
      i.ring.push(
        un(d.x, f + m * 3, d.z, d.r * (1 - m * 0.85)),
        je([0.45, 0.18, 0.9], x * (0.35 + 0.5 * m))
      );
    }
    if (Zt() < e * 22) {
      let g = Zt() * Jo,
        m = d.r * (0.4 + Zt() * 0.6);
      s.light.emit({
        x: d.x + Math.cos(g) * m,
        y: f + Zt() * 2,
        z: d.z + Math.sin(g) * m,
        s0: 1 + Zt(),
        s1: 0.2,
        life: 1,
        r: 2,
        gc: 0.8,
        b: 4,
        vx: -Math.sin(g) * m * 0.9 - Math.cos(g) * m * 0.6,
        vy: 7,
        vz: Math.cos(g) * m * 0.9 - Math.sin(g) * m * 0.6,
      });
    }
  }
  for (let d of t.domes) {
    let f = c(d.x, d.z),
      x = Math.min(1, d.t * 5) * Math.min(1, (d.dur - d.t) * 2);
    (i.dome.push(un(d.x, f, d.z, d.r, d.r * 0.72, d.r), je([0.08, 0.32, 0.6], 0.45 * x)),
      i.thin.push(un(d.x, f + 0.5, d.z, d.r), je([0.3, 0.8, 1.3], x)));
  }
  let l = t.heads;
  for (let d of l.values()) {
    if (!n(d.x, d.z, d.radius)) continue;
    let f = ry[d.type] || [0.6, 0.3, 0.8],
      x = c(d.x, d.z) + 0.6,
      g = c(d.x, d.z) + (d.alt || 0) + Nt[d.type].h + 8;
    (i.thin.push(un(d.x, x, d.z, d.radius), je(f, 0.34 + 0.08 * Math.sin(o * 2 + d.id))),
      s.flare.push(d.x, g, d.z, 8, f[0] * 6, f[1] * 6, f[2] * 6, 1, o * 1.5),
      s.light.push(d.x, g, d.z, 4, f[0] * 5, f[1] * 5, f[2] * 5));
  }
  let u = 0,
    h = 0,
    gh = 0;
  for (let d of t.mons) {
    let f = Nt[d.type];
    if (d.under || (t.needSight && !d.seen) || !n(d.x, d.z, 30)) continue;
    let x = c(d.x, d.z) + (d.alt || 0);
    if (d.cmd && h < 320) {
      let g = l.get(d.cmd);
      if (g) {
        let m = ry[g.type] || [0.6, 0.3, 0.8];
        (h++,
          i.dot.push(un(d.x, c(d.x, d.z) + 0.55, d.z, d.r * 0.75), je(m, 0.55)),
          d.id % 6 === 0 &&
            u < 40 &&
            (u++, i.zig.push($h(g.x, c(g.x, g.z) + 9, g.z, d.x, x + 2.5, d.z, 0.16), je(m, 0.3))));
      }
    }
    /* choáng ngắn vì đòn áp sát (units/giao-tranh-sim.js, tối đa 0,7 giây) thì người giật là đủ, không cần đèn báo */
    if (d.stunU > t.time + 0.71)
      for (let g = 0; g < 3; g++) {
        let m = o * 7 + (g * Jo) / 3;
        s.light.push(
          d.x + Math.cos(m) * d.r,
          x + d.r * 2 + 3,
          d.z + Math.sin(m) * d.r,
          2.2,
          4,
          3.4,
          0.5
        );
      }
    /* đang bị ghìm chân (đạn Pháo Binh, chiêu của Titan): quầng cam sát đất và bụi quẩn quanh chân */
    if (d.ttSlowU > t.time && !(d.ttSlowU > 1e11) && gh++ < 140) {
      i.dot.push(un(d.x, c(d.x, d.z) + 0.5, d.z, d.r * 1.45), je([1.2, 0.5, 0.1], 0.75 * Math.min(1, (d.ttSlowU - t.time) * 2)));
      Zt() < e * 2.2 && s.puff(d.x + (Zt() - 0.5) * d.r * 2, c(d.x, d.z) + 0.4, d.z + (Zt() - 0.5) * d.r * 2, 1.2, 4, 0.7, 0.42, 0.3, 0, 1.6, 0);
    }
    if (d.shield > 0 && (f.special || d.shieldT === void 0 || d.shieldT > t.time)) {
      let g = 0.25 + 0.5 * Math.min(1, d.shield / (d.shieldMax || 2e3));
      i.dome.push(
        un(d.x, x - 0.5, d.z, d.r * 1.45, Math.max(f.h, d.r) * 0.95, d.r * 1.45),
        je(f.special ? [0.5, 0.18, 0.7] : [0.45, 0.32, 0.08], g * 0.45)
      );
    }
    (d.reflect > 0 &&
      (i.dome.push(
        un(d.x, x - 0.5, d.z, d.r * 1.8, f.h * 1.05, d.r * 1.8),
        je([0.55, 0.75, 1], 0.2 + 0.08 * Math.sin(o * 16))
      ),
      i.ring.push(un(d.x, x + 0.8, d.z, d.r * 1.9), je([0.8, 0.9, 1.2], 0.4))),
      d.type === "s05" &&
        d.cast &&
        i.ring.push(un(d.x, x + 8, d.z, 6 + ((o * 9) % 6)), je([0.8, 0.3, 1], 0.6)));
  }
  for (let d of t.mons)
    d.under &&
      n(d.x, d.z, 8) &&
      (i.ring.push(
        un(d.x, c(d.x, d.z) + 0.6, d.z, 5 + Math.sin(o * 9)),
        je([0.6, 0.34, 0.08], 0.7)
      ),
      Zt() < e * 9 &&
        s.puff(
          d.x + (Zt() - 0.5) * 4,
          c(d.x, d.z) + 0.5,
          d.z + (Zt() - 0.5) * 4,
          2,
          6,
          0.9,
          0.3,
          0.6,
          0,
          3,
          0
        ));
  let p = 0;
  for (let d of t.defs) {
    if (p > 150) break;
    if (
      !(
        d.stun > 0 ||
        d.jamT > 0 ||
        d.slowT > 0 ||
        d.atkT > 0 ||
        d.disarm > 0 ||
        d.shredT > 0 ||
        d.corr + d.rust > 0.04
      ) ||
      !n(d.x, d.z, 4)
    )
      continue;
    p++;
    let f = c(d.x, d.z),
      x = f + d.h + 3;
    if (d.stun > 0)
      for (let g = 0; g < 3; g++) {
        let m = o * 8 + (g * Jo) / 3;
        s.light.push(d.x + Math.cos(m) * 2.4, x, d.z + Math.sin(m) * 2.4, 2, 3, 0.9, 4);
      }
    (d.jamT > 0 &&
      Zt() < 0.6 &&
      s.light.push(
        d.x + (Zt() - 0.5) * d.r * 2,
        f + Zt() * d.h + 1,
        d.z + (Zt() - 0.5) * d.r * 2,
        2.6,
        0.8,
        4,
        5
      ),
      d.disarm > 0 && s.flare.push(d.x, x, d.z, 3.4, 5, 1.2, 0.8, 1, o * 4),
      (d.slowT > 0 || d.atkT > 0) &&
        i.dot.push(
          un(d.x, f + 0.7, d.z, d.r * 1.35),
          je(d.atkT > 0 ? [0.75, 0.25, 0.9] : [0.25, 0.5, 1], 0.8)
        ),
      (d.shredT > 0 || d.corr + d.rust > 0.04) &&
        Zt() < e * 4 &&
        s.light.emit({
          x: d.x + (Zt() - 0.5) * d.r,
          y: f + d.h,
          z: d.z + (Zt() - 0.5) * d.r,
          s0: 1.3,
          s1: 0.2,
          life: 0.8,
          r: d.shredT > 0 ? 3 : 1.2,
          gc: 3,
          b: 0.3,
          vy: -4,
        }));
  }
  (RS(s, t, e, n), sy(s, t, e, n), (i.bolts = (i.bolts || []).filter((d) => (d.t += e) < d.life)));
  for (let d of i.bolts) {
    let f = 1 - d.t / d.life;
    (ay(i, d.a, d.b, d.jitter, d.w * (0.4 + f), d.color, f * d.k),
      d.core && ay(i, d.a, d.b, d.jitter * 0.5, d.w * 0.35, [1, 1, 1], f * 2));
  }
  for (let d of i.all) d.flush();
}
function RS(s, t, e, n) {
  let i = s.legion,
    r = t.terrain,
    o = t.weather,
    a = o?.now;
  for (let x of o?.strikes || []) {
    if (!n(x.x, x.z, x.r + 6)) continue;
    let g = r.at(x.x, x.z) + 0.8,
      m = 1 - x.t / x.dur,
      y = 0.7 + 0.3 * Math.sin(s.time * 20);
    (i.ring.push(un(x.x, g, x.z, x.r), je([1, 0.92, 0.45], y)),
      i.fill.push(un(x.x, g - 0.1, x.z, x.r * Math.max(0.08, m)), je([0.8, 0.65, 0.2], 0.3)),
      Zt() < e * 10 &&
        s.light.emit({
          x: x.x + (Zt() - 0.5) * x.r,
          y: g,
          z: x.z + (Zt() - 0.5) * x.r,
          s0: 1.2,
          s1: 0.2,
          life: 0.4,
          r: 3,
          gc: 3,
          b: 5,
          vy: 14,
        }));
  }
  let c = a && a.phase === "active" ? a.id : null,
    l = s.bounds(),
    u = l[1] - l[0],
    h = l[3] - l[2],
    p = () => [l[0] + Zt() * u, l[2] + Zt() * h],
    d = c === "W03" ? 520 : c === "W02" ? 360 : c === "W04" ? 300 : 0,
    f = s.calm ? Math.round(d * 0.4) : d;
  if ((i.rainKind !== (c || "") && ((i.rainKind = c || ""), (i.drops.length = 0)), f)) {
    let x = c === "W04",
      g = a.wind[0],
      m = a.wind[1];
    for (; i.drops.length < f;) {
      let [b, w] = p();
      i.drops.push({ x: b, z: w, y: x ? 2 + Zt() * 26 : Zt() * 55, v: 0.7 + Zt() * 0.6 });
    }
    i.drops.length = f;
    let y = x ? [0.34, 0.2, 0.1] : c === "W02" ? [0.22, 0.55, 0.08] : [0.2, 0.34, 0.6];
    for (let b of i.drops) {
      x
        ? ((b.x += g * 62 * b.v * e),
          (b.z += m * 62 * b.v * e),
          (b.y += Math.sin(s.time * 3 + b.v * 20) * e * 4))
        : ((b.y -= 92 * b.v * e), (b.x += g * 12 * e), (b.z += m * 12 * e));
      let w = r.at(b.x, b.z);
      if (b.x < l[0] - 8 || b.x > l[1] + 8 || b.z < l[2] - 8 || b.z > l[3] + 8 || b.y < 0) {
        (!x &&
          b.y < 0 &&
          Zt() < 0.05 &&
          s.ring(b.x, b.z, 0.3, 2.4, 0.3, c === "W02" ? 6344752 : 4882640, 0.7),
          ([b.x, b.z] = p()),
          (b.y = x ? 2 + Zt() * 26 : 36 + Zt() * 24));
        continue;
      }
      x
        ? i.rain.push(
            $h(b.x, w + b.y, b.z, b.x - g * 3.4, w + b.y, b.z - m * 3.4, 0.34),
            je(y, 0.8)
          )
        : i.rain.push(
            $h(b.x, w + b.y, b.z, b.x - g * 0.8, w + b.y + 5, b.z - m * 0.8, 0.2),
            je(y, 0.85)
          );
    }
  }
  if (c === "W01" && Zt() < e * (s.calm ? 4 : 9)) {
    let [x, g] = p();
    s.smoke.emit({
      x,
      y: r.at(x, g) + 3,
      z: g,
      s0: 14,
      s1: 30 + Zt() * 12,
      life: 4.5,
      r: 0.3,
      gc: 0.27,
      b: 0.46,
      a: 0.2,
      vx: a.wind[0] * 4,
      vz: a.wind[1] * 4,
      fadeIn: 0.4,
    });
  }
  if (c === "W07" && Zt() < e * 26) {
    let [x, g] = p();
    s.light.emit({
      x,
      y: r.at(x, g) + 0.5,
      z: g,
      s0: 1.1,
      s1: 0.2,
      life: 1.4 + Zt(),
      r: 3.4,
      gc: 1.2,
      b: 0.2,
      vy: 6 + Zt() * 6,
    });
  }
  if (c === "W05") {
    if (((i.arcT -= e), i.arcT <= 0)) {
      i.arcT = s.calm ? 1.2 : 0.22 + Zt() * 0.3;
      let [x, g] = p(),
        m = r.at(x, g) + 10 + Zt() * 18;
      (i.bolts ||= []).push({
        a: [x, m, g],
        b: [x + (Zt() - 0.5) * 26, m - 6 + Zt() * 10, g + (Zt() - 0.5) * 26],
        jitter: 5,
        w: 0.3,
        color: [0.3, 0.85, 1],
        k: s.calm ? 0.5 : 1,
        t: 0,
        life: 0.18,
      });
    }
    if (a.emp > 0)
      for (let x of t.works)
        (x.type === "tru" || x.type === "sieu_phao") &&
          n(x.x, x.z, 8) &&
          Zt() < 0.4 &&
          s.light.push(
            x.x + (Zt() - 0.5) * 7,
            r.at(x.x, x.z) + Zt() * 12,
            x.z + (Zt() - 0.5) * 7,
            3.4,
            0.6,
            4,
            5
          );
  }
  if (c === "W08")
    for (let x of o.clouds) {
      if (!n(x.x, x.z, x.r)) continue;
      let g = r.at(x.x, x.z);
      if (
        (s.halos.push(un(x.x, g + 1, x.z, x.r * 1.25), je([0.16, 0.26, 0.02], 0.9)),
        i.thin.push(un(x.x, g + 1.2, x.z, x.r), je([0.45, 0.65, 0.06], 0.5)),
        Zt() < e * x.r * 0.12)
      ) {
        let m = Zt() * Jo,
          y = Math.sqrt(Zt()) * x.r * 0.85;
        s.smoke.emit({
          x: x.x + Math.cos(m) * y,
          y: g + 3,
          z: x.z + Math.sin(m) * y,
          s0: 5,
          s1: 12,
          life: 3,
          r: 0.3,
          gc: 0.42,
          b: 0.07,
          a: 0.34,
          vx: a.wind[0] * 2,
          vz: a.wind[1] * 2,
          fadeIn: 0.35,
        });
      }
    }
}
function gy(s, t) {
  let e = (r, o) => s.heightAt(r, o),
    n = s.legion,
    i = s.calm;
  switch ((iy(s, t), t.k)) {
    case "ct_charge":
    case "ct_beam":
      return ctEvent(s, t);
    case "pr_cast":
    case "pr_bash":
    case "pr_slash":
    case "pr_hit":
    case "pr_thrust":
    case "pr_break":
    case "pr_block":
    case "pr_shield_end":
      return prEvent(s, t);
    case "at_shot":
    case "at_wave":
    case "at_gren":
    case "at_boom":
    case "at_charge":
    case "at_beam":
    case "at_cast":
      return atEvent(s, t);
    case "tt_gat":
    case "tt_qend":
    case "tt_aa":
    case "tt_charge":
    case "tt_pl":
    case "tt_plboom":
    case "tt_mboom":
    case "tt_sam":
    case "tt_step":
    case "tt_stomp":
    case "tt_wstomp":
    case "tt_wfire":
    case "tt_wcrack":
    case "tt_fimp":
    case "tt_fbeam":
    case "tt_fboom":
    case "tt_quake":
    case "tt_rcharge":
    case "tt_heat":
    case "tt_cast":
      return ttEvent(s, t);
    case "t6_fire":
    case "t6_boom":
    case "t6_flak":
    case "t6_hunt":
    case "t6_hhit":
    case "t6_launch":
    case "t6_mboom":
    case "t6_pulse":
    case "t6_takeoff":
    case "t6_land":
    case "t6_markdead":
    case "t6_leg":
    case "t6_mark":
    case "t6_cast":
    case "t6_dodge":
    case "t6_high":
      return t6Event(s, t);
    case "inf_cast":
      return infEvent(s, t);
    case "inf_fire":
      return !0;
    case "down":
      return !1;
    case "unleash":
      return !0;
    case "chain":
      for (let [r, o] of t.pts.slice(1))
        (s.flash1(r, e(r, o) + 3, o, 12, [2, 4, 5], 0.16),
          s.sparks(r, e(r, o) + 3, o, 10, 18, [1.4, 3.4, 5], 1, 0.4));
      return !0;
    case "skill": {
      let r = Nt[t.type]?.h || 12;
      return (
        s.ring(t.x, t.z, Nt[t.type]?.r || 5, (Nt[t.type]?.r || 5) * 2.6, 0.6, 12607743, 1.3),
        s.sparks(t.x, e(t.x, t.z) + r, t.z, 14, 12, [3, 1, 4.5], 1.1, 0.8),
        !0
      );
    }
    case "boss": {
      for (let r = 0; r < 5; r++) s.ring(t.x, t.z, 6, 40 + r * 18, 0.9 + r * 0.25, 11555071, 1.5);
      return (
        s.blasts.boom(t.x, t.z, 14, { power: 1.4, tint: [1.2, 0.3, 2.6], burn: !1 }),
        s.flash1(t.x, e(t.x, t.z) + 16, t.z, 46, [3.6, 1.2, 5], 0.5),
        s.dustRing(t.x, t.z, 14, 24),
        s.jolt(t.x, t.z, 1.4),
        !0
      );
    }
    case "bossdown":
      return !0;
    case "bigslam":
      return (
        s.blasts.boom(t.x, t.z, t.r * 0.72, { power: 1.1, meteors: !1 }),
        s.ring(t.x, t.z, 1, t.r * 1.2, 0.5, 16752704, 1.6),
        s.dustRing(t.x, t.z, t.r * 0.7, 18),
        s.chunks_(t.x, t.z, Math.round(8 + t.r), 16 + t.r * 0.5, 0.7, [4867688, 2894404, 6957672]),
        s.scorch.add(s.game.terrain, t.x, t.z, t.r * 0.7),
        s.leaveRubble(t.x, t.z, t.r * 0.7, 14, 0.8),
        s.jolt(t.x, t.z, 1.2),
        !0
      );
    case "reshape":
      return (s.deformed(t.x, t.z, t.r + 4), !0);
    case "mirror":
      return (
        s.ring(t.x, t.z, 2, t.r * 1.5, 0.5, 13691135, 1.6),
        s.flash1(t.x, e(t.x, t.z) + 8, t.z, t.r * 1.6, [2.6, 3.4, 5], 0.2),
        s.sparks(t.x, e(t.x, t.z) + 6, t.z, 18, 18, [3, 4, 5], 0.9, 0.6),
        !0
      );
    case "psy":
      for (let r = 0; r < 4; r++)
        s.ring(t.x, t.z, 1 + r * 2, t.r * (0.55 + r * 0.18), 0.45 + r * 0.14, 13652223, 1.4);
      return (s.sparks(t.x, e(t.x, t.z) + 5, t.z, 16, 10, [3.4, 0.8, 5], 1, 0.7), !0);
    case "hook": {
      let r = [t.x, e(t.x, t.z) + 9, t.z],
        o = [t.tx, e(t.tx, t.tz) + 3, t.tz];
      return (
        s.beam(r, o, 0.9, 0.35, 16747056, 2.2),
        s.beam(r, o, 0.3, 0.45, 16769184, 2),
        s.sparks(...o, 14, 16, [5, 2.4, 0.5], 0.9),
        s.ring(t.tx, t.tz, 6, 1, 0.35, 16751168, 1.5),
        !0
      );
    }
    case "venom": {
      let r = e(t.x, t.z) + 8,
        o = Math.sin(t.aim),
        a = Math.cos(t.aim),
        c = t.x + o * 8,
        l = t.z + a * 8;
      for (let u = 0; u < 4; u++) {
        let h = t.aim + (Zt() - 0.5) * 1,
          p = 46 + Zt() * 40;
        s.flame(
          c,
          r,
          l,
          1.8,
          5 + Zt() * 3,
          0.4 + Zt() * 0.25,
          Zt() < 0.5 ? [0.8, 3, 0.2] : [3.2, 1.4, 0.1],
          Math.sin(h) * p,
          -4 - Zt() * 6,
          Math.cos(h) * p
        );
      }
      return !0;
    }
    case "dirt":
      return (
        s.dustRing(t.x, t.z, 3.5, 5),
        s.chunks_(t.x, t.z, 3, 10, 0.6, [3813448, 2366512]),
        !0
      );
    case "weak":
      return (
        s.flash1(t.x, e(t.x, t.z) + 14, t.z, 30, [3, 5, 2], 0.35),
        s.sparks(t.x, e(t.x, t.z) + 14, t.z, 40, 26, [2.4, 4.6, 0.8], 1.4, 1),
        s.blasts.boom(t.x, t.z, 9, { power: 1, tint: [1, 2.4, 0.4] }),
        !0
      );
    case "invert":
      return (
        s.ring(t.x, t.z, t.r * 1.3, 1, 0.7, 16736480, 1.6),
        s.ring(t.x, t.z, 1, t.r * 1.2, 0.7, 8429823, 1.4),
        s.sparks(t.x, e(t.x, t.z) + 4, t.z, 20, 14, [4, 1, 4.6], 1, 0.7),
        !0
      );
    case "singularity": {
      for (let r = 0; r < 6; r++)
        s.ring(t.x, t.z, t.r * (1 + r * 0.12), 0.5, 0.6 + r * 0.42, 10113279, 1.6);
      for (let r = 0; r < 60; r++) {
        let o = Zt() * Jo,
          a = t.r * (0.3 + Zt() * 0.7);
        s.light.emit({
          x: t.x + Math.cos(o) * a,
          y: e(t.x, t.z) + 2 + Zt() * 5,
          z: t.z + Math.sin(o) * a,
          s0: 1.4,
          s1: 0.2,
          life: 1 + Zt() * t.dur * 0.6,
          r: 2.4,
          gc: 0.8,
          b: 4.6,
          vx: -Math.cos(o) * a * 0.7,
          vy: 2,
          vz: -Math.sin(o) * a * 0.7,
          drag: 0.2,
        });
      }
      return !0;
    }
    case "gravity":
      return (
        s.ring(t.x, t.z, t.r * 1.3, t.r, 0.6, 10510591, 1.6),
        s.flash1(t.x, e(t.x, t.z) + 6, t.z, 24, [2, 1, 5], 0.25),
        !0
      );
    case "slam":
      return (
        s.ring(t.x, t.z, 1, t.r * 1.6, 0.35, 11563263, 1.3),
        s.dustRing(t.x, t.z, t.r, 8),
        s.jolt(t.x, t.z, 0.4),
        !0
      );
    case "wallup":
      return (
        s.dustRing(t.x, t.z, 3, 7),
        s.chunks_(t.x, t.z, 6, 15, 0.7, [4867688, 10114559]),
        s.flash1(t.x, e(t.x, t.z) + 4, t.z, 9, [3, 1.2, 5], 0.2),
        !0
      );
    case "walldown":
      return (
        s.chunks_(t.x, t.z, 10, 14, 0.8, [10114559, 4867688]),
        s.sparks(t.x, e(t.x, t.z) + 4, t.z, 10, 12, [3, 1, 4.6], 0.9),
        !0
      );
    case "cmdlost":
      return (
        s.ring(t.x, t.z, 2, t.r, 0.8, 16764992, 1.6),
        s.ring(t.x, t.z, 1, t.r * 0.7, 0.6, 16777215, 0.8),
        !0
      );
    case "dome":
      return (
        s.ring(t.x, t.z, 1, t.r * 1.2, 0.4, 5294335, 1.6),
        s.flash1(t.x, e(t.x, t.z) + 6, t.z, 16, [1.4, 3.4, 5], 0.2),
        !0
      );
    case "lightning": {
      let r = e(t.x, t.z),
        o = [t.x + (Zt() - 0.5) * 20, r + 95, t.z - 8],
        a = i ? 0.4 : 1;
      return (
        (n.bolts ||= []).push({
          a: o,
          b: [t.x, r + (t.rod ? 24 : 0.5), t.z],
          jitter: 9,
          w: 1.2,
          color: t.rod ? [0.3, 0.9, 1] : [0.62, 0.5, 1],
          k: 2.6 * a,
          t: 0,
          life: i ? 0.2 : 0.34,
          core: !i,
        }),
        s.flash1(t.x, r + 3, t.z, t.rod ? 12 : 30, [3.6, 3.4, 5], 0.2),
        s.sparks(t.x, r + 1, t.z, i ? 8 : 24, 24, [3, 3, 5], 0.9),
        t.rod ||
          (s.ring(t.x, t.z, 1, t.r * 1.3, 0.4, 13152511, 1.6),
          s.scorch.add(s.game.terrain, t.x, t.z, t.r * 0.7),
          s.dustRing(t.x, t.z, t.r * 0.5, 8),
          s.jolt(t.x, t.z, 0.7)),
        !0
      );
    }
    case "emp":
      for (let r of s.game.bases) s.ring(r.x, r.z, 8, 90, 0.9, 5302527, 0.8);
      return !0;
    case "researched": {
      let r = s.game.works.find((o) => o.type === "vien_cong_nghe");
      return (
        r &&
          (s.ring(r.x, r.z, r.r * 0.5, r.r * 3, 0.8, 6356928, 1.6),
          s.flash1(r.x, e(r.x, r.z) + 14, r.z, 14, [1.4, 5, 3], 0.3)),
        !0
      );
    }
    case "weather":
    case "order":
      return !0;
    default:
      return !1;
  }
}
