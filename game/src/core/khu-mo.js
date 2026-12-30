/**
 * Khu mỏ riêng của trận Chơi chung (V53).
 *  - Mỗi người nhận một khu trên bản đồ ghép (world/ban-do-ghep.js): một Nhà Máy Khai Thác có sẵn, ba mỏ giàu đã chiếm và đã thiết lập, một tổ thợ bước ra từ nhà máy.
 *  - m.pl là chủ mỏ: quặng đào ở mỏ vào thẳng kho của chủ, không chia. Mỏ của khu nào mất rồi được giành lại thì vẫn về đúng chủ khu, dù ai giành lại giúp.
 *    Mỏ khác trên bản đồ: ai có nhiều quân nhất cạnh mỏ lúc chiếm xong thì mỏ thuộc người đó.
 *  - Thợ (d.pl) làm việc cho người chủ nhà máy đã sinh ra họ: chỉ vào mỏ của chủ, có quái thì chạy về nhà máy của chủ, nhà máy cũng bị đánh thì chạy về Siêu Căn Cứ.
 *  - Phần Siêu Căn Cứ tự đào vẫn là của chung và chia đều (g.dd.pool).
 * Trận một mình không có g.dd nên không đụng tới gì ở đây. Mọi con số do Claude chọn, đo bằng tools/kiem_thu/chung_do_kho.py.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const KHM = {
  giau: 1.6, // mỏ giàu ra gấp chừng này lần mỏ thường, cùng số thợ
  tho: 6, // thợ có sẵn của mỗi người
  to: 9, // nhà máy đầu tiên nuôi tới chừng này thợ, đủ cho ba mỏ
  linh: 8, // Xạ Thủ canh khu mỏ đầu trận, mỗi người một tổ
  canh: 12, // lính canh Siêu Căn Cứ, chia đều cho cả đội
  nm: 3, // mỗi người dựng được nhiều nhất chừng này Nhà Máy Khai Thác
};
/* dựng khu mỏ của từng người. Gọi một lần trong ddMake, sau ddGan */
function kmDung(g) {
  let D = g.dd,
    K = g.data.khu;
  if (!K) return;
  let B = g.bases[0];
  g.mnGiven = 1;
  D.xc = D.ten.map(() => null);
  for (let m of g.mines) m.khu !== void 0 && (m.giau = KHM.giau);
  for (let p = 0; p < D.n; p++) {
    let k = K[p],
      w = kmNhaMay(g, p, k);
    for (let m of g.mines) if (m.khu === p) (m.held = m.on = !0), (m.cap = m.set = 1), (m.pl = p);
    for (let i = 0; i < KHM.tho; i++) {
      let d = g.mnBorn(B, w);
      d.fac = w.id;
      g.doorOut(d, w, i, (i >> 1) * 1.5, 0.5 + (i >> 1) * 1.2);
    }
  }
  for (let p = 0; p < D.n; p++) vtMoi(g, p, kmNha(g, p, 0, 0));
  /* lính: bỏ toán canh có sẵn, chia lại cho đều */
  g.pods = g.pods.filter((q) => q.kind !== "unit");
  for (let p = 0; p < D.n; p++) {
    let k = K[p],
      n = Math.floor(KHM.canh / D.n),
      a = ((p + 0.5) / D.n) * us;
    DD_TRONG++;
    ddLa(p, () => {
      g.dropSquad("xa_thu", ...kmCho(g, k.x + (k.dong ? 44 : -44), k.z - 16), KHM.linh);
      g.dropSquad("xa_thu", ...kmCho(g, B.x + Math.sin(a) * (kn + 46), B.z + Math.cos(a) * (kn + 46)), n);
    });
    DD_TRONG--;
  }
}
var kmCho = (g, x, z) => g.map.nearestOk(x, z, 2, 60) || [x, z];
/* nhà máy có sẵn của khu k: đã xây xong */
function kmNhaMay(g, p, k) {
  let x = k.x + BGK.nhaMay[0],
    z = k.z + BGK.nhaMay[1];
  g.raise("nha_khai_thac", x, z, p);
  let w = g.works[g.works.length - 1];
  w.prog = 1;
  w.khu = p;
  w.crewMax = KHM.to;
  w.timer = oe.nha_khai_thac.make;
  return w;
}
/* nhà máy còn dùng được của người p, gần chỗ (x, z) nhất */
function kmNha(g, p, x, z) {
  let b = null,
    bd = 1e9;
  for (let w of g.works) {
    if (w.type !== "nha_khai_thac" || w.pl !== p || !(w.hp > 0) || !(w.prog >= 1) || w.packing !== void 0) continue;
    let d = At(w.x - x, w.z - z);
    d < bd && ((bd = d), (b = w));
  }
  return b;
}
/* ai là chủ mỏ n khi vừa chiếm xong. np: số quân từng người đứng cạnh mỏ */
function kmChu(g, n) {
  let D = g.dd;
  if (n.khu < D.n && !D.di[n.khu]) return n.khu;
  let P = n.np || [],
    p = -1;
  for (let i = 0; i < D.n; i++) !D.di[i] && (p < 0 || (P[i] || 0) > (P[p] || 0)) && (p = i);
  return p;
}
/* mỏ n có phải của người đang xét không (trận một mình: luôn đúng) */
var kmCua = (g, n) => !g.dd || DD_CP < 0 || n.pl === void 0 || n.pl === DD_CP;
/* thợ d có thuộc người đang xét không */
var kmTho = (g, d) => !g.dd || DD_CP < 0 || !(d.pl >= 0) || d.pl === DD_CP;
/* " của Lan" khi thứ đang nói tới là của đồng đội; của mình hoặc trận một mình thì rỗng */
var kmAi = (pl) => (mt && mt.dd && pl >= 0 && pl !== DD_ME ? " của " + mt.dd.ten[pl] : "");
var kmTen = (g, n) => n.id + (g.dd && n.pl >= 0 && n.pl !== DD_ME ? " của " + g.dd.ten[n.pl] : "");
/* người p rời hẳn: mỏ, nhà máy, thợ giao cho người q */
function kmGiao(g, p, q) {
  for (let m of g.mines) m.pl === p && (m.pl = q);
  for (let d of g.defs) d.type === "tho_mo" && d.pl === p && (d.pl = q);
}
/* người p quay lại: nhận lại khu của mình */
function kmTra(g, p) {
  for (let m of g.mines) m.khu === p && m.held && (m.pl = p);
  for (let w of g.works)
    if (w.khu === p) {
      w.pl = p;
      for (let d of g.defs) d.fac === w.id && (d.pl = p);
    }
}
