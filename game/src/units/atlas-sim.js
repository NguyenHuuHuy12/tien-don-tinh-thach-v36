/**
 * ATLAS: phần mô phỏng (gắn thêm vào lớp trận đấu Ki).
 *  A Đột Kích Plasma: chạy tiến 6 ô, bắn 3 loạt × 3 viên, mỗi viên 130% công, tầm 12 ô.
 *  S Phản Lực Thoát Hiểm: bật lùi 4 ô, sóng xung kích tại chỗ cũ bán kính 3 ô, 80% công, quái thường chậm 35% trong 1,5 giây.
 *  D Lựu Đạn Hủy Diệt: ném xa tới 10 ô, nổ bán kính 4 ô, 300–460% công theo khoảng cách tới tâm, quái nhỏ choáng 1 giây.
 *  F Xuyên Tuyến Diệt Giáp: thay lõi 0–2,6 giây, tích plasma tới 3,3 giây, khai hỏa ở 3,5 giây: tia 22 ô,
 *    mục tiêu đầu 1000% công, phía sau 600%, bỏ qua 60% giáp; giật lùi tới 4,27 giây.
 * Đòn thường: mỗi rof giây một viên, dmg công, bắn được quái bay; cần đường bắn thẳng (đá, đồi chắn thì đi tìm góc bắn).
 * Vai trong tổ hợp: hỏa lực giữ ô sau lưng Praetor (lệch về cánh ít quái), chỉ dịch ngang trong ô để tìm đường bắn;
 * ưu tiên quái bay, quái áp sát đồng đội, tiêu điểm của đội; ném lựu đạn vào cụm Praetor vừa húc choáng hoặc Inferno
 * vừa làm khựng (không ném trúng chỗ Inferno đứng); Đột Kích chỉ khi đội đã tiến lên phía trước; Xuyên Tuyến vào mục
 * tiêu Praetor vừa phá giáp và báo đội che chắn khi nạp.
 */
Ki.prototype.atInit = function (n) {
  n.at = { act: null, t: 0, cd: { A: 3, S: 2, D: 2, F: 10 }, tg: null, slow: new Map(), shots: 0, vm: 0 };
  return n.at;
};
Ki.prototype.atAtk = function (n) {
  return ee[n.type].dmg * this.mul(n.type, "dmg");
};
/* kẻ địch ATLAS nhắm được: kể cả quái bay, không gồm quái độn thổ */
Ki.prototype.atFoes = function (n, R) {
  let out = [];
  this.mhash.each(n.x, n.z, R + 20, (m) => {
    let d = At(m.x - n.x, m.z - n.z) - m.r;
    m.hp > 0 && !m.under && (!m.den || d < 75) && this.canSee(m) && d <= R && out.push(m);
  });
  return out;
};
Ki.prototype.atShoot = function (n, m, pct) {
  if (!m || m.hp <= 0) return;
  n.yaw = n.aim = Math.atan2(m.x - n.x, m.z - n.z);
  this.damage(m, this.atAtk(n) * pct, { src: n, direct: !0 });
  n.fire = 0.2;
  n.at.shots++;
  this.events.push({ k: "at_shot", x: n.x, z: n.z, tx: m.x, tz: m.z, ty: Nt[m.type].h * 0.6 + (m.alt || 0), id: n.id, big: pct > 1 });
};
/* chọn mục tiêu bắn thường: quái bay và quái đang áp sát đồng đội trước, rồi quái đặc biệt, rồi quái gần nhất */
Ki.prototype.atPick = function (n, foes) {
  let R = ATK.range * AT_S,
    mates = n.team ? n.team.mem.filter((m) => m !== n && m.hp > 0) : [],
    best = null,
    bs = -1e9;
  for (let m of foes) {
    let d = At(m.x - n.x, m.z - n.z) - m.r;
    if (d > R || !this.smLos(n, m)) continue;
    let N = Nt[m.type],
      s = -d;
    N.fly && (s += 120);
    mates.some((q) => At(q.x - m.x, q.z - m.z) < 30) && (s += 80);
    n.team && n.team.focus === m && (s += 60);
    (N.special || N.boss) && (s += 40);
    m.den && (s -= 400);
    s > bs && ((bs = s), (best = m));
  }
  return best;
};
Ki.prototype.atStart = function (n, k, o = {}) {
  let p = n.at;
  p.act = k;
  p.t = 0;
  p.cd[k] = ATK[k].cd;
  Object.assign(p, { tg: null, dir: null, from: null, at: null, fired: 0, done: !1 }, o);
  this.events.push({ k: "at_cast", s: k, x: n.x, z: n.z, id: n.id });
};
Ki.prototype.atAct = function (n, i, dt) {
  let p = n.at,
    K = ATK[p.act],
    t0 = p.t;
  p.t += dt;
  let t = p.t,
    at = (x) => t0 < x && t >= x;
  if (p.act === "A") {
    if (t < K.dur * 0.95 && p.dir) {
      let st = ((K.run * AT_S) / (K.dur * 0.95)) * dt;
      this.moveSmart(n, p.dir, st);
      p.vm = st / dt;
    }
    for (let f of K.shots)
      if (at(f / 30)) {
        /* từng phát chọn một mục tiêu trong góc 35° phía trước, ưu tiên tiêu điểm của đội */
        let R = ATK.range * AT_S,
          half = (K.cone * Math.PI) / 360,
          fd = Math.atan2(p.dir[0], p.dir[1]),
          inCone = this.atFoes(n, R).filter((m) => Math.abs(uc(Math.atan2(m.x - n.x, m.z - n.z) - fd)) <= half + Math.atan2(m.r, At(m.x - n.x, m.z - n.z) || 1)),
          foc = n.team && n.team.focus,
          m = inCone.includes(foc) ? foc : inCone.includes(p.tg) ? p.tg : inCone.length ? inCone.reduce((a, b) => (At(b.x - n.x, b.z - n.z) < At(a.x - n.x, a.z - n.z) ? b : a)) : null;
        m && this.atShoot(n, m, K.pct);
        n.yaw = n.aim = fd;
      }
    return t >= K.dur;
  }
  if (p.act === "S") {
    if (at(K.pulse)) {
      let R = K.r * AT_S,
        a = this.atAtk(n) * K.pct;
      for (let m of this.atFoes(n, R + 4)) {
        if (At(m.x - p.from[0], m.z - p.from[1]) - m.r > R || m.alt > 5) continue;
        this.damage(m, a, { src: n });
        let N = Nt[m.type];
        if (!(N.special || N.boss || N.titan || N.big)) {
          m.slowK = 1 - K.slow;
          p.slow.set(m, this.time + K.slowT);
        }
      }
      this.events.push({ k: "at_wave", x: p.from[0], z: p.from[1], r: R });
    }
    if (t < K.jump) {
      let st = ((K.back * AT_S) / K.jump) * dt;
      this.moveSmart(n, p.dir, st);
      p.vm = st / dt;
    }
    return t >= K.dur;
  }
  if (p.act === "D") {
    p.at && (n.yaw = n.aim = Zn(n.yaw, Math.atan2(p.at[0] - n.x, p.at[1] - n.z), dt * 8));
    if (at(K.rel)) this.events.push({ k: "at_gren", x: n.x, z: n.z, tx: p.at[0], tz: p.at[1], T: K.fly });
    if (at(K.rel + K.fly)) {
      let R = K.r * AT_S,
        a = this.atAtk(n),
        hit = 0;
      for (let m of this.atFoes(n, K.throwR * AT_S + R + 10)) {
        if (m.alt > 5) continue;
        let d = At(m.x - p.at[0], m.z - p.at[1]);
        if (d - m.r > R) continue;
        let k = Math.max(0, Math.min(1, d / R));
        this.damage(m, a * (K.hi - (K.hi - K.lo) * k), { src: n }) > 0 && hit++;
        let N = Nt[m.type];
        N.special || N.boss || N.titan || N.big || (m.stunU = Math.max(m.stunU || 0, this.time + K.stun));
      }
      this.events.push({ k: "at_boom", x: p.at[0], z: p.at[1], r: R, hit });
    }
    return t >= K.dur;
  }
  if (p.act === "F") {
    let m = p.tg;
    if (t < K.lock && m && m.hp > 0) n.yaw = n.aim = Zn(n.yaw, Math.atan2(m.x - n.x, m.z - n.z), dt * 4);
    at(K.charge) && this.events.push({ k: "at_charge", x: n.x, z: n.z, id: n.id, T: K.fire - K.charge });
    if (at(K.fire)) {
      let dx = Math.sin(n.yaw),
        dz = Math.cos(n.yaw),
        L = K.len * AT_S,
        H = K.half * AT_S,
        a = this.atAtk(n),
        list = [];
      for (let q of this.atFoes(n, L + 10)) {
        let rx = q.x - n.x,
          rz = q.z - n.z,
          al = rx * dx + rz * dz;
        if (al < 0 || al > L + q.r || Math.abs(rx * dz - rz * dx) > H + q.r) continue;
        list.push([al, q]);
      }
      list.sort((u, v) => u[0] - v[0]);
      list.forEach(([, q], j) => {
        let res = q.resist ?? Nt[q.type].resist ?? 0,
          k = res ? (1 - res * (1 - K.pierce)) / Math.max(0.05, 1 - res) : 1;
        this.damage(q, a * (j ? K.rest : K.first) * k, { src: n, direct: !0 });
      });
      n.fire = 0.6;
      p.fired = 1;
      this.events.push({ k: "at_beam", x: n.x, z: n.z, aim: n.yaw, len: L, w: H * 2, id: n.id, hit: list.length });
    }
    return t >= K.dur;
  }
  return !0;
};
Ki.prototype.stepAtlas = function (n, i, dt, o) {
  let p = n.at || this.atInit(n);
  for (let k in p.cd) p.cd[k] > 0 && (p.cd[k] -= dt);
  for (let [m, u] of p.slow) if (this.time >= u || m.hp <= 0) (m.slowK === 1 - ATK.S.slow && (m.slowK = 1), p.slow.delete(m));
  if (n.state === "move" && !this.smRedirect(n)) {
    p.act = null;
    p.vm = i.speed;
    return !1;
  }
  p.vm = 0;
  if (p.act) {
    if (o) p.act = null;
    else {
      this.atAct(n, i, dt) && (p.act = null);
      return !0;
    }
  }
  if (o) return !0;
  let T = this.smBrain(n),
    R = ATK.range * AT_S,
    foes = this.atFoes(n, ATK.sense),
    dist = (m) => At(m.x - n.x, m.z - n.z) - m.r,
    spd = i.speed * this.mul(n.type, "spd"),
    slot = this.smSlot(n),
    go = (x, z, k = 1) => {
      let d = At(x - n.x, z - n.z),
        dir = d > 1.5 ? this.smGo(n, x, z, Math.min(d, spd * k * dt), dt) : null;
      dir && (p.vm = spd * k);
      return dir;
    };
  if (!foes.length) {
    if (slot) this.smKeep(n, i, dt);
    else {
      let d = At(n.post[0] - n.x, n.post[1] - n.z),
        dir = d > 12 && go(n.post[0], n.post[1], d > 25 && this.smCalm(n) ? SM_MARCH : 1);
      dir && (n.yaw = n.aim = Zn(n.yaw, Math.atan2(dir[0], dir[1]), dt * 10));
    }
    return !0;
  }
  let near = foes.reduce((a, b) => (dist(b) < dist(a) ? b : a)),
    dn = dist(near),
    team = n.team,
    heavy = foes.filter((m) => {
      let N = Nt[m.type];
      return (N.special || N.boss || N.titan) && dist(m) <= ATK.F.len * AT_S;
    });
  /* S: quái áp sát thì bật lùi về phía sau đội hình (ngược hướng quái); đường lùi phải trống */
  if (p.cd.S <= 0 && dn < 14) {
    let cx = 0,
      cz = 0;
    for (let m of foes) if (dist(m) < 40) (cx += n.x - m.x), (cz += n.z - m.z);
    T && T.fx && ((cx -= T.fx * 2), (cz -= T.fz * 2));
    let l = At(cx, cz) || 1,
      bx = n.x + (cx / l) * ATK.S.back * AT_S,
      bz = n.z + (cz / l) * ATK.S.back * AT_S;
    if (this.map.ok(bx, bz, 0) && this.smClear(n.x, n.z, bx, bz)) {
      this.atStart(n, "S", { dir: [cx / l, cz / l], from: [n.x, n.z] });
      return !0;
    }
  }
  /* F: tiêu điểm của đội (Praetor vừa phá giáp), rồi Boss / chỉ huy trong tầm 22 ô; báo đội che chắn khi nạp */
  if (p.cd.F <= 0 && smBig(this, n) && !(T && T.mode === "rut")) {
    let f = team && team.focus && team.focus.hp > 0 && this.time < team.focusT && dist(team.focus) <= ATK.F.len * AT_S ? team.focus : null,
      tg = f || (heavy.length ? heavy.reduce((a, b) => (Nt[b.type].hp > Nt[a.type].hp ? b : a)) : null);
    if (tg) {
      team && ((team.focus = tg), (team.focusT = this.time + 6));
      this.smSig(n, "nap", n.x, n.z, ATK.F.fire);
      this.atStart(n, "F", { tg });
      smBigOn(this, n, ATK.F.dur);
      return !0;
    }
  }
  /* D: ném vào cụm Praetor vừa húc choáng / Inferno vừa làm khựng (từ 3 quái), nếu không thì cụm từ 5 quái;
     không ném vào chỗ Inferno đang đứng */
  if (p.cd.D <= 0 && !(T && T.mode === "rut")) {
    let cnt = (x, z) => {
        let c = 0;
        this.mhash.each(x, z, ATK.D.r * AT_S, (q) => q.hp > 0 && !q.under && !(q.alt > 5) && At(q.x - x, q.z - z) < ATK.D.r * AT_S && c++);
        return c;
      },
      sig = this.smGetSig(n, ["stun", "gom"], ATK.D.throwR * AT_S),
      safe = (x, z) => !T || !T.alive.some((m) => m !== n && m.type !== "praetor" && At(m.x - x, m.z - z) < ATK.D.r * AT_S * 0.5);
    if (sig && At(sig.x - n.x, sig.z - n.z) > 10 && cnt(sig.x, sig.z) >= 3 && safe(sig.x, sig.z)) {
      this.atStart(n, "D", { at: [sig.x, sig.z] });
      return !0;
    }
    let best = null,
      bc = 0;
    for (let m of foes) {
      let d = dist(m);
      if (d > ATK.D.throwR * AT_S || d < 10 || m.alt > 5) continue;
      let c = cnt(m.x, m.z);
      c > bc && safe(m.x, m.z) && ((bc = c), (best = m));
    }
    if (best && bc >= 5) {
      this.atStart(n, "D", { at: [best.x, best.z] });
      return !0;
    }
  }
  /* A Đột Kích: chạy lên 6 ô vừa chạy vừa bắn, chỉ khi ô đội hình đã ở phía trước theo hướng mục tiêu
     (đồng đội đã tiến lên) và đường chạy trống, để sau cú chạy ATLAS vẫn ở đúng vị trí */
  if (p.cd.A <= 0 && (slot || (T && T.one && dn > 34 && At(n.post[0] - n.x, n.post[1] - n.z) < 12)) && !(T && T.mode === "rut")) {
    let ahead = (m) => {
        let l = At(m.x - n.x, m.z - n.z) || 1,
          ux = (m.x - n.x) / l,
          uz = (m.z - n.z) / l;
        return (!slot || (slot[0] - n.x) * ux + (slot[1] - n.z) * uz > ATK.A.run * AT_S * 0.6) && this.smClear(n.x, n.z, n.x + ux * ATK.A.run * AT_S, n.z + uz * ATK.A.run * AT_S) ? [ux, uz] : null;
      },
      tg = foes.find((m) => (Nt[m.type].special || Nt[m.type].fly) && dist(m) < R + ATK.A.run * AT_S && ahead(m)) || (dn < R && ahead(near) ? near : null),
      dir = tg && ahead(tg);
    if (tg && dir) {
      this.atStart(n, "A", { tg, dir });
      return !0;
    }
  }
  /* vị trí: giữ ô sau lưng Praetor (dịch ngang tối đa 14 để có đường bắn), quái áp sát thì lùi về phía sau đội hình */
  let tg = this.atPick(n, foes),
    home = slot || n.post;
  let hold = T && (T.mode === "vong" || T.mode === "rut");
  if (dn < 22 && T && T.fx && !hold) {
    /* quái áp sát: lùi tối đa 12 về phía sau ô của mình, vẫn trong đội hình */
    let q = this.map.nearestOk(home[0] - T.fx * 12, home[1] - T.fz * 12, 0, 10) || home;
    go(q[0], q[1], 0.9);
  } else {
    let goal = home;
    if (!tg && T && T.fx) {
      /* không có đường bắn: thử dịch ngang trong ô */
      let rx = T.fz,
        rz = -T.fx;
      for (let k of [8, -8, 14, -14]) {
        let q = this.map.nearestOk(home[0] + rx * k, home[1] + rz * k, 0, 8);
        if (q && foes.some((m) => dist(m) <= R && this.smLos({ x: q[0], z: q[1] }, m))) {
          goal = q;
          break;
        }
      }
    }
    let gd = At(goal[0] - n.x, goal[1] - n.z);
    if (gd > (tg && !hold ? 6 : 3)) {
      let dir = go(goal[0], goal[1], gd > 20 ? 1.3 : 1);
      if (gd > 25 || !tg) {
        dir && (n.yaw = n.aim = Zn(n.yaw, Math.atan2(dir[0], dir[1]), dt * 10));
        return !0;
      }
    }
  }
  if (tg) {
    n.yaw = n.aim = Zn(n.yaw, Math.atan2(tg.x - n.x, tg.z - n.z), dt * 12);
    if (n.cd <= 0) {
      n.cd = i.rof;
      this.atShoot(n, tg, 1);
    }
  }
  return !0;
};
