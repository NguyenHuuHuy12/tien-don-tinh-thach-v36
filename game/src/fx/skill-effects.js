/**
 * Hệ thống kỹ năng: hào quang, vòng tròn, trình diễn chiêu của quân và quái.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var he = Math.random;
var zi = Math.PI * 2;
var Rm = Math.hypot;
var Ls = {
  b01: [1, 0.36, 0.07],
  b02: [0.3, 0.55, 0.95],
  b02c: [0.3, 0.55, 0.95],
  b03: [0.62, 0.26, 1],
  b04: [1, 0.58, 0.12],
  s04: [1, 0.72, 0.18],
  s05: [0.82, 0.28, 1],
  s06: [1, 0.42, 0.08],
  s07: [1, 0.52, 0.1],
  s08: [0.25, 0.66, 1],
  s09: [1, 0.8, 0.12],
  s10: [0.48, 1, 0.12],
  s11: [0.5, 1, 0.18],
};
function yS() {
  let s = [],
    t = (o, a, c) => s.push(o[0], 0, o[1], a[0], 0, a[1], c[0], 0, c[1]),
    e = (o, a) => [Math.cos(a) * o, Math.sin(a) * o],
    n = (o, a, c = 72) => {
      for (let l = 0; l < c; l++) {
        let u = (l / c) * zi,
          h = ((l + 1) / c) * zi;
        (t(e(o, u), e(a, u), e(a, h)), t(e(o, u), e(a, h), e(o, h)));
      }
    },
    i = (o, a, c) => {
      let l = a[0] - o[0],
        u = a[1] - o[1],
        h = Rm(l, u),
        p = (-u / h) * c,
        d = (l / h) * c;
      (t([o[0] + p, o[1] + d], [o[0] - p, o[1] - d], [a[0] - p, a[1] - d]),
        t([o[0] + p, o[1] + d], [a[0] - p, a[1] - d], [a[0] + p, a[1] + d]));
    };
  (n(0.965, 1), n(0.83, 0.85), n(0.5, 0.525));
  for (let o = 0; o < 8; o++) {
    let a = (o / 8) * zi;
    i(e(0.53, a), e(0.82, a), 0.008);
  }
  for (let o = 0; o < 24; o++) {
    let a = (o / 24) * zi;
    t(e(0.86, a - 0.05), e(0.95, a), e(0.86, a + 0.05));
  }
  for (let o = 0; o < 2; o++)
    for (let a = 0; a < 4; a++)
      i(e(0.5, (a * zi) / 4 + (o * zi) / 8), e(0.5, ((a + 1) * zi) / 4 + (o * zi) / 8), 0.012);
  let r = new se();
  return (r.setAttribute("position", new Ft(s, 3)), r);
}
function ty(s, t) {
  let e = s.attributes.position,
    n = new Float32Array(e.count * 3);
  for (let i = 0; i < e.count; i++) {
    let r = t(Math.min(1, Math.max(0, e.getY(i))));
    n[i * 3] = n[i * 3 + 1] = n[i * 3 + 2] = r;
  }
  return (s.setAttribute("color", new ae(n, 3)), s);
}
var ho = class {
  constructor(t, e, n, { order: i = 5, add: r = !0, ...o } = {}) {
    let a = new Qe({ transparent: r, blending: r ? Fn : qi, depthWrite: !r, side: vn, ...o }),
      c = (this.mesh = new $n(e, a, n));
    ((c.frustumCulled = !1),
      c.instanceMatrix.setUsage(Kn),
      c.setColorAt(0, new Lt()),
      (c.count = 0),
      (c.renderOrder = i),
      t.add(c),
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
function ey(s) {
  let t = s.scene,
    e = (s.skills = { list: [], tick: 0 });
  ((e.rune = new ho(t, yS(), 80)),
    (e.pillar = new ho(
      t,
      ty(new Bi(1, 1, 1, 18, 5, !0).translate(0, 0.5, 0), (n) => (1 - n) ** 1.6),
      90,
      { vertexColors: !0 }
    )),
    (e.spike = new ho(
      t,
      ty(new os(1, 1, 5).translate(0, 0.5, 0).toNonIndexed(), (n) => 0.22 + 0.95 * n * n),
      520,
      { add: !1, vertexColors: !0, order: 2 }
    )),
    (e.orb = new ho(t, new Ai(1, 1), 140)),
    (e.void = new ho(t, new Ai(1, 2), 12, { add: !1, order: 9, transparent: !0, opacity: 0.97 })),
    (e.shell = new ho(t, new Ai(1, 2), 40, { wireframe: !0 })),
    (e.all = [e.rune, e.pillar, e.spike, e.orb, e.void, e.shell]));
}
function ny(s) {
  s.skills.list.length = 0;
}
function iy(s, t) {
  Jx(s, t);
}
var bS = new Kt();
var vS = new an();
var _S = new nt();
var MS = new nt();
var wS = new Bo();
var SS = new Lt();
var we = (s, t, e, n, i = 1, r = n, o = 0, a = 0, c = 0) =>
  bS.compose(_S.set(s, t, e), vS.setFromEuler(wS.set(a, o, c, "YXZ")), MS.set(n, i, r));
var be = (s, t = 1) => SS.setRGB(s[0] * t, s[1] * t, s[2] * t);
function sy(s, t, e, n) {
  let i = s.skills,
    r = s.legion,
    o = t.terrain,
    a = s.time,
    c = s.calm,
    l = c ? 0.5 : 1,
    u = (p, d) => o.at(p, d),
    h = 0;
  for (let p of t.mons) {
    let d = Nt[p.type];
    if (p.under && n(p.x, p.z, 30)) {
      let w = u(p.x, p.z);
      i.rune.push(we(p.x, w + 1, p.z, 14, 1, void 0, a * 5), be(Ls.s07, l));
      for (let k = 0; k < 6; k++) {
        let _ = (k * zi) / 6 + a * 4;
        i.spike.push(
          we(
            p.x + Math.cos(_) * 6,
            w - 0.5,
            p.z + Math.sin(_) * 6,
            1.6,
            4 + 2.5 * Math.sin(a * 11 + k * 2),
            1.6,
            _,
            0.4
          ),
          be([0.55, 0.34, 0.18])
        );
      }
      he() < e * 14 && s.chunks_(p.x, p.z, 3, 16, 1, [4864560, 9071178]);
    }
    if (
      !(d.special || d.boss || d.titan || p.type === "b02c") ||
      p.under ||
      (t.needSight && !p.seen) ||
      !n(p.x, p.z, 70)
    )
      continue;
    if (++h > 16) break;
    let f = Ls[p.type] || [0.7, 0.3, 1],
      x = u(p.x, p.z),
      g = x + (p.alt || 0),
      m = p.r,
      y = d.h,
      b = !!d.boss;
    (ES(s, i, r, p, d, f, x, g, m, y, a, e, l),
      p.cast && TS(s, i, r, p, f, x, g, m, y, a, e, l, u, b),
      p.spraying > 0 && AS(s, p, g, m, y, e, c, u));
  }
  i.list = i.list.filter((p) => (p.t += e) < p.dur);
  for (let p of i.list) p.t < 0 || p.draw(i, r, s, p.t / p.dur, a, e, l);
  for (let p of i.all) p.flush();
}
function ES(s, t, e, n, i, r, o, a, c, l, u, h, p) {
  let d = n.type,
    f = Math.sin(n.yaw),
    x = Math.cos(n.yaw);
  if (
    (s.halos.push(we(n.x, o + 0.45, n.z, c * 1.9), be(r, (i.boss ? 0.2 : 0.13) * p)), d === "s04")
  ) {
    for (let y = 0; y < 2; y++) {
      let b = (u * 0.55 + y / 2) % 1;
      (e.thin.push(we(n.x, o + 0.8, n.z, c + b * (65 - c)), be(r, 1.3 * (1 - b) * p)),
        e.ring.push(we(n.x, o + 0.7, n.z, c + b * (65 - c)), be(r, 0.35 * (1 - b) * p)));
    }
    let m = 0;
    for (let y of s.game.mons)
      if (y !== n && y.auraEnd > s.game.time && m < 24 && Rm(y.x - n.x, y.z - n.z) < 66) {
        m++;
        let b = s.heightAt(y.x, y.z);
        (t.rune.push(we(y.x, b + 0.9, y.z, y.r * 1.8, 1, void 0, u * 2), be(r, 0.75 * p)),
          t.pillar.push(
            we(y.x, b, y.z, y.r * 0.8, 6 + 2 * Math.sin(u * 6 + y.id)),
            be(r, 0.4 * p)
          ));
      }
  }
  (i.boss || i.titan || d === "s04") &&
    t.rune.push(
      we(
        n.x,
        o + 0.7,
        n.z,
        c * (d === "s04" ? 2.4 : 1.45),
        1,
        void 0,
        u * (d === "b02" ? -0.35 : 0.25)
      ),
      be(r, (0.2 + 0.06 * Math.sin(u * 2)) * p)
    );
  let g = (m, y) => {
    he() < h * m * p && s.light.emit(y());
  };
  if (d === "b01")
    for (let m of [-1, 1]) {
      let y = n.x + f * c * 0.55 + x * m * c * 0.9,
        b = n.z + x * c * 0.55 - f * m * c * 0.9;
      (s.light.push(y, o + l * 0.2, b, 8, 2.2 * p, 0.7 * p, 0.1 * p, 0.7),
        g(14, () => ({
          x: y + (he() - 0.5) * 8,
          y: o + l * 0.2 + he() * 6,
          z: b + (he() - 0.5) * 8,
          s0: 1.4 + he() * 2,
          s1: 0.2,
          life: 0.8 + he(),
          r: 4,
          gc: 1.4,
          b: 0.15,
          vy: 6 + he() * 8,
        })));
    }
  else if (d === "b02" || d === "b02c") {
    let m = d === "b02" ? 8 : 4;
    for (let y = 0; y < m; y++) {
      let b = u * 0.8 + (y * zi) / m,
        w = n.x + Math.cos(b) * c * 1.25,
        k = n.z + Math.sin(b) * c * 1.25,
        _ = a + l * (0.45 + 0.2 * Math.sin(u * 1.7 + y));
      (t.spike.push(we(w, _, k, c * 0.07, c * 0.3, void 0, -b, 0, 0.35), be(r, 0.85)),
        s.flare.push(
          w,
          _ + c * 0.2,
          k,
          4 + 3 * Math.max(0, Math.sin(u * 4 + y * 2)),
          0.9 * p,
          1.3 * p,
          2 * p,
          1,
          u + y
        ));
    }
  } else if (d === "b03") {
    for (let m = 0; m < 12; m++) {
      let y = -u * 0.55 + (m * zi) / 12,
        b = c * (1.3 + 0.12 * Math.sin(m * 7)),
        w = a + l * (0.28 + (0.3 * ((m * 5) % 12)) / 12) + Math.sin(u * 2 + m) * 2;
      t.spike.push(
        we(
          n.x + Math.cos(y) * b,
          w,
          n.z + Math.sin(y) * b,
          c * 0.06,
          c * 0.14,
          void 0,
          y * 3,
          u + m,
          0.5
        ),
        be([0.4, 0.3, 0.62])
      );
    }
    t.shell.push(
      we(n.x, a + l * 0.55, n.z, c * 0.8, c * 0.8, c * 0.8, u * 0.7, u * 0.4),
      be(r, 0.16 * p)
    );
  } else if (d === "b04")
    g(16, () => {
      let m = he() * zi,
        y = c * (0.6 + he());
      return {
        x: n.x + Math.cos(m) * y,
        y: o + 1,
        z: n.z + Math.sin(m) * y,
        s0: 1.5 + he() * 2,
        s1: 0.3,
        life: 1.6,
        r: 3.6,
        gc: 1.9,
        b: 0.3,
        vy: 7 + he() * 7,
      };
    });
  else if (d === "s05")
    for (let m = 0; m < 3; m++) {
      let y = (u * 0.5 + m / 3) % 1;
      e.ring.push(
        we(n.x, a + l * 0.85 - y * 6, n.z, c * (0.35 + y * 0.95)),
        be(r, 0.5 * (1 - y) * p)
      );
    }
  else
    d === "s08"
      ? he() < h * 7 &&
        (e.bolts ||= []).push({
          a: [n.x + (he() - 0.5) * c, a + l * 0.7, n.z + (he() - 0.5) * c],
          b: [n.x + (he() - 0.5) * c * 2.6, a + he() * l, n.z + (he() - 0.5) * c * 2.6],
          jitter: 4,
          w: 0.28,
          color: r,
          k: 1.4 * p,
          t: 0,
          life: 0.16,
        })
      : d === "s10"
        ? g(14, () => ({
            x: n.x + f * c * 0.7 + (he() - 0.5) * 4,
            y: a + l * 0.7,
            z: n.z + x * c * 0.7 + (he() - 0.5) * 4,
            s0: 1.2 + he(),
            s1: 0.4,
            life: 0.9,
            r: 1.3,
            gc: 3.6,
            b: 0.2,
            vy: -8 - he() * 6,
          }))
        : d === "s09"
          ? g(10, () => ({
              x: n.x + (he() - 0.5) * c * 1.6,
              y: a + l * 0.6,
              z: n.z + (he() - 0.5) * c * 1.6,
              s0: 1.1 + he(),
              s1: 0.2,
              life: 2,
              r: 3.8,
              gc: 3,
              b: 0.4,
              vy: 3 + he() * 3,
              vx: (he() - 0.5) * 4,
              vz: (he() - 0.5) * 4,
            }))
          : d === "s06" || d === "s07"
            ? g(8, () => ({
                x: n.x + (he() - 0.5) * c * 1.8,
                y: o + 1,
                z: n.z + (he() - 0.5) * c * 1.8,
                s0: 1 + he(),
                s1: 0.2,
                life: 0.8,
                r: 3.6,
                gc: 1.4,
                b: 0.2,
                vy: 5,
              }))
            : d === "s11" &&
              g(16, () => ({
                x: n.x + (he() - 0.5) * c * 1.4,
                y: a + l * 0.75,
                z: n.z + (he() - 0.5) * c * 1.4,
                s0: 1.6 + he() * 2,
                s1: 0.3,
                life: 1.5,
                r: 1.4,
                gc: 3.4,
                b: 0.4,
                vy: 6 + he() * 6,
              }));
}
function TS(s, t, e, n, i, r, o, a, c, l, u, h, p, d) {
  let f = n.cast,
    x = Math.min(1, 1 - f.t / f.dur),
    g = l * (1 + x * 4),
    m = n.x + Math.sin(n.yaw) * a * 0.55,
    y = n.z + Math.cos(n.yaw) * a * 0.55,
    b = o + c * 0.82 + 4;
  (t.rune.push(
    we(n.x, r + 0.9, n.z, a * (1.9 - 0.25 * x), 1, void 0, g),
    be(i, (0.4 + 0.7 * x) * h)
  ),
    t.rune.push(we(n.x, r + 1, n.z, a * 1.15, 1, void 0, -g * 1.6), be(i, (0.3 + 0.7 * x) * h)),
    t.pillar.push(
      we(n.x, r, n.z, a * (1.55 - 0.5 * x), c * (0.35 + 0.9 * x), void 0, g),
      be(i, 0.32 * x * h)
    ));
  let w = a * (0.05 + 0.17 * x) * (1 + 0.1 * Math.sin(l * 30));
  (t.orb.push(we(m, b, y, w, w, w, g, g), be(i, 1.3 * h)),
    t.orb.push(we(m, b, y, w * 0.55, w * 0.55, w * 0.55, -g), be([1, 1, 1], 0.8 * h)),
    t.shell.push(we(m, b, y, w * 1.9, w * 1.9, w * 1.9, -g * 0.5, g * 0.3), be(i, 0.5 * x * h)),
    s.flare.push(m, b, y, w * 7, i[0] * 1.6 * h, i[1] * 1.6 * h, i[2] * 1.6 * h, 1, g));
  let k = u * (d ? 70 : 40) * h;
  for (let _ = 0; _ < k || he() < k - _; _++) {
    let v = he() * zi,
      R = (he() - 0.4) * 1.6,
      S = a * (1.6 + he()),
      E = 0.45 + he() * 0.3,
      V = Math.cos(v) * Math.cos(R) * S,
      M = Math.sin(R) * S,
      et = Math.sin(v) * Math.cos(R) * S;
    if (
      (s.light.emit({
        x: m + V,
        y: b + M,
        z: y + et,
        s0: 0.5,
        s1: 1.8 + he() * 1.6,
        life: E,
        r: i[0] * 4,
        gc: i[1] * 4,
        b: i[2] * 4,
        vx: -V / E,
        vy: -M / E,
        vz: -et / E,
      }),
      _ > k)
    )
      break;
  }
  if (x > 0.3)
    for (let _ = 0; _ < (d ? 4 : 2); _++) {
      let v = g * 0.4 + (_ * zi) / (d ? 4 : 2),
        R = n.x + Math.cos(v) * a * 1.5,
        S = n.z + Math.sin(v) * a * 1.5;
      he() < 0.55 &&
        (e.bolts ||= []).push({
          a: [R, p(R, S) + 1, S],
          b: [m, b, y],
          jitter: a * 0.25,
          w: 0.2 + x * 0.35,
          color: i,
          k: 1.3 * h,
          t: 0,
          life: 0.07,
        });
    }
  if (Rm(f.tx - n.x, f.tz - n.z) > a * 0.6) {
    let _ = p(f.tx, f.tz),
      v = f.r;
    if (
      (t.rune.push(we(f.tx, _ + 1, f.tz, v * 1.08, 1, void 0, -g), be(i, (0.25 + 0.6 * x) * h)),
      t.pillar.push(
        we(f.tx, _, f.tz, v * (1 - 0.7 * x), 10 + 40 * x, void 0, g),
        be(i, 0.25 * x * h)
      ),
      he() < u * 30 * h)
    ) {
      let R = he() * zi,
        S = Math.sqrt(he()) * v;
      s.light.emit({
        x: f.tx + Math.cos(R) * S,
        y: _ + 1,
        z: f.tz + Math.sin(R) * S,
        s0: 0.8 + he() * 1.4,
        s1: 0.2,
        life: 0.8,
        r: i[0] * 4,
        gc: i[1] * 4,
        b: i[2] * 4,
        vy: 8 + x * 22,
      });
    }
  }
}
function AS(s, t, e, n, i, r, o, a) {
  let c = Math.sin(t.yaw),
    l = Math.cos(t.yaw),
    u = t.x + c * n,
    h = t.z + l * n,
    p = e + i * 0.72,
    d = r * (o ? 30 : 80);
  for (let f = 0; f < d || he() < d - f; f++) {
    let x = t.yaw + (he() - 0.5) * 1.05,
      g = 55 + he() * 60,
      m = he() < 0.6;
    if (
      (s.flame(
        u,
        p,
        h,
        2.4,
        9 + he() * 7,
        0.5 + he() * 0.3,
        m ? [0.7, 3, 0.18] : [3.2, 1.35, 0.1],
        Math.sin(x) * g,
        -9 - he() * 8,
        Math.cos(x) * g
      ),
      f > d)
    )
      break;
  }
  for (let f of [12, 22, 32])
    s.halos.push(
      we(
        t.x + c * (n * 0.6 + f),
        a(t.x + c * f, t.z + l * f) + 0.6,
        t.z + l * (n * 0.6 + f),
        5 + f * 0.35
      ),
      be([0.3, 0.65, 0.05], 0.5)
    );
  s.flare.push(u, p, h, 13, 1.2, 2.6, 0.2, 1, he() * 6);
}
