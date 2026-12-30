/**
 * Hiệu ứng chiến đấu: nổ, khói, vết cháy, tia, vết bẩn, hiệu ứng chiêu đặc biệt.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var We = Math.random;
var fi = Math.PI * 2;
var Pf = Math.hypot;
var km = (s) => (s < 0 ? 0 : s > 1 ? 1 : s);
var Tr = (s) => 1 - (1 - km(s)) ** 3;
var Am = new nt();
var aS = new nt(0, 0, 1);
var cS = new nt();
var hS = new nt();
var lS = new an();
var uS = new Kt();
var Qi = (s, t, e, n = 0) => {
  s.skills.list.length < 260 && s.skills.list.push({ t: -n, dur: t, draw: e });
};
function Xh(s, t, e, n, i, r, o, a, c, l) {
  Am.set(i - t, r - e, o - n);
  let u = Am.length() || 0.001;
  s.zig.push(
    uS.compose(
      cS.set((t + i) / 2, (e + r) / 2, (n + o) / 2),
      lS.setFromUnitVectors(aS, Am.divideScalar(u)),
      hS.set(a, a, u)
    ),
    be(c, l)
  );
}
function Hn(s, t, e, n, i, r, o, a = 0, c = 0) {
  Qi(
    s,
    o,
    (l, u, h, p, d, f, x) => {
      let g = h.heightAt(t, e) + c,
        m = Tr(p * 5),
        y = 1 - p * p;
      (l.pillar.push(we(t, g, e, n * (1 + p * 0.35), i * m, void 0, d * 3), be(r, 0.7 * y * x)),
        l.pillar.push(
          we(t, g, e, n * 0.36 * (1 - p * 0.6), i * 1.15 * m),
          be([1, 0.97, 0.92], 0.6 * y * x)
        ),
        l.pillar.push(we(t, g, e, n * 1.7, i * 0.28 * m, void 0, -d * 2), be(r, 0.35 * y * x)),
        h.halos.push(we(t, g + 0.6, e, n * 3.2), be(r, 0.32 * y * x)));
    },
    a
  );
}
function Zi(s, t, e, n, i, r, o, a, c, l = 0, u = 0.38) {
  let h = Array.from({ length: r }, (p, d) => {
    let f = (d / r) * fi + We() * 0.5,
      x = n + (i - n) * We(),
      g = 0.55 + We() * 0.8;
    return {
      x: t + Math.cos(f) * x,
      z: e + Math.sin(f) * x,
      yaw: Math.atan2(Math.cos(f), Math.sin(f)),
      s: g,
      tilt: u * (0.4 + We()),
      wait: ((x - n) / Math.max(1, i - n)) * 0.1 + We() * 0.03,
    };
  });
  Qi(
    s,
    c,
    (p, d, f, x) => {
      let g = x > 0.72 ? 1 - (x - 0.72) / 0.28 : 1;
      for (let m of h) {
        let y = km((x - m.wait) * 9);
        if (!y) continue;
        let b = o * m.s * (1.18 * Tr(y) - 0.18 * y) * g,
          w = o * m.s * 0.17;
        b > 0.4 &&
          p.spike.push(
            we(m.x, f.heightAt(m.x, m.z) - 0.6, m.z, w, b, w, m.yaw, m.tilt),
            be(a, 1 + (1 - km(x * 2.5)) * 2.2)
          );
      }
    },
    l
  );
}
function Er(s, t, e, n, i, r, o, a = 0) {
  let c = Array.from({ length: i }, (l, u) => {
    let h = (u / i) * fi + We() * 0.4,
      p = t,
      d = e,
      f = [[p, d]];
    for (let x = 0; x < 6; x++) {
      h += (We() - 0.5) * 0.9;
      let g = (n / 6) * (0.6 + We() * 0.8);
      ((p += Math.cos(h) * g), (d += Math.sin(h) * g), f.push([p, d]));
    }
    return f;
  });
  Qi(
    s,
    o,
    (l, u, h, p, d, f, x) => {
      let g = Tr(p * 6) * 6,
        m = p < 0.55 ? 1 : (1 - p) / 0.45;
      for (let y of c)
        for (let b = 0; b < 6 && b < g; b++) {
          let w = y[b],
            k = y[b + 1],
            _ = Math.min(1, g - b),
            v = w[0] + (k[0] - w[0]) * _,
            R = w[1] + (k[1] - w[1]) * _;
          Xh(
            u,
            w[0],
            h.heightAt(w[0], w[1]) + 0.7,
            w[1],
            v,
            h.heightAt(v, R) + 0.7,
            R,
            1.5 * (1 - b / 8),
            r,
            1.3 * m * x
          );
        }
      h.halos.push(we(t, h.heightAt(t, e) + 0.5, e, n * 0.9), be(r, 0.28 * m * x));
    },
    a
  );
}
function Ps(s, t, e, n, i, r, o = 1.5, a = 0) {
  Qi(
    s,
    r,
    (c, l, u, h, p, d, f) => {
      let x = Math.min(1, h * 8, (1 - h) * 3),
        g = n * (0.55 + 0.45 * Tr(h * 4));
      c.rune.push(we(t, u.heightAt(t, e) + 1.1, e, g, 1, void 0, p * o), be(i, x * f));
    },
    a
  );
}
function Mn(s, t, e, n, i, r, o = 0) {
  Qi(
    s,
    r,
    (a, c, l, u, h, p, d) => {
      let f = l.heightAt(t, e),
        x = n * Tr(u),
        g = (1 - u) * d;
      (c.dome.push(we(t, f, e, x, x * 0.55, x), be(i, 0.8 * g)),
        a.shell.push(we(t, f, e, x * 1.02, x * 0.56, x * 1.02, h * 0.8), be(i, 0.7 * g)),
        c.thin.push(we(t, f + 0.8, e, x * 1.12), be(i, 1.4 * g)),
        c.ring.push(we(t, f + 0.9, e, x * 0.86), be(i, 0.6 * g)));
    },
    o
  );
}
function zm(s, t, e, n, i, r, o, a = 30) {
  let c = Array.from({ length: i }, () => {
    let l = We() * fi,
      u = Math.sqrt(We()) * n;
    return {
      x: t + Math.cos(l) * u,
      z: e + Math.sin(l) * u,
      s: 0.8 + We() * 2.4,
      v: 0.5 + We() * 0.8,
      spin: (We() - 0.5) * 8,
    };
  });
  Qi(s, o, (l, u, h, p, d) => {
    let f = p > 0.8 ? 1 - (p - 0.8) / 0.2 : 1;
    for (let x of c)
      l.spike.push(
        we(
          x.x,
          h.heightAt(x.x, x.z) + a * x.v * Tr(p * 1.6) * f,
          x.z,
          x.s * 0.6,
          x.s * 1.5,
          x.s * 0.6,
          d * x.spin,
          d * x.spin * 0.6
        ),
        be(r, 1.3)
      );
  });
}
function Zx(s, t, e, n) {
  let i = s.heightAt(t, e);
  for (let r = 0; r < 16; r++)
    s.puff(
      t + (We() - 0.5) * n,
      i + 1,
      e + (We() - 0.5) * n,
      3,
      9 + We() * 8,
      1.2 + We(),
      0.24,
      0.75,
      (We() - 0.5) * 18,
      18 + We() * 30,
      (We() - 0.5) * 18,
      r * 0.02
    );
  (s.chunks_(t, e, 26, 30, 1.5, [4864560, 2892848, 9071178], 1.6), s.dustRing(t, e, n, 16));
}
function fS(s, t, e, n, i) {
  let r = Ls.b03;
  (Qi(s, i, (o, a, c, l, u, h, p) => {
    let d = c.heightAt(t, e) + 16,
      f = n * 0.24 * Tr(l * 4) * (1 + 0.08 * Math.sin(u * 18)) * (l > 0.9 ? (1 - l) * 10 : 1);
    (o.void.push(we(t, d, e, f, f, f), be([0.02, 0, 0.05])),
      o.shell.push(we(t, d, e, f * 1.35, f * 1.35, f * 1.35, u * 3, u * 2), be(r, 1.2 * p)));
    for (let x = 0; x < 4; x++)
      o.rune.push(
        we(
          t,
          d,
          e,
          f * (2.5 + x * 0.8),
          1,
          void 0,
          u * (5 - x),
          0.28 + 0.08 * x,
          0.12 * Math.sin(u + x)
        ),
        be(r, (0.8 - x * 0.16) * p)
      );
    for (let x = 0; x < 3; x++) {
      let g = (u * 0.9 + x / 3) % 1;
      a.ring.push(we(t, c.heightAt(t, e) + 1 + g * 6, e, n * (1.15 - g)), be(r, g * p));
    }
    for (let x = 0; x < h * 90 * p; x++) {
      let g = We() * fi,
        m = n * (0.5 + We() * 0.7),
        y = 0.7;
      c.light.emit({
        x: t + Math.cos(g) * m,
        y: d + (We() - 0.5) * 10,
        z: e + Math.sin(g) * m,
        s0: 2.2,
        s1: 0.3,
        life: y,
        r: 2.6,
        gc: 1,
        b: 4.6,
        vx: ((-Math.cos(g) - Math.sin(g) * 0.8) * m) / y,
        vy: 0,
        vz: ((-Math.sin(g) + Math.cos(g) * 0.8) * m) / y,
      });
    }
    c.flare.push(t, d, e, f * 4.5, 0.4 * p, 0.16 * p, 0.75 * p, 1, u);
  }),
    Hn(s, t, e, 11, 110, r, 1.2, i),
    Mn(s, t, e, n * 1.5, r, 1, i),
    Er(s, t, e, n, 14, r, 2.6, i),
    Zi(s, t, e, n * 0.2, n * 0.8, 22, 12, [0.42, 0.26, 0.66], 2.2, i));
}
function dS(s, t, e, n, i) {
  Qi(s, i, (r, o, a, c, l, u, h) => {
    let p = Math.min(1, c * 10, (1 - c) * 6),
      d = a.heightAt(t.x, t.z);
    for (let f = 0; f < 26; f++) {
      let x = (f + 0.5) / 26,
        g = f * 2.4 + l * (f % 2 ? 1.6 : -1.1),
        m = Math.acos(1 - x * 0.95),
        y = e * 1.75 * Math.sin(m),
        b = d + n * 1.12 * Math.cos(m) + 3;
      (r.spike.push(
        we(
          t.x + Math.cos(g) * y,
          b,
          t.z + Math.sin(g) * y,
          e * 0.09 * p,
          e * 0.3 * p,
          e * 0.02,
          -g + Math.PI / 2
        ),
        be([0.6, 0.84, 1], 1.25 + Math.max(0, Math.sin(l * 9 + f)) * 2)
      ),
        f % 3 === 0 &&
          a.flare.push(
            t.x + Math.cos(g) * y,
            b + 3,
            t.z + Math.sin(g) * y,
            8 * p,
            1.4 * h,
            2.2 * h,
            3.4 * h,
            1,
            l * 2 + f
          ));
    }
    r.rune.push(we(t.x, d + 1.2, t.z, e * 2.1, 1, void 0, l * 2.4), be([0.22, 0.4, 0.7], p * h));
  });
}
function Qx(s, t, e, n, i) {
  for (let r = 0; r < 4; r++)
    Mn(s, t, e, n * (0.65 + r * 0.15), [i[0] * 0.42, i[1] * 0.42, i[2] * 0.42], 0.8, r * 0.16);
  Qi(s, 1.6, (r, o, a, c, l, u, h) => {
    let p = a.heightAt(t, e) + 2,
      d = (1 - c) * h;
    for (let f = 0; f < 4; f++) {
      let x = t,
        g = e;
      for (let m = 1; m <= 12; m++) {
        let y = m / 12,
          b = (f * fi) / 4 + y * 4 - l * 7,
          w = n * y * Tr(c * 3),
          k = t + Math.cos(b) * w,
          _ = e + Math.sin(b) * w;
        (Xh(o, x, p + y * 3, g, k, p + y * 3, _, 0.8 * (1 - y) + 0.25, i, 1.4 * d),
          (x = k),
          (g = _));
      }
    }
    r.rune.push(we(t, p - 1, e, n, 1, void 0, -l * 3), be(i, d));
  });
}
function pS(s, t, e, n, i, r, o) {
  Qi(s, 1.35, (a, c, l, u, h, p, d) => {
    let f = l.heightAt(i, r) + 4,
      x = Tr(u * 7),
      g = u > 0.75 ? (1 - u) * 4 : 1,
      m = Pf(i - t, r - n),
      y = Math.max(6, Math.round(m / 3)),
      b = t,
      w = e,
      k = n;
    for (let _ = 1; _ <= y * x; _++) {
      let v = _ / y,
        R = Math.sin(v * Math.PI) * (6 * (1 - x) + Math.sin(v * 16 - h * 30) * 1.2),
        S = t + (i - t) * v,
        E = e + (f - e) * v + R,
        V = n + (r - n) * v;
      (Xh(c, b, w, k, S, E, V, 1.1, o, 1.3 * g),
        a.orb.push(we(S, E, V, 1.5, 1.5, 1.5, h * 4 + _), be(_ % 2 ? o : [1, 0.85, 0.6], g * d)),
        (b = S),
        (w = E),
        (k = V));
    }
    l.flare.push(b, w, k, 16 * g, 3 * d, 1.4 * d, 0.4 * d, 1, h * 6);
  });
}
var mS = (s, t, e) => s.game.mons.find((n) => n.type === e && Pf(n.x - t.x, n.z - t.z) < 6);
function gS(s, t) {
  let e = Nt[t.type],
    n = e.r,
    i = e.h,
    r = Ls[t.type] || [0.7, 0.3, 1],
    { x: o, z: a, tx: c, tz: l } = t,
    u = (h, p) => s.heightAt(h, p);
  switch (t.name) {
    case "Phá thành":
      (Er(s, c, l, 36, 18, [1, 0.34, 0.04], 3.6),
        Zi(s, c, l, 6, 22, 30, 17, [0.62, 0.24, 0.16], 2.8),
        Hn(s, c, l, 8, 90, r, 1.4));
      for (let h = 0; h < 7; h++)
        Hn(
          s,
          c + Math.cos((h * fi) / 7) * 18,
          l + Math.sin((h * fi) / 7) * 18,
          2.6,
          34,
          r,
          0.9,
          0.08 + h * 0.05
        );
      (Mn(s, c, l, 34, [1, 0.45, 0.08], 0.9),
        Mn(s, c, l, 24, [1, 0.8, 0.4], 0.6, 0.12),
        s.blasts.boom(c, l, 19, { power: 1.6 }),
        s.flash1(c, u(c, l) + 12, l, 60, [5, 2.2, 0.6], 0.3),
        s.jolt(c, l, 1.8),
        s.chunks_(c, l, 34, 34, 2, [4867688, 2894404, 16742960], 1.4));
      break;
    case "Phản chiếu": {
      let h = mS(s, t, "b02");
      (h && dS(s, h, n, i, 6),
        Hn(s, o, a, n * 0.35, 130, [0.22, 0.36, 0.55], 1.3),
        Mn(s, o, a, n * 2.6, [0.2, 0.34, 0.52], 1.1));
      break;
    }
    case "Điểm kỳ dị":
      fS(s, c, l, 30, 3);
      break;
    case "Nghịch trọng":
      Ps(s, c, l, 22, [0.9, 0.5, 1], 2.6, -2.4);
      for (let h = 0; h < 18; h++) {
        let p = We() * fi,
          d = Math.sqrt(We()) * 17;
        Hn(
          s,
          c + Math.cos(p) * d,
          l + Math.sin(p) * d,
          1.3 + We(),
          26 + We() * 30,
          r,
          1.4,
          We() * 0.5
        );
      }
      (zm(s, c, l, 18, 30, [0.5, 0.36, 0.72], 2.2, 34), Mn(s, c, l, 24, r, 0.9));
      break;
    case "Phá nền":
      (Er(s, c, l, 22, 14, [1, 0.58, 0.08], 3.2),
        Zi(s, c, l, 9, 14, 22, 15, [0.58, 0.4, 0.2], 2.6, 0, -0.42),
        Hn(s, c, l, 8, 70, r, 1.3),
        Mn(s, c, l, 24, r, 0.9),
        s.blasts.boom(c, l, 12, { power: 1.3 }),
        s.jolt(c, l, 1.3));
      break;
    case "Tường tinh thể": {
      let h = Math.sin(t.aim || 0),
        p = Math.cos(t.aim || 0);
      for (let d = -5; d <= 5; d++) {
        let f = c + h * d * 2.3,
          x = l + p * d * 2.3,
          g = Math.abs(d) * 0.035;
        (Zi(s, f, x, 0, 2, 3, 13, [0.6, 0.3, 0.85], 1.8, g, 0.2), Hn(s, f, x, 1.2, 30, r, 0.8, g));
      }
      s.jolt(c, l, 0.8);
      break;
    }
    case "Mê cung địa tầng":
      (Ps(s, c, l, 34, [0.85, 0.45, 1], 2.8, 1.8), Ps(s, c, l, 18, r, 2.8, -3));
      for (let h = 0; h < 8; h++)
        Hn(
          s,
          c + Math.cos((h * fi) / 8) * 22,
          l + Math.sin((h * fi) / 8) * 22,
          2.4,
          55,
          [0.8, 0.4, 1],
          1.3,
          h * 0.06
        );
      (Zi(s, c, l, 3, 11, 14, 12, [0.62, 0.34, 0.86], 2.4),
        Mn(s, c, l, 34, [0.8, 0.4, 1], 1.1),
        s.jolt(c, l, 1.2));
      break;
    case "Nâng địa tầng":
      (Hn(s, c, l, 12, 55, [1, 0.8, 0.2], 1.6),
        zm(s, c, l, 13, 26, [0.62, 0.5, 0.32], 2.4, 26),
        Zi(s, c, l, 11, 16, 20, 11, [0.6, 0.46, 0.24], 2.8),
        Ps(s, c, l, 18, [1, 0.75, 0.2], 2.4),
        Mn(s, c, l, 22, [1, 0.7, 0.15], 0.9));
      break;
    case "Nhiễu loạn thần kinh": {
      Qx(s, c, l, 25, r);
      let h = u(o, a) + i * 0.85;
      Qi(s, 0.9, (p, d, f, x, g, m, y) => {
        for (let b = 0; b < 3; b++) {
          let w = o,
            k = h,
            _ = a;
          for (let v = 1; v <= 14; v++) {
            let R = v / 14,
              S = Math.sin(R * Math.PI) * 5,
              E = R * 14 - g * 18 + (b * fi) / 3,
              V = o + (c - o) * R + Math.cos(E) * S,
              M = h + (u(c, l) + 3 - h) * R + Math.sin(E) * S,
              et = a + (l - a) * R;
            (Xh(d, w, k, _, V, M, et, 0.7, r, 1.5 * (1 - x) * y), (w = V), (k = M), (_ = et));
          }
        }
      });
      break;
    }
    case "Lao móc":
      (pS(s, o, u(o, a) + i * 0.6, a, c, l, r),
        Zi(s, c, l, 2, 6, 9, 7, [0.6, 0.3, 0.14], 1.4, 0.12),
        Mn(s, c, l, 11, r, 0.5, 0.12));
      break;
    case "Trồi phá trận":
      (Er(s, o, a, 30, 14, [1, 0.5, 0.08], 3.2),
        Zi(s, o, a, 5, 19, 26, 15, [0.55, 0.3, 0.16], 2.8),
        Hn(s, o, a, 9, 55, [0.95, 0.6, 0.25], 1.1),
        Mn(s, o, a, 26, r, 0.8),
        Zx(s, o, a, 14),
        s.jolt(o, a, 1.5));
      break;
    case "Hỏa độc":
      (Ps(s, o, a, n * 2, r, 1.6, 4), Mn(s, o, a, n * 2, r, 0.7));
      break;
  }
}
function xS(s, t) {
  let e = Nt[t.type],
    n = e.r,
    i = e.h,
    r = Ls[t.type] || [0.7, 0.3, 1],
    { x: o, z: a } = t,
    c = (u, h) => s.heightAt(u, h),
    l = s.legion;
  switch (t.name) {
    case "Phân thân quang học": {
      let u = s.game.mons.filter((h) => h.type === "b02c" && Pf(h.x - o, h.z - a) < n + 34);
      for (let h of u)
        (Hn(s, h.x, h.z, 5, 85, [0.3, 0.48, 0.7], 1.3),
          Ps(s, h.x, h.z, 20, [0.35, 0.55, 0.8], 1.8, 3),
          Mn(s, h.x, h.z, 18, [0.3, 0.46, 0.66], 0.7, 0.1),
          Qi(s, 0.7, (p, d, f, x, g, m, y) => {
            for (let b of [-3, 0, 3])
              Xh(
                d,
                o + b,
                c(o, a) + i * 0.7 + b,
                a,
                h.x + b,
                c(h.x, h.z) + 24,
                h.z,
                1.4 * (1 - x),
                b ? r : [1, 1, 1],
                1.6 * (1 - x) * y
              );
          }));
      break;
    }
    case "Xuyên địa":
      (Zx(s, o, a, 14),
        Zi(s, o, a, 4, 12, 16, 10, [0.5, 0.3, 0.18], 1.8),
        Er(s, o, a, 18, 9, [1, 0.5, 0.1], 2));
      break;
    case "Mái vòm bảo hộ": {
      (Mn(s, o, a, 38, r, 1.5), Mn(s, o, a, 24, [0.7, 0.9, 1], 1, 0.2));
      let u = c(o, a) + (e.fly || 0) + i * 0.7;
      for (let h of s.game.mons)
        h.shield > 0 &&
          h.shieldT > s.game.time &&
          Pf(h.x - o, h.z - a) < 36 &&
          ((l.bolts ||= []).push({
            a: [o, u, a],
            b: [h.x, c(h.x, h.z) + 4, h.z],
            jitter: 4,
            w: 0.7,
            color: r,
            k: 2,
            t: 0,
            life: 0.5,
            core: !0,
          }),
          Hn(s, h.x, h.z, h.r * 0.9, 16, r, 0.8));
      break;
    }
    case "Loạt bào tử":
      for (let u = 0; u < 6; u++)
        Hn(
          s,
          o + (We() - 0.5) * n * 1.4,
          a + (We() - 0.5) * n * 1.4,
          1.8 + We(),
          34 + We() * 22,
          r,
          0.8,
          u * 0.09,
          i * 0.55
        );
      (Mn(s, o, a, n * 2.4, r, 0.8), s.sparks(o, c(o, a) + i, a, 40, 34, [4, 3, 0.4], 2.4, 1));
      break;
    case "Pháo axit Titan":
      (Hn(s, o, a, 5, 90, [0.55, 1, 0.1], 1, 0, i * 0.65),
        Mn(s, o, a, n * 2, [0.55, 1, 0.1], 0.7),
        s.flash1(o, c(o, a) + i, a, 34, [1.6, 4, 0.4], 0.25),
        s.jolt(o, a, 0.9));
      break;
    case "Bão bào tử":
      for (let u = 0; u < 6; u++)
        Hn(
          s,
          o + Math.cos((u * fi) / 6) * n * 0.6,
          a + Math.sin((u * fi) / 6) * n * 0.6,
          3,
          80,
          [1, 0.66, 0.14],
          0.9,
          0.1 + u * 0.15,
          i * 0.6
        );
      (Ps(s, o, a, n * 2.6, [1, 0.66, 0.14], 2, 3), s.jolt(o, a, 0.8));
      break;
  }
}
function Jx(s, t) {
  switch (t.k) {
    case "unleash":
      gS(s, t);
      break;
    case "skill":
      xS(s, t);
      break;
    case "psy":
      Qx(s, t.x, t.z, t.r, Ls.s05);
      break;
    case "gravity": {
      let e = Ls.b03;
      (Ps(s, t.x, t.z, t.r * 1.1, e, 8, -1.4),
        Qi(s, 8, (n, i, r, o, a, c, l) => {
          let u = r.heightAt(t.x, t.z),
            h = Math.min(1, o * 12, (1 - o) * 10) * l;
          for (let p = 0; p < 4; p++) {
            let d = (a * 0.8 + p / 4) % 1;
            i.ring.push(
              we(t.x, u + 34 * (1 - d), t.z, t.r * (0.35 + d * 0.65)),
              be(e, (0.25 + d * 0.7) * h)
            );
          }
          for (let p = 0; p < 10; p++) {
            let d = (p * fi) / 10 + a * 0.3,
              f = t.x + Math.cos(d) * t.r,
              x = t.z + Math.sin(d) * t.r;
            n.pillar.push(
              we(f, r.heightAt(f, x), x, 1.1, 22 + 5 * Math.sin(a * 4 + p)),
              be(e, 0.75 * h)
            );
          }
          i.dome.push(we(t.x, u, t.z, t.r, t.r * 0.75, t.r), be(e, 0.22 * h));
        }));
      break;
    }
    case "bigslam":
      t.r >= 10 &&
        (Er(s, t.x, t.z, t.r * 1.6, 10, [1, 0.45, 0.12], 2.2),
        Zi(s, t.x, t.z, t.r * 0.55, t.r, 14, t.r * 0.6, [0.46, 0.32, 0.56], 1.8),
        Mn(s, t.x, t.z, t.r * 1.6, [1, 0.6, 0.3], 0.6));
      break;
    case "brood": {
      (Mn(s, t.x, t.z, 34, [0.25, 0.55, 0.08], 0.9), Ps(s, t.x, t.z, 30, [0.5, 1, 0.18], 2, 2.5));
      for (let e = 0; e < 8; e++) {
        let n = (e * fi) / 8;
        Hn(s, t.x + Math.cos(n) * 20, t.z + Math.sin(n) * 20, 2.6, 26, [0.5, 1, 0.18], 1, e * 0.05);
      }
      break;
    }
    case "chain": {
      let e = s.legion;
      for (let n = 1; n < t.pts.length; n++) {
        let [i, r] = t.pts[n - 1],
          [o, a] = t.pts[n];
        ((e.bolts ||= []).push({
          a: [i, s.heightAt(i, r) + (n === 1 ? 30 : 3), r],
          b: [o, s.heightAt(o, a) + 3, a],
          jitter: 7,
          w: 1.1,
          color: [0.3, 0.65, 1],
          k: 2.2,
          t: 0,
          life: 0.34,
          core: !0,
        }),
          Mn(s, o, a, 7, Ls.s08, 0.35, n * 0.03));
      }
      break;
    }
    case "boss": {
      let e = Ls[t.type] || [0.7, 0.3, 1];
      (Hn(s, t.x, t.z, 22, 190, e, 2.4),
        Ps(s, t.x, t.z, 74, e, 3.4, 0.9),
        Ps(s, t.x, t.z, 44, e, 3.4, -1.7),
        Er(s, t.x, t.z, 66, 18, e, 3.4),
        Zi(s, t.x, t.z, 32, 50, 30, 18, [0.45, 0.3, 0.62], 3),
        Mn(s, t.x, t.z, 80, e, 1.4, 0.3));
      break;
    }
    case "die": {
      let e = Nt[t.type];
      if (!(e.boss || e.titan || e.special)) break;
      let n = Ls[t.type] || [0.7, 0.3, 1],
        i = e.r,
        { x: r, z: o } = t;
      if (e.boss || e.titan) {
        Hn(s, r, o, i * 0.45, 200, [n[0] * 0.7, n[1] * 0.7, n[2] * 0.7], 2.8, 0.2);
        for (let a = 0; a < 8; a++)
          Hn(
            s,
            r + Math.cos((a * fi) / 8) * i * 1.3,
            o + Math.sin((a * fi) / 8) * i * 1.3,
            3.5,
            70,
            n,
            1.2,
            0.35 + a * 0.12
          );
        for (let a = 0; a < 3; a++)
          Mn(s, r, o, i * (2.6 + a * 1.3), [n[0] * 0.45, n[1] * 0.45, n[2] * 0.45], 1.3, a * 0.45);
        (Zi(s, r, o, i * 0.3, i * 1.7, 44, 22, [0.5, 0.32, 0.66], 3.4),
          Er(s, r, o, i * 2.8, 22, n, 3.6),
          zm(s, r, o, i * 1.2, 40, [0.55, 0.36, 0.74], 3, 46));
      } else
        (Hn(s, r, o, i * 0.55, 70, n, 1.2),
          Mn(s, r, o, i * 2.8, n, 0.9),
          Zi(s, r, o, 3, i * 1.4, 14, 9, [0.46, 0.3, 0.6], 1.8),
          Er(s, r, o, i * 2.2, 9, n, 1.8));
      break;
    }
  }
}
