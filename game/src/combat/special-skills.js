/**
 * Chiêu thức Boss và quái đặc biệt (bảng Mw), lịch hành động của chỉ huy và ý định chiến thuật.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Mw = {
  b01(s, t, e, n, i, r) {
    let o = n || i;
    if (t.sk.smash <= 0 && t.gap <= 0 && hs(t, o, s.baseR) < 16) {
      t.sk.smash = 18;
      let c = Be(o.x - t.x, o.z - t.z) || 1,
        l = t.x + ((o.x - t.x) / c) * (t.r + 5),
        u = t.z + ((o.z - t.z) / c) * (t.r + 5);
      return (
        Fi(s, "circle", l, u, 18, 3, "#ff5a3c"),
        cs(s, t, 3, "Phá thành", () => {
          (bf(s, t, l, u, 18, e.dmg * 3, { build: 1.25 }),
            ax(s, l, u, 18, 8),
            s.terrain.crater(l, u, 9),
            s.events.push(
              { k: "bigslam", x: l, z: u, r: 18 },
              { k: "reshape", x: l, z: u, r: 14 }
            ));
        })
      );
    }
    let a = Jr(s, t, e, n, i, e.range - 3, r);
    hs(t, o, s.baseR) <= e.range && ((t.attacking = a), bx(s, t, e, o));
  },
  b02(s, t, e, n, i, r) {
    if (t.gap <= 0 && (n || hs(t, i, s.baseR) < 100)) {
      if (t.sk.reflect <= 0)
        return (
          (t.sk.reflect = 24),
          Fi(s, "ring", t.x, t.z, t.r + 4, 2, "#bfe8ff"),
          cs(s, t, 2, "Phản chiếu", () => {
            ((t.reflect = 6), s.events.push({ k: "mirror", x: t.x, z: t.z, r: t.r + 3 }));
          })
        );
      t.sk.clones <= 0 &&
        ((t.sk.clones = 35),
        Qs(s, t, "Phân thân quang học"),
        (t.gap = 3),
        vf(s, t, "b02c", t.r + 14, 4),
        s.events.push({ k: "mirror", x: t.x, z: t.z, r: t.r + 14 }));
    }
    oc(s, t, e, n, i, r, e.range - 8, 0, 6);
  },
  b02c(s, t, e, n, i, r) {
    oc(s, t, e, n, i, r, e.range - 8, 0, 4);
  },
  b03(s, t, e, n, i, r) {
    if (t.gap <= 0) {
      if (t.sk.hole <= 0) {
        let o = _r(s, t, 85, 30);
        if (o)
          return (
            (t.sk.hole = 25),
            Fi(s, "circle", o.x, o.z, 30, 2.5, "#b46bff"),
            cs(s, t, 2.5, "Điểm kỳ dị", () => {
              for (let a of ji(s, o.x, o.z, 30))
                a.pull = {
                  x: o.x + (s.rnd() - 0.5) * 8,
                  z: o.z + (s.rnd() - 0.5) * 8,
                  speed: s.anchored(a) ? 2.25 : 9,
                  t: 3,
                };
              s.events.push({ k: "singularity", x: o.x, z: o.z, r: 30, dur: 3 });
            })
          );
      }
      if (t.sk.invert <= 0) {
        let o = _r(s, t, 85, 18);
        if (o)
          return (
            (t.sk.invert = 32),
            Fi(s, "circle", o.x, o.z, 18, 2, "#e08bff"),
            cs(s, t, 2, "Nghịch trọng", () => {
              for (let a of ji(s, o.x, o.z, 18))
                ((a.lift = s.anchored(a) ? 1 : 2), (a.liftDmg = e.dmg * t.dmg));
              s.events.push({ k: "invert", x: o.x, z: o.z, r: 18 });
            })
          );
      }
      if (t.sk.field <= 0) {
        let o = _r(s, t, 90, 25);
        o &&
          ((t.sk.field = 20),
          (t.gap = 3),
          Qs(s, t, "Trường trọng lực"),
          s.gravity.push({ x: o.x, z: o.z, r: 25, t: 0, dur: 8 }),
          s.events.push({ k: "gravity", x: o.x, z: o.z, r: 25 }));
      }
    }
    oc(s, t, e, n, i, r, e.range - 10, 0, 7);
  },
  b04(s, t, e, n, i, r) {
    if (t.gap <= 0) {
      let o = _r(s, t, 100, 16);
      if (t.sk.pit <= 0) {
        let a =
          s.works.filter((c) => c.hp > 0 && Be(c.x - t.x, c.z - t.z) < 120)[0] ||
          (hs(t, i, s.baseR) < 120 ? i : o);
        if (a) {
          t.sk.pit = 35;
          let c = a.x,
            l = a.z;
          return (
            Fi(s, "circle", c, l, 12, 3, "#ff9a3c"),
            cs(s, t, 3, "Phá nền", () => {
              for (let u of ac(s, c, l, 12)) s.hurt(u, e.dmg * t.dmg);
              for (let u of Hh(s, c, l, 12, s.baseR)) s.hitBase(u, e.dmg * t.dmg * 0.4);
              for (let u of ji(s, c, l, 12)) ((u.slowT = 12), (u.slowK = 0.6));
              (s.terrain.crater(c, l, 12),
                s.events.push(
                  { k: "bigslam", x: c, z: l, r: 12 },
                  { k: "reshape", x: c, z: l, r: 16 }
                ));
            })
          );
        }
      }
      if (o && t.sk.wall <= 0) {
        t.sk.wall = 28;
        let a = Math.atan2(o.x - t.x, o.z - t.z),
          c = o.x - Math.sin(a) * 18,
          l = o.z - Math.cos(a) * 18;
        return (
          Fi(s, "line", c, l, 11, 1.5, "#d27bff", { aim: a + Math.PI / 2 }),
          cs(s, t, 1.5, "Tường tinh thể", () => s.raiseWall(c, l, a + Math.PI / 2, 22, 20))
        );
      }
      if (o && t.sk.maze <= 0)
        return (
          (t.sk.maze = 48),
          Fi(s, "circle", o.x, o.z, 22, 3, "#d27bff"),
          cs(s, t, 3, "Mê cung địa tầng", () => {
            let a = s.rnd() * lm;
            for (let c = 0; c < 4; c++) {
              let l = a + (c * lm) / 4;
              s.raiseWall(
                o.x + Math.sin(l) * 19,
                o.z + Math.cos(l) * 19,
                l + Math.PI / 2 + 0.35,
                15,
                25
              );
            }
          })
        );
      /* đang đi tới một đích của chiến dịch mà chưa gặp ai thì không nâng đất: nâng ngay trên cầu là tự chặn đường mình */
      if (t.sk.raise <= 0 && (n || !i.goal)) {
        let a = n || i,
          c = Be(a.x - t.x, a.z - t.z) || 1;
        if (c < 150) {
          t.sk.raise = 32;
          let l = t.x + ((a.x - t.x) / c) * Math.min(30, c * 0.4),
            u = t.z + ((a.z - t.z) / c) * Math.min(30, c * 0.4);
          return (
            Fi(s, "circle", l, u, 12, 2, "#ffd23a"),
            cs(s, t, 2, "Nâng địa tầng", () => s.raiseLand(l, u, 12, 25))
          );
        }
      }
    }
    /* có đích riêng (chiến dịch): vừa bắn vừa tiến sát tới nơi, không đứng ngoài tầm với của ta mà bắn mãi */
    oc(s, t, e, n, i, r, i.goal ? 42 : e.range - 12, 0, 8);
  },
  s04(s, t, e, n, i, r) {
    ((t.auraT = (t.auraT || 0) - r),
      t.auraT <= 0 &&
        ((t.auraT = 0.5),
        s.mhash.each(t.x, t.z, 65, (o) => {
          let a = s.mon[o.type];
          o === t ||
            a.boss ||
            a.static ||
            a.den ||
            a.clone ||
            Be(o.x - t.x, o.z - t.z) > 65 ||
            (o.auraEnd > s.time || ((o.dmg0 = o.dmg), (o.dmg = o.dmg * 1.3)),
            (o.auraEnd = s.time + 0.9));
        })),
      oc(s, t, e, n, i, r, 66, 30, 5));
  },
  s05(s, t, e, n, i, r) {
    if (t.gap <= 0) {
      let o = (a) => !(a.immune > 0);
      if (t.sk.stun <= 0) {
        let a = _r(s, t, 90, 25, (c) => Ko(c) && o(c));
        if (a)
          return (
            (t.sk.stun = 18),
            Fi(s, "circle", a.x, a.z, 25, 1.5, "#b46bff"),
            cs(s, t, 1.5, "Nhiễu loạn thần kinh", () => {
              for (let c of ji(s, a.x, a.z, 25, (l) => Ko(l) && o(l)))
                ((c.stun = s.tech.N10 ? 2 : 4),
                  (c.immune = 7),
                  (t.focus = { ref: c, until: s.time + 4 }),
                  (t.intentAt = 0));
              s.events.push({ k: "psy", x: a.x, z: a.z, r: 25 });
            })
          );
      }
      if (t.sk.slow <= 0) {
        let a = _r(s, t, 90, 20, o);
        if (a) {
          ((t.sk.slow = 15), (t.gap = 3), Qs(s, t, "Áp chế tinh thần"));
          for (let c of ji(s, a.x, a.z, 20, o)) ((c.atkT = s.tech.N10 ? 3 : 6), (c.immune = 9));
          s.events.push({ k: "psy", x: a.x, z: a.z, r: 20 });
        }
      }
      if (t.sk.disarm <= 0) {
        let a = _r(s, t, 90, 20, (l) => yf(l) && o(l)),
          c = s.works.filter(
            (l) =>
              l.on !== !1 &&
              Be(l.x - t.x, l.z - t.z) < 90 &&
              (l.type === "tru" || l.type === "sieu_phao")
          );
        if (a || c.length) {
          if (((t.sk.disarm = 20), (t.gap = 3), Qs(s, t, "Nhiễu điều khiển"), a)) {
            for (let l of ji(s, a.x, a.z, 20, (u) => yf(u) && o(u)))
              ((l.disarm = s.tech.N10 ? 1.5 : 3), (l.immune = 6));
            s.events.push({ k: "psy", x: a.x, z: a.z, r: 20 });
          }
          for (let l of c) l.disarm = s.tech.N10 ? 1.5 : 3;
        }
      }
    }
    /* chiến dịch: chỉ huy bầy tiến vào tầm súng thay vì vừa đánh vừa lùi mãi ra mép bản đồ (đợt sẽ không bao giờ dọn xong) */
    oc(s, t, e, n, i, r, s.camp ? 38 : 78, s.camp ? 0 : 65, 4);
  },
  s06(s, t, e, n, i, r) {
    if (t.gap <= 0 && t.sk.hook <= 0) {
      let c = null,
        l = 1e9;
      for (let u of s.defs) {
        if (u.hp <= 0 || u.lc || !yf(u)) continue;
        let h = Be(u.x - t.x, u.z - t.z);
        if (h > 60 || h < 16) continue;
        let p = 0;
        s.dhash.each(u.x, u.z, 20, (f) => {
          f !== u && Be(f.x - u.x, f.z - u.z) < 20 && p++;
        });
        let d = p * 12 + h * 0.2 - (u.type === "phao" || u.type === "ten_lua" ? 10 : u.brace ? 14 : 0);
        d < l && s.map.line(t.x, t.z, u.x, u.z) && ((l = d), (c = u));
      }
      if (c)
        return (
          (t.sk.hook = 14),
          Fi(s, "beam", t.x, t.z, 1, 1.2, "#ff7a3c", { tx: c.x, tz: c.z }),
          (t.yaw = Math.atan2(c.x - t.x, c.z - t.z)),
          cs(s, t, 1.2, "Lao móc", () => {
            if (c.hp <= 0 || Be(c.x - t.x, c.z - t.z) > 66 || !s.map.line(t.x, t.z, c.x, c.z))
              return swMiss(s, t);
            let u = Be(c.x - t.x, c.z - t.z) || 1,
              h = Math.max(9 + t.r, u - 30);
            (s.hurt(c, 600 * t.dmg),
              (c.shredT = 10),
              (t.focus = { ref: c, until: s.time + 5 }),
              (t.intentAt = 0));
            for (let p of s.heads.values())
              p.type === "s09" &&
                Be(p.x - c.x, p.z - c.z) < 130 &&
                (p.focus = { ref: c, until: s.time + 9 });
            ((c.pull = {
              x: t.x + ((c.x - t.x) / u) * h,
              z: t.z + ((c.z - t.z) / u) * h,
              speed: 32,
              t: 1.4,
            }),
              s.events.push({ k: "hook", x: t.x, z: t.z, tx: c.x, tz: c.z }));
          })
        );
    }
    let o = n || i,
      a = Jr(s, t, e, n, i, 7, r);
    hs(t, o, s.baseR) <= e.range &&
      ((t.attacking = a),
      t.cd <= 0 &&
        ((t.cd = e.rof),
        (t.atk = 0.7),
        o.build || !n
          ? n
            ? s.hurt(o, e.dmg * t.dmg)
            : s.hitBase(i, e.dmg * t.dmg)
          : (s.hurt(o, e.dmg * t.dmg * (yf(o) ? 2.5 : 1)), (o.shredT = 10)),
        s.events.push({ k: "pounce", x: o.x, z: o.z })));
  },
  s07(s, t, e, n, i, r) {
    if (t.under) {
      /* chốt an toàn: đào quá 20 giây hoặc 2 giây không tiến gần điểm trồi thì trồi ngay tại chỗ (chỗ đi được gần nhất) */
      let o = t.dig,
        a = o.x - t.x,
        c = o.z - t.z,
        l = Be(a, c);
      t.digT = (t.digT || 0) + r;
      l < (t.digL ?? 1e9) - 0.5 ? ((t.digL = l), (t.digS = 0)) : (t.digS = (t.digS || 0) + r);
      if (l > 2 && (t.digT > 20 || t.digS > 2)) {
        let q = s.map.nearestOk(t.x, t.z, t.cls, 30) || s.map.nearestOk(t.x, t.z, 0, 40);
        q && ((o.x = t.x = q[0]), (o.z = t.z = q[1]), (l = 0));
      }
      if (l > 2) {
        let h = Math.min(l, 10 * (t.mult > 1 ? 2 : 1) * r);
        ((t.x += (a / l) * h),
          (t.z += (c / l) * h),
          (t.yaw = Math.atan2(a, c)),
          s.rnd() < r * 8 && s.events.push({ k: "dirt", x: t.x, z: t.z }));
        return;
      }
      ((t.x = o.x), (t.z = o.z));
      let u =
        s.tech.N09 &&
        (s.defs.some((h) => h.type === "cong_binh" && Be(h.x - t.x, h.z - t.z) < 60) ||
          s.works.some((h) => h.type === "quan_sat" && Be(h.x - t.x, h.z - t.z) < 60))
          ? 5
          : 3;
      return (
        Fi(s, "circle", t.x, t.z, 12, u, "#ff9a3c"),
        cs(s, t, u, "Trồi phá trận", () => {
          if (
            ((t.under = !1),
            (t.digT = t.digS = 0),
            (t.digL = void 0),
            bf(s, t, t.x, t.z, 12, 2e3, { base: 0.5 }),
            ax(s, t.x, t.z, 12, 6),
            s.events.push({ k: "bigslam", x: t.x, z: t.z, r: 12 }),
            !s.mons.some((h) => h.type === "tunnel" && h.owner === t.id && h.hp > 0))
          ) {
            let h = s.spawnMon("tunnel", t.x, t.z, t.tb, 1, 1, !1, 0, !0);
            h && ((h.owner = t.id), (h.life = 40), (h.brood = 5), (h.left = 24));
          }
        })
      );
    }
    if (
      t.sk.devour <= 0 &&
      (ji(s, t.x, t.z, 10 + e.pr).length ||
        ac(s, t.x, t.z, 10 + e.pr).length ||
        Hh(s, t.x, t.z, 10 + e.pr, s.baseR).length)
    ) {
      ((t.sk.devour = 12), (t.atk = 0.9));
      for (let o of ji(s, t.x, t.z, 10 + e.pr))
        Ko(o) && !rainMien(s, o)
          ? s.tech.N11 && !(o.saveCd > 0)
            ? ((o.hp = Math.min(o.hp, o.max * 0.1)), (o.saveCd = 90))
            : (o.hp = 0)
          : s.hurt(o, 2500 * t.dmg);
      for (let o of ac(s, t.x, t.z, 10 + e.pr)) s.hurt(o, 2500 * t.dmg);
      for (let o of Hh(s, t.x, t.z, 10 + e.pr, s.baseR)) s.hitBase(o, 2500 * t.dmg);
      s.events.push({ k: "bigslam", x: t.x, z: t.z, r: 10 });
    }
    if (t.sk.burrow <= 0 && t.gap <= 0) {
      let o =
          swDig(s, t) ||
          s.defs.find(
            (c) => (c.type === "phao" || c.type === "ten_lua") && Be(c.x - t.x, c.z - t.z) < 260
          ) ||
          s.works.find(
            (c) =>
              (c.type === "quan_sat" || c.type === "sieu_phao") && Be(c.x - t.x, c.z - t.z) < 260
          ) ||
          i,
        a = Be(o.x - t.x, o.z - t.z);
      if (a > 40 && a < 260) {
        let c = o.x + ((t.x - o.x) / a) * (o === i ? s.baseR + t.r : 8),
          l = o.z + ((t.z - o.z) / a) * (o === i ? s.baseR + t.r : 8),
          u = hmDigExit(s, t, c, l, o !== i && [8, 9].includes(s.map.codeAt(o.x, o.z)), i);
        if (u) {
          ((t.sk.burrow = 25),
            (t.under = !0),
            (t.dig = { x: u[0], z: u[1] }),
            Qs(s, t, "Xuyên địa"),
            s.events.push({ k: "bigslam", x: t.x, z: t.z, r: 8 }));
          return;
        }
      }
      t.sk.burrow = 3;
    }
    if (!Jr(s, t, e, n, i, 6, r)) {
      if (((t.sw = (t.sw || 0) + r), t.sw >= 2)) {
        let o = t.wx === void 0 ? 1e9 : Be(t.x - t.wx, t.z - t.wz);
        ((t.wx = t.x),
          (t.wz = t.z),
          (t.sw = 0),
          (t.stk = o < 0.25 * t.speed * t.mult * 2 ? (t.stk || 0) + 2 : 0));
        if (t.stk >= 4 && t.gap <= 0 && hs(t, i, s.baseR) > 40) {
          t.stk = -4;
          let a = hmDigOut(s, t, i);
          if (a) {
            ((t.sk.burrow = 25),
              (t.under = !0),
              (t.dig = { x: a[0], z: a[1] }),
              Qs(s, t, "Xuyên địa"),
              s.events.push({ k: "bigslam", x: t.x, z: t.z, r: 8 }));
            return;
          }
        }
      }
    } else ((t.stk = 0), (t.sw = 0));
  },
  s08(s, t, e, n, i, r) {
    if (t.sk.dome <= 0) {
      let a = [];
      if (
        (s.mhash.each(t.x, t.z, 35, (c) => {
          c !== t &&
            !s.mon[c.type].static &&
            !s.mon[c.type].den &&
            !s.mon[c.type].shield &&
            Be(c.x - t.x, c.z - t.z) < 35 &&
            !(c.shield > 0) &&
            a.push(c);
        }),
        (a = swDome(t, a, 6)),
        a.length)
      ) {
        ((t.sk.dome = 18), Qs(s, t, "Mái vòm bảo hộ"));
        for (let c of a) ((c.shield = 2e3), (c.shieldT = s.time + 8));
        s.events.push({ k: "mirror", x: t.x, z: t.z, r: 35 });
      }
    }
    let o = n || i;
    if ((Jr(s, t, e, n, i, 86, r, 40), hs(t, o, s.baseR) <= e.range && t.cd <= 0)) {
      ((t.cd = e.rof), (t.atk = 0.6), (t.attacking = !0));
      let a = [[t.x, t.z]];
      if (!n || n.build)
        (n ? s.hurt(n, e.dmg * t.dmg) : s.hitBase(i, e.dmg * t.dmg), a.push([o.x, o.z]));
      else {
        let c = n,
          l = 1,
          u = new Set();
        for (let h = 0; h < 5 && c; h++) {
          (u.add(c),
            a.push([c.x, c.z]),
            s.hurt(c, e.dmg * t.dmg * l * (c.type === "xe_tang" ? 1.5 : 1)),
            (l *= 0.75));
          let p = null,
            d = 12;
          (s.dhash.each(c.x, c.z, 14, (f) => {
            let x = Be(f.x - c.x, f.z - c.z);
            !u.has(f) && f.hp > 0 && x < d && ((d = x), (p = f));
          }),
            (c = p));
        }
      }
      s.events.push({ k: "chain", pts: a });
    }
  },
  s09(s, t, e, n, i, r) {
    let o =
      t.focus?.until > s.time && t.focus.ref.hp > 0
        ? t.focus.ref
        : n && hs(t, n, s.baseR) <= e.range
          ? n
          : _r(s, t, e.range, 12)?.u || i;
    if ((Jr(s, t, e, n, i, 100, r, 45), hs(t, o, s.baseR) <= e.range && t.cd <= 0)) {
      if (
        ((t.cd = e.rof),
        (t.atk = 0.8),
        (t.attacking = !0),
        (t.fails = t.shot > 3 ? (t.fails || 0) + 1 : 0),
        (t.shot = 0),
        t.fails >= 2)
      ) {
        let a = s.defs.filter((l) => l.type === "phong_khong"),
          c = -1;
        for (let l of s.defs) {
          if (l.lc || hs(t, l, s.baseR) > e.range) continue;
          let u = Math.min(...a.map((h) => Be(h.x - l.x, h.z - l.z)), 999);
          u > c && ((c = u), (o = l));
        }
      }
      for (let a of vf(s, t, "spore", t.r, 6))
        ((a.owner = t.id),
          (a.aim_ = o),
          (a.tpos = [o.x + (s.rnd() - 0.5) * 18, o.z + (s.rnd() - 0.5) * 18]),
          (a.life = Math.min(20, Be(o.x - a.x, o.z - a.z) / 8 + 5)));
      Qs(s, t, "Loạt bào tử");
    }
  },
  s10(s, t, e, n, i, r) {
    if (t.spraying > 0) {
      if (((t.spraying -= r), (t.attacking = !0), (t.sprayT -= r), t.sprayT <= 0)) {
        t.sprayT = 0.25;
        let c = Math.sin(t.yaw),
          l = Math.cos(t.yaw),
          u = 30 + e.pr,
          h = (p, d) => {
            let f = p.x - t.x,
              x = p.z - t.z,
              g = Be(f, x) || 1;
            return g - d <= u && (f * c + x * l) / g >= Math.cos(Math.PI / 6 + Math.atan2(d, g));
          };
        for (let p of ji(s, t.x, t.z, u, (d) => h(d, d.r)))
          (s.hurt(p, 150 * t.dmg), (p.corr = Math.min(0.5, p.corr + 0.025)), (p.corrT = 8));
        for (let p of s.works) p.hp > 0 && h(p, p.r) && s.hurt(p, 150 * t.dmg);
        for (let p of s.tg) p.hp > 0 && h(p, p.r) && s.hurt(p, 150 * t.dmg);
        for (let p of s.bases) p.state !== "flying" && h(p, s.baseR) && s.hitBase(p, 150 * t.dmg);
        s.events.push({ k: "venom", x: t.x, z: t.z, aim: t.yaw });
      }
      if (t.spraying <= 0)
        for (let c of [14, 24])
          _w(s, t.x + Math.sin(t.yaw) * c, t.z + Math.cos(t.yaw) * c, 6, 8, {
            dps: 200,
            kind: "fire",
          });
      return;
    }
    let o = n || i;
    Jr(s, t, e, n, i, 22, r) &&
      t.sk.spray <= 0 &&
      t.gap <= 0 &&
      ((t.sk.spray = 10),
      (t.yaw = Math.atan2(o.x - t.x, o.z - t.z)),
      Fi(s, "cone", t.x, t.z, 30 + e.pr, 1, "#9dff3c", { aim: t.yaw }),
      cs(s, t, 1, "Hỏa độc", () => {
        ((t.spraying = 4), (t.sprayT = 0));
      }));
  },
  s11(s, t, e, n, i, r) {
    let o = t.hp / t.max;
    if (
      (o < 0.75 &&
        !t.legs &&
        ((t.legs = !0),
        (t.speed *= 0.65),
        s.events.push({ k: "weak", x: t.x, z: t.z, name: "Chân Titan vỡ: đi chậm 35%" })),
      o < 0.5 &&
        !t.sac &&
        ((t.sac = !0),
        s.events.push({ k: "weak", x: t.x, z: t.z, name: "Túi axit vỡ: hết pháo axit" })),
      o < 0.35 &&
        !t.launcher &&
        ((t.launcher = !0),
        s.events.push({ k: "weak", x: t.x, z: t.z, name: "Ống phóng vỡ: hết bão bào tử" })),
      o < 0.2 &&
        !t.core &&
        ((t.core = !0),
        (t.resist = 0.25),
        s.events.push({ k: "weak", x: t.x, z: t.z, name: "Lõi Titan lộ: kháng còn 25%" })),
      (t.auraT = (t.auraT || 0) - r),
      t.auraT <= 0)
    ) {
      t.auraT = 0.5;
      for (let l of ji(s, t.x, t.z, 8 + e.pr)) s.hurt(l, 75 * t.dmg);
      for (let l of ac(s, t.x, t.z, 8 + e.pr)) s.hurt(l, 75 * t.dmg);
    }
    (t.sk.stomp <= 0 &&
      (ji(s, t.x, t.z, 12 + e.pr).length ||
        Hh(s, t.x, t.z, 12 + e.pr, s.baseR).length ||
        ac(s, t.x, t.z, 12 + e.pr).length) &&
      ((t.sk.stomp = 5),
      (t.atk = 0.9),
      bf(s, t, t.x, t.z, 12 + e.pr, 2500),
      s.events.push({ k: "bigslam", x: t.x, z: t.z, r: 14 })),
      t.sk.brood <= 0 &&
        ((t.sk.brood = 30),
        vf(s, t, "bo", t.r + 4, 8, { hp: 1.3 }),
        s.events.push({ k: "brood", x: t.x, z: t.z })));
    let a = n && n.hp > 0 ? n : _r(s, t, 220, 14)?.u || i,
      c = hs(t, a, s.baseR);
    if (!t.sac && t.sk.acid <= 0 && c <= 180) {
      ((t.sk.acid = 12), (t.atk = 1));
      let l = a.x,
        u = a.z;
      (Fi(s, "circle", l, u, 14, 2, "#9dff3c"),
        um(s, t, l, u, 4e3, 14, { T: 2, arc: 30, pool: { r: 10, dur: 12, pct: 0.03 } }),
        Qs(s, t, "Pháo axit Titan"));
    }
    if (!t.launcher && t.sk.storm <= 0 && c <= 220) {
      ((t.sk.storm = 25), Qs(s, t, "Bão bào tử"));
      for (let l = 0; l < 6; l++) {
        let u = a.x + (s.rnd() - 0.5) * 46,
          h = a.z + (s.rnd() - 0.5) * 46;
        (Fi(s, "circle", u, h, 12, 2.2 + l * 0.15, "#ffb43a"),
          um(s, t, u, h, 1e3, 12, { T: 2.2 + l * 0.15, arc: 40 }));
      }
    }
    Jr(s, t, e, n, i, 8, r);
  },
};
function ww(s, t, e) {
  if (t.type === "tunnel") {
    if (t.owner && !s.mons.some((n) => n.id === t.owner && n.hp > 0)) {
      t.hp = 0;
      return;
    }
    if (((t.brood -= e), t.brood <= 0 && t.left > 0)) {
      t.brood = 5;
      let n = Math.min(4, t.left);
      ((t.left -= n), vf(s, t, "bo", 4, n));
    }
  }
}
function Sw(s, t, e, n, i) {
  let r = t.aim_;
  if (r && !(r.hp > 0) && ((r = t.aim_ = null), !t.retarget)) {
    t.retarget = !0;
    let d = gx(s, t, 40);
    d && (r = t.aim_ = d);
  }
  let o = r ? r.x : t.tpos ? t.tpos[0] : i.x,
    a = r ? r.z : t.tpos ? t.tpos[1] : i.z,
    c = o - t.x,
    l = a - t.z,
    u = Be(c, l) || 1,
    h = e.speed * n;
  if (u < 2 + (r ? r.r || s.baseR * 0.6 : 0)) {
    ((t.hp = 0), (t.landed = !0));
    return;
  }
  ((t.x += (c / u) * Math.min(u, h)),
    (t.z += (l / u) * Math.min(u, h)),
    (t.yaw = Math.atan2(c, l)),
    (t.anim += n * 3),
    (t.alt += (e.fly - t.alt) * Math.min(1, n * 3)),
    (t.vx = (c / u) * e.speed),
    (t.vz = (l / u) * e.speed));
  let p = !1;
  (s.dhash.each(t.x, t.z, 6, (d) => {
    Be(d.x - t.x, d.z - t.z) < d.r + 2 && (p = !0);
  }),
    p && ((t.hp = 0), (t.landed = !0)));
}
var ls = Math.hypot;
var vx = 2;
var to = {
  s04: {
    prio: 5,
    plan: [
      ["press", 16, "heavy"],
      ["flankL", 8, "fast"],
      ["flankR", 8, "fast"],
      ["reserve", 8, "any"],
    ],
  },
  s05: {
    prio: 3,
    plan: [
      ["screen", 6, "heavy"],
      ["strike", 10, "small"],
      ["flankL", 4, "fast"],
    ],
  },
  s06: {
    prio: 3,
    plan: [
      ["press", 6, "heavy"],
      ["strike", 8, "fast"],
      ["flankR", 6, "fast"],
    ],
  },
  s07: {
    prio: 3,
    plan: [
      ["press", 8, "small"],
      ["disperse", 8, "small"],
      ["screen", 4, "heavy"],
      ["reserve", 4, "any"],
    ],
  },
  s08: {
    prio: 3,
    plan: [
      ["press", 10, "heavy"],
      ["screen", 6, "any"],
      ["strike", 4, "fly"],
      ["reserve", 4, "any"],
    ],
  },
  s09: {
    prio: 3,
    plan: [
      ["screen", 10, "heavy"],
      ["flankL", 8, "fast"],
      ["reserve", 4, "ranged"],
    ],
  },
  s10: {
    prio: 2,
    plan: [
      ["press", 6, "small"],
      ["flankL", 4, "any"],
      ["flankR", 4, "any"],
      ["reserve", 4, "any"],
    ],
  },
  s11: {
    prio: 4,
    plan: [
      ["press", 12, "heavy"],
      ["flankL", 8, "fast"],
      ["flankR", 8, "fast"],
      ["screen", 12, "ranged"],
      ["reserve", 8, "any"],
    ],
  },
};
var Mx = (s) => !!to[s];
var Ew = (s) =>
  s.fly
    ? "fly"
    : s.shoot || s.spit || s.aura
      ? "ranged"
      : s.r >= 3.5
        ? "heavy"
        : s.speed >= 6
          ? "fast"
          : "small";
var Tw = (s) => !s.legion && !s.den && !s.static;
function Aw(s, t) {
  let e = to[s.type].plan,
    n = e.reduce((a, c) => a + c[1], 0),
    i = s.count.reduce((a, c) => a + c, 0) + 1,
    r = 0,
    o = -1e9;
  return (
    e.forEach(([, a, c], l) => {
      let u = a / n - s.count[l] / i + (c === t ? 0.12 : c === "any" ? 0.04 : 0);
      u > o && ((o = u), (r = l));
    }),
    r
  );
}
var _x = (s, t, e, n) =>
  to[s.type].prio + (to[s.type].plan.some((i) => i[2] === e) ? 2 : 0) - n / s.radius;
function kw(s, t) {
  t.intentAt = s.time + 6;
  let e = t.focus;
  if (e && e.until > s.time && e.ref.hp > 0) {
    t.intent = { x: e.ref.x, z: e.ref.z, ref: e.ref };
    return;
  }
  let n = t.type === "s11" ? 220 : t.radius + 110,
    i = null,
    r = 0;
  for (let c of s.defs) {
    if (c.hp <= 0 || c.lc) continue;
    let l = ls(c.x - t.x, c.z - t.z);
    if (l > n) continue;
    let u = 1;
    s.dhash.each(c.x, c.z, 16, (p) => {
      p !== c && ls(p.x - c.x, p.z - c.z) < 16 && u++;
    });
    let h = ((u + 2) / (1 + l / 80)) * (t.intent?.ref === c ? 1.2 : 1);
    h > r && ((r = h), (i = c));
  }
  if (!i)
    for (let c of s.works) {
      let l = ls(c.x - t.x, c.z - t.z);
      if (c.hp > 0 && l < n) {
        i = c;
        break;
      }
    }
  let o = i || s.bases[t.tb];
  t.intent = { x: o.x, z: o.z, ref: i };
  let a = to[t.type].plan.reduce((c, l, u) => c + (l[0].startsWith("flank") ? t.count[u] : 0), 0);
  (t.flankN > 6 && a < t.flankN * 0.7 && (t.noFlank = s.time + 12), (t.flankN = a));
}
