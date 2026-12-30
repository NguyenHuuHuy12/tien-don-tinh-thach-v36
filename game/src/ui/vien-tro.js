/**
 * Gửi viện trợ ở trận Chơi chung (V53): bảng chọn số quặng mở từ nút Gửi ở bảng đồng đội, lời báo về chuyến xe, dấu của xe trên chiến trường và bản đồ nhỏ.
 * Luật của xe ở core/xe-cho.js. Bảng này chỉ gửi lệnh mt.vtGui, không tự sửa trận.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var VTB = { q: -1, v: [0, 0, 0], e: null };
const VT_XE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 16V7h11v9M13 10h4.5L21 13.2V16h-1.5M9 16h5"/><circle cx="6.5" cy="17" r="2.2"/><circle cx="17" cy="17" r="2.2"/></svg>`;
/* giây xe chạy từ nhà máy của mình tới nhà máy của người q: ước theo đường chim bay, hai đầu bớt chỗ đậu và bãi dỡ */
function vtGiay(q) {
  let a = kmNha(mt, DD_ME, 0, 0),
    b = (a && kmNha(mt, q, a.x, a.z)) || mt.bases[0];
  return a ? Math.round((Math.max(20, At(a.x - b.x, a.z - b.z) - 40) * 1.08) / (ee.xe_cho.speed * Kw) + VTX.boc + VTX.giao) : 0;
}
function vtTao() {
  let e = (VTB.e = document.createElement("div"));
  e.id = "vtBang";
  e.hidden = !0;
  e.setAttribute("role", "dialog");
  e.innerHTML =
    `<h3>${VT_XE}<span></span><button data-k="dong" aria-label="Đóng">×</button></h3>` +
    [0, 1, 2].map((r) => `<label class="r${r}"><span>${co[r]}</span><input type="range" min="0" max="0" step="50" value="0" data-r="${r}"><b>0</b></label>`).join("") +
    `<div class="nhanh"><button data-k="nua">Nửa kho</button><button data-k="het">Tất cả</button><button data-k="xoa">Về 0</button></div>` +
    `<p></p><button class="gui" data-k="gui">Gửi xe đi</button>`;
  xt("hud").append(e);
  e.oninput = (o) => {
    let r = o.target.dataset.r;
    r !== void 0 && (VTB.v[r] = Math.min(+o.target.value, Math.floor(mt.res[r]))), vtVe();
  };
  e.onclick = (o) => {
    let k = o.target.closest("[data-k]")?.dataset.k;
    if (!k) return;
    if (k === "dong") return vtDong();
    if (k === "gui") {
      let s = mt.vtGui(VTB.q, ...VTB.v);
      return s ? Pe(s, !0, 3e3) : vtDong();
    }
    VTB.v = [0, 1, 2].map((r) => (k === "xoa" ? 0 : Math.floor(k === "het" ? mt.res[r] : mt.res[r] / 2 / 50) * (k === "het" ? 1 : 50)));
    vtVe();
  };
  /* bảng nằm trên chiến trường: đừng để cú bấm lọt xuống dưới */
  for (let k of ["pointerdown", "pointerup", "wheel", "contextmenu"]) e.addEventListener(k, (o) => o.stopPropagation());
}
function vtMo(q) {
  VTB.e || vtTao();
  if (VTB.q === q && !VTB.e.hidden) return vtDong();
  VTB.q = q;
  VTB.v = [0, 0, 0];
  VTB.e.hidden = !1;
  VTB.e.querySelector("h3 span").textContent = "Gửi cho " + mt.dd.ten[q];
  vtVe();
}
function vtDong() {
  VTB.q = -1;
  VTB.e && (VTB.e.hidden = !0);
}
/* cập nhật số trong bảng: gọi khi kéo và theo nhịp của bảng đồng đội */
function vtVe() {
  let e = VTB.e;
  if (!e || e.hidden) return;
  if (!KB.on || !mt.dd || mt.dd.di[VTB.q]) return vtDong();
  let r = e.getBoundingClientRect(),
    B = xt("phDoi").getBoundingClientRect();
  e.style.left = B.right + 8 + "px";
  e.style.top = Math.max(60, Math.min(B.top, pi - r.height - 120)) + "px";
  for (let k = 0; k < 3; k++) {
    let c = Math.max(0, Math.floor(mt.res[k])),
      i = e.querySelector(`[data-r="${k}"]`);
    VTB.v[k] = Math.min(VTB.v[k], c);
    i.max = c;
    /* kéo hết cỡ là gửi hết, kể cả phần lẻ dưới 50 */
    document.activeElement === i || (i.step = 1);
    i.step = VTB.v[k] % 50 ? 1 : 50;
    i.value = VTB.v[k];
    campSet(i.nextElementSibling, String(VTB.v[k]));
  }
  let why = vtWhy(mt, DD_ME, VTB.q, VTB.v),
    p = e.querySelector("p");
  campSet(p, why && why !== "Chọn số quặng muốn gửi" ? why + "." : `Xe chạy khoảng ${vtGiay(VTB.q)} giây. Xe bị phá dọc đường là mất sạch hàng.`);
  p.classList.toggle("bad", !!why && why !== "Chọn số quặng muốn gửi");
  e.querySelector(".gui").disabled = !!why;
}
/* sự kiện của xe thành lời báo. true: đã báo xong */
function vtEv(s) {
  if (!/^vt/.test(s.k) || !mt.dd) return !1;
  let ten = (i) => (i === DD_ME ? "bạn" : mt.dd.ten[i]),
    hang = s.hang && oreSay(s.hang),
    toi = s.p === DD_ME,
    nhan = s.q === DD_ME,
    bao = (t, bad, lv, ms) => (RU.live ? rtsAlert("vt" + s.p + s.k, "⛟", t, s.x, s.z, lv, 9) : Pe(t, bad, ms || 4e3));
  if (s.k === "vtgui") toi ? Pe(`Xe đang bốc ${hang} để chở cho ${ten(s.q)}.`, !1, 3500) : nhan && bao(`${ten(s.p)} gửi bạn ${hang}, xe đang tới`, !1, 1);
  else if (s.k === "vtden") {
    if (s.q === s.p) toi && Pe(`Xe đã chở ${hang} về lại kho của bạn.`, !1, 3500);
    else if (nhan) bao(`Đã nhận ${hang} từ ${ten(s.p)}`, !1, 1), yn.ui(660, 990, 0.18, 0.14);
    else toi && bao(`Xe đã giao ${hang} cho ${ten(s.q)}`, !1, 0);
  } else if (s.k === "vtnguy") (toi || nhan) && (bao(`Xe viện trợ của ${ten(s.p)} đang bị đánh`, !0, 3), yn.siren());
  else if (s.k === "vtmat") {
    if (hang) (toi || nhan) && (bao(`Xe viện trợ của ${ten(s.p)} bị phá, mất ${hang}`, !0, 3, 6e3), yn.siren());
    else toi && Pe(`Xe chở của bạn bị phá. Nhà máy làm xe mới sau ${VTX.moi} giây.`, !0, 4e3);
  } else if (s.k === "vtmoi") toi && Pe("Nhà máy đã làm xong xe chở mới.", !1, 3e3);
  return !0;
}
/* nhãn trên xe đang có hàng */
function vtVeTren() {
  for (let d of vtHang(mt)) {
    let [x, y, q] = vt.toScreenK(d.x, vt.heightAt(d.x, d.z) + 17, d.z);
    if (q <= 0 || x < -60 || y < -20 || x > Ge + 60 || y > pi + 20) continue;
    let den = d.xe.to === d.pl ? "chở hàng về" : "tới " + (d.xe.to === DD_ME ? "bạn" : mt.dd.ten[d.xe.to]);
    Mi(`${d.pl === DD_ME ? "Xe của bạn" : "Xe của " + mt.dd.ten[d.pl]} ${den} · ${d.xe.hang.join("·")}`, x, y - 8, DD_CFG.mau[d.pl], 12);
  }
}
/* dấu nhấp nháy trên bản đồ nhỏ */
function vtVeNho(a, p, d) {
  let k = 0.5 + 0.5 * Math.sin(performance.now() / 180);
  for (let q of vtHang(mt)) {
    let x = p(q.x),
      y = d(q.z),
      r = 4.5 + k;
    a.beginPath();
    a.moveTo(x, y - r);
    a.lineTo(x + r, y);
    a.lineTo(x, y + r);
    a.lineTo(x - r, y);
    a.closePath();
    a.fillStyle = DD_CFG.mau[q.pl];
    a.fill();
    a.lineWidth = 1.5;
    a.strokeStyle = "#fff";
    a.stroke();
  }
}
