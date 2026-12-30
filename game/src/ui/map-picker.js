/**
 * Chọn bản đồ ở phần chuẩn bị của Thử thách (V44): ô BẢN ĐỒ cho biết đang để Ngẫu nhiên hay bản đồ nào, bấm vào thì mở bảng 20 bản đồ.
 * Phòng thử dùng chung lựa chọn này. Lựa chọn được nhớ (localStorage "tdtt_map"), phần bốc ngẫu nhiên và tải dữ liệu ở world/arena-maps.js.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var amSo = (m) => `${m.cao} cao điểm · ${m.mo.length} mỏ · ${m.cua.length} cửa quái`;
var AM_XX = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3.5c5 0 5.5 10 10.5 10H21M3 17h3.5c1.7 0 2.8-1.1 3.7-2.6M13.3 9.6C14.2 8.1 15.3 7 17 7h4M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>`;
/* dấu trên ảnh nhỏ: căn cứ xanh, mỏ vàng, cửa quái đỏ */
var amDau = (m) => {
  let k = m.co[0] / 900;
  return `<svg viewBox="0 0 ${m.co[0]} ${m.co[1]}" aria-hidden="true">${m.mo.map((q) => `<rect class="m" x="${q.x - 9 * k}" y="${q.z - 9 * k}" width="${18 * k}" height="${18 * k}"/>`).join("")}${m.cua
    .map((q) => `<path class="g" transform="translate(${q.x} ${q.z}) rotate(${q.g}) scale(${k})" d="M-16-24L22 0L-16 24Z"/>`)
    .join("")}<circle class="b" cx="${m.nha[0]}" cy="${m.nha[1]}" r="${26 * k}"/></svg>`;
};
/* ô BẢN ĐỒ ở phần chuẩn bị */
function amO() {
  let m = TT_BY[AmSel],
    b = xt("mapBtn");
  b.innerHTML = m
    ? `<img src="assets/ban_do/nho/${m.id}.webp" alt=""><span><b>${m.ten}</b><small>Cỡ ${m.co[0] > 1000 ? "lớn" : "vừa"} ${amCo(m)} · ${amSo(m)}</small></span><em>Đổi</em>`
    : `<i class="xx">${AM_XX}</i><span><b>Ngẫu nhiên</b><small>Mỗi trận bốc một trong ${TT_MAPS.length} bản đồ</small></span><em>Đổi</em>`;
}
function amLobby() {
  let b = xt("mapBtn");
  b.disabled = !1;
  b.onclick = amMo;
  amO();
}
/* đang ở phần chuẩn bị thì tải sẵn bản đồ của trận sắp mở, bấm VÀO TRẬN là vào ngay */
function amSan() {
  amLoad(amKe()).catch(() => {});
}
/* thẻ của một bản đồ trong bảng chọn; off: không chọn được */
var amThe = (m, off) =>
  `<button data-m="${m.id}" role="radio"${off ? " disabled" : ""}><span class="pic"><img loading="lazy" src="assets/ban_do/nho/${m.id}.webp" alt="Bản đồ ${m.ten} nhìn từ trên xuống" width="384" height="256">${amDau(m)}</span><b>${m.ten}</b><small>${amSo(m)}</small><p>${m.y}</p></button>`;
/* mở bảng 20 bản đồ */
function amMo() {
  let L = xt("mapList");
  if (L.dataset.k !== "don") {
    L.dataset.k = "don";
    let the = (m) => amThe(m),
      nhom = (ten, sub, l) => `<h3>${ten}<small>${sub}</small></h3><div class="mp-g">${l.map(the).join("")}</div>`,
      lon = (m) => m.co[0] > 1000;
    L.innerHTML =
      `<p class="mp-n"><i class="b"></i>căn cứ của bạn<i class="m"></i>mỏ<i class="g"></i>cửa quái</p>` +
      `<button data-m="" role="radio" class="mp-x"><i class="xx">${AM_XX}</i><span><b>Ngẫu nhiên</b><small>Bốc một trong ${TT_MAPS.length} bản đồ mỗi khi vào trận, không lặp lại ba trận gần nhất.</small></span></button>` +
      nhom("Cỡ vừa", "900 × 600 ô, 3 đến 4 cao điểm", TT_MAPS.filter((m) => !lon(m))) +
      nhom("Cỡ lớn", "1200 × 800 ô, 5 đến 6 cao điểm", TT_MAPS.filter(lon));
    L.onclick = (e) => {
      let b = e.target.closest("[data-m]");
      if (!b) return;
      amChon(b.dataset.m);
      amO();
      amSan();
      xt("mapPanel").hidden = !0;
      xt("mapBtn").focus();
    };
  }
  let on = null;
  for (let b of L.querySelectorAll("[data-m]")) {
    let k = b.dataset.m === AmSel;
    b.setAttribute("aria-checked", k);
    k && (on = b);
  }
  xt("mapPanel").hidden = !1;
  on.focus({ preventScroll: !0 });
  on.scrollIntoView({ block: AmSel ? "center" : "nearest" });
}
