/**
 * Titan T-36 Light (titan36): Titan sáu chân hạng nhẹ, cứu viện nhanh, săn chỉ huy bầy đàn, đánh sườn rồi rút.
 * Số liệu đọc từ T36_CFG (sinh từ assets/mo_hinh/T36_Config.json), mốc sự kiện chiêu đọc từ T36_CFG.animations (một nguồn).
 * Mọi chiêu do trí tuệ chiến đấu tự dùng (người chơi không điều khiển chiêu).
 * Lịch bắn thường đếm bằng đồng hồ vũ khí (thời gian tích lũy) nên không phụ thuộc FPS; chiêu xử lý mọi mốc
 * thỏa (thời gian trước < mốc ≤ thời gian mới) trong mỗi bước, khóa chống trùng theo mã lần thi triển + chỉ số sự kiện.
 * Chân: 6 chân R0 R1 R2 L0 L1 L2 (mô hình: +X là bên trái), mỗi chân 12.000 độ bền.
 */
const T6C = T36_CFG;
const T6W = T6C.weapons,
  T6P = T6C.passives,
  T6K = T6C.skills,
  T6A = T6C.animations;
/* tỷ lệ mô hình: chiều cao giáp ở tư thế nghỉ = 65% chiều cao T35 (đo trên giáp, bỏ đạn và FX); 2,0 = chiều cao giáp T36 trong GLB */
const T6_H = T6C.stats.heightVsT35 * ee.titan.h * 1.5;
const T6_S = T6_H / 2.0;
const T6_LEGS = ["R0", "R1", "R2", "L0", "L1", "L2"];
/* điểm mô hình (gốc ở mặt đất giữa thân, +Z trước, +X trái), lấy từ tư thế nghỉ của GLB: [x, cao, z] */
const T6_PT = {
  Cannon_R: [-0.472, 1.058, 0.806],
  Cannon_L: [0.472, 1.058, 0.806],
  Flak_R: [-0.543, 1.49, 0.224],
  Flak_L: [0.543, 1.49, 0.224],
  Heavy_AA: [0, 1.73, 0.089],
  Launcher_R: [-0.299, 1.599, -0.221],
  Launcher_L: [0.299, 1.599, -0.221],
  Chassis: [0, 0.68, -0.055],
};
const T6_FOOT = { R0: [-0.714, 0, 0.543], R1: [-0.849, 0, -0.058], R2: [-0.714, 0, -0.657], L0: [0.714, 0, 0.543], L1: [0.849, 0, -0.058], L2: [0.714, 0, -0.657] };
/* đường cong lấy từ GLB: nội suy tuyến tính */
function t6Curve(c, t) {
  if (!c || !c.length) return null;
  if (t <= c[0][0]) return c[0];
  for (let i = 1; i < c.length; i++)
    if (c[i][0] >= t) {
      let a = c[i - 1],
        b = c[i],
        k = (t - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return a.map((v, j) => v + (b[j] - v) * k);
    }
  return c[c.length - 1];
}
var t6Yaw = (clip, t) => (t6Curve(T6C.curves.yaw[clip], t) || [0, 0])[1];
var t6Root = (clip, t) => t6Curve(T6C.curves.root[clip], t) || [0, 0, 0];
var t6Is = (d) => d && d.type === "titan36";
Ki.prototype.t6Init = function (n) {
  n.t6 = {
    cd: { Q: 3, W: 5, E: 4, F: 6, R: 15 },
    act: null,
    /* đã bỏ cơ chế chân hỏng: không có độ bền chân, sáu chân luôn hoạt động */
    legs: [],
    mark: null,
    buf: { kill: 0, leap: 0 },
    twin: { acc: 0, n: 0, tg: null, rt: 0 },
    hunt: { cd: 1 },
    flak: [{ cd: 0 }, { cd: 0.05 }],
    sam: { cd: 4, left: 0, gap: 0, side: 0 },
    dodge: { cd: 0, on: !0, act: null },
    walkPh: 0,
    lx: n.x,
    lz: n.z,
    high: { on: !1, t: 0 },
    proj: [],
    stat: { twin: 0, hunt: 0, flak: 0, sam: 0, Q: 0, W: 0, Wsh: 0, E: 0, Em: 0, Eflak: 0, F: 0, R: 0, Rflak: 0, Rms: 0, Rpulse: 0, dodge: 0, marks: 0, kills: 0, log: [] },
    moved: 0,
    aimT: 0,
  };
  n.spdK = 1;
  return n.t6;
};
Ki.prototype.t6Pt = function (n, p, yaw = n.yaw) {
  let c = Math.cos(yaw),
    s = Math.sin(yaw),
    lx = p[0] * T6_S,
    lz = p[2] * T6_S;
  return [n.x + lx * c + lz * s, p[1] * T6_S, n.z - lx * s + lz * c];
};
var t6Broken = (T) => T.legs.reduce((a, l) => a + (l.off ? 1 : 0), 0);
/* thưởng tốc độ bắn cộng trên tốc độ cơ bản, chỉ cho bắn thường */
Ki.prototype.t6Rof = function (n) {
  let T = n.t6,
    k = 1;
  T.high.on && (k += T6P.spider.highGroundFireRate - 1);
  T.buf.kill > this.time && (k += T6P.mark.killFireRate - 1);
  T.buf.leap > this.time && (k += T6K.F.fireRate - 1);
  return k;
};
var t6Rng = (n) => (n.t6.high.on ? T6P.spider.highGroundRange : 1);
/* sát thương có giảm giáp của W (trên giáp gốc) rồi mới xuyên giáp riêng; thưởng 25% lên chỉ huy đã đánh dấu */
Ki.prototype.t6Hit = function (n, m, dmg, ign = 0, o = {}) {
  if (!(m.hp > 0)) return 0;
  let N = Nt[m.type],
    res0 = N.resist ? (m.resist ?? N.resist) : 0,
    sh = m.t6ShT > this.time ? m.t6Sh || 0 : 0,
    res = res0 * (1 - sh) * (1 - ign),
    k = res0 ? (1 - res) / Math.max(0.05, 1 - res0) : 1;
  n.t6 && n.t6.mark === m && (k *= T6P.mark.damage);
  let g = this.damage(m, dmg * k, { src: n, ...o });
  m.hp <= 0 && this.t6Killed(n, m);
  return g;
};
Ki.prototype.t6Killed = function (n, m) {
  let T = n.t6;
  if (!T) return;
  T.stat.kills++;
  if (T.mark !== m || m.t6Dead) return;
  /* đúng một lần sự kiện chết chỉ huy cho cả trận (dù nhiều Titan cùng bắn) */
  m.t6Dead = 1;
  T.mark = null;
  for (let k of T6P.mark.affected) T.cd[k] > 0 && (T.cd[k] *= T6P.mark.remainingCooldownFactor);
  T.buf.kill = this.time + T6P.mark.duration;
  let R = Nt[m.type].command || 45;
  this.mhash.each(m.x, m.z, R + 10, (q) => {
    q !== m && q.hp > 0 && ttNormal(q) && At(q.x - m.x, q.z - m.z) <= R && (q.stunU = Math.max(q.stunU || 0, this.time + T6P.mark.swarmStun));
  });
  T.stat.log.push(["mark_kill", m.type, Math.round(this.time * 100) / 100]);
  this.events.push({ k: "t6_markdead", x: m.x, z: m.z, r: R });
};
/* đạn pháo: bay thẳng theo hướng nòng lúc bắn, xuyên tối đa N mục tiêu (tính cả mục tiêu đầu), nổ bán kính r ở cuối;
   mỗi mục tiêu chỉ nhận sát thương một lần mỗi viên */
Ki.prototype.t6Shell = function (n, from, a, o) {
  let p = ttProj();
  Object.assign(p, { k: "sh", x: from[0], z: from[2], y: from[1], dx: Math.sin(a), dz: Math.cos(a), go: 0, len: o.range, n: 0, hits: new Set(), sp: 230 }, o);
  n.t6.proj.push(p);
  this.events.push({ k: "t6_fire", x: from[0], z: from[2], y: from[1], a, big: o.big || 0 });
  return p;
};
/* đạn W trúng: giảm giáp sau khi đã tính sát thương của viên này. S = những con đã bị loạt này giảm giáp (hai viên một loạt chỉ tính một lần) */
Ki.prototype.t6Shred = function (S, m) {
  if (S.has(m)) return;
  S.add(m);
  let cur = m.t6ShT > this.time ? m.t6Sh || 0 : 0;
  m.t6Sh = Math.min(T6K.W.maxShred, cur + T6K.W.perPairShred);
  m.t6ShT = this.time + T6K.W.shredSeconds;
};
Ki.prototype.t6ShellStep = function (n, p, dt) {
  let st = Math.min(p.sp * dt, p.len - p.go),
    x0 = p.x,
    z0 = p.z;
  p.go += st;
  p.x += p.dx * st;
  p.z += p.dz * st;
  this.mhash.each((x0 + p.x) / 2, (z0 + p.z) / 2, st / 2 + 16, (m) => {
    if (p.n >= p.pierce || m.hp <= 0 || m.under || ttAir(m) || p.hits.has(m)) return;
    let rx = m.x - x0,
      rz = m.z - z0,
      al = rx * p.dx + rz * p.dz;
    if (al < -m.r || al > st + m.r || Math.abs(rx * p.dz - rz * p.dx) > m.r + 1.2) return;
    p.hits.add(m);
    p.n++;
    this.t6Hit(n, m, p.dmg, p.ign);
    p.shred && this.t6Shred(p.shred, m);
  });
  if (p.go >= p.len - 0.01 || p.n >= p.pierce) {
    if (p.r > 0)
      for (let m of this.ttScan({ x: p.x, z: p.z }, p.r)) {
        if (p.hits.has(m) || ttAir(m) || At(m.x - p.x, m.z - p.z) - m.r * 0.5 > p.r) continue;
        p.hits.add(m);
        this.t6Hit(n, m, p.dmg, p.ign);
        p.shred && this.t6Shred(p.shred, m);
      }
    this.events.push({ k: "t6_boom", x: p.x, z: p.z, r: p.r || 2, big: p.big || 0 });
    return !0;
  }
  return !1;
};
/* tên lửa tự dẫn; p.burst: E nổ trên không sau thời gian của mốc airburst (cùng mã quả: chỉ nổ một lần) */
Ki.prototype.t6Missile = function (n, node, tg, dmg, r, burst = 0, ground = 1) {
  let p = ttProj(),
    a = this.t6Pt(n, T6_PT[node], n.aim),
    side = node.endsWith("_L") ? 1 : -1;
  Object.assign(p, {
    k: "ms",
    x: a[0],
    z: a[2],
    y: this.terrain.at(n.x, n.z) + a[1],
    vx: Math.sin(n.aim) * 12 + Math.cos(n.aim) * side * 14,
    vz: Math.cos(n.aim) * 12 - Math.sin(n.aim) * side * 14,
    vy: 50,
    t: 0,
    tg,
    lx: tg ? tg.x : n.x + Math.sin(n.aim) * 50,
    lz: tg ? tg.z : n.z + Math.cos(n.aim) * 50,
    ly: 0,
    dmg: dmg * ground,
    r,
    burst,
    id: (this.t6CastN = (this.t6CastN || 0) + 1),
  });
  n.t6.proj.push(p);
  this.events.push({ k: "t6_launch", x: a[0], z: a[2], id: n.id });
  return p;
};
Ki.prototype.t6MsStep = function (n, p, dt, foes) {
  p.t += dt;
  if (p.tg && !(p.tg.hp > 0)) p.tg = this.t6Pick(n, foes, "sam", p.x, p.z, 50);
  if (p.tg) {
    p.lx = p.tg.x;
    p.lz = p.tg.z;
    p.ly = this.terrain.at(p.tg.x, p.tg.z) + (ttAir(p.tg) ? p.tg.alt : 0) + Nt[p.tg.type].h * 0.4;
  } else p.ly || (p.ly = this.terrain.at(p.lx, p.lz));
  let dx = p.lx - p.x,
    dy = p.ly - p.y,
    dz = p.lz - p.z,
    d = Math.hypot(dx, dy, dz) || 1,
    sp = Math.min(150, 90 * (0.6 + p.t)),
    k = p.t < 0.3 ? 0 : Math.min(1, dt * (2 + p.t * 5));
  p.vx += ((dx / d) * sp - p.vx) * k;
  p.vy += ((dy / d) * sp - p.vy) * k;
  p.vz += ((dz / d) * sp - p.vz) * k;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.z += p.vz * dt;
  let g = this.terrain.at(p.x, p.z),
    hit = (p.t > 0.25 && d < (p.tg ? p.tg.r + 2 : 3)) || p.y <= g + 0.5 || p.t > 7 || (p.burst && p.t >= p.burst);
  if (!hit || p.done) return !!p.done;
  p.done = 1;
  let hy = p.tg && ttAir(p.tg) ? p.y - g : Math.max(0, p.y - g);
  this.mhash.each(p.x, p.z, p.r + 16, (m) => {
    if (m.hp <= 0 || m.under || At(m.x - p.x, m.z - p.z) - m.r * 0.5 > p.r) return;
    if (Math.abs((ttAir(m) ? m.alt : 0) - hy) > p.r + 8) return;
    this.t6Hit(n, m, p.dmg, 0);
    p.slow && ttAir(m) && ttNormal(m) && this.ttSlow(n, m, p.slow, T6K.E.slowSeconds);
  });
  this.events.push({ k: "t6_mboom", x: p.x, z: p.z, y: p.y, r: p.r, air: hy > 4 ? 1 : 0 });
  return !0;
};
/* chọn mục tiêu theo vũ khí */
Ki.prototype.t6Pick = function (n, foes, w, x = n.x, z = n.z, R = 60, used) {
  let T = n.t6,
    best = null,
    bs = -1e9;
  for (let m of foes) {
    let d = At(m.x - x, m.z - z) - m.r;
    if (d > R) continue;
    let N = Nt[m.type],
      air = ttAir(m),
      s = -d;
    if (w === "twin") {
      if (air) continue;
      s += (T.mark === m ? 5e3 : 0) + (N.special ? 2e3 : 0) + (m.r >= 3 && m.r <= 9 ? 800 : 0) + (N.boss ? 300 : 0);
    } else if (w === "hunt") s += (N.command ? 5e3 : 0) + (N.spit || m.type === "coc" ? 3e3 : 0) + (m.type === "s09" ? 3e3 : 0) + (N.boss ? 1500 : 0) + (N.special ? 1e3 : 0) + m.hp / 1e4;
    else if (w === "sam") s += (m.type === "s09" ? 4e3 : 0) + (N.spit || m.type === "coc" ? 3e3 : 0) + (air ? 2500 : 0) + (N.command ? 1e3 : 0);
    else if (w === "air") {
      if (!air) continue;
      s += (m.type === "spore" ? 500 : 0) + (N.special ? 300 : 0);
    }
    used && (s -= (used.get(m) || 0) * 3e3);
    s > bs && ((bs = s), (best = m));
  }
  used && best && used.set(best, (used.get(best) || 0) + 1);
  return best;
};
/* đạn sinh học bay được phép đánh chặn (đạn axit) */
Ki.prototype.t6Projs = function (n, R) {
  let out = [];
  for (let s of this.shells) {
    if (s.kind !== "acid" || s.done || s.tt) continue;
    let k = Math.min(1, s.t / s.T),
      x = s.sx + (s.tx - s.sx) * k,
      z = s.sz + (s.tz - s.sz) * k;
    At(x - n.x, z - n.z) <= R && out.push({ s, x, z, y: s.sy * (1 - k) + (s.arc || 0) * 4 * k * (1 - k) + 4 });
  }
  return out;
};
/* một phát phòng không (hitscan có vệt đạn); dự đoán sát thương để hai khẩu không cùng dồn vào mục tiêu sắp chết */
Ki.prototype.t6Flak = function (n, node, foes, dmg, R, pending, slow = 0) {
  let mz = this.t6Pt(n, T6_PT[node], n.aim),
    pj = this.t6Projs(n, R).find((q) => !q.s.done);
  if (pj) {
    pj.s.done = !0;
    pj.s.T = 1e9;
    this.events.push({ k: "t6_flak", x: mz[0], y: mz[1], z: mz[2], tx: pj.x, ty: pj.y, tz: pj.z, icpt: 1 });
    return !0;
  }
  let best = null,
    bs = -1e9;
  for (let m of foes) {
    if (!ttAir(m)) continue;
    let d = ttDist(n, m);
    if (d > R) continue;
    let left = m.hp - (pending.get(m) || 0);
    if (left <= 0) continue;
    let s = -d + (m.type === "spore" ? 400 : 0) + (Nt[m.type].special ? 200 : 0);
    s > bs && ((bs = s), (best = m));
  }
  if (!best) return !1;
  pending.set(best, (pending.get(best) || 0) + dmg);
  let ty = best.alt + Nt[best.type].h * 0.5;
  this.t6Hit(n, best, dmg, 0);
  slow && ttNormal(best) && this.ttSlow(n, best, slow, T6K.E.slowSeconds);
  this.events.push({ k: "t6_flak", x: mz[0], y: mz[1], z: mz[2], tx: best.x, ty, tz: best.z });
  return !0;
};
/* sóng chấn động R / vùng tiếp đất F */
Ki.prototype.t6Pulse = function (n, x, z, r, dmg) {
  for (let m of this.ttScan({ x, z }, r)) if (!ttAir(m) && At(m.x - x, m.z - z) - m.r * 0.5 <= r) this.t6Hit(n, m, dmg, 0);
  this.events.push({ k: "t6_pulse", x, z, r });
};
Ki.prototype.t6Land = function (n) {
  let K = T6K.F;
  for (let m of this.ttScan(n, K.bands[2].radius + 4)) {
    if (ttAir(m)) continue;
    let d = At(m.x - n.x, m.z - n.z) - m.r * 0.5,
      N = Nt[m.type],
      band = K.bands.find((b) => d <= b.radius);
    if (!band) continue;
    if (band.executeSmallNormal && ttNormal(m) && m.r < 3.6) {
      this.ttKill(n, m);
      this.t6Killed(n, m);
      continue;
    }
    this.t6Hit(n, m, band.damage, 0);
    if (m.hp <= 0) continue;
    /* Boss miễn khống chế */
    band.stun && !N.boss && (ttNormal(m) ? (m.stunU = Math.max(m.stunU || 0, this.time + band.stun)) : (m.ttStunU = Math.max(m.ttStunU || 0, this.time + band.stun)));
    band.push && !N.boss && this.ttPush(n, m, n.x, n.z, band.push);
  }
  n.t6.buf.leap = this.time + K.buffSeconds;
  n.t6.stat.F++;
  this.events.push({ k: "t6_land", x: n.x, z: n.z, id: n.id });
};
/* điểm đứng hợp lệ cho toàn bộ diện tích chân */
Ki.prototype.t6Ok = function (x, z, cls) {
  if (x < 8 || z < 8 || x > this.map.W - 8 || z > this.map.H - 8) return !1;
  if (!this.map.ok(x, z, cls)) return !1;
  for (let k in T6_FOOT) {
    let f = T6_FOOT[k];
    if (!this.map.ok(x + f[0] * T6_S * 0.8, z + f[2] * T6_S * 0.8)) return !1;
  }
  return !0;
};
/* nguy hiểm tại một điểm (liên tục: càng gần tâm vùng càng nguy hiểm): vùng báo trước của quái (niệm chiêu),
   đạn axit sắp rơi, mìn bào tử; tính cả bán kính thân T36 */
Ki.prototype.t6Danger = function (x, z) {
  let d = 0,
    body = 6,
    w = (dist, R) => Math.max(0, 1 - dist / (R + body));
  for (let s of this.shells) if (s.kind === "acid" && !s.done && !s.tt && s.T - s.t < 1.4) d += w(At(s.tx - x, s.tz - z), s.splash || 7);
  this.mhash.each(x, z, 60, (m) => {
    if (m.hp <= 0) return;
    m.type === "spore" && (d += w(At(m.x - x, m.z - z), 8));
    let c = m.cast;
    c && c.r && (d += 2 * w(At(c.tx - x, c.tz - z), c.r));
  });
  return d;
};
/* chân hỏng: chọn chân trúng đòn; trả về phần trừ vào thân */
function t6Legs(g, t, lost, h0) {
  return;
  let T = t.t6;
  if (!T || lost <= 0) return;
  let legHit = g.hzd ? 1 : 0;
  if (!(legHit || g.rnd() < 0.5)) return;
  let L = T.legs[(g.rnd() * 6) | 0];
  if (L.hp <= 0) return;
  let toLeg = lost * 0.3,
    body = lost * 0.7;
  L.hp -= toLeg;
  if (L.hp < 0) ((body += -L.hp), (L.hp = 0));
  t.hp = h0 - body;
  if (!L.off && L.hp <= 0) {
    L.off = !0;
    L.since = g.time;
    g.events.push({ k: "t6_leg", id: t.id, leg: L.k, off: 1, x: t.x, z: t.z });
  }
}
/* sửa: Thợ Sửa Chữa sửa chân hỏng nặng nhất trước rồi mới tới thân */
function t6Repair(g, t, amt) {
  let T = t.t6;
  if (!T) return amt;
  let L = T.legs.filter((l) => l.hp < l.max).sort((a, b) => a.hp - b.hp)[0];
  if (!L) return amt;
  let k = Math.min(amt, L.max - L.hp);
  L.hp += k;
  if (L.off && L.hp >= L.max * 0.25) {
    L.off = !1;
    L.since = g.time;
    g.events.push({ k: "t6_leg", id: t.id, leg: L.k, off: 0, x: t.x, z: t.z });
  }
  return amt - k;
}
/* thi triển chiêu: xử lý mọi mốc trong (t0, t] theo đúng thứ tự, khóa chống trùng theo lần thi triển + chỉ số */
Ki.prototype.t6Start = function (n, k, o = {}) {
  let T = n.t6;
  T.cd[k] = T6K[k].cooldown;
  T.act = { k, t: 0, id: (this.t6CastN = (this.t6CastN || 0) + 1), done: new Set(), clip: T6K[k].clip, launches: [], fireN: 0, ...o };
  T.stat[k]++;
  this.events.push({ k: "t6_cast", s: k, id: n.id, x: n.x, z: n.z, side: o.side || 0 });
};
Ki.prototype.t6Events = function (n, A, t0, t1, fn) {
  let ev = (T6A[A.clip] || {}).events || [];
  for (let i = 0; i < ev.length; i++) {
    let e = ev[i];
    if (e.time > t0 && e.time <= t1 && !A.done.has(i)) {
      A.done.add(i);
      fn(e, i);
    }
  }
};
Ki.prototype.t6Act = function (n, dt, foes) {
  let T = n.t6,
    A = T.act,
    t0 = A.t;
  A.t += dt;
  let t = A.t,
    K = T6K[A.k];
  if (A.k === "Q") {
    /* bước ngang (đường cong gốc của clip, chuẩn hóa: 0,76 đơn vị mô hình = 12 ô), xoay thân giữ mục tiêu */
    let r0 = t6Root(A.clip, t0)[1],
      r1 = t6Root(A.clip, Math.min(t, K.duration))[1],
      dx = ((r1 - r0) / 0.76) * K.displacement,
      lx = Math.cos(A.yaw),
      lz = -Math.sin(A.yaw),
      nx = n.x + lx * dx,
      nz = n.z + lz * dx;
    if (Math.abs(dx) > 1e-4 && !A.blocked) this.t6Ok(nx, nz, n.cls) ? ((n.x = nx), (n.z = nz)) : (A.blocked = 1);
    A.tg && A.tg.hp > 0 ? (n.aim = Math.atan2(A.tg.x - n.x, A.tg.z - n.z)) : (A.tg = this.t6Pick(n, foes, "twin", n.x, n.z, K.range));
    this.t6Events(n, A, t0, t, (e) => {
      if (e.type !== "fire") return;
      let mz = this.t6Pt(n, T6_PT[e.node], n.aim),
        a = A.tg && A.tg.hp > 0 ? Math.atan2(A.tg.x - mz[0], A.tg.z - mz[2]) : n.aim;
      this.t6Shell(n, mz, a, { dmg: K.damage, range: K.range, pierce: K.maxTargetsInLine, r: T6W.twin.radius, ign: T6W.twin.armorIgnore });
      A.fireN++;
      T.stat.Qsh = (T.stat.Qsh || 0) + 1;
    });
    return t >= K.duration;
  }
  if (A.k === "W") {
    /* khóa sáu chân, ba loạt hai nòng; mỗi loạt trúng giảm 15% giáp gốc (tối đa 45%, 8 giây), hai viên cùng loạt một cộng dồn */
    A.tg && A.tg.hp > 0 && (n.aim = Zn(n.aim, Math.atan2(A.tg.x - n.x, A.tg.z - n.z), dt * 4));
    this.t6Events(n, A, t0, t, (e, i) => {
      if (e.type !== "fire") return;
      let salvo = Math.round(e.time * 100),
        mz = this.t6Pt(n, T6_PT[e.node], n.aim),
        tg = A.tg && A.tg.hp > 0 ? A.tg : null,
        wa = tg ? Math.atan2(tg.x - mz[0], tg.z - mz[2]) : n.aim;
      A.salvo || (A.salvo = new Map());
      let S = A.salvo.get(salvo) || new Set();
      A.salvo.set(salvo, S);
      A.fireN++;
      T.stat.Wsh++;
      this.t6Shell(n, mz, wa, {
        dmg: K.damage,
        range: tg ? Math.min(K.range, At(tg.x - mz[0], tg.z - mz[2]) + tg.r) : K.range,
        pierce: 1,
        r: T6W.twin.radius,
        ign: K.armorIgnore,
        big: 1,
        sp: 320,
        shred: S,
      });
    });
    return t >= K.duration;
  }
  if (A.k === "E") {
    let used = new Map(),
      pend = new Map();
    this.t6Events(n, A, t0, t, (e) => {
      if (e.type === "launch") {
        let anyAir = foes.some((m) => ttAir(m) && ttDist(n, m) <= K.range),
          tg = anyAir ? this.t6Pick(n, foes, "air", n.x, n.z, K.range, used) : this.t6Pick(n, foes, "sam", n.x, n.z, K.range, used),
          ab = (T6A[A.clip].events.filter((q) => q.type === "airburst")[A.launches.length] || {}).time,
          lt = e.time,
          p = this.t6Missile(n, e.node, tg, K.missileDamage, K.radius, ab ? ab - lt : 0.87, anyAir ? 1 : K.groundFallbackFactor);
        p.slow = K.airSlow;
        /* nhớ mã chứ không nhớ đối tượng: quả nổ rồi được dùng lại làm viên đạn khác (ttFree), giữ đối tượng là cho nổ nhầm viên mới */
        A.launches.push(p.id);
        T.stat.Em++;
      } else if (e.type === "airburst") {
        /* mốc airburst kết thúc quả tương ứng nếu nó còn bay */
        let idx = T6A[A.clip].events.filter((q, j) => q.type === "airburst" && q.time <= e.time).length - 1,
          p = T.proj.find((q) => q.k === "ms" && q.id === A.launches[idx]);
        p && !p.done && (p.burst = Math.min(p.burst || 99, p.t));
      } else if (e.type === "fire") {
        T.stat.Eflak++;
        this.t6Flak(n, e.node === "Heavy_AA" ? "Heavy_AA" : e.node, foes, K.flakDamage, K.range, pend, K.airSlow);
      }
    });
    return t >= K.duration;
  }
  if (A.k === "F") {
    /* bật 1,04 giây, chạm đất 2,06 giây; dịch chuyển theo đường cong tiến của clip, chuẩn hóa tới điểm đáp */
    let r0 = t6Root(A.clip, t0)[2],
      r1 = t6Root(A.clip, Math.min(t, K.duration))[2],
      k0 = r0 / 1.59,
      k1 = r1 / 1.59;
    if (t0 < K.takeoff && t >= K.takeoff) this.events.push({ k: "t6_takeoff", x: n.x, z: n.z, id: n.id });
    if (k1 > k0 && !A.landed) {
      let x = A.sx + (A.tx - A.sx) * Math.min(1, k1),
        z = A.sz + (A.tz - A.sz) * Math.min(1, k1);
      n.x = x;
      n.z = z;
    }
    this.t6Events(n, A, t0, t, (e) => {
      if (e.type !== "impact") return;
      /* chỗ đáp bị chặn khi đang bay: tìm điểm hợp lệ gần nhất; gây sát thương tại chỗ thực sự đáp */
      if (!this.t6Ok(n.x, n.z, n.cls)) {
        let p = this.map.nearestOk(n.x, n.z, n.cls, 25);
        p && ((n.x = p[0]), (n.z = p[1]));
      }
      A.landed = 1;
      this.t6Land(n);
    });
    return t >= K.duration;
  }
  if (A.k === "R") {
    let yaw0 = A.yaw0,
      pend = new Map(),
      used = new Map();
    n.aim = yaw0 + t6Yaw(A.clip, Math.min(t, K.duration));
    this.t6Events(n, A, t0, t, (e) => {
      let a = yaw0 + t6Yaw(A.clip, e.time);
      if (e.type === "fire" && (e.node === "Cannon_R" || e.node === "Cannon_L")) {
        let mz = this.t6Pt(n, T6_PT[e.node], a);
        this.t6Shell(n, mz, a, { dmg: K.cannonDamage, range: K.cannonRange, pierce: K.maxTargetsInLine, r: T6W.twin.radius, ign: T6W.twin.armorIgnore });
        T.stat.Rsh = (T.stat.Rsh || 0) + 1;
      } else if (e.type === "fire") {
        T.stat.Rflak++;
        this.t6Flak(n, e.node, foes, K.flakDamage, T6W.flak.range, pend);
      } else if (e.type === "launch") {
        T.stat.Rms++;
        this.t6Missile(n, e.node, this.t6Pick(n, foes, "sam", n.x, n.z, K.missileRange, used), K.missileDamage, T6W.sam.radius);
      } else if (e.type === "pulse") {
        T.stat.Rpulse++;
        this.t6Pulse(n, n.x, n.z, K.pulseRadius, K.pulseDamage);
      }
    });
    return t >= K.duration;
  }
  return !0;
};
/* trí tuệ chiến đấu: mọi chiêu tự dùng */
Ki.prototype.t6Brain = function (n, foes) {
  let T = n.t6,
    br = t6Broken(T),
    ready = (k) => T.cd[k] <= 0,
    near = (R) => foes.filter((m) => !ttAir(m) && ttDist(n, m) <= R),
    air = foes.filter((m) => ttAir(m) && ttDist(n, m) <= T6K.E.range).length,
    projs = this.t6Projs(n, T6K.E.range).length;
  let n12 = near(12).length,
    n60 = near(60).length;
  if (ready("R") && (n60 >= 30 || n12 >= 12)) return this.t6Start(n, "R", { yaw0: n.aim });
  /* F: thoát vây (nhảy ra xa đám đông) hoặc đột kích chỉ huy / quái đặc biệt trong 25 ô */
  if (ready("F") && br < T6P.legs.disableLeapAt) {
    let esc = n12 >= 8 || (n.hp < n.max * 0.35 && n12 >= 3),
      tg = !esc && foes.find((m) => !ttAir(m) && (T.mark === m || Nt[m.type].special) && ttDist(n, m) <= T6K.F.range && ttDist(n, m) > 8),
      p = null;
    if (esc) {
      let cx = 0,
        cz = 0,
        c = near(14);
      for (let m of c) ((cx += m.x), (cz += m.z));
      let a = c.length ? Math.atan2(n.x - cx / c.length, n.z - cz / c.length) : n.yaw;
      for (let da of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) {
        let x = n.x + Math.sin(a + da) * T6K.F.range,
          z = n.z + Math.cos(a + da) * T6K.F.range;
        if (this.t6Ok(x, z, n.cls)) {
          p = [x, z];
          break;
        }
      }
    } else if (tg) {
      let d = Math.max(0, At(tg.x - n.x, tg.z - n.z) - tg.r - 4),
        a = Math.atan2(tg.x - n.x, tg.z - n.z),
        x = n.x + Math.sin(a) * Math.min(T6K.F.range, d),
        z = n.z + Math.cos(a) * Math.min(T6K.F.range, d);
      this.t6Ok(x, z, n.cls) && (p = [x, z]);
    }
    if (p) {
      n.yaw = n.aim = Math.atan2(p[0] - n.x, p[1] - n.z);
      return this.t6Start(n, "F", { sx: n.x, sz: n.z, tx: p[0], tz: p[1] });
    }
  }
  if (ready("E") && (air >= 5 || projs >= 2)) return this.t6Start(n, "E");
  let heavy = foes.find((m) => !ttAir(m) && (Nt[m.type].boss || Nt[m.type].special || m.max >= 6e4) && ttDist(n, m) <= T6K.W.range);
  if (ready("W") && heavy) return this.t6Start(n, "W", { tg: heavy });
  /* Q: bước ngang về phía an toàn hơn khi đông quái phía trước hoặc có nguy hiểm */
  if (ready("Q") && br < T6P.legs.immobileAt && (near(T6K.Q.range).length >= 8 || this.t6Danger(n.x, n.z) > 0)) {
    let yaw = n.aim,
      side = 0,
      best = 1e9;
    for (let s of [1, -1]) {
      let x = n.x + Math.cos(yaw) * s * T6K.Q.displacement,
        z = n.z - Math.sin(yaw) * s * T6K.Q.displacement;
      if (!this.t6Ok(x, z, n.cls)) continue;
      let dd = this.t6Danger(x, z) * 10 + near(0).length;
      dd < best && ((best = dd), (side = s));
    }
    if (side) return this.t6Start(n, "Q", { side, yaw, clip: side > 0 ? T6K.Q.clip : T6K.Q.rightClip, tg: this.t6Pick(n, foes, "twin", n.x, n.z, T6K.Q.range) });
  }
};
Ki.prototype.stepTitan36 = function (n, i, dt, o) {
  let T = n.t6 || this.t6Init(n);
  for (let k in T.cd) T.cd[k] > 0 && (T.cd[k] -= dt);
  T.dodge.cd > 0 && (T.dodge.cd -= dt);
  let br = t6Broken(T),
    legK = T6P.legs.speedByBrokenCount[br] ?? 0,
    immobile = br >= T6P.legs.immobileAt;
  /* bước chân theo quãng đường thực (chu kỳ 0,8 giây = 0,368 đơn vị mô hình) */
  let mv = At(n.x - T.lx, n.z - T.lz);
  T.lx = n.x;
  T.lz = n.z;
  T.moved = mv / Math.max(dt, 1e-4);
  T.walkPh = (T.walkPh + mv / (0.368 * T6_S)) % 1;
  /* cao điểm ổn định: đứng yên trên ô Cao điểm 1 giây thì mở chân, hạ thân */
  let code = this.map.codeAt(n.x, n.z),
    onHigh = code === 8 && T.moved < 0.3 && !T.act;
  T.high.t = onHigh ? T.high.t + dt : 0;
  let wasHigh = T.high.on;
  T.high.on = T.high.t > 1;
  wasHigh !== T.high.on && this.events.push({ k: "t6_high", id: n.id, on: T.high.on ? 1 : 0, x: n.x, z: n.z });
  n.sightK = T.high.on ? T6P.spider.highGroundSight : 1;
  let foes = this.ttScan(n, 140),
    R = t6Rng(n);
  /* săn chỉ huy: đánh dấu một chỉ huy trong 80 ô (đã thấy) */
  if (T.mark && (!(T.mark.hp > 0) || ttDist(n, T.mark) > T6P.mark.range + 20)) T.mark = null;
  if (!T.mark) {
    let best = null;
    for (let m of foes) Nt[m.type].command && !Nt[m.type].boss && ttDist(n, m) <= T6P.mark.range && (!best || ttDist(n, m) < ttDist(n, best)) && (best = m);
    best && ((T.mark = best), T.stat.marks++, this.events.push({ k: "t6_mark", id: n.id, tg: best.id }));
  }
  /* tốc độ: chân hỏng, địa hình chân nhện (bùn 85%, đổ nát 100%, dốc 50%), +20% khi tiến về chỉ huy */
  let mapK = this.map.slow(n.x, n.z) * this.mudK(n),
    want = code === 3 ? T6P.spider.mudSpeed : code === 9 ? T6P.spider.climbSpeed : 1,
    chase = T.mark && n.slot && At(n.slot[0] - T.mark.x, n.slot[1] - T.mark.z) < At(n.x - T.mark.x, n.z - T.mark.z) ? T6P.mark.chaseSpeed : 1;
  n.spdK = immobile ? 0 : (legK * want * chase) / Math.max(0.4, mapK);
  /* đạn của T36 */
  for (let j = T.proj.length - 1; j >= 0; j--) {
    let p = T.proj[j],
      done = p.k === "sh" ? this.t6ShellStep(n, p, dt) : p.k === "ms" ? this.t6MsStep(n, p, dt, foes) : p.k === "hk" ? this.t6HuntStep(n, p, dt) : !0;
    if (done) {
      T.proj[j] = T.proj[T.proj.length - 1];
      T.proj.pop();
      ttFree(p);
    }
  }
  /* né chủ động: so sánh hai bên, bước ngang 0,6 giây, hồi 5 giây; không né trong Q W F R hoặc khi bất động */
  let D = T.dodge;
  if (D.act) {
    let t0 = D.act.t;
    D.act.t += dt;
    let clip = D.act.side > 0 ? "T36_Dodge_Left" : "T36_Dodge_Right",
      r0 = t6Root(clip, t0)[1],
      r1 = t6Root(clip, Math.min(D.act.t, T6P.dodge.duration))[1],
      dx = ((Math.abs(r1) - Math.abs(r0)) / 0.378) * T6P.dodge.distance * D.act.side;
    let nx = n.x + Math.cos(D.act.yaw) * dx,
      nz = n.z - Math.sin(D.act.yaw) * dx;
    this.t6Ok(nx, nz, n.cls) && ((n.x = nx), (n.z = nz));
    D.act.t >= T6P.dodge.duration && (D.act = null);
  } else if (D.on && !T.act && !immobile && D.cd <= 0 && this.t6Danger(n.x, n.z) > 0) {
    let yaw = n.yaw,
      here = this.t6Danger(n.x, n.z),
      opts = [1, -1]
        .map((s) => {
          let x = n.x + Math.cos(yaw) * s * T6P.dodge.distance,
            z = n.z - Math.sin(yaw) * s * T6P.dodge.distance;
          return { s, ok: this.t6Ok(x, z, n.cls), d: this.t6Danger(x, z) };
        })
        .filter((q) => q.ok && q.d < here)
        .sort((a, b) => a.d - b.d);
    if (opts.length) {
      D.act = { t: 0, side: opts[0].s, yaw };
      D.cd = T6P.dodge.cooldown;
      T.stat.dodge++;
      this.events.push({ k: "t6_dodge", id: n.id, side: opts[0].s, x: n.x, z: n.z });
    }
  }
  let A = T.act;
  if (A) {
    if (A.k === "F" && br >= T6P.legs.disableLeapAt && A.t < T6K.F.takeoff) T.act = null;
    else if (this.t6Act(n, dt, foes)) T.act = null;
  } else if (!o) this.t6Brain(n, foes);
  A = T.act;
  let lockAll = A && A.k === "R",
    lockTwin = A && (A.k === "Q" || A.k === "W" || A.k === "R" || (A.k === "F" && A.t < T6K.F.impact)),
    lockAir = A && (A.k === "E" || A.k === "R" || (A.k === "F" && A.t < T6K.F.impact)),
    rof = this.t6Rof(n);
  /* thân trên xoay về mục tiêu pháo đôi */
  if (!lockTwin) {
    T.twin.rt -= dt;
    if (T.twin.rt <= 0 || !(T.twin.tg && T.twin.tg.hp > 0) || ttDist(n, T.twin.tg) > T6W.twin.range * R) {
      T.twin.rt = 0.3;
      T.twin.tg = this.t6Pick(n, foes, "twin", n.x, n.z, T6W.twin.range * R);
    }
    let tg = T.twin.tg;
    tg && (n.aim = Zn(n.aim, Math.atan2(tg.x - n.x, tg.z - n.z), dt * 3));
    /* pháo đôi: mỗi nòng 0,4 giây, lệch pha 0,2 giây = 5 viên/giây */
    if (tg && !o && Math.abs(uc(Math.atan2(tg.x - n.x, tg.z - n.z) - n.aim)) < 0.3) {
      T.twin.acc += dt * rof;
      let gap = T6W.twin.intervalPerGun / 2;
      while (T.twin.acc >= gap) {
        T.twin.acc -= gap;
        let node = T.twin.n++ % 2 ? "Cannon_L" : "Cannon_R",
          mz = this.t6Pt(n, T6_PT[node], n.aim),
          d = At(tg.x - mz[0], tg.z - mz[2]),
          a = Math.atan2(tg.x + (tg.vx || 0) * (d / 230) - mz[0], tg.z + (tg.vz || 0) * (d / 230) - mz[2]);
        this.t6Shell(n, mz, a, { dmg: T6W.twin.damage, range: Math.min(T6W.twin.range * R, d + 2), pierce: T6W.twin.maxTargetsInLine, r: T6W.twin.radius, ign: T6W.twin.armorIgnore });
        T.stat.twin++;
      }
    } else T.twin.acc = Math.min(T.twin.acc, T6W.twin.intervalPerGun / 2);
  }
  if (!lockAir && !o) {
    /* pháo nóc săn diệt: 18.000 mỗi 3 giây, đất và không, x1,5 với quái đặc biệt */
    T.hunt.cd -= dt * rof;
    if (T.hunt.cd <= 0) {
      let tg = this.t6Pick(n, foes, "hunt", n.x, n.z, T6W.hunter.range * R);
      if (tg) {
        T.hunt.cd = T6W.hunter.interval;
        let mz = this.t6Pt(n, T6_PT.Heavy_AA, n.aim),
          p = ttProj();
        Object.assign(p, { k: "hk", x: mz[0], z: mz[2], y: this.terrain.at(n.x, n.z) + mz[1], tg, t: 0, dmg: T6W.hunter.damage * (Nt[tg.type].special ? T6W.hunter.specialMultiplier : 1) });
        T.proj.push(p);
        T.stat.hunt++;
        this.events.push({ k: "t6_hunt", x: mz[0], z: mz[2], y: mz[1], id: n.id });
      } else T.hunt.cd = 0;
    }
    /* hai pháo vai: 0,1 giây mỗi khẩu */
    let pend = new Map();
    T.flak.forEach((f, j) => {
      f.cd -= dt * rof;
      while (f.cd <= 0) {
        if (!this.t6Flak(n, j ? "Flak_L" : "Flak_R", foes, T6W.flak.damage, T6W.flak.range * R, pend)) {
          f.cd = 0;
          break;
        }
        f.cd += T6W.flak.intervalPerGun;
        T.stat.flak++;
      }
    });
    /* hai bệ tên lửa: 8 quả, xen kẽ, 0,25 giây; nạp 15 giây sau quả cuối */
    let S = T.sam;
    S.cd -= dt;
    if (S.left <= 0 && S.cd <= 0) {
      foes.some((m) => ttDist(n, m) <= T6W.sam.range * R) ? ((S.left = T6W.sam.count), (S.gap = 0), (S.used = new Map())) : (S.cd = 0.5);
    }
    if (S.left > 0) {
      S.gap -= dt;
      while (S.left > 0 && S.gap <= 0) {
        this.t6Missile(n, (S.side ^= 1) ? "Launcher_L" : "Launcher_R", this.t6Pick(n, foes, "sam", n.x, n.z, T6W.sam.range * R, S.used), T6W.sam.damage, T6W.sam.radius);
        T.stat.sam++;
        S.left--;
        S.gap += T6W.sam.interval;
        S.left || (S.cd = T6W.sam.reload);
      }
    }
  }
  if (A && (A.k === "Q" || A.k === "W" || A.k === "F" || A.k === "R")) return !0;
  if (D.act || immobile) return !0;
  if (n.state === "move") return !1;
  return !0;
};
/* đạn pháo nóc: bay nhanh tới mục tiêu, gây sát thương khi chạm (bỏ qua 60% giáp) */
Ki.prototype.t6HuntStep = function (n, p, dt) {
  p.t += dt;
  let m = p.tg;
  if (!(m && m.hp > 0)) return !0;
  let ty = this.terrain.at(m.x, m.z) + (ttAir(m) ? m.alt : 0) + Nt[m.type].h * 0.5,
    y = p.y,
    dx = m.x - p.x,
    dz = m.z - p.z,
    dy = ty - y,
    d = Math.hypot(dx, dy, dz),
    st = 280 * dt;
  if (d <= st + m.r) {
    this.t6Hit(n, m, p.dmg, T6W.hunter.armorIgnore);
    this.events.push({ k: "t6_hhit", x: m.x, z: m.z, y: ty });
    return !0;
  }
  p.x += (dx / d) * st;
  p.z += (dz / d) * st;
  p.y += (dy / d) * st;
  return p.t > 2;
};
