/**
 * Thời tiết: bảng thiên tai (mưa axit, sương mù, bão điện từ...) và lớp xử lý thời tiết.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var eo = Math.hypot;
var zw = Math.PI * 2;
var ks = {
  W01: {
    name: "Sương mù tinh thể",
    icon: "🌫",
    from: 2,
    warn: 12,
    dur: [45, 60],
    color: "#8a7ad8",
    tip: "Tầm nhìn giảm 45%.",
  },
  W02: {
    name: "Mưa axit ăn mòn",
    icon: "☣",
    from: 4,
    warn: 15,
    dur: [35, 45],
    color: "#9dff6a",
    tip: "Quân và nhà mất máu dần, mỏng giáp.",
  },
  W03: {
    name: "Mưa lớn, bùn lầy",
    icon: "🌧",
    from: 3,
    warn: 12,
    dur: [45, 65],
    color: "#6aa8ff",
    tip: "Đi chậm, khai thác giảm. Đứng trên lối đất, cao điểm.",
  },
  W04: {
    name: "Bão tro, gió ngang",
    icon: "🌪",
    from: 6,
    warn: 15,
    dur: [40, 60],
    color: "#c89a6a",
    tip: "Tầm nhìn giảm, đạn pháo lệch gió.",
  },
  W05: {
    name: "Bão điện từ Ion",
    icon: "⚡",
    from: 8,
    warn: 20,
    dur: [35, 45],
    color: "#6affff",
    tip: "Trụ súng hồi chậm, xung nhiễu 2 giây.",
  },
  W06: {
    name: "Giông sét tinh thể",
    icon: "🌩",
    from: 11,
    warn: 18,
    dur: [35, 50],
    color: "#d8c8ff",
    tip: "Tránh vòng cảnh báo sét.",
  },
  W07: {
    name: "Sóng nhiệt núi lửa",
    icon: "♨",
    from: 7,
    warn: 15,
    dur: [45, 60],
    color: "#ff9a4a",
    tip: "Xe và trụ bắn chậm, lính đi chậm.",
  },
  W08: {
    name: "Sương bào tử độc",
    icon: "☁",
    from: 10,
    warn: 18,
    dur: [35, 50],
    color: "#b8e04a",
    tip: "Đám độc trôi theo gió hại bộ binh.",
  },
};
var Mf = {};
var Rw = { off: 0, easy: 0.6, normal: 1, hard: 1.25 };
var Cw = (s) =>
  s <= 1
    ? 0
    : s <= 4
      ? 0.4
      : s === 5
        ? 0.25
        : s <= 9
          ? 0.6
          : s === 10
            ? 0.4
            : s <= 14
              ? 0.75
              : s === 15
                ? 0.5
                : s <= 19
                  ? 0.85
                  : 0.6;
var Pw = new Set(["xa_thu", "ban_tia", "ong_phong", "cong_binh", "chinh_uy"]);
var no = (s) => !s.build && Pw.has(s.type);
var _f = class {
  constructor(t, e, n = "normal") {
    ((this.g = t), (this.level = n), (this.k = Rw[n] ?? 1));
    /* số ngẫu nhiên riêng của thời tiết: giữ hạt giống trong đối tượng để mốc lưu ghi lại được */
    this.seed = (e * 2654435761 + 97) >>> 0;
    ((this.now = null),
      (this.queue = []),
      (this.history = []),
      (this.strikes = []),
      (this.clouds = []),
      (this.tick = 0));
  }
  rnd() {
    let r = (this.seed = (this.seed + 1831565813) >>> 0);
    return (
      (r = Math.imul(r ^ (r >>> 15), r | 1)),
      (r ^= r + Math.imul(r ^ (r >>> 7), r | 61)),
      ((r ^ (r >>> 14)) >>> 0) / 4294967296
    );
  }
  get id() {
    return this.now?.phase === "active" ? this.now.id : null;
  }
  onWave(t) {
    if (!this.k || this.rnd() >= Cw(t)) {
      this.history.push(null);
      return;
    }
    let e = Object.keys(ks).filter((l) => t >= ks[l].from);
    t === 5
      ? (e = e.filter((l) => l === "W01" || l === "W03"))
      : t === 10 || t === 15
        ? (e = e.filter((l) => l !== "W05" && l !== "W06"))
        : t === 20 && (e = e.filter((l) => l !== "W06"));
    let [n, i] = [this.history.at(-1), this.history.at(-2)];
    if ((n && n === i && (e = e.filter((l) => l !== n)), !e.length)) return;
    let r = e.map((l) => 1 + Math.max(0, 3 - (t - ks[l].from)) * 0.5),
      o = this.rnd() * r.reduce((l, u) => l + u, 0),
      a = 0;
    for (; o > r[a];) o -= r[a++];
    let c = e[a];
    if (
      (this.history.push(c),
      this.queue.push({ id: c, at: this.g.time + 6 + this.rnd() * 14 }),
      t >= 16 && this.rnd() < 0.4)
    ) {
      let l = e.filter((u) => u !== c);
      l.length && this.queue.push({ id: l[(this.rnd() * l.length) | 0], at: 0, after: !0 });
    }
  }
  start(t) {
    let e = ks[t],
      n = this.rnd() * zw;
    ((this.now = {
      id: t,
      phase: "warn",
      t: e.warn,
      dur: e.dur[0] + this.rnd() * (e.dur[1] - e.dur[0]),
      wind: [Math.cos(n), Math.sin(n)],
      next: 4,
      pulse: 12,
      rods: {},
    }),
      (this.strikes.length = 0),
      (this.clouds.length = 0),
      this.g.events.push({
        k: "weather",
        phase: "warn",
        id: t,
        name: e.name,
        warn: e.warn,
        tip: e.tip,
      }));
  }
  activate() {
    let t = this.g,
      e = this.now,
      n = ks[e.id];
    ((e.phase = "active"),
      (e.t = e.dur),
      t.events.push({ k: "weather", phase: "active", id: e.id, name: n.name }));
    let i = t.bases.map((r) => ({ x: r.x + kn + 48, z: r.z }));
    if (e.id === "W02")
      for (let r of i) {
        let o = r.x + this.rnd() * 70,
          a = r.z + (this.rnd() - 0.5) * 60;
        t.hazards.push({
          x: o,
          z: a,
          r: 9,
          t: 0,
          dur: e.dur + 15,
          dps: 0,
          pct: 0.004 * this.k,
          kind: "acid",
          rain: !0,
        });
      }
    if (e.id === "W08")
      for (let r = 0; r < 9; r++) {
        let o = i[r % i.length];
        this.clouds.push({
          x: o.x + (this.rnd() - 0.3) * 260 - e.wind[0] * 50,
          z: o.z + (this.rnd() - 0.5) * 140 - e.wind[1] * 50,
          r: 28 + this.rnd() * 22,
        });
      }
  }
  end() {
    let t = this.now;
    ((t.phase = "recover"),
      (t.t = 10 + this.rnd() * 10),
      (this.strikes.length = 0),
      (this.clouds.length = 0),
      this.g.events.push({ k: "weather", phase: "end", id: t.id, name: ks[t.id].name }));
  }
  step(t) {
    if (!this.k) return;
    let e = this.g,
      n = this.now;
    if (n) {
      if (((n.t -= t), n.t <= 0))
        if (n.phase === "warn") this.activate();
        else if (n.phase === "active") this.end();
        else {
          this.now = null;
          let i = this.queue[0];
          i?.after && (i.at = e.time + 25);
        }
    } else {
      let i = this.queue[0];
      i && !i.after && e.time >= i.at
        ? (this.queue.shift(), this.start(i.id))
        : i?.after && e.time >= i.at && i.at && (this.queue.shift(), this.start(i.id));
    }
    if (((this.tick += t), this.tick >= 0.5)) {
      let i = this.tick;
      ((this.tick = 0), this.apply(i));
    }
    if (
      (this.id === "W06" && this.stepLightning(t),
      this.id === "W05" &&
        ((n.pulse -= t),
        n.pulse <= 0 &&
          !this.bossNear() &&
          ((n.pulse = 12), (n.emp = 2), e.events.push({ k: "emp" })),
        n.emp > 0 && (n.emp -= t)),
      this.id === "W08")
    )
      for (let i of this.clouds)
        ((i.x += n.wind[0] * 2 * t),
          (i.z += n.wind[1] * 2 * t),
          i.z < -40 ? (i.z += e.map.H + 80) : i.z > e.map.H + 40 && (i.z -= e.map.H + 80));
  }
  bossNear() {
    let t = this.g;
    return (
      t.bossWait.some((e) => Math.abs(e.t - t.time) < 12) ||
      t.mons.some((e) => t.mon[e.type].boss && t.time - (e.bornAt ?? -99) < 12)
    );
  }
  stepLightning(t) {
    let e = this.g,
      n = this.now;
    for (let o of this.strikes) o.t -= t;
    let i = this.strikes.filter((o) => o.t <= 0);
    i.length && (this.strikes = this.strikes.filter((o) => o.t > 0));
    for (let o of i) this.flash(o);
    if (((n.next -= t), n.next > 0 || n.t < 4 || this.bossNear())) return;
    n.next = 8 + this.rnd() * 4;
    let r = [];
    for (let o of e.defs) {
      if (o.hp <= 0 || o.lc) continue;
      let a = (no(o) ? 1 : 3) * (e.map.codeAt(o.x, o.z) === 8 ? 2.5 : 1);
      r.push([o.x, o.z, a]);
    }
    for (let o of e.works) o.hp > 0 && r.push([o.x, o.z, 2]);
    for (let o = 0; o < 2; o++) {
      let a = 0;
      for (let p of r) a += p[2];
      if (!a) break;
      let c = this.rnd() * a,
        l = 0;
      for (; c > r[l][2];) c -= r[l++][2];
      let [u, h] = r.splice(l, 1)[0];
      e.bases.some((p) => eo(p.x - u, p.z - h) < e.baseR) ||
        this.strikes.some((p) => eo(p.x - u, p.z - h) < 20) ||
        (n.last || []).some((p) => e.time - p.at < 12 && eo(p.x - u, p.z - h) < 16) ||
        this.strikes.push({
          x: u + (this.rnd() - 0.5) * 6,
          z: h + (this.rnd() - 0.5) * 6,
          r: 8,
          t: 3,
          dur: 3,
        });
    }
  }
  flash(t) {
    let e = this.g,
      n = this.now;
    (n.last ||= []).push({ x: t.x, z: t.z, at: e.time });
    let i = this.protector("thu_loi", t.x, t.z);
    if (i && (n.rods[i.id] || 0) < 3) {
      ((n.rods[i.id] = (n.rods[i.id] || 0) + 1),
        e.events.push({ k: "lightning", x: i.x, z: i.z, r: 4, rod: !0 }));
      return;
    }
    let r = e.adapt("E06"),
      o = [0, 0.4, 0.65][r] || 0;
    for (let a of e.defs)
      a.hp > 0 &&
        !a.lc &&
        eo(a.x - t.x, a.z - t.z) - a.r * 0.5 < t.r &&
        ((a.hp -= Math.min(2500, a.max * (no(a) ? 0.12 : 0.08)) * this.k * (1 - o)),
        (a.hit = 0.25),
        (a.jamT = Math.max(a.jamT || 0, r ? 0.75 : 1.5)));
    for (let a of e.works)
      a.hp > 0 &&
        eo(a.x - t.x, a.z - t.z) - a.r * 0.5 < t.r &&
        ((a.hp -= Math.min(2500, a.max * 0.08) * this.k * (1 - o)),
        (a.hit = 0.25),
        (a.disarm = Math.max(a.disarm || 0, r ? 0.75 : 1.5)));
    (e.mhash.each(t.x, t.z, t.r + 8, (a) => {
      eo(a.x - t.x, a.z - t.z) - a.r * 0.5 < t.r && e.damage(a, Math.min(250, a.max * 0.012));
    }),
      e.events.push({ k: "lightning", x: t.x, z: t.z, r: t.r }));
  }
  apply(t) {
    let e = this.g,
      n = this.id;
    for (let i of e.defs) {
      /* trong lô cốt là có mái che */
      if (i.lc) continue;
      if (n === "W02") {
        let r = this.resist(i.x, i.z, "mai_che", 0.8, [0, 0.5, 0.75][e.adapt("E02")]);
        i.hp -= i.max * (no(i) ? 0.004 : 0.0015) * this.k * r * t;
        let o = this.protector("mai_che", i.x, i.z) ? 0.5 : 1;
        i.rust = Math.min(
          0.18,
          (i.rust || 0) + (0.03 / 5) * t * this.k * o * (1 - [0, 0.5, 0.75][e.adapt("E02")])
        );
      } else i.rust > 0 && (i.rust = Math.max(0, i.rust - (0.03 / 5) * t));
      n === "W08" &&
        no(i) &&
        this.inCloud(i.x, i.z) &&
        (i.hp -=
          i.max *
          0.003 *
          this.k *
          this.resist(i.x, i.z, "loc_khi", 0.8, [0, 0.8, 0.9][e.adapt("E08")]) *
          t);
    }
    if (n === "W02")
      for (let i of e.works)
        i.hp -=
          i.max *
          0.0015 *
          this.k *
          this.resist(i.x, i.z, "mai_che", 0.8, [0, 0.5, 0.75][e.adapt("E02")]) *
          t;
  }
  inCloud(t, e) {
    return this.clouds.some((n) => eo(n.x - t, n.z - e) < n.r);
  }
  protector(t, e, n) {
    let i = Mf[t];
    for (let r of this.g.works)
      if (
        !(r.prog < 1 || r.hp <= 0 || (r.type !== t && !r.mods?.includes(t))) &&
        eo(r.x - e, r.z - n) <= i
      )
        return r;
    return null;
  }
  resist(t, e, n, i, r = 0) {
    return Math.max(0.1, (1 - (n && this.protector(n, t, e) ? i : 0)) * (1 - (r || 0)));
  }
  sightK(t) {
    let e = this.id;
    if (!e) return 1;
    let n = this.g;
    if (e === "W01") {
      let i = t.type === "quan_sat" ? 0.3 : 0.45;
      return (
        this.protector("radar", t.x, t.z) && (i = Math.min(i, 0.15)),
        1 - i * this.k * (1 - [0, 0.4, 0.7][n.adapt("E01")])
      );
    }
    return e === "W04"
      ? 1 - 0.25 * this.k
      : e === "W05" && t.type === "quan_sat"
        ? 1 - 0.6 * this.k * this.resist(t.x, t.z, "cach_ly", 0.5, [0, 0.5, 0.75][n.adapt("E05")])
        : e === "W08" && this.inCloud(t.x, t.z)
          ? 1 -
            (no(t) ? 0.2 : 0.1) *
              this.k *
              this.resist(t.x, t.z, "loc_khi", 0.8, [0, 0.8, 0.9][n.adapt("E08")])
          : 1;
  }
  speedK(t, e = no(t)) {
    let n = this.id;
    if (!n) return 1;
    let i = this.g;
    if (n === "W03") {
      let r = i.map.codeAt(t.x, t.z),
        o = r === 7 || r === 8,
        a = 1 - [0, 0.5, 0.75][i.adapt("E03")],
        c = o ? (e ? 0.05 : 0.1) : e ? 0.15 : 0.3;
      return (r === 3 && (c = 1 - (1 - c) * 0.8), Math.max(0.2, 1 - c * this.k * a));
    }
    return n === "W07" && e
      ? 1 - 0.15 * this.k * this.resist(t.x, t.z, "tan_nhiet", 0.5, [0, 0.5, 0.75][i.adapt("E07")])
      : 1;
  }
  get monSpeedK() {
    return this.id === "W03" ? 0.95 : 1;
  }
  rofK(t) {
    let e = this.id;
    if (!e || no(t)) return 1;
    let n = this.g;
    return e === "W07"
      ? 1 - 0.25 * this.k * this.resist(t.x, t.z, "tan_nhiet", 0.5, [0, 0.5, 0.75][n.adapt("E07")])
      : e === "W05" && t.build
        ? 1 /
          (1 + 0.5 * this.k * this.resist(t.x, t.z, "cach_ly", 0.5, [0, 0.5, 0.75][n.adapt("E05")]))
        : 1;
  }
  jammed(t) {
    return (
      this.now?.emp > 0 &&
      (t.build || t.type === "phong_khong" || t.type === "ten_lua") &&
      this.g.adapt("E05") < 2 &&
      !this.protector("cach_ly", t.x, t.z)
    );
  }
  heat(t, e, n) {
    if (this.id !== "W07" || no(t) || !this.g.nearLava(t.x, t.z)) return ((t.heat = 0), !1);
    if (t.cool > 0) return ((t.cool -= n), !0);
    t.heat = Math.max(0, (t.heat || 0) + (e ? n : -n));
    let i = [8, 12, 16][this.g.adapt("E07")];
    return t.heat >= i
      ? ((t.heat = 0), (t.cool = this.protector("tan_nhiet", t.x, t.z) ? 1.5 : 3), !0)
      : !1;
  }
  directK(t, e) {
    return this.id === "W04" && e >= 20
      ? 1 - 0.15 * this.k * (1 - [0, 0.25, 0.5][this.g.adapt("E04")])
      : 1;
  }
  drift(t, e, n, i = !0) {
    if (this.id !== "W04") return [t, e];
    let r = i ? 6 * this.k * (1 - [0, 0.75, 0.9][this.g.adapt("E04")]) : 1,
      o = r * Math.min(1, n / 120),
      [a, c] = this.now.wind;
    return [t + a * o, e + c * o];
  }
  healK(t) {
    return this.id === "W07"
      ? 1 -
          0.3 *
            this.k *
            this.resist(t.x, t.z, "tan_nhiet", 0.5, [0, 0.5, 0.75][this.g.adapt("E07")])
      : this.id === "W08" && this.inCloud(t.x, t.z)
        ? 1 -
          0.3 * this.k * this.resist(t.x, t.z, "loc_khi", 0.5, [0, 0.4, 0.7][this.g.adapt("E08")])
        : 1;
  }
  mineK(t, e, n) {
    return this.id === "W03"
      ? 1 - 0.15 * this.k * (this.protector("mai_che", t, e) ? 0 : 1)
      : this.id === "W05" && n === 2
        ? 1 - 0.25 * this.k * this.resist(t, e, "cach_ly", 0.5, [0, 0.5, 0.75][this.g.adapt("E05")])
        : 1;
  }
  get dropDelay() {
    return this.id === "W05" ? 5 * this.k * (1 - [0, 0.5, 0.75][this.g.adapt("E05")]) : 0;
  }
};
