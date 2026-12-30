/**
 * Thẻ mặt trận ở cạnh trái (V39). Số liệu từ Ki.prototype.frStep (command/fronts.js).
 *  - Trái: camera tới điểm nóng. Đúp: vừa khung cả vùng. Phải: gửi quân đang chọn tới điểm tập kết an toàn của vùng, camera đứng yên. Shift + phải: nối hành trình.
 *  - Vùng yên thì thẻ thu còn một dòng; có áp lực mới mở đủ quân số và nguyên nhân.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const FR_IC = ["✓", "▲", "◆", "‼", "☠"];
function frBuild() {
  let e = xt("rtFr");
  if (e.onclick) return e;
  e.onclick = (s) => {
    let c = s.target.closest("[data-f]");
    if (!c) return;
    if (s.target.closest("[data-send]")) return frSend(+c.dataset.f, s.shiftKey, !1);
    s.detail > 1 ? frFit(+c.dataset.f) : frGo(+c.dataset.f);
  };
  e.onpointerdown = (s) => {
    let c = s.button === 2 && s.target.closest("[data-f]");
    c && (s.preventDefault(), frSend(+c.dataset.f, s.shiftKey, s.ctrlKey || s.metaKey));
  };
  return e;
}
function frGo(i) {
  let f = frDef(mt)?.[i],
    S = mt.fr?.S[i];
  f && ad(...((S && S.hot) || f.view));
}
/* vừa khung cả vùng: bản đồ dài thì lấy đoạn quanh khe và mục tiêu */
function frFit(i) {
  let f = frDef(mt)?.[i];
  if (!f) return;
  let [x0, z0, x1, z1] = f.box,
    v = f.view;
  (x0 = Math.max(x0, v[0] - 170)), (x1 = Math.min(x1, v[0] + 330));
  vt.zoom = Math.max(camZoomMin(), Math.min(GOC.on ? camZoomMax() : 9, Math.min((Ge * 0.86) / (x1 - x0), (pi * 0.72) / ((z1 - z0) * $e))));
  camYawSet(camYawFor(vt.zoom));
  ad((x0 + x1) / 2, (z0 + z1) / 2);
}
function frSend(i, shift, atk) {
  let f = frDef(mt)?.[i];
  if (!f) return;
  if (RU.aim || Te) return (RU.aim = Te = null), n1();
  if (!Ne.size) return Pe(`Chọn quân trước (bấm số quân đoàn), rồi bấm phải vào thẻ ${f.n} để chi viện.`, !0, 2600);
  let p = mt.frRally(i, [...Ne]);
  if (typeof p === "string") return Pe(p + ".", !0, 3200), yn.ui(220, 180, 0.35, 0.1, "square");
  rtsSend({ k: atk ? "attack" : "move", x: p[0], z: p[1], q: shift, src: "thẻ mặt trận", to: f.n });
}
function frCard(f, S) {
  let lv = S.lv,
    cls = S.unk && !lv ? "lx" : "l" + lv,
    ago = S.seenT >= 0 ? Math.round(mt.time - S.seenT) : -1,
    t = S.tgt,
    pc = t ? Math.round(t[1] * 100) : 0,
    st = S.unk && !lv ? "? Chưa rõ" : `${FR_IC[lv]} ${FR_LV[lv]}`,
    ta = S.own ? `<i title="Quân ta ở vùng này">⚔ ${S.own}</i>` : "",
    two = S.mon || lv,
    /* thẻ có dòng quái thì số quân ta nằm cạnh số quái cho dễ so, dòng đầu đủ chỗ cho tên và mức nguy hiểm */
    h = `<header><b>${f.n}</b>${two ? "" : ta}<span>${st}</span></header>`;
  if (S.unk && ago >= 0 && ago < 240) h += `<p title="Lần cuối nhìn thấy quái ở vùng này">Thấy ${ago} giây trước: ${S.seenN} quái</p>`;
  if (two) {
    h +=
      `<p>${S.mon ? `<em>☣ ${S.mon} quái</em>` : "không thấy quái"}${ta && " · " + ta}${S.air ? ` · ✈ ${S.air}` : ""}${S.boss ? ` · <em>☠ ${S.boss}</em>` : ""}${S.lead ? ` · <em>♛ ${S.lead}</em>` : ""}</p>` +
      (S.raid.length ? `<p><em>⛏ ${S.raid.join(", ")} bị tranh chấp</em></p>` : "") +
      S.why.map((w) => `<p class="c">${w}</p>`).join("");
  }
  t && (pc < 100 || lv) && (h += `<u title="${t[0]}: ${pc}%"><s class="${pc < 35 ? "low" : pc < 70 ? "mid" : ""}" style="width:${pc}%"></s></u>`);
  return [cls, h];
}
function frHud() {
  let D = frDef(mt),
    E = frBuild(),
    F = mt.fr;
  if (!D || !F) return void (E.firstChild && (E.textContent = ""));
  if (E.children.length !== D.length || E.dataset.g !== D[0].id + D.length) {
    E.textContent = "";
    E.dataset.g = D[0].id + D.length;
    for (let f of D) {
      let c = rtsEl("div", "fr l0", `<div></div><button data-send tabindex="-1" title="Gửi quân đang chọn tới phía ${f.n} (bấm phải vào thẻ)">→</button>`);
      c.dataset.f = f.i;
      c.tabIndex = -1;
      c.title = `${f.n}: ${f.s}\nTrái: xem điểm nóng · Đúp: xem cả vùng\nPhải: gửi quân đang chọn tới điểm tập kết · Shift + phải: nối hành trình`;
      E.append(c);
    }
  }
  E.classList.toggle("sel", Ne.size > 0);
  D.forEach((f, i) => {
    let S = F.S[i],
      c = E.children[i];
    if (c.hidden !== !S.show) c.hidden = !S.show;
    if (!S.show) return;
    let [cls, h] = frCard(f, S);
    cls = "fr " + cls;
    c.className !== cls && (c.className = cls);
    campSet(c.firstChild, h, "innerHTML");
    /* vừa lên mức cần chi viện: một dòng cảnh báo ở cạnh phải, không tự đổi camera */
    if (S.lv >= 3 && !(RU.frLv?.[i] >= 3)) rtsAlert("fr" + i, "‼", `${f.n}: ${FR_LV[S.lv].toLowerCase()}, ${S.why[0] || ""}`, ...(S.hot || f.view), 3, 14), yn.siren();
    (RU.frLv ||= {})[i] = S.lv;
  });
}
/* trên hai bản đồ: vòng nhấp nháy ở điểm nóng của vùng cần theo dõi trở lên */
function frMini(a, p, d, big) {
  let D = frDef(mt),
    F = mt.fr;
  if (!D || !F) return;
  let t = (performance.now() / 700) % 1;
  D.forEach((f, i) => {
    let S = F.S[i];
    if (S.lv < 2 || !S.hot) return;
    a.strokeStyle = S.lv > 3 ? "#ff4d6d" : S.lv > 2 ? "#ff9a3c" : "#ffcf5a";
    a.lineWidth = S.lv > 2 ? 2 : 1.4;
    a.globalAlpha = 1 - t * 0.7;
    a.beginPath();
    a.arc(p(S.hot[0]), d(S.hot[1]), 4 + t * (big ? 18 : 9), 0, Qh);
    a.stroke();
    a.globalAlpha = 1;
  });
}
