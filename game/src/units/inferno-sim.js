/**
 * Inferno: phần mô phỏng (gắn thêm vào lớp trận đấu Ki). Sát thương tính mỗi nhịp 3 khung (0,1 giây) trong cửa sổ khung
 * của từng chiêu, xét hình nón lửa từ đúng đầu nòng trái/phải theo tư thế của hoạt ảnh. Hai nòng cùng trúng một quái
 * thì nhân hệ số ov. Hiệu ứng làm mới thời gian, không cộng dồn.
 *  A Song Diệm: vừa đi vừa phun luân phiên 6 đợt, thiêu đốt 25% công mỗi giây trong 2 giây.
 *  S Hỏa Tốc: khóa hướng, chạy nhanh và phun cả hai nòng, làm chậm quái 25% trong 1 giây.
 *  D Lốc Lửa: xoay toàn thân phun hai phía, quái nhỏ khựng 0,6 giây ở lần trúng đầu tiên.
 *  F Phần Thành: ba giai đoạn, quái trúng nhận thêm 20% sát thương trong 3 giây; đứng yên, hở hai sườn.
 * Giữa các chiêu: phun thường một cặp trái/phải (12% công mỗi nhịp).
 * Vai trong tổ hợp: giữ ô cánh sườn của đội hình, chỉ tiến ra tối đa 14 đơn vị để phun lửa rồi quay về ô; chỉ đánh quái
 * trong vùng quanh ô (ưu tiên cụm đang vây Praetor/đồng đội); Hỏa Tốc chỉ dùng lao ngắn cứu đồng đội ở gần hoặc thoát vây
 * về phía đội; Praetor húc choáng cụm cạnh mình thì xoay Lốc Lửa; Phần Thành lên tiêu điểm ngay trước Xuyên Tuyến của ATLAS.
 */
/* Inferno chỉ được rời ô đội hình tối đa chừng này (đơn vị bản đồ) để phun lửa */
const INF_LEASH = 14;
Ki.prototype.infInit = function (n) {
  n.inf = { act: null, t: 0, next: 0, cd: { A: 2, S: 5, D: 4, F: 8 }, burn: new Map(), slow: new Map(), vm: 0, dir: null, marked: null, fireT: 0 };
  return n.inf;
};
Ki.prototype.infAtk = function (n) {
  return ee[n.type].dmg * this.mul(n.type, "dmg");
};
/* quái nằm trong hình nón lửa của một nòng tại khung f */
Ki.prototype.infCone = function (n, clip, f, side, rangeT, deg) {
  let T = INFA && INFA.muz[clip],
    R = rangeT * INF_S,
    half = (deg * Math.PI) / 360,
    mx,
    mz,
    dx,
    dz;
  if (T) {
    let k = Math.min(f, T.length / 10 - 1) * 10 + (side === "L" ? 0 : 5),
      c = Math.cos(n.yaw),
      s = Math.sin(n.yaw),
      lx = T[k] * INF_S,
      lz = T[k + 2] * INF_S;
    mx = n.x + lx * c + lz * s;
    mz = n.z - lx * s + lz * c;
    dx = T[k + 3] * c + T[k + 4] * s;
    dz = -T[k + 3] * s + T[k + 4] * c;
  } else {
    let a = n.yaw + (side === "L" ? 0.2 : -0.2);
    dx = Math.sin(a);
    dz = Math.cos(a);
    mx = n.x + dx * 6;
    mz = n.z + dz * 6;
  }
  let out = [];
  this.mhash.each(mx, mz, R + 20, (m) => {
    if (m.hp <= 0 || m.under || m.alt > 5) return;
    let rx = m.x - mx,
      rz = m.z - mz,
      d = At(rx, rz);
    if (d - m.r > R) return;
    if (d > m.r) {
      let a = Math.acos(Math.max(-1, Math.min(1, (rx * dx + rz * dz) / d)));
      if (a > half + Math.atan2(m.r, d)) return;
    }
    out.push(m);
  });
  return out;
};
/* chạy các nhịp sát thương từ khung p.next tới khung hiện tại */
Ki.prototype.infTicks = function (n, K, win, f0 = 0) {
  let p = n.inf,
    cap = Math.floor(p.t * 30 + 1e-6) + f0,
    atk = this.infAtk(n);
  for (; p.next <= cap; p.next += 3) {
    let f = p.next,
      hits = new Map();
    for (let [a, b, hands] of win) {
      if (f < a || f > b) continue;
      for (let h of hands) for (let m of this.infCone(n, K.clip, f, h, K.range, K.cone)) hits.set(m, (hits.get(m) || 0) + 1);
    }
    for (let [m, c] of hits) {
      this.damage(m, atk * K.pct * (c > 1 ? K.ov || 1 : 1), { src: n, direct: !0 });
      if (K.burn) p.burn.set(m, this.time + K.burnT);
      if (K.slow) {
        m.slowK = 1 - K.slow;
        p.slow.set(m, this.time + K.slowT);
      }
      if (K.stagger && !p.marked.has(m)) {
        let N = Nt[m.type];
        N.big || N.boss || N.titan || N.special || (m.stunU = Math.max(m.stunU || 0, this.time + K.stagger));
      }
      if (K.armor) {
        m.vulnK = m.vulnT > this.time ? Math.max(m.vulnK || 0, K.armor) : K.armor;
        m.vulnT = this.time + K.armorT;
      }
      p.marked.add(m);
    }
    if (hits.size && this.time - p.fireT > 0.45) {
      p.fireT = this.time;
      this.events.push({ k: "inf_fire", x: n.x, z: n.z });
    }
  }
};
Ki.prototype.infStart = function (n, k, dir) {
  let p = n.inf;
  p.act = k;
  p.t = 0;
  p.next = k === "B" ? INFK.basic.f0 : 0;
  p.marked = new Set();
  k !== "B" && (p.cd[k] = INFK[k].cd);
  p.dir = dir || [Math.sin(n.yaw), Math.cos(n.yaw)];
  k !== "B" && this.events.push({ k: "inf_cast", s: k, x: n.x, z: n.z, id: n.id });
};
Ki.prototype.stepInferno = function (n, i, dt, o) {
  let p = n.inf || this.infInit(n);
  for (let k in p.cd) p.cd[k] > 0 && (p.cd[k] -= dt);
  /* thiêu đốt và làm chậm đang có */
  let burnD = 0.25 * this.infAtk(n);
  for (let [m, u] of p.burn) m.hp > 0 && this.time < u ? this.damage(m, burnD * dt, { src: n }) : p.burn.delete(m);
  for (let [m, u] of p.slow) if (this.time >= u || m.hp <= 0) (m.slowK === 1 - INFK.S.slow && (m.slowK = 1), p.slow.delete(m));
  if (n.state === "move" && !this.smRedirect(n)) {
    p.act = null;
    p.vm = i.speed;
    return !1;
  }
  let foes = this.prFoes(n, INFK.sense).filter((m) => this.smOk(n, m)),
    dist = (m) => At(m.x - n.x, m.z - n.z) - m.r,
    near = foes.length ? foes.reduce((a, b) => (dist(b) < dist(a) ? b : a)) : null,
    face = (m, k) => m && (n.yaw = n.aim = Zn(n.yaw, Math.atan2(m.x - n.x, m.z - n.z), dt * k));
  p.vm = 0;
  if (p.act) {
    if (o) {
      p.act = null;
      return !0;
    }
    p.t += dt;
    let k = p.act,
      K = INFK[k === "B" ? "basic" : k];
    if (k === "B") {
      if (!near || dist(near) > INFK.basic.range * INF_S + 4) {
        p.act = null;
        return !0;
      }
      face(near, 4);
      this.infTicks(n, K, [[4, 18, "L"], [19, 33, "R"]], K.f0);
      p.t * 30 >= K.f1 - K.f0 && (p.act = null);
      return !0;
    }
    if (k === "A") {
      face(near, 2.5);
      let sl = this.smSlot(n);
      if (near && dist(near) > K.range * INF_S * 0.5 && (!sl || At(sl[0] - n.x, sl[1] - n.z) < INF_LEASH * 0.6)) {
        let w = i.speed * K.walk * this.mul(n.type, "spd");
        this.moveSmart(n, [Math.sin(n.yaw), Math.cos(n.yaw)], w * dt);
        p.vm = w;
      }
    } else if (k === "S") {
      let x0 = n.x,
        z0 = n.z,
        st = i.speed * K.run * this.mul(n.type, "spd") * dt;
      n.yaw = n.aim = Math.atan2(p.dir[0], p.dir[1]);
      this.moveSmart(n, p.dir, st);
      p.vm = At(n.x - x0, n.z - z0) / dt;
      i.crush && this.crush(n.x, n.z, i.crush);
      p.t > 0.2 && p.vm < st / dt * 0.3 && (p.dir = [0, 0]);
      let sl = this.smSlot(n);
      sl && At(sl[0] - n.x, sl[1] - n.z) > 50 && (p.dir = [0, 0]);
    }
    this.infTicks(n, K, K.win);
    let dur = INFA && INFA.act[K.clip] ? INFA.act[K.clip].getClip().duration : 3;
    p.t >= dur && (p.act = null);
    return !0;
  }
  if (o) return !0;
  let T = this.smBrain(n),
    slot = this.smSlot(n),
    home = slot || n.post,
    hd = (m) => At(m.x - home[0], m.z - home[1]),
    reach = INFK.A.range * INF_S,
    mine = foes.filter((m) => hd(m) - m.r < reach + INF_LEASH),
    P = T && T.P,
    A = T && T.A;
  if (!slot && T && T.alive && T.alive.length > 1) mine = foes; /* Inferno đang dẫn đội */
  if (!mine.length) {
    /* không có quái trong vùng của mình: giữ ô đội hình (nhìn về phía quái nếu đội đang giao chiến) */
    let look = T && T.mode !== "hanh_quan" && near ? near : null;
    if (slot) this.smKeep(n, i, dt, look);
    else if (At(n.post[0] - n.x, n.post[1] - n.z) > 12) {
      let d = At(n.post[0] - n.x, n.post[1] - n.z),
        sp = i.speed * this.mul(n.type, "spd") * (d > 25 && this.smCalm(n) ? SM_MARCH : 1),
        dir = this.smGo(n, n.post[0], n.post[1], sp * dt, dt);
      dir && ((n.yaw = n.aim = Zn(n.yaw, Math.atan2(dir[0], dir[1]), dt * 10)), (p.vm = sp));
    }
    return !0;
  }
  let mdist = (m) => dist(m),
    mnear = mine.reduce((a, b) => (mdist(b) < mdist(a) ? b : a)),
    dn = mdist(mnear),
    within = (R) => foes.filter((m) => dist(m) <= R).length,
    hv = mine.find((m) => {
      let N = Nt[m.type];
      return (N.special || N.boss || N.titan) && dist(m) <= INFK.F.range * INF_S;
    });
  /* rút lui: giữ ô (đi trước Praetor), chỉ phun khi bị đuổi kịp */
  if (T && T.mode === "rut") {
    if (dn <= reach * 0.85 && p.cd.A <= 0) {
      face(mnear, 1e3);
      this.infStart(n, "A");
      return !0;
    }
    this.smKeep(n, i, dt);
    return !0;
  }
  /* F Phần Thành: Boss/chỉ huy trong tầm; tiêu điểm của đội khi ATLAS sắp bắn Xuyên Tuyến (quái nhận thêm 20%); hoặc từ 10 quái */
  let foc = T && T.focus && T.focus.hp > 0 && dist(T.focus) <= INFK.F.range * INF_S ? T.focus : null,
    beam = A && A.at && (A.at.act === "F" || A.at.cd.F < 1.5);
  if (p.cd.F <= 0 && smBig(this, n) && ((foc && beam) || hv || within(INFK.F.range * INF_S) >= 10)) {
    face((foc && beam ? foc : hv) || mnear, 1e3);
    this.infStart(n, "F");
    smBigOn(this, n, INFA && INFA.act.F ? INFA.act[INFK.F.clip].getClip().duration : 3);
    return !0;
  }
  /* D Lốc Lửa: từ 5 quái quanh mình, hoặc Praetor vừa húc choáng cụm ngay cạnh; báo ATLAS ném lựu đạn vào cụm đang khựng */
  let sig = this.smGetSig(n, ["stun"], INFK.D.range * INF_S + 6);
  if (p.cd.D <= 0 && (within(INFK.D.range * INF_S) >= 5 || (sig && within(INFK.D.range * INF_S) >= 2))) {
    this.infStart(n, "D");
    this.smSig(n, "gom", n.x, n.z, 2);
    return !0;
  }
  /* S Hỏa Tốc (cú lao ngắn): cứu đồng đội bị vây ở gần, hoặc thoát vây khi yếu máu, luôn hướng về đội hình */
  if (p.cd.S <= 0) {
    let mate = this.smSurrounded(n, 26, 5),
      md = mate ? At(mate.x - n.x, mate.z - n.z) : 0,
      d = null;
    if (mate && md > 15 && md < 45 && this.smClear(n.x, n.z, mate.x, mate.z)) d = [(mate.x - n.x) / md, (mate.z - n.z) / md];
    else if (n.hp < n.max * 0.4 && within(25) >= 4 && slot) {
      let tx = P && P !== n ? P.x - (T.fx || 0) * 12 : slot[0],
        tz = P && P !== n ? P.z - (T.fz || 0) * 12 : slot[1],
        l = At(tx - n.x, tz - n.z);
      l > 12 && this.smClear(n.x, n.z, tx, tz) && (d = [(tx - n.x) / l, (tz - n.z) / l]);
    }
    if (d) {
      n.yaw = n.aim = Math.atan2(d[0], d[1]);
      this.infStart(n, "S", d);
      return !0;
    }
  }
  /* chọn cụm để đốt trong vùng của mình: đông quái, gần, ưu tiên quái đang vây Praetor hoặc đồng đội */
  let tg = mnear,
    bs = -1e9;
  for (let m of mine) {
    let c = 0;
    this.mhash.each(m.x, m.z, 18, (q) => q.hp > 0 && !q.under && At(q.x - m.x, q.z - m.z) < 18 && c++);
    let sc = c * 3 - dist(m) / 6;
    P && P !== n && At(m.x - P.x, m.z - P.z) < 35 && (sc += 6);
    T && T.peril && T.peril.q === m && (sc += 10);
    sc > bs && ((bs = sc), (tg = m));
  }
  /* A Song Diệm / phun thường khi quái đã trong tầm */
  if (p.cd.A <= 0 && dn <= reach + 4) {
    face(dist(tg) <= reach + 4 ? tg : mnear, 1e3);
    this.infStart(n, "A");
    return !0;
  }
  if (dn <= reach * 0.85) {
    face(mnear, 8);
    this.infStart(n, "B");
    return !0;
  }
  /* tiến ra khỏi ô một đoạn ngắn (tối đa INF_LEASH) để quái vào tầm lửa, rồi quay về ô */
  let l = At(tg.x - home[0], tg.z - home[1]) || 1,
    step = Math.min(INF_LEASH, Math.max(0, l - reach * 0.7)),
    gx = home[0] + ((tg.x - home[0]) / l) * step,
    gz = home[1] + ((tg.z - home[1]) / l) * step,
    q = this.map.nearestOk(gx, gz, 0, 15) || home,
    gd = At(q[0] - n.x, q[1] - n.z);
  if (gd > 2) {
    let sp = i.speed * this.mul(n.type, "spd") * (P && P !== n && P.xpU > this.time ? 1.6 : gd > 20 ? 1.2 : 1),
      dir = this.smGo(n, q[0], q[1], Math.min(gd, sp * dt), dt);
    dir && (p.vm = sp);
    i.crush && this.crush(n.x, n.z, i.crush);
  }
  face(tg, 8);
  return !0;
};
