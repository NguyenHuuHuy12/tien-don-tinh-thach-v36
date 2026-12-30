/**
 * Các loại địa hình, lưới độ cao, hàm dựng lưới bản đồ.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var re = {
  GROUND: 0,
  ROCK: 1,
  CLIFF: 2,
  MUD: 3,
  CRYSTAL: 4,
  LAVA: 5,
  ACID: 6,
  BRIDGE: 7,
  HIGH: 8,
  RAMP: 9,
  RUINS: 10,
  DEEP: 11,
  WRECK: 12,
};
var ui = [
  {
    name: "Đất bằng",
    speed: 1,
    cost: 1,
    walk: !0,
    build: !0,
    color: "#4a5268",
    note: "Đi và xây bình thường.",
  },
  {
    name: "Đá rời",
    speed: 0,
    cost: 2.6,
    walk: !1,
    build: !0,
    color: "#77788f",
    note: "Chặn bộ binh và quái nhỏ. Xe, quái lớn và đạn nổ phá được.",
  },
  {
    name: "Núi / vách đá",
    speed: 0,
    cost: 99,
    walk: !1,
    build: !1,
    color: "#a8a0a0",
    note: "Không đi qua, không phá, chặn đường đạn thẳng.",
  },
  {
    name: "Bùn tinh thể",
    speed: 0.55,
    cost: 1.85,
    walk: !0,
    build: !1,
    color: "#83603a",
    note: "Đi chậm 45%. Không xây được.",
  },
  {
    name: "Rừng tinh thể",
    speed: 1,
    cost: 1.05,
    walk: !0,
    build: !1,
    color: "#8d3fb8",
    note: "Đứng trong rừng bị giảm 30% tầm nhìn. Chỉ xây ở khoảng trống.",
  },
  {
    name: "Dung nham",
    speed: 0,
    cost: 99,
    walk: !1,
    build: !1,
    color: "#ff6a14",
    note: "Không quân nào đi qua. Chỉ vượt bằng lối đất.",
  },
  {
    name: "Hồ axit",
    speed: 1,
    cost: 6,
    walk: !0,
    build: !1,
    acid: 0.03,
    color: "#5ad228",
    note: "Mất 3% máu tối đa mỗi giây khi lội qua. Không xây được.",
  },
  {
    name: "Lối đất",
    speed: 1,
    cost: 1,
    walk: !0,
    build: !1,
    color: "#f0aa3c",
    note: "Dải đất cao qua dung nham, hai bên là vực. Đường duy nhất sang bờ kia, không xây được trên đó.",
  },
  {
    name: "Cao điểm",
    speed: 1,
    cost: 1,
    walk: !0,
    build: !0,
    color: "#e1c846",
    note: "Đứng cao: nhìn xa và bắn xa hơn.",
  },
  {
    name: "Dốc lên cao điểm",
    speed: 0.9,
    cost: 1.15,
    walk: !0,
    build: !1,
    color: "#beaa5a",
    note: "Lối lên cao điểm. Không xây được trên dốc.",
  },
  {
    name: "Tàn tích",
    speed: 1,
    cost: 1.1,
    walk: !0,
    build: !1,
    color: "#d7d7e6",
    note: "Bộ binh nấp sau tường đổ giảm 20% sát thương đạn thẳng.",
  },
  {
    name: "Lòng hồ axit sâu",
    speed: 0,
    cost: 99,
    walk: !1,
    build: !1,
    color: "#1e821a",
    note: "Quá sâu, không lội được.",
  },
  {
    name: "Xác tàu, di tích",
    speed: 0,
    cost: 99,
    walk: !1,
    build: !1,
    color: "#e8e8f8",
    note: "Thân tàu và di tích khổng lồ. Không đi xuyên được, chắn đạn thẳng.",
  },
];
var rc = [
  { vision: 1, range: 1 },
  { vision: 1.15, range: 1.1 },
  { vision: 1.3, range: 1.2 },
];
var rx = (s) => (s >= 17 ? 2 : s >= 7 ? 1 : 0);
var Oh = [
  { need: 0, crush: !1 },
  { need: 1.5, crush: !1 },
  { need: 4.5, crush: !0 },
  { need: 6, crush: !0, noAcid: !0 },
  { need: 9, crush: !0 },
];
var hm = (s) => (s <= 2.2 ? 0 : s <= 4 ? 1 : s <= 6.5 ? 2 : s <= 8 ? 3 : 4);
var om = [1, -1, 0, 0, 1, 1, -1, -1];
var am = [0, 0, 1, -1, 1, -1, 1, -1];
var xw = [1, 0, 3, 2, 7, 6, 5, 4];
var sc = 12;
var yw = ui.map((s) => s.cost);
var Zs = 1e9;
var xn = 2;
/* bộ nhớ dùng lại của một luồng tìm đường: lưới có viền một ô để khỏi kiểm tra mép; 512 ngăn xếp theo khoảng cách */
function flowMem(map) {
  let n = (map.CW + 2) * (map.CH + 2);
  return { y: new Int32Array(n), b: new Int8Array(n), c: new Float32Array(n), bk: Array.from({ length: 512 }, () => []) };
}
/* tìm đường tới một đích cho cả vùng (Dijkstra xếp ngăn theo khoảng cách nguyên): dist = khoảng cách, dir = hướng đi về đích của từng ô thô */
class FlowJob {
  constructor(map, t, e, n, i, { cls: r = 0, stop: o = null, maxDist: a = 1 / 0, extra: c = null }, mem) {
    let l = map.CW,
      u = map.CH,
      h = map.coarse[r],
      p = map.coarseCost,
      d = map.nearestOk(t, e, r, 40) || [t, e],
      f = Math.max(0, Math.floor(Math.min(n, d[0] - 20) / xn)),
      g = Math.min(l, Math.ceil(Math.max(i, d[0] + 20) / xn)) - f,
      G = g + 2,
      m = G * (u + 2),
      C = mem.c;
    this.map = map;
    this.mem = mem;
    this.cls = r;
    this.d = d;
    this.f = f;
    this.g = g;
    this.u = u;
    this.version = map.version;
    mem.y.fill(Zs, 0, m);
    mem.b.fill(-1, 0, m);
    /* chép giá đi của vùng cần xét: 0 = không đi được (kể cả viền) */
    C.fill(0, 0, G);
    C.fill(0, m - G, m);
    for (let J = 0; J < u; J++) {
      let q = (J + 1) * G,
        P = J * l + f;
      C[q] = C[q + g + 1] = 0;
      for (let X = 1; X <= g; X++, P++) C[q + X] = h[P] ? (c ? p[P] * c[P] : p[P]) : 0;
    }
    for (let M of mem.bk) M.length = 0;
    let at = (M, et) => {
      let Y = map.node(M, et),
        j = (Y % l) - f;
      return j < 0 || j >= g ? -1 : (((Y / l) | 0) + 1) * G + j + 1;
    };
    let k = at(d[0], d[1]);
    this.R = 0;
    k >= 0 && ((mem.y[k] = 0), mem.bk[0].push(k), (this.R = 1));
    this.E = (a * 10) / xn;
    this.S = null;
    if (o) {
      let S = new Set();
      for (let [M, et] of o) {
        let Y = at(M, et);
        Y >= 0 && S.add(Y);
      }
      S.size && (this.S = S);
    }
    this.M = 0;
  }
  /* xét tối đa n nút; trả về true khi xong */
  go(n) {
    let { y, b, c, bk } = this.mem,
      G = this.g + 2,
      /* thứ tự hướng như om, am: phải, trái, xuống, lên, bốn góc */
      off = om.map((tt, q) => am[q] * G + tt),
      S = this.S,
      R = this.R,
      E = this.E,
      M = this.M,
      left = n;
    for (; R > 0 && M <= E; M++) {
      let et = bk[M & 511];
      while (et.length) {
        let Y = et.pop();
        R--;
        if (y[Y] !== M) continue;
        S && S.delete(Y) && !S.size && (E = Math.min(E, M + 90));
        left--;
        let c0 = c[Y + off[0]],
          c1 = c[Y + off[1]],
          c2 = c[Y + off[2]],
          c3 = c[Y + off[3]];
        for (let q = 0; q < 8; q++) {
          let L;
          if (q < 4) {
            L = q === 0 ? c0 : q === 1 ? c1 : q === 2 ? c2 : c3;
            if (L === 0) continue;
            L *= 10;
          } else {
            /* đi chéo: hai ô kề cũng phải đi được */
            if (q < 6 ? c0 === 0 : c1 === 0) continue;
            if (q & 1 ? c3 === 0 : c2 === 0) continue;
            L = c[Y + off[q]];
            if (L === 0) continue;
            L *= 14;
          }
          let T = Y + off[q],
            z = (L + 0.5) | 0;
          z = M + (z > 510 ? 510 : z);
          if (z < y[T]) {
            y[T] = z;
            b[T] = xw[q];
            bk[z & 511].push(T);
            R++;
          }
        }
      }
      if (left <= 0) {
        M++;
        break;
      }
    }
    this.R = R;
    this.E = E;
    this.M = M;
    return !(R > 0 && M <= E);
  }
  result() {
    let { y, b } = this.mem,
      g = this.g,
      u = this.u,
      G = g + 2,
      V = new Uint16Array(g * u),
      B = new Int8Array(g * u);
    for (let J = 0, o = 0; J < u; J++)
      for (let q = (J + 1) * G + 1, X = 0; X < g; X++, q++, o++) {
        let et = y[q];
        V[o] = et >= Zs ? 65535 : et > 65534 ? 65534 : et;
        B[o] = b[q];
      }
    return { dist: V, dir: B, i0: this.f, w: g, x: this.d[0], z: this.d[1], cls: this.cls, version: this.version };
  }
}
function cm(s, t, e) {
  let n = t + 2,
    i = e + 2,
    r = new Float32Array(n * i),
    o = 1e10,
    a = Math.max(n, i);
  for (let f = 0; f < i; f++)
    for (let x = 0; x < n; x++)
      r[f * n + x] =
        x === 0 || f === 0 || x === n - 1 || f === i - 1 || s[(f - 1) * t + x - 1] ? 0 : o;
  let c = new Float64Array(a),
    l = new Float64Array(a),
    u = new Int32Array(a),
    h = new Float64Array(a + 1),
    p = (f) => {
      let x = 0;
      ((u[0] = 0), (h[0] = -o), (h[1] = o));
      for (let g = 1; g < f; g++) {
        let m = (c[g] + g * g - (c[u[x]] + u[x] * u[x])) / (2 * g - 2 * u[x]);
        for (; m <= h[x];)
          (x--, (m = (c[g] + g * g - (c[u[x]] + u[x] * u[x])) / (2 * g - 2 * u[x])));
        ((u[++x] = g), (h[x] = m), (h[x + 1] = o));
      }
      x = 0;
      for (let g = 0; g < f; g++) {
        for (; h[x + 1] < g;) x++;
        l[g] = (g - u[x]) * (g - u[x]) + c[u[x]];
      }
    };
  for (let f = 0; f < n; f++) {
    for (let x = 0; x < i; x++) c[x] = r[x * n + f];
    p(i);
    for (let x = 0; x < i; x++) r[x * n + f] = l[x];
  }
  for (let f = 0; f < i; f++) {
    for (let x = 0; x < n; x++) c[x] = r[f * n + x];
    p(n);
    for (let x = 0; x < n; x++) r[f * n + x] = l[x];
  }
  let d = new Float32Array(t * e);
  for (let f = 0; f < e; f++)
    for (let x = 0; x < t; x++) d[f * t + x] = Math.sqrt(r[(f + 1) * n + x + 1]) - 0.5;
  return d;
}
var gf = class {
  constructor(t, e = 2) {
    let n = t.w,
      i = t.h;
    ((this.s = e), (this.nx = n / e + 1), (this.nz = i / e + 1));
    let r = this.nx * this.nz;
    if (
      ((this.base = new Float32Array(r)),
      (this.h = new Float32Array(r)),
      (this.fixed = new Uint8Array(r)),
      t.height)
    ) {
      let o = atob(t.height);
      for (let a = 0; a < r; a++) this.base[a] = this.h[a] = o.charCodeAt(a) / 6 - 4;
    } else if (t.hb) for (let a = 0; a < r; a++) this.base[a] = this.h[a] = t.hb[a] / 6 - 4;
    for (let o = 0; o < this.nz; o++)
      for (let a = 0; a < this.nx; a++) {
        let c = a * e,
          l = o * e,
          u = t.bases.some((h) => Math.hypot(c - h.x, l - h.z) < (t.sup ? 12 * t.supK + 10 : sc));
        for (let h = -1; h <= 0 && !u; h++)
          for (let p = -1; p <= 0; p++) {
            let d = Math.min(n - 1, Math.max(0, c + p)),
              f = Math.min(i - 1, Math.max(0, l + h)),
              x = t.grid.charCodeAt(f * n + d) - 48;
            if (
              x === re.CLIFF ||
              x === re.BRIDGE ||
              x === re.LAVA ||
              x === re.DEEP ||
              x === re.WRECK
            ) {
              u = !0;
              break;
            }
          }
        this.fixed[o * this.nx + a] = u ? 1 : 0;
      }
  }
  sample(t, e, n) {
    let i = this.s,
      r = Math.max(0, Math.min(this.nx - 1.001, e / i)),
      o = Math.max(0, Math.min(this.nz - 1.001, n / i)),
      a = r | 0,
      c = o | 0,
      l = r - a,
      u = o - c,
      h = c * this.nx + a;
    return (
      (t[h] * (1 - l) + t[h + 1] * l) * (1 - u) +
      (t[h + this.nx] * (1 - l) + t[h + this.nx + 1] * l) * u
    );
  }
  at(t, e) {
    return this.sample(this.h, t, e);
  }
  baseAt(t, e) {
    return this.sample(this.base, t, e);
  }
  dent(t, e) {
    return this.sample(this.h, t, e) - this.sample(this.base, t, e);
  }
  crater(t, e, n) {
    let i = this.s,
      r = Math.min(4.4, 0.7 + n * 0.23),
      o = Math.max(0, Math.floor((t - n * 1.2) / i)),
      a = Math.min(this.nx - 1, Math.ceil((t + n * 1.2) / i)),
      c = Math.max(0, Math.floor((e - n * 1.2) / i)),
      l = Math.min(this.nz - 1, Math.ceil((e + n * 1.2) / i));
    for (let u = c; u <= l; u++)
      for (let h = o; h <= a; h++) {
        let p = Math.hypot(h * i - t, u * i - e) / n,
          d = u * this.nx + h;
        if (p > 1.2 || this.fixed[d]) continue;
        let f = this.h[d] - this.base[d];
        if (p < 0.78) {
          let x = -r * (1 - (p / 0.78) ** 2);
          f = Math.max(-5.6, f + x * (f < -0.5 ? 0.3 : 1));
        } else
          f = Math.min(
            2.6,
            f + r * 0.46 * Math.sin((Math.PI * (p - 0.78)) / 0.42) * (f > 0.4 ? 0.25 : 1)
          );
        this.h[d] = this.base[d] + f;
      }
  }
};
var xf = class {
  constructor(t) {
    let e = (this.W = t.w),
      n = (this.H = t.h),
      i = (this.N = e * n);
    this.code = new Uint8Array(i);
    for (let d = 0; d < i; d++) this.code[d] = t.grid.charCodeAt(d) - 48;
    /* nền dưới căn cứ luôn trống. Siêu Căn Cứ: cả năm bệ, bán kính 38 */
    let R = t.sup ? 12 * t.supK + 2 : sc;
    for (let d of t.sup ? t.points : t.bases)
      for (let f = d.z - R; f <= d.z + R; f++)
        for (let x = d.x - R; x <= d.x + R; x++)
          x >= 0 &&
            f >= 0 &&
            x < e &&
            f < n &&
            Math.hypot(x + 0.5 - d.x, f + 0.5 - d.z) <= R - 0.5 &&
            (this.code[f * e + x] = re.GROUND);
    /* nhật ký những lần đá bị nghiền [x, z, bán kính] và tường dựng, đổ [ô, có hay không]: mốc lưu ghi nhật ký này thay cho cả bản đồ (app/checkpoint.js) */
    this.log = [];
    ((this.version = 0), (this.grids = Oh.map(() => new Uint8Array(i))));
    let r = new Uint8Array(i),
      o = new Uint8Array(i);
    for (let d = 0; d < i; d++) {
      let f = ui[this.code[d]];
      ((o[d] = f.walk ? 0 : 1), (r[d] = f.walk || this.code[d] === re.ROCK ? 0 : 1));
    }
    let a = cm(o, e, n),
      c = cm(r, e, n);
    Oh.forEach((d, f) => {
      let x = d.crush ? c : a,
        g = d.crush ? r : o,
        m = this.grids[f];
      for (let y = 0; y < i; y++)
        m[y] =
          !g[y] && (!d.need || x[y] >= d.need) && !(d.noAcid && this.code[y] === re.ACID) ? 1 : 0;
    });
    let l = new Uint8Array(i),
      u = t.bases[0],
      h = [this.cell(u.x, u.z)];
    l[h[0]] = 1;
    let p = (d) => ui[this.code[d]].walk || this.code[d] === re.ROCK;
    for (; h.length;) {
      let d = h.pop(),
        f = d % e,
        x = (d / e) | 0;
      for (let g = 0; g < 4; g++) {
        let m = f + om[g],
          y = x + am[g];
        if (m < 0 || y < 0 || m >= e || y >= n) continue;
        let b = y * e + m;
        !l[b] && p(b) && ((l[b] = 1), h.push(b));
      }
    }
    for (let d = 0; d < i; d++) if (!l[d]) for (let f of this.grids) f[d] = 0;
    ((this.walk = this.grids[0]),
      (this.sealed = l),
      (this.CW = Math.ceil(e / xn)),
      (this.CH = Math.ceil(n / xn)),
      (this.coarse = Oh.map(() => new Uint8Array(this.CW * this.CH))),
      (this.coarseCost = new Float32Array(this.CW * this.CH)),
      this.shrink(0, 0, e, n),
      (this.losTop = this.heights(t)));
  }
  shrink(t, e, n, i) {
    let r = this.W,
      o = this.H,
      a = this.CW;
    for (let c = Math.max(0, (e / xn) | 0); c < Math.min(this.CH, Math.ceil(i / xn)); c++)
      for (let l = Math.max(0, (t / xn) | 0); l < Math.min(a, Math.ceil(n / xn)); l++) {
        let u = c * a + l,
          h = 0,
          p = 0;
        for (let d = 0; d < this.grids.length; d++) {
          let f = 0;
          for (let x = 0; x < xn; x++)
            for (let g = 0; g < xn; g++) {
              let m = l * xn + g,
                y = c * xn + x;
              m < r &&
                y < o &&
                this.grids[d][y * r + m] &&
                (f++, d || ((h += yw[this.code[y * r + m]]), p++));
            }
          this.coarse[d][u] = f >= xn * xn - 1 ? 1 : 0;
        }
        this.coarseCost[u] = p ? h / p : 1;
      }
  }
  heights(t) {
    let e = this.W,
      n = this.H,
      i = this.N,
      r = new Int8Array(i).fill(-128),
      o = new Uint8Array(i);
    for (let c = 0; c < i; c++) o[c] = this.code[c] !== re.CLIFF;
    let a = cm(o, e, n);
    for (let c = 0; c < n; c++)
      for (let l = 0; l < e; l++) {
        let u = c * e + l;
        if (this.code[u] === re.WRECK) {
          r[u] = 8;
          continue;
        }
        if (this.code[u] !== re.CLIFF) continue;
        let h = !1;
        for (let p = -4; p <= 4 && !h; p += 2)
          for (let d = -4; d <= 4; d += 2) {
            let f = l + d,
              x = c + p;
            if (
              f >= 0 &&
              x >= 0 &&
              f < e &&
              x < n &&
              (this.code[x * e + f] === re.HIGH || this.code[x * e + f] === re.RAMP)
            ) {
              h = !0;
              break;
            }
          }
        r[u] = h ? -128 : Math.round(7 + 2 * Math.min(6, Math.max(0, a[u])));
      }
    return r;
  }
  cell(t, e) {
    let n = t < 0 ? 0 : t >= this.W ? this.W - 1 : t | 0;
    return (e < 0 ? 0 : e >= this.H ? this.H - 1 : e | 0) * this.W + n;
  }
  codeAt(t, e) {
    return this.code[this.cell(t, e)];
  }
  ok(t, e, n = 0) {
    return (
      t >= 0 &&
      e >= 0 &&
      t < this.W &&
      e < this.H &&
      this.grids[n][(e | 0) * this.W + (t | 0)] === 1
    );
  }
  slow(t, e) {
    let n = ui[this.codeAt(t, e)],
      i = this.terrain && this.terrain.dent(t, e) < -1 ? 0.65 : 1;
    return Math.max(0.4, (n.speed || 1) * i);
  }
  crush(t, e, n) {
    let i = this.W,
      r = this.H,
      o = [];
    for (let u = Math.max(0, (e - n) | 0); u <= Math.min(r - 1, (e + n) | 0); u++)
      for (let h = Math.max(0, (t - n) | 0); h <= Math.min(i - 1, (t + n) | 0); h++) {
        let p = u * i + h;
        this.code[p] !== re.ROCK ||
          Math.hypot(h + 0.5 - t, u + 0.5 - e) > n ||
          ((this.code[p] = re.GROUND), this.sealed[p] && (this.grids[0][p] = 1), o.push(p));
      }
    if (!o.length) return o;
    this.log.push([t, e, n]);
    this.version++;
    let a = this.grids[1],
      c = Oh[1].need + 0.5,
      l = Math.ceil(c);
    for (let u = Math.max(l, (e - n - l) | 0); u <= Math.min(r - 1 - l, (e + n + l) | 0); u++)
      for (let h = Math.max(l, (t - n - l) | 0); h <= Math.min(i - 1 - l, (t + n + l) | 0); h++) {
        let p = u * i + h;
        if (!this.grids[0][p]) continue;
        let d = 1;
        for (let f = -l; f <= l && d; f++)
          for (let x = -l; x <= l; x++)
            if (x * x + f * f < c * c && !ui[this.code[p + f * i + x]].walk) {
              d = 0;
              break;
            }
        a[p] = d;
      }
    return (this.shrink(t - n - l, e - n - l, t + n + l + 1, e + n + l + 1), o);
  }
  block(t, e) {
    let n = this.W,
      i = this.H;
    this.log.push([t, e]);
    ((this.blocked ||= new Uint8Array(this.N)), (this.losTop0 ||= this.losTop.slice()));
    let r = n,
      o = 0,
      a = i,
      c = 0;
    for (let u of t) {
      ((this.blocked[u] = Math.max(0, this.blocked[u] + (e ? 1 : -1))),
        (this.losTop[u] = this.blocked[u] ? 12 : this.losTop0[u]));
      let h = u % n,
        p = (u / n) | 0;
      ((r = Math.min(r, h)), (o = Math.max(o, h)), (a = Math.min(a, p)), (c = Math.max(c, p)));
    }
    let l = 11;
    ((r = Math.max(0, r - l)),
      (o = Math.min(n - 1, o + l)),
      (a = Math.max(0, a - l)),
      (c = Math.min(i - 1, c + l)),
      Oh.forEach((u, h) => {
        let p = this.grids[h],
          d = u.need ? u.need + 0.5 : 0,
          f = Math.ceil(d),
          x = (g, m) => {
            if (g < 0 || m < 0 || g >= n || m >= i) return !0;
            let y = m * n + g,
              b = this.code[y];
            return this.blocked[y] > 0 || !(ui[b].walk || (u.crush && b === re.ROCK));
          };
        for (let g = a; g <= c; g++)
          for (let m = r; m <= o; m++) {
            let y = g * n + m,
              b = this.sealed[y] && !x(m, g) && !(u.noAcid && this.code[y] === re.ACID) ? 1 : 0;
            for (let w = -f; w <= f && b; w++)
              for (let k = -f; k <= f; k++)
                if (k * k + w * w < d * d && x(m + k, g + w)) {
                  b = 0;
                  break;
                }
            p[y] = b;
          }
      }),
      this.shrink(r, a, o + 1, c + 1),
      this.version++);
  }
  line(t, e, n, i, r = 0) {
    let o = Math.hypot(n - t, i - e),
      a = Math.ceil(o / 0.7),
      c = this.grids[r];
    for (let l = 1; l <= a; l++) {
      let u = t + ((n - t) * l) / a,
        h = e + ((i - e) * l) / a;
      if (u < 0 || h < 0 || u >= this.W || h >= this.H || !c[(h | 0) * this.W + (u | 0)]) return !1;
    }
    return !0;
  }
  nearestOk(t, e, n = 0, i = 24) {
    if (this.ok(t, e, n)) return [t, e];
    for (let r = 1; r < i; r++)
      for (let o = 0; o < 8 * r; o++) {
        let a = (o / (8 * r)) * Math.PI * 2,
          c = t + Math.cos(a) * r,
          l = e + Math.sin(a) * r;
        if (this.ok(c, l, n)) return [(c | 0) + 0.5, (l | 0) + 0.5];
      }
    return null;
  }
  node(t, e) {
    let n = t < 0 ? 0 : t >= this.W ? this.CW - 1 : (t / xn) | 0;
    return (e < 0 ? 0 : e >= this.H ? this.CH - 1 : (e / xn) | 0) * this.CW + n;
  }
  local(t, e, n) {
    let i = (e < 0 ? 0 : e >= this.W ? this.CW - 1 : (e / xn) | 0) - t.i0;
    return i < 0 || i >= t.w
      ? -1
      : (n < 0 ? 0 : n >= this.H ? this.CH - 1 : (n / xn) | 0) * t.w + i;
  }
  has(t, e, n) {
    let i = this.local(t, e, n);
    return i >= 0 && t.dir[i] >= 0;
  }
  distAt(t, e, n) {
    let i = this.local(t, e, n);
    if (i < 0) return Zs;
    let r = t.dist[i];
    return r === 65535 ? Zs : r;
  }
  flow(t, e, n = {}) {
    let { stop: i = null, maxDist: r = 1 / 0 } = n,
      { x0: o = null, x1: a = null } = n;
    o === null &&
      (r < 1 / 0
        ? ((o = t - r - 30), (a = t + r + 30))
        : i && i.length
          ? ((o = Math.min(t, ...i.map((l) => l[0])) - 150),
            (a = Math.max(t, ...i.map((l) => l[0])) + 150))
          : ((o = 0), (a = this.W)));
    let c = this.run(t, e, o, a, n);
    return i && r === 1 / 0 && c.w < this.CW && i.some(([l, u]) => this.distAt(c, l, u) >= Zs)
      ? this.run(t, e, 0, this.W, n)
      : c;
  }
  run(t, e, n, i, o) {
    let J = new FlowJob(this, t, e, n, i, o, (this.flowMem ||= flowMem(this)));
    J.go(1 / 0);
    return J.result();
  }
  /* như flow() nhưng tính dần: gọi go(số nút) nhiều lần, xong thì result(). Dùng bộ nhớ riêng nên không đụng các lần tìm đường tức thời */
  flowJob(t, e, n) {
    return new FlowJob(this, t, e, n.x0, n.x1, n, (this.jobMem ||= flowMem(this)));
  }
  /* như steer nhưng nhớ điểm ngắm (tới 8 ô phía trước) trong 0,12–0,18 giây: mỗi con không phải dò lại đường ở mọi bước, vẫn luôn quay về đúng điểm đó */
  steerKeep(F, u, now) {
    let x = u.x,
      z = u.z;
    if (u.skF === F && u.skT > now) {
      let a = u.skX - x,
        b = u.skZ - z,
        d = Math.sqrt(a * a + b * b);
      if (d > 1.7) return [a / d, b / d];
    }
    let D = this.steer(F, x, z);
    if (D && this.aimX !== null) {
      u.skF = F;
      u.skT = now + 0.12 + (u.id % 4) * 0.02;
      u.skX = this.aimX;
      u.skZ = this.aimZ;
    } else u.skF = null;
    return D;
  }
  /* điểm ngắm trong một ô thô (2 × 2 ô): tâm ô. Ô thô vẫn tính là đi được khi một trong bốn góc là đá, và khi đó tâm nằm đúng trên
     mép đá: con quái trượt dần tới đúng đường thẳng ấy rồi chỉ còn đâm ngang vào đá. Vậy nên lùi nửa ô về góc đối diện */
  aimIn(t, d) {
    let X = (t.i0 + (d % t.w)) * xn,
      Z = ((d / t.w) | 0) * xn,
      G = this.grids[t.cls || 0],
      q = Z * this.W + X,
      a = G[q],
      b = G[q + 1],
      c = G[q + this.W],
      e = G[q + this.W + 1];
    return a + b + c + e === 3 ? [X + (a && c ? 0.5 : 1.5), Z + (a && b ? 0.5 : 1.5)] : [X + xn / 2, Z + xn / 2];
  }
  steer(t, e, n) {
    this.aimX = null;
    let i = t.w,
      r = (d) => this.aimIn(t, d),
      o = (d) => (t.dir[d] < 0 ? -1 : d + am[t.dir[d]] * i + om[t.dir[d]]),
      a = this.local(t, e, n);
    if (a < 0) return [e < t.i0 * xn ? 1 : -1, 0];
    if (t.dir[a] < 0) {
      /* đang ở ô không có trong bảng (sát vách, thân không vừa): ưu tiên ô đi thẳng tới được với cỡ thân mình, rồi tới ô lách
         người ra được, cuối cùng mới là ô gần đích nhất dù khuất sau đá */
      let d = -1,
        f = Zs,
        x = -1,
        g = Zs,
        s0 = -1,
        sf = Zs;
      for (let m = 2; m <= 12; m += 2)
        for (let y = 0; y < 16; y++) {
          let b = (y / 16) * Math.PI * 2,
            w = this.local(t, e + Math.cos(b) * m, n + Math.sin(b) * m);
          if (w < 0 || t.dist[w] === 65535) continue;
          let k = t.dist[w] + m * 5;
          (k < g && ((g = k), (x = w)),
            k < f && this.line(e, n, ...r(w), t.cls) && ((f = k), (d = w)),
            t.cls && k < sf && this.line(e, n, ...r(w), 0) && ((sf = k), (s0 = w)));
        }
      if ((d < 0 && (d = s0 < 0 ? x : s0), d < 0)) return null;
      a = d;
    } else {
      let own = a;
      a = o(a);
      let see = this.line(e, n, ...r(a), t.cls);
      if (!see) {
        /* ô kế tiếp khuất sau mép đá (thường là khi đường đi chéo qua một góc): sang ô kề nào nhìn thấy được và gần đích hơn ô đang
           đứng, nhờ vậy luôn tiến chứ không nhích ra lùi vào. Không có ô nào thì về giữa ô của mình trước */
        let cx = own % i,
          cz = (own / i) | 0,
          bd = t.dist[own],
          best = -1;
        for (let q = 0; q < 8; q++) {
          let X = cx + om[q],
            Z = cz + am[q],
            w = Z * i + X;
          if (X < 0 || X >= i || Z < 0 || Z >= this.CH || t.dir[w] < 0 || t.dist[w] >= bd || !this.line(e, n, ...r(w), t.cls)) continue;
          bd = t.dist[w];
          best = w;
        }
        if (best >= 0) (a = best), (see = !0);
        else {
          let [x, g] = r(own);
          Math.hypot(x - e, g - n) > 0.35 && (a = own);
        }
      }
      for (let d = 0; d < 3 && see; d++) {
        let f = o(a);
        if (f < 0) break;
        let [x, g] = r(f);
        if (!this.line(e, n, x, g, t.cls)) break;
        a = f;
      }
    }
    let [c, l] = r(a),
      u = c - e,
      h = l - n,
      p = Math.hypot(u, h);
    this.aimX = c;
    this.aimZ = l;
    return p < 0.001 ? null : [u / p, h / p];
  }
  clearShot(t, e, n, i, r, o) {
    let a = Math.hypot(i - t, r - e),
      c = Math.ceil(a / 2.5),
      l = this.terrain,
      u = Math.max(l.at(t, e), l.at(i, r)) + 0.8;
    for (let h = 1; h < c; h++) {
      let p = h / c,
        d = t + (i - t) * p,
        f = e + (r - e) * p,
        x = n + (o - n) * p;
      if ((h * a) / c < 2 || (1 - p) * a < 2) continue;
      let g = this.cell(d, f);
      if (this.losTop[g] > x) return !1;
      let m = l.at(d, f);
      if (m > x + 0.3 && m > u) return !1;
    }
    return !0;
  }
  covered(t, e, n, i) {
    let r = Math.hypot(n - t, i - e);
    if (r < 6) return !1;
    for (let o = 0.5; o <= 6; o += 1)
      if (this.codeAt(n + ((t - n) / r) * o, i + ((e - i) / r) * o) === re.RUINS) return !0;
    return !1;
  }
};
function ox(s, t, e, n, i) {
  let r = Math.ceil(s / e) + 2,
    o = Math.ceil(t / e) + 2,
    a = new Float32Array(r * o),
    c = i % 2147483647 || 7;
  for (let u = 0; u < a.length; u++) ((c = (c * 16807) % 2147483647), (a[u] = c / 2147483647));
  let l = new Float32Array(s * t);
  for (let u = 0; u < t; u++)
    for (let h = 0; h < s; h++) {
      let p = h / e,
        d = u / e,
        f = p | 0,
        x = d | 0,
        g = p - f,
        m = d - x,
        y = x * r + f;
      l[u * s + h] =
        1 +
        n *
          ((a[y] * (1 - g) + a[y + 1] * g) * (1 - m) + (a[y + r] * (1 - g) + a[y + r + 1] * g) * m);
    }
  return l;
}
