/**
 * Thẻ chọn 1 trong 3 giữa các đợt của Thử thách (V43): phần luật.
 *  - g.card = {ask, act: null | {id, w}}: ask là đợt vừa xong đang chờ người chơi chọn (0: không chờ), act là thẻ đang có tác dụng tới hết đợt w.
 *  - Từ V46 thẻ chỉ có phần được. Viện binh có tác dụng ngay lúc chọn nên không thành thẻ đang chạy.
 *      Dữ liệu trơn nên mốc lưu cất được; mở lại trận thì lượt chọn đang chờ hoặc thẻ đang chạy vẫn còn nguyên, không cấp lại lần hai.
 *  - Lượt chọn mở khi đợt thứ 3, 6, 9… vừa xong (hoặc đợt kế đã ra) và hết hạn khi thêm một đợt nữa ra quân. Bỏ qua cũng được, không mất gì.
 *  - Bảng chọn dừng trận là việc của giao diện (ui/cards-ui.js). Mô phỏng vẫn chạy bình thường khi không ai chọn, nên bài thử tự động không bị treo.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var cardOf = (g) => (g.card ||= { ask: 0, act: null });
/* thẻ id đang có tác dụng thì trả về thẻ, không thì null */
var cardOn = (g, id) => (g.card && g.card.act && g.card.act.id === id ? g.card.act : null);
/* đợt w vừa xong */
Ki.prototype.cardOver = function (w) {
  if (!this.free) return;
  let C = cardOf(this);
  if (C.act && w >= C.act.w) {
    this.events.push({ k: "cardoff", id: C.act.id });
    C.act = null;
  }
  if (C.act || C.ask || w % CARD_CFG.every || w >= this.total) return;
  C.ask = w;
  this.events.push({ k: "card", w });
};
/* vì sao chưa chọn được thẻ này; "" là chọn được */
Ki.prototype.cardWhy = function (id) {
  if (!CARD_CFG.L[id]) return "Không có thẻ này";
  if (this.state !== "play") return "Trận đã kết thúc";
  if (id !== "vien") return "";
  let n = Object.entries(CARD_CFG.help).reduce((a, [t, b]) => a + b * choT(t), 0),
    left = dcOf(this) - this.armyCount();
  return left < n ? `Cần ${n} chỗ quân, chỉ còn ${Math.max(0, left)}` : "";
};
/* chọn thẻ; "" là bỏ qua lượt này. Trả về "" khi xong, không thì lý do */
Ki.prototype.cardPick = function (id) {
  let C = cardOf(this);
  if (this.state !== "play" || !C.ask) return "Không có lượt chọn thẻ nào đang chờ";
  if (!id) return (C.ask = 0), "";
  let why = this.cardWhy(id);
  if (why) return why;
  let A = { id, w: this.wave + 1 };
  if (id === "vien") {
    let b = this.bases.find((q) => q.hp > 0) || this.bases[0],
      p = this.lgPoint(null) || [b.x + kn + 24, b.z];
    for (let [t, n] of Object.entries(CARD_CFG.help)) this.dropSquad(t, p[0], p[1] + (t === "ong_phong" ? 16 : -8), n);
  }
  C.ask = 0;
  C.act = id === "vien" ? null : A;
  this.events.push({ k: "cardon", id, w: C.act ? A.w : 0 });
  return "";
};
{
  let P = Ki.prototype,
    { oreIn, incomeOf, launchWave, lvCredit } = P;
  P.oreIn = function (t, a) {
    return oreIn.call(this, t, cardOn(this, "khai") ? a * CARD_CFG.ore : a);
  };
  P.incomeOf = function (t) {
    let r = incomeOf.call(this, t);
    return cardOn(this, "khai") ? r.map((v) => v * CARD_CFG.ore) : r;
  };
  P.lvCredit = function () {
    lvCredit.call(this);
    this.cardOver(this.wave);
  };
  P.launchWave = function () {
    let r = launchWave.call(this),
      C = this.card;
    /* đợt sau nữa đã ra, hoặc không còn đợt nào để thẻ tác dụng: lượt chọn hết hạn */
    if (C && C.ask && (this.wave > C.ask + 1 || this.wave >= this.total)) {
      C.ask = 0;
      this.events.push({ k: "cardgone" });
    }
    return r;
  };
}
