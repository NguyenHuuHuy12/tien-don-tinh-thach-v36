/**
 * Thẻ chọn 1 trong 3 giữa các đợt (V43): bảng chọn và nút cạnh hàng căn cứ, mỏ, thợ. Luật ở command/cards.js.
 *  - Có lượt chọn mới thì bảng tự mở và trận đứng yên (CARD_HOLD); đang giữ chuột kéo dở thì đợi thả tay mới mở.
 *  - "Xem chiến trường đã" cất bảng thành nút cạnh hàng căn cứ, mỏ, thợ, trận chạy tiếp, bấm nút để mở lại tới khi hết hạn.
 *  - Phím 1 2 3 chọn thẻ, Esc cất bảng. Bảng vừa mở thì nút khóa 0,45 giây để cú bấm đang dở trên chiến trường không chọn nhầm.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var CARD_HOLD = !1;
var CDU = { g: null, ask: 0, at: 0, down: !1, s: "" };
var CARD_PIC = {
  khai: `<path d="M22 84l10-34 12-8 8 14-6 28z" fill="#ff86b4"/><path d="M32 50l12-8 2 42H34z" fill="#ffc1d8"/><path d="M112 84l6-26 10-12 12 16 2 22z" fill="#54e29a"/><path d="M128 46l12 16-8 22h-10z" fill="#a8ffd2"/><path d="M66 8h28v26H66z" fill="#5b6a7e"/><path d="M66 8h9v26h-9z" fill="#8494aa"/><path d="M60 34h40v9H60z" fill="#ff9a3c"/><path d="M66 43h28l-14 43z" fill="#a9b7c9"/><path d="M70 55l21-7M73 66l15-5M76 76l8-3" stroke="#46556a" stroke-width="4"/><path d="M8 86h144" stroke="#3b4a60" stroke-width="4"/>`,
  vien: `<path d="M34 2l8 30M50 0l4 26M108 0l-4 22M124 4l-8 26" stroke="#ff9a3c" stroke-width="5" stroke-linecap="round" opacity=".75"/><path d="M34 34l14-8 14 8v30l-14 9-14-9z" fill="#5b6a7e"/><path d="M34 34l14 6v33l-14-9z" fill="#8494aa"/><path d="M42 47l6-9 6 9z" fill="#5fb4ff"/><path d="M94 30l16-10 16 10v36l-16 10-16-10z" fill="#5b6a7e"/><path d="M94 30l16 7v39l-16-10z" fill="#8494aa"/><path d="M103 46l7-11 7 11z" fill="#5fb4ff"/><path d="M34 34l14-8 14 8M94 30l16-10 16 10" fill="none" stroke="#ff9a3c" stroke-width="4"/><path d="M8 86h144" stroke="#3b4a60" stroke-width="4"/>`,
  huan: `<path d="M80 6l44 14v26c0 20-18 34-44 42-26-8-44-22-44-42V20z" fill="#26364c"/><path d="M80 6v82c-26-8-44-22-44-42V20z" fill="#34475f"/><path d="M80 6l44 14v26c0 20-18 34-44 42-26-8-44-22-44-42V20z" fill="none" stroke="#5b6a7e" stroke-width="4"/><path d="M56 40l24-14 24 14M56 54l24-14 24 14M56 68l24-14 24 14" fill="none" stroke="#ff9a3c" stroke-width="7"/>`,
};
function cardOpen() {
  let g = mt,
    C = g.card;
  if (!C || !C.ask) return;
  CARD_HOLD = !0;
  CDU.at = performance.now();
  di.clear();
  xt("cdT").textContent = g.wave > C.ask ? `Chọn một thẻ cho đợt ${g.wave + 1}` : `Xong đợt ${C.ask}. Chọn một thẻ cho đợt ${g.wave + 1}`;
  xt("cdP").textContent = KB.on ? "Trận chung vẫn đang chạy. Ai chọn trước thì cả đội nhận thẻ đó, tác dụng trong một đợt." : "Trận đang dừng chờ chỉ huy. Thẻ nào cũng chỉ có lợi, tác dụng trong một đợt.";
  let L = xt("cdL");
  L.textContent = "";
  Object.keys(CARD_CFG.L).forEach((id, i) => {
    let c = CARD_CFG.L[id],
      why = g.cardWhy(id),
      b = document.createElement("button");
    b.className = "cd";
    b.dataset.id = id;
    b.disabled = !!why;
    b.innerHTML = `<svg viewBox="0 0 160 90" aria-hidden="true">${CARD_PIC[id]}</svg><b>${c.name}</b><span class="up">${c.up}</span><i>${why || `Phím ${i + 1}`}</i>`;
    b.onclick = () => cardTake(id);
    L.append(b);
  });
  xt("cards").hidden = !1;
  L.querySelector("button:not(:disabled)")?.focus({ preventScroll: !0 });
}
function cardShut() {
  CARD_HOLD = !1;
  xt("cards").hidden = !0;
}
function cardTake(id) {
  if (xt("cards").hidden || performance.now() - CDU.at < 450) return;
  let why = mt.cardPick(id);
  if (why) return Pe(why, !0, 2600);
  cardShut();
  cardHud();
}
/* gọi mỗi lần làm mới HUD: tự mở bảng một lần cho mỗi lượt, giữ nút đúng trạng thái */
function cardHud() {
  let g = mt,
    C = g && g.free && g.state === "play" ? g.card : null,
    b = xt("cardBtn"),
    s = C ? (C.ask ? "a" + C.ask : C.act ? C.act.id + C.act.w : "") : "";
  if (CDU.g !== g) (CDU.g = g), (CDU.ask = 0), (CDU.s = "-");
  if (CARD_HOLD && !(C && C.ask)) cardShut();
  if (C && C.ask && CDU.ask !== C.ask && !CARD_HOLD && !CDU.down && !oi && !hn.holding && Rn && !$t) {
    CDU.ask = C.ask;
    cardOpen();
  }
  if (!b || s === CDU.s) return;
  CDU.s = s;
  b.hidden = !s;
  if (!s) return;
  b.classList.toggle("ask", !!C.ask);
  let c = C.ask ? null : CARD_CFG.L[C.act.id];
  b.textContent = c ? `${c.name} · đợt ${C.act.w}` : "Chọn thẻ";
  b.title = c ? `${c.up}. Hết tác dụng khi xong đợt ${C.act.w}.` : `Còn một lượt chọn thẻ, hết hạn khi đợt ${C.ask + 2} ra quân`;
}
function cardEv(s) {
  if (s.k === "cardon") {
    let c = CARD_CFG.L[s.id];
    Pe(`${c.name}: ${c.up.toLowerCase().replace("xạ thủ", "Xạ Thủ").replace("chống tăng", "Chống Tăng")}.${s.w ? ` Có tác dụng tới hết đợt ${s.w}.` : ""}`, !1, 5e3);
  } else if (s.k === "cardoff") Pe(`Thẻ ${CARD_CFG.L[s.id].name} đã hết tác dụng.`, !1, 3e3);
  else if (s.k === "cardgone") Pe("Lượt chọn thẻ đã hết hạn.", !1, 3e3);
  else return s.k === "card";
  return !0;
}
xt("cdLater").onclick = () => performance.now() - CDU.at > 450 && cardShut();
xt("cdSkip").onclick = () => cardTake("");
addEventListener("pointerdown", () => (CDU.down = !0), !0);
for (let k of ["pointerup", "pointercancel", "blur"]) addEventListener(k, () => (CDU.down = !1), !0);
addEventListener(
  "keydown",
  (e) => {
    if (!CARD_HOLD || xt("cards").hidden) return;
    /* bảng đang mở thì phím không lọt xuống trận; Tab và Enter vẫn dùng để đi giữa các nút */
    e.stopImmediatePropagation();
    if (e.repeat) return e.preventDefault();
    let i = /^(?:Digit|Numpad)([123])$/.exec(e.code);
    if (i) {
      e.preventDefault();
      let b = xt("cdL").children[i[1] - 1];
      b && !b.disabled && b.click();
    } else if (e.code === "Escape") {
      e.preventDefault();
      xt("cdLater").click();
    }
  },
  !0
);
