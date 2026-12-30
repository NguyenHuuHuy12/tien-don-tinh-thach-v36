/**
 * Praetor: phần mô phỏng (gắn thêm vào lớp trận đấu Ki). Tự chọn kỹ năng:
 *  A Xung Phong Thiết Giáp: lao 12 ô bằng khiên, húc văng và làm choáng quái nhỏ, dừng khi gặp quái lớn/Boss, chém kết thúc.
 *  S Hoành Trảm Năng Lượng: chém 180° bán kính 5 ô, quái trúng mất 25% giáp 4 giây, mỗi quái chết giảm 0,3 giây hồi chiêu.
 *  D Xuyên Phá Lõi Giáp: đâm, xé, chém lên một mục tiêu (250% + 150% + 250%), xuyên 70% giáp, phá nửa khiên,
 *    ngắt chiêu đang vận, chỉ huy bầy đàn mất khả năng ra lệnh 3 giây.
 *  F Pháo Đài Di Động: 10 giây, giảm 90% sát thương phía trước (150°), khiên bền 150% máu tối đa,
 *    chặn đòn bắn của quái nhắm vào đồng đội phía sau trên bề ngang 7 ô; đi chậm 60%, không dùng kiếm.
 * Vai trong tổ hợp: dẫn đội. Đi chậm lại chờ khi đồng đội tụt khỏi ô đội hình; không đuổi quái xa quá 60 và không
 * xông lên khi đội chưa theo kịp (trừ khi quái áp sát ATLAS/Inferno thì lao tới chặn); Xung Phong chỉ nhắm quái trong
 * 45 và dừng ngay sau mục tiêu. Thế vòng tròn: đứng mũi tam giác, không rời vị trí. Thế rút lui: đi sau cùng, quay
 * mặt chắn quái, dựng Pháo Đài. Dựng Pháo Đài chắn trước ATLAS khi ATLAS nạp Xuyên Tuyến hoặc trước đồng đội yếu máu.
 * Di chuyển qua smGo/smChase (tìm đường quanh đá, đồi, công trình).
 * Sát thương chỉ tính tại khoảnh khắc lưỡi kiếm quét qua (khớp với hoạt ảnh trong praetor-render.js).
 */
/* khi đi trong tổ hợp: Xung Phong chỉ nhắm quái trong tầm này và dừng ngay sau mục tiêu */
const PRK_A_TEAM = 45;
Ki.prototype.prInit = function (n) {
  n.pr = { act: null, t: 0, cd: { A: 4, S: 2, D: 3, F: 6 }, swing: 0, fT: 0, shield: 0, tg: null, think: 0, hits: 0, vm: 0 };
  return n.pr;
};
/* kẻ địch Praetor với tới được (không đánh quái bay cao, quái độn thổ; ổ quái chỉ khi đứng sát) */
Ki.prototype.prFoes = function (n, R) {
  let out = [];
  this.mhash.each(n.x, n.z, R + 20, (m) => {
    let d = At(m.x - n.x, m.z - n.z) - m.r;
    m.hp > 0 && !m.under && !(m.alt > 5) && (!m.den || d < 40) && this.canSee(m) && d <= R && out.push(m);
  });
  return out;
};
Ki.prototype.prDmg = function (n, m, pct, o = {}) {
  let i = ee[n.type],
    d = i.dmg * this.mul(n.type, "dmg") * pct,
    res = Nt[m.type].resist;
  o.pierce && res && !(m.resist === 0) && (d *= (1 - (m.resist ?? res) * (1 - o.pierce)) / Math.max(0.05, 1 - (m.resist ?? res)));
  let a = this.damage(m, d, { src: n, direct: !0 });
  a > 0 && n.pr.hits++;
  return a;
};
/* quét kiếm: mọi quái trong cung (nửa góc half) bán kính R phía trước */
Ki.prototype.prSweep = function (n, R, half, pct, fn) {
  let kills = 0,
    hit = 0;
  for (let m of this.prFoes(n, R)) {
    let a = Math.atan2(m.x - n.x, m.z - n.z);
    if (Math.abs(uc(a - n.yaw)) > half && At(m.x - n.x, m.z - n.z) > m.r + n.r) continue;
    this.prDmg(n, m, pct) > 0 && (hit++, fn && fn(m), m.hp <= 0 && kills++);
  }
  return [hit, kills];
};
Ki.prototype.prFace = function (n, x, z, dt, k = 10) {
  n.yaw = Zn(n.yaw, Math.atan2(x - n.x, z - n.z), dt * k);
  n.aim = n.yaw;
};
Ki.prototype.prStart = function (n, k, tg) {
  /* đang lao tới mà ra đòn: người đâm vào cụm quái trước, kiếm theo sau */
  n.xpU > this.time && this.gtChamGan(n);
  let p = n.pr;
  p.act = k;
  p.t = 0;
  p.tg = tg || null;
  p.done = {};
  p.cd[k] = PRK[k].cd;
  p.hitSet = new Set();
  p.stunN = 0;
  p.sigd = 0;
  if (k === "A") {
    let d = tg ? Math.atan2(tg.x - n.x, tg.z - n.z) : n.yaw;
    p.dir = [Math.sin(d), Math.cos(d)];
    p.left = tg && n.team ? Math.min(PRK.A.dist, At(tg.x - n.x, tg.z - n.z) + 8) : PRK.A.dist;
  }
  if (k === "F") {
    p.act = null;
    smBigOn(this, n, PRK.F.dur);
    p.fT = PRK.F.dur;
    p.shield = PRK.F.hpK * n.max;
    p.shieldMax = p.shield;
  }
  this.events.push({ k: "pr_cast", s: k, x: n.x, z: n.z, yaw: n.yaw, id: n.id });
};
Ki.prototype.prEndShield = function (n, broke) {
  let p = n.pr;
  if (!(p.fT > 0)) return;
  p.fT = 0;
  p.shield = 0;
  this.events.push({ k: "pr_shield_end", x: n.x, z: n.z, broke: !!broke });
};
/* bước chạy của một kỹ năng; trả về true khi xong */
Ki.prototype.prAct = function (n, i, dt) {
  let p = n.pr,
    K = PRK[p.act],
    t0 = p.t;
  p.t += dt;
  let t = p.t,
    at = (x) => t0 < x && t >= x;
  if (p.act === "A") {
    let a0 = K.wind,
      a1 = K.wind + K.dash,
      a2 = a1 + K.stop;
    if (t < a0) return !1;
    if (t < a1 && p.left > 0) {
      let step = Math.min(p.left, (K.dist / K.dash) * dt),
        x0 = n.x,
        z0 = n.z;
      n.yaw = n.aim = Math.atan2(p.dir[0], p.dir[1]);
      this.moveSmart(n, p.dir, step);
      let moved = At(n.x - x0, n.z - z0);
      p.left -= step;
      p.vm = moved / dt;
      i.crush && this.crush(n.x, n.z, i.crush);
      for (let m of this.prFoes(n, n.r + K.w)) {
        if (p.hitSet.has(m.id)) continue;
        let rx = m.x - n.x,
          rz = m.z - n.z,
          al = rx * p.dir[0] + rz * p.dir[1];
        if (al < -m.r * 0.5) continue;
        p.hitSet.add(m.id);
        let N = Nt[m.type];
        if (N.big || N.boss || N.titan || N.special) {
          this.prDmg(n, m, 1);
          p.left = 0;
          p.t = a1;
          this.events.push({ k: "pr_bash", x: m.x, z: m.z, big: 1 });
          break;
        }
        this.prDmg(n, m, 1);
        let side = rx * p.dir[1] - rz * p.dir[0] >= 0 ? 1 : -1,
          kx = p.dir[0] * 0.6 + p.dir[1] * side * 0.8,
          kz = p.dir[1] * 0.6 - p.dir[0] * side * 0.8,
          kl = At(kx, kz) || 1,
          q = this.map.nearestOk(m.x + (kx / kl) * K.push, m.z + (kz / kl) * K.push);
        q && ((m.x = q[0]), (m.z = q[1]));
        m.stunU = Math.max(m.stunU || 0, this.time + K.stun);
        p.stunN = (p.stunN || 0) + 1;
        this.events.push({ k: "pr_bash", x: m.x, z: m.z, big: 0 });
      }
      if (moved < step * 0.3 && t > a0 + 0.1) {
        p.left = 0;
        p.t = a1;
      }
      return !1;
    }
    p.vm = 0;
    if (!p.sigd) {
      p.sigd = 1;
      (p.stunN || 0) >= 3 && this.smSig(n, "stun", n.x + p.dir[0] * 12, n.z + p.dir[1] * 12, K.stun);
    }
    if (t < a2) return !1;
    let ts = a2 + 0.35;
    if (t0 < ts && t >= ts) {
      let [h, k] = this.prSweep(n, 4 * PR_S, Math.PI / 2, 1.5);
      this.events.push({ k: "pr_slash", x: n.x, z: n.z, yaw: n.yaw, r: 4 * PR_S, hit: h });
    }
    return t >= a2 + K.slash;
  }
  if (p.act === "S") {
    if (at(K.hit)) {
      let [h, k] = this.prSweep(n, K.r, Math.PI / 2, K.pct, (m) => ((m.vulnK = m.vulnT > this.time ? Math.max(m.vulnK || 0, K.shred) : K.shred), (m.vulnT = this.time + K.shredT)));
      p.cd.S = Math.max(0, p.cd.S - Math.min(K.maxCut, k * K.perKill));
      this.events.push({ k: "pr_slash", x: n.x, z: n.z, yaw: n.yaw, r: K.r, hit: h, big: 1 });
    }
    return t >= K.dur;
  }
  if (p.act === "D") {
    let m = p.tg;
    m && m.hp > 0 && this.prFace(n, m.x, m.z, dt, 6);
    K.hits.forEach(([ht, pct], j) => {
      if (!at(ht) || !m || m.hp <= 0) return;
      if (At(m.x - n.x, m.z - n.z) - m.r > K.r + 6) return;
      if (j === 0) {
        m.shield > 0 && (m.shield *= 1 - K.shieldCut);
        m.cast && ((m.cast = null), this.events.push({ k: "pr_break", x: m.x, z: m.z }));
        Nt[m.type].special && (m.prMute = this.time + K.mute);
      }
      this.prDmg(n, m, pct, { pierce: K.pierce });
      this.events.push({ k: "pr_thrust", x: m.x, z: m.z, j, big: j !== 1 });
    });
    return t >= K.dur;
  }
  return !0;
};
Ki.prototype.stepPraetor = function (n, i, dt, o) {
  let p = n.pr || this.prInit(n);
  for (let k in p.cd) p.cd[k] > 0 && (p.cd[k] -= dt);
  p.swing > 0 && (p.swing -= dt);
  if (p.fT > 0) {
    p.fT -= dt;
    p.fT <= 0 && this.prEndShield(n, !1);
  }
  if (n.state === "move") {
    p.act = null;
    p.vm = i.speed;
    return !1;
  }
  if (p.act) {
    if (o) p.act = null;
    else {
      this.prAct(n, i, dt) && (p.act = null);
      return !0;
    }
  }
  p.vm = 0;
  if (o) return !0;
  let T = this.smBrain(n),
    foes = this.prFoes(n, n.still ? PRK.reach + 4 : PRK.sense).filter((m) => this.smOk(n, m)),
    pace = this.smPace(n),
    spd = i.speed * this.mul(n.type, "spd") * pace,
    walk = (x, z, k = 1) => {
      let sp = spd * k * (p.fT > 0 ? PRK.F.slow : 1),
        dir = this.smGo(n, x, z, sp * dt, dt);
      dir && (this.prFace(n, n.x + dir[0], n.z + dir[1], dt), (p.vm = sp), i.crush && this.crush(n.x, n.z, i.crush));
      return dir;
    },
    chase = (m, keep, k = 1) => {
      let sp = spd * k * (p.fT > 0 ? PRK.F.slow : this.gtXung(n, m, keep)),
        dir = this.smChase(n, m, keep, sp * dt, dt);
      dir && (this.prFace(n, n.x + dir[0], n.z + dir[1], dt), (p.vm = sp), i.crush && this.crush(n.x, n.z, i.crush));
      return dir;
    };
  /* đồng đội đang bị áp sát mà Praetor chưa thấy quái nào: chạy tới bảo vệ */
  if (!foes.length && T && T.peril && T.peril.q.hp > 0) foes = [T.peril.q];
  if (!foes.length) {
    let d = At(n.post[0] - n.x, n.post[1] - n.z);
    d > 12 && walk(n.post[0], n.post[1], d > 25 && this.smCalm(n) ? SM_MARCH : 1);
    return !0;
  }
  let dist = (m) => At(m.x - n.x, m.z - n.z) - m.r,
    near = foes.reduce((a, b) => (dist(b) < dist(a) ? b : a)),
    dn = dist(near),
    heavy = foes.filter((m) => {
      let N = Nt[m.type];
      return N.special || N.boss || N.titan || N.big;
    }),
    hv = heavy.length ? heavy.reduce((a, b) => (dist(b) < dist(a) ? b : a)) : null,
    within = (R) => foes.filter((m) => dist(m) <= R).length,
    A = T && T.A,
    I = T && T.I,
    peril = T && T.peril && T.peril.q.hp > 0 && this.smOk(n, T.peril.q) ? T.peril : null,
    weak = T && T.alive && T.alive.some((m) => m !== n && m.hp < m.max * 0.5 && At(m.x - n.x, m.z - n.z) < 60),
    nap = A && A.at && A.at.act === "F";
  let lag = T ? T.lag || 0 : 0,
    swing = (tg) => {
      if (dist(tg) > PRK.reach) return;
      this.prFace(n, tg.x, tg.z, dt, 12);
      if (n.cd <= 0 && Math.abs(uc(Math.atan2(tg.x - n.x, tg.z - n.z) - n.yaw)) < 0.5) {
        n.cd = i.rof;
        p.swing = i.rof;
        p.swingN = (p.swingN || 0) + 1;
        let [h] = this.prSweep(n, PRK.reach, PRK.arc, 1);
        h && this.events.push({ k: "pr_hit", x: tg.x, z: tg.z, id: n.id });
      }
    };
  /* thế rút lui: đi sau cùng về phía căn cứ, quay mặt chắn quái, dựng Pháo Đài nếu có */
  if (T && T.mode === "rut") {
    if (p.cd.F <= 0 && !(p.fT > 0) && within(60) >= 3) {
      this.prFace(n, near.x, near.z, 1);
      this.prStart(n, "F");
      return !0;
    }
    let tx = n.x + T.fx * 30,
      tz = n.z + T.fz * 30;
    lag < 30 && walk(tx, tz, 0.8);
    this.prFace(n, near.x, near.z, dt, 6);
    swing(near);
    return !0;
  }
  /* thế vòng tròn: đứng mũi tam giác hướng về phía đông quái nhất, không rời vị trí */
  if (T && T.mode === "vong" && T.ringC) {
    let rx = T.ringC[0] + T.fx * 11,
      rz = T.ringC[1] + T.fz * 11,
      q = this.map.nearestOk(rx, rz, 0, 15) || [n.x, n.z];
    if (p.cd.F <= 0 && !(p.fT > 0) && (within(40) >= 6 || n.hp < n.max * 0.5)) {
      this.prFace(n, T.ex, T.ez, 1);
      this.prStart(n, "F");
      return !0;
    }
    if (p.cd.D <= 0 && hv && dist(hv) <= PRK.D.r + 2) {
      T.focus = hv;
      T.focusT = this.time + 6;
      this.smSig(n, "pha", hv.x, hv.z, 3, hv);
      this.prStart(n, "D", hv);
      return !0;
    }
    if (!(p.fT > 0) && p.cd.S <= 0 && within(PRK.S.r) >= 3) {
      this.prFace(n, near.x, near.z, 1);
      this.prStart(n, "S");
      return !0;
    }
    At(q[0] - n.x, q[1] - n.z) > 4 ? walk(q[0], q[1]) : this.prFace(n, near.x, near.z, dt, 8);
    p.fT > 0 || swing(near);
    return !0;
  }
  /* F Pháo Đài: Boss/chỉ huy áp sát, bị đông quái vây, máu thấp; che cho ATLAS đang nạp Xuyên Tuyến; đồng đội yếu máu */
  if (
    p.cd.F <= 0 &&
    smBig(this, n) &&
    !(p.fT > 0) &&
    ((hv && dist(hv) < 110) ||
      within(70) >= 12 ||
      n.hp < n.max * 0.45 ||
      (nap && within(80) >= 4) ||
      (T && T.save && T.save !== n && At(T.save.x - n.x, T.save.z - n.z) < 70) ||
      (weak && within(60) >= 6))
  ) {
    let tg = hv && dist(hv) < 110 ? hv : near;
    this.prFace(n, tg.x, tg.z, 1);
    this.prStart(n, "F");
    return !0;
  }
  if (p.fT > 0) {
    /* giữ khiên: đứng chắn giữa nguồn đe dọa và đồng đội cần che (ATLAS đang nạp / người yếu máu), tiến chậm */
    let tg = hv && dist(hv) < 90 ? hv : near,
      cover = nap ? A : T && T.save && T.save !== n ? T.save : null;
    if (cover && At(cover.x - n.x, cover.z - n.z) > 26) {
      let l = At(tg.x - cover.x, tg.z - cover.z) || 1;
      walk(cover.x + ((tg.x - cover.x) / l) * 14, cover.z + ((tg.z - cover.z) / l) * 14);
    } else if (dist(tg) > PRK.reach + 6) chase(tg, PRK.reach + tg.r);
    this.prFace(n, tg.x, tg.z, dt, 4);
    return !0;
  }
  /* D Xuyên Phá: kết liễu quái lớn/Boss, báo cho đội dồn hỏa lực */
  if (p.cd.D <= 0 && hv && dist(hv) <= PRK.D.r + 2) {
    T && ((T.focus = hv), (T.focusT = this.time + 6));
    this.smSig(n, "pha", hv.x, hv.z, 3, hv);
    this.prStart(n, "D", hv);
    return !0;
  }
  /* A Xung Phong: ưu tiên lao vào đám quái đang áp sát đồng đội, rồi chỉ huy, rồi cụm đông; đường lao phải thông */
  if (p.cd.A <= 0) {
    let ok = (m) => lag < 20 && dist(m) > 20 && dist(m) < PRK_A_TEAM && this.smClear(n.x, n.z, m.x, m.z),
      cand = peril && ok(peril.q) ? peril.q : hv && ok(hv) ? hv : null;
    if (!cand) {
      let best = 0;
      for (let m of foes) {
        if (!ok(m)) continue;
        let c = 0;
        this.mhash.each(m.x, m.z, 22, (q) => q.hp > 0 && !q.under && At(q.x - m.x, q.z - m.z) < 22 && c++);
        c > best && ((best = c), (cand = c >= 4 ? m : cand));
      }
    }
    if (cand) {
      this.prFace(n, cand.x, cand.z, 1);
      this.prStart(n, "A", cand);
      return !0;
    }
  }
  /* S Hoành Trảm: từ 3 quái trong bán kính */
  if (p.cd.S <= 0 && within(PRK.S.r) >= 3) {
    let cx = 0,
      cz = 0,
      c = 0;
    for (let m of foes) dist(m) <= PRK.S.r && ((cx += m.x), (cz += m.z), c++);
    this.prFace(n, cx / c, cz / c, 1);
    this.prStart(n, "S");
    return !0;
  }
  /* mục tiêu: quái đang áp sát đồng đội > quái lớn gần > quái gần nhất.
     Không đuổi quá xa đội: mục tiêu cách tâm đồng đội quá 90 thì quay về chắn trước đội. */
  let tg = peril && dist(peril.q) < 90 ? peril.q : hv && dist(hv) < dn + 30 ? hv : near,
    d = dist(tg);
  if (T && T.alive && T.alive.length > 1 && !peril) {
    let mates = T.alive.filter((m) => m !== n),
      mx = mates.reduce((a, m) => a + m.x, 0) / mates.length,
      mz = mates.reduce((a, m) => a + m.z, 0) / mates.length;
    if (At(tg.x - mx, tg.z - mz) > 90 && At(n.x - mx, n.z - mz) > 40) {
      walk(mx + T.fx * 22, mz + T.fz * 22);
      return !0;
    }
  }
  if (d > PRK.reach) {
    /* đồng đội còn tụt khỏi ô (trừ khi có người bị áp sát) hoặc quái ở quá xa: đứng chờ, quay mặt về quái */
    let busy = (A && A.at && (A.at.act === "D" || A.at.act === "F")) || (I && I.inf && I.inf.act === "F");
    if (T && T.alive && T.alive.length > 1 && !peril && (lag > 20 || busy)) {
      this.prFace(n, tg.x, tg.z, dt, 6);
      return !0;
    }
    /* quái còn xa: cả đội tiến chậm theo đường tìm được để giữ đội hình */
    if (T && T.alive && T.alive.length > 1 && d > 60) {
      chase(tg, PRK.reach + tg.r - 1, 0.75);
      return !0;
    }
    chase(tg, PRK.reach + tg.r - 1);
    return !0;
  }
  this.prFace(n, tg.x, tg.z, dt, 12);
  if (n.cd <= 0 && Math.abs(uc(Math.atan2(tg.x - n.x, tg.z - n.z) - n.yaw)) < 0.5) {
    n.cd = i.rof;
    p.swing = i.rof;
    p.swingN = (p.swingN || 0) + 1;
    let [h] = this.prSweep(n, PRK.reach, PRK.arc, 1);
    h && this.events.push({ k: "pr_hit", x: tg.x, z: tg.z, id: n.id });
  }
  return !0;
};
/* giảm sát thương cho Praetor: khiên F (90% phía trước, có độ bền) và lúc lao A (80% phía trước) */
Ki.prototype.prHurt = function (t, e) {
  let p = t.pr,
    f = this.atkFrom;
  if (!p || !f || f.under || f === t) return e;
  let front = Math.abs(uc(Math.atan2(f.x - t.x, f.z - t.z) - t.yaw)) <= PRK.F.half;
  if (!front) return e;
  if (p.fT > 0 && p.shield > 0) {
    let b = e * PRK.F.red;
    p.shield -= b;
    p.shield <= 0 && this.prEndShield(t, !0);
    return e - b;
  }
  if (p.act === "A" && p.t >= PRK.A.wind && p.t < PRK.A.wind + PRK.A.dash) return e * (1 - PRK.A.front);
  return e;
};
/* khiên F chặn đòn đánh vùng của quái nhắm vào điểm phía sau tường chắn; trả về true nếu bị chặn */
Ki.prototype.prBlock = function (src, x, z, dmg) {
  if (!src) return !1;
  for (let n of this.defs) {
    let p = n.pr;
    if (!p || !(p.fT > 0) || n.hp <= 0) continue;
    let fx = Math.sin(n.yaw),
      fz = Math.cos(n.yaw),
      sa = (src.x - n.x) * fx + (src.z - n.z) * fz,
      ia = (x - n.x) * fx + (z - n.z) * fz,
      il = Math.abs((x - n.x) * fz - (z - n.z) * fx);
    if (sa > n.r + 4 && ia < n.r + 2 && il <= PRK.F.width / 2 && !src.under) {
      p.shield -= dmg * PRK.F.red;
      this.events.push({ k: "pr_block", x: n.x + fx * (n.r + 6), z: n.z + fz * (n.r + 6) });
      p.shield <= 0 && this.prEndShield(n, !0);
      return !0;
    }
  }
  return !1;
};
