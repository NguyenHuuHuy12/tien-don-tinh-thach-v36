/**
 * Báo sớm khi tuyến sắp vỡ (V59). Chỉ đọc trận để báo cho người chơi, không đổi gì trong mô phỏng nên chơi chung không lệch máy.
 *  - Tuyến sắp vỡ: trong BT_CFG.giay giây, quanh một chỗ mất từ BT_CFG.phan số chỗ quân của cả đội trở lên.
 *  - Quân tụt nhanh: số chỗ quân còn dưới BT_CFG.tut lần mức cao nhất trong BT_CFG.nho giây vừa qua.
 * Mỗi lần báo: dòng chữ giữa màn hình, còi, và (bố cục RTS) một dòng ở cạnh phải bấm vào là tới chỗ đó.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const BT_CFG = {
  giay: 10, // xét quân mất trong chừng này giây
  phan: 0.1, // phần quân cả đội
  it: 12, // nhưng không dưới chừng này chỗ quân
  r: 90, // quanh một chỗ, ô
  nghi: 30, // cùng một chỗ thì cách ít nhất chừng này giây mới báo lại
  tut: 0.55,
  nho: 60,
  dong: 100, // đội từng có ít nhất chừng này chỗ quân mới báo tụt
};
var BT = { g: null, ds: [], dinh: [], bao: [], tut: -999, t: 0 };
function btMoi(g) {
  BT = { g, ds: [], dinh: [], bao: [], tut: -999, t: 0 };
}
/* gọi với mọi sự kiện của trận */
function btGhi(g, s) {
  BT.g !== g && btMoi(g);
  s.k === "down" && ee[s.type] && !ee[s.type].worker && BT.ds.push({ t: g.time, x: s.x, z: s.z, c: choT(s.type) });
}
/* xét xem có phải báo không; trả về null hoặc {k, x, z, n, con} */
function btXet(g) {
  BT.g !== g && btMoi(g);
  if (g.state !== "play" || g.time < BT.t) return null;
  BT.t = g.time + 0.5;
  let con = 0,
    C = BT_CFG;
  for (let d of g.defs) d.hp > 0 && !ee[d.type].worker && (con += choT(d.type));
  BT.dinh.push([g.time, con]);
  BT.dinh = BT.dinh.filter((q) => g.time - q[0] <= C.nho);
  BT.ds = BT.ds.filter((q) => g.time - q.t <= C.giay);
  BT.bao = BT.bao.filter((q) => g.time - q.t < C.nghi);
  let mat = BT.ds.reduce((n, q) => n + q.c, 0),
    can = Math.max(C.it, (con + mat) * C.phan);
  if (mat >= can) {
    let best = null;
    for (let q of BT.ds) {
      let n = 0;
      for (let p of BT.ds) At(p.x - q.x, p.z - q.z) <= C.r && (n += p.c);
      (!best || n > best.n) && (best = { k: "vo", x: q.x, z: q.z, n, con });
    }
    if (best.n >= can && BT.bao.every((q) => At(q.x - best.x, q.z - best.z) > C.r)) {
      BT.bao.push({ t: g.time, x: best.x, z: best.z });
      return best;
    }
  }
  let cao = BT.dinh.reduce((m, q) => Math.max(m, q[1]), 0);
  if (cao >= C.dong && con < cao * C.tut && g.time - BT.tut > C.nho) {
    BT.tut = g.time;
    return { k: "tut", n: cao, con };
  }
  return null;
}
/* việc nên làm ngay: chiêu F nếu đã hồi, không thì lui */
function btKhuyen(g) {
  let c = g.cmd,
    ok = c === "infantry" ? !(g.rainCd > 0) : c === "construction" ? !(g.tiaCd > 0) : g.strike && g.strike.charges > 0;
  return ok ? `Dùng ${c ? CMD_CFG[c].active.name : "Pháo kích"} (F) vào đó ngay` : "Lui quân về gần căn cứ và gọi thêm quân";
}
function btSay(g, b) {
  if (b.k === "tut") return `Quân tụt nhanh: từ ${b.n} còn ${b.con} chỗ trong một phút. Lui về căn cứ và gọi thêm quân.`;
  let a = rtsArea(b.x, b.z);
  return `${a ? a + ": tuyến" : "Tuyến"} sắp vỡ, mất ${b.n} chỗ quân trong ${BT_CFG.giay} giây. ${btKhuyen(g)}.`;
}
/* mỗi khung hình, từ vòng chính */
function btKhung() {
  let b = btXet(mt);
  if (!b) return;
  let s = btSay(mt, b);
  Pe(s, !0, 6e3);
  RU.live && rtsAlert(b.k === "tut" ? "tut" : `vo${(b.x / 90) | 0}:${(b.z / 90) | 0}`, "‼", s, b.x, b.z, 3, 16);
  yn.siren();
}
