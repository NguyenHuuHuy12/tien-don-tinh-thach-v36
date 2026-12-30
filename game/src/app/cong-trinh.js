/**
 * Tướng Công trình (V57), chỉ huy thứ ba. Mọi con số ở CMD_CFG.construction (assets/chi_huy/commanders.json).
 *  - Nội tại 1, Hỏa lực công sự: Trụ, Lô Cốt (súng máy trên nóc), Pháo Siêu Trọng +25% sát thương (đi qua cmdK như hai tướng kia) và bắn nhanh hơn 25% (ctToc, V59).
 *  - Nội tại 2, Vận hành tối ưu: Trạm Sửa Chữa sửa nhanh và rộng hơn, Trạm Quan Sát nhìn xa hơn, lính trong Lô Cốt bắn xa hơn (không tăng sát thương),
 *      mọi công trình rẻ hơn 25% kể cả tường (giaCT, V59), hai viện nghiên cứu nhanh hơn, mỏ có nhà máy đào thêm, tường dội lại một phần sát thương.
 *  - Giới hạn công trình có súng cao hơn: ctMax. Hai tướng kia và trận không có tướng dùng oe[t].max.
 *  - Chiêu F, Tia Năng Lượng: tiaBan(x, z). Trong CT_F.prepareSec giây quái trong vùng đi chậm một nửa, rồi tia đánh xuống: quái thường chết,
 *      Boss, chỉ huy bầy và ổ quái mất bossBase + perWork × số công trình đã xây xong (tường không tính), nhiều nhất bossMax.
 *      Quân và công trình của ta trong vùng không sao. Sau đó công trình có súng bắn nhanh gấp boost lần trong boostSec giây.
 *  - Chơi chung: một người chọn là cả đội được hưởng, hai người chọn cũng không cộng dồn; chiêu F và hồi chiêu là của chung như Pháo kích.
 * Trạng thái trên trận: g.tias (tia đang chạy), g.tiaCd (giây hồi), g.ctU (mốc hết bắn nhanh). Dữ liệu trơn nên mốc lưu cất được.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const CT_C = CMD_CFG.construction;
const CT_V = CT_C.passives[1];
const CT_F = CT_C.active;
/* đội này có Tướng Công trình không */
var ctOn = (g) => !!g && (g.dd ? g.dd.cmd.includes("construction") : g.cmd === "construction");
/* một hệ số trong bảng Vận hành tối ưu; không có tướng này thì bằng 1 */
var ctK = (g, k) => (ctOn(g) ? CT_V[k] : 1);
/* giới hạn số công trình loại t */
var ctMax = (g, t) => (ctOn(g) && CT_C.limits[t]) || oe[t].max;
/* tầm bắn của lính trong Lô Cốt */
var ctLc = (g) => (ctOn(g) ? CT_V.bunkerRange : LC.range);
/* tầm của Trạm Sửa Chữa */
var ctSua = (g) => (g.logiLv.F02 ? 30 : oe.sua_chua.range) * ctK(g, "repairRadius");
/* mỏ n có một Nhà Máy Khai Thác đang chạy của chủ mỏ hay không */
var ctMo = (g, n) => (ctOn(g) && g.works.some((w) => w.type === "nha_khai_thac" && w.hp > 0 && w.prog >= 1 && w.packing === void 0 && (!g.dd || n.pl === void 0 || w.pl === n.pl)) ? CT_V.mining : 1);
/* giá xây một công trình trong trận g. Mọi chỗ hỏi giá, trừ tiền, trả tiền và ghi giá trên nút đều qua đây, đừng đọc thẳng oe[t].cost */
var CT_GIA = {};
var giaCT = (t, g = mt) => (ctOn(g) ? (CT_GIA[t] ||= oe[t].cost.map((c) => Math.round(c * CT_V.buildCost))) : oe[t].cost);
/* công trình có súng đang được bắn nhanh nhờ chiêu F */
var ctNhanh = (g) => g.ctU > g.time;
/* tốc độ bắn của công trình có súng: nội tại nhân với chiêu F */
var ctToc = (g) => (ctOn(g) ? CT_C.passives[0].armedRate : 1) * (ctNhanh(g) ? CT_F.boost : 1);
/* thời gian nạp lại sau một phát. Đang bắn nhanh k lần thì cd giảm gấp k mỗi bước (stepWork), phần lẻ của bước cộng sang phát sau để đúng gấp k.
   k = 1 cũng cộng phần lẻ: trước V59 sai số làm tròn khiến Trụ bắn 0,533 giây một phát thay vì 0,5 */
var ctNap = (g, w, rof, dt) => Math.ceil(rof / dt - 1e-6) * dt + Math.max(-dt * ctToc(g), Math.min(0, w.cd));
/* số công trình đã xây xong, còn đứng */
var ctDem = (g) => g.works.reduce((n, w) => n + (w.hp > 0 && w.prog >= 1 && w.packing === void 0 ? 1 : 0), 0);
/* sức của tia lên Boss, chỉ huy và ổ quái nếu bắn ngay lúc này */
var ctTia = (g) => Math.min(CT_F.bossMax, CT_F.bossBase + CT_F.perWork * ctDem(g));
/* con này chỉ mất một phần máu, không chết ngay */
var ctTo = (m) => {
  let i = Nt[m.type];
  return !!(m.den || m.boss || i.boss || i.titan || i.special || i.static);
};
/* lý do không bắn được tia xuống (x, z) */
Ki.prototype.tiaWhy = function (x, z) {
  if (this.cmd !== "construction") return `Chỉ ${CT_C.name} dùng được ${CT_F.name}`;
  if (this.state !== "play") return "Trận đã kết thúc";
  if (this.tiaCd > 0) return `${CT_F.name} còn hồi ${Math.ceil(this.tiaCd)} giây`;
  return x >= 0 && z >= 0 && x <= this.map.W && z <= this.map.H ? "" : "Ngoài bản đồ";
};
Ki.prototype.tiaBan = function (x, z) {
  let why = this.tiaWhy(x, z);
  if (why) return why;
  (this.tias ||= []).push({ x, z, t: 0, no: 0, id: this.nextId++ });
  this.tiaCd = CT_F.cooldownSec;
  this.events.push({ k: "tia", x, z, r: CT_F.radius, T: CT_F.prepareSec });
  return "";
};
/* mỗi bước mô phỏng, trước khi quái đi */
Ki.prototype.tiaStep = function (t) {
  this.tiaCd > 0 && (this.tiaCd = Math.max(0, this.tiaCd - t));
  if (!this.tias || !this.tias.length) return;
  for (let q of this.tias) {
    q.t += t;
    if (q.no) continue;
    if (q.t < CT_F.prepareSec) {
      this.mhash.each(q.x, q.z, CT_F.radius + 14, (m) => {
        m.hp > 0 && !m.under && !m.den && At(m.x - q.x, m.z - q.z) - m.r <= CT_F.radius && this.ttSlow(null, m, CT_F.slow, 0.25);
      });
      continue;
    }
    q.no = 1;
    this.tiaNo(q);
  }
  this.tias = this.tias.filter((q) => q.t < CT_F.prepareSec + CT_F.beamSec);
};
Ki.prototype.tiaNo = function (q) {
  let D = ctTia(this),
    n = 0,
    L = [];
  this.mhash.each(q.x, q.z, CT_F.radius + 14, (m) => {
    m.hp > 0 && !m.under && At(m.x - q.x, m.z - q.z) - m.r <= CT_F.radius && L.push(m);
  });
  for (let m of L) {
    m.campSleep && !m.campHunt && this.denWake(m);
    let e = ctTo(m) ? D : m.hp;
    m.shield > 0 && (m.shield = 0);
    m.lastHit = this.time;
    m.hp -= e;
    if (m.hp <= 0) (m.kx = q.x), (m.kz = q.z), (m.kd = Math.min(e, 3e4)), n++;
  }
  this.ctU = this.time + CT_F.boostSec;
  this.events.push({ k: "tiano", x: q.x, z: q.z, r: CT_F.radius, n, D });
};
/* tường dội lại một phần sát thương lên con quái đang phá (gọi trong tgBite) */
Ki.prototype.ctDoi = function (m, e) {
  if (!ctOn(this) || !(m.hp > 0) || !(e > 0)) return;
  this.damage(m, e * CT_V.wallReflect);
};
/* ---------------- Chữ trên giao diện ---------------- */
var ctPt = (k) => Math.round((k - 1) * 100) + "%";
/* bán kính vòng ngắm của từng chiêu F */
var cmdR = (k) => (k === "strike" ? Zo : k === "rain" ? CMD_RAIN.radius : k === "tia" ? CT_F.radius : 0);
var ctNghin = (n) => Math.round(n).toLocaleString("vi-VN");
/* dòng chiêu F trong sảnh */
var ctSay = () =>
  `chờ ${CT_F.prepareSec} giây, quái trong vòng chậm một nửa, rồi tia đánh xuống: quái thường chết hết, Boss và chỉ huy mất ${ctNghin(CT_F.bossBase)} máu, thêm ${ctNghin(CT_F.perWork)} cho mỗi công trình, tối đa ${ctNghin(CT_F.bossMax)}. Sau đó Trụ, Lô Cốt, Pháo Siêu Trọng bắn nhanh gấp ${CT_F.boost} trong ${CT_F.boostSec} giây, hồi ${CT_F.cooldownSec} giây`;
var ctPas = (p) =>
  p.armedDamage
    ? `Trụ, Lô Cốt, Pháo Siêu Trọng +${ctPt(p.armedDamage)} sát thương, bắn nhanh hơn ${ctPt(p.armedRate)}; được xây tới ${CT_C.limits.tru} Trụ, ${CT_C.limits.lo_cot} Lô Cốt, ${CT_C.limits.sieu_phao} Pháo Siêu Trọng`
    : `Mọi công trình rẻ hơn ${Math.round((1 - p.buildCost) * 100)}%, kể cả tường; Trạm Sửa sửa nhanh hơn ${ctPt(p.repairRate)}, rộng hơn ${ctPt(p.repairRadius)}; Trạm Quan Sát nhìn xa hơn ${ctPt(p.sight)}; lính trong Lô Cốt bắn xa hơn ${ctPt(p.bunkerRange)}; nghiên cứu nhanh hơn ${ctPt(p.research)}; mỏ đào thêm ${ctPt(p.mining)}; tường dội lại ${Math.round(p.wallReflect * 100)}% sát thương`;
/* chữ ngắn trong sảnh: màn hình thấp chỉ đủ bốn dòng phía trên nút Vào trận. Rê chuột lên dòng nào thì hiện câu đầy đủ của dòng đó */
var ctNgan = (p) => (p.armedDamage ? `Trụ, Lô Cốt, Pháo Siêu Trọng +${ctPt(p.armedDamage)} sát thương, +${ctPt(p.armedRate)} tốc độ bắn, xây được nhiều hơn` : `công trình rẻ hơn ${Math.round((1 - p.buildCost) * 100)}%; sửa chữa, nghiên cứu, khai mỏ nhanh hơn`);
var ctNganF = () => `quét sạch quái nhỏ, Boss mất tới ${ctNghin(CT_F.bossMax)} máu`;
/* chữ cạnh vòng ngắm và dòng báo khi bắn */
var tiaSay = () => `${CT_F.name}: quái thường chết hết, Boss và chỉ huy mất ${ctNghin(ctTia(mt))} máu (${ctDem(mt)} công trình)`;
var tiaBao = () => `${CT_F.name}: ${CT_F.prepareSec} giây nữa đánh xuống`;
