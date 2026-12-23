/**
 * Màn hình vào game: tranh nền, chọn thời lượng (nhớ lựa chọn trong localStorage "tdtt_waves"), độ khó,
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
    play.onclick = () => qy(n);
}
(function () {
    let open = (id) => {
        let m = xt(id);
        m.hidden = !1;
        m.querySelector("[data-close]").focus();
    };
    xt("setBtn").onclick = () => open("setPanel");
    xt("bookBtn").onclick = () => open("bookPanel");
    for (let m of document.querySelectorAll(".st-modal"))
        m.addEventListener("click", (e) => {
            (e.target === m || e.target.closest("[data-close]")) && (m.hidden = !0);
        });
    document.addEventListener(
        "keydown",
        (e) => {
            if (e.key !== "Escape") return;
            let o = document.querySelectorAll(".st-modal:not([hidden])");
            if (!o.length) return;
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
