/**
 * BẦY SĂN THỢ VÀ CHIẾM MỎ (yêu cầu 24/12/2026): "quái sẽ ưu tiên tìm cách tiêu diệt thợ và đánh chiếm mỏ".
 *  1. Chia mũi (Thử thách, huntPlan): lúc đợt bắt đầu, bầy chấm điểm từng mỏ phụ đang trong tay ta: nhiều thợ và ít quân giữ thì
 *     đánh trước. 40–65% quân số của đợt đi thẳng tới 1–3 mỏ đó, phần còn lại đánh căn cứ theo ba đường. Cả nhóm của một chỉ huy bầy
 *     đàn đi cùng một mũi. Quân số và loại quái của đợt không đổi, không gọi thêm quái giữa đợt.
 *  2. Chiếm mỏ (huntStep): tới nơi thì dọn người giữ, đứng quanh mỏ cho tới khi mỏ rơi vào tay bầy (units/mine-site.js), để lại một
 *     tổ nhỏ giữ mỏ 45 giây, số còn lại sang mỏ kế hoặc về căn cứ. Giữ xong tổ đó cũng đi đánh căn cứ, nên đợt luôn dọn hết được.
 *  3. Săn thợ (huntPick, mọi chế độ): thấy thợ trong 45 ô và có đường đi thẳng thì bỏ lính mà đuổi thợ, trừ khi lính đang ở sát bên.
 *     Mỗi thợ chỉ bị một nhóm nhỏ đuổi, để cả đàn không kéo nhau đi vì một người.
 *     Quái bay thế hệ mới (Phun Axit, Mẫu Bào Tử, Vương Dực) cũng tìm thợ trước rồi mới tới bộ binh (faPick trong units/fly-monsters.js).
 *  Quái dưới quyền chỉ huy vẫn theo lệnh của chỉ huy cho tới khi hết lệnh; mốc để tính đường vòng là mỏ hoặc căn cứ mà mũi đó nhắm tới.
 * Thuộc bundle game: không có import/export, dùng chung phạm vi theo thứ tự trong src/manifest.json.
 */
const HUNT = {
  see: 45, // thấy thợ từ xa bao nhiêu ô
  block: 5, // lính đứng gần hơn chừng này thì phải đánh lính trước
  pack: 7, // nhiều nhất bao nhiêu con cùng đuổi một thợ (đếm mỗi nửa giây)
  share: (t) => Math.min(0.65, 0.37 + 0.03 * t), // phần của đợt đi đánh mỏ
  mines: (t) => (t < 4 ? 1 : t < 8 ? 2 : 3), // số mỏ bị nhắm cùng lúc
  guard: 6, // số con ở lại giữ mỏ vừa chiếm
  hold: 45,
};
/* đích của bầy trong trận Thử thách: mỗi mỏ phụ một đích, khóa 40 trở lên trong bảng đường đi (như đích riêng của Chương 2) */
Ki.prototype.huntGoal = function (m) {
  let L = this.goals,
    g = L.find((q) => q.mine === m);
  g || L.push((g = { id: m.id, i: 40 + L.length, goal: 1, x: m.x, z: m.z, hp: 1e12, max: 1e12, state: "goal", line: -1, alarm: 0, name: "mỏ " + m.id, chase: null, mine: m }));
  return g;
};
/* bản đồ ghép: nhắm mỏ ở cả hai nửa, mỗi nửa bớt một mỏ so với một bản đồ thường nhưng ít nhất một */
var huntHai = (x, n) => {
  let c = [0, 0];
  return ({ m }) => c[+(m.x >= x)]++ < Math.max(1, n - 1);
};
/* chọn mỏ và chia mũi cho đợt t; site(z) trả về một chỗ ra quân gần chiều dọc z. Trả về tên các mỏ bị nhắm */
Ki.prototype.huntPlan = function (t, site) {
  let B = this.bases[0],
    Q = this.queue.filter((e) => e.w === t && !e.final && !Nt[e.type].boss),
    near = (p, r) => {
      let n = 0;
      for (let d of this.defs) d.hp > 0 && !ee[d.type].worker && d.state !== "board" && At(d.x - p.x, d.z - p.z) < r && (n += d.max > 4e3 ? 3 : d.max > 2e3 ? 2 : 1);
      for (let w of this.works) w.hp > 0 && oe[w.type].range && w.type !== "sua_chua" && At(w.x - p.x, w.z - p.z) < r && (n += 4);
      return n;
    },
    M = this.mines
      .filter((m) => (m.held || m.cap > 0.3))
      .map((m) => ({ m, s: (3 + near(m, 75)) * (0.7 + 0.6 * this.rnd()) - 4 * ((m.drill || 0) + (m.nw || 0)) }))
      .sort((a, b) => a.s - b.s)
      .filter(this.data.ghep ? huntHai(this.data.w / 2, HUNT.mines(t)) : (_, i) => i < HUNT.mines(t))
      .map((q) => this.huntGoal(q.m)),
    lane = () => B.z + (((this.rnd() * 3) | 0) - 1) * 0.27 * this.data.h,
    go = (e, g) => {
      g && (e.cg = g.i);
      Object.assign(e, site(g ? g.z : lane(), g));
    };
  if (!M.length) return Q.forEach((e) => go(e, null)), [];
  let need = Q.length * HUNT.share(t),
    n = 0,
    G = new Map();
  for (let e of Q) e.tok && (G.has(e.tok) || G.set(e.tok, []), G.get(e.tok).push(e));
  /* cả nhóm của một chỉ huy đi chung; con không có chỉ huy thì chia lẻ theo tỷ lệ */
  let k = 0,
    put = new Set();
  for (let [tok, L] of [...G].sort((a, b) => a[1].length - b[1].length)) {
    let own = this.queue.find((e) => e.w === t && e.tok === tok && Nt[e.type].special),
      g = n + L.length <= need * 1.15 ? M[k++ % M.length] : null;
    g && (n += L.length);
    L.forEach((e) => (put.add(e), go(e, g)));
    own && !put.has(own) && (put.add(own), go(own, g));
  }
  for (let e of Q) if (!put.has(e)) go(e, n < need && this.rnd() < HUNT.share(t) * 1.6 ? (n++, M[k++ % M.length]) : null);
  return M.map((g) => g.id);
};
/* mỗi nửa giây: nhóm đánh mỏ đã xong việc chưa */
Ki.prototype.huntStep = function (dt) {
  if (!this.goals.length || this.camp) return;
  this.huntT = (this.huntT || 0) - dt;
  if (this.huntT > 0) return;
  this.huntT = 0.5;
  /* n = số con đang ở lại giữ mỏ, m = số con đang nhắm mỏ (để báo cho người chơi) */
  for (let g of this.goals) g.nap && this.napStep(g);
  for (let g of this.goals) g.n = g.m = 0;
  for (let m of this.mons) m.cg >= 40 && m.hp > 0 && (this.goals[m.cg - 40].m++, m.gdU > this.time && this.goals[m.cg - 40].n++);
  for (let m of this.mons) {
    if (!(m.cg >= 40) || !(m.hp > 0)) continue;
    let g = this.goals[m.cg - 40],
      q = g.mine,
      d = At(m.x - g.x, m.z - g.z);
    if (!q) continue; // đích là chỗ nấp
    if (q.held || q.cap > 0.05) {
      /* đứng ở mỏ 40 giây mà chưa chiếm được (quân ta giữ quá chắc) thì chuyển sang căn cứ */
      d < 36 && (m.cgT = (m.cgT || 0) + 0.5);
      if (!(m.cgT > 40)) continue;
    } else {
      /* mỏ đã rơi vào tay bầy: vài con ở lại giữ, còn lại đi tiếp */
      if (m.gdU > this.time) continue;
      if (d < 40 && !(m.gdU > 0) && g.n < HUNT.guard && !Nt[m.type].special && !Nt[m.type].fly) {
        m.gdU = this.time + HUNT.hold;
        g.n++;
        continue;
      }
    }
    m.cgT = 0;
    m.gdU = void 0;
    let nx = m.id % 2 ? this.mines.filter((p) => p !== q && p.held && At(p.x - m.x, p.z - m.z) < 420).sort((a, b) => At(a.x - m.x, a.z - m.z) - At(b.x - m.x, b.z - m.z))[0] : null;
    m.cg = nx ? this.huntGoal(nx).i : void 0;
  }
};
/* thợ có đáng để con quái r bỏ mục tiêu c (cách v ô) mà đuổi không; trả về mục tiêu nên đánh */
Ki.prototype.huntPick = function (r, o, c, v) {
  let L = this.minerL;
  if (!L || !L.length || v < HUNT.block || o.final) return c;
  let best = null,
    bd = HUNT.see;
  for (let i = 0; i < L.length; i++) {
    let d = L[i];
    if (!(d.hp > 0) || d.state === "board" || (d.hunt >= HUNT.pack && r.tu !== d)) continue;
    let dx = d.x - r.x,
      dz = d.z - r.z;
    if (dx > bd || dx < -bd || dz > bd || dz < -bd) continue;
    let q = At(dx, dz) - d.r - r.r;
    if (q < bd && (o.fly || q < 3 || this.map.line(r.x, r.z, d.x, d.z, 0))) (bd = q), (best = d);
  }
  if (!best) return c;
  best.hunt = (best.hunt || 0) + 1;
  return best;
};
