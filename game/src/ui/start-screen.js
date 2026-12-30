/**
 * Màn hình vào game: bước 1 chọn cách chơi (CHIẾN DỊCH hoặc THỬ THÁCH), bước 2 là danh sách màn hoặc phần chuẩn bị trận
 * (stShow đổi bước; Esc hoặc nút Đổi cách chơi quay lại). Tranh nền, chọn thời lượng (nhớ lựa chọn trong localStorage "tdtt_waves"), độ khó,
 * nút VÀO TRẬN, bảng Cài đặt và Sổ tay (đóng bằng nút ×, bấm ra ngoài hoặc Esc), nút toàn màn hình.
 * stInit() được gọi sau khi tải xong bản đồ và mô hình (ui/dom-and-loading.js).
 */
function stInit() {
  let modes = [...document.querySelectorAll("#modes button")],
    n = 10;
  try {
    let v = +localStorage.getItem("tdtt_waves");
    [10, 15, 20].includes(v) && (n = v);
  } catch {}
  let pick = (v) => {
    n = v;
    for (let b of modes) b.setAttribute("aria-checked", +b.dataset.n === v);
    try {
      localStorage.setItem("tdtt_waves", v);
    } catch {}
  };
  for (let b of modes) (b.disabled = !1), (b.onclick = () => pick(+b.dataset.n));
  pick(n);
  cmdLobby();
  let play = xt("play");
  play.disabled = !1;
  play.onclick = () => puNut(n) || vaoTran(n);
  amLobby();
  for (let [b, s] of [
    ["goCamp", "camp"],
    ["goChal", "chal"],
  ])
    ((xt(b).disabled = !1), (xt(b).onclick = () => stShow(s)));
  for (let b of document.querySelectorAll("#start [data-back]")) b.onclick = () => (PU.on ? puRa() : stShow("pick"));
  stShow("pick");
}
/* đổi bước trên màn hình vào game: pick (chọn cách chơi), chal (thử thách), camp (chiến dịch) */
function stShow(s) {
  let r = xt("start");
  r.dataset.step = s;
  ((xt("stPick").hidden = s !== "pick"), (xt("stChal").hidden = s !== "chal"), (xt("stCamp").hidden = s !== "camp"), (xt("stChung").hidden = s !== "chung"), (xt("campCmd").hidden = !0));
  campList();
  freeList();
  s === "chal" && amSan();
  r.scrollTop = 0;
}
(function () {
  let open = (id) => {
    let m = xt(id);
    m.hidden = !1;
    m.querySelector("[data-close]").focus();
  };
  xt("setBtn").onclick = () => open("setPanel");
  xt("bookBtn").onclick = () => (rtsBook(), open("bookPanel"));
  for (let m of document.querySelectorAll(".st-modal"))
    m.addEventListener("click", (e) => {
      (e.target === m || e.target.closest("[data-close]")) && (m.hidden = !0);
    });
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Escape") return;
      let o = document.querySelectorAll(".st-modal:not([hidden])");
      if (!o.length) return void (xt("start").hidden || xt("start").dataset.step === "pick" || !xt("start").dataset.step || (PU.on ? puRa() : stShow("pick")));
      for (let m of o) m.hidden = !0;
      e.stopPropagation();
      e.preventDefault();
    },
    !0
  );
  xt("fsBtn").onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };
})();
