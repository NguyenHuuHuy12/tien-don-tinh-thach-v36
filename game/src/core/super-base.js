/**
 * SIÊU CĂN CỨ và luật khai thác (yêu cầu 24/12/2026, sửa lần hai lúc 19:08: bỏ kiểu đào cạn rồi bay sang khu khác).
 *  - Ba căn cứ cũ gộp thành một: to gấp ba (bán kính 36 ô), máu bằng cả ba, đứng giữa chiều dọc bản đồ, đào cả ba loại quặng.
 *    Có ở mọi chế độ dùng bản đồ ba căn cứ (Thử thách, Phòng thử, hướng dẫn, sảnh). Chiến dịch vốn chỉ có một căn cứ và bản đồ đã xếp
 *    chật quanh nó, nên giữ cỡ cũ.
 *  - Căn cứ đứng yên một chỗ cả trận. Quặng không cạn, nên không còn chuyện bay sang khu kế.
 *  - Thu nhập nằm ở mỏ phụ và thợ. Căn cứ tự làm được 25% mức gốc Zw, 9 thợ khoan vỉa nghèo quanh nó thêm 25% nữa. Cũng 9 thợ đó mà
 *    khoan ở ba mỏ phụ thì được khoảng 145% (units/mine-site.js). Mất mỏ là mất phần đó và mất luôn quặng đang chứa ở mỏ.
 *  - Thợ chết là mất người. Muốn có thợ mới phải xây Nhà Máy Khai Thác (units/miner.js, mnSupply).
 *  - Quái ưu tiên săn thợ và chiếm mỏ phụ (swarm/hunt.js).
 * Thuộc bundle game: không có import/export, dùng chung phạm vi theo thứ tự trong src/manifest.json.
 */
const SUP = {
  k: 3, // to gấp ba
  hp: 3, // máu bằng ba căn cứ cũ
  guard: 12, // lính đổ bộ cùng căn cứ (trước: ba căn cứ, mỗi nơi 4)
  gate: { z1: 33, lift: 3 }, // cổng trước (mặt +z): ngưỡng cửa và độ cao sàn, thợ đầu trận đi ra từ đây
  flat: [42, 60], // san nền: phẳng tới 42 ô, nối dần ra 60 ô (js/mat-dat.js làm y như vậy với lưới đất nhìn thấy)
  /* chỗ nền được san phẳng, mỗi khu một chỗ. Căn cứ đứng ở chỗ đầu; bốn chỗ sau chỉ còn là đất phẳng (chiến dịch Chương 1 dùng chung mặt đất) */
  pads: [[54, 300], [2208, 328], [3092, 292], [4024, 300], [4920, 304]],
};
const SUP_MEMO = new WeakMap();
/* dữ liệu bản đồ ba căn cứ -> một Siêu Căn Cứ (không sửa bản gốc) */
function supData(t) {
  if (!t || t.sup || !t.bases || t.bases.length !== 3) return t;
  let q = SUP_MEMO.get(t);
  if (q) return q;
  /* sân tập chỉ rộng bằng một phần sáu bản đồ thật: căn cứ ở đó to hơn cỡ thường hai phần ba, đứng vừa đủ xa mép tây để không chìm vào bóng tối */
  let pads = t.zones ? SUP.pads.slice(0, 1) : [[26, t.h / 2]];
  /* căn cứ không dời đi đâu nên chiến trường chỉ là khu quanh nó: mỏ, ổ quái, kho tiếp tế ở các khu xa không có trong trận */
  let x1 = t.zones ? t.zones[0].x1 : 1 / 0,
    near = (L) => (L || []).filter((c) => c.x < x1);
  q = Object.assign({}, t, {
    sup: 1,
    mines: near(t.mines),
    dens: near(t.dens),
    caches: near(t.caches),
    supK: t.zones ? SUP.k : 5 / 3,
    bases: [{ name: "Siêu Căn Cứ", x: pads[0][0], z: pads[0][1], color: "#5fe0ff" }],
    points: pads.map(([x, z], i) => ({ x, z, res: 3, zone: i, id: "S" + i })),
  });
  SUP_MEMO.set(t, q);
  return q;
}
/* khoảng hoành độ của chiến trường trong trận có Siêu Căn Cứ (camera, bản đồ nhỏ, bản đồ toàn cảnh đều theo khoảng này); null = cả bản đồ */
function fieldSpan() {
  return mt && mt.sup && mt.sectors && !mt.camp ? [mt.sectors[0].x0, mt.sectors[0].x1] : null;
}
/* loại quặng một bệ cho: 3 = cả ba loại */
var padHas = (p, t) => p.res === 3 || p.res === t;
var padRes = (p) => (p.res === 3 ? [0, 1, 2] : [p.res]);
/* san nền quanh các bệ, trên bản đồ dài gốc (chiến dịch Chương 1 dùng chung mặt đất này nên cũng san) */
function supFlat(T, pads) {
  let [R0, R1] = SUP.flat,
    e = T.s;
  for (let [x, z] of pads || []) {
    let s = 0,
      k = 0,
      each = (f) => {
        for (let o = Math.max(0, Math.floor((z - R1) / e)); o <= Math.min(T.nz - 1, Math.ceil((z + R1) / e)); o++)
          for (let a = Math.max(0, Math.floor((x - R1) / e)); a <= Math.min(T.nx - 1, Math.ceil((x + R1) / e)); a++) {
            let d = Math.hypot(a * e - x, o * e - z);
            d <= R1 && f(o * T.nx + a, d);
          }
      };
    each((i, d) => d <= 30 && ((s += T.base[i]), k++));
    if (!k) continue;
    let h = s / k;
    each((i, d) => {
      let u = d <= R0 ? 0 : (d - R0) / (R1 - R0);
      u = u * u * (3 - 2 * u);
      T.base[i] = T.h[i] = h + (T.base[i] - h) * u;
    });
  }
}
/* căn cứ đang đứng trên bệ thì đào được */
Ki.prototype.padLive = function (b) {
  return !!(b && b.point >= 0 && this.points[b.point]);
};
/* phần thu nhập của căn cứ còn chạy được. b.nw = số thợ đang khoan quanh căn cứ (mnStep đếm mỗi nửa giây) */
Ki.prototype.digK = function (b) {
  if (!this.mnOn && !this.camp) return 1; // nơi không có thợ: hướng dẫn, cảnh trình diễn
  if (this.camp) return (CAMP_DIG[this.camp.id] || 1) + MNK.campK * (b.nw || 0);
  return MNK.auto + (MNK.vein * (b.nw || 0)) / MNK.start;
};
/* mỗi thợ khoan thêm được bao nhiêu mỗi giây: quanh căn cứ, hoặc ở mỏ phụ (cho bảng thông tin) */
Ki.prototype.digEach = function (t, mine) {
  if (mine) return (mine.giau || 1) * zx[t] * (this.camp ? 0.75 * (CAMP2_MINE[this.camp.id] || 1) : MNK.site) * this.digSpeed;
  return Zw[t] * (this.camp ? MNK.campK : MNK.vein / MNK.start) * this.digSpeed;
};
/* sản lượng một mỏ phụ so với mức gốc zx: không có thợ thì gần như không ra quặng */
Ki.prototype.mineOut = function (n) {
  let k = n.drill || 0;
  return ctMo(this, n) * (this.camp ? (0.25 + 0.75 * k) * (CAMP2_MINE[this.camp.id] || 1) : this.mnOn ? MNK.site * k * (n.giau || 1) : 1);
};
