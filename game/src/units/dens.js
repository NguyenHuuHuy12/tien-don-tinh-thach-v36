/**
 * Ổ quái: lệnh đánh ổ, ổ ngủ trong chiến dịch, lính gác theo mốc máu, tên và thanh máu.
 *  - Chọn quân rồi bấm thẳng vào ổ: từng loại quân tới đúng tầm bắn của mình (chỗ nhìn thấy ổ, không bị vách chắn) rồi dồn hỏa lực vào ổ.
 *    Quái tới sát 14 ô thì quân tự vệ trước, dọn xong lại bắn ổ. Ra lệnh đi chỗ khác thì thôi đánh ổ.
 *  - Chiến dịch: ổ nào cũng phá được. Ổ "ngủ" chỉ là không cho quái ra theo đợt; quân không tự bắn nó cho tới khi người chơi ra lệnh đánh
 *    hoặc nó trúng đòn (pháo kích, đạn lạc). Phá ổ phụ được thưởng tài nguyên.
 *  - Lính gác chiến dịch: một tốp khi bắt đầu bị đánh và mỗi lần mất thêm 25% máu (tối đa 4 tốp), không ra vô hạn.
 *    Thử thách giữ luật cũ: cứ 6 giây bị đánh là một tốp.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const DEN_SELF = 14;
/* phần thưởng phá ổ trong chiến dịch so với bản gốc, theo màn */
const CAMP_DEN_PAY = [0.3, 0.3, 0.35, 0.4, 0.5, 0.6];
var denPay = (g) => Gw.map((v) => Math.round((v * (g.camp ? CAMP_DEN_PAY[g.camp.mi] ?? 0.5 : 1)) / 10) * 10);
/* ổ ngủ bị đánh thức */
Ki.prototype.denWake = function (m) {
  if (!m.campSleep || m.campHunt) return;
  m.campHunt = !0;
  (!this.needSight || m.known) && this.events.push({ k: "camptoast", text: `Ổ ${m.den} đã thức: phá được ổ này để nhận thưởng ${denPay(this).map((v, i) => v + " " + co[i]).join(", ")}.` });
};
/* tốp gác tiếp theo có ra không (gọi mỗi 6 giây khi ổ vừa mất máu) */
Ki.prototype.denGuard = function (m) {
  if (!this.camp) return !0;
  let k = Math.min(3, Math.floor((1 - m.hp / m.max) * 4));
  if (m.gk !== void 0 && k <= m.gk) return !1;
  m.gk = k;
  return !0;
};
/* điều quân tới sát một ổ (kể cả ổ chưa nhìn thấy hay đang ngủ) cũng là muốn đánh nó: đánh thức và ưu tiên bắn ổ khi tới nơi */
Ki.prototype.denNear = function (ids, x, z) {
  let m = this.mons.find((m) => m.den && m.hp > 0 && At(m.x - x, m.z - z) < m.r + 20);
  if (m) this.denWake(m);
  for (let u of this.defs) ids.has(u.id) && (m || u.foc) && (u.foc = m ? m.id : null);
};
/* mục tiêu của quân đang được lệnh đánh ổ */
Ki.prototype.denFocus = function (t, R, eye, cur) {
  let m = this.mons.find((q) => q.id === t.foc);
  if (!m || !(m.hp > 0)) return (t.foc = null), cur;
  let d = At(m.x - t.x, m.z - t.z) - m.r;
  if (d > R || d + m.r < (ee[t.type].minRange || 0) || !this.canSee(m) || (eye && !this.shot(eye, m))) return cur;
  if (cur && cur !== m && !Nt[cur.type].den && At(cur.x - t.x, cur.z - t.z) - cur.r - t.r < DEN_SELF) return cur;
  return m;
};
/* chỗ đứng bắn ổ: cách ổ D ô, về phía nhóm quân trước, xoay dần tới khi tìm được chỗ đi được và nhìn thấy ổ */
Ki.prototype.denSpot = function (m, x, z, D, cls, eyeH, direct) {
  let a0 = Math.atan2(x - m.x, z - m.z);
  for (let D1 of [D, D * 0.75, D * 0.5])
    for (let k = 0; k < 15; k++) {
      let a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.42,
        q = this.map.nearestOk(m.x + Math.sin(a) * D1, m.z + Math.cos(a) * D1, cls, 8);
      if (!q || At(q[0] - m.x, q[1] - m.z) > D + 6) continue;
      if (direct && !this.map.clearShot(q[0], q[1], this.terrain.at(q[0], q[1]) + eyeH, m.x, m.z, this.monY(m))) continue;
      return q;
    }
  return this.map.nearestOk(m.x, m.z, cls, 40);
};
/* lệnh đánh ổ cho nhóm quân đang chọn; trả về số quân nhận lệnh */
Ki.prototype.attackDen = function (ids, m) {
  let L = this.defs.filter((d) => ids.has(d.id) && d.hp > 0 && d.state !== "board" && !ee[d.type].worker);
  if (!L.length || !m || !(m.hp > 0)) return 0;
  this.denWake(m);
  let G = new Map();
  for (let d of L) {
    let K = ee[d.type],
      R = this.rangeOf(d) || K.range || 10,
      far = K.kind === "arty" || K.kind === "rocket",
      dist = At(d.x - m.x, d.z - m.z);
    d.foc = m.id;
    /* pháo, tên lửa đang đủ tầm thì đứng yên bắn luôn */
    if (far && dist < R - 4 && dist > (K.minRange || 0) + 4) continue;
    let D = far ? Math.max((K.minRange || 0) + 12, R * 0.82) : R <= 14 ? m.r + d.r + 1 : m.r + R * 0.68,
      k = K.aircraft ? "air" : Math.round(D / 6) + "|" + d.cls;
    G.has(k) || G.set(k, { D, l: [], direct: !far && !K.aircraft });
    G.get(k).l.push(d);
  }
  for (let q of G.values()) {
    let n = q.l.length,
      x = q.l.reduce((s, d) => s + d.x, 0) / n,
      z = q.l.reduce((s, d) => s + d.z, 0) / n,
      d0 = q.l[0],
      p = this.denSpot(m, x, z, q.D, ee[d0.type].aircraft ? 0 : d0.cls, (ee[d0.type].h || 6) * 0.8, q.direct);
    p && this.order(new Set(q.l.map((d) => d.id)), p[0], p[1]);
    for (let d of q.l) d.foc = m.id;
  }
  return L.length;
};
/* ổ dưới con trỏ (chỉ ổ đã nhìn thấy) */
function denAtScreen(s, t) {
  let e = null,
    n = 1e9;
  for (let m of mt.mons) {
    if (!m.den || m.hp <= 0 || (mt.needSight && !m.known)) continue;
    let [x, y, q] = vt.toScreenK(m.x, vt.heightAt(m.x, m.z) + 7, m.z),
      d = Math.hypot(x - s, y - t);
    d < Math.max(20, m.r * vt.zoom * q * 1.15) && d < n && ((n = d), (e = m));
  }
  return e;
}
/* Boss hoặc quái đặc biệt đang nhìn thấy dưới con trỏ: chọn quân rồi bấm vào là cả nhóm dồn hỏa lực, dùng chung lệnh với đánh ổ */
var focBig = (m) => campIsBoss(m.type) || /^s\d\d$/.test(m.type);
function bigAtScreen(s, t) {
  let e = null,
    n = 1e9;
  for (let m of mt.mons) {
    if (!focBig(m) || m.hp <= 0 || m.under || !mt.canSee(m)) continue;
    let [x, y, q] = vt.toScreenK(m.x, vt.heightAt(m.x, m.z) + (m.alt || 0) + m.r * 0.8, m.z),
      d = Math.hypot(x - s, y - t);
    d < Math.max(22, m.r * vt.zoom * q * 1.1) && d < n && ((n = d), (e = m));
  }
  return e;
}
/* vòng đỏ dưới chân con đang bị nhóm được chọn dồn hỏa lực */
function focMarks() {
  if (!Ne.size) return;
  let done = new Set();
  for (let d of mt.defs) d.foc && Ne.has(d.id) && done.add(d.foc);
  if (!done.size) return;
  for (let m of mt.mons)
    if (done.has(m.id) && !m.den && m.hp > 0 && mt.canSee(m)) pn(m.x, m.z, m.r * 1.25 + 1.5, `rgba(255,93,122,${(0.7 + 0.25 * Math.sin(performance.now() / 140)).toFixed(2)})`, 2.5, null, [10, 6]);
}
/* ổ là mục tiêu của đợt đang chơi */
var denGoal = (g, m) => !!(g.camp && CAMP_S[g.camp.id]?.waves[g.camp.wi]?.den?.includes(m.den));
/* tên và thanh máu trên ổ */
function denLabel(m, x, y, w) {
  let goal = denGoal(mt, m),
    nap = m.campSleep && !m.campHunt,
    pc = m.hp < m.max ? ` · ${Math.max(1, Math.ceil((m.hp / m.max) * 100))}%` : "";
  Mi(goal ? `Mục tiêu: ổ ${m.den}${pc}` : `Ổ quái ${m.den}${nap ? " · đang ngủ" : pc}`, x, y - 6, goal ? "#ffd070" : nap ? "#b99ab0" : "#ff8ab8", goal ? 13 : 12);
  (!nap || pc) && Rr(x, y, w, m.hp / m.max, goal ? "#ffb43a" : "#ff5d9a");
  /* quân đang chọn được lệnh đánh ổ này */
  for (let d of mt.defs)
    if (d.foc === m.id && Ne.has(d.id)) {
      pn(m.x, m.z, m.r * 1.35, "rgba(255,93,122,.95)", 2, null, [10, 6]);
      break;
    }
}
