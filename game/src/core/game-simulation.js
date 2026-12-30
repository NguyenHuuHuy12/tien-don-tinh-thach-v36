/**
 * LỚP MÔ PHỎNG CHÍNH (Ki): trận đấu, đợt quái, tài nguyên, căn cứ, quân, công trình, thiên tai, rải thảm, pháo kích...
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* sát thương không phải là số: bỏ qua và báo ra bảng lỗi. Để lọt thì máu thành NaN, con đó không chết, không ai bắn được nhưng vẫn đánh ta */
var BAD_HIT = new Set();
function badHit(who) {
  BAD_HIT.has(who) || (BAD_HIT.add(who), console.error("Sát thương không hợp lệ vào " + who, new Error().stack));
  return 0;
}
var Ki = class {
  constructor(
    t,
    e = 10,
    n = 12345,
    { sight: i = !0, weather: r = "off", stock: o = "vua", diff: a = 1, clearOnBoss: CB = !1, cmd: CM = null } = {}
  ) {
    /* bản đồ ba căn cứ -> một Siêu Căn Cứ to gấp ba (core/super-base.js); kn là bán kính căn cứ dùng chung khắp nơi */
    t = supData(t);
    kn = 8 * _i * (t.sup ? t.supK : 1);
    ((this.sup = !!t.sup),
      (this.goals = []),
      (this.clearOnBoss = CB),
      (this.cmd = CM === "artillery" || CM === "infantry" || CM === "construction" ? CM : null),
      (this.rainCd = 0),
      (this.tiaCd = 0),
      (this.tias = []),
      (this.ctU = 0),
      (this.smTeams = new Map()),
      (this.clearNow = !1),
      (this.diff = a),
      (this.digSpeed = Dx[o] || 1),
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
      (this.tg = []),
      (this.tgVer = 0),
      (this.tgN = 0),
      (this.lcN = 0),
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
        id: c.id,
      }))),
      (this.sectors = t.zones ? t.zones.map((c) => ({ ...c })) : null),
      (this.bases = t.bases.map((c, l) => ({
        i: l,
        res: t.sup ? 3 : l,
        name: c.name,
        color: c.color,
        x: c.x,
        z: c.z,
        hp: Sr * (t.sup ? SUP.hp : 1),
        max: Sr * (t.sup ? SUP.hp : 1),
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
    /* mỏ phụ: san nền và chặn chân đá trước khi tính đường đi (units/mine-site.js) */
    supFlat(this.terrain, t.pads);
    msFlat(this.terrain, t.mines);
    this.msInit(t.mines);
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
    ((this.caches = (t.caches || []).map((c, l) => ({ ...c, i: l }))),
      (this.siteT = 0));
    for (let c of this.bases) {
      this.dropPod("base", c.x, c.z, 1.6, { base: c.i });
      /* toán canh đầu trận: chỗ đứng của từng người có sẵn trên bản đồ, chia thành tổ rồi mỗi tổ một khoang ở giữa chỗ của tổ */
      let L = t.linh
          ? t.linh
          : t.sup
            ? Array.from({ length: SUP.guard }, (_, l) => [c.x + kn + 56 + (l % 2) * 9, c.z - 55 + l * 10])
            : Array.from({ length: 4 }, (_, l) => [c.x + 26 + (l % 2) * 9, c.z - 13.5 + l * 9]),
        S = L.slice().sort((p, q) => p[1] - q[1]);
      for (let l = 0, w = Math.ceil(S.length / SQ_CAP.xa_thu), m = Math.ceil(S.length / w); l < w; l++) {
        let A = S.slice(l * m, l * m + m);
        this.dropSquad("xa_thu", A.reduce((h, q) => h + q[0], 0) / A.length, A.reduce((h, q) => h + q[1], 0) / A.length, A.length);
      }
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
  /* quặng đào được (căn cứ và mỏ phụ) nhập vào tài nguyên. Chiến dịch cộng dồn để xét nhiệm vụ và viết báo cáo; tiếp tế của hạm đội không tính */
  oreIn(t, a) {
    a *= dkQuang(this, t);
    this.res[t] += a;
    let s = this.camp && this.camp.st;
    s && (s.mined[t] += a);
  }
  /* thu nhập mỗi giây của loại quặng t, tách làm hai: [căn cứ, mỏ phụ] */
  incomeOf(t) {
    let b = 0,
      m = 0;
    for (let n of this.bases)
      n.state === "deployed" && n.point >= 0 && padHas(this.points[n.point], t) && (b += Zw[t] * this.digK(n) * this.mineK(n.x, n.z, t));
    for (let n of this.mines) n.on && kmCua(this, n) && (m += zx[t] * this.mineOut(n) * this.mineK(n.x, n.z, t));
    let k = this.digSpeed * dkQuang(this, t);
    return [b * k, m * k];
  }
  income(t) {
    let e = this.incomeOf(t);
    return e[0] + e[1];
  }
  stepSites(t) {
    this.msStep(t);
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
    for (let n of this.caches)
      e(this.dhash, n.x, n.z, 7) &&
        ((n.got = !0),
        jw.forEach((i, r) => (this.res[r] += i)),
        this.events.push({ k: "cache", x: n.x, z: n.z }));
    this.caches.some((n) => n.got) && (this.caches = this.caches.filter((n) => !n.got));
  }
  rangeAt(t, e, n) {
    let i = ee[t] || oe[t];
    return (i.range && (!i.kind || iS.has(i.kind))
      ? i.range * rc[this.level(e, n)].range
      : i.range || 0) * (this.cmd ? cmdOf(this, t).range : 1);
  }
  rangeOf(t) {
    if (t.lc) return this.rangeAt(t.type, t.x, t.z) * ctLc(this);
    return this.rangeAt(t.type, t.x, t.z);
  }
  sightAt(t, e, n) {
    return (
      (t === "base" ? Uw : (ee[t] || oe[t]).sight || Dw) *
      rc[this.level(e, n)].vision *
      (this.map.codeAt(e, n) === re.CRYSTAL ? 0.7 : 1) *
      this.weather.sightK({ type: t, x: e, z: n, build: !!oe[t] }) *
      (t === "phong_khong" && this.tech.phong_khong ? 1.25 : 1) *
      (t === "quan_sat" ? ctK(this, "sight") : 1) *
      (t === "titan36" && this.map.codeAt(e, n) === 8 ? T6P.spider.highGroundSight : 1)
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
              : this.afford(giaCT(e, this))
                ? (this.pay(giaCT(e, this)),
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
    /* ổ ngủ trong chiến dịch: không tự bắn, chờ người chơi ra lệnh (units/dens.js) */
    return !t.under && (!this.needSight || t.seen === !0) && !(t.campSleep && !t.campHunt);
  }
  damage(t, e, n) {
    if (e !== e) return badHit("quái " + t.type);
    if (!(t.hp > 0) || t.under) return 0;
    /* giây giao chiến của người bắn (command/squads.js) */
    n?.src ? n.src.build || (n.src.fgT = this.time) : this.atk && (this.atk.fgT = this.time);
    t.campSleep && !t.campHunt && this.denWake(t);
    this.camp && n?.src && campLogDmg(this, n.src, e);
    let i = Nt[t.type];
    if (
      (n?.src && (e *= this.bonusK(n.src, t, n.ammo)),
      this.cmd && (n?.src || this.atk) && (e *= cmdOf(this, (n?.src || this.atk).type).dmg),
      (n?.src || this.atk)?.lv > 0 && (e *= lvK((n?.src || this.atk).lv)),
      /* cờ lệnh của sĩ quan (units/si-quan.js) */
      (n?.src || this.atk)?.coK > 1 && (e *= (n?.src || this.atk).coK),
      /* quân Mưa Thép (app/commanders.js) */
      (n?.src || this.atk)?.rainK > 1 && (e *= (n?.src || this.atk).rainK),
      /* chiến binh SM (kể cả kỹ năng): hệ số ở units/sm-team.js */
      n?.src && SM_TYPES.includes(n.src.type) && (e *= smK(n.src, i)),
      (i.boss || i.titan) && n?.pct && (e = Math.min(e, t.max * lx * n.pct)),
      i.resist && !n?.pct && (e *= 1 - (t.resist ?? i.resist)),
      t.vulnT > this.time && (e *= 1 + (t.vulnK || 0)),
      t.ttShT > this.time && (e *= 1 + (t.ttSh || 0)),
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
    /* hướng của đòn kết liễu, để xác văng đúng phía */
    if ((t.hp -= e) <= 0 && n) n.bx !== void 0 ? ((t.kx = n.bx), (t.kz = n.bz), (t.kd = e * 1.5)) : n.src && ((t.kx = n.src.x), (t.kz = n.src.z), (t.kd = e));
    return (n?.src && swHit(this, t, e, n), e);
  }
  spawnDef(t, e, n, opt) {
    let i = ee[t],
      r = this.map.nearestOk(e, n, i.cls) || this.map.nearestOk(e, n) || [e, n],
      o = i.hp * this.mul(t, "hp") * (this.cmd ? cmdOf(this, t).hp : 1),
      a = mkDef({
        id: this.nextId++,
        type: t,
        pl: this.dd ? DD_CP : 0,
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
        cd: t === "cong_thanh" ? 2 : this.rnd() * i.rof,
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
      });
    opt && opt.source && ((a.source = opt.source), (a.castId = opt.castId));
    opt && opt.rally !== void 0 && (a.rally = opt.rally);
    return (
      dx(a),
      SM_TYPES.includes(t) && opt && opt.teamId && this.smJoin(a, opt.teamId),
      this.defs.push(a),
      this.sqEnter(a, opt),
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
    o.kind === "unit" && ([o.x, o.z] = this.clearSpot(t, e, n, o.n > 1 ? kiP(o).size * KHG.ban : 0));
    return (this.pods.push(o), o);
  }
  /* khoang quân không rơi trúng nóc nhà hay căn cứ của ta: dạt ra mép ngay từ lúc thả (trước đây rơi xuống nóc rồi quân bị hất ra rìa).
     m = nửa bề rộng đội hình, để cả tổ cùng dạt về một phía */
  clearSpot(t, e, n, m) {
    let u = ee[t] || ee.praetor,
      x = e,
      z = n;
    if (u.aircraft) return [e, n];
    for (let k = 0; k < 5; k++) {
      let o = null,
        R = 0;
      for (let b of this.bases) b.state !== "flying" && At(b.x - x, b.z - z) < kn + u.r + m && ((o = b), (R = kn + u.r + m + 1));
      for (let w of this.works) At(w.x - x, w.z - z) < w.r * 0.9 + u.r + m && ((o = w), (R = w.r * 0.9 + u.r + m + 1));
      if (!o) break;
      let l = At(x - o.x, z - o.z),
        a = l > 0.5 ? Math.atan2(x - o.x, z - o.z) : us / 4;
      ((x = o.x + Math.sin(a) * R), (z = o.z + Math.cos(a) * R));
    }
    if ((x === e && z === n) || this.map.ok(x, z, u.cls)) return [x, z];
    return this.map.nearestOk(x, z, u.cls, 60) || [e, n];
  }
  /* cả tổ xuống chung một khoang lớn (core/khoang.js) */
  dropSquad(t, e, n, i, r) {
    /* mỗi lần mua Tổ Hợp SM là một tổ riêng (mua được nhiều tổ) */
    if (t === "sm") return this.dropCrew(SM_TYPES.slice(), e, n, 2.2, { ...r, teamId: "buy/" + (this.smBuySeq = (this.smBuySeq || 0) + 1) });
    /* một lần mua luôn ở chung một tổ đội */
    return this.dropCrew(Array(i).fill(t), e, n, i > 1 ? 2.2 : 2, SQ_CAP[t] && i > 1 ? { ...r, bat: ++sqAll(this).bat, batN: i } : r);
  }
  hurt(t, e) {
    if (e !== e) return badHit("quân " + t.type);
    /* người trong lô cốt: lô cốt chịu đòn thay (units/bunker.js) */
    if (t.lc) return;
    for (let n of this.domes)
      if (e > 0 && n.hp > 0 && At(t.x - n.x, t.z - n.z) <= n.r) {
        let i = Math.min(n.hp, e);
        ((n.hp -= i), (e -= i));
      }
    t.pr && e > 0 && (e = this.prHurt(t, e));
    e <= 0 ||
      (t.build
        ? (this.bossHit && this.logiLv.F05 && this.nearRepair(t, 25) && (e *= 0.8), (t.hp -= e))
        : ((t.t6h0 = t.hp),
        (t.fgT = this.time),
        (t.hp -=
            e *
            (t.type === "titan" || t.type === "titan36" ? ttTake(this, t) : 1) *
            (ee[t.type].armor || 1) *
            mx(t) *
            (t.brace && t.state !== "move" ? AI_CFG.brace * (this.tech.giap_tang ? 0.85 : 1) : 1) *
            (t.rainProtU > this.time ? CMD_RAIN.damageTakenMultiplier : 1))),
      (t.hit = 0.25));
  }
  mul(t, e) {
    return e === "dmg" && t === "cong_binh"
      ? 1
      : wf[e][this.up[e]] * (e === "hp" && t === "xe_tang" && this.tech.giap_tang ? 1.15 : 1);
  }
  count(t) {
    if (oe[t]?.wall) return this.tg.filter((e) => e.hp > 0).length;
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
        : this.count(t) >= (this.dd && t === "nha_khai_thac" ? KHM.nm * this.dd.n : ctMax(this, t)) || (this.dd && t === "nha_khai_thac" && this.works.filter((w) => w.type === t && w.pl === DD_CP).length >= KHM.nm)
          ? `Tối đa ${this.dd && t === "nha_khai_thac" ? KHM.nm : ctMax(this, t)} ${e.name}${this.dd && t === "nha_khai_thac" ? " mỗi người" : ""}`
          : this.afford(giaCT(t, this))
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
    /* nhà to tự san nền (levelFor) nên chịu được đất gồ ghề hơn */
    return c - a > (LEVEL[t] ? 7 : 2.2)
      ? "Không xây được: nền quá dốc"
      : !this.doorClear(t, e, n)
        ? "Không xây được: trước cửa nhà vướng vách đá, người không ra được"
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
                : this.mines.some((l) => At(l.x - e, l.z - n) < r + 13)
                  ? "Chừa chỗ cho mỏ phụ"
                  : this.tg.length && this.tg.some((l) => l.hp > 0 && tgD(l, e, n) < r * 0.9 + TG.hw)
                    ? "Chạm tường phòng thủ: đặt lùi ra một chút, hoặc tháo đoạn đó trước"
                    : ""
        : "Chỗ này bị bít kín, không xây được";
  }
  build(t, e, n) {
    if (this.state !== "play") return "Trận đã kết thúc";
    if (oe[t].wall) return "Kéo một vạch để xây tường";
    let i = this.stored.find((a) => a.sealed && a.w && a.type === t),
      r = this.canBuild(t) || this.spot(t, e, n, i);
    if (r) return r;
    let o = oe[t];
    return (
      i
        ? ((this.stored = this.stored.filter((a) => a !== i)),
          this.rising.push({ type: t, x: i.x, z: i.z, t: 0 }),
          (this.dropPod(t, e, n, 2.2, { carry: i.w }).t = -fc))
        : (this.pay(giaCT(t, this)), this.dropPod(t, e, n, 2.2)),
      this.events.push({ k: "place", x: e, z: n, r: o.r }),
      ""
    );
  }
  raise(t, e, n, pl) {
    let i = oe[t];
    (this.crush(e, n, i.r + 1),
      DOOR[t] && this.crush(e, n + (i.r + DOOR[t].out) / 2, Math.min(i.r, DOOR[t].half + 4)),
      this.levelFor(t, e, n),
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
    this.dd && (this.works[this.works.length - 1].pl = pl);
  }
  stepWork(t, e) {
    let n = oe[t.type];
    if (
      (t.cd > 0 && (t.cd -= e * this.weather.rofK(t) * (n.dmg ? ctToc(this) : 1)),
      t.fire > 0 && (t.fire -= e),
      !(
        (t.type === "tru" || t.type === "sieu_phao" || t.type === "lo_cot") &&
        (this.weather.jammed(t) || this.weather.heat(t, t.cd > 0, e))
      ))
    ) {
      if (t.type === "sua_chua") {
        if (t.cd > 0) return;
        t.cd = 1;
        let i = [],
          r = ctSua(this),
          hl = n.heal * ctK(this, "repairRate");
        this.dhash.each(t.x, t.z, r + 12, (a) => {
          a.hp > 0 && a.hp < a.max && !a.rad && At(a.x - t.x, a.z - t.z) - a.r <= r && i.push(a);
        });
        for (let a of this.works)
          a !== t && a.hp > 0 && a.hp < a.max && At(a.x - t.x, a.z - t.z) - a.r <= r && i.push(a);
        for (let a of this.bases) a.hp < a.max && At(a.x - t.x, a.z - t.z) - kn <= r && i.push(a);
        this.tg.length && this.tgMend(t, r);
        if (!i.length) return;
        let o = hl / i.length;
        if (this.logiLv.F02) {
          let a = i.map((l) => 1.05 - l.hp / l.max),
            c = a.reduce((l, u) => l + u, 0);
          i.forEach(
            (l, u) =>
              (l.hp = Math.min(l.max, l.hp + ((hl * 1.5 * a[u]) / c) * this.weather.healK(l)))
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
            ((t.cd = ctNap(this, t, n.rof, e)),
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
      } else if (t.type === "lo_cot") this.lcGun(t, n, e);
      else if (t.type === "sieu_phao") {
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
        (this.shells.push(mkShell({
          kind: "arty",
          ammo: "",
          sx: t.x + Math.sin(t.aim) * 18,
          sz: t.z + Math.cos(t.aim) * 18,
          sy: 27,
          tx: l,
          tz: u,
          t: 0,
          T: c,
          dmg: n.dmg * wf.dmg[this.up.dmg],
          splash: n.splash,
          arc: 6 + a * 0.17,
          src: t,
        })),
          (t.cd = ctNap(this, t, n.rof, e)),
          (t.fire = 1),
          (t.target = null),
          this.events.push({ k: "cannon", x: t.x, z: t.z, aim: t.aim, tx: l, tz: u, T: c }));
      }
    }
  }
  stepWorks(t) {
    let e = !1;
    for (let r of this.works) {
      this.dd && (DD_CP = -1);
      if ((r.hit > 0 && (r.hit -= t), r.hp <= 0)) {
        ((e = !0), r.jobs && this.tyLost(r), r.type === "lo_cot" && this.lcBreak(r), this.events.push({ k: "bdown", x: r.x, z: r.z, r: r.r, type: r.type }));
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
          /* chơi chung: nhà của ai thì tiền, chỗ và lính của người đó; trả lại ở đầu vòng sau */
          this.dd && (DD_CP = r.pl);
          if (this.armyCount() + bm.length > dcOf(this) * 0.75) {
            ((r.wait = `chừa chỗ: đã ${Math.round(dcOf(this) * 0.75)} quân`), (r.timer = 1));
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
            /* cả tổ đi từ trong nhà ra, hai hàng dọc */
            bm.forEach((o, a) => {
              let d = this.spawnDef(o, r.x, r.z, { rally: r.id });
              this.doorOut(d, r, 0, (a >> 1) * 6, (a >> 1) * 0.35, a % 2 ? 3.4 : -3.4);
            }),
            this.events.push({ k: "spawn", x: r.x, z: r.z + r.r }));
        }
      }
    }
    this.dd && (DD_CP = -1);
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
        c = this.defs.filter((f) => f.rally === void 0);
      /* nhà lính có điểm tập kết do người chơi đặt (bố cục RTS): tới đó, không đi nhập nhóm gần nhất */
      if (a.rp) {
        this.order(new Set(o.map((f) => f.id)), a.rp[0], a.rp[1]);
        for (let f of o) f.rally = void 0;
        continue;
      }
      let l = c.filter((f) => At(f.x - a.x, f.z - a.z) > 16);
      l.length || (l = c);
      let u = null,
        h = 1e9;
      for (let f of l) {
        let x = At(f.x - r.x, f.z - r.z);
        x < h && ((h = x), (u = f));
      }
      if (!u) {
        if (this.time - (r.born || 0) > 4) for (let f of o) f.rally = void 0;
        continue;
      }
      let [p, d] = u.state === "move" && u.slot ? u.slot : [u.x, u.z];
      if (!this.crossesZone(r.x, r.z, p, d)) {
        this.order(new Set(o.map((f) => f.id)), p, d);
        for (let f of o) f.rally = void 0;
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
        this.lab.push({ id: t, t: 0, dur: e.time, paid: e.cost.slice(), ...(this.dd && { pl: DD_CP }) }),
        this.events.push({ k: "order", id: t, name: e.name }),
        "");
  }
  cancelResearch(t) {
    let e = this.lab.findIndex((r) => r.id === t);
    if (e < 0) return "Không có đề tài này trong hàng";
    let n = this.lab[e],
      i = n.t / n.dur < 0.5 ? 0.8 : 0.4;
    /* chơi chung: trả lại cho người đã trả tiền */
    let kho = this.dd ? this.dd.kho[n.pl] : this.res;
    return (n.paid.forEach((r, o) => (kho[o] += r * i)), this.lab.splice(e, 1), "");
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
    if (this.job && this.ready("nha_may") && (this.job.t += t * ctK(this, "research")) >= this.job.dur) {
      let { kind: e } = this.job;
      ((this.job = null),
        this.applyLevel(e),
        this.events.push({ k: "upgrade", kind: e, level: this.up[e] }));
    }
    if (this.lab.length && this.ready("vien_cong_nghe"))
      for (let e of this.lab.slice(0, so))
        (e.t += t * ctK(this, "research")) >= e.dur && (this.lab.splice(this.lab.indexOf(e), 1), this.finishResearch(e.id));
    for (let e of this.domes) e.t += t;
    this.domes.length && (this.domes = this.domes.filter((e) => e.t < e.dur && e.hp > 0));
    for (let e of this.defs)
      if (
        (e.saveCd > 0 && (e.saveCd -= t),
        e.anchorCd > 0 && (e.anchorCd -= t),
        e.anchorT > 0 && (e.anchorT -= t),
        !(e.type !== "xe_tang" || !e.brace || !this.tech.N07))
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
        (r) => (ee[r.type].kind === "arty" || ee[r.type].kind === "rocket") && (!this.dd || r.pl === DD_CP)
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
      this.pods.reduce((t, e) => t + (!e.done && e.kind === "unit" ? khN(e) : 0), 0) +
      this.bases.reduce((t, e) => t + (e.cargo?.length || 0), 0) +
      this.stored.reduce((t, e) => t + (e.us && e.sealed ? e.us.length : 0), 0)
    );
  }
  everyUnit() {
    let t = [
      ...this.stored.flatMap((e) => (e.us && e.sealed ? e.us : [])),
      ...this.pods.flatMap((e) => (!e.done && e.us ? e.us : [])),
      ...this.bases.flatMap((e) => (e.cargo || []).map((n) => n.u)),
    ];
    return t.length ? [...this.defs, ...t] : this.defs;
  }
  canDrop(t) {
    let e = ee[t];
    return e.cost.some((n, i) => this.res[i] < n)
      ? "Không đủ tài nguyên"
      : e.max && this.countUnit(t) >= e.max
        ? e.name + (t === "titan" ? " đã ra trận: mỗi trận chỉ được một Titan" : " đã ra trận: mỗi trận chỉ được một siêu chiến binh")
        : this.armyCount() + choL(t) > dcOf(this)
          ? choL(t) > 1 && this.armyCount() < dcOf(this)
            ? `Chỉ còn ${dcOf(this) - this.armyCount()} chỗ, thả ${e.short} cần ${choL(t)}`
            : `Đã đạt giới hạn ${dcOf(this)} quân`
          : this.smFull(t) || this.sqhDay(t);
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
    /* chỗ đã có người đứng, có công trình, có căn cứ thì không xếp thêm ai vào đó */
    {
      let co = new Set(i.map((h) => h.id)),
        xa = 40 + Math.sqrt(i.length) * 6;
      for (let q of this.defs)
        q.hp > 0 &&
          q.state !== "move" &&
          q.state !== "board" &&
          !co.has(q.id) &&
          !ee[q.type].aircraft &&
          !ee[q.type].worker &&
          At(q.x - e, q.z - n) < xa &&
          u.push([q.x, q.z, q.r]);
      for (let q of this.works) At(q.x - e, q.z - n) < xa + q.r && u.push([q.x, q.z, q.r * 0.85]);
      for (let q of this.bases) q.state !== "flying" && At(q.x - e, q.z - n) < xa + kn && u.push([q.x, q.z, kn * 0.9]);
    }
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
        (h.rally = void 0));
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
    /* từ 24/12 19:08 căn cứ đứng yên cả trận: không bò, không bay sang khu khác. Mã bay và đáp bên dưới còn giữ, chỉ chạy khi có ai bật flyOn để thử */
    if (!this.flyOn) return `${this.sup ? "Siêu Căn Cứ" : "Căn cứ"} đứng yên một chỗ cả trận. Giữ nó, giữ thợ và giữ mỏ.`;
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
  /* chỗ đáp kế tiếp của căn cứ: căn cứ đứng yên cả trận nên không có */
  landSpot() {
    return -1;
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
    for (let o of i) o.type === "lo_cot" && this.lcEmpty(o);
    for (let o of n) o.lc && this.lcOut([o]);
    let r = this.stored.map((o) => [o.x, o.z, kiP(o).size * 0.27]);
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
    /* mỗi tổ đội một khoang lớn đặt giữa tổ, mọi người chạy tới chui vào */
    for (let G of khNhom(n).sort((a, c) => c[0].r * c.length - a[0].r * a.length)) {
      let o = G[0],
        P = { type: o.type, n: G.length },
        a = kiP(P).size * 0.27,
        X = G.length > 1 ? G.reduce((h, d) => h + d.x, 0) / G.length : o.x - o.r * 1.8,
        Z = G.length > 1 ? G.reduce((h, d) => h + d.z, 0) / G.length : o.z,
        c = this.podSpot(X, Z, a, o.cls, r) || [o.x, o.z];
      r.push([c[0], c[1], a]);
      this.stored.push({ id: this.nextId++, ...P, x: c[0], z: c[1], t: 0, sealed: !1, us: G });
      for (let d of G) {
        d.exit && d.exit.kh && khXong(d);
        d.state = "board";
        d.board = c;
        d.target = d.field = d.slot = null;
        d.salvo = 0;
        d.spray = 0;
        d.rally = void 0;
      }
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
      if (i.us) {
        i.us.some((d) => d.hp <= 0) && (i.us = i.us.filter((d) => d.hp > 0));
      }
      if (i.us ? !i.us.length : i.w.hp <= 0) {
        i.dead = n = !0;
        continue;
      }
      ((i.t += t),
        i.w && (i.w.packing = i.t),
        i.t >= wr &&
          ((i.sealed = !0),
          (e ||= new Set()),
          (i.us || [i.w]).forEach((d) => e.add(d)),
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
    let i = this.stored.filter((a) => t.has(a.id) && a.sealed && a.us);
    if (!i.length)
      return this.stored.some((a) => t.has(a.id) && a.w)
        ? "Khoang công trình ở lại chỗ cũ: chọn xây công trình đó ở nơi mới thì nó bay tới"
        : "Khoang chưa đóng xong, chờ một chút";
    if (this.nearDen(e, n)) return "Quá gần ổ quái: chọn chỗ khác";
    if (!this.map.nearestOk(e, n, 3, 30)) return "Không đáp được xuống đó";
    /* xếp theo khoang: mỗi khoang chiếm chỗ bằng thân khoang */
    let R = new Map(i.map((a) => [a, { type: a.type, cls: ee[a.type].cls, r: a.n > 1 ? kiP(a).size * KHG.ban + 2 : ee[a.type].r }])),
      r = this.formation([...R.values()], e, n);
    i.forEach((a, c) => {
      let [l, u] = r.get(R.get(a));
      (this.rising.push({ type: a.type, n: a.n, x: a.x, z: a.z, t: 0 }),
        (this.dropPod(a.type, l, u, 2 + Px(a.type) * 0.3 + (c % 8) * 0.06, { us: a.us, n: a.us.length }).t =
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
      this.khArrive(t);
    } else {
      let e = t.carry;
      ((e.packing = void 0),
        (e.x = t.x),
        (e.z = t.z),
        (e.born = this.time),
        this.crush(t.x, t.z, oe[e.type].r + 1),
        this.levelFor(e.type, t.x, t.z),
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
          x1: this.data.tt ? Math.max(t, e) : Math.min(this.map.W, Math.max(t, e)),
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
        (e += ee[n.type].val || ee[n.type].cost.reduce((i, r) => i + r, 0) / ee[n.type].squad);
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
              (X) => X.den && X.hp > 0 && (Q < 0 || this.data.tt || (X.x > K.x + 300 && X.x < ot))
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
      /* bản đồ mới có ít ổ hơn chín ổ của khu nhà cũ: chia đều cho cả bản đồ vẫn được tiếp ngần ấy quân khi chưa phá ổ nào */
      oK = this.data.tt ? (Ow * 9) / this.data.dens.length : Ow,
      f = i * (1 + (t >= 2 ? oK * h.length : 0)),
      x = Math.min(Math.round(f), Math.max(i, Vh)),
      g = f / x,
      m = f * d,
      y = Math.min(Math.round(m), Math.max(i, Vh)),
      b = m / y,
      w = (1 + (0.25 * (t - 1)) / (e - 1)) * Math.pow(1.07, r),
      k = (1 + (0.2 * (t - 1)) / (e - 1)) * Math.pow(1.03, r),
      hK = dkMau(t),
      _ = w * b * hK,
      v = k * Math.max(1, (d * x) / y),
      R = 30 + y / 18,
      S = Math.min(0.3, 0.08 + 0.02 * t),
      /* một chỗ ra quân (ổ tiền tiêu hoặc rìa đông) gần chiều dọc zc */
      site = (N, zc, G0) => {
        if (this.data.tt) return this.ttCho(G0 && G0.mine, p, oD);
        let { line: J, edge: P, near1: L, near2: T } = u.get(N),
          z = this.rnd(),
          C = z < p[0] && L.length ? L : z < p[0] + p[1] && T.length ? T : P,
          H = 0,
          G = C.map((at) => (H += Math.exp(-Math.abs(at.z - zc) / 70))),
          U = this.rnd() * H,
          st = C[G.findIndex((at) => at >= U)] || C[0],
          ht = st.den;
        return { den: ht, line: J, x: st.x - (ht ? 12 : 1) - this.rnd() * 18, z: st.z + (this.rnd() - 0.5) * (ht ? 24 : 14) };
      },
      oD = this.data.tt ? (this.ttChot(t), this.data.dens.filter((q) => this.denAt(q.id))) : null,
      E = (j, K, Q = 0, ot = !1, tt = null) => {
        let N = c[K % c.length],
          B = this.rnd();
        this.queue.push({
          t: this.time + Q + this.rnd() * R,
          type: j,
          tb: N,
          hp: tt ? tt[0] : ot ? d * hK : _,
          dmg: tt ? tt[1] : ot ? 1 : v,
          v: B < S ? 2 : B < S + 0.3 ? 1 : 0,
          w: t,
          ...site(N, this.bases[N].z),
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
    /* quái bay mới: cộng thêm vào đợt, không thay tỷ lệ quái cũ */
    for (let [fy, w0, fr] of FLY_WAVE) if (t >= w0) for (let j = 0; j < Math.round(y * fr); j++) E(fy, j);
    let V = t >= 5 ? Math.min(14, 1 + ((t - 5) >> 1) + Math.round(r)) : 0;
    for (let j = 0; j < V * d; j++) E("cu", j, 6, !1, [w * g * hK, k]);
    let M =
        this.mons.filter((j) => Nt[j.type].special && j.hp > 0).length +
        this.queue.filter((j) => Nt[j.type].special).length,
      et = Math.max(0, Math.min(ux(t, this.spW), dm - M));
    for (let j = 0; j < et; j++)
      E(fm[(((t - 5 - j) % fm.length) + fm.length) % fm.length], j, 8, !0);
    (t >= pm &&
      (t === pm || this.rnd() < 0.3) &&
      !this.mons.some((j) => j.type === "s11" && j.hp > 0) &&
      !this.queue.some((j) => j.type === "s11") &&
      E("s11", 0, 15, !0),
      t % 5 === 0 &&
        t / 5 <= Gh.length &&
        this.bossWait.push({ type: Gh[t / 5 - 1], tb: c[0], t: this.time + 20, hp: hK }));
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
        hp: (t === e ? 1 : 0.55) * d * hK,
        dmg: k,
        final: t === e,
        v: 0,
      });
    }
    swPlan(this, t);
    /* một Siêu Căn Cứ: chia mũi đánh mỏ, săn thợ (swarm/hunt.js) */
    this.data.tt && this.ttC.n.fill(0);
    let aim = this.sup ? this.huntPlan(t, (z, g) => site(0, z, g)) : [];
    this.data.tt && this.ttPhuc(t, oD);
    (this.queue.sort((j, K) => j.t - K.t),
      this.events.push({
        k: "wave",
        n: t,
        aim,
        bases: c.map((j) => this.bases[j].name),
        cua: this.data.tt ? this.ttTen() : null,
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
    if (this.data.tt) return this.ttBoss();
    let e = this.bases[t],
      n = this.lineFor(e.x),
      i = this.data.nests.filter((r) => r.boss && (n < 0 || r.line === n));
    return i.reduce((r, o) => (Math.abs(o.z - e.z) < Math.abs(r.z - e.z) ? o : r), i[0]);
  }
  /* chỗ ra quân lấy ngẫu nhiên quanh miệng ổ nên có khi rơi vào một hốc kín giữa các khối đá. Con sinh ở đó đứng im mãi, và trận
     Thử thách không bao giờ thắng được vì còn sót quái. Gặp vậy thì dời tới ô gần nhất có đường tới căn cứ (chiến dịch đặt chỗ sẵn) */
  spawnAt(t, e, n, i) {
    let u = Nt[t],
      M = this.map,
      h = hm(u.pr || u.r),
      F = u.fly || this.camp ? null : (this.fields.get(i * 100 + h * 10) || this.fields.get(i * 100))?.f,
      p = F && (M.nearestOk(e, n, h, 40) || M.nearestOk(e, n));
    if (!p || M.local(F, p[0], p[1]) < 0 || M.has(F, p[0], p[1])) return [e, n];
    for (let r = 1; r < 60; r++)
      for (let o = 0; o < 8 * r; o++) {
        let a = (o / (8 * r)) * us,
          x = p[0] + Math.cos(a) * r,
          z = p[1] + Math.sin(a) * r;
        if (M.ok(x, z, h) && M.has(F, x, z)) return [(x | 0) + 0.5, (z | 0) + 0.5];
      }
    return [e, n];
  }
  spawnMon(t, e, n, i, r = 1, o = 1, a = !1, c = 0, l = !1) {
    /* chỉ còn một căn cứ: mọi con quái đều thuộc về nó, kể cả khi nơi gọi vẫn ghi căn cứ số 2, 3 của bản cũ */
    i = Math.min(i || 0, this.bases.length - 1);
    let u = Nt[t],
      h = hm(u.pr || u.r),
      p = u.fly || l ? [e, n] : this.map.nearestOk(e, n, h, 40) || this.map.nearestOk(e, n);
    if (!p) return;
    let d = mkMon({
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
    });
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
  /* job = true: trả về việc tính dần (FlowJob) thay vì tính xong ngay */
  makeField(t, e, n, job) {
    let i = this.baseOf(t),
      r = i.x,
      o = i.line >= 0 ? this.data.lines[i.line] : i.x + 1800;
    /* 20 bản đồ Thử thách: quái tới từ mọi phía, bảng đường luôn phủ cả bản đồ */
    if (this.data.tt) (r = 160), (o = this.map.W);
    else if (this.mons)
      for (let c of this.mons) !c.den && (c.cg || c.tb) === t && (c.x < r && (r = c.x), c.x > o && (o = c.x));
    let a = n === 1 ? this.altCost : n === 2 ? this.threat : null,
      q = { cls: e, extra: this.tgExtra(a), x0: r - 160, x1: o + 60 },
      f = job ? this.map.flowJob(i.x, i.z, q) : this.map.flow(i.x, i.z, q);
    job || (f.tgv = this.tgVer);
    return {
      f,
      tgv: this.tgVer,
      version: this.map.version,
      at: this.time || 0,
      tx: i.x,
      tz: i.z,
    };
  }
  field(t, e, n, i = null) {
    /* đích là một mỏ trong Thử thách: mỗi cỡ thân một bảng đường, không có bản đi vòng, để khỏi phải tính quá nhiều bảng */
    t >= 40 && !this.camp && (n = 0);
    let r = t * 100 + e * 10 + n,
      o = this.fields.get(r),
      a = this.baseOf(t);
    return o
      ? (((i !== null && this.time - o.at > 2 && (i < o.f.i0 * 2 || i > (o.f.i0 + o.f.w) * 2)) ||
          At(a.x - o.tx, a.z - o.tz) > 30 ||
          (o.tgv !== this.tgVer && this.time - o.at > 1.2) ||
          (this.time - o.at > (n === 2 ? 14 : 9) && (n === 2 || o.version !== this.map.version))) &&
          this.want.add(r),
        o.f)
      : (this.want.add(r), n ? this.field(t, e, 0, i) : e ? this.fields.get(t * 100)?.f : t >= 40 ? this.fields.get(e * 10)?.f : null);
  }
  /* bảng đường đi của bầy (dùng chung cho mọi con cùng cỡ, cùng căn cứ): mỗi bước chỉ tính một phần để không khựng hình,
     trong lúc chờ quái vẫn đi theo bảng cũ. Chưa có bảng nào thì tính xong ngay */
  stepFields() {
    let J = this.fjob;
    if (!J) {
      let t = this.want.values().next().value;
      if (t === void 0) return;
      let e = (t / 100) | 0,
        n = ((t % 100) / 10) | 0,
        i = t % 10;
      if (i === 2 && (!this.threat || this.time - this.threatAt > 12)) {
        this.mapThreat();
        /* bản đồ ghép rộng gấp đôi: đo hỏa lực và mở bảng đường ở hai bước khác nhau, kẻo dồn vào một khung hình */
        if (this.data.khu) return;
      }
      this.want.delete(t);
      if (e < 40 && !this.fields.has(t) && !this.fields.has(e * 100)) return void this.fields.set(t, this.makeField(e, n, i));
      J = this.fjob = { t, F: this.makeField(e, n, i, !0) };
    }
    if (J.F.f.go(9e3)) {
      J.F.f = J.F.f.result();
      J.F.f.tgv = J.F.tgv;
      this.fields.set(J.t, J.F);
      this.fjob = null;
    }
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
    this.prey = { x: t.x, z: t.z, field: this.map.flow(t.x, t.z, { cls: 0, maxDist: 260, extra: this.tgExtra(null) }) };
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
        a.seen && a.nap > 0 && (a.seen = this.napLo(a)),
        a.den && a.seen && (a.known = !0));
  }
  step(t) {
    ipMark(this); // nhớ vị trí trước bước này, dùng để vẽ mượt giữa hai bước
    if (this.state === "play") {
      this.sandbox && sbTick(this);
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
        if (e.den && this.data.tt && !this.denAt(e.den)) {
          (Object.assign(e, this.ttDoi(e)), (e.den = null), (e.t = this.time + 12 + this.rnd() * 10), this.queue.push(e), this.queue.sort((r, o) => r.t - o.t));
          continue;
        }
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
          let a_ = this.spawnAt(e.type, e.x, e.z, e.tb),
            d_ = this.spawnMon(e.type, a_[0], a_[1], e.tb, e.hp, e.dmg, e.final, e.v);
          d_ && e.cg && (d_.cg = e.cg);
          d_ && swSpawn(this, d_, e);
        }
      }
      for (let e of this.bases)
        if (e.state === "deployed" && e.point >= 0) {
          let k = this.digK(e) * this.digSpeed;
          for (let n of padRes(this.points[e.point])) this.oreIn(n, Zw[n] * k * this.mineK(e.x, e.z, n) * t);
        }
      (this.strike.charges < ao &&
        ((this.strike.t += t), this.strike.t >= Mm && ((this.strike.t = 0), this.strike.charges++)),
        this.rainCd > 0 && (this.rainCd = Math.max(0, this.rainCd - t)),
        this.tiaStep(t),
        this.faTick(),
        /* Chương 2: hạm đội chỉ còn đủ bom cho một lần rải thảm mỗi màn */
        this.carpet.charges < 1 &&
          !camp2On(this) &&
          ((this.carpet.t += t),
          this.carpet.t >= 180 && ((this.carpet.t = 0), (this.carpet.charges = 1))),
        this.stepFields(),
        this.time - this.preyAt > 9 &&
          ((this.preyAt = this.time), this.mons.length ? this.pickPrey() : (this.prey = null)),
        this.stepBases(t),
        this.stepStored(t),
        this.stepPods(t),
        this.mhash.build(this.mons),
        /* người trong lô cốt không đứng trên mặt đất: không bị chen, không bị trúng đòn */
        this.dhash.build(this.lcN ? this.defs.filter((e) => !e.lc) : this.defs),
        (this.sightT -= t),
        this.sightT <= 0 && ((this.sightT = 0.25), this.stepSight()),
        this.stepAcid(t),
        this.weather.step(t),
        this.stepTech(t),
        this.stepWorks(t),
        this.stepTg(t),
        this.lcTick(t),
        this.doorTick(t),
        this.tyStep(t),
        this.stepZones(t),
        this.stepSites(t),
        this.stepLegionWorld(t),
        wx(this, t),
        this.stepDefs(t),
        ((TG_ON = this.tgN), this.stepMons(t), (this.atkFrom = null), (TG_ON = 0)),
        this.stepShells(t),
        this.separate(),
        this.cull(),
        this.camp ? this.campTick(t) : this.mnOn && this.mnSupply(t),
        this.huntStep(t));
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
        let a = this.spawnAt(e.type, n.x - (this.data.tt ? 0 : 12), n.z, e.tb);
        this.spawnMon(e.type, a[0], a[1], e.tb, this.diff * (e.hp || 1));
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
        ((this.dmgKind = n.kind === "acid" ? "acid" : "heat"), (this.hzd = 1));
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
        for (let i of this.tg) tgD(i, n.x, n.z) < n.r && this.hurt(i, (n.dps + i.max * n.pct) * e);
        for (let i of this.bases)
          At(i.x - n.x, i.z - n.z) - kn * 0.5 < n.r &&
            this.hitBase(i, (n.dps + i.max * n.pct * 0.2) * e);
      }
      ((this.dmgKind = ""), (this.hzd = 0));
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
      /* máy bay cũng ở trạng thái "move" nhưng không có chỗ đứng dưới đất */
      if (i.state !== "move" || !i.slot || At(i.x - t, i.z - e) > n + 120) continue;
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
    /* Chương 2: quái đã quen với hồ axit, lội qua không mất máu */
    let quen = camp2On(this);
    for (let n of this.mons)
      n.alt > 1 ||
        n.under ||
        Nt[n.type].static ||
        ((n.code = e.codeAt(n.x, n.z)),
        n.code === re.ACID && !quen && !(this.data.tt && TT_QUEN.has(n.type)) && this.damage(n, n.max * Ix * t, { pct: t }));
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
          n.chaseT <= 0 && ((n.chaseT = 2.5), (n.chase = e.flow(n.x, n.z, { maxDist: 130, extra: this.tgExtra(null) }))))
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
            /* Siêu Căn Cứ đi thì mọi thợ mỏ đều được đón theo, dù đang ở mỏ xa */
            ((this.sup && i.type === "tho_mo") || (e(i.x, i.z, i.r) && (i.state !== "move" || !i.slot || e(i.slot[0], i.slot[1], 40))))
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
    let k = 0;
    for (let { u: e, dx: n, dz: i } of t.cargo || []) {
      /* thợ bước ra từ cổng căn cứ như đầu trận */
      if (this.sup && e.type === "tho_mo") {
        this.mnDrop(e, "home");
        this.defs.push(e);
        this.baseOut(e, t, k++);
        continue;
      }
      let r = this.map.nearestOk(t.x + n, t.z + i, e.cls, 40) ||
        this.map.nearestOk(t.x, t.z, e.cls, 60) || this.map.nearestOk(t.x, t.z, 0, 160) || [t.x, t.z];
      ((e.x = e.lx = r[0]),
        (e.z = e.lz = r[1]),
        (e.state = "idle"),
        (e.post = [r[0], r[1]]),
        (e.field = e.slot = e.target = null),
        (e.stuck = 0),
        (e.rally = void 0),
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
        if (((e.done = !0), this.podHit(e), e.carry || e.us)) this.arrive(e);
        else if (e.kind === "unit") {
          this.khLand(e);
        } else e.kind === "build" && this.raise(e.type, e.x, e.z, e.pl);
    this.pods = this.pods.filter((e) => e.t < e.dur + khDung(e) + 1);
  }
  podHit(t) {
    let e = kiP(t);
    for (let n of this.mons) {
      if (n.final || Nt[n.type].boss || Nt[n.type].titan) continue;
      let i = At(n.x - t.x, n.z - t.z) - n.r * 0.6;
      i < e.blast && this.damage(n, e.dmg * (i < e.blast * 0.55 ? 1 : 0.55) * (t.first && t.source === "steelRain" ? CMD_RAIN.impactMultiplier : 1));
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
      this.dmgKind = "acid";
      let o = [1, 0.75, 0.6][this.adapt("E02")];
      ((this.bossHit = !!t.boss),
        this.dhash.each(e, n, i + 8, (a) => {
          !ee[a.type].aircraft &&
            At(a.x - e, a.z - n) - a.r * 0.6 < i &&
            (this.hurt(a, t.dmg * o * this.areaK(a)),
            /* ăn mòn của Phun Axit: trúng lại chỉ làm mới, không chồng lớp */
            t.dot && (a.faDot = { d: t.dot.d, n: t.dot.n, iv: t.dot.iv, nx: this.time + t.dot.iv }));
        }));
      for (let a of this.works) At(a.x - e, a.z - n) - a.r * 0.6 < i && this.hurt(a, t.dmg);
      this.tg.length && this.tgBlast(e, n, i, t.dmg);
      for (let a of this.bases) At(a.x - e, a.z - n) < kn + i * 0.5 && this.hitBase(a, t.dmg * 0.5);
      this.bossHit = !1;
      this.dmgKind = "";
    } else {
      this.mhash.each(e, n, i + 10, (a) => {
        if (
          t.layer === "air"
            ? !(a.alt > 5)
            : (a.alt > 5 && r !== "strike" && r !== "mini") || (r === "strike" && a.final)
        )
          return;
        let c = At(a.x - e, a.z - n) - a.r * 0.6;
        c < i &&
          (this.damage(
            a,
            t.dmg * (c < i * 0.55 ? 1 : 0.55) * (t.vsBig && Nt[a.type].big ? t.vsBig : 1) * (r === "strike" && a.den && camp2On(this) ? CAMP2_BOMB_DEN : 1),
            t.src
              ? { src: t.src, ammo: t.ammo, direct: t.kind === "tank" || t.kind === "plasma", bx: e, bz: n }
              : { bx: e, bz: n }
          ),
          t.ammo === "chay" && (a.burnT = mm),
          /* Pháo Binh ghìm chân bầy: quái còn sống trong vùng nổ chậm lại một lúc (V54) */
          t.ghim && a.hp > 0 && this.ttSlow(null, a, gtLon(a) ? t.ghim.to : t.ghim.nho, t.ghim.t));
      });
      let o = t.bomb
        ? 0
        : r === "arty" || r === "strike"
          ? i * (t.src && t.src.type === "sieu_phao" ? 0.36 : t.ghim ? 0.59 : 0.72)
          : r === "rocket"
            ? i * 0.7
            : r === "tank"
              ? 3.4
              : 0;
      (o && (!t.tt || this.rnd() < 0.25) && (this.crush(e, n, o), this.terrain.crater(e, n, o)),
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
      lite: t.tt ? 1 : 0,
    });
  }
  hitBase(t, e) {
    if (e !== e) return badHit("căn cứ");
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
        (l *= this.aiZone(c.x, c.z, n)),
        l > o && ((o = l), (r = c)));
    }
    return r;
  }
  stepBoard(t, e, n) {
    let i = this.stored.find((c) => c.us && c.us.includes(t));
    if (!i) {
      t.state = "idle";
      return;
    }
    /* mỗi người một chỗ trong khoang */
    let k = i.us.length > 1 ? i.us.indexOf(t) : -1,
      g = k < 0 ? 0 : khRing(i.us.length, t.r) * Rs,
      r = i.x + Math.sin((k / i.us.length) * us + 0.6) * g - t.x,
      o = i.z + Math.cos((k / i.us.length) * us + 0.6) * g - t.z,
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
  countUnit(t) {
    return (
      this.everyUnit().filter((u) => u.type === t && u.hp > 0).length +
      this.pods.reduce((n, p) => n + (!p.done && p.kind === "unit" && !p.us ? khOf(p, t) : 0), 0)
    );
  }

  stepDefs(t) {
    let e = this.map;
    for (let n of this.defs) {
      this.atk = n;
      let i = ee[n.type];
      if (i.aircraft) {
        this.acStep(n, i, t);
        continue;
      }
      n.rad && (n.hp -= n.max * kx * t);
      let r = px(this, n, t);
      if (
        (n.ghost > 0 && (n.ghost -= t),
        n.squeeze > 0 && (n.squeeze -= t),
        n.cd > 0 &&
          (n.cd -=
            (t * (n.coK > 1 ? n.coK : 1) * (n.atkT > 0 ? 0.5 : 1) * this.weather.rofK(n)) /
            (n.type === "phao_thu" && this.tech.phao_thu ? 0.85 : 1) /
            (this.cmd ? cmdOf(this, n.type).cycle : 1)),
        n.cd2 > 0 && (n.cd2 -= t),
        n.fire > 0 && (n.fire -= t),
        n.hit > 0 && (n.hit -= t),
        n.walking > 0 && (n.walking -= t),
        n.spray > 0 && (n.spray -= t),
        n.state === "board")
      ) {
        this.stepBoard(n, i, t);
        continue;
      }
      if (r) continue;
      /* đang từ trong nhà bước ra (units/door.js) */
      if (n.exit) {
        n.exit.kh ? this.khStep(n, i, t) : this.doorStep(n, i, t);
        continue;
      }
      let o =
        n.mute > 0 /* lệnh Ngừng bắn (command/orders.js) */ ||
        (n.disarm > 0 && !Ko(n)) ||
        n.jamT > 0 ||
        this.weather.jammed(n) ||
        this.weather.heat(n, n.cd > 0, t);
      if (n.lc) {
        this.lcUnit(n, i, t, o);
        continue;
      }
      if (n.type === "cong_thanh" && this.stepSiege(n, i, t, o)) continue;
      if (n.type === "praetor" && this.stepPraetor(n, i, t, o)) continue;
      if (n.type === "inferno" && this.stepInferno(n, i, t, o)) continue;
      if (n.type === "atlas" && this.stepAtlas(n, i, t, o)) continue;
      if (n.type === "titan" && this.stepTitan(n, i, t, o)) continue;
      if (n.type === "titan36" && this.stepTitan36(n, i, t, o)) continue;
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
        if (n.rtB && !dm && !n.atO) {
          /* đi theo đội hình: lệch dần về chỗ của mình (command/orders.js, rtsCruise) */
          let bx = h[0] + n.rtB[0],
            bz = h[1] + n.rtB[1],
            bl = At(bx, bz);
          bl > 0.3 && (h = [bx / bl, bz / bl]);
        }
        /* hướng muốn đi, trước khi né vật cản (skirt dùng) */
        n.hx = h[0];
        n.hz = h[1];
        let spd =
          i.speed *
          this.mul(n.type, "spd") *
          e.slow(n.x, n.z) *
          (n.march ? Kw : 1) *
          (n.slowT > 0 ? n.slowK : 1) *
          (n.anchorT > 0 ? 0.5 : 1) *
          (n.pr && n.pr.fT > 0 ? PRK.F.slow : 1) *
          (n.team ? this.smPace(n) : 1) *
          (n.spdK ?? 1) *
          (n.rtK ?? 1) *
          this.weather.speedK(n) *
          this.mudK(n);
        if (
          (this.moveSmart(n, h, n.tt ? this.ttDrive(n, h, spd, l, t) : Math.min(l, spd * t)),
          /* Titan T-35 tự lái thân và tự ngắm (units/titan-gait.js, titan-sim.js) */
          n.tt ||
            ((n.yaw = Zn(n.yaw, Math.atan2(h[0], h[1]), t * (n.r > 5 ? 3.5 : 9))),
            (i.halt || !(n.target?.hp > 0)) && (n.aim = Zn(n.aim, n.yaw, t * 3))),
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
    /* quái sát người: đòn giáp lá cà (units/giao-tranh-sim.js) */
    if (this.gtDanh(t, n)) return;
    if (e.kind === "heal") return this.stepHeal(t, e, n, i);
    let r = this.map;
    if (((t.think -= n), t.think <= 0)) {
      t.think = 0.2;
      let a = this.rangeOf(t) + t.r,
        c =
          e.kind === "gun" || e.kind === "flame"
            ? { x: t.x, z: t.z, y: this.eyeY(t.type, t.x, t.z) }
            : null;
      ((t.target = this.aiPick(t, e, a, c)),
        t.foc && (t.target = this.denFocus(t, a, c, t.target)),
        (t.chase = null),
        !t.target &&
          (e.kind === "melee" || e.kind === "flame") &&
          !i &&
          !t.still &&
          (t.chase = this.nearestMon(t.post[0], t.post[1], e.kind === "flame" ? a + AI_CFG.dash : 20)));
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
        let w = this.aiCrowd(t, this.rangeOf(t), o);
        for (let l = 0; l < 4; l++) {
          let u = w.x + (this.rnd() - 0.5) * 9,
            h = w.z + (this.rnd() - 0.5) * 9,
            p = 0.55 + l * 0.12;
          this.shells.push(mkShell({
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
          }));
        }
        this.events.push({ k: "volley", x: t.x, z: t.z });
      }
      t.cd <= 0 &&
        c &&
        (e.turret ? Math.abs(uc(a - t.aim)) < 0.15 : !i || Math.abs(uc(a - t.aim)) < 0.5) &&
        this.attack(t, e, o);
    } else if ((e.kind === "melee" || (e.kind === "flame" && !t.still)) && !i) {
      let a = t.chase && t.chase.hp > 0 ? [t.chase.x, t.chase.z] : t.post,
        c = a[0] - t.x,
        l = a[1] - t.z,
        u = At(c, l);
      /* Xe Phun Lửa chỉ lao ra một quãng ngắn quanh chỗ được giao */
      e.kind === "flame" && t.chase && At(t.x - t.post[0], t.z - t.post[1]) > AI_CFG.dash && (u = 0);
      u > (e.kind === "flame" ? 2 : 0.8) &&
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
    else if (t.type === "chinh_uy" || t.type === "si_quan")
      (this.damage(n, e.dmg * r * i, { src: t, direct: !0 }),
        (t.fire = 0.5),
        this.events.push({ k: "sungluc", x: t.x, z: t.z, aim: t.aim, tx: n.x, tz: n.z, ty: n.alt, sm: t.type === "si_quan" ? 1 : 0 }));
    else if (t.type === "xa_thu") {
      let o = 0;
      (this.dhash.each(t.x, t.z, 12, (a) => {
        a.type === "xa_thu" && At(a.x - t.x, a.z - t.z) < 12 && o++;
      }),
        t.lc && (o = this.lcMates(t)),
        o >= 4 && (t.cd *= 0.8),
        this.damage(n, e.dmg * r * i, { src: t, direct: !0 }),
        (t.fire = 0.12),
        (t.xrTime = this.time),
        this.events.push({ k: "shot", x: t.x, z: t.z, tx: n.x, tz: n.z, ty: n.alt }));
    } else if (t.type === "ban_tia")
      (this.damage(n, e.dmg * r * i, { src: t, direct: !0 }),
        (t.fire = 0.5),
        this.events.push({ k: "snipe", x: t.x, z: t.z, tx: n.x, tz: n.z, ty: n.alt }));
    else if (t.type === "phao_thu")
      (this.damage(n, e.dmg * i * r, { src: t, direct: !0 }),
        (t.fire = 0.2),
        this.events.push({ k: "gat", x: t.x, z: t.z, tx: n.x, tz: n.z, ty: n.alt, aim: t.aim }));
    else if (t.type === "ong_phong") {
      let o = At(n.x - t.x, n.z - t.z),
        a = o / 70 + 0.12;
      (this.shells.push(mkShell({
        kind: "plasma",
        sx: t.x + Math.sin(t.aim) * 5 + Math.cos(t.aim) * 1.9,
        sz: t.z + Math.cos(t.aim) * 5 - Math.sin(t.aim) * 1.9,
        sy: 9,
        tx: n.x + (n.vx || 0) * a,
        tz: n.z + (n.vz || 0) * a,
        ty: n.alt,
        t: 0,
        T: a,
        dmg: e.dmg * i,
        splash: e.splash,
        vsBig: this.tech.ong_phong ? 3.6 : e.vsBig,
        arc: 0,
        src: t,
      })),
        (n.aiD = (n.aiU > this.time ? n.aiD : 0) + e.dmg * i * lvK(t.lv) * (Nt[n.type].big ? e.vsBig : 1)),
        (n.aiU = this.time + a + 0.1),
        n.alt > 5 && this.damage(n, e.dmg * i, { src: t, direct: !0 }),
        (t.fire = 0.5),
        this.events.push({ k: "plasma", x: t.x, z: t.z, aim: t.aim }));
    } else if (t.type === "xe_tang") {
      let o = At(n.x - t.x, n.z - t.z),
        a = o / 110 + 0.06;
      for (let c of [-1.4, 1.4])
        this.shells.push(mkShell({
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
        }));
      ((t.fire = 0.5), this.events.push({ k: "tankfire", x: t.x, z: t.z, aim: t.aim }));
    } else {
      t.fire = 0.45;
      let o = e.dmg * i;
      (n.alt <= 5 && this.damage(n, o),
        this.mhash.each(n.x, n.z, e.splash + 6, (a) => {
          a !== n &&
            a.alt <= 5 &&
            At(a.x - n.x, a.z - n.z) - a.r < e.splash &&
            this.damage(a, o * 0.6);
        }),
        this.events.push({
          k: "slash",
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
        (t.target =
          (t.foc && this.denFocus(t, this.rangeOf(t), null, null)) ||
          this.clusterTarget(t, { range: this.rangeOf(t), minRange: e.minRange }, e.splash))));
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
    (this.shells.push(mkShell({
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
      ghim: e.ghim,
      arc: 4 + o * 0.17,
      src: t,
    })),
      (t.cd =
        e.rof *
        (h ? 2 : 1) *
        (this.tech.phao && !h ? 0.85 : 1) *
        (this.tech.N06 && i.type === "wall" ? 1.2 : 1)),
      (t.fire = 0.9),
      (t.target = null),
      this.aiShoot(c, l, a),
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
        (this.shells.push(mkShell({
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
        })),
          this.events.push({ k: "rocket", x: t.x, z: t.z, aim: t.aim }));
      }
      return;
    }
    ((t.think -= n),
      t.think <= 0 &&
        ((t.think = 0.45),
        (t.target =
          (t.foc && this.denFocus(t, this.rangeOf(t), null, null)) ||
          this.clusterTarget(t, { range: this.rangeOf(t), minRange: e.minRange }, e.spread))));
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
      (t.cd = e.rof * (t.salvoAmmo === "hat_nhan" ? 2 : 1)),
      this.aiShoot(t.tx, t.tz, o + 1.8));
  }
  /* Thợ Sửa vừa vá vừa bắn: đèn cắt plasma chĩa vào con gần nhất trong tầm ngắn, không ảnh hưởng nhịp vá (V54) */
  healGun(t, G, n, i) {
    let R = (t.lc ? G.range * ctLc(this) : G.range) + t.r;
    if (((t.gunT = (t.gunT || 0) - n), t.gunT <= 0)) {
      t.gunT = 0.25;
      t.target = this.nearestMon(t.x, t.z, R, !0, 0, { x: t.x, z: t.z, y: this.eyeY(t.type, t.x, t.z) });
    }
    let o = t.target;
    if (!o || !(o.hp > 0) || At(o.x - t.x, o.z - t.z) - o.r > R + 0.4) return;
    let a = Math.atan2(o.x - t.x, o.z - t.z);
    t.aim = Zn(t.aim, a, n * 12);
    i || (t.yaw = t.aim);
    if (t.cd > 0 || Math.abs(uc(a - t.aim)) > 0.5) return;
    t.cd = G.rof;
    this.damage(o, G.dmg * wf.dmg[this.up.dmg] * (Nt[o.type].plate || 1), { src: t, direct: !0 });
    t.fire > 0 || (t.fire = 0.5);
    this.events.push({ k: "cat", x: t.x, z: t.z, tx: o.x, tz: o.z, ty: o.alt });
  }
  stepHeal(t, e, n, i = !1) {
    e.gun && this.healGun(t, e.gun, n, i);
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
        if (u === t || (u.hp >= u.max && !(u.t6 && u.t6.legs.some((L) => L.hp < L.max))) || u.rad) return;
        let h = At(u.x - t.x, u.z - t.z) - u.r,
          p = u.hp / u.max;
        if (h <= e.range) {
          let q = u === t.rep ? p - 0.5 : p;
          u.fall && (q -= 0.3);
          q < hq && ((hq = q), (H = u), (hb = !1));
        } else h < e.range + 30 && p < a && ((a = p), (o = u));
      });
      for (let u of this.bases)
        if (u.hp < u.max && At(u.x - t.x, u.z - t.z) - kn <= e.range) {
          let p = u.hp / u.max,
            q = u === t.rep ? p - 0.5 : p;
          q < hq && ((hq = q), (H = u), (hb = !0));
        }
      /* tường và lô cốt: cùng một thước đo, chỗ nào hư nặng hơn thì sửa trước (units/bunker.js) */
      let fo = this.fortFix(t, e.range);
      fo && fo[1] < hq ? ((H = fo[0]), (hb = !1)) : (fo = null);
      if (H) {
        t.rep = H;
        c = 1;
        let amt = hb ? 90 * e.rof * l : e.dmg * e.rof * (H.r > 2 ? 2 : 1) * l * lvK(t.lv) * this.weather.healK(H);
        t.fgT = this.time;
        H.t6 && (amt = t6Repair(this, H, amt));
        fo && (amt *= TG.mend);
        H.hp = Math.min(H.max, H.hp + amt);
        this.events.push({ k: "heal", unit: 1, x: t.x, z: t.z, tx: fo ? fo[2] : H.x, tz: fo ? fo[3] : H.z });
      } else t.rep = null;
      /* không lao tới người bị thương đang đứng giữa bầy */
      o && !c && this.rtsNearFoe(o.x, o.z, 20) && (o = null);
      o || c || i || t.still || (o = this.fortGo(t, e.range));
      ((t.chase = c || i || t.still ? null : o), c && (t.fire = 0.5));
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
    t.rainSpdU > this.time && (i *= CMD_RAIN.moveMultiplier);
    /* tường phòng thủ: chỉ chặn quái đi bộ */
    if (this.tgN && t instanceof MonU && !(t.alt > 1) && !t.under && tgStep(this, t, e, n, i)) (e = tgX), (n = tgZ), (i = 1);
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
      let a = !n.build && ee[n.type].inf && (this.map.covered(t.x, t.z, n.x, n.z) || this.tgCover(t.x, t.z, n.x, n.z));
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
      this.atkFrom = r;
      let o = Nt[r.type],
        a = r.cg ? this.baseOf(r.cg) : this.bases[r.tb];
      if (o.den) {
        if (
          ((r.burnT = 0),
          (r.rad = !1),
          (r.vx = r.vz = 0),
          (r.anim += t * 0.25),
          (r.guardT -= t),
          r.guardT <= 0)
        ) {
          if (((r.guardT = 6), r.hp < r.last - 1 && this.mons.length + i.length < xm && this.denGuard(r))) {
            for (let _ = 0; _ < (this.camp ? 4 : 7); _++)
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
      /* chốt an toàn: quái ở dưới đất quá 30 giây (vì bất kỳ lý do gì) thì buộc trồi lên ở chỗ đi được gần nhất,
         để trận không bị treo vì một con quái không thể bị đánh trúng */
      if (r.under) {
        r.underT = (r.underT || 0) + t;
        if (r.underT > 30) {
          let q = e.nearestOk(r.x, r.z, r.cls || 0, 40) || e.nearestOk(r.x, r.z, 0, 60);
          q && ((r.x = q[0]), (r.z = q[1]));
          r.under = !1;
          r.cast = null;
          r.underT = r.digT = r.digS = 0;
          r.digL = void 0;
          this.events.push({ k: "bigslam", x: r.x, z: r.z, r: 8 });
        }
      } else r.underT = 0;
      if (
        (r.squeeze > 0 && (r.squeeze -= t),
        r.dmg0 !== void 0 && !(r.auraEnd > this.time) && ((r.dmg = r.dmg0), (r.dmg0 = void 0)),
        o.legion)
      ) {
        yx(this, r, o, t, a);
        continue;
      }
      if (r.stunU > this.time) {
        ((r.vx = r.vz = 0), (r.attacking = !1), (r.fz = null));
        continue;
      }
      /* đang nằm phục (swarm/arena-waves.js): đứng im cho tới khi cả nhóm xông ra */
      if (r.nap > 0) {
        ((r.vx = r.vz = 0), (r.attacking = !1), (r.anim += t * 0.12));
        continue;
      }
      if (o.fa) {
        this.faStep(r, o, t, a);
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
            !(v.ttNoHealU > this.time) &&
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
          /* máy bay: chỉ quái bay hoặc quái bắn xa với tới */
          if (ee[V.type].aircraft && !(o.fly || o.shoot || o.spit || o.bomber)) return;
          if (V.untarget) return;
          let M = At(V.x - r.x, V.z - r.z) - V.r - r.r;
          ((M -= V.brace && V.state !== "move" ? AI_CFG.taunt : 0), M < R && M < v && S(V, M) && ((v = M), (_ = V)));
        });
        for (let V of this.works) {
          let M = At(V.x - r.x, V.z - r.z) - V.r - r.r;
          M < R && M < v && V.hp > 0 && S(V, M) && ((v = M), (_ = V));
        }
        /* thợ mỏ được ưu tiên hơn lính (swarm/hunt.js) */
        _ = this.huntPick(r, o, _, v);
        /* chiến dịch: quái dưới quyền chỉ huy bầy đàn đánh mục tiêu chỉ huy chọn */
        r.campLead && r.campLead.hp > 0 && r.campLead.forceT && r.campLead.forceT.hp > 0 && (_ = r.campLead.forceT);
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
          (r.ttSlowU > this.time ? r.ttSlowK : 1) *
          (r.auraEnd > this.time ? 1.2 : 1) *
          (o.fly ? 1 : e.slow(r.x, r.z) * this.weather.monSpeedK) *
          t,
        f = c ? c.x : a.x,
        x = c ? c.z : a.z,
        g = c ? c.r : kn,
        m = f - r.x,
        y = x - r.z,
        b = At(m, y) || 1,
        w = !c && a.goal && !(a.w && a.w.hp > 0) ? 1e6 : b - g - r.r,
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
        !(r.wb && w > k && this.tgSeen(r) && (this.tgBite(r, o, r.wb, t), !0)) && !(h && this.march(r, o, h, d, t)))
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
                this.shells.push(mkShell({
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
                })),
                this.events.push({ k: "bomb", x: r.x, z: r.z })));
          else if (o.spit) {
            if (((r.attacking = !0), r.cd <= 0)) {
              ((r.cd = o.rof), (r.atk = 0));
              let _ = b / 40 + 0.35;
              (this.shells.push(mkShell({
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
              })),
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
          e.line(r.x, r.z, c.x, c.z) &&
          !this.tgCross(r.x, r.z, c.x, c.z)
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
      let u = this.spawnMon("bo", r, o, a, this.camp ? CAMP_HP_K[this.camp.mi] : 1.5, this.camp ? c * CAMP_DMG_K[this.camp.mi] : c);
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
          (t.wpOk = this.map.line(t.x, t.z, o, a, this.map.ok(t.x, t.z, t.cls) ? t.cls : 0) && !this.tgCross(t.x, t.z, o, a))),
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
      /* đường thẳng tới mục tiêu có thông không: kiểm tra lại mỗi 0,13–0,21 giây (đi chưa tới một ô), không phải mỗi bước */
      if (!(t.lnT > this.time) || t.lnU !== n) {
        t.lnT = this.time + 0.13 + (t.id % 5) * 0.02;
        t.lnU = n;
        t.lnV = !!((n && a.line(t.x, t.z, n.x, n.z, x) && !this.tgCross(t.x, t.z, n.x, n.z)) || (p < 30 && a.line(t.x, t.z, i.x, i.z, x) && !this.tgCross(t.x, t.z, i.x, i.z)));
      }
      if (t.lnV) d = [u / p, h / p];
      else if (!f && i.chase && a.has(i.chase, t.x, t.z)) d = a.steerKeep(i.chase, t, this.time);
      else if (
        !f &&
        t.v === 2 &&
        x <= 1 &&
        g &&
        At(g.x - t.x, g.z - t.z) > 8 &&
        a.has(g.field, t.x, t.z)
      )
        d = a.steerKeep(g.field, t, this.time);
      else {
        let v = this.field(i.i, f ? 0 : t.cls, t.v, t.x);
        v && (d = a.steerKeep(v, t, this.time));
      }
      d || (d = [u / p, h / p]);
      let m = t.sway;
      t.jit > 0 && ((t.jit -= o), (m += t.ja));
      let y = Math.cos(m),
        b = Math.sin(m),
        w = d[0] * y - d[1] * b,
        k = d[0] * b + d[1] * y,
        _ = (e.pr || t.r) + 3;
      /* độ lắc hướng riêng của mỗi con chỉ dùng khi bước kế tiếp còn trống: sát mũi đá, lắc một chút là hướng men qua thành hướng đâm vào */
      (a.ok(t.x + w * _, t.z + k * _, x) && a.ok(t.x + w * r, t.z + k * r, x) && (d = [w, k]),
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
            /* đứng mãi trước tường mà không tìm ra lối: phá luôn */
            this.tgN && t.wh && t.wh.hp > 0 && t.whU > this.time - 1 && ((t.wb = t.wh), (t.wbU = this.time + 4)),
            /* kẹt giữa đường, xa căn cứ, không có ai để đánh: hai con chèn nhau trong khe thì không con nào lùi. Cho lách qua đồng loại 3 giây */
            !n && p > kn + 45 && (t.jamU = this.time + 3),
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
        this.hurt(r, e.smash * t.dmg);
    });
    for (let r of this.works)
      At(r.x - n, r.z - i) - r.r < e.splash && this.hurt(r, e.smash * t.dmg);
    this.tg.length && this.tgBlast(n, i, e.splash, e.smash * t.dmg);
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
      /* bản đồ Thử thách ngắn hơn quãng bay: quả rơi ngoài bản đồ thì thôi, mật độ bom trong bản đồ giữ như trước */
      if (x >= this.map.W) continue;
      this.shells.push(mkShell({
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
      }));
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
        (this.shells.push(mkShell({
          kind: "strike",
          sx: r - 14,
          sz: o,
          sy: 80,
          tx: r,
          tz: o,
          t: 0,
          T: 0.55,
          dmg: CMD_CFG.artillery.active[this.camp ? "campDamage" : "damage"],
          splash: 18,
          arc: 0,
        })),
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
    let t = this.map,
      bigs = null;
    hiveDisperse(this);
    for (let m of this.mons) m.r > 8 && (bigs ||= []).push(m);
    for (let e of this.defs) {
      /* máy bay ở trên cao: không chen chỗ với quân mặt đất (giãn cách giữa các máy bay do acStep lo) */
      if (ee[e.type].aircraft || e.lc) continue;
      this.dhash.each(e.x, e.z, e.r + (e.type === "titan" ? 20 : 8), (n) => {
        if (n.type === "titan" || ee[n.type].aircraft) return;
        if (e.type === "titan") {
          if (n === e || n.state === "board") return;
        } else if (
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
        if (e.type === "titan") return void this.move(n, -c, -l, u * 2);
        if (n.type === "titan") return void this.move(e, c, l, u * 2);
        /* xe đang đi gặp lính đứng yên: lính dạt sang nhường đường, xe không bị đám lính chặn lại */
        if (e.state === "move" && n.state !== "move" && e.r > n.r * 1.8) return void this.move(n, -c, -l, u * 2.4);
        if (n.state === "move" && e.state !== "move" && n.r > e.r * 1.8) return void this.move(e, c, l, u * 2.4);
        (this.move(e, c, l, u), this.move(n, -c, -l, u));
      });
      let hit = (n) => {
          if (n.leap || n.alt > 1 || n.under) return;
          let i = n.x - e.x,
            r = n.z - e.z,
            o = e.r + (n.r > 8 ? n.r * 0.7 : n.r),
            a = At(i, r);
          if (a >= o || a === 0) return;
          let c = o - a,
            l = e.state === "move";
          if (e.type === "titan" || (e.type === "titan36" && e.t6 && e.t6.act && (e.t6.act.k === "W" || e.t6.act.k === "R"))) {
            this.move(n, i / a, r / a, c * (Nt[n.type].boss ? 0.5 : 0.9));
            return;
          }
          if (Nt[n.type].big) {
            this.move(e, -i / a, -r / a, c * 0.9);
            return;
          }
          (this.move(n, i / a, r / a, c * (l ? 0.8 : 0.9)),
            l && this.move(e, -i / a, -r / a, c * 0.12));
        };
      this.mhash.each(e.x, e.z, e.r + 8.5, (n) => n.r > 8 || hit(n));
      if (bigs) for (let n of bigs) Math.abs(n.x - e.x) < e.r + n.r && Math.abs(n.z - e.z) < e.r + n.r && hit(n);
    }
    for (let e of this.works)
      for (let n of [this.mons, this.defs])
        (n === this.mons ? this.mhash : this.dhash).each(e.x, e.z, e.r + 11, (r) => {
          if (r.alt > 1 || r.under || r.thru > this.time) return;
          let o = r.x - e.x,
            a = r.z - e.z,
            c = e.r * 0.85 + r.r * 0.8,
            l = At(o, a);
          l < c && l > 0 && (this.move(r, o / l, a / l, c - l), r.state === "move" && this.skirt(r, e, c));
        });
    for (let e of this.bases)
      if (e.state !== "flying")
        for (let n of [this.mons, this.defs])
          (n === this.mons ? this.mhash : this.dhash).each(e.x, e.z, kn + 11, (r) => {
            if (r.alt > 1 || r.under || r.thru > this.time) return;
            let o = r.x - e.x,
              a = r.z - e.z,
              c = kn + r.r * 0.7,
              l = At(o, a);
            l < c && l > 0 && (this.move(r, o / l, a / l, c - l), r.state === "move" && this.skirt(r, e, c));
          });
    /* xe nặng đang đứng yên mà bị chen lên hòn đá nhỏ: nghiền luôn hòn đá, như khi tự chạy qua, không nằm lồng trong đá */
    for (let e of this.defs) {
      let c = ee[e.type].crush;
      c && e.hp > 0 && !(e.alt > 2) && !this.map.ok(e.x, e.z, 0) && this.crush(e.x, e.z, c);
    }
  }
  /* quân đang đi mà đụng công trình hoặc căn cứ của ta: bảng đường không tính công trình, nên phải tự men theo mép.
     Chọn phía có đường tới đích ngắn hơn và giữ phía đó cho tới khi ra khỏi; chạm sang nhà kế bên thì đi tiếp cùng chiều, như men theo
     một bức tường liền. Hai giây rưỡi không nhích được thì đổi chiều một lần, quá 5 giây thì lách qua. Cụm nhà lõm vào có thể làm quân đi
     vòng mãi: 7 giây mà không tới gần đích hơn chút nào thì cũng lách qua */
  skirt(n, e, R) {
    if (!n.slot || n.type === "titan" || At(n.slot[0] - e.x, n.slot[1] - e.z) < R) return;
    let l = At(n.x - e.x, n.z - e.z) || 1,
      ux = (n.x - e.x) / l,
      uz = (n.z - e.z) / l,
      hx = n.hx ?? Math.sin(n.yaw),
      hz = n.hz ?? Math.cos(n.yaw),
      T = this.time,
      /* đủ thời gian đi hết bề ngang nhà theo tốc độ đang đi, không thì hết giờ giữa nhà lại bị đẩy về chỗ cũ */
      qua = Math.min(10, Math.max(2.5, (R * 1.9) / (ee[n.type].speed * (n.march ? Kw : 1))));
    if (hx * ux + hz * uz > -0.3) return;
    let k = n.sk0;
    (!k || T - k.t > 1.2) && (k = n.sk0 = { t: T, t0: T, x: n.x, z: n.z, e: null, s: 0, f: 0 });
    k.t = T;
    if (At(n.x - k.x, n.z - k.z) > 5) ((k.x = n.x), (k.z = n.z), (k.t0 = T), (k.f = 0));
    else if (T - k.t0 > 5) return void ((n.thru = T + qua), (n.sk0 = null), (n.adD = 0));
    else if (T - k.t0 > 2.5 && !k.f) ((k.f = 1), (k.s = -k.s));
    /* quãng đường còn lại, nhớ mức gần nhất từ lúc nhận lệnh này */
    let con = n.field && !n.dm && !n.atO ? this.map.distAt(n.field, n.x, n.z) : 1e9;
    con < Zs || (con = At(n.slot[0] - n.x, n.slot[1] - n.z));
    if (n.skS !== n.slot || !(con >= n.skB - 2)) ((n.skS = n.slot), (n.skB = con), (n.skT = T));
    else if (T - n.skT > 7) return void ((n.skT = T), (n.thru = T + qua), (n.sk0 = null), (n.adD = 0));
    let ma = e.id ?? "b" + e.i;
    if (k.e !== ma || !k.s) {
      let at = (s) => {
        /* điểm trên mép, xoay 65 độ về mỗi phía */
        let c = Math.cos(1.13),
          q = Math.sin(1.13) * s,
          x = e.x + (ux * c - uz * q) * (R + 1.5),
          z = e.z + (uz * c + ux * q) * (R + 1.5);
        if (!this.map.ok(x, z, 0)) return 1e9;
        let d = n.field && !n.dm && !n.atO ? this.map.distAt(n.field, x, z) : At(n.slot[0] - x, n.slot[1] - z),
          /* phía đó vướng ngay một nhà khác thì kém hơn phía trống */
          v = 0;
        for (let w of this.works) if (w !== e && At(w.x - x, w.z - z) < w.r * 0.85 + n.r * 0.8) v = 60;
        for (let b of this.bases) if (b !== e && b.state !== "flying" && At(b.x - x, b.z - z) < kn + n.r * 0.7) v = 60;
        return (d < Zs ? d : At(n.slot[0] - x, n.slot[1] - z)) + v;
      };
      k.e = ma;
      (k.s && at(k.s) < 1e9) || (k.s = at(1) <= at(-1) ? 1 : -1);
    }
    let tx = -uz * k.s + ux * 0.22,
      tz = ux * k.s + uz * 0.22,
      q = At(tx, tz);
    n.ad = [tx / q, tz / q];
    n.adD = Math.max(3, n.r * 0.8);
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
    this.tg.length && this.tgBlast(t.x, t.z, n, i * t.dmg);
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
            (denPay(this).forEach((o, a) => (this.res[a] += o)),
            this.events.push({ k: "den", id: i.den, x: i.x, z: i.z, pay: denPay(this) })),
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
          for (let o = 0; o < (this.camp ? 4 : r.burst); o++)
            e.push([i.x + (this.rnd() - 0.5) * 12, i.z + (this.rnd() - 0.5) * 12, i.tb, i.dmg]);
        this.events.push({
          k: "die",
          type: i.type,
          x: i.x,
          z: i.z,
          yaw: i.yaw,
          alt: i.alt,
          r: i.r,
          kx: i.kx,
          kz: i.kz,
          kd: i.kd / i.max,
        });
      }
    t && (this.mons = this.mons.filter((i) => !i.gone));
    for (let [i, r, o, a] of e) this.camp ? this.spawnMon("bo", i, r, o, CAMP_HP_K[this.camp.mi], CAMP_DMG_K[this.camp.mi]) : this.spawnMon("bo", i, r, o, 1.3, a);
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
        this.events.push({ k: "down", id: i.id, type: i.type, x: i.x, z: i.z, yaw: i.yaw, r: i.r, alt: i.alt || 0 }));
    n && (this.defs = this.defs.filter((i) => i.hp > 0));
  }
};
