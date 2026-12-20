/**
 * LỚP MÔ PHỎNG CHÍNH (Ki): trận đấu, đợt quái, tài nguyên, căn cứ, quân, công trình, thiên tai, rải thảm, pháo kích...
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Ki = class {
  constructor(
    t,
    e = 10,
    n = 12345,
    { sight: i = !0, weather: r = "off", stock: o = "vua", diff: a = 1, clearOnBoss: CB = !1 } = {}
  ) {
    ((this.clearOnBoss = CB),
      (this.clearNow = !1),
      (this.diff = a),
      (this.stockFull = Dx[o] || Vw),
      (this.data = t),
      (this.map = new xf(t)),
      (this.total = e),
      (this.terrain = this.map.terrain = new gf(t)),
      (this.needSight = i),
      (this.version = 3),
      (this.seed = n % 2147483647 || 1),
      (this.res = [...Qw]),
      (this.time = 0),
      (this.wave = 0),
      (this.timeToWave = tS),
      (this.warned = !1),
      (this.state = "play"),
      (this.queue = []),
      (this.defs = []),
      (this.mons = []),
      (this.pods = []),
      (this.shells = []),
      (this.events = []),
      (this.fires = []),
      (this.fireT = 0),
      (this.strike = { charges: ao, t: 0 }),
      (this.carpet = { charges: 1, t: 0, run: null }),
      (this.strikes = []),
      (this.tele = []),
      (this.hazards = []),
      (this.gravity = []),
      (this.walls = []),
      (this.raised = []),
      (this.bossWait = []),
      (this.tier = 1),
      (this.bossKills = 0),
      (this.hazT = 0),
      (this.mon = Nt),
      (this.baseR = kn),
      (this.turn = Zn),
      (this.heads = new Map()),
      (this.cmdT = 0),
      (this.weather = new _f(this, n, r)),
      (this.works = []),
      (this.zones = []),
      (this.up = { dmg: 0, hp: 0, spd: 0 }),
      (this.tech = { chay: !1, hat_nhan: !1 }),
      (this.warhead = ""),
      (this.logiLv = {}),
      (this.job = null),
      (this.lab = []),
      (this.domes = []),
      (this.bossHit = !1),
      (this.stored = []),
      (this.rising = []),
      (this.packCd = 0),
      (this.nextId = 1),
      (this.kills = 0),
      (this.lost = 0),
      (this.points = (t.points || t.bases).map((c, l) => ({
        x: c.x,
        z: c.z,
        res: c.res ?? l,
        zone: c.zone ?? 0,
      }))),
      (this.sectors = t.zones ? t.zones.map((c) => ({ ...c, left: [...this.stockFull] })) : null),
      (this.bases = t.bases.map((c, l) => ({
        i: l,
        res: l,
        name: c.name,
        color: c.color,
        x: c.x,
        z: c.z,
        hp: Sr,
        max: Sr,
        state: "deployed",
        point: l,
        t: 0,
        yaw: 0,
        dest: null,
        field: null,
        chase: null,
        chaseT: 0,
        alarm: 0,
        launch: null,
        launchCd: 0,
        alt: 0,
        line: -1,
      }))),
      (this.fields = new Map()),
      (this.want = new Set()));
    for (let c of this.bases) this.fields.set(c.i * 100, this.makeField(c.i, 0, 0));
    ((this.altCost = ox(this.map.CW, this.map.CH, 17, 1.3, this.seed + 17)),
      (this.threat = null),
      (this.threatAt = 0),
      (this.prey = null),
      (this.preyAt = 0),
      (this.sightW = Math.ceil(t.w / 6) + 1),
      (this.sightGrid = new Int32Array(this.sightW * (Math.ceil(t.h / 6) + 1))),
      (this.sightStamp = 0),
      (this.sightT = 0),
      (this.seenEver = new Uint8Array(this.sightGrid.length)),
      (this.dhash = new Tf(t.w, t.h, 8)),
      (this.mhash = new Tf(t.w, t.h, 6)));
    for (let c of t.dens || []) {
      let l = this.spawnMon("o_quai", c.x, c.z, this.baseNear(c.z), 1, 1, !1, 0, !0);
      Object.assign(l, { den: c.id, tier: c.tier, last: l.hp, guardT: 2, yaw: 0, known: !1 });
    }
    ((this.mines = (t.mines || []).map((c) => ({ ...c, held: !1 }))),
      (this.caches = (t.caches || []).map((c, l) => ({ ...c, i: l }))),
      (this.siteT = 0));
    for (let c of this.bases) {
      this.dropPod("base", c.x, c.z, 1.6, { base: c.i });
      for (let l = 0; l < 4; l++)
        this.dropPod("xa_thu", c.x + 26 + (l % 2) * 9, c.z - 13.5 + l * 9, 2.4 + l * 0.15);
    }
  }
  rnd() {
    return ((this.seed = (this.seed * 16807) % 2147483647), this.seed / 2147483647);
  }
  level(t, e) {
    return rx(this.terrain.baseAt(t, e));
  }
  baseNear(t) {
    return this.bases.reduce(
      (e, n) => (Math.abs(n.z - t) < Math.abs(this.bases[e].z - t) ? n.i : e),
      0
    );
  }
  denAt(t) {
    return this.mons.find((e) => e.den === t && e.hp > 0);
  }
  explored(t, e) {
    return this.seenEver[((e / 6) | 0) * this.sightW + ((t / 6) | 0)] === 1;
  }
  nearDen(t, e) {
    return this.mons.some((n) => n.den && n.hp > 0 && At(n.x - t, n.z - e) < Hw);
  }
  foes() {
    let t = 0;
    for (let e of this.mons) !e.den && !Nt[e.type].static && t++;
    return t;
  }
  sectorOf(t) {
    if (!this.sectors) return -1;
    let e = this.sectors.findIndex((n) => t < n.x1);
    return e < 0 ? this.sectors.length - 1 : e;
  }
  stock(t, e) {
    return this.sectors ? this.sectors[this.sectorOf(t)].left[e] : 1 / 0;
  }
  dig(t, e, n) {
    if (!this.sectors) return e;
    let i = this.sectorOf(n),
      r = this.sectors[i],
      o = r.left[t];
    if (o <= 0) return 0;
    let a = Math.min(o, e);
    return (
      (r.left[t] = o - a),
      o > this.stockFull[t] * 0.2 &&
        r.left[t] <= this.stockFull[t] * 0.2 &&
        this.events.push({ k: "low", zone: i, res: t, name: r.name }),
      r.left[t] <= 0 && this.events.push({ k: "dry", zone: i, res: t, name: r.name }),
      a
    );
  }
  income(t) {
    let e = 0;
    for (let n of this.bases)
      n.state === "deployed" &&
        n.point >= 0 &&
        this.points[n.point].res === t &&
        this.stock(n.x, t) > 0 &&
        (e += this.rate(t));
    for (let n of this.mines) n.held && this.stock(n.x, t) > 0 && (e += zx[t]);
    return e;
  }
  stepSites(t) {
    for (let n of this.mines)
      n.held &&
        zx.forEach((i, r) => (this.res[r] += this.dig(r, i * this.mineK(n.x, n.z, r) * t, n.x)));
    if (((this.siteT -= t), this.siteT > 0)) return;
    this.siteT = 0.5;
    let e = (n, i, r, o, a) => {
      let c = !1;
      return (
        n.each(i, r, o, (l) => {
          !c && l.hp > 0 && At(l.x - i, l.z - r) - l.r < o && (!a || a(l)) && (c = !0);
        }),
        c
      );
    };
    for (let n of this.mines) {
      let i = e(this.mhash, n.x, n.z, 16, (r) => !r.den && !(r.alt > 2));
      n.held
        ? i && ((n.held = !1), this.events.push({ k: "minelost", id: n.id, x: n.x, z: n.z }))
        : !i &&
          e(this.dhash, n.x, n.z, 12) &&
          ((n.held = !0), this.events.push({ k: "mine", id: n.id, x: n.x, z: n.z }));
    }
    for (let n of this.caches)
      e(this.dhash, n.x, n.z, 7) &&
        ((n.got = !0),
        jw.forEach((i, r) => (this.res[r] += i)),
        this.events.push({ k: "cache", x: n.x, z: n.z }));
    this.caches.some((n) => n.got) && (this.caches = this.caches.filter((n) => !n.got));
  }
  rangeAt(t, e, n) {
    let i = ee[t] || oe[t];
    return i.range && (!i.kind || iS.has(i.kind))
      ? i.range * rc[this.level(e, n)].range
      : i.range || 0;
  }
  rangeOf(t) {
    return this.rangeAt(t.type, t.x, t.z);
  }
  sightAt(t, e, n) {
    return (
      (t === "base" ? Uw : (ee[t] || oe[t]).sight || Dw) *
      rc[this.level(e, n)].vision *
      (this.map.codeAt(e, n) === re.CRYSTAL ? 0.7 : 1) *
      this.weather.sightK({ type: t, x: e, z: n, build: !!oe[t] }) *
      (t === "phong_khong" && this.tech.phong_khong ? 1.25 : 1)
    );
  }
  adapt(t) {
    return this.tech[t] || 0;
  }
  mineK(t, e, n) {
    let i = this.weather.mineK(t, e, n);
    return i < 1 && this.logiLv.F06 ? 1 - (1 - i) * 0.4 : i;
  }
  mudK(t) {
    let e = this.adapt("E03");
    if (!e || Ko(t)) return 1;
    let n = this.map.slow(t.x, t.z);
    return n < 1 ? (1 - (1 - n) * (1 - [0, 0.5, 0.75][e])) / n : 1;
  }
  nearLava(t, e) {
    for (let n = -24; n <= 24; n += 4)
      for (let i = -24; i <= 24; i += 4)
        if (
          i * i + n * n <= 625 &&
          t + i >= 0 &&
          e + n >= 0 &&
          t + i < this.map.W &&
          e + n < this.map.H &&
          this.map.codeAt(t + i, e + n) === re.LAVA
        )
          return !0;
    return !1;
  }
  addModule(t, e) {
    let n = this.works.find((r) => r.id === t),
      i = oe[e];
    return !n || !i?.shield || (n.type !== "quan_sat" && n.type !== "sua_chua")
      ? "Chỉ gắn được vào trạm quan sát hoặc sửa chữa"
      : n.prog < 1
        ? "Trạm chưa dựng xong"
        : ((n.mods ||= []),
          n.mods.includes(e)
            ? "Trạm đã có module này"
            : n.mods.length >= 2
              ? "Mỗi trạm tối đa 2 module"
              : i.cost.every((r, o) => this.res[o] >= r)
                ? (this.pay(i.cost),
                  n.mods.push(e),
                  this.events.push({ k: "place", x: n.x, z: n.z, r: n.r }),
                  "")
                : "Không đủ tài nguyên");
  }
  eyeY(t, e, n) {
    return this.terrain.at(e, n) + Math.min(8, (ee[t] || oe[t]).h * 0.75);
  }
  monY(t) {
    return this.terrain.at(t.x, t.z) + Nt[t.type].h * 0.6 + (t.alt || 0);
  }
  canSee(t) {
    return !t.under && (!this.needSight || t.seen === !0);
  }
  damage(t, e, n) {
    if (!(t.hp > 0) || t.under) return 0;
    let i = Nt[t.type];
    if (
      (n?.src && (e *= this.bonusK(n.src, t, n.ammo)),
      (i.boss || i.titan) && n?.pct && (e = Math.min(e, t.max * lx * n.pct)),
      i.resist && !n?.pct && (e *= 1 - (t.resist ?? i.resist)),
      n?.direct &&
        n.src &&
        (e *= this.weather.directK(n.src, (ee[n.src.type] || oe[n.src.type])?.range || 0)),
      t.reflect > 0 && n?.direct && n.src && n.src.hp > 0 && this.hurt(n.src, e * 0.35),
      (t.lastHit = this.time),
      t.shield > 0)
    )
      if (t.shieldT && this.time > t.shieldT) t.shield = 0;
      else {
        let r = Math.min(t.shield, e);
        ((t.shield -= r), (e -= r));
      }
    return ((t.hp -= e), n?.src && swHit(this, t, e, n), e);
  }
  spawnDef(t, e, n) {
    let i = ee[t],
      r = this.map.nearestOk(e, n, i.cls) || this.map.nearestOk(e, n) || [e, n],
      o = i.hp * this.mul(t, "hp"),
      a = {
        id: this.nextId++,
        type: t,
        x: r[0],
        z: r[1],
        hp: o,
        max: o,
        r: i.r,
        ammo: i.kind === "arty" || i.kind === "rocket" ? this.warhead : "",
        burnT: 0,
        rad: !1,
        yaw: Math.PI / 2,
        aim: Math.PI / 2,
        state: "idle",
        field: null,
        slot: null,
        post: [r[0], r[1]],
        cd: this.rnd() * i.rof,
        cd2: 4 + this.rnd() * 3,
        think: this.rnd() * 0.25,
        target: null,
        anim: this.rnd(),
        fire: 0,
        setup: t === "phao" ? 0 : 1,
        stuck: 0,
        lx: r[0],
        lz: r[1],
        hit: 0,
        walking: 0,
        spray: 0,
        salvo: 0,
        salvoT: 0,
        cls: i.cls,
        code: 0,
      };
    return (
      dx(a),
      t === "bat_son" && this.bsInit(a),
      HRD[t] && this.hrInit(a),
      this.defs.push(a),
      a
    );
  }
  dropPod(t, e, n, i, r) {
    let o = {
      id: this.nextId++,
      type: t,
      x: e,
      z: n,
      t: 0,
      dur: i + this.weather.dropDelay,
      done: !1,
      kind: t === "base" ? "base" : ee[t] ? "unit" : "build",
      ...r,
    };
    return (this.pods.push(o), o);
  }
  dropSquad(t, e, n, i, r) {
    let o = ki(t).size * 0.36;
    for (let a = 0; a < i; a++) {
      let c = (a / i) * us + 0.6,
        l = i > 1 ? o : 0;
      this.dropPod(t, e + Math.cos(c) * l, n + Math.sin(c) * l, 2 + a * 0.18, r);
    }
  }
  hurt(t, e) {
    t.bs && e > 0 && t.bs.log.push([this.time, e]);
    for (let n of this.domes)
      if (e > 0 && n.hp > 0 && At(t.x - n.x, t.z - n.z) <= n.r) {
        let i = Math.min(n.hp, e);
        ((n.hp -= i), (e -= i));
      }
    e <= 0 ||
      (t.build
        ? (this.bossHit && this.logiLv.F05 && this.nearRepair(t, 25) && (e *= 0.8), (t.hp -= e))
        : (t.hp -=
            e *
            (ee[t.type].armor || 1) *
            mx(t) *
            (t.type === "khien" && this.tech.khien ? 0.85 : 1)),
      (t.hit = 0.25));
  }
  mul(t, e) {
    return e === "dmg" && t === "cong_binh"
      ? 1
      : wf[e][this.up[e]] * (e === "hp" && t === "khien" && this.tech.khien ? 1.25 : 1);
  }
  count(t) {
    return (
      this.works.filter((e) => e.type === t).length +
      this.pods.filter((e) => !e.done && e.type === t).length +
      this.stored.filter((e) => e.sealed && e.w && e.type === t).length
    );
  }
  waiting(t) {
    return this.stored.filter((e) => e.sealed && e.w && e.type === t).length;
  }
  ready(t) {
    return this.works.some((e) => e.type === t && e.prog >= 1 && e.packing === void 0);
  }
  rate(t) {
    return (
      Zw[t] *
      (1 +
        0.5 *
          this.works.filter((e) => e.prog >= 1 && e.packing === void 0 && oe[e.type].res === t)
            .length)
    );
  }
  afford(t) {
    return t.every((e, n) => this.res[n] >= e);
  }
  pay(t) {
    t.forEach((e, n) => (this.res[n] -= e));
  }
  canBuild(t) {
    let e = oe[t];
    return e.enabled === !1
      ? "Công trình này đang tắt"
      : this.waiting(t)
        ? ""
        : this.count(t) >= e.max
          ? `Tối đa ${e.max} ${e.name}`
          : this.afford(e.cost)
            ? ""
            : "Không đủ tài nguyên";
  }
  spot(t, e, n, i) {
    let r = oe[t].r,
      o = this.map,
      a = 1e9,
      c = -1e9;
    for (let l = -Math.ceil(r); l <= r; l++)
      for (let u = -Math.ceil(r); u <= r; u++)
        if (u * u + l * l <= r * r) {
          let h = e + u,
            p = n + l;
          if (h < 1 || p < 1 || h >= o.W - 1 || p >= o.H - 1) return "Ngoài bản đồ";
          let d = o.codeAt(h, p);
          if (!ui[d].build) return `Không xây được: chạm ${ui[d].name.toLowerCase()}`;
          let f = this.terrain.baseAt(h, p);
          (f < a && (a = f), f > c && (c = f));
        }
    return c - a > 2.2
      ? "Không xây được: nền quá dốc"
      : o.sealed[o.cell(e, n)]
        ? this.works.some((l) => At(l.x - e, l.z - n) < l.r + r + 1) ||
          this.pods.some(
            (l) => !l.done && l.kind === "build" && At(l.x - e, l.z - n) < oe[l.type].r + r + 1
          )
          ? "Quá sát công trình khác"
          : this.stored.some((l) => l !== i && l.w && At(l.x - e, l.z - n) < oe[l.type].r + r + 1)
            ? "Chỗ này đang có khoang công trình chờ"
            : this.bases.some((l) => At(l.x - e, l.z - n) < kn + r + 1) ||
                this.points.some((l) => At(l.x - e, l.z - n) < kn + r + 1)
              ? "Chừa chỗ cho căn cứ và mỏ"
              : this.nearDen(e, n)
                ? "Quá gần ổ quái"
                : this.mines.some((l) => At(l.x - e, l.z - n) < r + 7)
                  ? "Chừa chỗ cho mỏ phụ"
                  : ""
        : "Chỗ này bị bít kín, không xây được";
  }
  build(t, e, n) {
    if (this.state !== "play") return "Trận đã kết thúc";
    let i = this.stored.find((a) => a.sealed && a.w && a.type === t),
      r = this.canBuild(t) || this.spot(t, e, n, i);
    if (r) return r;
    let o = oe[t];
    return (
      i
        ? ((this.stored = this.stored.filter((a) => a !== i)),
          this.rising.push({ type: t, x: i.x, z: i.z, t: 0 }),
          (this.dropPod(t, e, n, 2.2, { carry: i.w }).t = -fc))
        : (this.pay(o.cost), this.dropPod(t, e, n, 2.2)),
      this.events.push({ k: "place", x: e, z: n, r: o.r }),
      ""
    );
  }
  raise(t, e, n) {
    let i = oe[t];
    (this.crush(e, n, i.r + 1),
      this.works.push({
        id: this.nextId++,
        build: !0,
        type: t,
        x: e,
        z: n,
        r: i.r,
        hp: i.hp * this.hpBonus,
        max: i.hp * this.hpBonus,
        prog: 0,
        on: !0,
        timer: i.every || 0,
        wait: "",
        hit: 0,
        spawned: -9,
        cd: 0,
        aim: Math.PI / 2,
        fire: 0,
      }));
  }
  stepWork(t, e) {
    let n = oe[t.type];
    if (
      (t.cd > 0 && (t.cd -= e * this.weather.rofK(t)),
      t.fire > 0 && (t.fire -= e),
      !(
        (t.type === "tru" || t.type === "sieu_phao") &&
        (this.weather.jammed(t) || this.weather.heat(t, t.cd > 0, e))
      ))
    ) {
      if (t.type === "sua_chua") {
        if (t.cd > 0) return;
        t.cd = 1;
        let i = [],
          r = this.logiLv.F02 ? 30 : n.range;
        this.dhash.each(t.x, t.z, r + 12, (a) => {
          a.hp > 0 && a.hp < a.max && !a.rad && At(a.x - t.x, a.z - t.z) - a.r <= r && i.push(a);
        });
        for (let a of this.works)
          a !== t && a.hp > 0 && a.hp < a.max && At(a.x - t.x, a.z - t.z) - a.r <= r && i.push(a);
        for (let a of this.bases) a.hp < a.max && At(a.x - t.x, a.z - t.z) - kn <= r && i.push(a);
        if (!i.length) return;
        let o = n.heal / i.length;
        if (this.logiLv.F02) {
          let a = i.map((l) => 1.05 - l.hp / l.max),
            c = a.reduce((l, u) => l + u, 0);
          i.forEach(
            (l, u) =>
              (l.hp = Math.min(l.max, l.hp + ((n.heal * 1.5 * a[u]) / c) * this.weather.healK(l)))
          );
        } else for (let a of i) a.hp = Math.min(a.max, a.hp + o * this.weather.healK(a));
        for (let a of i.slice(0, 3))
          this.events.push({ k: "heal", x: t.x, z: t.z, tx: a.x, tz: a.z });
      } else if (t.type === "tru") {
        if (t.disarm > 0) {
          t.disarm -= e;
          return;
        }
        let i = this.rangeAt("tru", t.x, t.z),
          r = this.eyeY("tru", t.x, t.z);
        ((t.think = (t.think || 0) - e),
          t.think <= 0 &&
            ((t.think = 0.2),
            (t.target = this.nearestMon(t.x, t.z, i + t.r, !0, 0, { x: t.x, z: t.z, y: r }))));
        let o = t.target;
        if (!o || o.hp <= 0) return;
        ((t.aim = Zn(t.aim, Math.atan2(o.x - t.x, o.z - t.z), e * 6)),
          t.cd <= 0 &&
            At(o.x - t.x, o.z - t.z) - o.r - t.r <= i + 0.4 &&
            ((t.cd = n.rof),
            (t.fire = 0.2),
            this.damage(o, n.dmg * (Nt[o.type].plate || 1), { src: t, direct: !0 }),
            this.events.push({
              k: "tower",
              x: t.x,
              z: t.z,
              tx: o.x,
              tz: o.z,
              ty: o.alt,
              aim: t.aim,
            })));
      } else if (t.type === "sieu_phao") {
        if (t.disarm > 0) {
          t.disarm -= e;
          return;
        }
        let i = this.rangeAt("sieu_phao", t.x, t.z);
        ((t.think = (t.think || 0) - e),
          t.think <= 0 &&
            ((t.think = 0.6),
            (t.target = this.clusterTarget(t, { range: i, minRange: n.minRange }, n.splash))));
        let r = t.target;
        if (!r || r.hp <= 0) return;
        let o = Math.atan2(r.x - t.x, r.z - t.z);
        if (((t.aim = Zn(t.aim, o, e * 1.6)), t.cd > 0 || Math.abs(uc(o - t.aim)) > 0.08)) return;
        let a = At(r.x - t.x, r.z - t.z),
          c = a / 75 + 0.8,
          [l, u] = this.weather.drift(r.x + (r.vx || 0) * c * 0.8, r.z + (r.vz || 0) * c * 0.8, a);
        (this.shells.push({
          kind: "arty",
          ammo: "",
          sx: t.x + Math.sin(t.aim) * 18,
          sz: t.z + Math.cos(t.aim) * 18,
          sy: 27,
          tx: l,
          tz: u,
          t: 0,
          T: c,
          dmg: n.dmg,
          splash: n.splash,
          arc: 6 + a * 0.17,
          src: t,
        }),
          (t.cd = n.rof),
          (t.fire = 1),
          (t.target = null),
          this.events.push({ k: "cannon", x: t.x, z: t.z, aim: t.aim, tx: l, tz: u, T: c }));
      }
    }
  }
  stepWorks(t) {
    let e = !1;
    for (let r of this.works) {
      if ((r.hit > 0 && (r.hit -= t), r.hp <= 0)) {
        ((e = !0), this.events.push({ k: "bdown", x: r.x, z: r.z, r: r.r, type: r.type }));
        continue;
      }
      if (r.packing === void 0) {
        if (r.prog < 1) {
          ((r.prog = Math.min(1, r.prog + t / (oe[r.type].time || Fw))),
            r.prog >= 1 && this.events.push({ k: "built", x: r.x, z: r.z, r: r.r, type: r.type }));
          continue;
        }
        if (
          (this.stepWork(r, t),
          !(r.type !== "nha_linh" || !r.on) && ((r.timer -= t), !(r.timer > 0)))
        ) {
          if (this.defs.length + this.pending() + bm.length > 150) {
            ((r.wait = "chừa chỗ: đã 150 quân"), (r.timer = 1));
            continue;
          }
          if (!this.afford(Ax)) {
            ((r.wait = "chờ tài nguyên"), (r.timer = 1));
            continue;
          }
          (this.pay(Ax),
            (r.wait = ""),
            (r.timer = oe.nha_linh.every * (this.logiLv.F03 ? 0.85 : 1)),
            (r.spawned = this.time),
            bm.forEach((o, a) =>
              this.dropPod(o, r.x - 13.5 + a * 9, r.z + r.r + 10 + (a % 2) * 7, 1.8 + a * 0.18, {
                rally: r.id,
              })
            ),
            this.events.push({ k: "spawn", x: r.x, z: r.z + r.r }));
        }
      }
    }
    if (
      (e && (this.works = this.works.filter((r) => r.hp > 0)),
      (this.rallyT = (this.rallyT || 0) - t),
      this.rallyT > 0)
    )
      return;
    this.rallyT = 0.5;
    let n = this.defs.filter((r) => r.rally !== void 0),
      i = new Set();
    for (let r of n) {
      if (i.has(r.rally) || this.pods.some((f) => !f.done && f.rally === r.rally)) continue;
      i.add(r.rally);
      let o = n.filter((f) => f.rally === r.rally),
        a = this.works.find((f) => f.id === r.rally) || r,
        c = this.defs.filter((f) => f.rally === void 0),
        l = c.filter((f) => At(f.x - a.x, f.z - a.z) > 16);
      l.length || (l = c);
      let u = null,
        h = 1e9;
      for (let f of l) {
        let x = At(f.x - r.x, f.z - r.z);
        x < h && ((h = x), (u = f));
      }
      if (!u) {
        if (this.time - (r.born || 0) > 4) for (let f of o) delete f.rally;
        continue;
      }
      let [p, d] = u.state === "move" && u.slot ? u.slot : [u.x, u.z];
      if (!this.crossesZone(r.x, r.z, p, d)) {
        this.order(new Set(o.map((f) => f.id)), p, d);
        for (let f of o) delete f.rally;
      }
    }
  }
  crossesZone(t, e, n, i) {
    let r = n - t,
      o = i - e,
      a = r * r + o * o || 1;
    return this.zones.some((c) => {
      let l = Math.max(0, Math.min(1, ((c.x - t) * r + (c.z - e) * o) / a));
      return At(t + r * l - c.x, e + o * l - c.z) < c.r + 2;
    });
  }
  upgradeInfo(t) {
    let e = Mr[t];
    if (e) {
      let l = this.tech[t]
        ? "Đã nghiên cứu"
        : this.ready("nghien_cuu")
          ? this.afford(e.cost)
            ? ""
            : "Không đủ tài nguyên"
          : "Cần Nhà Máy Nghiên Cứu Tên Lửa";
      return { name: e.name, level: this.tech[t] ? 1 : 0, max: 1, cost: e.cost, why: l };
    }
    let n = zs[t],
      i = this.up[t],
      r = Math.min(n.max, i + 1),
      o = n.cost.map((l) => l * r),
      a = this.job?.kind === t,
      c =
        i >= n.max
          ? "Đã tối đa"
          : this.ready("nha_may")
            ? cc[r] > this.tier
              ? `Mở sau khi hạ Boss đợt ${(cc[r] - 1) * 5}`
              : this.job && hc[r]
                ? a
                  ? "Đang nâng cấp"
                  : "Nhà máy đang bận"
                : this.afford(o)
                  ? ""
                  : "Không đủ tài nguyên"
            : "Cần Nhà Máy Quân Sự";
    return {
      name: n.name,
      level: i,
      max: n.max,
      cost: o,
      why: c,
      time: hc[r],
      progress: a ? this.job.t / this.job.dur : 0,
    };
  }
  upgrade(t) {
    let e = this.upgradeInfo(t);
    if (e.why) return e.why;
    if ((this.pay(e.cost), Mr[t])) this.tech[t] = !0;
    else {
      if (e.time) return ((this.job = { kind: t, t: 0, dur: e.time }), "");
      this.applyLevel(t);
    }
    return (this.events.push({ k: "upgrade", kind: t, level: this.upgradeInfo(t).level }), "");
  }
  applyLevel(t) {
    this.rehp(() => this.up[t]++);
  }
  rehp(t) {
    let e = this.everyUnit().slice(),
      n = e.map((i) => this.mul(i.type, "hp"));
    (t(),
      e.forEach((i, r) => {
        let o = this.mul(i.type, "hp") / n[r];
        o !== 1 && ((i.max *= o), (i.hp *= o));
      }));
  }
  researchInfo(t) {
    let e = ro[t],
      n = this.tech[t] || 0,
      i = this.lab.findIndex((h) => h.id === t),
      r = this.lab[i],
      o = Math.min(e.max, n + 1),
      a = e.tiers ? e.tiers[o - 1] : e.tier,
      c = e.costs ? e.costs[o - 1] : e.cost,
      l = e.times ? e.times[o - 1] : e.time,
      u =
        n >= e.max
          ? "Đã nghiên cứu"
          : r
            ? i < so
              ? "Đang nghiên cứu"
              : "Đang chờ"
            : this.ready("vien_cong_nghe")
              ? a > this.tier
                ? `Mở sau khi hạ Boss đợt ${(a - 1) * 5}`
                : this.lab.length >= so + Sf
                  ? "Hàng chờ đã đầy"
                  : this.afford(c)
                    ? ""
                    : "Không đủ tài nguyên"
              : "Cần Viện Nghiên Cứu Công Nghệ";
    return {
      id: t,
      name: e.name,
      desc: e.desc,
      tab: e.tab,
      level: n,
      max: e.max,
      tier: a,
      cost: c,
      time: l,
      why: u,
      queued: !!r,
      running: !!r && i < so,
      progress: r ? r.t / r.dur : 0,
    };
  }
  research(t) {
    let e = this.researchInfo(t);
    return e.why
      ? e.why
      : (this.pay(e.cost),
        this.lab.push({ id: t, t: 0, dur: e.time, paid: e.cost.slice() }),
        this.events.push({ k: "order", id: t, name: e.name }),
        "");
  }
  cancelResearch(t) {
    let e = this.lab.findIndex((r) => r.id === t);
    if (e < 0) return "Không có đề tài này trong hàng";
    let n = this.lab[e],
      i = n.t / n.dur < 0.5 ? 0.8 : 0.4;
    return (n.paid.forEach((r, o) => (this.res[o] += r * i)), this.lab.splice(e, 1), "");
  }
  finishResearch(t) {
    (this.rehp(() => (this.tech[t] = (this.tech[t] || 0) + 1)),
      this.events.push({ k: "researched", id: t, name: ro[t].name, level: this.tech[t] }));
  }
  logiInfo(t) {
    let e = lc[t],
      n = this.logiLv[t] || 0,
      i = Math.min(e.tiers.length, n + 1),
      r = e.costs[i - 1],
      o = e.tiers[i - 1],
      a =
        n >= e.tiers.length
          ? "Đã tối đa"
          : this.ready("nha_may")
            ? o > this.tier
              ? `Mở sau khi hạ Boss đợt ${(o - 1) * 5}`
              : this.afford(r)
                ? ""
                : "Không đủ tài nguyên"
            : "Cần Nhà Máy Quân Sự";
    return {
      id: t,
      name: e.name,
      desc: e.desc,
      level: n,
      max: e.tiers.length,
      cost: r,
      tier: o,
      why: a,
    };
  }
  logistics(t) {
    let e = this.logiInfo(t);
    if (e.why) return e.why;
    this.pay(e.cost);
    let n = this.hpBonus;
    if (((this.logiLv[t] = e.level + 1), t === "F01")) {
      let i = this.hpBonus / n;
      for (let r of [
        ...this.works,
        ...this.bases,
        ...this.stored.filter((o) => o.w && o.sealed).map((o) => o.w),
        ...this.pods.filter((o) => !o.done && o.carry && o.kind === "build").map((o) => o.carry),
      ])
        ((r.max *= i), (r.hp *= i));
    }
    return (this.events.push({ k: "upgrade", kind: t, level: this.logiLv[t] }), "");
  }
  get hpBonus() {
    return 1 + 0.25 * (this.logiLv.F01 || 0);
  }
  stepTech(t) {
    if (this.job && this.ready("nha_may") && (this.job.t += t) >= this.job.dur) {
      let { kind: e } = this.job;
      ((this.job = null),
        this.applyLevel(e),
        this.events.push({ k: "upgrade", kind: e, level: this.up[e] }));
    }
    if (this.lab.length && this.ready("vien_cong_nghe"))
      for (let e of this.lab.slice(0, so))
        (e.t += t) >= e.dur && (this.lab.splice(this.lab.indexOf(e), 1), this.finishResearch(e.id));
    for (let e of this.domes) e.t += t;
    this.domes.length && (this.domes = this.domes.filter((e) => e.t < e.dur && e.hp > 0));
    for (let e of this.defs)
      if (
        (e.saveCd > 0 && (e.saveCd -= t),
        e.anchorCd > 0 && (e.anchorCd -= t),
        e.anchorT > 0 && (e.anchorT -= t),
        !(e.type !== "khien" || !this.tech.N07))
      ) {
        if (e.domeCd > 0) {
          e.domeCd -= t;
          continue;
        }
        this.domes.some((n) => At(n.x - e.x, n.z - e.z) < n.r) ||
          (this.mons.some(
            (n) =>
              (Nt[n.type].boss || Nt[n.type].special) && n.hp > 0 && At(n.x - e.x, n.z - e.z) < 90
          ) &&
            e.hp < e.max &&
            ((e.domeCd = 45),
            this.domes.push({ x: e.x, z: e.z, r: 20, hp: 8e3, t: 0, dur: 8 }),
            this.events.push({ k: "dome", x: e.x, z: e.z, r: 20 })));
      }
  }
  anchored(t) {
    return !this.tech.N05 || t.build || Ko(t)
      ? !1
      : t.anchorT > 0
        ? !0
        : t.anchorCd > 0
          ? !1
          : ((t.anchorT = 8), (t.anchorCd = 30), !0);
  }
  areaK(t) {
    if (t.type !== "xa_thu" || !this.tech.xa_thu) return 1;
    let e = !1;
    return (
      this.dhash.each(t.x, t.z, 8, (n) => {
        n !== t && At(n.x - t.x, n.z - t.z) - t.r - n.r <= 5 && (e = !0);
      }),
      e ? 1 : 0.8
    );
  }
  bonusK(t, e, n) {
    let i = t?.type,
      r = Nt[e.type],
      o = this.tech,
      a = 1;
    if (r.boss || r.titan) {
      let c = 1;
      (o.N01 && (i === "xe_tang" || i === "phao") && (c = 1.2),
        o.N04 && (i === "phao" || i === "ten_lua") && !n && (c = 1.4),
        o.ban_tia && i === "ban_tia" && (c = Math.max(c, 1.35)),
        o.xe_tang && i === "xe_tang" && (c = Math.max(c, 1.3)),
        (a *= c));
    }
    return (
      o.xa_thu && i === "xa_thu" && !r.big && (a *= 1.25),
      o.N08 && i === "phong_khong" && r.spore && (a *= 1.4),
      o.N09 && r.static && e.type === "tunnel" && (a *= 1.4),
      o.N06 && e.type === "wall" && (i === "phao" || i === "sieu_phao") && (a *= 1.6),
      o.N03 &&
        r.clone &&
        (this.works.some((c) => c.type === "quan_sat" && At(c.x - e.x, c.z - e.z) < 75) ||
          this.defs.some((c) => c.type === "xa_thu" && At(c.x - e.x, c.z - e.z) < 75)) &&
        (a *= 1.5),
      a
    );
  }
  nearRepair(t, e) {
    return this.works.some(
      (n) =>
        n.type === "sua_chua" &&
        n.prog >= 1 &&
        n.packing === void 0 &&
        n !== t &&
        At(n.x - t.x, n.z - t.z) <= e
    );
  }
  setWarhead(t, e) {
    if (e && !this.tech[e]) return "Chưa nghiên cứu loại đạn này";
    let n = this.everyUnit().filter(
        (r) => ee[r.type].kind === "arty" || ee[r.type].kind === "rocket"
      ),
      i = n.filter((r) => t.has(r.id));
    i.length || (this.warhead = e);
    for (let r of i.length ? i : n) r.ammo = e;
    return "";
  }
  allyNear(t, e, n) {
    return this.defs.some((i) => At(i.x - t, i.z - e) < n + i.r * 0.5);
  }
  addZone(t, e, n) {
    let i = this.zones.find((r) => At(r.x - t, r.z - e) < n * 0.45);
    i
      ? ((i.t = 0), (i.r = Math.max(i.r, n)))
      : this.zones.push({ x: t, z: e, r: n, t: 0, dur: Bw });
  }
  stepZones(t) {
    (this.hrPend || this.hrPools) && this.hrZones(t);
    for (let e of this.zones)
      ((e.t += t),
        this.mhash.each(e.x, e.z, e.r + 4, (n) => {
          n.alt <= 1 && At(n.x - e.x, n.z - e.z) < e.r && (n.rad = !0);
        }),
        this.dhash.each(e.x, e.z, e.r + 4, (n) => {
          At(n.x - e.x, n.z - e.z) < e.r &&
            !n.rad &&
            ((n.rad = !0), this.events.push({ k: "irradiated", x: n.x, z: n.z }));
        }));
    this.zones = this.zones.filter((e) => e.t < e.dur);
  }
  pending() {
    return (
      this.pods.filter((t) => !t.done && t.kind === "unit").length +
      this.bases.reduce((t, e) => t + (e.cargo?.length || 0), 0) +
      this.stored.filter((t) => t.u && t.sealed).length
    );
  }
  everyUnit() {
    let t = [
      ...this.stored.filter((e) => e.u && e.sealed).map((e) => e.u),
      ...this.pods.filter((e) => !e.done && e.carry && e.kind === "unit").map((e) => e.carry),
      ...this.bases.flatMap((e) => (e.cargo || []).map((n) => n.u)),
    ];
    return t.length ? [...this.defs, ...t] : this.defs;
  }
  canDrop(t) {
    let e = ee[t];
    return e.cost.some((n, i) => this.res[i] < n)
      ? "Không đủ tài nguyên"
      : e.max && this.countUnit(t) >= e.max
        ? e.name + " đã ra trận: mỗi trận chỉ được một siêu chiến binh"
        : this.defs.length + this.pending() + e.squad > dc
          ? `Đã đạt giới hạn ${dc} quân`
          : "";
  }
  dropWhy(t, e, n) {
    if (this.nearDen(e, n)) return "Quá gần ổ quái: phải cho quân đánh bộ vào";
    if (this.map.ok(e, n, ee[t].cls)) return "";
    let i = this.map.codeAt(e, n);
    return this.map.ok(e, n)
      ? "Chỗ này quá hẹp cho đơn vị lớn"
      : `Không thả được lên ${ui[i].name.toLowerCase()}`;
  }
  drop(t, e, n) {
    if (this.state !== "play") return "Trận đã kết thúc";
    let i = this.canDrop(t) || this.dropWhy(t, e, n);
    return (
      i ||
      (ee[t].cost.forEach((r, o) => (this.res[o] -= r)), this.dropSquad(t, e, n, ee[t].squad), "")
    );
  }
  order(t, e, n) {
    let i = this.defs.filter((h) => t.has(h.id) && h.state !== "board");
    if (!i.length || !this.map.nearestOk(e, n)) return !1;
    let r = i.reduce((h, p) => h + p.x, 0) / i.length,
      o = i.reduce((h, p) => h + p.z, 0) / i.length,
      a = new Map(),
      c = 0,
      l = 0;
    for (let h of new Set(i.map((p) => p.cls))) {
      let p = this.map.nearestOk(e, n, h, 40);
      p &&
        a.set(
          h,
          this.map.flow(p[0], p[1], {
            cls: h,
            stop: i.filter((d) => d.cls === h).map((d) => [d.x, d.z]),
          })
        );
    }
    let u = [];
    for (let h of i
      .slice()
      .sort((p, d) => d.r - p.r || At(p.x - e, p.z - n) - At(d.x - e, d.z - n))) {
      let p = a.get(h.cls);
      if (!p || !this.reaches(p, h)) {
        c++;
        continue;
      }
      let d = [p.x, p.z],
        f = d[0] + h.x - r,
        x = d[1] + h.z - o,
        g = h.r * 1.1,
        m = null;
      for (let y = 0; y < 40 && !m; y++) {
        let b = y * g,
          w = y ? Math.ceil((us * b) / g) : 1,
          k = 1e18;
        for (let _ = 0; _ < w; _++) {
          let v = (_ / w) * us,
            R = d[0] + Math.cos(v) * b,
            S = d[1] + Math.sin(v) * b,
            E = (R - f) ** 2 + (S - x) ** 2;
          E >= k ||
            !this.map.ok(R, S, h.cls) ||
            u.some((V) => At(R - V[0], S - V[1]) < h.r + V[2] + 0.3) ||
            (y && !this.map.line(d[0], d[1], R, S, h.cls)) ||
            ((k = E), (m = [R, S]));
        }
      }
      ((m = m || [d[0], d[1]]),
        u.push([m[0], m[1], h.r]),
        l++,
        (h.slot = m),
        (h.field = p),
        (h.state = "move"),
        (h.target = null),
        (h.dm = !1),
        (h.atO = !1),
        (h.ad = null),
        (h.adD = 0),
        (h.stuck = 0),
        (h.lx = h.x),
        (h.lz = h.z),
        delete h.rally);
    }
    return (c && this.events.push({ k: "noway", n: c }), l > 0);
  }
  reaches(t, e) {
    for (let n = 0; n <= 6; n += 2)
      for (let i = 0; i < (n ? 8 : 1); i++)
        if (
          this.map.distAt(t, e.x + Math.cos((i * us) / 8) * n, e.z + Math.sin((i * us) / 8) * n) <
          Zs
        )
          return !0;
    return !1;
  }
  orderBase(t, e, n) {
    let i = this.bases[t];
    if (!i) return "";
    if (i.state === "flying") return "Căn cứ đang bay, chờ hạ cánh";
    let r = e,
      o = n,
      a = -1,
      c = Cx;
    (this.points.forEach((p, d) => {
      let f = At(p.x - e, p.z - n);
      f < c && f < (i.point === d ? 14 : Cx) && this.padFree(i, d) && ((c = f), (a = d));
    }),
      a < 0 &&
        this.sectors &&
        this.sectorOf(e) !== this.sectorOf(i.x) &&
        At(e - i.x, n - i.z) > Rx &&
        (a = this.spotFor(i, this.sectorOf(e))),
      a >= 0 && ((r = this.points[a].x), (o = this.points[a].z)));
    let l = this.map.nearestOk(r, o, 3);
    if (!l) return "Căn cứ không tới được chỗ đó (quá hẹp hoặc địa hình xấu)";
    if (i.state === "deployed" && a === i.point && a >= 0) return "";
    if (!!this.sectors && At(l[0] - i.x, l[1] - i.z) > Rx)
      return this.sectorOf(l[0]) > this.sectorOf(i.x) + 1
        ? `Chỉ phóng được lên khu kế tiếp (${this.sectors[this.sectorOf(i.x) + 1].name})`
        : i.launchCd > 0
          ? `Động cơ phóng đang nguội, còn ${Math.ceil(i.launchCd)} giây`
          : ((i.dest = { x: l[0], z: l[1], point: a }),
            (i.field = null),
            (i.launch = {
              T: Math.max(4, Math.min(7, At(l[0] - i.x, l[1] - i.z) / 350)),
              t: 0,
              x0: i.x,
              z0: i.z,
            }),
            i.state !== "packing" && ((i.state = "packing"), (i.t = 5 - qw), (i.point = -1)),
            "");
    let h = this.map.flow(l[0], l[1], { cls: 3, stop: [[i.x, i.z]] });
    return this.reaches(h, i)
      ? ((i.dest = { x: l[0], z: l[1], point: a }),
        (i.field = h),
        (i.launch = null),
        i.state === "deployed" || i.state === "deploying"
          ? ((i.t = i.state === "deploying" ? 5 * (1 - i.t / 3) : 0),
            (i.state = "packing"),
            (i.point = -1))
          : i.state !== "packing" && (i.state = "moving"),
        "")
      : "Không có đường đủ rộng cho căn cứ";
  }
  padFree(t, e) {
    return !this.bases.some(
      (n) => n !== t && (n.point === e || (n.state !== "deployed" && n.dest?.point === e))
    );
  }
  spotFor(t, e) {
    let n = -1;
    for (let i = 0; i < this.points.length; i++) {
      let r = this.points[i];
      if (!(r.zone !== e || !this.padFree(t, i))) {
        if (r.res === t.res) return i;
        n < 0 && (n = i);
      }
    }
    return n;
  }
  landSpot(t) {
    if (!this.sectors) return -1;
    let e = this.sectorOf(t.x);
    if (t.state === "idle" && this.sectors[e].left[t.res] > 0) {
      let n = this.spotFor(t, e);
      if (n >= 0) return n;
    }
    return e + 1 < this.sectors.length ? this.spotFor(t, e + 1) : -1;
  }
  podSpot(t, e, n, i, r) {
    for (let o = 0; o < 14; o++) {
      let a = o * n,
        c = o ? Math.ceil((us * a) / (n * 1.6)) : 1;
      for (let l = 0; l < c; l++) {
        let u = Math.PI + (l / c) * us,
          h = t + Math.cos(u) * a,
          p = e + Math.sin(u) * a;
        if (this.map.ok(h, p, i) && !r.some((d) => At(h - d[0], p - d[1]) < n + d[2]))
          return [h, p];
      }
    }
    return null;
  }
  pack(t, e) {
    if (this.state !== "play") return "Trận đã kết thúc";
    if (this.packCd > 0)
      return `Khoang chuyển quân đang nạp lại, còn ${Math.ceil(this.packCd)} giây`;
    let n = this.defs.filter((o) => t.has(o.id) && o.state !== "board"),
      i = this.works.filter((o) => e.has(o.id) && o.packing === void 0);
    if (!n.length && !i.length) return "Chưa chọn quân hay công trình nào";
    let r = this.stored.map((o) => [o.x, o.z, ki(o.type).size * 0.27]);
    for (let o of i)
      (r.push([o.x, o.z, ki(o.type).size * 0.27]),
        (o.packing = 0),
        this.stored.push({
          id: this.nextId++,
          type: o.type,
          x: o.x,
          z: o.z,
          t: 0,
          sealed: !1,
          w: o,
        }));
    for (let o of n.sort((a, c) => c.r - a.r)) {
      let a = ki(o.type).size * 0.27,
        c = this.podSpot(o.x - o.r * 1.8, o.z, a, o.cls, r) || [o.x, o.z];
      (r.push([c[0], c[1], a]),
        this.stored.push({
          id: this.nextId++,
          type: o.type,
          x: c[0],
          z: c[1],
          t: 0,
          sealed: !1,
          u: o,
        }),
        (o.state = "board"),
        (o.board = c),
        (o.target = o.field = o.slot = null),
        (o.salvo = 0),
        (o.spray = 0),
        delete o.rally);
    }
    return (
      this.events.push({
        k: "pack",
        x: n[0]?.x ?? i[0].x,
        z: n[0]?.z ?? i[0].z,
        n: n.length,
        m: i.length,
      }),
      ""
    );
  }
  stepStored(t) {
    this.packCd > 0 && (this.packCd -= t);
    for (let i of this.rising) i.t += t;
    this.rising.some((i) => i.t >= fc) && (this.rising = this.rising.filter((i) => i.t < fc));
    let e = null,
      n = !1;
    for (let i of this.stored) {
      if (i.sealed) continue;
      let r = i.u || i.w;
      if (r.hp <= 0) {
        i.dead = n = !0;
        continue;
      }
      ((i.t += t),
        i.w && (i.w.packing = i.t),
        i.t >= wr &&
          ((i.sealed = !0),
          (e ||= new Set()).add(r),
          this.events.push({ k: "sealed", x: i.x, z: i.z })));
    }
    if ((n && (this.stored = this.stored.filter((i) => !i.dead)), e)) {
      ((this.defs = this.defs.filter((i) => !e.has(i))),
        (this.works = this.works.filter((i) => !e.has(i))));
      for (let i of this.mons) i.tu && e.has(i.tu) && (i.tu = null);
    }
  }
  formation(t, e, n) {
    let i = Object.keys(ee),
      r = [],
      o = 1.4,
      a = Math.max(
        48,
        Math.min(150, Math.sqrt(t.reduce((b, w) => b + (w.r * 2 + o) ** 2, 0)) * 1.3)
      ),
      c = this.map.nearestOk(e, n, 3, 40) || this.map.nearestOk(e, n) || [e, n];
    ((e = c[0]), (n = c[1]));
    for (let b of [0, 1, 2]) {
      let w = [],
        k = 0,
        _ = t.filter((v) => Px(v.type) === b).sort((v, R) => i.indexOf(v.type) - i.indexOf(R.type));
      for (let v of _) {
        let R = v.r * 2 + o;
        (w.length && k + R > a && (r.push({ row: w, w: k, g: b }), (w = []), (k = 0)),
          w.push(v),
          (k += R));
      }
      w.length && r.push({ row: w, w: k, g: b });
    }
    let l = 0;
    r.forEach((b, w) => {
      ((b.depth = Math.max(...b.row.map((k) => k.r)) * 2 + o),
        (b.lead = w && r[w - 1].g !== b.g ? 5 : 0),
        (l += b.depth + b.lead));
    });
    let u = Math.max(...r.map((b) => b.w)) / 2,
      h = Math.max(u + 6, Math.min(this.map.H - u - 6, n)),
      p = new Map(),
      d = [],
      f = e + l / 2,
      x = Math.hypot(l, a) * 0.75 + 40,
      g = new Map(),
      m = (b, w, k) => {
        let _ = g.get(k);
        return (
          _ || g.set(k, (_ = this.map.flow(e, n, { cls: k, maxDist: x }))),
          this.map.distAt(_, b, w) < Zs
        );
      },
      y = (b, w, k) => {
        let _ = k.r * 1.1;
        for (let v = 0; v < 40; v++) {
          let R = v * _,
            S = v ? Math.ceil((us * R) / _) : 1;
          for (let E = 0; E < S; E++) {
            let V = (E / S) * us,
              M = b + Math.cos(V) * R,
              et = w + Math.sin(V) * R;
            if (
              this.map.ok(M, et, k.cls) &&
              !d.some((Y) => At(M - Y[0], et - Y[1]) < k.r + Y[2]) &&
              m(M, et, k.cls)
            )
              return [M, et];
          }
        }
        return this.map.nearestOk(e, n, k.cls, 80) || [e, n];
      };
    for (let b of r) {
      f -= b.lead;
      let w = h - b.w / 2;
      for (let k of b.row) {
        let _ = k.r * 2 + o,
          v = y(f - b.depth / 2, w + _ / 2, k);
        ((w += _), d.push([v[0], v[1], k.r]), p.set(k, v));
      }
      f -= b.depth;
    }
    return p;
  }
  launchStored(t, e, n) {
    if (this.state !== "play") return "Trận đã kết thúc";
    let i = this.stored.filter((a) => t.has(a.id) && a.sealed && a.u);
    if (!i.length)
      return this.stored.some((a) => t.has(a.id) && a.w)
        ? "Khoang công trình ở lại chỗ cũ: chọn xây công trình đó ở nơi mới thì nó bay tới"
        : "Khoang chưa đóng xong, chờ một chút";
    if (this.nearDen(e, n)) return "Quá gần ổ quái: chọn chỗ khác";
    if (!this.map.nearestOk(e, n, 3, 30)) return "Không đáp được xuống đó";
    let r = this.formation(
      i.map((a) => a.u),
      e,
      n
    );
    i.forEach((a, c) => {
      let [l, u] = r.get(a.u);
      (this.rising.push({ type: a.type, x: a.x, z: a.z, t: 0 }),
        (this.dropPod(a.type, l, u, 2 + Px(a.type) * 0.3 + (c % 8) * 0.06, { carry: a.u }).t =
          -fc));
    });
    let o = new Set(i);
    return (
      (this.stored = this.stored.filter((a) => !o.has(a))),
      (this.packCd = Xw),
      this.events.push({ k: "relaunch", x: i[0].x, z: i[0].z, tx: e, tz: n, n: i.length }),
      ""
    );
  }
  arrive(t) {
    if (t.kind === "unit") {
      let e = t.carry,
        n = this.map.nearestOk(t.x, t.z, e.cls, 40) || [t.x, t.z];
      ((e.x = e.lx = n[0]),
        (e.z = e.lz = n[1]),
        (e.state = "idle"),
        (e.post = [n[0], n[1]]),
        (e.field = e.slot = e.target = null),
        (e.stuck = 0),
        (e.born = this.time),
        (e.board = null),
        (e.yaw = e.aim = Math.PI / 2),
        this.defs.push(e));
    } else {
      let e = t.carry;
      (delete e.packing,
        (e.x = t.x),
        (e.z = t.z),
        (e.born = this.time),
        this.crush(t.x, t.z, oe[e.type].r + 1),
        this.works.push(e));
    }
  }
  strikeAt(t, e) {
    return this.state !== "play" || this.strike.charges < 1
      ? !1
      : (this.strike.charges === ao && (this.strike.t = 0),
        this.strike.charges--,
        this.strikes.push({ x: t, z: e, t: 0, fired: 0 }),
        !0);
  }
  carpetAt(t, e) {
    return this.state !== "play" || this.carpet.charges < 1 || this.carpet.run
      ? !1
      : ((this.carpet.charges = 0),
        (this.carpet.t = 0),
        (this.carpet.run = {
          x0: Math.max(0, Math.min(t, e)),
          x1: Math.min(this.map.W, Math.max(t, e)),
          t: 0,
          n: 0,
        }),
        !0);
  }
  callWave() {
    this.state === "play" && this.wave < this.total && (this.timeToWave = 0);
  }
  defense(t) {
    let e = 0;
    for (let n of this.defs)
      At(n.x - t.x, n.z - t.z) < 110 &&
        (e += ee[n.type].cost.reduce((i, r) => i + r, 0) / ee[n.type].squad);
    for (let n of this.works)
      At(n.x - t.x, n.z - t.z) < 110 && (e += oe[n.type].cost.reduce((i, r) => i + r, 0) * 0.6);
    return e;
  }
  waveSize(t) {
    return Math.round(Math.min(Vh, Lx * Math.pow(gm, t - 1)));
  }
  launchWave() {
    let t = ++this.wave,
      e = this.total,
      n = t / e;
    this.weather.onWave(t);
    let i = this.waveSize(t),
      r = Math.max(0, Math.log((Lx * Math.pow(gm, t - 1)) / Vh) / Math.log(gm)),
      o = n <= 0.3 ? 1 : n <= 0.6 ? 2 : 3,
      c = this.bases
        .map((j, K) => [K, this.defense(j) * (0.6 + this.rnd() * 0.8) + this.rnd() * 200])
        .sort((j, K) => j[1] - K[1])
        .slice(0, o)
        .map((j) => j[0]),
      l = [
        ["khuyen", t >= 2 ? Math.min(0.2, 0.08 + n * 0.14) : 0],
        ["no", t >= 2 ? 0.07 : 0],
        ["coc", t >= 3 ? 0.05 : 0],
        ["giap", t >= 3 ? 0.055 : 0],
        ["doi", t >= 4 ? 0.06 : 0],
        ["gai", t >= 4 ? 0.055 : 0],
        ["te", t >= 5 ? 0.018 : 0],
        ["phi", t >= 6 ? 0.014 : 0],
        ["me", t >= 6 ? 0.007 : 0],
      ],
      u = new Map(
        c.map((j) => {
          let K = this.bases[j],
            Q = (K.line = this.lineFor(K.x)),
            ot = Q >= 0 ? this.data.lines[Q] : 1 / 0,
            tt = this.data.nests.filter((X) => !X.boss && (Q < 0 || X.line === Q)),
            N = this.mons.filter(
              (X) => X.den && X.hp > 0 && (Q < 0 || (X.x > K.x + 300 && X.x < ot))
            );
          return [
            j,
            {
              line: Q,
              edge: tt,
              dens: N,
              near1: N.filter((X) => X.tier === 1),
              near2: N.filter((X) => X.tier === 2),
            },
          ];
        })
      ),
      h = [...new Set([...u.values()].flatMap((j) => j.dens))],
      p = t <= 3 ? [0.8, 0.2, 0] : t <= 6 ? [0.35, 0.35, 0.3] : [0.2, 0.3, 0.5],
      d = this.diff,
      f = i * (1 + (t >= 2 ? Ow * h.length : 0)),
      x = Math.min(Math.round(f), Math.max(i, Vh)),
      g = f / x,
      m = f * d,
      y = Math.min(Math.round(m), Math.max(i, Vh)),
      b = m / y,
      w = (1 + (0.25 * (t - 1)) / (e - 1)) * Math.pow(1.07, r),
      k = (1 + (0.2 * (t - 1)) / (e - 1)) * Math.pow(1.03, r),
      _ = w * b,
      v = k * Math.max(1, (d * x) / y),
      R = 30 + y / 18,
      S = Math.min(0.3, 0.08 + 0.02 * t),
      E = (j, K, Q = 0, ot = !1, tt = null) => {
        let N = c[K % o],
          X = this.bases[N],
          { line: J, edge: P, near1: L, near2: T } = u.get(N),
          z = this.rnd(),
          C = z < p[0] && L.length ? L : z < p[0] + p[1] && T.length ? T : P,
          H = 0,
          G = C.map((at) => (H += Math.exp(-Math.abs(at.z - X.z) / 70))),
          U = this.rnd() * H,
          st = C[G.findIndex((at) => at >= U)] || C[0],
          B = this.rnd(),
          ht = st.den;
        this.queue.push({
          t: this.time + Q + this.rnd() * R,
          type: j,
          tb: N,
          den: ht,
          line: J,
          hp: tt ? tt[0] : ot ? d : _,
          dmg: tt ? tt[1] : ot ? 1 : v,
          v: B < S ? 2 : B < S + 0.3 ? 1 : 0,
          x: st.x - (ht ? 12 : 1) - this.rnd() * 18,
          z: st.z + (this.rnd() - 0.5) * (ht ? 24 : 14),
          w: t,
        });
      };
    for (let j = 0; j < y; j++) {
      let K = this.rnd(),
        Q = "bo";
      for (let [ot, tt] of l) {
        if (K < tt) {
          Q = ot;
          break;
        }
        K -= tt;
      }
      E(Q, j);
    }
    let V = t >= 5 ? Math.min(14, 1 + ((t - 5) >> 1) + Math.round(r)) : 0;
    for (let j = 0; j < V * d; j++) E("cu", j, 6, !1, [w * g, k]);
    let M =
        this.mons.filter((j) => Nt[j.type].special && j.hp > 0).length +
        this.queue.filter((j) => Nt[j.type].special).length,
      et = Math.max(0, Math.min(ux(t), dm - M));
    for (let j = 0; j < et; j++)
      E(fm[(((t - 5 - j) % fm.length) + fm.length) % fm.length], j, 8, !0);
    (t >= pm &&
      (t === pm || this.rnd() < 0.3) &&
      !this.mons.some((j) => j.type === "s11" && j.hp > 0) &&
      !this.queue.some((j) => j.type === "s11") &&
      E("s11", 0, 15, !0),
      t % 5 === 0 &&
        t / 5 <= Gh.length &&
        this.bossWait.push({ type: Gh[t / 5 - 1], tb: c[0], t: this.time + 20 }));
    let Y = t === e || (e >= 15 && t === Math.round(e / 2));
    if (Y) {
      let j = c[0],
        K = this.bossNest(j);
      this.queue.push({
        t: this.time + 12,
        type: "chua",
        tb: j,
        x: K.x,
        z: K.z,
        hp: (t === e ? 1 : 0.55) * d,
        dmg: k,
        final: t === e,
        v: 0,
      });
    }
    (swPlan(this, t),
      this.queue.sort((j, K) => j.t - K.t),
      this.events.push({
        k: "wave",
        n: t,
        bases: c.map((j) => this.bases[j].name),
        boss: Y,
        count: y + V * d + et + (Y ? 1 : 0),
        extra: y - Math.min(Math.round(i * d), Vh),
      }));
  }
  lineFor(t) {
    let e = this.data.lines;
    if (!e) return -1;
    let n = e.findIndex((i) => i >= t + Yw && !this.bases.some((r) => Math.abs(r.x - i) < 400));
    return n < 0 ? e.length - 1 : n;
  }
  bossNest(t) {
    let e = this.bases[t],
      n = this.lineFor(e.x),
      i = this.data.nests.filter((r) => r.boss && (n < 0 || r.line === n));
    return i.reduce((r, o) => (Math.abs(o.z - e.z) < Math.abs(r.z - e.z) ? o : r), i[0]);
  }
  spawnMon(t, e, n, i, r = 1, o = 1, a = !1, c = 0, l = !1) {
    let u = Nt[t],
      h = hm(u.pr || u.r),
      p = u.fly || l ? [e, n] : this.map.nearestOk(e, n, h, 40) || this.map.nearestOk(e, n);
    if (!p) return;
    let d = {
      id: this.nextId++,
      type: t,
      final: a,
      burnT: 0,
      rad: !1,
      x: p[0],
      z: p[1],
      hp: u.hp * r,
      max: u.hp * r,
      dmg: o,
      r: u.r,
      tb: i,
      yaw: -Math.PI / 2,
      anim: this.rnd(),
      think: this.rnd() * 0.3,
      tu: null,
      attacking: !1,
      mult: 1,
      leap: null,
      leapCd: this.rnd() * 3,
      cd: this.rnd(),
      atk: 0,
      alt: u.fly || 0,
      brood: 4,
      speed: u.speed * (0.92 + this.rnd() * 0.16),
      hi: !1,
      cls: h,
      v: c,
      sway: (this.rnd() - 0.5) * 0.8,
      seen: !1,
      code: 0,
      jit: 0,
      ja: 0,
      swv: this.wave,
    };
    return (
      this.mons.push(d),
      t === "spore" && swMine(this, d, "l"),
      u.legion &&
        (xx(this, d, u),
        u.boss && this.events.push({ k: "boss", x: d.x, z: d.z, type: t, name: u.name })),
      t === "chua" && this.events.push({ k: "roar", x: d.x, z: d.z }),
      d
    );
  }
  stress(t, e, n) {
    for (let i = 0; i < n; i++) {
      let r = this.baseNear(e),
        o = this.rnd();
      this.spawnMon(
        o < 0.05
          ? "doi"
          : o < 0.09
            ? "coc"
            : o < 0.25
              ? "khuyen"
              : o < 0.31
                ? "no"
                : o < 0.37
                  ? "giap"
                  : o < 0.42
                    ? "gai"
                    : o < 0.44
                      ? "te"
                      : o < 0.445
                        ? "phi"
                        : "bo",
        t + this.rnd() * 70,
        e + (this.rnd() - 0.5) * 60,
        r
      );
    }
  }
  makeField(t, e, n) {
    let i = this.bases[t],
      r = i.x,
      o = i.line >= 0 ? this.data.lines[i.line] : i.x + 1800;
    if (this.mons)
      for (let c of this.mons) !c.den && c.tb === t && (c.x < r && (r = c.x), c.x > o && (o = c.x));
    let a = n === 1 ? this.altCost : n === 2 ? this.threat : null;
    return {
      f: this.map.flow(i.x, i.z, { cls: e, extra: a, x0: r - 160, x1: o + 60 }),
      version: this.map.version,
      at: this.time || 0,
      tx: i.x,
      tz: i.z,
    };
  }
  field(t, e, n, i = null) {
    let r = t * 100 + e * 10 + n,
      o = this.fields.get(r),
      a = this.bases[t];
    return o
      ? (((i !== null && this.time - o.at > 2 && (i < o.f.i0 * 2 || i > (o.f.i0 + o.f.w) * 2)) ||
          At(a.x - o.tx, a.z - o.tz) > 30 ||
          (this.time - o.at > (n === 2 ? 14 : 9) && (n === 2 || o.version !== this.map.version))) &&
          this.want.add(r),
        o.f)
      : (this.want.add(r), n ? this.field(t, e, 0, i) : e ? this.fields.get(t * 100)?.f : null);
  }
  stepFields() {
    let t = this.want.values().next().value;
    if (t === void 0) return;
    this.want.delete(t);
    let e = (t / 100) | 0,
      n = ((t % 100) / 10) | 0,
      i = t % 10;
    (i === 2 && (!this.threat || this.time - this.threatAt > 12) && this.mapThreat(),
      this.fields.set(t, this.makeField(e, n, i)));
  }
  mapThreat() {
    let t = this.map.W,
      e = this.map.H,
      n = 8,
      i = Math.ceil(t / n),
      r = Math.ceil(e / n),
      o = new Float32Array(i * r),
      a = (h, p, d, f) => {
        for (let x = Math.max(0, ((p - d) / n) | 0); x <= Math.min(r - 1, ((p + d) / n) | 0); x++)
          for (let g = Math.max(0, ((h - d) / n) | 0); g <= Math.min(i - 1, ((h + d) / n) | 0); g++)
            At((g + 0.5) * n - h, (x + 0.5) * n - p) <= d && (o[x * i + g] += f);
      };
    for (let h of this.defs) a(h.x, h.z, Math.min(60, ee[h.type].range + 6), h.r > 4 ? 0.5 : 0.22);
    for (let h of this.works)
      oe[h.type].range && h.type !== "sua_chua" && a(h.x, h.z, Math.min(60, oe[h.type].range), 0.8);
    let c = this.map.CW,
      l = this.map.CH,
      u = n / 2;
    this.threat || (this.threat = new Float32Array(c * l));
    for (let h = 0; h < l; h++)
      for (let p = 0; p < c; p++)
        this.threat[h * c + p] = 1 + Math.min(3, o[((h / u) | 0) * i + ((p / u) | 0)]);
    this.threatAt = this.time;
  }
  pickPrey() {
    let t = null,
      e = 2.5,
      n = [
        ...this.defs.filter((i) => ee[i.type].minRange).map((i) => [i, 3]),
        ...this.works
          .filter((i) => i.type === "sieu_phao" || i.type === "quan_sat" || i.type === "tru")
          .map((i) => [i, i.type === "sieu_phao" ? 5 : 2]),
      ];
    for (let [i, r] of n) {
      if (this.bases.some((a) => At(a.x - i.x, a.z - i.z) < 60)) continue;
      let o = 0;
      for (let [a, c] of n) At(a.x - i.x, a.z - i.z) < 30 && (o += c);
      o > e && ((e = o), (t = i));
    }
    if (!t) {
      this.prey = null;
      return;
    }
    this.prey = { x: t.x, z: t.z, field: this.map.flow(t.x, t.z, { cls: 0, maxDist: 260 }) };
  }
  stepSight() {
    if (!this.needSight) return;
    let t = 6,
      e = this.sightW,
      n = this.sightGrid,
      i = ++this.sightStamp,
      r = n.length / e,
      o = (a, c, l) => {
        for (let u = Math.max(0, ((c - l) / t) | 0); u <= Math.min(r - 1, ((c + l) / t) | 0); u++) {
          let h = (u + 0.5) * t - c,
            p = Math.sqrt(Math.max(0, l * l - h * h));
          for (let d = Math.max(0, ((a - p) / t) | 0); d <= Math.min(e - 1, ((a + p) / t) | 0); d++)
            ((n[u * e + d] = i), (this.seenEver[u * e + d] = 1));
        }
      };
    for (let a of this.defs) o(a.x, a.z, this.sightAt(a.type, a.x, a.z));
    for (let a of this.bases) o(a.x, a.z, this.sightAt("base", a.x, a.z));
    for (let a of this.works) a.prog >= 1 && o(a.x, a.z, this.sightAt(a.type, a.x, a.z));
    for (let a of this.mons)
      ((a.seen =
        n[
          Math.max(0, Math.min(r - 1, (a.z / t) | 0)) * e +
            Math.max(0, Math.min(e - 1, (a.x / t) | 0))
        ] === i),
        a.den && a.seen && (a.known = !0));
  }
  step(t) {
    if (this.state === "play") {
      for (
        this.time += t,
          this.wave < this.total &&
            ((this.timeToWave -= t),
            !this.warned &&
              this.timeToWave <= nS &&
              ((this.warned = !0), this.events.push({ k: "warn", n: this.wave + 1 })),
            this.timeToWave <= 0 &&
              (this.launchWave(), (this.timeToWave = eS), (this.warned = !1)));
        this.queue.length && this.queue[0].t <= this.time && this.mons.length < xm;
      ) {
        let e = this.queue.shift();
        if (e.den && !this.denAt(e.den)) {
          let n = this.data.nests.filter((r) => !r.boss && (!(e.line >= 0) || r.line === e.line)),
            i = n.reduce((r, o) => (Math.abs(o.z - e.z) < Math.abs(r.z - e.z) ? o : r), n[0]);
          ((e.x = i.x - 1 - this.rnd() * 18),
            (e.z = i.z + (this.rnd() - 0.5) * 14),
            (e.den = null),
            (e.t = this.time + 12 + this.rnd() * 10),
            this.queue.push(e),
            this.queue.sort((r, o) => r.t - o.t));
          continue;
        }
        {
          let d_ = this.spawnMon(e.type, e.x, e.z, e.tb, e.hp, e.dmg, e.final, e.v);
          d_ && swSpawn(this, d_, e);
        }
      }
      for (let e of this.bases)
        if (e.state === "deployed" && e.point >= 0) {
          let n = this.points[e.point].res;
          this.res[n] += this.dig(n, this.rate(n) * this.mineK(e.x, e.z, n) * t, e.x);
        }
      (this.strike.charges < ao &&
        ((this.strike.t += t), this.strike.t >= Mm && ((this.strike.t = 0), this.strike.charges++)),
        this.carpet.charges < 1 &&
          ((this.carpet.t += t),
          this.carpet.t >= 180 && ((this.carpet.t = 0), (this.carpet.charges = 1))),
        this.stepFields(),
        this.time - this.preyAt > 9 &&
          ((this.preyAt = this.time), this.mons.length ? this.pickPrey() : (this.prey = null)),
        this.stepBases(t),
        this.stepStored(t),
        this.stepPods(t),
        this.mhash.build(this.mons),
        this.dhash.build(this.defs),
        (this.sightT -= t),
        this.sightT <= 0 && ((this.sightT = 0.25), this.stepSight()),
        this.stepAcid(t),
        this.weather.step(t),
        this.stepTech(t),
        this.stepWorks(t),
        this.stepZones(t),
        this.stepSites(t),
        this.stepLegionWorld(t),
        wx(this, t),
        this.stepDefs(t),
        this.stepMons(t),
        this.stepShells(t),
        this.separate(),
        this.cull());
      for (let e of this.bases)
        if (e.hp <= 0) {
          ((e.hp = 0), (this.state = "lost"), this.events.push({ k: "lost", name: e.name }));
          return;
        }
      this.wave >= this.total &&
        !this.queue.length &&
        !this.bossWait.length &&
        !this.foes() &&
        ((this.state = "won"), this.events.push({ k: "won" }));
    }
  }
  stepLegionWorld(t) {
    if (this.bossWait.length) {
      let e = this.bossWait[0];
      if (this.time >= e.t && !this.mons.some((n) => Nt[n.type].boss && n.hp > 0)) {
        this.bossWait.shift();
        let n = this.bossNest(e.tb);
        this.spawnMon(e.type, n.x - 12, n.z, e.tb, this.diff);
      }
    }
    for (let e of this.tele) e.t += t;
    this.tele.length && (this.tele = this.tele.filter((e) => e.t < e.dur));
    for (let e of this.gravity)
      ((e.t += t),
        this.dhash.each(e.x, e.z, e.r + 8, (n) => {
          At(n.x - e.x, n.z - e.z) < e.r && ((n.slowT = 0.3), (n.slowK = 0.4));
        }));
    this.gravity.length && (this.gravity = this.gravity.filter((e) => e.t < e.dur));
    for (let e of this.shells)
      e.pool &&
        e.t + t >= e.T &&
        this.hazards.push({
          x: e.tx,
          z: e.tz,
          r: e.pool.r,
          t: 0,
          dur: e.pool.dur,
          dps: 0,
          pct: e.pool.pct,
          kind: "acid",
        });
    if (((this.hazT += t), this.hazT >= 0.25)) {
      let e = this.hazT;
      this.hazT = 0;
      for (let n of this.hazards) {
        this.dhash.each(n.x, n.z, n.r + 8, (i) => {
          At(i.x - n.x, i.z - n.z) - i.r * 0.5 < n.r &&
            this.hurt(
              i,
              (n.dps + i.max * n.pct) *
                e *
                (n.rain
                  ? this.weather.resist(i.x, i.z, "mai_che", 0.8, [0, 0.5, 0.75][this.adapt("E02")])
                  : 1)
            );
        });
        for (let i of this.works)
          At(i.x - n.x, i.z - n.z) - i.r * 0.5 < n.r && this.hurt(i, (n.dps + i.max * n.pct) * e);
        for (let i of this.bases)
          At(i.x - n.x, i.z - n.z) - kn * 0.5 < n.r &&
            this.hitBase(i, (n.dps + i.max * n.pct * 0.2) * e);
      }
    }
    for (let e of this.hazards) e.t += t;
    this.hazards.length && (this.hazards = this.hazards.filter((e) => e.t < e.dur));
    for (let e of this.walls)
      ((e.t += t),
        e.t >= e.dur && e.m.hp > 0 && ((e.m.hp = 0), (e.m.gone = !0), this.dropWall(e.m)));
    this.walls.some((e) => !e.m.cells) &&
      ((this.walls = this.walls.filter((e) => e.m.cells)),
      (this.mons = this.mons.filter((e) => !e.gone)));
    for (let e of this.raised) {
      if (((e.t += t), e.t >= e.dur)) {
        for (let [n, i] of e.added) this.terrain.h[n] -= i;
        this.events.push({ k: "reshape", x: e.x, z: e.z, r: e.r + 6 });
        continue;
      }
      this.mhash.each(e.x, e.z, e.r + 4, (n) => {
        At(n.x - e.x, n.z - e.z) > e.r ||
          (n.auraEnd > this.time || ((n.dmg0 = n.dmg), (n.dmg *= 1.15)),
          (n.auraEnd = this.time + 0.5));
      });
    }
    this.raised.length && (this.raised = this.raised.filter((e) => e.t < e.dur));
  }
  raiseLand(t, e, n, i) {
    let r = this.terrain,
      o = r.s,
      a = n + 4,
      c = [];
    for (
      let l = Math.max(0, Math.floor((e - a) / o));
      l <= Math.min(r.nz - 1, Math.ceil((e + a) / o));
      l++
    )
      for (
        let u = Math.max(0, Math.floor((t - a) / o));
        u <= Math.min(r.nx - 1, Math.ceil((t + a) / o));
        u++
      ) {
        let h = l * r.nx + u,
          p = At(u * o - t, l * o - e);
        if (p > a || r.fixed[h]) continue;
        let d = Math.max(0, Math.min(1, (a - p) / (a - n * 0.65))),
          f = 8 * d * d * (3 - 2 * d);
        ((r.h[h] += f), c.push([h, f]));
      }
    (this.raised.push({ x: t, z: e, r: n, t: 0, dur: i, added: c }),
      this.events.push({ k: "reshape", x: t, z: e, r: a + 2 }, { k: "bigslam", x: t, z: e, r: n }));
  }
  raiseWall(t, e, n, i, r) {
    let o = Math.sin(n),
      a = Math.cos(n),
      c = Math.max(1, Math.round(i / 4.4)),
      l = i / c,
      u = 0;
    for (let h = 0; h < c; h++) {
      let p = (h + 0.5) * l - i / 2,
        d = t + o * p,
        f = e + a * p;
      if (
        !this.map.ok(d, f) ||
        this.bases.some((m) => At(m.x - d, m.z - f) < kn + 5) ||
        this.defs.some((m) => At(m.x - d, m.z - f) < m.r + 2.5)
      )
        continue;
      let x = [];
      for (let m = Math.floor(f - 4); m <= f + 4; m++)
        for (let y = Math.floor(d - 4); y <= d + 4; y++) {
          let b = y + 0.5 - d,
            w = m + 0.5 - f;
          Math.abs(b * o + w * a) <= l / 2 + 0.3 &&
            Math.abs(b * a - w * o) <= 2 &&
            y >= 0 &&
            m >= 0 &&
            y < this.map.W &&
            m < this.map.H &&
            this.map.walk[m * this.map.W + y] &&
            x.push(m * this.map.W + y);
        }
      if (!x.length) continue;
      let g = this.spawnMon("wall", d, f, 0, 1, 1, !1, 0, !0);
      ((g.yaw = n),
        (g.cells = x),
        this.map.block(x, !0),
        this.walls.push({ m: g, t: 0, dur: r }),
        u++,
        this.events.push({ k: "wallup", x: d, z: f }));
    }
    u && this.repath(t, e, i);
  }
  dropWall(t) {
    t.cells &&
      (this.map.block(t.cells, !1),
      this.events.push({ k: "walldown", x: t.x, z: t.z }),
      (t.cells = null));
  }
  repath(t, e, n) {
    for (let i of this.defs) {
      if (i.state !== "move" || At(i.x - t, i.z - e) > n + 120) continue;
      let r = this.map.flow(i.slot[0], i.slot[1], { cls: i.cls, stop: [[i.x, i.z]] });
      this.reaches(r, i) && (i.field = r);
    }
  }
  stepAcid(t) {
    let e = this.map;
    for (let n of this.defs)
      ((n.code = e.codeAt(n.x, n.z)),
        n.code === re.ACID &&
          ((n.hp -= n.max * Ix * [1, 0.5, 0.25][this.adapt("E02")] * t),
          (n.hit = Math.max(n.hit, 0.05))));
    for (let n of this.mons)
      n.alt > 1 ||
        n.under ||
        Nt[n.type].static ||
        ((n.code = e.codeAt(n.x, n.z)),
        n.code === re.ACID && this.damage(n, n.max * Ix * t, { pct: t }));
  }
  stepBases(t) {
    let e = this.map;
    for (let n of this.bases) {
      if (
        (n.alarm > 0 && (n.alarm -= t), n.launchCd > 0 && (n.launchCd -= t), n.state === "packing")
      )
        ((n.t += t),
          n.t >= 5 &&
            ((n.t = 0),
            n.launch
              ? ((n.state = "flying"),
                (n.launch.x0 = n.x),
                (n.launch.z0 = n.z),
                this.board(n),
                this.events.push({ k: "launch", x: n.x, z: n.z, i: n.i, n: n.cargo.length }))
              : (n.state = "moving")));
      else if (n.state === "flying") {
        this.stepFlight(n, t);
        continue;
      } else if (n.state === "deploying")
        ((n.t += t),
          n.t >= 3 &&
            ((n.state = "deployed"),
            (n.t = 0),
            n.point >= 0 && (n.res = this.points[n.point].res),
            this.events.push({ k: "deployed", i: n.i })));
      else if (n.state === "moving") {
        let i = At(n.dest.x - n.x, n.dest.z - n.z),
          r = Jw * e.slow(n.x, n.z) * this.weather.speedK(n, !1);
        if (i < 0.15) {
          let l = n.dest.point;
          l >= 0 && !this.bases.some((u) => u !== n && u.point === l)
            ? ((n.state = "deploying"),
              (n.point = l),
              (n.t = 0),
              (n.x = n.dest.x),
              (n.z = n.dest.z))
            : (n.state = "idle");
          continue;
        }
        let o =
          i < 6 && e.line(n.x, n.z, n.dest.x, n.dest.z, 3)
            ? [(n.dest.x - n.x) / i, (n.dest.z - n.z) / i]
            : e.steer(n.field, n.x, n.z);
        o || (o = [(n.dest.x - n.x) / i, (n.dest.z - n.z) / i]);
        let a = Math.min(i, r * t);
        ((n.x += o[0] * a), (n.z += o[1] * a), this.crush(n.x, n.z, kn * 0.85));
        let c = Math.atan2(o[0], o[1]);
        n.yaw = Zn(n.yaw, c, t * 1.5);
      }
      n.state !== "deployed"
        ? ((n.chaseT -= t),
          n.chaseT <= 0 && ((n.chaseT = 2.5), (n.chase = e.flow(n.x, n.z, { maxDist: 130 }))))
        : (n.chase = null);
    }
  }
  board(t) {
    let e = (i, r, o) => At(i - t.x, r - t.z) < $w + o;
    if (
      ((t.cargo = this.defs
        .filter(
          (i) =>
            i.hp > 0 &&
            i.state !== "board" &&
            e(i.x, i.z, i.r) &&
            (i.state !== "move" || !i.slot || e(i.slot[0], i.slot[1], 40))
        )
        .map((i) => ({ u: i, dx: i.x - t.x, dz: i.z - t.z }))),
      !t.cargo.length)
    )
      return;
    let n = new Set(t.cargo.map((i) => i.u));
    this.defs = this.defs.filter((i) => !n.has(i));
    for (let i of this.mons) i.tu && n.has(i.tu) && (i.tu = null);
  }
  unload(t) {
    for (let { u: e, dx: n, dz: i } of t.cargo || []) {
      let r = this.map.nearestOk(t.x + n, t.z + i, e.cls, 40) ||
        this.map.nearestOk(t.x, t.z, e.cls, 60) || [t.x, t.z];
      ((e.x = e.lx = r[0]),
        (e.z = e.lz = r[1]),
        (e.state = "idle"),
        (e.post = [r[0], r[1]]),
        (e.field = e.slot = e.target = null),
        (e.stuck = 0),
        delete e.rally,
        this.defs.push(e));
    }
    t.cargo = null;
  }
  stepFlight(t, e) {
    let n = t.launch;
    n.t += e;
    let i = Math.min(1, n.t / n.T),
      r = i * i * (3 - 2 * i),
      o = t.dest.x - n.x0,
      a = t.dest.z - n.z0;
    if (
      ((t.x = n.x0 + o * r),
      (t.z = n.z0 + a * r),
      (t.alt = Math.sin(Math.PI * i) * 55),
      (t.yaw = Zn(t.yaw, Math.atan2(o, a), e * 2)),
      i < 1)
    )
      return;
    ((t.x = t.dest.x),
      (t.z = t.dest.z),
      (t.alt = 0),
      (t.launch = null),
      (t.launchCd = Ww),
      this.crush(t.x, t.z, kn * 0.9),
      this.podHit({ type: "base", x: t.x, z: t.z }),
      this.unload(t));
    let c = t.dest.point;
    c >= 0 && !this.bases.some((l) => l !== t && l.point === c)
      ? ((t.state = "deploying"), (t.point = c), (t.t = 0))
      : ((t.state = "idle"), (t.point = -1));
    for (let l of this.mons)
      !l.den &&
        l.tb === t.i &&
        (l.tb = this.bases.reduce(
          (u, h) =>
            At(h.x - l.x, h.z - l.z) < At(this.bases[u].x - l.x, this.bases[u].z - l.z) ? h.i : u,
          t.i
        ));
    for (let l of [...this.fields.keys()]) ((l / 100) | 0) === t.i && this.fields.delete(l);
    (this.want.add(t.i * 100), this.events.push({ k: "landed", i: t.i, x: t.x, z: t.z }));
  }
  stepPods(t) {
    for (let e of this.pods)
      if (((e.t += t), !(e.done || e.t < e.dur)))
        if (((e.done = !0), this.podHit(e), e.carry)) this.arrive(e);
        else if (e.kind === "unit") {
          let n = this.spawnDef(e.type, e.x, e.z);
          ((n.born = this.time), e.rally !== void 0 && (n.rally = e.rally));
        } else e.kind === "build" && this.raise(e.type, e.x, e.z);
    this.pods = this.pods.filter((e) => e.t < e.dur + 2.1);
  }
  podHit(t) {
    let e = ki(t.type);
    for (let n of this.mons) {
      if (n.final || Nt[n.type].boss || Nt[n.type].titan) continue;
      let i = At(n.x - t.x, n.z - t.z) - n.r * 0.6;
      i < e.blast && this.damage(n, e.dmg * (i < e.blast * 0.55 ? 1 : 0.55));
    }
    this.events.push({ k: "land", x: t.x, z: t.z, type: t.type, r: e.blast, size: e.size });
  }
  crush(t, e, n) {
    let i = this.map.crush(t, e, n);
    i.length && this.events.push({ k: "crush", cells: i });
  }
  blast(t) {
    let { tx: e, tz: n, splash: i, kind: r } = t;
    if (r === "acid") {
      let o = [1, 0.75, 0.6][this.adapt("E02")];
      ((this.bossHit = !!t.boss),
        this.dhash.each(e, n, i + 8, (a) => {
          At(a.x - e, a.z - n) - a.r * 0.6 < i && this.hurt(a, t.dmg * o * this.areaK(a));
        }));
      for (let a of this.works) At(a.x - e, a.z - n) - a.r * 0.6 < i && this.hurt(a, t.dmg);
      for (let a of this.bases) At(a.x - e, a.z - n) < kn + i * 0.5 && this.hitBase(a, t.dmg * 0.5);
      this.bossHit = !1;
    } else {
      this.mhash.each(e, n, i + 10, (a) => {
        if ((a.alt > 5 && r !== "strike" && r !== "mini") || (r === "strike" && a.final)) return;
        let c = At(a.x - e, a.z - n) - a.r * 0.6;
        c < i &&
          (this.damage(
            a,
            t.dmg * (c < i * 0.55 ? 1 : 0.55) * (t.vsBig && Nt[a.type].big ? t.vsBig : 1),
            t.src
              ? { src: t.src, ammo: t.ammo, direct: t.kind === "tank" || t.kind === "plasma" }
              : void 0
          ),
          t.ammo === "chay" && (a.burnT = mm));
      });
      let o = t.bomb
        ? 0
        : r === "arty" || r === "strike"
          ? i * (t.src && t.src.type === "sieu_phao" ? 0.36 : 0.72)
          : r === "rocket"
            ? i * 0.7
            : r === "tank"
              ? 3.4
              : 0;
      (o && (this.crush(e, n, o), this.terrain.crater(e, n, o)),
        t.ammo === "hat_nhan"
          ? this.addZone(e, n, i)
          : t.burn
            ? this.fires.push({ x: e, z: n, r: i * 2, t: 0, dur: t.burnT, dps: t.burn })
            : t.ammo === "chay" &&
              this.fires.push({ x: e, z: n, r: i * 0.8, t: 0, dur: mm, dps: 0 }));
    }
    this.events.push({
      k: "boom",
      x: e,
      z: n,
      r: i,
      kind: t.bomb ? "mini" : r,
      ammo: t.ammo || "",
    });
  }
  hitBase(t, e) {
    t.state !== "flying" &&
      ((t.hp -= e),
      t.alarm <= 0 && this.events.push({ k: "attack", i: t.i, name: t.name }),
      (t.alarm = 4));
  }
  shot(t, e) {
    return !t || this.map.clearShot(t.x, t.z, t.y, e.x, e.z, this.monY(e));
  }
  nearestMon(t, e, n, i = !1, r = 0, o = null) {
    let a = null,
      c = 1e9;
    return (
      this.mhash.each(t, e, n + 10, (l) => {
        if (l.hp <= 0 || (l.alt > 5 && !i) || !this.canSee(l)) return;
        let u = At(l.x - t, l.z - e) - l.r,
          h = l.den ? u + 1e3 : u;
        u <= n && u >= r && h < c && this.shot(o, l) && ((c = h), (a = l));
      }),
      a
    );
  }
  nearestFlyer(t, e, n, i = null) {
    let r = null,
      o = 1e9;
    return (
      this.mhash.each(t, e, n + 10, (a) => {
        if (a.hp <= 0 || !Nt[a.type].fly || !this.canSee(a)) return;
        let c = At(a.x - t, a.z - e) - a.r;
        c <= n && c < o && this.shot(i, a) && ((o = c), (r = a));
      }),
      r
    );
  }
  biggestMon(t, e, n, i = null) {
    let r = null,
      o = -1e9;
    return (
      this.mhash.each(t, e, n + 10, (a) => {
        if (a.hp <= 0 || !this.canSee(a)) return;
        let c = At(a.x - t, a.z - e) - a.r;
        if (c > n) return;
        let l = (a.type === "te" ? 4e4 : a.den ? 1 : Nt[a.type].hp) - c * 3;
        l > o && this.shot(i, a) && ((o = l), (r = a));
      }),
      r
    );
  }
  clusterTarget(t, e, n) {
    let i = [];
    for (let a of this.mons) {
      if (a.hp <= 0 || a.alt > 5 || !this.canSee(a)) continue;
      let c = At(a.x - t.x, a.z - t.z);
      c <= e.range && c >= e.minRange && i.push(a);
    }
    if (!i.length) return null;
    let r = null,
      o = -1;
    for (let a = 0; a < 16; a++) {
      let c = i[(this.rnd() * i.length) | 0],
        l = 0;
      (this.mhash.each(c.x, c.z, n, (u) => {
        At(u.x - c.x, u.z - c.z) < n && (l += u.den ? 4 : Nt[u.type].big ? 14 : 1);
      }),
        l > o && ((o = l), (r = c)));
    }
    return r;
  }
  stepBoard(t, e, n) {
    let i = this.stored.find((c) => c.u === t);
    if (!i) {
      t.state = "idle";
      return;
    }
    let r = i.x - t.x,
      o = i.z - t.z,
      a = At(r, o);
    if (a > 0.3) {
      let c = Math.min(a, Math.max(a / Math.max(0.25, wr - 1.2 - i.t), e.speed * 2) * n);
      ((t.x += (r / a) * c),
        (t.z += (o / a) * c),
        (t.yaw = Zn(t.yaw, Math.atan2(r, o), n * 10)),
        (t.aim = t.yaw),
        (t.walking = 0.2),
        (t.anim += n * e.speed * e.stride * 2));
    } else ((t.walking = 0), (t.anim += n * 0.25));
  }
  bsInit(n) {
    n.bs = {
      core: new BatSon(BSD, this.bsD || BS_DMG),
      clip: null,
      t: 0,
      i: 0,
      f: 0,
      yawLock: n.yaw,
      ox: n.x,
      oz: n.z,
      dashL: 0,
      dashP: 0,
      v: 0,
      log: [],
      last4: null,
      dodge: 0,
      fleeing: !1,
      stuckT: 0,
      giveUp: 0,
      giveId: 0,
      castN: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      hits: 0,
      kills: 0,
      E: null,
      idleT: 0,
    };
  }
  bsCancel(n) {
    let b = n.bs;
    b && b.core.active && (b.core.cancel(), (b.clip = null), (b.dodge = 0), (b.dashL = 0));
  }
  bsEnemies(n, R) {
    let out = [];
    this.mhash.each(n.x, n.z, R, (m) => {
      if (m.hp <= 0 || m.gone || m.under || m.alt > 5) return;
      let f = Nt[m.type];
      if (f.den || f.static || !this.canSee(m)) return;
      At(m.x - n.x, m.z - n.z) <= R && out.push(m);
    });
    return out;
  }
  bsLoc(n, m, yaw) {
    let S = BS_S,
      sn = Math.sin(yaw),
      cs = Math.cos(yaw),
      dx = m.x - n.x,
      dz = m.z - n.z;
    return [(dx * cs - dz * sn) / S, (dx * sn + dz * cs) / S];
  }
  bsDashLimit(n, yaw) {
    let S = BS_S,
      L = 4.4 * S,
      sn = Math.sin(yaw),
      cs = Math.cos(yaw),
      c = n.cls,
      q = 0;
    for (; q < L; q += 3) {
      if (!this.map.ok(n.x + sn * (q + 3), n.z + cs * (q + 3), c)) break;
    }
    let lim = Math.min(L, q);
    this.mhash.each(n.x + sn * L * 0.5, n.z + cs * L * 0.5, L * 0.5 + 30, (m) => {
      let f = Nt[m.type];
      if (m.hp <= 0 || m.alt > 5 || !(f.big || f.boss || f.titan || f.den || f.static) || m.under)
        return;
      let dx = m.x - n.x,
        dz = m.z - n.z,
        p = dx * sn + dz * cs,
        pe = Math.abs(dx * cs - dz * sn);
      if (p > 0 && pe < m.r + n.r * 0.7) lim = Math.min(lim, Math.max(0, p - m.r - n.r * 0.7 - 2));
    });
    return lim;
  }
  bsObs(n, E, b) {
    let S = BS_S,
      yaw = n.yaw,
      sn = Math.sin(yaw),
      cs = Math.cos(yaw),
      T = this.time,
      o = {
        near: 0,
        sectors: 0,
        leader: !1,
        escorts: 0,
        holdUlt: !1,
        manualUlt: !1,
        telegraph: !1,
        recentHeavyHit: !1,
        clearLane: !1,
        blockers: 0,
        externalMovement: !0,
        allyThreat: !1,
        explosiveRisk: !1,
        pouncing: !1,
        lifted: !1,
        leaderInReach: !1,
        bigInReach: !1,
        bothSides: !1,
        inReach: !1,
      },
      quad = [0, 0, 0, 0],
      L = 0,
      R = 0,
      lNear = null,
      escN = 0,
      lFar = null,
      lFarD = 1e9,
      bigNear = !1,
      heavy = 0;
    for (let k of b.log) T - k[0] < 0.8 && (heavy += k[1]);
    for (let m of E) {
      let f = Nt[m.type];
      if (T < (b.ignSm || 0) && !(f.special || f.boss || f.titan || f.big)) continue;
      let dx = m.x - n.x,
        dz = m.z - n.z,
        lx = (dx * cs - dz * sn) / S,
        lz = (dx * sn + dz * cs) / S,
        d = Math.hypot(lx, lz),
        rm = Math.max(m.r / S, 0.5),
        edge = d - rm,
        ang = Math.atan2(lx, lz),
        big = f.big || f.boss || f.titan,
        still = Math.hypot(m.vx || 0, m.vz || 0) < 2.5 || m.attacking;
      if (edge <= 3.4) {
        o.near++;
        quad[
          Math.floor((((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 2)) % 4
        ] = 1;
        if (f.special) lNear = lNear || m;
        else escN++;
      }
      if (edge <= 2.6 && lz > -0.3) {
        lx > 0.3 ? L++ : lx < -0.3 && R++;
      }
      if (lz > 0 && Math.abs(ang) <= 0.75 && edge <= 2.5) o.inReach = !0;
      if (lz > 0 && Math.abs(ang) <= 0.5 && edge <= 2.7 && big && still) o.bigInReach = !0;
      if (lz > 0 && Math.abs(ang) <= 0.5 && edge <= 2.7 && f.special) o.leaderInReach = !0;
      if (f.special && edge > 3.4 && lz > 2 && Math.abs(ang) < 0.6 && d <= 16 && d < lFarD) {
        lFar = m;
        lFarD = d;
      }
      if (big && lz > 0 && Math.abs(ang) < 0.9 && edge <= 3.2) bigNear = !0;
      if (f.leap && m.leap && m.leap.t < 0.4 && m.leap.u !== n) {
        let [ex, ez] = this.bsLoc(n, { x: m.leap.x1, z: m.leap.z1 }, yaw);
        Math.hypot(ex, ez) <= 3.4 + rm && ez > -0.5 && (o.pouncing = !0);
      }
      if (!f.big && lz > 0 && Math.abs(ang) < 0.6 && edge <= 1.9) {
        let near = !1;
        this.dhash.each(m.x, m.z, 30, (a) => {
          a !== n &&
            (a.type === "cong_binh" || a.type === "xa_thu") &&
            At(a.x - m.x, a.z - m.z) < a.r + m.r + 12 &&
            (near = !0);
        });
        if (near) {
          o.allyThreat = !0;
          if (f.boom) {
            let any = !1;
            this.dhash.each(m.x, m.z, f.boom.r + 34, (a) => {
              a !== n && a.hp > 0 && At(a.x - m.x, a.z - m.z) < f.boom.r + 34 && (any = !0);
            });
            any && (o.explosiveRisk = !0);
          }
        }
      }
      if (
        f.special &&
        m.cast &&
        m.cast.t <= 0.45 &&
        m.cast.t >= 0.3 &&
        edge <= 7 &&
        m.cast.r <= 24 &&
        At(n.x - m.cast.tx, n.z - m.cast.tz) <= m.cast.r + n.r
      )
        o.telegraph = !0;
    }
    o.near >= 0 && (o.sectors = quad[0] + quad[1] + quad[2] + quad[3]);
    if (L && R) o.bothSides = !0;
    if (lNear) {
      o.leader = !0;
      o.escorts = escN;
    } else if (lFar) {
      o.leader = !0;
      o.escorts = 0;
      let [fx, fz] = this.bsLoc(n, lFar, yaw),
        d = Math.hypot(fx, fz),
        ux = fx / d,
        uz = fz / d,
        blk = 0,
        bad = !1;
      for (let m of E) {
        if (m === lFar) continue;
        let f = Nt[m.type],
          [lx, lz] = this.bsLoc(n, m, yaw),
          p = lx * ux + lz * uz,
          q = Math.abs(lx * uz - lz * ux),
          rm = Math.max(m.r / S, 0.5);
        if (p < 0.3 || p > Math.min(4.8, d)) continue;
        if (f.big || f.boss || f.titan) {
          q < 1.8 + rm && (bad = !0);
        } else q < 1.4 + rm * 0.5 && blk++;
      }
      o.blockers = blk;
      o.clearLane = !bad && blk <= 14 && this.bsDashLimit(n, yaw + Math.atan2(fx, fz)) >= 3.3 * S;
      b.laneYaw = yaw + Math.atan2(fx, fz);
    }
    o.recentHeavyHit = bigNear && heavy >= n.max * 0.015;
    if (b.last4 && T - b.last4.t < 1.3) {
      let m = b.last4.m;
      if (m.hp > 0 && !m.gone) {
        let [lx, lz] = this.bsLoc(n, m, yaw);
        Math.hypot(lx, lz) - m.r / S <= 3.0 && lz > 0 && (o.lifted = !0);
      }
    }
    return o;
  }
  bsStartCast(n, b, i, yawLock) {
    let clip = b.core.start(i, this.time);
    if (!clip) return !1;
    b.clip = clip;
    b.t = 0;
    b.f = 0;
    b.i = i;
    b.h0 = b.hits;
    b.yawLock = yawLock;
    n.yaw = yawLock;
    n.aim = yawLock;
    b.ox = n.x;
    b.oz = n.z;
    b.dashL = i === 10 || i === 1 ? this.bsDashLimit(n, yawLock) : 0;
    b.dashP = 0;
    b.dodge = 0;
    b.castN[i]++;
    b.v = 0;
    b.dmgFlag = !1;
    this.events.push({ k: "bs_cast", id: n.id, i, x: n.x, z: n.z, yaw: yawLock });
    return !0;
  }
  bsTargets(n, b) {
    let S = BS_S,
      yaw = b.yawLock,
      E = b.E || [],
      out = [];
    for (let m of E) {
      if (m.hp <= 0 || m.gone) continue;
      let f = Nt[m.type],
        [lx, lz] = this.bsLoc(n, m, yaw),
        plate = f.plate || 1;
      out.push({
        id: m.id,
        x: lx,
        z: lz,
        y: 0,
        r: Math.max(m.r / S, 0.5),
        h: Math.max(f.h / S, 0.4),
        armor: Math.min(0.85, 1 - plate),
        big: !!(f.big || f.boss || f.titan),
        boss: !!(f.boss || f.titan),
        flying: m.alt > 5,
        dead: !1,
        m,
      });
    }
    return out;
  }
  bsHitFx(n, b, ev, m) {
    let S = BS_S,
      yaw = b.yawLock,
      sn = Math.sin(yaw),
      cs = Math.cos(yaw),
      px = ev.p[0],
      pz = ev.p[2],
      wx = n.x + S * (px * cs + pz * sn),
      wz = n.z + S * (-px * sn + pz * cs),
      heavy =
        (ev.i === 13 && ev.k > 0) ||
        (ev.i === 11 && ev.k === 2) ||
        ev.i === 1 ||
        ev.i === 10 ||
        (ev.i === 12 && ev.k === 2);
    this.events.push({
      k: "bs_hit",
      x: wx,
      z: wz,
      y: ev.p[1] * S,
      i: ev.i,
      kk: ev.k,
      heavy,
      big: !!(m && (Nt[m.type].big || Nt[m.type].boss)),
    });
  }
  bsPush(n, m, dirx, dirz, cells) {
    let f = Nt[m.type];
    if (f.big || f.boss || f.titan || m.hp <= 0 || m.den) return;
    let d = cells * BS_S,
      l = Math.hypot(dirx, dirz) || 1,
      ux = dirx / l,
      uz = dirz / l;
    for (let q = 0; q < 4; q++) this.move(m, ux, uz, d / 4);
    m.stunU = Math.max(m.stunU || 0, this.time + 0.45);
    m.vx = m.vz = 0;
    m.attacking = !1;
    m.leap = null;
    m.atk = 0;
    this.events.push({ k: "bs_shove", x: m.x, z: m.z, dx: ux, dz: uz, r: m.r });
  }
  bsEmit(n, b, ev) {
    let m = ev.t ? ev.t.m : null;
    if (!m) return;
    m = (b.byId || (b.byId = new Map())).get(ev.id) || m;
    if (!m || m.hp <= 0) return;
    let was = m.hp;
    this.damage(m, ev.damage * this.mul(n.type, "dmg"), { src: n });
    b.hits++;
    m.hp <= 0 && was > 0 && b.kills++;
    this.bsHitFx(n, b, ev, m);
    let i = ev.i,
      k = ev.k,
      S = BS_S,
      sn = Math.sin(b.yawLock),
      cs = Math.cos(b.yawLock),
      [lx] = this.bsLoc(n, m, b.yawLock);
    if (!ev.canDisplace) return;
    if (i === 1 || i === 10) this.bsPush(n, m, lx >= 0 ? cs : -cs, lx >= 0 ? -sn : sn, 2);
    else if (i === 4) {
      let was = m.leap;
      this.bsPush(n, m, cs, -sn, 2);
      b.last4 = { m, t: this.time };
      m.leapCd = Math.max(m.leapCd || 0, 3);
    } else if (i === 7 && k === 0) {
      let dx = m.x - n.x,
        dz = m.z - n.z;
      this.bsPush(n, m, dx, dz, 1);
    } else if (i === 9) {
      let boom = Nt[m.type].boom,
        near = !1;
      if (boom)
        this.dhash.each(m.x + sn * 3 * S, m.z + cs * 3 * S, boom.r + 30, (a) => {
          a !== n && a.hp > 0 && (near = !0);
        });
      near || this.bsPush(n, m, sn, cs, 3);
    } else if (i === 12 && k === 1) this.bsPush(n, m, cs, -sn, 2);
    else if (i === 13 && k === 1) {
      let dx = m.x - n.x,
        dz = m.z - n.z;
      this.bsPush(n, m, dx, dz, 2);
    }
    if (i === 12 && k === 0 && !(Nt[m.type].boss || Nt[m.type].titan) && m.cast) {
      m.cast = null;
      m.gap = Math.max(m.gap || 0, 2.5);
      swMiss(this, m);
      this.events.push({ k: "bs_interrupt", x: m.x, z: m.z });
    }
  }
  bsFocus(n, E, b) {
    let best = null,
      bs = 1e9,
      T = this.time;
    for (let m of E) {
      let f = Nt[m.type],
        d = At(m.x - n.x, m.z - n.z),
        c = f.special ? d * 0.35 : f.boss || f.titan ? d * 0.8 : d;
      if (b.giveUp > T && b.giveId === m.id) continue;
      if (T < (b.ignSm || 0) && !(f.special || f.boss || f.titan || f.big)) continue;
      if (c < bs) {
        bs = c;
        best = m;
      }
    }
    return best;
  }
  bsMoveTo(n, b, tx, tz, spd, dt, stopD) {
    let dx = tx - n.x,
      dz = tz - n.z,
      d = At(dx, dz);
    if (d <= stopD) return 0;
    let T = this.time,
      c = n.cls && this.map.ok(n.x, n.z, n.cls) ? n.cls : 0,
      step = Math.min(d - stopD, spd * dt),
      pick = null;
    if (this.map.line(n.x, n.z, tx, tz, c)) pick = [dx / d, dz / d];
    else {
      if (!b.fl || T - b.flT > 1.2 || At(b.flx - tx, b.flz - tz) > 25 || b.flc !== c) {
        let p = this.map.nearestOk(tx, tz, c, 40);
        b.fl = p ? this.map.flow(p[0], p[1], { cls: c, maxDist: 260 }) : null;
        b.flT = T;
        b.flx = tx;
        b.flz = tz;
        b.flc = c;
      }
      let h = b.fl ? this.map.steer(b.fl, n.x, n.z) : null;
      h && (pick = h);
    }
    if (!pick) {
      let ux = dx / d,
        uz = dz / d;
      for (let k of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
        let a = Math.atan2(ux, uz) + k * 0.6,
          hx = Math.sin(a),
          hz = Math.cos(a);
        if (this.map.ok(n.x + hx * (n.r * 0.8 + step), n.z + hz * (n.r * 0.8 + step), c)) {
          pick = [hx, hz];
          break;
        }
      }
    }
    if (!pick) return 0;
    let x0 = n.x,
      z0 = n.z;
    this.move(n, pick[0], pick[1], step);
    n.yaw = Zn(n.yaw, Math.atan2(pick[0], pick[1]), dt * 9);
    n.aim = n.yaw;
    n.walking = 0.15;
    n.anim += dt;
    let mv = At(n.x - x0, n.z - z0);
    return mv / dt;
  }
  stepBatSon(n, i, dt, o) {
    let b = n.bs;
    if (!b) return !1;
    let T = this.time,
      S = BS_S;
    b.vm = b.px === void 0 ? 0 : At(n.x - b.px, n.z - b.pz) / Math.max(dt, 0.001);
    b.px = n.x;
    b.pz = n.z;
    for (; b.log.length && T - b.log[0][0] > 1;) b.log.shift();
    if (n.state === "board") {
      this.bsCancel(n);
      return !1;
    }
    let core = b.core;
    if (core.active) {
      let a = core.active,
        sk = a.skill;
      b.t += dt;
      b.f = Math.min(Math.round(sk.sec * 60), Math.floor(b.t * 60 + 1e-6));
      n.yaw = b.yawLock;
      n.aim = b.yawLock;
      n.walking = 0;
      if (b.i === 12) b.dodge = b.f >= 12 && b.f <= 30 ? 1 : 0;
      if (b.dashL > 0) {
        let fr = Math.min(b.f, BSD.rootz.length - 1),
          dz = Math.min(BSD.rootz[fr], 4.4) * S;
        dz = Math.min(dz, b.dashL);
        let d = dz - b.dashP;
        if (d > 0.01) {
          let x0 = n.x,
            z0 = n.z;
          this.move(n, Math.sin(b.yawLock), Math.cos(b.yawLock), d);
          let mv = At(n.x - x0, n.z - z0);
          b.dashP += mv > d * 0.3 ? d : d;
          mv < d * 0.3 && (b.dashL = 0);
          n.x !== x0 || n.z !== z0 ? (n.walking = 0.15) : 0;
          this.events.length < 4e4 &&
            Math.random() < 0.35 &&
            this.events.push({ k: "bs_dust", x: n.x, z: n.z, r: n.r });
        }
      }
      b.E = this.bsEnemies(n, BS_REACH * S * 2 + 70);
      b.byId = null;
      let list = this.bsTargets(n, b);
      b.byId = new Map(list.map((t) => [t.id, t.m]));
      core.tick(
        T - 0,
        () => list.map((t) => ({ ...t })),
        (ev) => {
          let t = list.find((q) => q.id === ev.id);
          ev.t = t;
          this.bsEmit(n, b, ev);
        }
      );
      if (!core.active) {
        let ci = b.i;
        if (b.hits === b.h0 && ci !== 13) {
          b.whiff = (b.whiff || 0) + 1;
          (b.whiff >= 2 &&
            (core.cd[core.key(ci)] = Math.max(
              core.cd[core.key(ci)] || 0,
              T + 1.5 + Math.min(b.whiff, 6) * 0.7
            )),
            b.whiff >= 3 && (b.ignSm = T + 4));
        } else b.whiff = 0;
        b.clip = null;
        b.dodge = 0;
        b.dashL = 0;
        b.idleT = 0;
      }
      return !0;
    }
    b.v = 0;
    b.E = this.bsEnemies(n, 150);
    let E = b.E;
    let near = E.length ? this.bsFocus(n, E, b) : null,
      hpFrac = n.hp / n.max;
    if (n.state === "move") {
      if (!o && near) {
        let obs = this.bsObs(n, E, b),
          sk = core.choose(obs, T);
        if (sk && this.bsAim(n, E, b, obs, sk, dt)) return !0;
      }
      return !1;
    }
    let spd =
      ee.bat_son.speed *
      this.mul(n.type, "spd") *
      this.map.slow(n.x, n.z) *
      this.weather.speedK(n) *
      (n.slowT > 0 ? n.slowK : 1) *
      this.mudK(n);
    if (hpFrac < 0.22) b.fleeing = !0;
    else if (hpFrac > 0.5) b.fleeing = !1;
    let cornered = !1;
    if (!o && near) {
      let obs = this.bsObs(n, E, b),
        sk = core.choose(obs, T);
      if (sk) {
        let r = this.bsAim(n, E, b, obs, sk, dt);
        if (r) return !0;
        cornered = !0;
      } else cornered = obs.near > 0;
    }
    if (b.fleeing && !cornered) {
      let rs = this.works
          .filter((w) => w.type === "sua_chua" && w.prog >= 1 && w.packing === void 0 && w.hp > 0)
          .sort((a, c) => At(a.x - n.x, a.z - n.z) - At(c.x - n.x, c.z - n.z))[0],
        px = rs ? rs.x : n.post[0],
        pz = rs ? rs.z : n.post[1];
      b.v = this.bsMoveTo(n, b, px, pz, spd * 1.05, dt, rs ? rs.r + n.r + 6 : 8);
      return !0;
    }
    if (near && !b.fleeing) {
      let f = Nt[near.type],
        d = At(near.x - n.x, near.z - n.z),
        leash = At(near.x - n.post[0], near.z - n.post[1]);
      if (f.special || leash < 190 || d < 60) {
        let stop = BS_REACH * S * 0.78 + near.r;
        if (d > stop) {
          let mv = this.bsMoveTo(n, b, near.x, near.z, spd, dt, stop);
          b.v = mv;
          if (mv < spd * 0.2) {
            b.stuckT += dt;
            b.stuckT > 2.2 && ((b.giveUp = T + 4), (b.giveId = near.id), (b.stuckT = 0));
          } else b.stuckT = 0;
        } else {
          n.yaw = Zn(n.yaw, Math.atan2(near.x - n.x, near.z - n.z), dt * 10);
          n.aim = n.yaw;
          n.walking = 0;
        }
        return !0;
      }
    }
    let pd = At(n.post[0] - n.x, n.post[1] - n.z);
    if (pd > 8) {
      b.v = this.bsMoveTo(n, b, n.post[0], n.post[1], spd * 0.9, dt, 4);
      return !0;
    }
    n.walking = 0;
    return !0;
  }
  bsAim(n, E, b, obs, sk, dt) {
    let want = n.yaw;
    if (sk === 10 || sk === 1) {
      want = b.laneYaw ?? n.yaw;
    }
    let dif = uc(want - n.yaw);
    if (Math.abs(dif) > 0.22) {
      n.yaw = Zn(n.yaw, want, dt * 11);
      n.aim = n.yaw;
      n.walking = 0;
      return !0;
    }
    return this.bsStartCast(n, b, sk, n.yaw);
  }

  countUnit(t) {
    return (
      this.everyUnit().filter((u) => u.type === t && u.hp > 0).length +
      this.pods.filter((p) => !p.done && p.kind === "unit" && p.type === t && !p.carry).length
    );
  }

  hrInit(n) {
    n.hr = {
      t: 0,
      act: null,
      cd: n.type === "hoa_nguc" ? { nova: this.time + 25 } : {},
      vm: 0,
      fleeing: !1,
      stuckT: 0,
      giveUp: 0,
      giveId: 0,
      aim: n.yaw,
      pitch: 0,
      pitchT: 0,
      fl: 0,
      spinA: 0,
      shots: 0,
      fireT: 0,
      hits: 0,
      kills: 0,
      E: null,
      nextShot: 0,
      idleT: 0,
      mode: 0,
    };
  }
  hrEnemies(n, R, fly) {
    let out = [];
    this.mhash.each(n.x, n.z, R, (m) => {
      if (m.hp <= 0 || m.gone || m.under) return;
      if (m.alt > 5 && !fly) return;
      let f = Nt[m.type];
      if (f.den || f.static || !this.canSee(m)) return;
      At(m.x - n.x, m.z - n.z) <= R && out.push(m);
    });
    return out;
  }
  hrFocus(n, E, h) {
    let best = null,
      bs = 1e9,
      T = this.time;
    for (let m of E) {
      let f = Nt[m.type],
        d = At(m.x - n.x, m.z - n.z),
        c = f.special ? d * 0.35 : f.boss || f.titan ? d * 0.8 : d;
      if (h.giveUp > T && h.giveId === m.id) continue;
      if (c < bs) {
        bs = c;
        best = m;
      }
    }
    return best;
  }
  hrDmg(n, m, a, o) {
    let h = n.hr;
    a *= this.mul(n.type, "dmg");
    m.meltT > this.time && (a *= 1.3);
    let was = m.hp;
    this.damage(m, a, { src: n, direct: !!(o && o.direct), pct: o && o.pct });
    h.hits++;
    m.hp <= 0 && was > 0 && h.kills++;
    return a;
  }
  hrBurn(m) {
    m.hp > 0 && !Nt[m.type].special && (m.burnT = Math.max(m.burnT || 0, mm));
  }
  hrCount(E, x, z, R) {
    let c = 0;
    for (let m of E) At(m.x - x, m.z - z) <= R && c++;
    return c;
  }
  hrChoose(n, h, E, near) {
    let T = this.time,
      k = n.type,
      S = HRS[k],
      hp = n.hp / n.max,
      c = h.cd,
      rd = (s) => !(c[s] > T);
    let d = At(near.x - n.x, near.z - n.z),
      f = Nt[near.type],
      sp = E.some((m) => Nt[m.type].special && At(m.x - n.x, m.z - n.z) < 80);
    if (k === "hoa_nguc") {
      let c80 = this.hrCount(E, n.x, n.z, 80),
        c60 = this.hrCount(E, n.x, n.z, 60),
        c50 = this.hrCount(E, n.x, n.z, 50);
      if (rd("nova") && (c80 >= 14 || (sp && c80 >= 5) || (hp < 0.45 && c60 >= 7))) return "nova";
      if (
        rd("sweep") &&
        (c50 >= 7 || (c50 >= 4 && E.some((m) => Nt[m.type].big && At(m.x - n.x, m.z - n.z) < 40)))
      )
        return "sweep";
      if (
        rd("sea") &&
        d <= 96 &&
        d >= 38 &&
        (this.hrCount(E, near.x, near.z, 36) >= 6 || f.special || f.boss || f.titan)
      )
        return "sea";
      if (rd("flame") && d - near.r * 0.4 <= HRD.hoa_nguc.reach * 0.92) return "flame";
      return null;
    }
    let c110 = this.hrCount(E, n.x, n.z, 110);
    if (rd("rain") && (c110 >= 16 || ((f.boss || f.titan || sp) && c110 >= 6))) return "rain";
    if (rd("gren")) {
      let b = this.hrCluster(n, E, 130);
      if (b && (b.c >= 4 || ((f.special || f.big) && d <= 130))) return "gren";
    }
    if (rd("burst") && (f.special || f.boss || f.titan || f.big) && d <= 140) return "burst";
    return null;
  }
  hrCluster(n, E, R) {
    let best = null,
      bc = 0;
    for (let m of E) {
      if (m.alt > 5) continue;
      let d = At(m.x - n.x, m.z - n.z);
      if (d > R || d < 28) continue;
      let c = this.hrCount(E, m.x, m.z, 26);
      if (c > bc) {
        bc = c;
        best = { x: m.x, z: m.z, c };
      }
    }
    return best;
  }
  hrStart(n, h, k, near, E) {
    let S = HRS[n.type][k],
      T = this.time;
    h.act = { k, t: 0, done: 0, step: 0, tid: near.id, tx: near.x, tz: near.z };
    h.cd[k] = T + S.cd + S.dur;
    h.pitchT = 0;
    let yaw = Math.atan2(near.x - n.x, near.z - n.z);
    h.aim = yaw;
    n.aim = yaw;
    if (k === "gren") {
      let b = this.hrCluster(n, E, 130) || { x: near.x, z: near.z };
      h.act.tx = b.x;
      h.act.tz = b.z;
      h.aim = n.aim = Math.atan2(b.x - n.x, b.z - n.z);
    }
    if (k === "rain") {
      let cx = 0,
        cz = 0,
        c = 0;
      for (let m of E)
        if (m.alt <= 5 && At(m.x - n.x, m.z - n.z) <= 130) {
          cx += m.x;
          cz += m.z;
          c++;
        }
      c ? ((h.act.tx = cx / c), (h.act.tz = cz / c)) : 0;
      h.aim = n.aim = Math.atan2(h.act.tx - n.x, h.act.tz - n.z);
    }
    this.events.push({ k: "hr_cast", id: n.id, x: n.x, z: n.z, sk: k, type: n.type });
  }
  hrAct(n, h, E, near, dt) {
    let a = h.act,
      S = HRS[n.type][a.k],
      T = this.time,
      k = a.k;
    a.t += dt;
    n.walking = 0;
    h.v = 0;
    let tgt =
      near && a.k !== "gren" && a.k !== "rain" && a.k !== "sea" && a.k !== "nova" ? near : null;
    if (tgt) {
      let ya = Math.atan2(tgt.x - n.x, tgt.z - n.z);
      h.aim = Zn(h.aim, ya, dt * 9);
      n.aim = h.aim;
    }
    n.yaw = Zn(n.yaw, h.aim, dt * 7);
    let dir = h.aim,
      reach = HRD.hoa_nguc.reach;
    if (k === "flame") {
      if (a.t >= S.wind) {
        h.fl = 1;
        h.pitchT = -0.05;
        a.tk = (a.tk || 0) + dt;
        if (a.tk >= 0.1) {
          a.tk = 0;
          this.hrFlameTick(n, h, dir, reach, HRD.hoa_nguc.cone, S.dps * 0.1, !1);
        }
        if ((a.snd = (a.snd || 0) - dt) <= 0) {
          a.snd = 0.45;
          this.events.push({ k: "hr_flame", x: n.x, z: n.z });
        }
      }
    } else if (k === "sweep") {
      let u = Math.max(0, (a.t - S.wind) / (S.dur - S.wind));
      h.spinA = Math.min(1, u) * Math.PI * 3.2;
      if (a.t >= S.wind) {
        h.fl = 1;
        h.pitchT = -0.02;
        a.tk = (a.tk || 0) + dt;
        if (a.tk >= 0.14) {
          a.tk = 0;
          this.hrFlameTick(n, h, 0, S.r, 0, S.dps * 0.14, !0);
        }
        if ((a.snd = (a.snd || 0) - dt) <= 0) {
          a.snd = 0.45;
          this.events.push({ k: "hr_flame", x: n.x, z: n.z });
        }
      }
    } else if (k === "sea") {
      h.pitchT = -0.3;
      if (a.t >= S.wind && !a.done) {
        a.done = 1;
        for (let q = 0; q < 7; q++) {
          let an = h.aim + (q - 3) * 0.3,
            d = 34 + (q % 2) * 30 + Math.abs(q - 3) * 4,
            x = n.x + Math.sin(an) * d,
            z = n.z + Math.cos(an) * d,
            p = this.map.nearestOk(x, z, 0, 16);
          p && ((x = p[0]), (z = p[1]));
          this.fires.push({ x, z, r: 24, t: 0, dur: 9, dps: 600, nb: 1 });
          this.events.push({ k: "hr_boom", kind: "sea", x, z, r: 24, d: q * 0.06 });
        }
      }
    } else if (k === "nova") {
      h.pitchT = 1.2;
      if (a.t >= S.wind && !a.done) {
        a.done = 1;
        this.hrNova(n, h, S);
      }
    } else if (k === "burst") {
      h.pitchT = -0.03;
      let m = this.hrTarget(a, E, near);
      if (m) {
        let ya = Math.atan2(m.x - n.x, m.z - n.z);
        h.aim = Zn(h.aim, ya, dt * 12);
        n.aim = h.aim;
      }
      if (a.t >= S.wind) {
        let due = Math.floor((a.t - S.wind) / 0.12) + 1;
        while (a.step < Math.min(S.n, due) && m) {
          a.step++;
          this.hrShotAt(n, h, m, S.dmg, !0);
        }
      }
    } else if (k === "gren") {
      h.pitchT = 0.6;
      if (a.t >= S.wind && !a.done) {
        a.done = 1;
        this.hrLob(n, h, a.tx, a.tz, S, 1);
      }
    } else if (k === "rain") {
      h.pitchT = 0.65;
      if (a.t >= S.wind) {
        let due = Math.floor((a.t - S.wind) / 0.22) + 1;
        while (a.step < Math.min(S.n, due)) {
          let q = a.step++,
            an = q * 2.4 + 0.5,
            d = q ? S.r * 0.9 : 0;
          this.hrLob(n, h, a.tx + Math.sin(an) * d, a.tz + Math.cos(an) * d, S, q === 0 ? 1 : 0.6);
        }
      }
    }
    if (a.t >= S.dur) {
      h.act = null;
      h.fl = 0;
      h.spinA = 0;
      h.pitchT = 0;
    }
  }
  hrTarget(a, E, near) {
    let m = E.find((q) => q.id === a.tid && q.hp > 0 && !q.gone);
    return m || near;
  }
  hrFlameTick(n, h, dir, reach, cone, dmg, ring) {
    let sn = Math.sin(dir),
      cs = Math.cos(dir),
      T = this.time;
    this.mhash.each(n.x, n.z, reach + 10, (m) => {
      if (m.hp <= 0 || m.alt > 5 || m.under) return;
      let f = Nt[m.type];
      if (f.den) return;
      let dx = m.x - n.x,
        dz = m.z - n.z,
        d = At(dx, dz) - m.r * 0.5;
      if (d > reach) return;
      if (!ring) {
        let ang = Math.abs(uc(Math.atan2(dx, dz) - dir)),
          lim = cone + Math.atan2(m.r, Math.max(d, 6));
        if (ang > lim) return;
      }
      this.hrDmg(n, m, dmg, { direct: !0 });
      this.hrBurn(m);
    });
  }
  hrNova(n, h, S) {
    let R = S.r,
      x = n.x,
      z = n.z;
    this.mhash.each(x, z, R + 10, (m) => {
      if (m.hp <= 0 || m.alt > 5 || m.under) return;
      let f = Nt[m.type];
      if (f.den) return;
      let d = At(m.x - x, m.z - z) - m.r * 0.5;
      if (d > R) return;
      let k = 1 - (0.5 * d) / R;
      this.hrDmg(n, m, S.dmg * k, { pct: 1 });
      this.hrBurn(m);
      if (!(f.big || f.boss || f.titan || f.den)) {
        let l = Math.max(1, At(m.x - x, m.z - z));
        this.move(m, (m.x - x) / l, (m.z - z) / l, 6 * k);
      }
    });
    this.fires.push({ x, z, r: R * 0.55, t: 0, dur: 6, dps: 300, nb: 1 });
    this.events.push({ k: "hr_boom", kind: "nova", x, z, r: R, d: 0 });
  }
  hrShotAt(n, h, m, dmg, heavy) {
    this.hrDmg(n, m, dmg, { direct: !0 });
    h.shots++;
    h.fireT = 1.4;
    this.events.push({
      k: "hr_shot",
      id: n.id,
      tx: m.x,
      tz: m.z,
      ty: Nt[m.type].h * 0.6 + (m.alt || 0),
      heavy: !!heavy,
      x: n.x,
      z: n.z,
    });
  }
  hrLob(n, h, tx, tz, S, imp) {
    let T = this.time;
    h.shots++;
    h.fireT = 1.4;
    this.hrPend || (this.hrPend = []);
    this.hrPend.push({ at: T + S.T, x: tx, z: tz, r: S.r, life: S.life, imp: S.imp * imp, src: n });
    this.events.push({ k: "hr_gren", id: n.id, x: n.x, z: n.z, tx, tz, T: S.T });
  }
  hrZones(dt) {
    let T = this.time;
    if (this.hrPend && this.hrPend.length) {
      let keep = [];
      for (let p of this.hrPend) {
        if (T < p.at) {
          keep.push(p);
          continue;
        }
        let n = p.src;
        this.mhash.each(p.x, p.z, p.r + 6, (m) => {
          if (m.hp <= 0 || m.alt > 5 || m.under || Nt[m.type].den) return;
          if (At(m.x - p.x, m.z - p.z) - m.r * 0.5 < p.r * 0.6) {
            n.hp > 0 && n.hr ? this.hrDmg(n, m, p.imp, { direct: !0 }) : this.damage(m, p.imp);
            m.meltT = T + 3;
          }
        });
        this.hrPools || (this.hrPools = []);
        this.hrPools.push({ x: p.x, z: p.z, r: p.r, t: 0, dur: p.life, tk: 0 });
        this.events.push({ k: "hr_boom", kind: "bio", x: p.x, z: p.z, r: p.r, d: 0 });
      }
      this.hrPend = keep;
    }
    if (this.hrPools && this.hrPools.length) {
      for (let p of this.hrPools) {
        p.t += dt;
        p.tk += dt;
        if (p.tk < 0.25) continue;
        let tk = p.tk;
        p.tk = 0;
        this.mhash.each(p.x, p.z, p.r + 6, (m) => {
          if (m.hp <= 0 || m.alt > 5 || m.under) return;
          let f = Nt[m.type];
          if (f.den) return;
          if (At(m.x - p.x, m.z - p.z) - m.r * 0.4 >= p.r) return;
          let pc = f.special ? 0.004 : f.big ? 0.03 : 0.055;
          this.damage(m, m.max * pc * tk, { pct: tk });
          m.meltT = T + 2.5;
        });
      }
      this.hrPools = this.hrPools.filter((p) => p.t < p.dur);
    }
  }
  stepHero(n, i, dt, o) {
    let h = n.hr;
    if (!h) return !1;
    let T = this.time,
      D = HRD[n.type];
    h.vm = h.px === void 0 ? 0 : At(n.x - h.px, n.z - h.pz) / Math.max(dt, 0.001);
    h.px = n.x;
    h.pz = n.z;
    if (n.state === "board") {
      h.act = null;
      h.fl = 0;
      h.spinA = 0;
      return !1;
    }
    h.fl = Math.max(0, h.fl - dt * 4);
    h.fireT = Math.max(0, h.fireT - dt);
    h.pitch += ((h.pitchT || 0) - h.pitch) * Math.min(1, dt * 9);
    let E = this.hrEnemies(n, D.sense, D.fly),
      near = E.length ? this.hrFocus(n, E, h) : null;
    h.E = E;
    if (h.act) {
      this.hrAct(n, h, E, near, dt);
      return !0;
    }
    let spd =
      ee[n.type].speed *
      this.mul(n.type, "spd") *
      this.map.slow(n.x, n.z) *
      this.weather.speedK(n) *
      (n.slowT > 0 ? n.slowK : 1) *
      this.mudK(n);
    let hpFrac = n.hp / n.max,
      basic = n.type === "tieu_dung";
    if (n.state === "move") {
      if (!o && near && basic) {
        let d = At(near.x - n.x, near.z - n.z);
        if (d <= D.range) {
          h.aim = Zn(h.aim, Math.atan2(near.x - n.x, near.z - n.z), dt * 10);
          n.aim = h.aim;
          h.pitchT = -0.03;
          this.hrBasic(n, h, near, d);
        }
      }
      return !1;
    }
    if (hpFrac < 0.22) h.fleeing = !0;
    else if (hpFrac > 0.5) h.fleeing = !1;
    let cornered = !1;
    if (!o && near) {
      let k = this.hrChoose(n, h, E, near);
      if (k) {
        this.hrStart(n, h, k, near, E);
        return !0;
      }
    }
    if (h.fleeing && !cornered) {
      let rs = this.works
          .filter((w) => w.type === "sua_chua" && w.prog >= 1 && w.packing === void 0 && w.hp > 0)
          .sort((a, c) => At(a.x - n.x, a.z - n.z) - At(c.x - n.x, c.z - n.z))[0],
        px = rs ? rs.x : n.post[0],
        pz = rs ? rs.z : n.post[1];
      if (!o && near && basic) {
        let d = At(near.x - n.x, near.z - n.z);
        d <= D.range && this.hrBasic(n, h, near, d);
      }
      h.v = this.bsMoveTo(n, h, px, pz, spd * 1.05, dt, rs ? rs.r + n.r + 6 : 8);
      return !0;
    }
    if (near) {
      let d = At(near.x - n.x, near.z - n.z),
        leash = At(near.x - n.post[0], near.z - n.post[1]),
        f = Nt[near.type];
      let fyaw = Math.atan2(near.x - n.x, near.z - n.z);
      h.aim = Zn(h.aim, fyaw, dt * 10);
      n.aim = h.aim;
      if (basic) {
        if (!o && d <= D.range) {
          h.pitchT = -0.03;
          this.hrBasic(n, h, near, d);
        }
        let close = 0,
          cx = 0,
          cz = 0;
        for (let m of E) {
          let dd = At(m.x - n.x, m.z - n.z);
          if (dd < D.min) {
            close++;
            cx += n.x - m.x;
            cz += n.z - m.z;
          }
        }
        if (close >= 2 && !(f.boss || (f.titan && d < 30))) {
          let l = Math.hypot(cx, cz) || 1,
            tx = n.x + (cx / l) * 40,
            tz = n.z + (cz / l) * 40;
          h.v = this.bsMoveTo(n, h, tx, tz, spd, dt, 2);
          n.aim = h.aim;
          if (h.v < spd * 0.2) {
            h.stuckT += dt;
          }
          return !0;
        }
        if (f.special || leash < 200 || d < 70) {
          if (d > D.max) {
            let mv = this.bsMoveTo(n, h, near.x, near.z, spd, dt, D.max - 14);
            h.v = mv;
            n.aim = h.aim;
            if (mv < spd * 0.2) {
              h.stuckT += dt;
              h.stuckT > 2.2 && ((h.giveUp = T + 4), (h.giveId = near.id), (h.stuckT = 0));
            } else h.stuckT = 0;
          } else {
            n.yaw = Zn(n.yaw, fyaw, dt * 6);
            n.walking = 0;
            h.v = 0;
          }
          return !0;
        }
      } else {
        if (f.special || leash < 190 || d < 70) {
          let stop = D.reach * 0.7 + near.r * 0.5;
          if (d > stop) {
            let mv = this.bsMoveTo(n, h, near.x, near.z, spd, dt, stop);
            h.v = mv;
            n.aim = h.aim;
            if (mv < spd * 0.2) {
              h.stuckT += dt;
              h.stuckT > 2.2 && ((h.giveUp = T + 4), (h.giveId = near.id), (h.stuckT = 0));
            } else h.stuckT = 0;
          } else {
            n.yaw = Zn(n.yaw, fyaw, dt * 8);
            n.walking = 0;
            h.v = 0;
          }
          return !0;
        }
      }
    }
    let pd = At(n.post[0] - n.x, n.post[1] - n.z);
    if (pd > 8) {
      h.v = this.bsMoveTo(n, h, n.post[0], n.post[1], spd * 0.9, dt, 4);
      h.aim = n.yaw;
      n.aim = n.yaw;
      h.pitchT = 0;
      return !0;
    }
    n.walking = 0;
    h.v = 0;
    h.pitchT = 0;
    h.aim = Zn(h.aim, n.yaw, dt * 4);
    return !0;
  }
  hrBasic(n, h, m, d) {
    let T = this.time,
      D = HRD[n.type];
    if (T < h.nextShot) return;
    h.nextShot = T + D.rof * (0.9 + this.rnd() * 0.2);
    this.hrShotAt(n, h, m, D.shotDmg, !1);
  }

  stepDefs(t) {
    let e = this.map;
    for (let n of this.defs) {
      let i = ee[n.type];
      n.rad && (n.hp -= n.max * kx * t);
      let r = px(this, n, t);
      if (
        (n.bs && r && this.bsCancel(n),
        n.ghost > 0 && (n.ghost -= t),
        n.squeeze > 0 && (n.squeeze -= t),
        n.cd > 0 &&
          (n.cd -=
            (t * (n.atkT > 0 ? 0.5 : 1) * this.weather.rofK(n)) /
            (n.type === "phao_thu" && this.tech.phao_thu ? 0.85 : 1)),
        n.cd2 > 0 && (n.cd2 -= t),
        n.fire > 0 && (n.fire -= t),
        n.hit > 0 && (n.hit -= t),
        n.walking > 0 && (n.walking -= t),
        n.spray > 0 && (n.spray -= t),
        n.state === "board")
      ) {
        n.bs && this.bsCancel(n);
        this.stepBoard(n, i, t);
        continue;
      }
      if (r) continue;
      let o =
        (n.disarm > 0 && !Ko(n)) ||
        n.jamT > 0 ||
        this.weather.jammed(n) ||
        this.weather.heat(n, n.cd > 0, t);
      if (n.type === "bat_son" && this.stepBatSon(n, i, t, o)) continue;
      if (n.hr && this.stepHero(n, i, t, o)) continue;
      if (n.state === "move") {
        if (n.type === "phao" && n.setup > 0) {
          n.setup = Math.max(0, n.setup - t / 1.2);
          continue;
        }
        n.salvo = 0;
        let a = n.slot[0] - n.x,
          c = n.slot[1] - n.z,
          l = At(a, c);
        if (l < Math.max(0.2, n.r * 0.12)) {
          ((n.state = "idle"), (n.post = [n.x, n.z]), (n.field = null));
          continue;
        }
        let dm = (l < 9 || n.dm || At(n.x - n.field.x, n.z - n.field.z) < 55) && this.clearLine(n);
        n.dm = dm;
        let ox = n.field.x - n.x,
          oz = n.field.z - n.z,
          od = At(ox, oz);
        !dm && od <= 1.5 && (n.atO = !0);
        let h =
          dm || n.atO ? [a / l, c / l] : od < 7 ? [ox / od, oz / od] : e.steer(n.field, n.x, n.z);
        if ((h || (h = [a / l, c / l]), (n.marchT = (n.marchT || 0) - t), n.marchT <= 0)) {
          n.marchT = 0.5;
          let p = !1;
          (this.mhash.each(n.x, n.z, 60, (d) => {
            !p && At(d.x - n.x, d.z - n.z) < 60 && (p = !0);
          }),
            (n.march = !p));
        }
        if (
          (this.moveSmart(
            n,
            h,
            Math.min(
              l,
              i.speed *
                this.mul(n.type, "spd") *
                e.slow(n.x, n.z) *
                (n.march ? Kw : 1) *
                (n.slowT > 0 ? n.slowK : 1) *
                (n.anchorT > 0 ? 0.5 : 1) *
                this.weather.speedK(n) *
                this.mudK(n) *
                t
            )
          ),
          (n.yaw = Zn(n.yaw, Math.atan2(h[0], h[1]), t * (n.r > 5 ? 3.5 : 9))),
          (i.halt || !(n.target?.hp > 0)) && (n.aim = Zn(n.aim, n.yaw, t * 3)),
          (n.anim += t * i.speed * i.stride * this.mul(n.type, "spd")),
          i.crush && this.crush(n.x, n.z, i.crush),
          n.type === "xe_tang" &&
            this.mhash.each(n.x, n.z, n.r + 8, (p) => {
              p.alt < 5 &&
                !Nt[p.type].big &&
                At(p.x - n.x, p.z - n.z) < n.r + p.r &&
                this.damage(p, 500 * this.mul("xe_tang", "dmg") * t);
            }),
          (n.stuck += t),
          n.stuck > 1.5)
        ) {
          let p = At(n.x - n.lx, n.z - n.lz);
          (p < 0.7 && l < 8 + n.r * 2
            ? ((n.state = "idle"), (n.post = [n.x, n.z]), (n.field = null))
            : p < 3 && (n.ghost = 1.6),
            (n.stuck = 0),
            (n.lx = n.x),
            (n.lz = n.z));
        }
        !i.halt && !o && this.engage(n, i, t, !0);
        continue;
      }
      if (((n.anim += t * 0.25), !o)) {
        if (i.kind === "arty") {
          this.stepArty(n, i, t);
          continue;
        }
        if (i.kind === "rocket") {
          this.stepRocket(n, i, t);
          continue;
        }
        this.engage(n, i, t, !1);
      }
    }
  }
  engage(t, e, n, i) {
    if (t.type === "bat_son" || t.hr) return;
    if (e.kind === "heal") return this.stepHeal(t, e, n, i);
    let r = this.map;
    if (((t.think -= n), t.think <= 0)) {
      t.think = 0.2;
      let a = this.rangeOf(t) + t.r,
        c =
          e.kind === "gun" || e.kind === "flame"
            ? { x: t.x, z: t.z, y: this.eyeY(t.type, t.x, t.z) }
            : null;
      ((t.target = e.airOnly
        ? this.nearestFlyer(t.x, t.z, a, c)
        : t.type === "ban_tia" || t.type === "ong_phong"
          ? this.biggestMon(t.x, t.z, a, c)
          : this.nearestMon(t.x, t.z, a, !!e.air, 0, c)),
        (t.chase = null),
        !t.target &&
          e.kind === "melee" &&
          !i &&
          (t.chase = this.nearestMon(t.post[0], t.post[1], 20)));
    }
    let o = t.target;
    if (o && o.hp > 0) {
      let a = Math.atan2(o.x - t.x, o.z - t.z);
      e.turret
        ? (t.aim = Zn(t.aim, a, n * 3))
        : i
          ? (t.aim = Zn(t.aim, a, n * 12))
          : ((t.yaw = Zn(t.yaw, a, n * 12)), (t.aim = t.yaw));
      let c = At(o.x - t.x, o.z - t.z) - o.r - t.r <= this.rangeOf(t) + 0.4;
      if (t.type === "phao_thu" && c && ((t.spray = 0.2), t.cd2 <= 0)) {
        t.cd2 = 8;
        for (let l = 0; l < 4; l++) {
          let u = o.x + (this.rnd() - 0.5) * 9,
            h = o.z + (this.rnd() - 0.5) * 9,
            p = 0.55 + l * 0.12;
          this.shells.push({
            kind: "mini",
            sx: t.x,
            sz: t.z,
            sy: 13.5,
            tx: u,
            tz: h,
            t: 0,
            T: p,
            dmg: 300 * this.mul(t.type, "dmg"),
            splash: 5,
            arc: 6,
            src: t,
          });
        }
        this.events.push({ k: "volley", x: t.x, z: t.z });
      }
      t.cd <= 0 &&
        c &&
        (e.turret ? Math.abs(uc(a - t.aim)) < 0.15 : !i || Math.abs(uc(a - t.aim)) < 0.5) &&
        this.attack(t, e, o);
    } else if (e.kind === "melee" && !i) {
      let a = t.chase && t.chase.hp > 0 ? [t.chase.x, t.chase.z] : t.post,
        c = a[0] - t.x,
        l = a[1] - t.z,
        u = At(c, l);
      u > 0.8 &&
        r.line(t.x, t.z, a[0], a[1]) &&
        (this.move(t, c / u, l / u, e.speed * this.mul(t.type, "spd") * 0.9 * n),
        (t.yaw = Zn(t.yaw, Math.atan2(c, l), n * 8)),
        (t.aim = t.yaw),
        (t.anim += n * e.speed * e.stride * 0.9),
        (t.walking = 0.15));
    }
  }
  attack(t, e, n) {
    t.cd = e.rof;
    let i = this.mul(t.type, "dmg"),
      r = Nt[n.type].plate || 1;
    if (t.type === "phun_lua") {
      let o = Math.sin(t.aim),
        a = Math.cos(t.aim),
        c = this.rangeOf(t) + t.r,
        l = { x: t.x, z: t.z, y: this.eyeY(t.type, t.x, t.z) };
      if (
        (this.mhash.each(t.x, t.z, c + 10, (u) => {
          if (u.alt > 5) return;
          let h = u.x - t.x,
            p = u.z - t.z,
            d = At(h, p);
          d - u.r > c ||
            d < 0.1 ||
            Math.acos(Math.max(-1, Math.min(1, (h * o + p * a) / d))) >
              e.cone + Math.atan2(u.r, d) ||
            !this.shot(l, u) ||
            (this.damage(u, e.dmg * e.rof * i, { src: t, direct: !0 }), (u.burnT = mm));
        }),
        this.tech.phun_lua)
      )
        for (let u of this.hazards)
          u.kind === "acid" &&
            !u.cut &&
            At(u.x - t.x, u.z - t.z) - u.r < c &&
            ((u.cut = !0), (u.dur -= (u.dur - u.t) / 2));
      ((t.fire = 0.25),
        this.events.push({ k: "flame", x: t.x, z: t.z, aim: t.aim, reach: c, cone: e.cone }));
    } else if (t.type === "phong_khong")
      (this.damage(n, e.dmg * i, { src: t, direct: !0 }),
        (t.fire = 0.15),
        this.events.push({ k: "aa", x: t.x, z: t.z, tx: n.x, tz: n.z, ty: n.alt, aim: t.aim }));
    else if (t.type === "xa_thu") {
      let o = 0;
      (this.dhash.each(t.x, t.z, 12, (a) => {
        a.type === "xa_thu" && At(a.x - t.x, a.z - t.z) < 12 && o++;
      }),
        o >= 4 && (t.cd *= 0.8),
        this.damage(n, e.dmg * r, { src: t, direct: !0 }),
        (t.fire = 0.12),
        (t.xrTime = this.time),
        this.events.push({ k: "shot", x: t.x, z: t.z, tx: n.x, tz: n.z, ty: n.alt }));
    } else if (t.type === "ban_tia")
      (this.damage(n, e.dmg * r, { src: t, direct: !0 }),
        (t.fire = 0.5),
        this.events.push({ k: "snipe", x: t.x, z: t.z, tx: n.x, tz: n.z, ty: n.alt }));
    else if (t.type === "phao_thu")
      (this.damage(n, e.dmg * i * r, { src: t, direct: !0 }),
        (t.fire = 0.2),
        this.events.push({ k: "gat", x: t.x, z: t.z, tx: n.x, tz: n.z, ty: n.alt, aim: t.aim }));
    else if (t.type === "ong_phong") {
      let o = At(n.x - t.x, n.z - t.z),
        a = o / 70 + 0.12;
      (this.shells.push({
        kind: "plasma",
        sx: t.x + Math.sin(t.aim) * 5 + Math.cos(t.aim) * 1.9,
        sz: t.z + Math.cos(t.aim) * 5 - Math.sin(t.aim) * 1.9,
        sy: 9,
        tx: n.x + (n.vx || 0) * a,
        tz: n.z + (n.vz || 0) * a,
        ty: n.alt,
        t: 0,
        T: a,
        dmg: e.dmg,
        splash: e.splash,
        vsBig: this.tech.ong_phong ? 3.6 : e.vsBig,
        arc: 0,
        src: t,
      }),
        n.alt > 5 && this.damage(n, e.dmg, { src: t, direct: !0 }),
        (t.fire = 0.5),
        this.events.push({ k: "plasma", x: t.x, z: t.z, aim: t.aim }));
    } else if (t.type === "xe_tang") {
      let o = At(n.x - t.x, n.z - t.z),
        a = o / 110 + 0.06;
      for (let c of [-1.4, 1.4])
        this.shells.push({
          kind: "tank",
          sx: t.x + Math.sin(t.aim) * 11.5 + Math.cos(t.aim) * c * 0.25,
          sz: t.z + Math.cos(t.aim) * 11.5 - Math.sin(t.aim) * c * 0.25,
          sy: 8.6,
          tx: n.x + (n.vx || 0) * a + Math.cos(t.aim) * c,
          tz: n.z + (n.vz || 0) * a - Math.sin(t.aim) * c,
          t: 0,
          T: a,
          dmg: e.dmg * 0.5 * i,
          splash: e.splash,
          arc: 0,
          src: t,
        });
      ((t.fire = 0.5), this.events.push({ k: "tankfire", x: t.x, z: t.z, aim: t.aim }));
    } else {
      t.fire = t.type === "khien" ? 0.8 : 0.45;
      let o = e.dmg * i;
      (n.alt <= 5 && this.damage(n, o),
        this.mhash.each(n.x, n.z, e.splash + 6, (a) => {
          a !== n &&
            a.alt <= 5 &&
            At(a.x - n.x, a.z - n.z) - a.r < e.splash &&
            this.damage(a, o * 0.6);
        }),
        this.events.push({
          k: t.type === "khien" ? "hammer" : "slash",
          x: n.x,
          z: n.z,
          yaw: t.aim,
        }));
    }
  }
  stepArty(t, e, n) {
    if (t.setup < 1) {
      t.setup = Math.min(1, t.setup + n / e.setup);
      return;
    }
    ((t.think -= n),
      t.think <= 0 &&
        ((t.think = 0.4),
        (t.target = this.clusterTarget(
          t,
          { range: this.rangeOf(t), minRange: e.minRange },
          e.splash
        ))));
    let i = t.target;
    if (!i || i.hp <= 0) return;
    let r = Math.atan2(i.x - t.x, i.z - t.z);
    if (((t.aim = Zn(t.aim, r, n * 2.2)), t.cd > 0 || Math.abs(uc(r - t.aim)) > 0.08)) return;
    let o = At(i.x - t.x, i.z - t.z),
      a = o / 80 + 0.65,
      [c, l] = this.weather.drift(i.x + (i.vx || 0) * a * 0.8, i.z + (i.vz || 0) * a * 0.8, o),
      u = t.ammo;
    u === "hat_nhan" && this.allyNear(c, l, e.splash * 2) && (u = "");
    let h = u === "hat_nhan";
    (this.shells.push({
      kind: "arty",
      ammo: u,
      sx: t.x + Math.sin(t.aim) * 14.4,
      sz: t.z + Math.cos(t.aim) * 14.4,
      sy: 24,
      tx: c,
      tz: l,
      t: 0,
      T: a,
      dmg: e.dmg * this.mul(t.type, "dmg") * (h ? 4 : u === "chay" ? 1.3 : 1),
      splash: e.splash * (h ? 2 : 1),
      arc: 4 + o * 0.17,
      src: t,
    }),
      (t.cd =
        e.rof *
        (h ? 2 : 1) *
        (this.tech.phao && !h ? 0.85 : 1) *
        (this.tech.N06 && i.type === "wall" ? 1.2 : 1)),
      (t.fire = 0.9),
      (t.target = null),
      this.events.push({
        k: "cannon",
        x: t.x,
        z: t.z,
        aim: t.aim,
        tx: this.shells[this.shells.length - 1].tx,
        tz: this.shells[this.shells.length - 1].tz,
        T: a,
      }));
  }
  stepRocket(t, e, n) {
    if (t.salvo > 0) {
      for (t.salvoT -= n, t.fire = 0.3; t.salvo > 0 && t.salvoT <= 0;) {
        ((t.salvoT += 0.11), t.salvo--);
        let a = this.rnd() * us,
          c = Math.sqrt(this.rnd()) * e.spread * (this.tech.ten_lua ? 0.7 : 1),
          [l, u] = this.weather.drift(
            t.tx + Math.cos(a) * c,
            t.tz + Math.sin(a) * c,
            At(t.tx - t.x, t.tz - t.z)
          ),
          h = At(l - t.x, u - t.z),
          p = h / 75 + 0.6,
          d = t.salvo % 2 ? 2.5 : -2.5,
          f = t.salvoAmmo,
          x = f === "hat_nhan";
        (this.shells.push({
          kind: "rocket",
          ammo: f,
          sx: t.x + Math.cos(t.aim) * d - Math.sin(t.aim) * 3.5,
          sz: t.z - Math.sin(t.aim) * d - Math.cos(t.aim) * 3.5,
          sy: 17,
          tx: l,
          tz: u,
          t: 0,
          T: p,
          dmg:
            e.dmg *
            this.mul(t.type, "dmg") *
            (x ? 4 : f === "chay" ? 1.3 : 1) *
            (this.tech.ten_lua ? 1.15 : 1),
          splash: e.splash * (x ? 2 : 1),
          arc: 7 + h * 0.13,
          burn: e.burn,
          burnT: e.burnT,
          src: t,
        }),
          this.events.push({ k: "rocket", x: t.x, z: t.z, aim: t.aim }));
      }
      return;
    }
    ((t.think -= n),
      t.think <= 0 &&
        ((t.think = 0.45),
        (t.target = this.clusterTarget(
          t,
          { range: this.rangeOf(t), minRange: e.minRange },
          e.spread
        ))));
    let i = t.target;
    if (!i || i.hp <= 0) return;
    let r = Math.atan2(i.x - t.x, i.z - t.z);
    if (((t.aim = Zn(t.aim, r, n * 2)), t.cd > 0 || Math.abs(uc(r - t.aim)) > 0.1)) return;
    let o = At(i.x - t.x, i.z - t.z) / 75 + 0.6;
    ((t.tx = i.x + (i.vx || 0) * o),
      (t.tz = i.z + (i.vz || 0) * o),
      (t.salvo = e.salvo),
      (t.salvoT = 0),
      (t.target = null),
      (t.salvoAmmo =
        t.ammo === "hat_nhan" && this.allyNear(t.tx, t.tz, e.spread + e.splash * 2) ? "" : t.ammo),
      (t.cd = e.rof * (t.salvoAmmo === "hat_nhan" ? 2 : 1)));
  }
  stepHeal(t, e, n, i = !1) {
    if (((t.think -= n), t.think <= 0)) {
      t.think = e.rof;
      let o = null,
        a = 1,
        c = 0,
        l = this.tech.cong_binh ? 1.4 : 1;
      let H = null,
        hb = !1,
        hq = 9;
      this.dhash.each(t.x, t.z, e.range + 40, (u) => {
        if (u === t || u.hp >= u.max || u.rad) return;
        let h = At(u.x - t.x, u.z - t.z) - u.r,
          p = u.hp / u.max;
        if (h <= e.range) {
          let q = u === t.rep ? p - 0.5 : p;
          q < hq && ((hq = q), (H = u), (hb = !1));
        } else h < e.range + 30 && p < a && ((a = p), (o = u));
      });
      for (let u of this.bases)
        if (u.hp < u.max && At(u.x - t.x, u.z - t.z) - kn <= e.range) {
          let p = u.hp / u.max,
            q = u === t.rep ? p - 0.5 : p;
          q < hq && ((hq = q), (H = u), (hb = !0));
        }
      if (H) {
        t.rep = H;
        c = 1;
        H.hp = Math.min(
          H.max,
          H.hp +
            (hb ? 90 * e.rof * l : e.dmg * e.rof * (H.r > 2 ? 2 : 1) * l * this.weather.healK(H))
        );
        this.events.push({ k: "heal", unit: 1, x: t.x, z: t.z, tx: H.x, tz: H.z });
      } else t.rep = null;
      ((t.chase = c || i ? null : o), c && (t.fire = 0.5));
    }
    let r = i ? null : t.chase;
    if (r && r.hp > 0) {
      let o = r.x - t.x,
        a = r.z - t.z,
        c = At(o, a);
      c > e.range * 0.6 &&
        this.map.line(t.x, t.z, r.x, r.z) &&
        (this.move(t, o / c, a / c, e.speed * this.map.slow(t.x, t.z) * n),
        (t.yaw = Zn(t.yaw, Math.atan2(o, a), n * 8)),
        (t.anim += n * e.speed * e.stride),
        (t.walking = 0.15));
    }
  }
  move(t, e, n, i) {
    let r = this.map,
      o = t.x + e * i,
      a = t.z + n * i,
      c = t.cls && !(t.squeeze > 0) && r.ok(t.x, t.z, t.cls) ? t.cls : 0;
    r.ok(o, a, c)
      ? ((t.x = o), (t.z = a))
      : r.ok(o, t.z, c)
        ? (t.x = o)
        : r.ok(t.x, a, c) && (t.z = a);
  }
  moveSmart(t, h, d) {
    let r = this.map,
      x0 = t.x,
      z0 = t.z;
    if (t.adD > 0 && t.ad) {
      h[0] = t.ad[0];
      h[1] = t.ad[1];
      t.adD -= d;
    }
    this.move(t, h[0], h[1], d);
    if (d > 0.02 && At(t.x - x0, t.z - z0) < d * 0.35 && t.field) {
      let c = t.cls && !(t.squeeze > 0) && r.ok(x0, z0, t.cls) ? t.cls : 0,
        F = t.field,
        L = Math.max(3, t.r * 1.4),
        best = null,
        bs = 1e18,
        N = Math.ceil(L / 0.5);
      for (let k = 0; k < 16; k++) {
        let an = (k * Math.PI) / 8,
          ux = Math.cos(an),
          uz = Math.sin(an),
          ok = !0;
        for (let q = 1; q <= N; q++)
          if (!r.ok(x0 + ux * q * 0.5, z0 + uz * q * 0.5, c)) {
            ok = !1;
            break;
          }
        if (!ok) continue;
        let sc =
          ((t.dm || t.atO) && t.slot
            ? At(x0 + ux * (L + 3) - t.slot[0], z0 + uz * (L + 3) - t.slot[1])
            : r.distAt(F, x0 + ux * (L + 3), z0 + uz * (L + 3))) +
          (1 - (ux * h[0] + uz * h[1])) * 4;
        sc < bs && ((bs = sc), (best = [ux, uz]));
      }
      if (best) {
        t.ad = best;
        t.adD = Math.max(8, t.r * 3);
        h[0] = best[0];
        h[1] = best[1];
        this.move(t, best[0], best[1], d);
      }
      if (c && At(t.x - x0, t.z - z0) < d * 0.35) {
        t.squeeze = 2;
        t.adD = 0;
        this.move(t, h[0], h[1], d);
      }
    }
  }
  clearLine(n) {
    let e = this.map,
      c = e.ok(n.x, n.z, n.cls) ? n.cls : 0,
      x = n.slot[0] - n.x,
      z = n.slot[1] - n.z,
      l = At(x, z) || 1,
      px = (-z / l) * 1.2,
      pz = (x / l) * 1.2;
    return (
      e.line(n.x, n.z, n.slot[0], n.slot[1], c) &&
      e.line(n.x + px, n.z + pz, n.slot[0] + px, n.slot[1] + pz, c) &&
      e.line(n.x - px, n.z - pz, n.slot[0] - px, n.slot[1] - pz, c)
    );
  }
  spike(t, e, n, i) {
    let r = this.terrain.at(t.x, t.z) + e.h * 0.75;
    if (n) {
      let a = !n.build && ee[n.type].inf && this.map.covered(t.x, t.z, n.x, n.z);
      this.hurt(n, e.dmg * t.dmg * (a ? 0.8 : 1));
    } else this.hitBase(i, e.dmg * t.dmg);
    let o = n || i;
    this.events.push({ k: "spike", x: t.x, z: t.z, y: r, tx: o.x, tz: o.z });
  }
  stepMons(t) {
    let e = this.map,
      n = this.dhash,
      i = [];
    for (let r of this.mons) {
      if (r.hp <= 0) continue;
      let o = Nt[r.type],
        a = this.bases[r.tb];
      if (o.den) {
        if (
          ((r.burnT = 0),
          (r.rad = !1),
          (r.vx = r.vz = 0),
          (r.anim += t * 0.25),
          (r.guardT -= t),
          r.guardT <= 0)
        ) {
          if (((r.guardT = 6), r.hp < r.last - 1 && this.mons.length + i.length < xm)) {
            for (let _ = 0; _ < 7; _++)
              i.push([r.x + (this.rnd() - 0.5) * 26, r.z + (this.rnd() - 0.5) * 26, r.tb, 1, 90]);
            this.events.push({ k: "brood", x: r.x, z: r.z, small: !1 });
          }
          r.last = r.hp;
        }
        continue;
      }
      if (
        (r.burnT > 0 && ((r.burnT -= t), this.damage(r, r.max * Nw * t, { pct: t })),
        r.rad && this.damage(r, r.max * kx * t, { pct: t }),
        r.hp <= 0)
      )
        continue;
      if (
        (r.squeeze > 0 && (r.squeeze -= t),
        r.dmg0 !== void 0 && !(r.auraEnd > this.time) && ((r.dmg = r.dmg0), (r.dmg0 = void 0)),
        o.legion)
      ) {
        yx(this, r, o, t, a);
        continue;
      }
      if (r.stunU > this.time) {
        ((r.vx = r.vz = 0), (r.attacking = !1));
        continue;
      }
      if (
        (r.leapCd > 0 && (r.leapCd -= t),
        r.cd > 0 && (r.cd -= t),
        o.brood &&
          ((r.brood -= t),
          r.brood <= 0 && At(a.x - r.x, a.z - r.z) < 320 && this.mons.length + i.length < xm))
      ) {
        r.brood = o.brood;
        for (let _ = 0; _ < (o.litter || 4); _++)
          i.push([r.x + (this.rnd() - 0.5) * 14, r.z + (this.rnd() - 0.5) * 14, r.tb, r.dmg]);
        this.events.push({ k: "brood", x: r.x, z: r.z, small: r.type !== "chua" });
      }
      if (o.aura && ((r.auraT = (r.auraT ?? this.rnd()) - t), r.auraT <= 0)) {
        r.auraT = 1;
        let _ = !1;
        (this.mhash.each(r.x, r.z, o.aura, (v) => {
          v !== r &&
            v.type !== "te" &&
            v.type !== "chua" &&
            !v.rad &&
            v.hp > 0 &&
            v.hp < v.max &&
            At(v.x - r.x, v.z - r.z) < o.aura &&
            ((v.hp = Math.min(v.max, v.hp + v.max * o.heal)), (_ = !0));
        }),
          _ && this.events.push({ k: "aura", x: r.x, z: r.z, r: o.aura }));
      }
      if (r.leap) {
        let _ = r.leap;
        _.t += t / _.dur;
        let v = Math.min(1, _.t),
          R = _.x0 + (_.x1 - _.x0) * v,
          S = _.z0 + (_.z1 - _.z0) * v;
        if (
          ((r.vx = (R - r.x) / t),
          (r.vz = (S - r.z) / t),
          (r.x = R),
          (r.z = S),
          (r.anim += t * 2),
          (r.attacking = !0),
          v >= 1)
        ) {
          let E = _.u;
          ((r.leap = null),
            E.hp > 0 &&
              At(E.x - r.x, E.z - r.z) - E.r - r.r < 3 &&
              this.hurt(E, o.dps * r.dmg * 1.6),
            this.events.push({ k: "pounce", x: r.x, z: r.z }));
        }
        continue;
      }
      if (r.atk > 0) {
        let _ = r.atk;
        ((r.atk -= t),
          (r.attacking = !0),
          (r.vx = r.vz = 0),
          _ > 0.45 && r.atk <= 0.45 && this.smash(r, o));
        continue;
      }
      if (((r.think -= t), r.think <= 0)) {
        r.think = 0.3 + this.rnd() * 0.2;
        let _ = null,
          v = 1e9,
          R = r.see || o.shoot || 24,
          S = (V, M) =>
            o.fly ||
            M < 3 ||
            (o.shoot
              ? e.clearShot(
                  r.x,
                  r.z,
                  this.terrain.at(r.x, r.z) + o.h * 0.75,
                  V.x,
                  V.z,
                  this.terrain.at(V.x, V.z) + 4
                )
              : e.line(r.x, r.z, V.x, V.z));
        n.each(r.x, r.z, R + 10, (V) => {
          if (V.hp <= 0) return;
          let M = At(V.x - r.x, V.z - r.z) - V.r - r.r;
          ((M -= ee[V.type].taunt || 0), M < R && M < v && S(V, M) && ((v = M), (_ = V)));
        });
        for (let V of this.works) {
          let M = At(V.x - r.x, V.z - r.z) - V.r - r.r;
          M < R && M < v && V.hp > 0 && S(V, M) && ((v = M), (_ = V));
        }
        ((r.tu = _), _ && swDet(this, r, _));
        let E = !1;
        At(a.x - r.x, a.z - r.z) > 90
          ? (n.each(r.x, r.z, 45, (V) => {
              !E && At(V.x - r.x, V.z - r.z) < 45 && (E = !0);
            }),
            (r.mult = E ? 1 : o.big ? 3.6 : 3.4))
          : (r.mult = 1);
      }
      let c = r.tu;
      c && c.hp <= 0 && (c = r.tu = null);
      let l = r.x,
        u = r.z;
      r.attacking = !1;
      let h = null;
      r.ord && ((h = swNav(this, r, o, c)), h?.u && ((c = h.u), (h = null)));
      let p = o.big
          ? r.hp < r.max * 0.4
            ? 1.35
            : 1
          : (c ? 1.3 : 1) * (r.hp < r.max * 0.5 ? 1.3 : 1),
        d =
          r.speed *
          r.mult *
          p *
          (r.auraEnd > this.time ? 1.2 : 1) *
          (o.fly ? 1 : e.slow(r.x, r.z) * this.weather.monSpeedK) *
          t,
        f = c ? c.x : a.x,
        x = c ? c.z : a.z,
        g = c ? c.r : kn,
        m = f - r.x,
        y = x - r.z,
        b = At(m, y) || 1,
        w = b - g - r.r,
        k = o.spit || o.reach || o.shoot || (o.bomber ? 4 : o.boom ? 1.5 : 0.8);
      if (
        (o.shoot &&
          w <= k &&
          !e.clearShot(
            r.x,
            r.z,
            this.terrain.at(r.x, r.z) + o.h * 0.75,
            f,
            x,
            this.terrain.at(f, x) + 4
          ) &&
          (k = 0.8),
        o.fly && (r.alt += ((w <= 3 && !o.bomber ? 4.5 : o.fly) - r.alt) * Math.min(1, t * 3)),
        !(h && this.march(r, o, h, d, t)))
      )
        if (w <= k)
          if (((r.yaw = Zn(r.yaw, Math.atan2(m, y), t * (o.big ? 4 : 12))), o.boom)) r.hp = 0;
          else if (o.smash) ((r.attacking = !0), r.cd <= 0 && ((r.cd = o.rof), (r.atk = 1)));
          else if (o.shoot)
            ((r.attacking = !0), r.cd <= 0 && ((r.cd = o.rof), this.spike(r, o, c, a)));
          else if (o.bomber)
            ((r.attacking = !0),
              r.cd <= 0 &&
                ((r.cd = o.rof),
                this.shells.push({
                  kind: "acid",
                  sx: r.x,
                  sz: r.z,
                  sy: r.alt + 2,
                  tx: f + (this.rnd() - 0.5) * 4,
                  tz: x + (this.rnd() - 0.5) * 4,
                  t: 0,
                  T: 1.1,
                  dmg: o.dmg * r.dmg,
                  splash: o.splash,
                  arc: 0,
                }),
                this.events.push({ k: "bomb", x: r.x, z: r.z })));
          else if (o.spit) {
            if (((r.attacking = !0), r.cd <= 0)) {
              ((r.cd = o.rof), (r.atk = 0));
              let _ = b / 40 + 0.35;
              (this.shells.push({
                kind: "acid",
                sx: r.x + (m / b) * 3,
                sz: r.z + (y / b) * 3,
                sy: 7,
                tx: f + (this.rnd() - 0.5) * 3,
                tz: x + (this.rnd() - 0.5) * 3,
                t: 0,
                T: _,
                dmg: o.dmg * r.dmg,
                splash: o.splash,
                arc: 3 + b * 0.15,
              }),
                this.events.push({ k: "spit", x: r.x, z: r.z }));
            }
          } else
            ((r.attacking = !0),
              c ? this.hurt(c, o.dps * r.dmg * t) : this.hitBase(a, o.dps * r.dmg * t));
        else if (
          c &&
          !c.build &&
          o.leap &&
          r.leapCd <= 0 &&
          w > 4 &&
          w < 22 &&
          e.line(r.x, r.z, c.x, c.z)
        ) {
          let _ = b - c.r - r.r * 0.6,
            v = r.x + (m / b) * _,
            R = r.z + (y / b) * _;
          (e.ok(v, R) &&
            ((r.leap = { u: c, t: 0, dur: 0.55, x0: r.x, z0: r.z, x1: v, z1: R }),
            this.events.push({ k: "leap", x: r.x, z: r.z })),
            (r.leapCd = 4 + this.rnd() * 2));
        } else this.walk(r, o, c, a, d, t);
      ((r.vx = (r.x - l) / t),
        (r.vz = (r.z - u) / t),
        (r.anim +=
          t *
          (o.fly
            ? o.bomber
              ? 1.4
              : 2.4
            : o.big
              ? r.speed * r.mult * 0.12
              : r.attacking
                ? 2.2
                : Math.min(3, r.speed * p * Math.sqrt(r.mult) * 0.24))));
    }
    for (let [r, o, a, c, l] of i) {
      let u = this.spawnMon("bo", r, o, a, 1.5, c);
      u && l && (u.see = l);
    }
  }
  march(t, e, n, i, r) {
    let [o, a] = n.wp,
      c = o - t.x,
      l = a - t.z,
      u = At(c, l);
    if (u < 4)
      return ((t.yaw = Zn(t.yaw, Math.atan2(n.look[0] - t.x, n.look[1] - t.z), r * 3)), !0);
    if (e.fly) ((t.x += (c / u) * Math.min(u, i)), (t.z += (l / u) * Math.min(u, i)));
    else {
      if (
        (this.time >= (t.wpAt || 0) &&
          ((t.wpAt = this.time + 0.4),
          (t.wpOk = this.map.line(t.x, t.z, o, a, this.map.ok(t.x, t.z, t.cls) ? t.cls : 0))),
        !t.wpOk)
      )
        return !1;
      (this.move(t, c / u, l / u, Math.min(u, i)), e.crush && this.crush(t.x, t.z, e.crush));
    }
    return ((t.yaw = Zn(t.yaw, Math.atan2(c, l), r * (e.big ? 3 : 8))), !0);
  }
  walk(t, e, n, i, r, o) {
    let a = this.map,
      c = n ? n.x : i.x,
      l = n ? n.z : i.z,
      u = c - t.x,
      h = l - t.z,
      p = At(u, h) || 1,
      d = null;
    if (e.fly) ((d = [u / p, h / p]), (t.x += d[0] * r), (t.z += d[1] * r));
    else {
      let f = t.squeeze > 0,
        x = !f && a.ok(t.x, t.z, t.cls) ? t.cls : 0,
        g = this.prey;
      if ((n && a.line(t.x, t.z, n.x, n.z, x)) || (p < 30 && a.line(t.x, t.z, i.x, i.z, x)))
        d = [u / p, h / p];
      else if (!f && i.chase && a.has(i.chase, t.x, t.z)) d = a.steer(i.chase, t.x, t.z);
      else if (
        !f &&
        t.v === 2 &&
        x <= 1 &&
        g &&
        At(g.x - t.x, g.z - t.z) > 8 &&
        a.has(g.field, t.x, t.z)
      )
        d = a.steer(g.field, t.x, t.z);
      else {
        let v = this.field(i.i, f ? 0 : t.cls, t.v, t.x);
        v && (d = a.steer(v, t.x, t.z));
      }
      d || (d = [u / p, h / p]);
      let m = t.sway;
      t.jit > 0 && ((t.jit -= o), (m += t.ja));
      let y = Math.cos(m),
        b = Math.sin(m),
        w = d[0] * y - d[1] * b,
        k = d[0] * b + d[1] * y,
        _ = (e.pr || t.r) + 3;
      (a.ok(t.x + w * _, t.z + k * _, x) && (d = [w, k]),
        this.move(t, d[0], d[1], r),
        e.crush && this.crush(t.x, t.z, e.crush));
    }
    ((t.yaw = Zn(t.yaw, Math.atan2(d[0], d[1]), o * (e.big ? 3 : 8))),
      e.fly ||
        ((t.stuckT = (t.stuckT || 0) + o),
        t.stuckT > 5 &&
          (At(t.x - (t.sx ?? 1e9), t.z - (t.sz ?? 1e9)) < 3 &&
            ((t.tu = null),
            (t.squeeze = 4),
            (t.v = t.v ? 0 : 1),
            (t.jit = 1.2),
            (t.ja = (this.rnd() < 0.5 ? -1 : 1) * (1 + this.rnd()))),
          (t.sx = t.x),
          (t.sz = t.z),
          (t.stuckT = 0))));
  }
  smash(t, e) {
    let n = t.x + Math.sin(t.yaw) * (t.r + 2),
      i = t.z + Math.cos(t.yaw) * (t.r + 2);
    this.dhash.each(n, i, e.splash + 8, (r) => {
      At(r.x - n, r.z - i) - r.r < e.splash &&
        !(r.bs && r.bs.dodge > 0) &&
        this.hurt(r, e.smash * t.dmg);
    });
    for (let r of this.works)
      At(r.x - n, r.z - i) - r.r < e.splash && this.hurt(r, e.smash * t.dmg);
    for (let r of this.bases)
      At(r.x - n, r.z - i) - kn < e.splash * 0.7 && this.hitBase(r, e.smash * t.dmg);
    (this.crush(n, i, e.splash * 0.5),
      this.terrain.crater(n, i, e.splash * 0.42),
      this.events.push({ k: "smash", x: n, z: i, r: e.splash, boss: t.type === "chua" }));
  }
  stepCarpet(t) {
    let c = this.carpet.run;
    if (!c) return;
    c.t += t;
    let L = c.x1 - c.x0,
      H = this.map.H,
      B = oe.sieu_phao;
    for (; c.n < 300 && c.t >= (c.n * 20) / 300;) {
      let n = c.n++,
        x = c.x0 + ((n + 0.5) / 300) * L + ((this.rnd() - 0.5) * L) / 300,
        z = 6 + ((n * 0.6180339887 + this.rnd() * 0.3) % 1) * (H - 12);
      this.shells.push({
        kind: "strike",
        bomb: 1,
        sx: x - 14,
        sz: z,
        sy: 80,
        tx: x,
        tz: z,
        t: 0,
        T: 0.55,
        dmg: B.dmg,
        splash: B.splash * 1.5,
        arc: 0,
      });
    }
    c.n >= 300 && (this.carpet.run = null);
  }
  stepShells(t) {
    this.stepCarpet(t);
    for (let e of this.strikes) {
      for (e.t += t; e.fired < ym && e.t > 1.2 + e.fired * 0.07;) {
        let n = e.fired * 2.4 + this.rnd(),
          i = Math.sqrt((e.fired + 0.5) / ym) * Zo * 0.86,
          r = e.x + Math.cos(n) * i,
          o = e.z + Math.sin(n) * i;
        (this.shells.push({
          kind: "strike",
          sx: r - 14,
          sz: o,
          sy: 80,
          tx: r,
          tz: o,
          t: 0,
          T: 0.55,
          dmg: 2e4,
          splash: 18,
          arc: 0,
        }),
          this.events.push({ k: "incoming", tx: r, tz: o, T: 0.55 }),
          e.fired++);
      }
      if (e.t >= 1.75) {
        if (!e.wiped) {
          ((e.wiped = !0), this.events.push({ k: "wipe", x: e.x, z: e.z, r: Zo }));
        }
        e.t > 1.2 + ym * 0.07 + 0.55 && (e.done = !0);
      }
    }
    this.strikes = this.strikes.filter((e) => !e.done);
    for (let e of this.shells) ((e.t += t), e.t >= e.T && (this.blast(e), (e.done = !0)));
    if (((this.fireT += t), this.fireT >= 0.25)) {
      for (let e of this.fires)
        this.mhash.each(e.x, e.z, e.r + 8, (n) => {
          n.alt <= 5 &&
            At(n.x - e.x, n.z - e.z) - n.r * 0.5 < e.r &&
            (this.damage(n, e.dps * this.fireT),
            n.hp > 0 && !(e.nb && Nt[n.type].special) && (n.burnT = Math.max(n.burnT || 0, mm)));
        });
      this.fireT = 0;
    }
    for (let e of this.fires) e.t += t;
    ((this.fires = this.fires.filter((e) => e.t < e.dur)),
      (this.shells = this.shells.filter((e) => !e.done)));
  }
  separate() {
    let t = this.map;
    hiveDisperse(this);
    for (let e of this.defs)
      (this.dhash.each(e.x, e.z, e.r + 8, (n) => {
        if (
          n.id <= e.id ||
          e.state === "board" ||
          n.state === "board" ||
          (e.ghost > 0 && e.state === "move") ||
          (n.ghost > 0 && n.state === "move")
        )
          return;
        let i = e.x - n.x,
          r = e.z - n.z,
          o = e.r + n.r,
          a = At(i, r);
        if (a >= o) return;
        let c = a ? i / a : 1,
          l = a ? r / a : 0,
          u = (o - a) * 0.3;
        (this.move(e, c, l, u), this.move(n, -c, -l, u));
      }),
        this.mhash.each(e.x, e.z, e.r + 24, (n) => {
          if (n.leap || n.alt > 1 || n.under) return;
          let i = n.x - e.x,
            r = n.z - e.z,
            o = e.r + (n.r > 8 ? n.r * 0.7 : n.r),
            a = At(i, r);
          if (a >= o || a === 0) return;
          let c = o - a,
            l = e.state === "move";
          if (Nt[n.type].big) {
            this.move(e, -i / a, -r / a, c * 0.9);
            return;
          }
          (this.move(n, i / a, r / a, c * (l ? 0.8 : 0.9)),
            l && this.move(e, -i / a, -r / a, c * 0.12));
        }));
    for (let e of this.works)
      for (let n of [this.mons, this.defs])
        (n === this.mons ? this.mhash : this.dhash).each(e.x, e.z, e.r + 11, (r) => {
          if (r.alt > 1) return;
          let o = r.x - e.x,
            a = r.z - e.z,
            c = e.r * 0.85 + r.r * 0.8,
            l = At(o, a);
          l < c && l > 0 && this.move(r, o / l, a / l, c - l);
        });
    for (let e of this.bases)
      if (e.state !== "flying")
        for (let n of [this.mons, this.defs])
          (n === this.mons ? this.mhash : this.dhash).each(e.x, e.z, kn + 11, (r) => {
            if (r.alt > 1) return;
            let o = r.x - e.x,
              a = r.z - e.z,
              c = kn + r.r * 0.7,
              l = At(o, a);
            l < c && l > 0 && this.move(r, o / l, a / l, c - l);
          });
  }
  vanishAll() {
    let L = this.mons.filter((m) => !m.den && !m.gone && !Nt[m.type].static),
      st = Math.max(1, Math.ceil(L.length / 100));
    (L.forEach((m, i) => {
      ((m.hp = 0),
        (m.gone = !0),
        i % st === 0 &&
          this.events.push({ k: "vanish", x: m.x, z: m.z, r: m.r || 3, alt: m.alt || 0 }));
    }),
      (this.mons = this.mons.filter((m) => !m.gone)),
      (this.queue.length = 0),
      (this.hazards.length = 0),
      (this.gravity.length = 0),
      (this.tele.length = 0));
    for (let m of this.walls) m.t = m.dur;
    for (let m of this.raised) m.t = m.dur;
    ((this.timeToWave = 120), (this.warned = !1));
  }
  burst(t, e) {
    let { r: n, dmg: i } = e.boom;
    if (e.spore && !t.landed) {
      swMine(this, t, "k");
      let r = this.heads.get(t.owner);
      (r && (r.shot = (r.shot || 0) + 1),
        this.mhash.each(t.x, t.z, n, (o) => {
          o !== t && o.type === "spore" && At(o.x - t.x, o.z - t.z) < n && (o.hp = 0);
        }),
        this.events.push({ k: "burst", x: t.x, z: t.z, r: n * 0.5 }));
      return;
    }
    this.dhash.each(t.x, t.z, n + 8, (r) => {
      At(r.x - t.x, r.z - t.z) - r.r < n && this.hurt(r, i * t.dmg);
    });
    for (let r of this.works) At(r.x - t.x, r.z - t.z) - r.r < n && this.hurt(r, i * t.dmg);
    for (let r of this.bases)
      At(r.x - t.x, r.z - t.z) - kn < n * 0.6 && this.hitBase(r, i * t.dmg * 0.4);
    (this.mhash.each(t.x, t.z, n, (r) => {
      r !== t &&
        r.type !== "spore" &&
        r.alt <= 8 &&
        At(r.x - t.x, r.z - t.z) < n * 0.7 &&
        this.damage(r, i * 0.35);
    }),
      this.events.push({ k: "burst", x: t.x, z: t.z, r: n }));
  }
  cull() {
    let t = !1,
      e = [];
    for (let i of this.mons)
      if (i.hp <= 0 && !i.gone) {
        ((t = !0), (i.gone = !0), this.kills++);
        let r = Nt[i.type];
        if (
          (r.boom && this.burst(i, r),
          r.den &&
            (Gw.forEach((o, a) => (this.res[a] += o)),
            this.events.push({ k: "den", id: i.den, x: i.x, z: i.z })),
          r.boss)
        ) {
          let o = hx[i.type];
          if (
            (o.forEach((a, c) => (this.res[c] += a)),
            this.bossKills++,
            (this.tier = Math.max(this.tier, Math.min(4, r.boss + 1))),
            this.events.push({
              k: "bossdown",
              x: i.x,
              z: i.z,
              type: i.type,
              name: r.name,
              reward: o,
              tier: this.tier,
              rest: this.clearOnBoss && this.wave < this.total ? 120 : 0,
              next: this.wave + 1,
            }),
            i.type === "b04")
          )
            for (let a of this.walls) a.t = a.dur;
          ((this.tele.length = 0),
            this.clearOnBoss && this.wave < this.total && (this.clearNow = !0));
        }
        if (
          (i.type === "wall" && this.dropWall(i),
          Mx(i.type) && Ex(this, i),
          i.type === "tunnel" && swTun(this, i),
          r.burst)
        )
          for (let o = 0; o < r.burst; o++)
            e.push([i.x + (this.rnd() - 0.5) * 12, i.z + (this.rnd() - 0.5) * 12, i.tb, i.dmg]);
        this.events.push({
          k: "die",
          type: i.type,
          x: i.x,
          z: i.z,
          yaw: i.yaw,
          alt: i.alt,
          r: i.r,
        });
      }
    t && (this.mons = this.mons.filter((i) => !i.gone));
    for (let [i, r, o, a] of e) this.spawnMon("bo", i, r, o, 1.3, a);
    this.clearNow && ((this.clearNow = !1), this.vanishAll());
    let n = !1;
    for (let i of this.defs)
      i.hp <= 0 &&
        this.logiLv.F04 &&
        this.nearRepair(i, 35) &&
        ee[i.type].cost.forEach((r, o) => (this.res[o] += (r / (ee[i.type].squad || 1)) * 0.15));
    for (let i of this.defs)
      i.hp <= 0 &&
        ((n = !0),
        this.lost++,
        this.events.push({ k: "down", type: i.type, x: i.x, z: i.z, yaw: i.yaw, r: i.r }));
    n && (this.defs = this.defs.filter((i) => i.hp > 0));
  }
};
