/**
 * Chỉ số quái, hiệu ứng trạng thái (choáng, chậm, rỉ sét...), chọn mục tiêu, sát thương, đạn, vùng nguy hiểm, hầm Địa Long.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Be = Math.hypot;
var lm = Math.PI * 2;
var cx = {
  b01: {
    name: "Kẻ Phá Thành",
    dk: 10,
    hp: 7e5,
    speed: 4.5,
    r: 28,
    h: 62,
    pr: 9,
    big: !0,
    crush: 8,
    legion: !0,
    boss: 1,
    dmg: 1200,
    range: 12,
    rof: 2.5,
  },
  b02: {
    name: "Ma Kính",
    dk: 10,
    hp: 14e5,
    speed: 5.5,
    r: 28,
    h: 88,
    pr: 8.5,
    big: !0,
    crush: 7.5,
    legion: !0,
    boss: 2,
    dmg: 2400,
    range: 60,
    rof: 3,
  },
  b03: {
    name: "Trọng Vực",
    dk: 10,
    hp: 28e5,
    speed: 3.8,
    r: 30,
    h: 98,
    pr: 10,
    big: !0,
    crush: 8.5,
    legion: !0,
    boss: 3,
    dmg: 4800,
    range: 85,
    rof: 4,
  },
  b04: {
    name: "Kiến Trúc Sư Địa Tầng",
    dk: 10,
    hp: 56e5,
    speed: 2.8,
    r: 32,
    h: 96,
    pr: 10.5,
    big: !0,
    crush: 9,
    legion: !0,
    boss: 4,
    dmg: 9600,
    range: 100,
    rof: 5,
  },
  s04: {
    name: "Vương Thạch",
    dk: 0.8,
    hp: 6e4,
    speed: 6,
    r: 9,
    h: 33,
    pr: 5.5,
    big: !0,
    crush: 4.5,
    legion: !0,
    special: !0,
    dmg: 650,
    range: 75,
    rof: 2.6,
    shield: 25e3,
    command: 65,
  },
  s05: {
    name: "Não Vực",
    dk: 2,
    hp: 45e3,
    speed: 5,
    r: 8,
    h: 34,
    pr: 4.5,
    big: !0,
    crush: 4,
    legion: !0,
    special: !0,
    dmg: 300,
    range: 80,
    rof: 2.5,
    command: 45,
  },
  s06: {
    name: "Liệp Giáp Thạch",
    dk: 1.8,
    hp: 16e4,
    speed: 5.5,
    r: 11,
    h: 28,
    pr: 6.2,
    big: !0,
    crush: 5.5,
    legion: !0,
    special: !0,
    dmg: 900,
    range: 9,
    rof: 2,
    command: 40,
  },
  s07: {
    name: "Địa Long",
    dk: 1.5,
    hp: 9e4,
    speed: 6,
    r: 11,
    h: 24,
    pr: 6,
    big: !0,
    crush: 5.5,
    legion: !0,
    special: !0,
    command: 45,
  },
  s08: {
    name: "Thiên Não Thạch",
    dk: 0.4,
    hp: 22e3,
    speed: 7,
    r: 12,
    h: 34,
    pr: 6,
    big: !0,
    fly: 16,
    legion: !0,
    special: !0,
    dmg: 1200,
    range: 100,
    rof: 5,
    command: 50,
  },
  s09: {
    name: "Bào Tử Pháo",
    dk: 1.4,
    hp: 6e4,
    speed: 3.5,
    r: 12,
    h: 30,
    pr: 6,
    big: !0,
    crush: 5,
    legion: !0,
    special: !0,
    range: 120,
    rof: 9,
    command: 50,
  },
  s10: {
    name: "Hỏa Độc Thạch",
    dk: 1,
    hp: 7e4,
    speed: 5,
    r: 9,
    h: 22,
    pr: 5.5,
    big: !0,
    crush: 4.5,
    legion: !0,
    special: !0,
    range: 30,
    command: 35,
  },
  s11: {
    name: "Sơn Hoàng Thạch",
    dk: 0.25,
    hp: 9e4,
    speed: 2.5,
    r: 16,
    h: 37,
    pr: 10.5,
    big: !0,
    crush: 9,
    legion: !0,
    special: !0,
    titan: !0,
    resist: 0.6,
    range: 150,
    command: 70,
  },
  b02c: {
    name: "Ảnh Phản Chiếu",
    hp: 1e4,
    speed: 5.5,
    r: 15,
    h: 56,
    pr: 6,
    big: !0,
    crush: 5,
    legion: !0,
    clone: !0,
    dmg: 600,
    range: 60,
    rof: 3,
  },
  spore: {
    name: "Mìn Bào Tử",
    hp: 350,
    speed: 8,
    r: 1.4,
    h: 4,
    fly: 7,
    legion: !0,
    spore: !0,
    boom: { r: 6, dmg: 850 },
  },
  tunnel: { name: "Cửa Hầm", hp: 4e3, speed: 0, r: 4.5, h: 4, big: !0, legion: !0, static: !0 },
  wall: { name: "Vách Tinh Thể", hp: 9e3, speed: 0, r: 2.6, h: 9, big: !0, legion: !0, static: !0 },
};
var Gh = ["b01", "b02", "b03", "b04"];
var hx = {
  b01: [900, 650, 450],
  b02: [1400, 1e3, 700],
  b03: [2100, 1500, 1e3],
  b04: [3e3, 2200, 1500],
};
var fm = ["s04", "s05", "s06", "s07", "s08", "s09", "s10"];
var dm = 24;
var bw = 5;
var pm = 14;
var lx = 0.01;
/* số quái đặc biệt của đợt s; w = đợt bắt đầu có (RTS_COUNTER.sp, đổi được ở Cài đặt), không truyền thì theo bản cũ */
var ux = (s, w) => (s < (w || bw) ? 0 : s - 4);
var fx = new Set(["xa_thu", "ban_tia", "ong_phong", "cong_binh", "chinh_uy"]);
var Ko = (s) => !s.build && fx.has(s.type);
var yf = (s) => !s.build && !fx.has(s.type);
function dx(s) {
  ((s.jamT = 0),
    (s.rust = 0),
    (s.stun = 0),
    (s.slowT = 0),
    (s.slowK = 1),
    (s.atkT = 0),
    (s.disarm = 0),
    (s.immune = 0),
    (s.shredT = 0),
    (s.corr = 0),
    (s.corrT = 0),
    (s.lift = 0),
    (s.pull = null));
}
function px(s, t, e) {
  if (
    (t.immune > 0 && (t.immune -= e),
    t.jamT > 0 && (t.jamT -= e),
    t.stun > 0 && (t.stun -= e),
    t.slowT > 0 && (t.slowT -= e),
    t.atkT > 0 && (t.atkT -= e),
    t.disarm > 0 && (t.disarm -= e),
    t.shredT > 0 && (t.shredT -= e),
    t.corrT > 0 && ((t.corrT -= e), t.corrT <= 0 && (t.corr = 0)),
    ((t.type === "titan" || (t.type === "titan36" && t.t6 && t.t6.act && t.t6.act.k === "W")) && ((t.lift = 0), (t.pull = null)), t.lift > 0))
  )
    return (
      (t.lift -= e),
      t.lift <= 0 &&
        (s.hurt(t, t.liftDmg || 0),
        (t.disarm = 2),
        s.events.push({ k: "slam", x: t.x, z: t.z, r: t.r + 3 })),
      !0
    );
  if (t.pull) {
    let n = t.pull,
      i = n.x - t.x,
      r = n.z - t.z,
      o = Be(i, r);
    if (((n.t -= e), o < 1 || n.t <= 0)) t.pull = null;
    else return (s.move(t, i / o, r / o, Math.min(o, n.speed * e)), !0);
  }
  return t.stun > 0;
}
var mx = (s) => (s.shredT > 0 ? 1.4 : 1) * (1 + Math.min(0.5, (s.corr || 0) + (s.rust || 0)));
function ji(s, t, e, n, i) {
  let r = [];
  return (
    s.dhash.each(t, e, n + 8, (o) => {
      o.hp > 0 && Be(o.x - t, o.z - e) - o.r * 0.5 <= n && (!i || i(o)) && r.push(o);
    }),
    r
  );
}
/* công trình và đoạn tường trong tầm chiêu của Boss, quái đặc biệt */
var ac = (s, t, e, n) => {
  let L = s.works.filter((i) => i.hp > 0 && Be(i.x - t, i.z - e) - i.r * 0.5 <= n);
  return s.tg.length ? L.concat(tgNear(s, t, e, n)) : L;
};
var Hh = (s, t, e, n, i) =>
  s.bases.filter((r) => r.state !== "flying" && Be(r.x - t, r.z - e) - i <= n);
function _r(s, t, e, n, i) {
  let r = null,
    o = 0;
  for (let a of s.defs) {
    if (a.hp <= 0 || a.lc || (i && !i(a)) || Be(a.x - t.x, a.z - t.z) - t.r - a.r > e) continue;
    let c = 0;
    (s.dhash.each(a.x, a.z, n, (l) => {
      (!i || i(l)) && Be(l.x - a.x, l.z - a.z) <= n && (c += l.r > 3 ? 2 : 1);
    }),
      c > o && ((o = c), (r = a)));
  }
  return r ? { x: r.x, z: r.z, n: o, u: r } : null;
}
function gx(s, t, e) {
  let n = null,
    i = e;
  s.dhash.each(t.x, t.z, e + 10, (r) => {
    if (r.hp <= 0) return;
    let o = Be(r.x - t.x, r.z - t.z) - r.r - t.r;
    o < i && ((i = o), (n = r));
  });
  for (let r of s.works) {
    let o = Be(r.x - t.x, r.z - t.z) - r.r - t.r;
    r.hp > 0 && o < i && ((i = o), (n = r));
  }
  return n;
}
/* đích của chiến dịch mà không có công trình để đánh (mỏ, một điểm trên bản đồ) thì không bao giờ là "trong tầm":
   quái tầm xa phải đi hẳn tới nơi, không đứng từ xa bắn vào chỗ trống */
var hs = (s, t, e) => (t.goal && !(t.w && t.w.hp > 0) ? 1e6 : Be(t.x - s.x, t.z - s.z) - (t.r ?? e) - s.r);
function Fi(s, t, e, n, i, r, o, a) {
  s.tele.push({ shape: t, x: e, z: n, r: i, t: 0, dur: r, color: o, ...a });
}
function bf(s, t, e, n, i, r, o = {}) {
  let a = s.baseR,
    c = t.dmg;
  s.atkFrom = t;
  if (s.prBlock(t, e, n, r * c)) return;
  s.bossHit = !!s.mon[t.type].boss;
  let l = t.type === "b01" && s.tech.N02;
  for (let u of ji(s, e, n, i)) {
    s.hurt(u, r * c * s.areaK(u) * (l && u.type === "xe_tang" ? 0.7 : 1));
  }
  for (let u of ac(s, e, n, i)) s.hurt(u, r * c * (o.build || 1));
  for (let u of Hh(s, e, n, i, a)) s.hitBase(u, r * c * (o.build || 1) * (o.base ?? 1));
  s.bossHit = !1;
}
function ax(s, t, e, n, i) {
  for (let r of ji(s, t, e, n)) {
    if (r.type === "titan" || (r.type === "titan36" && r.t6 && r.t6.act && (r.t6.act.k === "W" || r.t6.act.k === "R"))) continue;
    let o = r.x - t,
      a = r.z - e,
      c = Be(o, a) || 1,
      l = s.tech.N02 && r.type === "xe_tang" ? i * 0.6 : i;
    for (let u = 0; u < l; u++) s.move(r, o / c, a / c, 1);
  }
}
function um(s, t, e, n, i, r, o = {}) {
  let a = Be(e - t.x, n - t.z);
  (s.shells.push(mkShell({
    kind: "acid",
    sx: t.x,
    sz: t.z,
    sy: vw(s, t) * 0.7 + (t.alt || 0),
    tx: e,
    tz: n,
    t: 0,
    T: o.T ?? Math.min(2.2, a / 45 + 0.3),
    dmg: i * t.dmg,
    splash: r,
    arc: o.arc ?? 3 + a * 0.1,
    pool: o.pool,
    big: !0,
    boss: !!s.mon[t.type].boss,
  })),
    s.events.push({ k: "spit", x: t.x, z: t.z }));
}
var vw = (s, t) => s.mon[t.type].h;
function _w(s, t, e, n, i, r) {
  s.hazards.push({
    x: t,
    z: e,
    r: n,
    t: 0,
    dur: i,
    dps: r.dps || 0,
    pct: r.pct || 0,
    kind: r.kind || "fire",
  });
}
function vf(s, t, e, n, i, r = {}) {
  let o = [];
  for (let a = 0; a < i; a++) {
    let c = (a / i) * lm + s.rnd(),
      l = s.spawnMon(
        e,
        t.x + Math.cos(c) * n,
        t.z + Math.sin(c) * n,
        t.tb,
        r.hp || 1,
        r.dmg || t.dmg
      );
    l && o.push(l);
  }
  return o;
}
var Qs = (s, t, e) => s.events.push({ k: "skill", x: t.x, z: t.z, type: t.type, name: e });
function hmDigExit(s, t, x, z, high, i) {
  let m = s.map,
    F = s.fields.get(i.i * 100 + t.cls * 10)?.f,
    good = (a, c, h) => {
      if (!m.ok(a, c, t.cls)) return !1;
      if (h) {
        let k = m.codeAt(a, c);
        if (k !== 8 && k !== 9) return !1;
      }
      if (!F) return !0;
      let d = m.local(F, a, c);
      return d < 0 || (F.dir[d] >= 0 && F.dist[d] !== 65535);
    },
    find = (h) => {
      for (let r = 0; r <= 40; r++)
        for (let k = 0, n = Math.max(1, r * 8); k < n; k++) {
          let g = (k / n) * Math.PI * 2,
            a = x + Math.cos(g) * r,
            c = z + Math.sin(g) * r;
          if (good(a, c, h)) return [(a | 0) + 0.5, (c | 0) + 0.5];
        }
      return null;
    };
  return (high && find(!0)) || find(!1) || m.nearestOk(x, z, t.cls, 30);
}
function hmDigOut(s, t, i) {
  let m = s.map,
    F = s.fields.get(i.i * 100 + t.cls * 10)?.f || s.fields.get(i.i * 100)?.f;
  if (!F) return null;
  let a = m.local(F, t.x, t.z);
  if (a < 0) return null;
  if (F.dir[a] < 0 || F.dist[a] === 65535) {
    let b = 1e9,
      w = -1;
    for (let r = 2; r <= 40; r += 2)
      for (let k = 0; k < 16; k++) {
        let g = (k / 16) * Math.PI * 2,
          q = m.local(F, t.x + Math.cos(g) * r, t.z + Math.sin(g) * r);
        q >= 0 &&
          F.dist[q] !== 65535 &&
          F.dist[q] + r * 5 < b &&
          ((b = F.dist[q] + r * 5), (w = q));
      }
    if (w < 0) return null;
    a = w;
  }
  for (let k = 0; k < 45; k++) {
    let d = F.dir[a];
    if (d < 0) break;
    a = a + am[d] * F.w + om[d];
  }
  return hmDigExit(s, t, (F.i0 + (a % F.w)) * xn + xn / 2, ((a / F.w) | 0) * xn + xn / 2, !1, i);
}
function Jr(s, t, e, n, i, r, o, a = 0) {
  let c = n || i,
    l = hs(t, c, s.baseR),
    u = c.x - t.x,
    h = c.z - t.z,
    p = Be(u, h) || 1,
    d =
      t.speed *
      t.mult *
      (t.auraEnd > s.time ? 1.2 : 1) *
      (e.fly ? 1 : s.map.slow(t.x, t.z)) *
      (t.slowK || 1) *
      (t.ttSlowU > s.time ? t.ttSlowK : 1) *
      o;
  return l > r
    ? (s.walk(t, e, n, i, d, o), !1)
    : ((t.yaw = s.turn(t.yaw, Math.atan2(u, h), o * 3)),
      a &&
        l < a &&
        (e.fly ? ((t.x -= (u / p) * d), (t.z -= (h / p) * d)) : s.move(t, -u / p, -h / p, d)),
      !0);
}
function xx(s, t, e) {
  ((t.dmg = e.dk || (e.spore || e.clone ? t.dmg : 1)),
    (t.cd = 2),
    (t.atk = 0),
    (t.cast = null),
    (t.gap = 3),
    (t.lastHit = -9),
    (t.mult = 1),
    e.shield && ((t.shield = e.shield), (t.shieldMax = e.shield)),
    (t.sk = {}),
    t.type === "s05" && (t.sk = { stun: 4, slow: 9, disarm: 14 }),
    t.type === "s06" && (t.sk = { hook: 4 }),
    t.type === "s07" && (t.sk = { devour: 2, burrow: 8 }),
    t.type === "s08" && (t.sk = { dome: 6 }),
    t.type === "s10" && (t.sk = { spray: 3 }),
    t.type === "s11" && (t.sk = { stomp: 2, brood: 15, acid: 8, storm: 16 }),
    t.type === "b01" && (t.sk = { smash: 8 }),
    t.type === "b02" && (t.sk = { reflect: 10, clones: 18 }),
    t.type === "b03" && (t.sk = { field: 6, hole: 12, invert: 20 }),
    t.type === "b04" && (t.sk = { wall: 8, raise: 18, pit: 24, maze: 34 }),
    e.spore && (t.life = 14),
    e.clone && (t.life = 20));
}
function yx(s, t, e, n, i) {
  if (t.life !== void 0 && ((t.life -= n), t.life <= 0)) {
    ((t.hp = 0), (t.landed = !0));
    return;
  }
  if (e.static) return ww(s, t, n);
  if (e.spore) return Sw(s, t, e, n, i);
  if (t.ttStunU > s.time) {
    ((t.attacking = !1), (t.vx = t.vz = 0));
    return;
  }
  for (let c in t.sk) t.sk[c] > 0 && (t.sk[c] -= n);
  if (
    (t.cd > 0 && (t.cd -= n),
    t.gap > 0 && (t.gap -= n),
    t.reflect > 0 && (t.reflect -= n),
    e.shield &&
      !(t.ttNoShieldU > s.time) &&
      s.time - t.lastHit > 5 &&
      t.shield < t.shieldMax &&
      (t.shield = Math.min(t.shieldMax, t.shield + t.shieldMax * 0.025 * n)),
    t.atk > 0 && (t.atk -= n),
    (t.think -= n),
    t.think <= 0)
  ) {
    ((t.think = 0.35 + s.rnd() * 0.2), (t.tu = gx(s, t, Math.max(34, (e.range || 20) + 6))));
    /* đàn quanh nó đã chết hết bao lâu (giây), xem oc() */
    if (e.special && !e.boss) {
      let k = 0;
      s.mhash.each(t.x, t.z, 90, (l) => l !== t && l.hp > 0 && !l.den && !Nt[l.type].static && !Nt[l.type].special && k++);
      t.loneT = k < 3 ? (t.loneT || 0) + 0.45 : 0;
    }
    let c = !1;
    Be(i.x - t.x, i.z - t.z) > (e.range || 0) + 90
      ? (s.dhash.each(t.x, t.z, 60, (l) => {
          !c && Be(l.x - t.x, l.z - t.z) < 60 && (c = !0);
        }),
        (t.mult = c ? 1 : 3.2))
      : (t.mult = 1);
  }
  let r = t.tu;
  r && r.hp <= 0 && (r = t.tu = null);
  let o = t.x,
    a = t.z;
  if (((t.attacking = !1), t.cast)) {
    if (((t.cast.t -= n), (t.attacking = !0), t.cast.t <= 0)) {
      let c = t.cast;
      ((t.cast = null),
        c.run(),
        swCast(s, t),
        s.events.push({
          k: "unleash",
          type: t.type,
          name: c.name,
          x: t.x,
          z: t.z,
          tx: c.tx,
          tz: c.tz,
          r: c.r,
          aim: c.aim,
        }));
    }
  } else Mw[t.type](s, t, e, r, i, n);
  s.tgN && t.wb && s.tgRam(t, e, n);
  (!e.fly && !t.under && e.crush && (t.x !== o || t.z !== a) && s.crush(t.x, t.z, e.crush),
    (t.vx = (t.x - o) / n),
    (t.vz = (t.z - a) / n),
    (t.anim += n * (t.attacking ? 1 : Math.min(2.5, t.speed * t.mult * 0.12))));
}
function cs(s, t, e, n, i) {
  let r = s.tele[s.tele.length - 1];
  ((t.cast = {
    t: e,
    dur: e,
    run: i,
    name: n,
    tx: r?.tx ?? r?.x ?? t.x,
    tz: r?.tz ?? r?.z ?? t.z,
    r: r?.r > 1 ? r.r : t.r,
    aim: r?.aim,
  }),
    (t.gap = 3 + e),
    Qs(s, t, n));
}
function bx(s, t, e, n, i = 5) {
  if (!(t.cd > 0))
    if (((t.cd = e.rof), (t.atk = 0.8), e.range <= 15)) {
      let r = n.x,
        o = n.z;
      (bf(s, t, r, o, i, e.dmg),
        s.events.push({ k: "smash", x: r, z: o, r: i + 3, boss: !!e.boss }));
    } else um(s, t, n.x + (s.rnd() - 0.5) * 4, n.z + (s.rnd() - 0.5) * 4, e.dmg, i);
}
function oc(s, t, e, n, i, r, o, a, c) {
  /* chỉ huy mất hết đàn quá 20 giây thì thôi giữ khoảng cách mà xông vào. Trước đây một mình nó đứng ngoài tầm súng trường bắn mãi, giáp
     lại tự hồi, nên đợt có khi không bao giờ xong */
  t.loneT > 20 && ((o = Math.max(16, o * 0.4)), (a = 0));
  let l = Jr(s, t, e, n, i, o, r, a),
    u = n || i;
  hs(t, u, s.baseR) <= e.range && ((t.attacking = l), bx(s, t, e, u, c));
}
