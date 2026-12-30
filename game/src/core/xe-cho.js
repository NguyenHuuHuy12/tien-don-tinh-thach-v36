/**
 * Xe viện trợ của trận Chơi chung (V53).
 *  - Mỗi người có đúng một chiếc xe chở, đậu cạnh Nhà Máy Khai Thác của mình. Gửi quặng cho đồng đội: trừ kho ngay, xe bốc hàng rồi tự chạy tới nhà máy của người nhận, dỡ hàng xong mới cộng kho người nhận,
 *    rồi chạy về. Xe về tới nơi mới gửi được chuyến sau.
 *  - Xe bị phá dọc đường: mất sạch hàng trên xe. Nhà máy làm xe mới sau VTX.moi giây.
 *  - Người nhận mất nhà máy: xe đổi sang nhà máy khác của họ, không còn cái nào thì tới Siêu Căn Cứ. Người nhận rời trận: xe quay đầu, chở hàng về trả người gửi.
 *  - Bầy quái coi xe đang có hàng như thợ mỏ: con nào thấy là đuổi (swarm/hunt.js). Không có quái gần thì xe chạy nhanh gấp 2,2 như quân hành quân.
 *  - d.xe = {st, to, hang, t, k}: st là do (đậu), boc (bốc hàng), di (chở đi), giao (dỡ hàng), ve (chạy về). g.dd.xc[p] = {id, hang, to, x, z, hen}: sổ theo dõi xe của người p.
 * Người chơi không lái xe này. Mọi con số do Claude chọn.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const VTX = {
  boc: 3, // giây bốc hàng
  giao: 2.5, // giây dỡ hàng
  moi: 30, // giây làm xe mới
  dau: [25, 12], // chỗ đậu so với nhà máy của mình
  bai: [-25, 3, 12], // bãi dỡ hàng: lệch ngang, lệch dọc, mỗi người gửi một chỗ cách nhau từng này
  toi: 9, // cách bãi chừng này là tới nơi
};
var vtXe = (g, p) => g.defs.find((d) => d.type === "xe_cho" && d.pl === p && d.hp > 0) || null;
/* xe đang có hàng, cho bầy săn */
var vtHang = (g) => g.defs.filter((d) => d.xe && d.hp > 0 && d.xe.hang[0] + d.xe.hang[1] + d.xe.hang[2] > 0);
/* xe mới của người p, đậu cạnh nhà máy w */
function vtMoi(g, p, w) {
  let d = g.spawnDef("xe_cho", w.x + VTX.dau[0], w.z + VTX.dau[1], { pl: p });
  d.yaw = d.aim = 0;
  d.xe = { st: "do", to: p, hang: [0, 0, 0], t: 0, k: 0 };
  g.dd.xc[p] = { id: d.id, hang: d.xe.hang.slice(), to: p, x: d.x, z: d.z, hp: d.hp, hen: 0, keu: -99 };
  return d;
}
/* chỗ xe của người p phải tới để giao cho người q (q === p: chỗ đậu của mình) */
function vtDich(g, p, q, d) {
  let w = kmNha(g, q, d.x, d.z);
  if (w) return q === p ? [w.x + VTX.dau[0], w.z + VTX.dau[1], VTX.toi] : [w.x + VTX.bai[0], w.z + VTX.bai[1] + (p > q ? p - 1 : p) * VTX.bai[2], VTX.toi];
  if (q === p && d.xe.st === "ve") return null;
  let b = g.bases[0],
    l = At(d.x - b.x, d.z - b.z) || 1,
    r = kn + 16;
  return [b.x + ((d.x - b.x) / l) * r, b.z + ((d.z - b.z) / l) * r, 14];
}
/* vì sao người p chưa gửi được cho người q; "" là gửi được */
function vtWhy(g, p, q, L) {
  let D = g.dd;
  if (!D) return "Chỉ có trong trận chơi chung";
  if (!Number.isInteger(q) || q === p || !(q >= 0 && q < D.n) || D.di[q]) return "Đồng đội này không còn trong trận";
  if (!L.every((v) => Number.isInteger(v) && v >= 0)) return "Số quặng không hợp lệ";
  if (!(L[0] + L[1] + L[2] > 0)) return "Chọn số quặng muốn gửi";
  if (L.some((v, r) => v > D.kho[p][r])) return "Không đủ quặng trong kho";
  if (!kmNha(g, p, 0, 0)) return "Cần có Nhà Máy Khai Thác của bạn để xe bốc hàng";
  let d = vtXe(g, p);
  if (!d) return `Xe chở đã bị phá, nhà máy đang làm xe mới${D.xc[p] && D.xc[p].hen > g.time ? `, còn ${Math.ceil(D.xc[p].hen - g.time)} giây` : ""}`;
  return d.xe.st === "do" ? "" : d.xe.st === "ve" ? "Xe chở đang trên đường về, về tới nhà máy mới gửi tiếp được" : "Xe chở đang đi giao chuyến trước";
}
Ki.prototype.vtGui = function (q, a, b, c) {
  let p = DD_CP,
    L = [a, b, c],
    why = vtWhy(this, p, q, L);
  if (why) return why;
  let d = vtXe(this, p);
  L.forEach((v, r) => (this.dd.kho[p][r] -= v));
  Object.assign(d.xe, { st: "boc", to: q, hang: L, t: 0, k: 0 });
  this.events.push({ k: "vtgui", p, q, hang: L.slice(), x: d.x, z: d.z });
  return "";
};
/* cho xe chạy tới chỗ T */
function vtChay(g, d, T) {
  d.xe.k = 1.5;
  d.xe.T = [T[0], T[1]];
  return g.mnGo(d, T[0], T[1]);
}
function vtStep(g, dt) {
  let D = g.dd;
  if (!D.xc) return;
  for (let p = 0; p < D.n; p++) {
    let S = D.xc[p],
      d = vtXe(g, p);
    if (!d) {
      if (D.di[p]) continue;
      if (S && !S.hen) {
        /* xe vừa mất */
        S.hen = g.time + VTX.moi;
        g.events.push({ k: "vtmat", p, q: S.to, hang: S.hang.slice(), x: S.x, z: S.z });
        S.hang = [0, 0, 0];
      }
      let w = kmNha(g, p, S ? S.x : 0, S ? S.z : 0);
      if (w && !(S && S.hen > g.time)) {
        vtMoi(g, p, w);
        S && g.events.push({ k: "vtmoi", p, x: w.x, z: w.z });
      }
      continue;
    }
    let E = d.xe;
    if (d.hp < S.hp - 1 && E.st !== "do" && g.time - S.keu > 12) (S.keu = g.time), g.events.push({ k: "vtnguy", p, q: E.to, x: d.x, z: d.z });
    if (E.st === "boc") {
      if ((E.t += dt) >= VTX.boc) (E.st = "di"), (E.t = 0), (E.k = 0);
    } else if (E.st === "giao") {
      if ((E.t += dt) >= VTX.giao) {
        let ai = E.to;
        E.hang.forEach((v, r) => (D.kho[ai][r] += v));
        g.events.push({ k: "vtden", p, q: ai, hang: E.hang, x: d.x, z: d.z });
        Object.assign(E, { st: "ve", to: p, hang: [0, 0, 0], t: 0, k: 0 });
      }
    } else if ((E.k -= dt) <= 0) {
      /* xem lại đường mỗi giây rưỡi: đích có thể đã bị phá, xe có thể đang bị chặn */
      E.k = 1.5;
      E.st === "di" && D.di[E.to] && (E.to = p);
      let T = vtDich(g, p, E.to, d);
      if (!T) E.st = "do";
      else {
        let l = At(T[0] - d.x, T[1] - d.z);
        if (E.st === "do") l > 16 && d.state !== "move" && !d.exit && vtChay(g, d, T);
        else if (l < T[2]) (E.st = E.st === "di" ? "giao" : "do"), (E.t = 0);
        else if (d.state !== "move" || !E.T || At(E.T[0] - T[0], E.T[1] - T[1]) > 3) vtChay(g, d, T);
      }
    }
    S.hang = E.hang.slice();
    S.to = E.to;
    S.x = d.x;
    S.z = d.z;
    S.hp = d.hp;
  }
}
/* người p rời hẳn: hàng trên xe trả về kho của họ (sẽ được chia cho đồng đội), xe biến mất */
function vtRoi(g, p) {
  let D = g.dd,
    d = vtXe(g, p);
  if (!D.xc) return;
  d && (d.xe.hang.forEach((v, r) => (D.kho[p][r] += v)), (g.defs = g.defs.filter((q) => q !== d)));
  D.xc[p] = null;
}
/* xe đang làm gì, cho bảng đồng đội */
function vtSay(g, p) {
  let d = vtXe(g, p),
    S = g.dd.xc && g.dd.xc[p];
  if (!d) return S && S.hen ? `xe mới sau ${Math.max(1, Math.ceil(S.hen - g.time))} giây` : "chưa có xe";
  let E = d.xe,
    ten = E.to === DD_ME ? "bạn" : g.dd.ten[E.to];
  return { do: "xe sẵn sàng", boc: "đang bốc hàng", di: E.to === p ? "đang chở hàng về" : `đang chở tới ${ten}`, giao: `đang dỡ hàng cho ${ten}`, ve: "đang chạy về" }[E.st];
}
