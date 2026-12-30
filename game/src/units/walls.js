/**
 * Tường phòng thủ (V45): phần mô phỏng.
 *  - g.tg = danh sách đoạn tường, dữ liệu trơn nên mốc lưu cất được. Một đoạn: {id, build, type: "tuong", x, z (giữa đoạn), dx, dz (hướng), L (dài), r, hp, max, prog 0…1, wait, hit}.
 *      Tường không nằm trong g.works: không tính là công trình trong nhiệm vụ, không đếm khi "mất công trình".
 *  - Xây: tgPlan(x0, z0, x1, z1) chia một đường kéo thành từng đoạn, nói đoạn nào xây được, giá bao nhiêu, vì sao không; tgBuild làm theo đúng kế hoạch đó.
 *      Đầu đường bắt dính vào cột tường cũ, vào mép công trình; gần vách đá thì kéo dài thêm cho kín. Vẽ đè lên tường cũ thì chỉ xây phần còn thiếu.
 *  - Chặn: chỉ quái đi bộ. Quái bay, quái đang đào đất đi qua được. Quân và thợ của ta đi xuyên (tấm chắn hạ xuống), đạn của ta bay qua đầu tường.
 *      Bản đồ đi lại (map.grids) không đổi, nên quân ta không bao giờ bị nhốt.
 *  - Quái tìm đường: bảng đường của bầy cộng thêm giá đi qua tường (TG.cost). Có lối vòng vừa phải thì vòng, không thì tới phá. Mỗi lần có đoạn xây xong hoặc sập,
 *      g.tgVer tăng và bảng đường được tính lại dần như cũ.
 *  - Phá: con quái bị chặn đứng thì cắn, đập, phun vào đoạn trước mặt (m.wb, m.wbU). Quái to đập lan sang đoạn bên. Boss và quái đặc biệt húc sập theo phần trăm máu.
 *  - g.tgN = số đoạn đang chặn. Bằng 0 thì mọi thứ chạy y hệt khi chưa có tường.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const TG = {
  seg: 11, // đoạn dài nhất
  min: 4, // đường kéo ngắn hơn thì chưa thành tường
  hw: 1.3, // nửa bề dày
  body: 0.7, // phần bán kính thân quái tính khi chạm tường
  time: 3, // giây dựng xong một đoạn
  gap: 0.12, // đoạn sau bắt đầu trễ hơn đoạn trước
  birth: 0.3, // vừa dựng đã có chừng này máu
  cost: 40, // giá đi của ô có tường trong bảng đường quái (nhân)
  band: 1.9, // nửa bề rộng dải ô có tường trong bảng đường
  snap: 6, // bắt dính đầu tường
  reach: 9, // kéo dài thêm tới vách
  back: 0.6, // hoàn trả khi tháo, nhân với phần máu còn lại
  round: 420, // sang bên kia tường gần hơn chừng này (5 = 1 ô) thì phá, ít hơn thì đi vòng
  boss: 0.35, // Boss húc: phần máu tối đa mỗi giây
  spec: 0.16, // quái đặc biệt
  mend: 1.6, // Thợ Sửa vá tường nhanh hơn chữa quân
  sta: 60, // Trạm Sửa Chữa: máu mỗi giây dành riêng cho tường, chia cho tối đa 3 đoạn
};
/* phần tính sẵn của trận đang chạy, dựng lại khi g.tgVer đổi. Không thuộc trạng thái trận */
var tgC = { g: null, v: -1, L: [], cells: [], b: [], w: 0, h: 0 };
var TG_S = 16;
var tgSolid = (s) => s.prog >= 1 && s.hp > 0;
function tgMap(g) {
  let C = tgC;
  if (C.g === g && C.v === g.tgVer) return C;
  C.g = g;
  C.v = g.tgVer;
  C.L = g.tg.filter(tgSolid);
  C.w = Math.ceil(g.map.W / TG_S);
  C.h = Math.ceil(g.map.H / TG_S);
  C.b = new Array(C.w * C.h).fill(null);
  C.cells = [];
  let seen = new Set(),
    CW = g.map.CW,
    CH = g.map.CH;
  for (let s of C.L) {
    let ex = (Math.abs(s.dx) * s.L) / 2,
      ez = (Math.abs(s.dz) * s.L) / 2;
    for (let j = Math.max(0, ((s.z - ez) / TG_S) | 0); j <= Math.min(C.h - 1, ((s.z + ez) / TG_S) | 0); j++)
      for (let i = Math.max(0, ((s.x - ex) / TG_S) | 0); i <= Math.min(C.w - 1, ((s.x + ex) / TG_S) | 0); i++) (C.b[j * C.w + i] ||= []).push(s);
    for (let j = Math.max(0, ((s.z - ez - 2) / xn) | 0); j <= Math.min(CH - 1, ((s.z + ez + 2) / xn) | 0); j++)
      for (let i = Math.max(0, ((s.x - ex - 2) / xn) | 0); i <= Math.min(CW - 1, ((s.x + ex + 2) / xn) | 0); i++) {
        let k = j * CW + i;
        !seen.has(k) && tgD(s, (i + 0.5) * xn, (j + 0.5) * xn) <= TG.band && (seen.add(k), C.cells.push(k));
      }
  }
  return C;
}
/* khoảng cách từ một điểm tới đường giữa của đoạn tường */
function tgD(s, x, z) {
  let a = x - s.x,
    b = z - s.z,
    u = a * s.dx + b * s.dz,
    h = s.L / 2;
  u = u > h ? h : u < -h ? -h : u;
  return Math.hypot(a - u * s.dx, b - u * s.dz);
}
/* điểm trên đường giữa gần (x, z) nhất */
function tgFoot(s, x, z) {
  let h = s.L / 2,
    u = Math.max(-h, Math.min(h, (x - s.x) * s.dx + (z - s.z) * s.dz));
  return [s.x + u * s.dx, s.z + u * s.dz];
}
/* đoạn thẳng (x0, z0)–(x1, z1) có cắt đoạn tường s không */
function tgCut(s, x0, z0, x1, z1) {
  let a0 = (x0 - s.x) * -s.dz + (z0 - s.z) * s.dx,
    a1 = (x1 - s.x) * -s.dz + (z1 - s.z) * s.dx;
  if (a0 > 0 === a1 > 0) return !1;
  let k = a0 / (a0 - a1),
    u = (x0 + (x1 - x0) * k - s.x) * s.dx + (z0 + (z1 - z0) * k - s.z) * s.dz;
  return Math.abs(u) <= s.L / 2;
}
Ki.prototype.tgCross = function (x0, z0, x1, z1) {
  if (!this.tgN) return !1;
  for (let s of tgMap(this).L) if (tgCut(s, x0, z0, x1, z1)) return !0;
  return !1;
};
/* lính nấp sau tường: đường đạn cắt một đoạn tường cách người lính không quá 7 ô */
Ki.prototype.tgCover = function (x0, z0, x1, z1) {
  if (!this.tgN) return !1;
  for (let s of tgMap(this).L) if (tgD(s, x1, z1) <= 7 && tgCut(s, x0, z0, x1, z1)) return !0;
  return !1;
};
/* giá đi cho bảng đường của quái: a = bảng giá có sẵn (đi vòng, né hỏa lực) hoặc null */
Ki.prototype.tgExtra = function (a) {
  if (!this.tgN) return a;
  let r = a ? a.slice() : new Float32Array(this.map.CW * this.map.CH).fill(1);
  for (let k of tgMap(this).cells) r[k] *= TG.cost;
  return r;
};
/* ---------- chặn bước đi ---------- */
/* kết quả của tgStep: bước đi còn lại sau khi vướng tường */
var tgX = 0;
var tgZ = 0;
var TG_ON = 0;
function tgHitAt(C, x0, z0, x1, z1, R, far) {
  let best = null,
    bd = 1e9,
    w = C.w,
    i0 = Math.max(0, ((Math.min(x0, x1) - R) / TG_S) | 0),
    i1 = Math.min(w - 1, ((Math.max(x0, x1) + R) / TG_S) | 0),
    j0 = Math.max(0, ((Math.min(z0, z1) - R) / TG_S) | 0),
    j1 = Math.min(C.h - 1, ((Math.max(z0, z1) + R) / TG_S) | 0);
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      let B = C.b[j * w + i];
      if (!B) continue;
      for (let s of B) {
        if (!(s.hp > 0)) continue;
        let d1 = tgD(s, x1, z1),
          cut = far && tgCut(s, x0, z0, x1, z1);
        if (d1 >= R && !cut) continue;
        if (!cut && d1 >= tgD(s, x0, z0) - 1e-4) continue;
        cut && (d1 = 0);
        d1 < bd && ((bd = d1), (best = s));
      }
    }
  return best;
}
/* quái m muốn bước (ex, ez)·len. Trả về false nếu đi được nguyên bước, true nếu vướng (bước còn lại nằm trong tgX, tgZ) */
function tgStep(g, m, ex, ez, len) {
  let C = tgMap(g),
    x0 = m.x,
    z0 = m.z,
    R = TG.hw + m.r * TG.body,
    x1 = x0 + ex * len,
    z1 = z0 + ez * len,
    far = len > 2,
    W = tgHitAt(C, x0, z0, x1, z1, R, far);
  if (!W) return !1;
  let tx = 0,
    tz = 0,
    H = W;
  for (let k = 0; k < 2 && H; k++) {
    /* trượt dọc theo tường: bỏ phần bước hướng vào tường, chỉ tiến tới sát mép */
    let [fx, fz] = tgFoot(H, x0, z0),
      nx = x0 - fx,
      nz = z0 - fz,
      d = Math.hypot(nx, nz);
    d > 0.01 ? ((nx /= d), (nz /= d)) : ((nx = -H.dz), (nz = H.dx));
    let dx = x1 - x0,
      dz = z1 - z0,
      inn = dx * nx + dz * nz,
      cap = -Math.max(0, d - R - 0.02);
    inn < cap && ((dx += (cap - inn) * nx), (dz += (cap - inn) * nz));
    x1 = x0 + dx;
    z1 = z0 + dz;
    tx = dx;
    tz = dz;
    H = tgHitAt(C, x0, z0, x1, z1, R, far);
  }
  H && (tx = tz = 0);
  if (TG_ON) {
    let go = Math.hypot(tx, tz) / (len || 1),
      w = tgWant(g, m, W, go);
    if (w === 1) {
      m.wb = W;
      m.wbU = g.time + 0.7;
    } else if (w && go < 0.35 && !H) {
      /* đi vòng mà đang đâm thẳng vào tường: men theo tường về phía có lối */
      let sx = W.dx * w[0] * len,
        sz = W.dz * w[0] * len;
      tgHitAt(C, x0, z0, x0 + sx, z0 + sz, R, far) || ((tx = sx), (tz = sz));
    }
    m.whU = g.time;
    m.wh = W;
  }
  tgX = tx;
  tgZ = tz;
  return !0;
}
/* con quái vướng đoạn W: 1 = phá, 0 = trượt tiếp, [±1] = đi vòng theo chiều đó. Hỏi bảng đường nó đang theo: sang bên kia tường gần hơn hẳn thì phá */
function tgWant(g, m, W, go) {
  if (m.wbU > g.time) return 1;
  let F = m.skF;
  if (F && F.tgv === g.tgVer) {
    let M = g.map,
      [fx, fz] = tgFoot(W, m.x, m.z),
      nx = m.x - fx,
      nz = m.z - fz,
      d = Math.hypot(nx, nz) || 1,
      q = Math.max(4.5, d);
    nx /= d;
    nz /= d;
    let a = M.distAt(F, fx + nx * q, fz + nz * q),
      b = M.distAt(F, fx - nx * 4.5, fz - nz * 4.5);
    if (a < Zs && b < Zs) {
      if (a - b >= TG.round) return 1;
      if (go > 0.35) return 0;
      let l = M.distAt(F, m.x + W.dx * 6, m.z + W.dz * 6),
        r = M.distAt(F, m.x - W.dx * 6, m.z - W.dz * 6);
      return l >= Zs && r >= Zs ? 1 : [l <= r ? 1 : -1];
    }
  }
  return go < 0.6 ? 1 : 0;
}
/* ---------- quái phá tường ---------- */
Ki.prototype.tgSeen = function (r) {
  let s = r.wb;
  if (!s) return null;
  if (!(r.wbU > this.time) || !(s.hp > 0)) return (r.wb = null);
  return tgD(s, r.x, r.z) > TG.hw + r.r * TG.body + 3 ? (r.wb = null) : s;
};
Ki.prototype.tgBite = function (r, o, s, t) {
  let [fx, fz] = tgFoot(s, r.x, r.z),
    a = fx - r.x,
    b = fz - r.z;
  r.yaw = Zn(r.yaw, Math.atan2(a, b), t * (o.big ? 4 : 12));
  r.attacking = !0;
  if (o.boom) r.hp = 0;
  else if (o.smash) r.cd <= 0 && ((r.cd = o.rof), (r.atk = 1));
  else if (o.shoot) {
    if (r.cd > 0) return;
    r.cd = o.rof;
    this.hurt(s, o.dmg * r.dmg);
    this.ctDoi(r, o.dmg * r.dmg);
    this.events.push({ k: "spike", x: r.x, z: r.z, y: this.terrain.at(r.x, r.z) + o.h * 0.75, tx: fx, tz: fz });
  } else if (o.spit) {
    if (r.cd > 0) return;
    r.cd = o.rof;
    this.shells.push(mkShell({ kind: "acid", sx: r.x, sz: r.z, sy: 7, tx: fx, tz: fz, t: 0, T: 0.4, dmg: o.dmg * r.dmg, splash: o.splash, arc: 3 }));
    this.events.push({ k: "spit", x: r.x, z: r.z });
  } else this.hurt(s, (o.dps || 20) * r.dmg * t), this.ctDoi(r, (o.dps || 20) * r.dmg * t);
};
/* Boss và quái đặc biệt: không dừng lại cắn, cứ húc tới */
Ki.prototype.tgRam = function (r, o, t) {
  let s = this.tgSeen(r);
  if (!s) return;
  let k = s.max * (o.boss ? TG.boss : TG.spec) * t;
  this.hurt(s, k);
  if (r.rmT > this.time) return;
  r.rmT = this.time + 0.45;
  let [fx, fz] = tgFoot(s, r.x, r.z);
  this.events.push({ k: "tghit", x: fx, z: fz, big: 1 });
};
/* sát thương lan của quái lên tường; có thể trúng nhiều đoạn */
Ki.prototype.tgBlast = function (x, z, R, e) {
  for (let s of this.tg) s.hp > 0 && tgD(s, x, z) - TG.hw < R && this.hurt(s, e);
};
var tgNear = (g, x, z, R) => (g.tg.length ? g.tg.filter((s) => s.hp > 0 && tgD(s, x, z) - TG.hw <= R) : g.tg);
/* ---------- mỗi bước ---------- */
Ki.prototype.tgCount = function () {
  this.tgVer++;
  this.tgN = this.tg.filter(tgSolid).length;
};
Ki.prototype.stepTg = function (t) {
  if (!this.tg.length) return;
  let ch = !1,
    dead = !1;
  for (let s of this.tg) {
    s.hit > 0 && (s.hit -= t);
    if (!(s.hp > 0)) {
      dead = ch = !0;
      this.events.push({ k: "tgdown", x: s.x, z: s.z, dx: s.dx, dz: s.dz, L: s.L });
      continue;
    }
    if (s.prog >= 1) continue;
    if (s.wait > 0) {
      s.wait -= t;
      continue;
    }
    let k = Math.min(1 - s.prog, t / TG.time);
    s.prog += k;
    s.hp = Math.min(s.max, s.hp + s.max * (1 - TG.birth) * k);
    if (s.prog >= 1 - 1e-6) {
      s.prog = 1;
      ch = !0;
      this.events.push({ k: "tgup", x: s.x, z: s.z, dx: s.dx, dz: s.dz, L: s.L });
    }
  }
  dead && (this.tg = this.tg.filter((s) => s.hp > 0));
  ch && this.tgCount();
};
/* ---------- xây ---------- */
var tgEnds = (s) => [
  [s.x - (s.dx * s.L) / 2, s.z - (s.dz * s.L) / 2],
  [s.x + (s.dx * s.L) / 2, s.z + (s.dz * s.L) / 2],
];
/* chỗ này có đứng tường được không: 1 được, 2 đá vụn (nghiền đi), 0 vách, nước sâu (đã tự chặn), -1 axit, dung nham */
function tgGround(g, x, z) {
  let M = g.map;
  if (x < 1 || z < 1 || x >= M.W - 1 || z >= M.H - 1) return 0;
  let c = M.codeAt(x, z);
  if (c === re.LAVA || c === re.ACID) return -1;
  if (c === re.ROCK) return 2;
  return M.ok(x, z, 0) ? 1 : 0;
}
/* bắt dính một đầu: [x, z, đã dính vào đâu ("cot" cột tường cũ, "nha" công trình, "" không)] */
function tgSnap(g, x, z) {
  let b = null,
    bd = TG.snap;
  for (let s of g.tg)
    if (s.hp > 0)
      for (let e of tgEnds(s)) {
        let d = At(e[0] - x, e[1] - z);
        d < bd && ((bd = d), (b = [e[0], e[1], "cot"]));
      }
  if (b) return b;
  for (let w of g.works) if (w.hp > 0 && At(w.x - x, w.z - z) < w.r + 4) return [w.x, w.z, "nha"];
  return [x, z, ""];
}
/* chia đường kéo thành từng đoạn: {S: [{x, z, dx, dz, L, ok, why, skip}], n, cost, why, x0, z0, x1, z1} */
Ki.prototype.tgPlan = function (x0, z0, x1, z1) {
  let K = oe.tuong,
    gia = giaCT("tuong", this),
    out = { S: [], n: 0, cost: [0, 0, 0], why: "", x0, z0, x1, z1 },
    A = tgSnap(this, x0, z0),
    B = tgSnap(this, x1, z1),
    D = At(B[0] - A[0], B[1] - A[1]);
  if (D < TG.min) {
    /* hai đầu cùng dính vào một cột: đường ngắn thì lấy đúng chỗ người chơi kéo tới */
    B = [x1, z1, ""];
    D = At(B[0] - A[0], B[1] - A[1]);
    if (D < TG.min) return (out.why = "Kéo dài thêm để thành một đoạn tường"), out;
  }
  let dx = (B[0] - A[0]) / D,
    dz = (B[1] - A[1]) / D,
    /* đầu tự do ở gần vách thì kéo dài tới vách */
    ext = (E, k) => {
      if (E[2]) return 0;
      for (let q = 0; q <= TG.reach; q += 0.5) {
        let c = tgGround(this, E[0] + dx * k * q, E[1] + dz * k * q);
        if (c === 0) return q ? q + 0.8 : 0;
        if (c < 0) return 0;
      }
      return 0;
    },
    a = ext(A, -1),
    b = ext(B, 1);
  A = [A[0] - dx * a, A[1] - dz * a, A[2]];
  B = [B[0] + dx * b, B[1] + dz * b, B[2]];
  D += a + b;
  (out.x0 = A[0]), (out.z0 = A[1]), (out.x1 = B[0]), (out.z1 = B[1]);
  let n = Math.max(1, Math.ceil(D / TG.seg - 0.05)),
    L = D / n,
    have = this.tg.filter((s) => s.hp > 0).length,
    left = this.res.slice(),
    mons = this.mons.filter((m) => m.hp > 0 && !m.den && !(m.alt > 5) && !m.under && !Nt[m.type].fly && tgD({ x: (A[0] + B[0]) / 2, z: (A[1] + B[1]) / 2, dx, dz, L: D }, m.x, m.z) < TG.hw + m.r);
  for (let i = 0; i < n; i++) {
    let s = { x: A[0] + dx * L * (i + 0.5), z: A[1] + dz * L * (i + 0.5), dx, dz, L, ok: !1, skip: !1, why: "" },
      N = Math.max(4, Math.ceil(L)),
      go = 0,
      bad = 0,
      nha = 0;
    out.S.push(s);
    for (let j = 0; j < N; j++) {
      let u = ((j + 0.5) / N - 0.5) * L,
        x = s.x + dx * u,
        z = s.z + dz * u,
        c = tgGround(this, x, z);
      if (this.works.some((w) => w.hp > 0 && At(w.x - x, w.z - z) < w.r * 0.8)) nha++;
      else c > 0 ? go++ : c < 0 && bad++;
    }
    if (bad) s.why = "Tường không đứng được trên hồ axit hoặc dung nham";
    /* cả đoạn nằm trong vách hoặc trong nhà: chỗ đó đã tự chặn, bỏ qua và không tính tiền */
    else if (go < 1 || go + nha < N * 0.12) s.skip = !0;
    else if (this.tg.some((q) => q.hp > 0 && Math.abs(q.dx * dx + q.dz * dz) > 0.94 && tgD(q, s.x, s.z) < 1.6 && tgD(s, q.x, q.z) < 1.6)) s.skip = !0;
    else if (this.bases.some((q) => tgD(s, q.x, q.z) < kn + 4) || this.points.some((q) => tgD(s, q.x, q.z) < kn + 4)) s.why = "Chừa chỗ quanh căn cứ";
    else if (this.mines.some((q) => tgD(s, q.x, q.z) < 14)) s.why = "Chừa chỗ cho mỏ";
    else if (this.mons.some((m) => m.den && m.hp > 0 && tgD(s, m.x, m.z) < Hw)) s.why = "Quá gần ổ quái";
    else if (mons.some((m) => tgD(s, m.x, m.z) < TG.hw + m.r)) s.why = "Có quái đang đứng ở đó";
    else if (have + out.n >= K.max) s.why = `Tối đa ${K.max} đoạn tường`;
    else if (!gia.every((c, k) => left[k] >= c)) s.why = "Không đủ tài nguyên";
    else {
      s.ok = !0;
      out.n++;
      gia.forEach((c, k) => ((left[k] -= c), (out.cost[k] += c)));
    }
  }
  if (!out.n) out.why = out.S.find((s) => s.why)?.why || (out.S.some((s) => s.skip) ? "Chỗ này đã kín, không cần xây thêm" : "Không xây được ở đây");
  return out;
};
Ki.prototype.tgBuild = function (x0, z0, x1, z1) {
  if (this.state !== "play") return "Trận đã kết thúc";
  let P = this.tgPlan(x0, z0, x1, z1);
  if (!P.n) return P.why;
  this.pay(P.cost);
  let K = oe.tuong,
    k = 0;
  for (let s of P.S) {
    if (!s.ok) continue;
    for (let u = -s.L / 2; u <= s.L / 2; u += 1) this.map.codeAt(s.x + s.dx * u, s.z + s.dz * u) === re.ROCK && this.crush(s.x + s.dx * u, s.z + s.dz * u, 1.8);
    let max = K.hp * this.hpBonus;
    this.tg.push({ id: this.nextId++, build: !0, type: "tuong", x: s.x, z: s.z, dx: s.dx, dz: s.dz, L: s.L, r: K.r, hp: max * TG.birth, max, prog: 0, wait: k++ * TG.gap, hit: 0 });
  }
  this.events.push({ k: "tgplace", x: (P.x0 + P.x1) / 2, z: (P.z0 + P.z1) / 2, n: P.n });
  return "";
};
/* tháo: trả lại một phần giá theo máu còn lại. ids: danh sách mã đoạn */
Ki.prototype.tgBack = function (ids) {
  let S = new Set(ids),
    out = [0, 0, 0];
  for (let s of this.tg) S.has(s.id) && s.hp > 0 && giaCT("tuong", this).forEach((c, k) => (out[k] += c * TG.back * (s.hp / s.max)));
  return out.map((v) => Math.floor(v));
};
Ki.prototype.tgSell = function (ids) {
  let S = new Set(ids),
    A = this.tg.filter((s) => S.has(s.id) && s.hp > 0);
  if (!A.length) return "Đoạn tường này không còn nữa";
  this.tgBack(ids).forEach((v, k) => (this.res[k] += v));
  for (let s of A) this.events.push({ k: "tgsell", x: s.x, z: s.z, dx: s.dx, dz: s.dz, L: s.L });
  this.tg = this.tg.filter((s) => !S.has(s.id));
  this.tgCount();
  return "";
};
/* những đoạn nối liền với đoạn id (đầu này chạm đầu kia, hoặc hai đoạn cắt nhau) */
Ki.prototype.tgChain = function (id) {
  let q = [this.tg.find((s) => s.id === id)].filter(Boolean),
    got = new Set(q.map((s) => s.id));
  while (q.length) {
    let s = q.pop();
    for (let o of this.tg)
      if (!got.has(o.id) && o.hp > 0 && (tgEnds(o).some((e) => tgD(s, e[0], e[1]) < 2.5) || tgEnds(s).some((e) => tgD(o, e[0], e[1]) < 2.5))) got.add(o.id), q.push(o);
  }
  return [...got];
};
/* bản lưu của phiên bản trước chưa có tường và lô cốt */
function tgOld(g) {
  g.tg ||= [];
  g.tgVer ||= 0;
  g.tgN ||= 0;
  g.lcN ||= 0;
}
