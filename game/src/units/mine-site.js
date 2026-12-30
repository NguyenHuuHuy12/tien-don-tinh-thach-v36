/**
 * Mỏ phụ M-02: đặt mỏ lên bản đồ, chiếm mỏ và thiết lập mỏ.
 * Mô hình: data/nhan_vat/moPhu.js (window.__M02), chuyển từ M02.glb bằng tools/tho_mo/chuyen_mo_phu.py; cùng tỉ lệ với thợ M-01
 * (cao 2,78 m = 16 ô, chân đá rộng 22 ô). Phần vẽ ở units/mine-site-render.js, việc của thợ ở units/miner.js.
 *
 * Vòng đời một mỏ (mọi chế độ):
 *   1. chưa chiếm: máy đứng yên, đèn vàng;
 *   2. đang chiếm (m.cap 0 -> 1): bộ binh hoặc xe đứng trong 18 ô, không có quái mặt đất trong 20 ô; 4 đơn vị mất 10 giây,
 *      càng đông càng nhanh (1 đơn vị 14 giây, từ 10 đơn vị trở lên 6 giây). Có quái chen vào thì đứng lại, bỏ đi giữa chừng thì tụt dần;
 *   3. đã chiếm (m.held), thợ mỏ tới thiết lập (m.set 0 -> 1): 1 thợ 12 giây, 2 thợ 8 giây, 3 thợ 6 giây; chưa có tài nguyên;
 *   4. đang khai thác (m.on): cộng tài nguyên theo giây tùy số thợ đang khoan ở đó (mineOut), máy khoan chạy. Quặng không cạn;
 *   5. quái đứng một mình cạnh mỏ 8 giây thì mất mỏ (có quân ta giữ thì không mất). Mất mỏ là mất cả phần thu nhập ở đó lẫn số quặng
 *      vừa đào còn chứa ở mỏ (m.kho, nhiều nhất MSK.kho giây sản lượng của đủ ba thợ). Chiếm lại phải thiết lập lại từ đầu.
 * Nơi không có thợ (bài hướng dẫn tân thủ, cảnh trình diễn) thì mỏ tự thiết lập trong 6 giây.
 */
const MSK = { r: 18, foe: 20, cap: 10, lose: 8, fade: 25, back: 12, set: 12, auto: 6, kho: 75 };
/* chân đá theo góc (mét, 5 độ một mốc, từ +Z sang +X) và ba chỗ đứng [x, z, hướng] của thợ: do công cụ chuyển mô hình tính */
const MSF = {
  foot: [1.73, 1.67, 1.49, 1.45, 1.56, 1.64, 1.74, 1.81, 1.89, 1.85, 1.81, 1.79, 1.83, 1.84, 1.86, 1.89, 1.91, 1.79, 1.69, 1.63, 1.71, 1.81, 1.77, 1.75, 1.76, 1.77, 1.81, 1.85, 1.91, 1.89, 1.85, 1.64, 1.56, 1.62, 1.67, 1.69, 1.66, 1.65, 1.65, 1.66, 1.64, 1.63, 1.62, 1.77, 1.89, 1.9, 1.91, 1.77, 1.67, 1.68, 1.67, 1.66, 1.67, 1.63, 1.57, 1.65, 1.89, 1.87, 1.88, 1.9, 1.86, 1.81, 1.78, 1.59, 1.72, 1.77, 1.74, 1.68, 1.6, 1.58, 1.69, 1.75],
  stand: [
    [-1.522, 1.181, 2.586],
    [1.645, 1.174, -2.363],
    [-0.39, 2.0, 3.142],
  ],
};
let MSA = null;
async function msLoadAsset() {
  if (MSA !== null || !globalThis.__M02) return MSA;
  try {
    const D = globalThis.__M02;
    globalThis.__M02 = null;
    const img = async (u) => {
        const i = new Image();
        i.src = u;
        await i.decode();
        const t = new In(i);
        t.flipY = !1;
        t.colorSpace = "srgb";
        t.wrapS = t.wrapT = 1e3;
        t.anisotropy = 4;
        t.needsUpdate = !0;
        return t;
      },
      f32 = (b, k) => Float32Array.from(b, (v) => v * k),
      geo = (g) => ({
        pos: f32(new Int16Array(Fh(g.pos)), g.q),
        nor: f32(new Int8Array(Fh(g.nrm)), 1 / 127),
        uv: new Float32Array(Fh(g.uv)),
        col: f32(new Uint8Array(Fh(g.col)), 1 / 255),
        em: f32(new Uint8Array(Fh(g.em)), 1 / 255),
        mrx: f32(new Uint8Array(Fh(g.mrx)), 1 / 100),
        idx: new Uint16Array(Fh(g.idx)),
      });
    MSA = { rock: geo(D.rock), body: geo(D.body), auger: geo(D.auger), cr: D.cr.map(geo), crT: D.crT, augT: D.augT, mining: D.mining, depleted: D.depleted, fps: D.fps, rockTex: await img(D.tex.rock), amberTex: await img(D.tex.amber) };
  } catch (e) {
    console.error("Mỏ phụ M-02: không dựng được mô hình", e);
    MSA = !1;
  }
  return MSA;
}
/* san nền quanh mỏ: phẳng tới 13 ô, nối dần ra 19 ô (js/mat-dat.js làm y như vậy với lưới đất nhìn thấy) */
function msFlat(T, mines) {
  let R0 = 13,
    R1 = 19,
    e = T.s;
  for (let q of mines || []) {
    let s = 0,
      k = 0,
      each = (f) => {
        for (let o = Math.max(0, Math.floor((q.z - R1) / e)); o <= Math.min(T.nz - 1, Math.ceil((q.z + R1) / e)); o++)
          for (let a = Math.max(0, Math.floor((q.x - R1) / e)); a <= Math.min(T.nx - 1, Math.ceil((q.x + R1) / e)); a++) {
            let d = Math.hypot(a * e - q.x, o * e - q.z);
            d <= R1 && f(o * T.nx + a, d);
          }
      };
    each((i, d) => d <= 7 && ((s += T.base[i]), k++));
    if (!k) continue;
    let h = s / k;
    each((i, d) => {
      let u = d <= R0 ? 0 : (d - R0) / (R1 - R0);
      u = u * u * (3 - 2 * u);
      T.base[i] = T.h[i] = h + (T.base[i] - h) * u;
    });
  }
}
/* bán kính chân đá (ô) theo hướng thế giới a khi mỏ quay theo yaw */
function msRim(a, yaw) {
  let k = (((a - yaw) / us) * 72) % 72;
  k < 0 && (k += 72);
  let i = Math.floor(k),
    u = k - i;
  return (MSF.foot[i % 72] * (1 - u) + MSF.foot[(i + 1) % 72] * u) * MN_S;
}
/* đặt mỏ: chọn hướng quay để cả ba chỗ đứng của thợ đều dùng được và máy quay mặt chếch về phía người xem, rồi chặn đường đi qua chân đá */
Ki.prototype.msInit = function (list) {
  let M = this.map,
    T = this.terrain,
    F = -Math.PI / 4;
  this.mines = (list || []).map((c, i) => {
    let m = { ...c, held: !1, cap: 0, set: 0, on: !1, nf: 0, ne: 0, nw: 0, drill: 0, kho: [0, 0, 0], lost: 0, pl: -1 },
      h0 = T.at(m.x, m.z),
      best = null,
      good = (x, z) => M.ok(x, z, 0) && Math.abs(T.at(x, z) - h0) < 1.5;
    for (let o of [0.95, 1.25, 0.6, 1.6, 2.1, 0.2, 2.7])
      for (let sg of i % 2 ? [-1, 1] : [1, -1]) {
        let yaw = F + o * sg,
          /* đẹp nhất là quay chếch khoảng 55 độ: thấy cả đèn, mũi khoan lẫn thợ */
          n = -Math.abs(o - 0.95) * 1.2,
          S = [];
        for (let [px, pz, a] of MSF.stand) {
          let [x, z] = mnAt(m.x, m.z, yaw, [px, pz]),
            w = uc(yaw + a);
          if (!good(x, z)) continue;
          n += 10;
          for (let d of [5, 10]) good(x - Math.sin(w) * d, z - Math.cos(w) * d) && (n += 0.7);
          let [vx, vz] = mnAt(x, z, w, MNK.tip);
          S.push({ x, z, yaw: w, vx, vz });
        }
        (!best || n > best.n) && (best = { n, yaw, S });
      }
    m.yaw = best.yaw;
    m.slots = best.S;
    /* thiếu chỗ (mỏ sát vách): tìm thêm quanh chân đá */
    for (let k = 0; k < 48 && m.slots.length < MNK.perMine; k++) {
      let a = F + Math.PI + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.13,
        r = msRim(a, m.yaw) + 1.6,
        x = m.x + Math.sin(a) * r,
        z = m.z + Math.cos(a) * r,
        w = Math.atan2(m.x - x, m.z - z);
      if (!good(x, z) || m.slots.some((s) => At(s.x - x, s.z - z) < 8)) continue;
      let [vx, vz] = mnAt(x, z, w, MNK.tip);
      m.slots.push({ x, z, yaw: w, vx, vz });
    }
    let cells = [];
    for (let z = Math.floor(m.z - 12); z <= m.z + 12; z++)
      for (let x = Math.floor(m.x - 12); x <= m.x + 12; x++) {
        if (x < 0 || z < 0 || x >= M.W || z >= M.H) continue;
        let dx = x + 0.5 - m.x,
          dz = z + 0.5 - m.z;
        At(dx, dz) < msRim(Math.atan2(dx, dz), m.yaw) - 1.2 && cells.push(z * M.W + x);
      }
    M.block(cells, !0);
    /* đá thấp: không cản đạn bắn qua */
    for (let c of cells) M.losTop[c] = M.losTop0[c];
    return m;
  });
};
/* mỗi bước mô phỏng: cộng tài nguyên mỏ đang khai thác, chạy tiến độ chiếm và thiết lập */
Ki.prototype.msStep = function (t) {
  for (let n of this.mines) {
    if (!n.on) continue;
    let o = this.mineOut(n) * this.digSpeed * t;
    if (o > 0)
      zx.forEach((i, r) => {
        let v = i * o * this.mineK(n.x, n.z, r);
        /* chơi chung: quặng vào kho của chủ mỏ (core/khu-mo.js) */
        n.pl >= 0 ? ddLa(n.pl, () => this.oreIn(r, v)) : this.oreIn(r, v);
        n.kho[r] = Math.min(n.kho[r] + v, this.khoMax(r, n));
      });
  }
  this.msT = (this.msT || 0) - t;
  if (this.msT <= 0) {
    this.msT = 0.25;
    for (let n of this.mines) {
      n.nf = n.ne = 0;
      this.dd && (n.np = this.dd.ten.map(() => 0));
      this.dhash.each(n.x, n.z, MSK.r + 4, (d) => {
        d.hp > 0 && d.state !== "board" && !ee[d.type].worker && !ee[d.type].aircraft && At(d.x - n.x, d.z - n.z) - d.r * 0.6 < MSK.r && (n.nf++, n.np && n.np[d.pl]++);
      });
      this.mhash.each(n.x, n.z, MSK.foe + 8, (m) => {
        m.hp > 0 && !Nt[m.type].den && !(m.alt > 2) && !m.under && At(m.x - n.x, m.z - n.z) - m.r < MSK.foe && n.ne++;
      });
    }
  }
  let auto = !this.camp && !this.mnOn;
  for (let n of this.mines) {
    if (n.relic) continue;
    if (n.nf && !n.ne) n.cap += (msRate(n.nf) / MSK.cap) * t;
    else if (n.ne && !n.nf) {
      n.cap -= t / MSK.lose;
      /* mỏ đang giữ mà chỉ còn quái đứng đó: báo ngay cho người chơi, mỗi mỏ tối đa 15 giây một lần */
      n.held && !(this.time - n.raidT < 15) && ((n.raidT = this.time), this.events.push({ k: "mineraid", id: n.id, x: n.x, z: n.z, s: Math.max(1, Math.round(n.cap * MSK.lose)) }));
    }
    else if (!n.nf) n.cap += n.held ? t / MSK.back : -t / MSK.fade;
    n.cap = Math.max(0, Math.min(1, n.cap));
    if (!n.held && n.cap >= 1) {
      n.held = !0;
      n.set = n.lost = 0;
      this.dd && (n.pl = kmChu(this, n));
      this.events.push({ k: "mine", id: n.id, x: n.x, z: n.z, auto, pl: n.pl });
    } else if (n.held && n.cap <= 0) {
      n.held = !1;
      n.set = n.drill = n.nw = 0;
      n.lost = 1;
      /* quái phá kho: mất số quặng vừa đào ở mỏ này */
      let kho = n.pl >= 0 ? this.dd.kho[n.pl] : this.res,
        mat = n.kho.map((v, r) => Math.max(0, Math.min(Math.floor(v), Math.floor(kho[r]))));
      mat.forEach((v, r) => (kho[r] -= v));
      n.kho = [0, 0, 0];
      this.lostMines = (this.lostMines || 0) + 1;
      this.lostOre = (this.lostOre || [0, 0, 0]).map((v, r) => v + mat[r]);
      this.events.push({ k: "minelost", id: n.id, x: n.x, z: n.z, mat, pl: n.pl });
      this.dd && (n.pl = -1);
    }
    if (n.held && n.set < 1 && (auto || n.nw)) {
      n.set = Math.min(1, n.set + t * (auto ? 1 / MSK.auto : (0.5 + 0.5 * n.nw) / MSK.set));
      n.set >= 1 && this.events.push({ k: "mineset", id: n.id, x: n.x, z: n.z });
    }
    n.on = n.held && n.set >= 1;
  }
};
/* kho ở mỏ chứa được nhiều nhất bao nhiêu quặng loại r */
Ki.prototype.khoMax = function (r, n) {
  return zx[r] * this.digSpeed * MSK.kho * ((n && n.giau) || 1) * (this.camp ? 2.5 * (CAMP2_MINE[this.camp.id] || 1) : MNK.site * MNK.perMine);
};
/* quặng sẽ mất nếu mất mỏ này: "216 Thép, 144 Nguyên Tinh, 90 Plasma"; rỗng nếu kho chưa có gì */
var oreSay = (L) => (L || []).map((v, r) => (v >= 1 ? `${Math.floor(v)} ${co[r]}` : "")).filter(Boolean).join(", ");
/* tốc độ chiếm theo số đơn vị đứng cạnh mỏ (4 đơn vị = 1) */
var msRate = (k) => Math.min(1.6, 0.6 + 0.1 * k);
/* trạng thái để hiện chữ, màu và thanh tiến độ: [mã, câu, tiến độ hoặc null] */
Ki.prototype.msSay = function (n) {
  let s = (v) => Math.max(1, Math.ceil(v)) + " giây";
  if (!n.held)
    return n.ne && (n.nf || n.cap > 0)
      ? ["fight", `Mỏ phụ ${n.id} · dọn hết quái quanh mỏ mới chiếm được`, n.cap]
      : n.nf
        ? ["cap", `Đang chiếm mỏ ${n.id} · còn ${s(((1 - n.cap) * MSK.cap) / msRate(n.nf))}`, n.cap]
        : n.cap > 0
          ? ["cap", `Mỏ phụ ${n.id} · đưa quân lại gần để chiếm tiếp`, n.cap]
          : n.lost
            ? ["gone", `Đã mất mỏ ${n.id} · đưa quân tới giành lại`, null]
            : ["free", `Mỏ phụ ${n.id} · đưa quân tới để chiếm`, null];
  if (n.ne && !n.nf) return ["lose", `Sắp mất mỏ ${kmTen(this, n)} · còn ${s(n.cap * MSK.lose)}` + (n.kho[0] >= 1 ? ` · kho ${n.kho.map(Math.floor).join("·")}` : ""), n.cap];
  if (n.set < 1) {
    if (!this.camp && !this.mnOn) return ["set", `Mỏ ${kmTen(this, n)} đang khởi động · còn ${s((1 - n.set) * MSK.auto)}`, n.set];
    return n.nw ? ["set", `Thợ đang thiết lập mỏ ${kmTen(this, n)} · còn ${s(((1 - n.set) * MSK.set) / (0.5 + 0.5 * n.nw))}`, n.set] : ["wait", `Đã chiếm mỏ ${kmTen(this, n)} · ${this.noMiner() ? "hết thợ, cần Nhà Máy Khai Thác" : "chờ thợ mỏ tới thiết lập"}`, n.set || null];
  }
  return n.drill || !(this.camp || this.mnOn) ? ["on", `Mỏ ${kmTen(this, n)} đang khai thác` + (n.drill ? ` · ${n.drill}/${Math.min(MNK.perMine, n.slots.length)} thợ` : ""), null] : ["wait", `Mỏ ${kmTen(this, n)} đang chờ thợ · chưa ra quặng`, null];
};
