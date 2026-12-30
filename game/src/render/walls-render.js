/**
 * Vẽ tường phòng thủ và hiệu ứng của tường, lô cốt (V45). Mô hình ở models/bunker-models.js, luật ở units/walls.js.
 *  - Mỗi đoạn tường là một thể hiện của mô hình "tuong", kéo theo chiều dài thật và nghiêng theo mặt đất ở hai đầu; cột "tuong_tru" đứng ở chỗ hai đoạn gặp nhau.
 *  - Đang dựng: cả đoạn trồi lên từ mặt đất. Quân ta đi ngang: tấm chắn hạ xuống rồi dựng lại (chỉ là hình, luật chặn quái không đổi). Hư: tấm chắn xô lệch dần, bốc khói.
 *  - Không vẽ viền sáng quanh tường.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const TGV = { m: new Map(), key: "", posts: [], mat: new Kt(), k: 0 };
/* cột ở hai đầu mỗi đoạn, chỗ hai đoạn chung đầu chỉ một cột */
function tgPosts(g) {
  let key = g.tg.length + "|" + g.tgVer + "|" + (g.tg.at(-1)?.id || 0);
  if (TGV.key === key && TGV.g === g) return TGV.posts;
  TGV.key = key;
  TGV.g = g;
  let P = [];
  for (let s of g.tg)
    for (let [x, z] of tgEnds(s)) {
      let p = P.find((q) => At(q.x - x, q.z - z) < 1.4);
      p ? p.s.push(s) : P.push({ x, z, yaw: Math.atan2(-s.dz, s.dx), s: [s] });
    }
  let live = new Set(g.tg.map((s) => s.id));
  for (let id of TGV.m.keys()) live.has(id) || TGV.m.delete(id);
  return (TGV.posts = P);
}
Gf.prototype.tgDraw = function (g, dt, terr, seen) {
  if (!g.tg.length) return;
  let R = this.rig.tuong,
    S = this.baked.tuong.scale,
    H = 7.8,
    T = TGV.mat,
    n = 0;
  TGV.k++;
  for (let s of g.tg) {
    if (!(s.hp > 0) || !seen(s.x, s.z, 10)) continue;
    let V = TGV.m.get(s.id);
    V || TGV.m.set(s.id, (V = { o: 0, on: !1 }));
    let hx = (s.dx * s.L) / 2,
      hz = (s.dz * s.L) / 2,
      ya = terr.at(s.x - hx, s.z - hz),
      yb = terr.at(s.x + hx, s.z + hz),
      ym = terr.at(s.x, s.z),
      line = (ya + yb) / 2,
      y0 = line + Math.max(-1.6, Math.min(1.2, (ym - line) * 0.7)) - (1 - s.prog) * H,
      k = (S * s.L) / FORT_L,
      e = T.elements;
    /* có quân ta đang đi ngang: hỏi mỗi vài khung một lần */
    if ((TGV.k + s.id) % 8 === 0) {
      V.on = !1;
      if (s.prog >= 1 && !(s.hit > 0)) g.dhash.each(s.x, s.z, s.L / 2 + 6, (d) => !V.on && !ee[d.type].aircraft && (d.state === "move" || d.walking > 0) && tgD(s, d.x, d.z) < d.r + 4 && (V.on = !0));
    }
    V.o += ((V.on ? 1 : 0) - V.o) * Math.min(1, dt * 7);
    e[0] = s.dx * k;
    e[1] = ((yb - ya) / s.L) * k;
    e[2] = s.dz * k;
    e[4] = e[6] = 0;
    e[5] = S;
    e[8] = -s.dz * S;
    e[9] = 0;
    e[10] = s.dx * S;
    e[12] = s.x;
    e[13] = y0;
    e[14] = s.z;
    e[3] = e[7] = e[11] = 0;
    e[15] = 1;
    let q = s.hp / s.max,
      c = V.o > 0.03 || V.on ? "ha" : s.prog < 1 || q > 0.66 ? "idle" : q > 0.33 ? "nut" : "vo";
    R.push(T, c, c === "ha" ? Ri(V.o, 0, 0.999) : 0);
    let u = (ft() - 0.5) * s.L;
    if (s.prog < 1) {
      s.wait > 0 || (ft() < dt * 16 && (this.sparks(s.x + s.dx * u, ym + s.prog * H, s.z + s.dz * u, 4, 12, [1.5, 3.4, 5], 0.7, 0.35), ft() < 0.4 && this.puff(s.x + s.dx * u, ym + 1, s.z + s.dz * u, 1.6, 5, 0.9, 0.4, 0.5, 0, 3, 0)));
      continue;
    }
    if (s.hit > 0 && n < 14 && ft() < dt * 9) n++, this.sparks(s.x + s.dx * u, ym + 1.5 + ft() * 4, s.z + s.dz * u, 4, 14, [4, 2, 0.8], 0.75, 0.3);
    if (q < 0.4 && ft() < dt * 3) this.puff(s.x + s.dx * u, ym + 4, s.z + s.dz * u, 1.4, 5, 1.8, 0.2, 0.55, 1, 4, 0);
    if (q < 0.2 && ft() < dt * 4) this.flame(s.x + s.dx * u, ym + 3, s.z + s.dz * u, 1.2, 2.6, 0.45, [2.6, 0.9, 0.2], 0, 4, 0);
  }
  let Q = this.rig.tuong_tru,
    SQ = this.baked.tuong_tru.scale;
  for (let p of tgPosts(g)) {
    if (!seen(p.x, p.z, 4)) continue;
    let pr = 0;
    for (let s of p.s) s.hp > 0 && s.prog > pr && (pr = s.prog);
    if (!pr) continue;
    T.makeRotationY(p.yaw).scale(TGV.v.set(SQ, SQ, SQ));
    T.setPosition(p.x, terr.at(p.x, p.z) - (1 - pr) * H, p.z);
    Q.push(T, "idle", 0);
  }
};
TGV.v = new nt(1, 1, 1);
/* hiệu ứng theo sự kiện. Trả về true nếu là sự kiện của tường, lô cốt */
function tgEv(R, t) {
  let y = (x, z) => R.heightAt(x, z),
    each = (n, f) => {
      for (let i = 0; i < n; i++) {
        let u = ((i + 0.5) / n - 0.5) * t.L;
        f(t.x + t.dx * u, t.z + t.dz * u, i);
      }
    };
  switch (t.k) {
    case "tgplace":
    case "lcgo":
      return !0;
    case "tgup":
      each(3, (x, z) => R.puff(x, y(x, z) + 0.8, z, 1.6, 5, 0.8, 0.42, 0.5, 0, 2, 0));
      R.flash1(t.x, y(t.x, t.z) + 5, t.z, 7, [1.4, 4, 3], 0.18);
      return !0;
    case "tghit": {
      let a = y(t.x, t.z) + 3;
      R.sparks(t.x, a, t.z, 16, 26, [5, 2.6, 0.9], 1, 0.4);
      R.chunks_(t.x, t.z, 6, 14, 0.5, [8161694, 4410460, 1514017]);
      R.puff(t.x, a, t.z, 2, 7, 0.9, 0.34, 0.6, 0, 3, 0);
      R.jolt(t.x, t.z, 0.4);
      return !0;
    }
    case "tgdown":
      each(4, (x, z, i) => {
        let a = y(x, z);
        R.puff(x, a + 2, z, 2.4, 9, 1.6 + ft() * 0.8, 0.26, 0.75, (ft() - 0.5) * 4, 4, (ft() - 0.5) * 4, 0.1);
        R.chunks_(x, z, 7, 15, 0.6, [8161694, 4410460, 1514017]);
        i % 2 || R.flame(x, a + 2, z, 2.4, 6, 0.5, [2.8, 1, 0.2], 0, 6, 0);
      });
      R.sparks(t.x, y(t.x, t.z) + 4, t.z, 18, 24, [5, 2.4, 0.8], 0.9, 0.5);
      R.leaveRubble(t.x, t.z, t.L * 0.38, 9, 0.7);
      R.jolt(t.x, t.z, 0.6);
      return !0;
    case "tgsell":
      each(3, (x, z) => R.puff(x, y(x, z) + 1.5, z, 2, 6, 0.9, 0.42, 0.55, 0, 2, 0));
      R.sparks(t.x, y(t.x, t.z) + 4, t.z, 10, 14, [1.5, 3.4, 5], 0.8, 0.4);
      return !0;
    case "lcgun": {
      let a = t.aim,
        c = y(t.x, t.z) + 10.6,
        l = [t.tx, y(t.tx, t.tz) + 2 + (t.ty || 0), t.tz],
        q = (TGV.g2 = -(TGV.g2 || 1)),
        d = [t.x + Math.sin(a) * 7.2 + Math.cos(a) * 0.84 * q, c, t.z + Math.cos(a) * 7.2 - Math.sin(a) * 0.84 * q];
      R.beam(d, l, 0.2, 0.07, 16764006, 2.2);
      R.flash1(...d, 2.8, [5, 3, 1.1], 0.06);
      R.fx.length > 900 || R.sparks(...l, 3, 13, [4.4, 2.6, 1], 0.65, 0.25);
      return !0;
    }
    case "lcin":
      R.puff(t.x - 6, y(t.x, t.z) + 1, t.z, 1.4, 4, 0.6, 0.45, 0.4, 0, 1.5, 0);
      return !0;
    case "lcfall":
      R.dustRing(t.x, t.z, 7, 12);
      return !0;
  }
  return !1;
}
