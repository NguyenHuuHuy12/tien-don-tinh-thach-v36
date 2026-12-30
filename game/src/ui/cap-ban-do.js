/**
 * Chọn cặp bản đồ lớn cho trận Chơi chung (V53): ô ảnh ghép ở sảnh phòng, bấm nửa nào thì đổi bản đồ của nửa đó, hoặc bốc một cặp khác.
 *  - Chủ phòng chọn, khách chỉ xem. Cặp của chủ phòng được nhớ ở localStorage "tdtt_cap"; phần ghép địa hình ở world/ban-do-ghep.js.
 *  - Dùng chung bảng #mapPanel với phần chọn bản đồ của Thử thách (ui/map-picker.js); data-k cho biết bảng đang bày cho bên nào.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var CB = { cap: null, ve: "" };
/* cặp đang chọn: [nửa tây, nửa đông] */
function cbCap() {
  if (CB.cap) return CB.cap;
  let v = "";
  try {
    v = localStorage.getItem("tdtt_cap") || "";
  } catch {}
  return (CB.cap = bgTach(v) ? v.split("+") : cbBoc());
}
/* bốc một cặp, tránh lặp lại hai bản đồ đang chọn */
function cbBoc() {
  let L = BG_ID.filter((q) => !(CB.cap || []).includes(q)),
    a = L.splice((Math.random() * L.length) | 0, 1)[0];
  return [a, L[(Math.random() * L.length) | 0]];
}
function cbDat(cap) {
  CB.cap = cap;
  try {
    localStorage.setItem("tdtt_cap", cap.join("+"));
  } catch {}
  cbVe(cap.join("+"), !0);
}
var cbMa = () => cbCap().join("+");
/* vẽ ô bản đồ ở sảnh. chu: mình là chủ phòng nên được đổi */
function cbVe(id, chu) {
  let s = id + (chu ? 1 : 0),
    P = bgTach(id),
    B = xt("phBd");
  if (s === CB.ve) return;
  CB.ve = s;
  B.hidden = !P;
  if (!P) return;
  let m = bgMap(id),
    nua = (q, k) => `<button data-nua="${k}"${chu ? "" : " disabled"}><small>${k ? "Nửa đông" : "Nửa tây"}</small><b>${q.ten}</b>${chu ? "<em>Đổi</em>" : ""}</button>`;
  B.innerHTML =
    `<span class="pic"><img class="lat" src="assets/ban_do/nho/${P[0].id}.webp" alt=""><img src="assets/ban_do/nho/${P[1].id}.webp" alt="">${amDau(m)}</span>` +
    `<div class="nua">${P.map(nua).join("")}</div>` +
    `<p>${m.co[0]} × ${m.co[1]} ô · ${m.mo.length} mỏ · ${m.cua.length} cửa quái ở hai đầu${chu ? '<button class="boc" data-boc>Bốc cặp khác</button>' : ""}</p>`;
}
function cbNut(e) {
  if (!PU.on || !PU.chu) return;
  if (e.target.closest("[data-boc]")) return cbDat(cbBoc());
  let b = e.target.closest("[data-nua]");
  b && cbMo(+b.dataset.nua);
}
/* bảng chọn cho nửa k */
function cbMo(k) {
  let L = xt("mapList"),
    cap = cbCap(),
    M = TT_MAPS.filter((m) => BG_ID.includes(m.id));
  L.dataset.k = "chung";
  L.innerHTML =
    `<p class="mp-n">Chọn bản đồ cho ${k ? "nửa đông" : "nửa tây"}. ${k ? "Nửa tây" : "Nửa đông"} đang là ${TT_BY[cap[1 - k]].ten}, hai nửa phải khác nhau.</p>` +
    `<div class="mp-g">${M.map((m) => amThe(m, m.id === cap[1 - k])).join("")}</div>`;
  L.onclick = (e) => {
    let b = e.target.closest("[data-m]");
    if (!b) return;
    let c = cbCap().slice();
    c[k] = b.dataset.m;
    cbDat(c);
    xt("mapPanel").hidden = !0;
    xt("phBd").querySelector(`[data-nua="${k}"]`).focus();
  };
  for (let b of L.querySelectorAll("[data-m]")) b.setAttribute("aria-checked", b.dataset.m === cap[k]);
  xt("mapPanel").hidden = !1;
  let on = L.querySelector('[aria-checked="true"]');
  on.focus({ preventScroll: !0 });
  on.scrollIntoView({ block: "center" });
}
