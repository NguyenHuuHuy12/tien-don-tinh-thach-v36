/**
 * Bảng chọn Titan của Nhà Máy Lắp Ráp Titan: bấm vào nhà máy (hoặc thẻ Titan) thì mở. Hai thẻ T-35 / T-36 có ảnh, máu, giá, thời gian lắp;
 * dưới là hàng đang lắp với thanh tiến độ và nút hủy (trả lại đủ tài nguyên). Luật ở units/titan-yard.js.
 * Thuộc bundle game: không có import/export, dùng chung phạm vi theo thứ tự trong src/manifest.json.
 */
const TY_INFO = {
  titan: ["Titan T-35", "Pháo đài đi bộ, cao gấp sáu lần thợ mỏ. Súng Gatling, pháo plasma, mười ụ phòng không, dậm đất. Mỗi lúc một chiếc."],
  titan36: ["Titan T-36", "Nhện chiến sáu chân. Chạy nhanh, leo dốc, pháo đôi, vồ mục tiêu, né đòn. Tối đa ba chiếc."],
};
var tyBox = null;
function tyClose() {
  tyBox && (tyBox.hidden = !0);
}
function tyOpen() {
  if (!tyBox) {
    let d = (tyBox = document.createElement("div"));
    d.id = "tyBox";
    d.className = "panel";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-label", "Nhà Máy Lắp Ráp Titan");
    d.innerHTML =
      `<header><b>NHÀ MÁY LẮP RÁP TITAN</b><button class="x" aria-label="Đóng">×</button></header><p class="st"></p><div class="pick">` +
      Object.entries(TY_INFO)
        .map(
          ([t, [n, tx]]) =>
            `<button data-t="${t}"><img alt=""><span><b>${n}</b><small>${tx}</small><em class="nums">${Math.round(ee[t].hp / 1e3)}.000 máu · lắp ${TYK.time[t]} giây</em><em class="cost">${id(ee[t].cost)}</em></span></button>`
        )
        .join("") +
      `</div><div class="q"></div>`;
    d.querySelector(".x").onclick = tyClose;
    for (let b of d.querySelectorAll("[data-t]"))
      b.onclick = () => {
        let r = mt.tyMake(b.dataset.t);
        r && Pe(r, !0, 2600);
        b.blur();
        tyHud();
      };
    d.addEventListener("pointerdown", (e) => e.stopPropagation());
    d.querySelector(".q").addEventListener("click", (e) => {
      let b = e.target.closest("[data-x]");
      if (!b) return;
      let w = mt.tyYard();
      if (w && w.jobs && w.jobs[+b.dataset.x]) {
        mt.tyCut(+b.dataset.x);
        tyHud();
      }
    });
    (xt("hud") || document.body).append(d);
    addEventListener("keydown", (e) => e.key === "Escape" && !tyBox.hidden && (tyClose(), e.stopPropagation()), !0);
  }
  for (let b of tyBox.querySelectorAll("[data-t]")) b.querySelector("img").src = Ac[b.dataset.t] || "";
  hn.closeMod();
  tyBox.hidden = !1;
  tyHud();
}
/* cập nhật bảng theo nhịp giao diện */
function tyHud() {
  if (!tyBox || tyBox.hidden) return;
  let w = mt && mt.tyYard && mt.tyYard();
  if (!w || mt.state !== "play") return tyClose();
  let J = w.jobs || [],
    out = mt.defs.find((d) => d.exit && d.exit.w === w.id);
  campSet(
    tyBox.querySelector(".st"),
    w.prog < 1
      ? `Đang xây, còn ${Math.ceil((1 - w.prog) * oe.nha_titan.time)} giây. Xây xong mới chọn được Titan.`
      : out
        ? `${ee[out.type].short} đang bước ra cổng.`
        : J.length
          ? "Đang lắp ráp. Nhà máy sập lúc này sẽ mất một nửa số tài nguyên đã bỏ vào, hãy giữ nó."
          : "Chọn Titan để bắt đầu lắp. Lắp xong, Titan tự bước ra cổng phía trước."
  );
  for (let b of tyBox.querySelectorAll("[data-t]")) {
    let r = mt.tyWhy(b.dataset.t);
    b.classList.toggle("no", !!r);
    b.title = r || "Bấm để lắp " + ee[b.dataset.t].short;
  }
  let q = tyBox.querySelector(".q"),
    key = J.map((j) => j.type).join();
  if (q.dataset.key !== key) {
    q.dataset.key = key;
    q.innerHTML = J.map((j, i) => `<div><span></span><i><u></u></i><button data-x="${i}">Hủy</button></div>`).join("");
  }
  [...q.children].forEach((e, i) => {
    let j = J[i],
      p = j.t / j.T;
    campSet(e.firstChild, `${ee[j.type].short} · ${i ? "chờ" : `${Math.floor(p * 100)}% · còn ${Math.ceil(j.T - j.t)} giây`}`);
    e.querySelector("u").style.width = (p * 100).toFixed(1) + "%";
  });
}
/* bấm thẻ Titan (hoặc phím 0, -) */
function titanPick(t) {
  Te = null;
  let r = mt.tyWhy(t),
    w = mt.tyYard();
  if (!w) {
    ua("xay");
    let b = xt("w_nha_titan");
    b && (b.classList.add("flash"), setTimeout(() => b.classList.remove("flash"), 2600), b.scrollIntoView({ block: "nearest", inline: "center" }));
    return Pe(r, !0, 3200);
  }
  if (r) return (Pe(r, !0, 2600), mt.tyCount(t) || w.prog < 1 ? tyOpen() : 0);
  mt.tyMake(t);
  tyOpen();
}
/* chữ nhỏ trên thẻ Titan: cần nhà máy / đang xây / đang lắp / giá */
function titanCard(p, t) {
  let w = mt.tyYard(),
    j = w && w.jobs && w.jobs.find((q) => q.type === t),
    s = !w ? "cần NM Titan" : w.prog < 1 ? `xây ${Math.floor(w.prog * 100)}%` : j ? (j === w.jobs[0] ? `lắp ${Math.floor((j.t / j.T) * 100)}%` : "chờ lắp") : idK(ee[t].cost);
  p.disabled = !1;
  p.classList.toggle("dim", !!mt.tyWhy(t) && !j);
  p.title = j ? `Đang lắp ${ee[t].short}, bấm để xem` : mt.tyWhy(t) || `Lắp ${ee[t].short}: ${TYK.time[t]} giây`;
  campSet(p.querySelector("small"), s, "innerHTML");
}
