/**
 * Hậu cần tự động (V40): hàng đợi triển khai và duy trì biên chế theo quân đoàn. Mọi thứ ở đây mặc định tắt; chỉ quân đoàn được bật mới tự đặt quân.
 *  - Trạng thái: this.lg = {seq, at, q, ros, own, done} là dữ liệu trơn nên mốc chiến dịch cất được cả hàng đang chờ.
 *      q: đơn đặt {id, type, ros, x, z, st, paid, why, t}. ros = 0 là người chơi tự đặt, 1–9 là quân đoàn đặt bù.
 *      ros[n]: {on, tg: {loại: số người}, at: [x, z] | null, pri: 0 cao | 1 thường | 2 thấp, keep: [thép, nguyên tinh, plasma], over, off: lý do tự tắt}
 *      own[id đơn vị] = quân đoàn chịu trách nhiệm bổ sung. Một người có thể nằm trong nhiều quân đoàn nhưng chỉ có một nơi bù.
 *  - Tiền trả đúng một lần: lúc đơn được giữ chỗ (st "giu") thì trừ hẳn khỏi this.res và cất ở o.paid, nên mọi nơi khác đọc cùng một số dư. Khoang phóng đi thì
 *      đơn biến mất, tiền coi như đã dùng; hủy đơn thì trả lại đủ. Hàm thả quân bên dưới không trừ tiền lần nữa.
 *  - Đường triển khai thật: quân thường và Tổ Hợp SM xuống bằng khoang; Titan phải lắp ở nhà máy (tyMake tự trừ tiền, theo luật hoàn trả của nhà máy). Nhà lính vẫn tự sản xuất như cũ.
 *  - Viện quân Mưa Thép không thuộc biên chế nào: không tính vào quân số mục tiêu, chết cũng không được bù.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const LG_CFG = {
  think: 0.5, // giây trận giữa hai lần xét hàng
  safe: 45, // có quái đã thấy trong khoảng này quanh điểm đến thì chưa thả
  hold: 12, // giữ tiền và chỗ mà chừng này giây chưa thả được thì trả lại, xếp chờ tiếp
  open: 8, // số đơn đang chờ tối đa của một quân đoàn
  manual: 12, // số đơn đang chờ tối đa của người chơi
  keep: [300, 200, 100], // mức dự trữ gợi ý khi lập biên chế mới
};
function lgOf(g) {
  return (g.lg ||= { seq: 0, at: 0, q: [], ros: {}, own: {}, done: 0 });
}
/* loại quân đặt được: đúng bảng thẻ quân, trừ thợ mỏ (thợ do Nhà Máy Khai Thác cấp) */
var lgTypes = () => Object.keys(ee).filter((t) => !ee[t].hide && !ee[t].worker);
var lgKind = (t) => t;
/* chỗ quân đã giữ mà khoang chưa phóng. Titan trong nhà máy theo luật cũ: tính lúc nhận lắp */
Ki.prototype.lgHeld = function () {
  let n = 0;
  if (this.lg) for (let o of this.lg.q) o.paid && (n += choL(o.type));
  return n;
};
Ki.prototype.lgHold = function () {
  let s = [0, 0, 0];
  if (this.lg) for (let o of this.lg.q) o.paid && o.paid.forEach((v, i) => (s[i] += v));
  return s;
};
{
  let f = Ki.prototype.armyCount;
  Ki.prototype.armyCount = function () {
    let n = f.call(this) + (this.lg ? this.lgHeld() : 0);
    /* Titan đang lắp giữ sẵn chỗ (30, 60 chỗ), không thì xuất xưởng xong quân vượt giới hạn */
    for (let w of this.works) for (let j of w.jobs || []) n += choT(j.type);
    return n;
  };
}
/* điểm đến mặc định: chỗ an toàn cạnh căn cứ hoặc trạm sửa gần quân đoàn nhất */
Ki.prototype.lgPoint = function (n) {
  let L = n && this.rts ? this.grpGet(n) : [];
  L.length || (L = this.bases.filter((b) => b.hp > 0));
  return L.length ? this.rtsSafe(L) : null;
};
/* vì sao chưa thả được loại này xuống (x, z); "" là thả được */
Ki.prototype.lgWhy = function (t, x, z) {
  let w = this.dropWhy(t, x, z);
  if (w) return "Điểm đến: " + w.toLowerCase();
  let foe = 0;
  this.mhash.each(x, z, LG_CFG.safe + 10, (m) => {
    m.hp > 0 && !m.den && !m.under && this.canSee(m) && At(m.x - x, m.z - z) - m.r < LG_CFG.safe && foe++;
  });
  return foe ? `Điểm đến đang có ${foe} quái, chờ dọn xong` : "";
};
/* ---------- đặt và hủy ---------- */
/* n tổ loại t, tới (x, z) hoặc điểm mặc định. Trả "" hoặc lý do từ chối */
Ki.prototype.lgAdd = function (t, n = 1, x, z) {
  if (this.state !== "play") return "Trận đã kết thúc";
  if (!lgTypes().includes(t)) return "Không đặt được loại này";
  let L = lgOf(this);
  if (L.q.filter((o) => !o.ros).length + n > LG_CFG.manual) return `Hàng đợi tối đa ${LG_CFG.manual} đơn`;
  if (tyIs(t) && !this.tyYard()) return "Cần Nhà Máy Lắp Ráp Titan trước khi xếp hàng Titan";
  for (let i = 0; i < n; i++) L.q.push({ id: ++L.seq, type: t, ros: 0, x: x ?? null, z: z ?? null, st: "cho", paid: null, why: "", t: this.time });
  return "";
};
Ki.prototype.lgRefund = function (o) {
  o.paid && o.paid.forEach((v, i) => (this.res[i] += v));
  o.paid = null;
};
Ki.prototype.lgCancel = function (id) {
  let L = this.lg,
    o = L && L.q.find((q) => q.id === id);
  if (!o) return !1;
  this.lgRefund(o);
  L.q = L.q.filter((q) => q !== o);
  return !0;
};
/* ---------- biên chế ---------- */
Ki.prototype.rosOf = function (n) {
  let L = lgOf(this);
  return (L.ros[n] ||= { on: 0, tg: {}, at: null, pri: 1, keep: LG_CFG.keep.slice(), over: 0, off: "" });
};
/* bật hoặc tắt. Trả về số người trong quân đoàn n đang do quân đoàn khác chịu trách nhiệm: phần đó trừ khỏi mục tiêu, nếu không sẽ mua gấp đôi */
Ki.prototype.rosOn = function (n, on) {
  let R = this.rosOf(n),
    sh = 0;
  R.off = "";
  if (on && !R.on && this.rts) {
    this.rosClaim();
    for (let u of this.everyUnit()) {
      let o = this.lg.own[u.id];
      if (!(u.hp > 0) || o === void 0 || o === n || !this.rts.grp[n].includes(u.id)) continue;
      let t = lgKind(u.type);
      R.tg[t] > 0 && (R.tg[t]--, sh++);
      R.tg[t] === 0 && delete R.tg[t];
    }
    R.tg.sm && (R.tg.sm = Math.ceil(R.tg.sm / 3) * 3);
  }
  R.on = on ? 1 : 0;
  R.on ? this.rosClaim() : (lgOf(this).q.filter((o) => o.ros === n).forEach((o) => this.lgCancel(o.id)), this.rosClaim());
  return sh;
};
/* lấy quân số đang có làm mục tiêu (trừ người đang do quân đoàn khác bù) */
Ki.prototype.rosTake = function (n) {
  let c = {};
  this.rosClaim();
  for (let d of this.grpGet(n)) if (d.source !== "steelRain" && (this.lg.own[d.id] ?? n) === n) c[lgKind(d.type)] = (c[lgKind(d.type)] || 0) + 1;
  c.sm && (c.sm = Math.ceil(c.sm / 3) * 3);
  let R = this.rosOf(n);
  for (let t of Object.keys(c)) ee[t].hide && t !== "sm" && delete c[t];
  R.tg = c;
  return Object.keys(c).length;
};
Ki.prototype.rosSet = function (n, t, v) {
  let R = this.rosOf(n),
    k = t === "sm" ? 3 : 1;
  v = Math.max(0, Math.min(ee[t].max ? ee[t].max : 80, Math.round(v / k) * k));
  v ? (R.tg[t] = v) : delete R.tg[t];
};
/* mức ưu tiên (pri), cho phép dư (over), dự trữ (keep), điểm đến (at) của biên chế n */
Ki.prototype.rosPut = function (n, k, v) {
  let R = this.rosOf(n);
  if (k === "pri") R.pri = +v || 0;
  else if (k === "over") R.over = v ? 1 : 0;
  else if (k === "keep") R.keep[v[0]] = Math.max(0, R.keep[v[0]] + v[1]);
  else if (k === "at") R.at = v ? [v[0], v[1]] : null;
};
/* ai chịu trách nhiệm bù cho ai: người trong quân đoàn n mà chưa có chủ thì thuộc n; rời quân đoàn thì thôi */
Ki.prototype.rosClaim = function () {
  let L = lgOf(this),
    U = new Map();
  for (let u of this.everyUnit()) u.hp > 0 && U.set(u.id, u);
  let G = this.rts ? this.rts.grp : [];
  for (let id of Object.keys(L.own)) {
    let n = L.own[id];
    (!U.has(+id) || !L.ros[n]?.on || !G[n]?.includes(+id)) && delete L.own[id];
  }
  for (let n = 1; n < 10; n++) {
    if (!L.ros[n]?.on || !G[n]) continue;
    for (let id of G[n]) {
      let u = U.get(id);
      u && L.own[id] === void 0 && u.source !== "steelRain" && !ee[u.type].worker && (L.own[id] = n);
    }
  }
  return U;
};
/* từng loại của một biên chế: mục tiêu, còn sống, đã đặt (chờ hoặc giữ chỗ), đang lắp, đang tới, còn thiếu. Mỗi người, mỗi đơn chỉ nằm ở một cột */
Ki.prototype.rosStat = function (n, U) {
  let L = lgOf(this),
    R = this.rosOf(n),
    S = {},
    at = (t) => (S[t] ||= { t, tg: R.tg[t] || 0, al: 0, od: 0, mk: 0, ar: 0, need: 0 });
  for (let t of Object.keys(R.tg)) at(t);
  U ||= this.rosClaim();
  for (let [id, u] of U) L.own[id] === n && at(lgKind(u.type)).al++;
  if (!R.on && this.rts) for (let id of this.rts.grp[n]) { let u = U.get(id); u && L.own[id] === void 0 && u.source !== "steelRain" && at(lgKind(u.type)).al++; }
  for (let o of L.q) o.ros === n && (at(o.type).od += ee[o.type].squad);
  for (let w of this.works) for (let j of w.jobs || []) j.lg === n && at(j.type).mk++;
  for (let p of this.pods) !p.done && !p.us && p.kind === "unit" && p.lg === n && (at(lgKind(p.type)).ar += khN(p));
  for (let s of Object.values(S)) s.need = Math.max(0, s.tg - s.al - s.od - s.mk - s.ar);
  return S;
};
/* đặt đơn còn thiếu, hủy đơn thừa khi hạ mục tiêu. Không bao giờ đụng tới quân còn sống */
Ki.prototype.rosPlan = function (n, U) {
  let L = this.lg,
    R = L.ros[n],
    S = this.rosStat(n, U);
  R.odd = 0;
  for (let t of Object.keys(S)) {
    let s = S[t],
      k = ee[t]?.squad || 1,
      /* bộ binh xuống trọn tổ (V46): thiếu từ nửa tổ thì đặt một tổ, chấp nhận dư tối đa nửa tổ. Chờ thiếu đủ tám Xạ Thủ mới bù thì quân đoàn mòn dần mà không được tiếp */
      half = SQ_CAP[t] ? k / 2 : 0,
      have = s.al + s.od + s.mk + s.ar;
    for (let o of L.q.filter((q) => q.ros === n && q.type === t).reverse()) {
      if (R.over ? have - k < s.tg : have - s.tg <= half) break;
      this.lgCancel(o.id);
      have -= k;
    }
    let miss = s.tg - have,
      sq = R.over ? Math.ceil(miss / k) : Math.floor((miss + half) / k),
      open = L.q.filter((q) => q.ros === n).length;
    miss > 0 && sq < 1 && (R.odd += miss);
    for (let i = 0; i < sq && open < LG_CFG.open; i++, open++) L.q.push({ id: ++L.seq, type: t, ros: n, x: null, z: null, st: "cho", paid: null, why: "", t: this.time });
  }
};
/* ---------- chạy hàng đợi ---------- */
Ki.prototype.lgStep = function (dt) {
  let L = this.lg;
  if (this.state !== "play" || (L.at -= dt) > 0) return;
  L.at = LG_CFG.think;
  let on = Object.keys(L.ros).filter((n) => L.ros[n].on);
  if (on.length) {
    let U = this.rosClaim();
    for (let n of on) this.rosPlan(+n, U);
  }
  if (!L.q.length) return;
  /* người chơi tự đặt trước, rồi theo ưu tiên của quân đoàn, rồi theo thứ tự đặt */
  let key = (o) => (o.ros ? L.ros[o.ros]?.pri ?? 1 : -1),
    Q = L.q.slice().sort((a, b) => key(a) - key(b) || a.id - b.id),
    block = null; // đơn ưu tiên hơn đang thật sự thiếu tiền: đơn sau không được tiêu tranh
  for (let o of Q) {
    let K = ee[o.type],
      R = o.ros ? L.ros[o.ros] : null,
      p = R ? R.at : o.x === null ? null : [o.x, o.z];
    if (tyIs(o.type)) {
      let w = this.tyYard();
      p ||= null;
      o.why = !w ? "Cần Nhà Máy Lắp Ráp Titan" : this.lgPoor(K.cost, R, block);
      o.why ||= this.tyWhy(o.type);
      if (o.why) {
        o.why === "Không đủ tài nguyên" && (block ||= o);
        continue;
      }
      if (this.tyMake(o.type)) continue;
      let j = w.jobs[w.jobs.length - 1];
      j.lg = o.ros;
      p && (j.at = p);
      this.lgGone(o);
      continue;
    }
    p ||= this.lgPoint(o.ros);
    if (!p) {
      o.why = "Không còn chỗ an toàn để thả";
      continue;
    }
    let bad = this.lgWhy(o.type, p[0], p[1]);
    if (!o.paid) {
      o.st = "cho";
      o.why = bad || this.lgPoor(K.cost, R, block);
      if (o.why) {
        o.why === "Không đủ tài nguyên" && (block ||= o);
        continue;
      }
      let left = dcOf(this) - this.armyCount();
      if ((o.why = this.smFull(o.type) || this.sqhDay(o.type))) continue;
      if (choL(o.type) > left) {
        o.why = left > 0 ? `Chỉ còn ${left} chỗ, tổ này cần ${choL(o.type)}` : `Đã đủ ${dcOf(this)} quân`;
        continue;
      }
      if (K.max && this.countUnit(o.type) + this.lgOpen(o.type) >= K.max) {
        o.why = `Mỗi trận tối đa ${K.max} ${K.short}`;
        continue;
      }
      /* giữ tiền và chỗ: trừ khỏi số dư đúng một lần ở đây */
      this.pay(K.cost);
      o.paid = K.cost.slice();
      o.st = "giu";
      o.why = "";
      o.t = this.time;
      continue;
    }
    if (bad) {
      o.why = bad;
      this.time - o.t > LG_CFG.hold && (this.lgRefund(o), (o.st = "cho"), (o.t = this.time));
      continue;
    }
    this.dropSquad(o.type, p[0], p[1], K.squad, { lg: o.ros });
    o.paid = null;
    this.lgGone(o);
    this.events.push({ k: "lgdrop", type: o.type, ros: o.ros, x: p[0], z: p[1] });
  }
};
Ki.prototype.lgOpen = function (t) {
  return this.lg.q.filter((o) => o.type === t && o.paid).length;
};
Ki.prototype.lgGone = function (o) {
  this.lg.q = this.lg.q.filter((q) => q !== o);
  this.lg.done++;
};
/* thiếu tiền thật, hay đủ nhưng chạm mức dự trữ, hay phải nhường đơn ưu tiên hơn */
Ki.prototype.lgPoor = function (cost, R, block) {
  if (!this.afford(cost)) return "Không đủ tài nguyên";
  if (block) return `Nhường ${block.ros ? "quân đoàn " + block.ros : "đơn tự đặt"} đang chờ tiền`;
  if (R && cost.some((c, i) => c > 0 && this.res[i] - c < R.keep[i])) return "Giữ mức dự trữ";
  return "";
};
/* khoang hoặc nhà máy giao quân: vào quân đoàn đã đặt */
Ki.prototype.lgLand = function (d, n) {
  if (!n) return;
  let G = rtsOf(this).grp[n];
  G.includes(d.id) || G.push(d.id);
  lgOf(this).own[d.id] = n;
};
/* ---------- móc nối vào mô phỏng có sẵn ---------- */
{
  let sw = Ki.prototype.stepWorks;
  Ki.prototype.stepWorks = function (t) {
    this.lg && this.lgStep(t);
    sw.call(this, t);
  };
  /* gán đè quân đoàn bằng nhóm khác hẳn: tự tắt bổ sung, đừng âm thầm mua lại cả biên chế cũ */
  let gs = Ki.prototype.grpSet;
  Ki.prototype.grpSet = function (n, ids, add) {
    let R = this.lg?.ros[n],
      was = R?.on ? this.rts.grp[n].filter((id) => this.lg.own[id] === n) : [],
      r = gs.call(this, n, ids, add);
    if (r && !add && was.length) {
      let S = new Set(this.rts.grp[n]);
      if (was.filter((id) => S.has(id)).length < was.length / 2) {
        this.rosOn(n, 0);
        R.off = "Đã tắt vì quân đoàn được gán lại bằng nhóm khác";
        this.events.push({ k: "lgoff", ros: n });
      }
    }
    return r;
  };
}
