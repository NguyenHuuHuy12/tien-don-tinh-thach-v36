/**
 * Bộ não Tổ Hợp SM: dẫn đường, nhìn chung chiến trường và chia vai.
 *
 * Dẫn đường (smGo / smChase): khi đường thẳng tới đích bị đá, đồi, công trình chắn thì dựng trường đường đi
 * (map.flow) từ đích, bám theo nó (map.steer); tự tính lại khi đích dịch chuyển, khi đứng yên quá 0,5 giây hoặc sau
 * 2,5 giây. Đuổi một quái mà kẹt quá 2,5 giây thì ghi quái đó là "không tới được" trong 6 giây và chọn mục tiêu khác.
 *
 * Bộ não đội (smBrain, 0,3 giây một lần) gom tầm nhìn của cả ba: danh sách quái quanh đội (ổ quái chỉ tính khi ở sát), hướng mặt trận (tâm quái
 * có trọng số: Boss ×6, quái đặc biệt/lớn ×3, càng gần càng nặng), cánh nào đông quái hơn, đồng đội nào đang bị áp sát
 * (peril), ai yếu máu cần cứu (save), tiêu điểm của đội (focus) và các tín hiệu phối hợp (sig):
 *   stun  – Praetor húc choáng một cụm (A)        → ATLAS ném lựu đạn vào cụm, Inferno lao tới quét lửa.
 *   pha   – Praetor phá giáp một mục tiêu lớn (D)  → ATLAS bắn Xuyên Tuyến, Inferno dùng Phần Thành tăng sát thương nhận.
 *   gom   – Inferno làm khựng cả cụm (D)          → ATLAS ném lựu đạn.
 *   nap   – ATLAS đang nạp Xuyên Tuyến (F)         → Praetor dựng Pháo Đài che phía trước.
 * Thế trận (T.mode): hanh_quan khi không thấy quái; giao_chien; vong khi quái vây từ 5/8 hướng trở lên (từ 8 quái trong 70);
 * rut khi máu trung bình dưới 30% và còn xa căn cứ (giữ đến 45%). Đổi thế có độ trễ 2 giây để đội hình không giật.
 * Vai: Praetor dẫn đội và làm vệ sĩ, Inferno giữ cánh sườn đốt cụm, ATLAS giữ ô sau lưng Praetor làm hỏa lực.
 */
const SMB = { think: 0.3, see: 190, peril: 26, stuck: 2.5, badT: 6 };

/* ---------- dẫn đường ---------- */
Ki.prototype.smClear = function (x0, z0, x1, z1) {
  let M = this.map,
    dx = x1 - x0,
    dz = z1 - z0,
    l = At(dx, dz) || 1,
    px = (-dz / l) * 2.2,
    pz = (dx / l) * 2.2;
  return M.line(x0, z0, x1, z1, 0) && M.line(x0 + px, z0 + pz, x1 + px, z1 + pz, 0) && M.line(x0 - px, z0 - pz, x1 - px, z1 - pz, 0);
};
/* đi một bước về (tx,tz); trả về hướng đã đi, null nếu đã tới */
Ki.prototype.smGo = function (n, tx, tz, step, dt) {
  let M = this.map,
    v = n.nav || (n.nav = { f: null, tx: 0, tz: 0, at: -9, stk: 0, bad: new Map() }),
    dx = tx - n.x,
    dz = tz - n.z,
    d = At(dx, dz);
  if (d < 0.3 || step <= 0) return null;
  let dir = null;
  if (d > 8 && !this.smClear(n.x, n.z, tx, tz)) {
    if (!v.f || At(v.tx - tx, v.tz - tz) > 10 || this.time - v.at > 2.5 || v.stk > 0.5) {
      let q = M.nearestOk(tx, tz, 0, 30) || [tx, tz];
      v.f = M.flow(q[0], q[1], { cls: 0, maxDist: Math.min(700, d * 2.5 + 80) });
      v.tx = tx;
      v.tz = tz;
      v.at = this.time;
      v.stk > 0.5 && (v.stk = 0.3);
    }
    M.has(v.f, n.x, n.z) && (dir = M.steer(v.f, n.x, n.z));
    n.field = v.f;
  } else n.field = null;
  dir || (dir = [dx / d, dz / d]);
  let x0 = n.x,
    z0 = n.z,
    st = Math.min(step, d);
  this.moveSmart(n, [dir[0], dir[1]], st);
  At(n.x - x0, n.z - z0) < st * 0.3 ? (v.stk += dt) : (v.stk = Math.max(0, v.stk - dt * 2));
  return dir;
};
/* đuổi quái m tới khi còn cách keep; kẹt lâu thì bỏ mục tiêu. Trả về hướng đi hoặc null */
Ki.prototype.smChase = function (n, m, keep, step, dt) {
  let d = At(m.x - n.x, m.z - n.z);
  if (d <= keep) return null;
  let dir = this.smGo(n, m.x, m.z, Math.min(step, d - keep + 0.5), dt),
    v = n.nav;
  if (v && v.stk > SMB.stuck) {
    v.bad.set(m, this.time + SMB.badT);
    v.stk = 0;
  }
  return dir;
};
/* không có quái trong 60 quanh mình: được đi tốc độ hành quân như quân thường */
Ki.prototype.smCalm = function (n) {
  let c = !0;
  this.mhash.each(n.x, n.z, 60, (q) => c && q.hp > 0 && At(q.x - n.x, q.z - n.z) < 60 && (c = !1));
  return c;
};
Ki.prototype.smOk = function (n, m) {
  let v = n.nav;
  return !(v && v.bad.size && v.bad.get(m) > this.time);
};
/* có đường bắn thẳng tới quái (quái bay luôn thấy) */
Ki.prototype.smLos = function (n, m) {
  if (m.alt > 5 || Nt[m.type].fly) return !0;
  return this.map.clearShot(n.x, n.z, this.terrain.at(n.x, n.z) + 12, m.x, m.z, this.monY(m));
};
Ki.prototype.smSig = function (n, k, x, z, T = 1.5, m = null) {
  let t = n.team;
  t && (t.sig || (t.sig = [])).push({ k, x, z, m, by: n.type, until: this.time + T });
};
Ki.prototype.smGetSig = function (n, ks, R) {
  let t = n.team;
  if (!t) return null;
  let best = null,
    bd = R;
  /* tổ một loại nghe tín hiệu của mọi tổ SM đứng gần */
  for (let q of t.one ? this.smTeams.values() : [t])
    for (let s of q.sig || []) {
      if (s.until <= this.time || !ks.includes(s.k) || s.by === n.type) continue;
      let d = At(s.x - n.x, s.z - n.z);
      d < bd && ((bd = d), (best = s));
    }
  return best;
};

/* ---------- bộ não đội ---------- */
Ki.prototype.smBrain = function (n) {
  let T = n.team;
  if (!T) return null;
  if (T.at > this.time) return T;
  T.at = this.time + SMB.think;
  let mem = T.mem.filter((m) => m.hp > 0 && this.defs.includes(m));
  T.alive = mem;
  T.P = mem.find((m) => m.type === "praetor") || null;
  T.I = mem.find((m) => m.type === "inferno") || null;
  T.A = mem.find((m) => m.type === "atlas") || null;
  T.sig = (T.sig || []).filter((s) => s.until > this.time);
  if (!mem.length) return T;
  let cx = 0,
    cz = 0;
  for (let m of mem) (cx += m.x), (cz += m.z);
  T.cx = cx /= mem.length;
  T.cz = cz /= mem.length;
  let th = [],
    seen = new Set();
  for (let m of mem)
    this.mhash.each(m.x, m.z, SMB.see, (q) => {
      let d = At(q.x - m.x, q.z - m.z);
      q.hp > 0 && !q.under && !seen.has(q) && (!q.den || d < 45) && this.canSee(q) && d < SMB.see && (seen.add(q), th.push(q));
    });
  T.th = th;
  let an = T.P || T.I || T.A;
  T.ax = an.x;
  T.az = an.z;
  let setMode = (m) => {
    if (m === T.mode) return;
    if (this.time < T.modeT && m !== "rut" && T.mode !== "hanh_quan") return;
    m === "vong" && (T.ringC = [an.x, an.z]);
    T.mode = m;
    T.modeT = this.time + 2;
  };
  if (!th.length) {
    T.peril = T.save = T.boss = null;
    setMode("hanh_quan");
    T.mode === "hanh_quan" && (T.ex = null);
    return T;
  }
  let wx = 0,
    wz = 0,
    ws = 0,
    heavy = [];
  for (let q of th) {
    let N = Nt[q.type],
      w = N.boss || N.titan ? 6 : N.special || N.big ? 3 : 1;
    (N.boss || N.titan || N.special || N.big) && heavy.push(q);
    w /= 1 + At(q.x - an.x, q.z - an.z) / 80;
    wx += q.x * w;
    wz += q.z * w;
    ws += w;
  }
  let ex = wx / ws,
    ez = wz / ws,
    fl = At(ex - an.x, ez - an.z) || 1;
  T.ex = ex;
  T.ez = ez;
  let side = 0;
  for (let q of th) side += (q.x - an.x) * ((ez - an.z) / fl) - (q.z - an.z) * ((ex - an.x) / fl) > 0 ? 1 : -1;
  /* hướng mặt trận và cánh: đổi từ từ để đội hình không giật */
  let nx = (ex - an.x) / fl,
    nz = (ez - an.z) / fl,
    k = T.mode === "giao_chien" || T.mode === "vong" ? 0.35 : 1;
  T.fx = T.fx + (nx - T.fx) * k;
  T.fz = T.fz + (nz - T.fz) * k;
  let fl2 = At(T.fx, T.fz) || 1;
  T.fx /= fl2;
  T.fz /= fl2;
  (Math.abs(side) > th.length * 0.3 || !T.side) && (T.side = side >= 0 ? 1 : -1);
  let near = (m, R) => th.filter((q) => !(q.alt > 5) && At(q.x - m.x, q.z - m.z) - q.r < R);
  /* đồng đội tầm xa/tầm trung bị quái áp sát */
  T.peril = null;
  for (let m of [T.A, T.I]) {
    if (!m) continue;
    let c = near(m, SMB.peril);
    if (c.length && (!T.peril || c.length > T.peril.c)) {
      let q = c.reduce((a, b) => (At(b.x - m.x, b.z - m.z) < At(a.x - m.x, a.z - m.z) ? b : a));
      T.peril = { m, q, c: c.length };
    }
  }
  /* tổ đang hộ vệ sĩ quan (V58): con đe dọa sĩ quan là mục tiêu chung, coi như đồng đội bị áp sát */
  let ho = this.sqhGiu(an, SMB.see, null, 0);
  ho && ((T.peril = { m: an, q: ho, c: 99 }), (T.focus = ho), (T.focusT = this.time + 1.5));
  T.save = mem.find((m) => m.hp < m.max * 0.35 && near(m, 35).length >= 3) || null;
  T.boss = heavy.length ? heavy.reduce((a, b) => (At(b.x - an.x, b.z - an.z) < At(a.x - an.x, a.z - an.z) ? b : a)) : null;
  if (!(T.focus && T.focus.hp > 0 && this.time < T.focusT) && T.boss && At(T.boss.x - an.x, T.boss.z - an.z) < 140) {
    T.focus = T.boss;
    T.focusT = this.time + 6;
  }
  /* chọn thế trận */
  let close = th.filter((q) => !(q.alt > 5) && At(q.x - cx, q.z - cz) < 70),
    sec = new Set(close.map((q) => (((Math.atan2(q.x - cx, q.z - cz) + Math.PI) / (Math.PI / 4)) | 0) % 8)),
    hp = mem.reduce((a, m) => a + m.hp / m.max, 0) / mem.length,
    home = this.bases.filter((b) => b.state !== "flying").reduce((a, b) => (!a || At(b.x - cx, b.z - cz) < At(a.x - cx, a.z - cz) ? b : a), null),
    hd = home ? At(home.x - cx, home.z - cz) : 0;
  T.home = home;
  /* tổ một loại không xếp vòng, không lui theo đội hình ba người: máu thấp thì tự rút như mọi tổ đội (branch-ai.js) */
  if (T.one) setMode("giao_chien");
  else if (home && hd > kn + 98 && close.length && (hp < 0.3 || (T.mode === "rut" && hp < 0.45))) {
    setMode("rut");
    T.fx = (home.x - cx) / hd;
    T.fz = (home.z - cz) / hd;
  } else if (close.length >= 8 && sec.size >= 5) setMode("vong");
  else if (T.mode === "vong" && close.length >= 5 && sec.size >= 4) T.modeT = this.time + 1;
  else setMode("giao_chien");
  return T;
};
/* chỗ đứng trong đội hình khi giao chiến (null khi đang hành quân hoặc n là người dẫn) */
Ki.prototype.smPost = function (n, T) {
  if (!T || T.mode === "hanh_quan") return null;
  return this.smSlot(n);
};
