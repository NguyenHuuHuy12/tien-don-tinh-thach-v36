/**
 * Phím của bố cục RTS: bảng mặc định (RTS_KEYMAP và mã phím của từng quân, công trình), phím người chơi tự đổi (lưu ở tdtt_phim), bảng đổi phím.
 * Phím số 1–9 dành riêng cho quân đoàn; WASD, mũi tên, Esc, Enter, P cố định. Bố cục Cổ điển không đọc tệp này.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* mọi việc gán được phím: khóa → [tên, phím mặc định, phím cũ ở bố cục Cổ điển] */
const RTS_ACT = (() => {
  let A = {
    map: ["Mở bản đồ chiến thuật", "KeyM", "M"],
    layer: ["Lớp chiến thuật trên chiến trường", "KeyE", "E"],
    skill: ["Kỹ năng chỉ huy", "KeyF", "F"],
    tech: ["Bảng nghiên cứu", "KeyT", "T"],
    pods: ["Vào khoang đổ bộ", "Space", "phím cách"],
  };
  for (let [k, v] of Object.entries(RTS_KEYMAP)) A[k] = [v.n, v.d, v.old];
  for (let [k, u] of Object.entries(ee)) {
    if (!u.code || A["u:" + k]) continue;
    A["u:" + k] = [(k.startsWith("titan") ? "Lắp " : "Thả ") + u.name, u.code, ""];
  }
  for (let [k, b] of Object.entries(oe)) b.code && !A["b:" + k] && (A["b:" + k] = ["Xây " + b.name, b.code, ""]);
  return A;
})();
const RTS_KEYSIGN = { Comma: ",", Period: ".", Slash: "/", Semicolon: ";", Quote: "'", Backslash: "\\", Backquote: "`", Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]", Space: "phím cách", Backspace: "Backspace", Tab: "Tab" };
/* mã phím → chữ để đọc: "S+KeyJ" → "Shift+J" */
function rtsKeyName(c) {
  if (!c) return "chưa gán";
  let s = c.startsWith("S+"),
    k = s ? c.slice(2) : c;
  return (s ? "Shift+" : "") + (RTS_KEYSIGN[k] || k.replace(/^(Key|Digit)/, "").replace(/^Numpad/, "Num "));
}
/* chữ in trên thẻ: ngắn hơn */
var rtsKeyCap = (c) => rtsKeyName(c).replace("Shift+", "⇧").replace("phím cách", "␣").replace("Backspace", "⌫");
var RTS_KB = {};
var RTS_KB_AT = {};
function rtsKbLoad() {
  let own = {};
  try {
    own = JSON.parse(localStorage.getItem("tdtt_phim") || "{}") || {};
  } catch {}
  RTS_KB = {};
  for (let k in RTS_ACT) RTS_KB[k] = typeof own[k] === "string" ? own[k] : RTS_ACT[k][1];
  rtsKbIndex();
}
function rtsKbIndex() {
  RTS_KB_AT = {};
  for (let k in RTS_KB) RTS_KB[k] && (RTS_KB_AT[RTS_KB[k]] ||= k);
}
function rtsKbSave() {
  let own = {};
  for (let k in RTS_ACT) RTS_KB[k] !== RTS_ACT[k][1] && (own[k] = RTS_KB[k]);
  try {
    localStorage.setItem("tdtt_phim", JSON.stringify(own));
  } catch {}
  rtsKbIndex();
}
/* phím không cho gán: dành cho quân đoàn, camera, hộp thoại và trình duyệt */
var RTS_KB_NO = /^(S\+)?(Digit[1-9]|Numpad[1-9]|Arrow.*|Escape|Enter|NumpadEnter|KeyP|F\d+|Control.*|Alt.*|Meta.*|Shift.*|CapsLock|ContextMenu|PrintScreen)$|^(Key[WASD])$/;
/* gán phím c cho việc k. Phím đang dùng cho việc khác thì đổi chỗ hai bên. Trả về câu báo */
function rtsKbSet(k, c) {
  if (RTS_KB_NO.test(c)) return `${rtsKeyName(c)} dành riêng cho quân đoàn, camera hoặc trình duyệt, không gán được.`;
  let o = RTS_KB_AT[c],
    was = RTS_KB[k];
  if (o === k) return "";
  o && (RTS_KB[o] = was);
  RTS_KB[k] = c;
  rtsKbSave();
  return o ? `${rtsKeyName(c)} đang dùng cho "${RTS_ACT[o][0]}": đã đổi chỗ, việc đó nay là ${rtsKeyName(was)}.` : `${RTS_ACT[k][0]}: ${rtsKeyName(c)}.`;
}
rtsKbLoad();

/* ---------- câu hướng dẫn viết cho bố cục Cổ điển, đổi sang phím và chuột của RTS ngay lúc hiện ---------- */
/* phím ở câu gốc → phím đang gán cho đúng việc đó */
function rtsOldKey(c) {
  let k = Object.keys(RTS_ACT).find((a) => RTS_ACT[a][2] === c) || Object.keys(RTS_ACT).find((a) => RTS_ACT[a][1] === "Key" + c);
  return k ? rtsKeyName(RTS_KB[k]) : c;
}
/* bấm trái ra lệnh ở Cổ điển = bấm chuột phải ở RTS. Chỉ những câu ra lệnh cho quân trong chiến dịch, không đụng câu đặt quân, đặt nhà */
const RTS_SAY = [
  [/([Bb])ấm thẳng (vào|nơi)/g, "$1ấm chuột phải $2"],
  [/lính, bấm trái xuống/g, "lính, bấm chuột phải xuống"],
  [/rồi bấm (M\d+|xuống)/g, "rồi bấm chuột phải $1"],
  [/và bấm (lên mặt đỉnh|vào đất trống|về sau)/g, "và bấm chuột phải $1"],
  [/Bấm vào đất trên đỉnh/g, "Bấm chuột phải vào đất trên đỉnh"],
  [/Bấm đất ngoài/g, "Bấm chuột phải ra đất ngoài"],
];
var rtsTalk = () => RU.live || (!Rn && RU.on);
function rtsSay(s, orders) {
  if (!rtsTalk()) return s;
  s = String(s)
    .replace(/((?:Nhấn|nhấn|phím) )([A-Z0-9])(?![A-Za-z0-9À-ỹ])/g, (_, a, c) => a + rtsOldKey(c))
    .replace(/([Bb]ấm )([1-3])(?= để)/g, (_, a, c) => a + rtsOldKey(c))
    .replace(/([(, ])([ZCY])(?= (Xạ|Chống|Xe))/g, (_, a, c) => a + rtsOldKey(c));
  if (orders) for (let [a, b] of RTS_SAY) s = s.replace(a, b);
  return s;
}
/* phần phím trong Sổ tay: bản RTS viết theo phím đang gán, bản Cổ điển giữ nguyên như cũ */
function rtsBook(rts = RU.on) {
  let N = (k) => `<b>${rtsKeyName(RTS_KB[k])}</b>`,
    list = (p) =>
      Object.keys(RTS_ACT)
        .filter((k) => p(k))
        .map((k) => `${N(k)} ${RTS_ACT[k][0].replace(/^(Thả|Xây|Lắp) /, "")}`)
        .join(" · "),
    L = [
      ["Chuột trái", "chọn quân; kéo khung để chọn nhiều; giữ Shift để thêm hoặc bỏ; bấm đúp chọn cùng loại đang thấy; bấm đất trống thì bỏ chọn"],
      ["Chuột phải", "ra lệnh cho quân đang chọn: vào đất là đi tới, vào quái, Boss hay ổ là dồn hỏa lực, vào xe, siêu chiến binh, sĩ quan, thợ mỏ hay công trình là hộ tống. Bấm phải vào thẻ mặt trận hoặc bản đồ nhỏ để gửi quân tới đó mà camera đứng yên. Đang đặt nhà hay ngắm kỹ năng thì bấm phải để hủy"],
      ["Shift + chuột phải", "nối thêm lệnh vào hàng"],
      ["Camera", "giữ và kéo chuột phải hoặc nút giữa, WASD, hoặc đưa chuột sát mép màn hình; con lăn để phóng to, thu nhỏ"],
      ["1 – 9", "gọi quân đoàn; bấm hai lần thì camera tới đó; <b>Shift+số</b> thêm quân đoàn vào lựa chọn; <b>Ctrl+số</b> hoặc <b>Alt+số</b> để gán, hoặc bấm nút Gán trên ô"],
      ["Ctrl+A", "chọn mọi quân chiến đấu, không kéo theo thợ mỏ"],
      ["Ra lệnh", `${N("attack")} tiến công · ${N("hold")} giữ vị trí · ${N("zone")} phòng thủ vùng · ${N("retreat")} rút lui · ${N("regroup")} tái tập hợp · ${N("mute")} ngừng bắn · ${N("form")} đổi đội hình · ${N("san")} tổ siêu chiến binh Săn chỉ huy. Hộ tống, tuần tra, dồn hỏa lực ở bảng góc phải`],
      ["Mặt trận", "thẻ ở cạnh trái: bấm trái tới chỗ nóng, bấm đúp xem cả vùng, bấm phải gửi quân. Bấm vào cảnh báo ở cạnh phải để tới nơi"],
      ["Bảng", `${N("panelU")} Quân · ${N("panelB")} Công trình · ${N("again")} đặt lại công trình vừa xây · ${N("tech")} nghiên cứu · ${N("map")} bản đồ chiến thuật · ${N("layer")} lớp chiến thuật`],
      ["Thời gian", `${N("plan")} dừng chiến thuật để lập kế hoạch rồi chạy tiếp · ${N("slower")} ${N("faster")} chậm hơn, nhanh hơn · <b>P</b> menu dừng`],
      ["Kỹ năng", `${N("skill")} kỹ năng chỉ huy · ${N("carpet")} rải thảm · ${N("pods")} vào khoang đổ bộ`],
      ["Thả quân", list((k) => k.startsWith("u:") && !k.includes("titan"))],
      ["Lắp Titan", list((k) => k.startsWith("u:titan"))],
      ["Xây", list((k) => k.startsWith("b:"))],
      ["Tường, Lô Cốt", `${N("b:tuong")} rồi giữ chuột kéo một vạch, hoặc bấm từng điểm để xây nối tiếp; bấm phải bỏ đầu đang giữ, bấm phải lần nữa để thôi. Bấm vào tường để chọn cả dãy hoặc tháo. Chọn bộ binh rồi bấm phải vào Lô Cốt để cho họ vào trong`],
      ["Tới nhanh", `${N("baseGo")} căn cứ · ${N("mineGo")} mỏ phụ (chiến dịch: nơi cần làm) · ${N("workGo")} thợ mỏ (chiến dịch: nhóm quân đông nhất)`],
      [
        "Phím cũ → mới",
        Object.values(RTS_KEYMAP)
          .map((v, i) => v.old && `${v.old} → <b>${rtsKeyName(RTS_KB[Object.keys(RTS_KEYMAP)[i]])}</b> ${v.n.replace(/^(Xây|Thả) |\(.*\)/g, "").trim()}`)
          .filter(Boolean)
          .join(" · ") + ". Các phím chữ khác giữ nguyên",
      ],
    ];
  xt("bookRts").innerHTML = L.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("");
  xt("bookRts").hidden = !rts;
  xt("bookOld").hidden = rts;
  for (let b of xt("bookLay").children) b.setAttribute("aria-pressed", String((b.dataset.v === "rts") === rts));
}
xt("bookLay").onclick = (e) => {
  let b = e.target.closest("[data-v]");
  b && rtsBook(b.dataset.v === "rts");
};

/* ---------- bảng đổi phím ---------- */
var rtsKbWait = null;
function rtsKeysOpen(v = !0) {
  let d = xt("rtKeys");
  if (!v) {
    rtsKbWait = null;
    d && (d.hidden = !0);
    return;
  }
  if (!d) {
    d = document.createElement("div");
    d.id = "rtKeys";
    d.className = "screen";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-label", "Phím của bố cục RTS");
    d.innerHTML = `<div class="card"><header><h2>Phím của bố cục RTS</h2><button class="df">Về mặc định</button><button class="x">Đóng ✕</button></header>
      <p>Bấm vào một ô rồi nhấn phím mới (giữ Shift được). Trùng phím thì hai việc đổi chỗ cho nhau. Cột cuối là phím ở bố cục Cổ điển.</p>
      <p class="fx"><b>1–9</b> gọi quân đoàn · bấm hai lần: camera tới đó · <b>Shift+số</b> thêm vào lựa chọn · <b>Ctrl+số</b> hoặc <b>Alt+số</b> gán (hoặc nút Gán trên ô) · <b>Ctrl+A</b> mọi quân chiến đấu · <b>WASD</b> camera · <b>P</b> menu dừng · <b>Esc</b> đóng, hủy, bỏ chọn</p>
      <div class="msg" role="status"></div><div class="ls"></div></div>`;
    d.querySelector(".x").onclick = () => rtsKeysOpen(!1);
    d.querySelector(".df").onclick = () => {
      for (let k in RTS_ACT) RTS_KB[k] = RTS_ACT[k][1];
      rtsKbSave();
      rtsKeysDraw("Đã trả mọi phím về mặc định.");
    };
    d.addEventListener("pointerdown", (e) => e.target === d && rtsKeysOpen(!1));
    d.querySelector(".ls").onclick = (e) => {
      let b = e.target.closest("[data-k]");
      if (!b) return;
      rtsKbWait = b.dataset.k;
      rtsKeysDraw("Nhấn phím mới cho: " + RTS_ACT[rtsKbWait][0] + ". Esc để thôi.");
    };
    document.body.append(d);
  }
  rtsKbWait = null;
  d.hidden = !1;
  rtsKeysDraw("");
}
function rtsKeysDraw(msg) {
  let d = xt("rtKeys");
  d.querySelector(".msg").textContent = msg;
  d.querySelector(".ls").innerHTML = Object.keys(RTS_ACT)
    .map((k) => `<div class="${rtsKbWait === k ? "w" : ""}"><span>${RTS_ACT[k][0]}</span><button data-k="${k}">${rtsKbWait === k ? "…" : rtsKeyName(RTS_KB[k])}</button><em>${RTS_ACT[k][2] || (/^(u|b):/.test(k) ? rtsKeyName(RTS_ACT[k][1]) : "—")}</em></div>`)
    .join("");
  typeof rtsCaps === "function" && rtsCaps();
}
/* phím bấm khi bảng đang mở */
function rtsKeysKey(s) {
  s.preventDefault();
  if (s.code === "Escape") {
    if (rtsKbWait) return (rtsKbWait = null), rtsKeysDraw("");
    return rtsKeysOpen(!1);
  }
  if (!rtsKbWait || /^(Shift|Control|Alt|Meta)/.test(s.code)) return;
  let k = rtsKbWait;
  rtsKbWait = null;
  rtsKeysDraw(rtsKbSet(k, (s.shiftKey ? "S+" : "") + s.code));
}
