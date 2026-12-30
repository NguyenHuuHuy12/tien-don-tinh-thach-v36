/**
 * Bảng trạng thái Titan (T-35 và T-36): chỉ để xem. Mọi chiêu của Titan do trí tuệ chiến đấu tự dùng,
 * người chơi không bấm chiêu (không có nút và phím Q W E F R cho Titan).
 */
var TT_UI = null;
const TT_NAMES = { Q: "Bão Thép 180°", W: "Đại Địa Sụp Đổ", E: "Bầu Trời Tử Thần", F: "Cú Đấm Plasma", R: "Giao Thức Tận Diệt", S: "Dậm chân" };
const T6_NAMES = { Q: "Bước ngang phản kích", W: "Khóa chân công thành", E: "Mưa mảnh đạn", F: "Vồ chấn động", R: "Lốc thép 360°" };
function ttUnit() {
  return mt && mt.defs.find((d) => d.type === "titan" && d.hp > 0);
}
function ttHud() {
  let list = mt ? mt.defs.filter((d) => (d.type === "titan" && d.tt) || (d.type === "titan36" && d.t6)).filter((d) => d.hp > 0) : [];
  if (!TT_UI) {
    let d = document.createElement("div");
    d.id = "ttBar";
    d.className = "panel";
    d.hidden = !0;
    xt("hud").append(d);
    TT_UI = d;
  }
  if (!list.length) return void (TT_UI.hidden = !0);
  TT_UI.hidden = !1;
  let rows = list.map((n) => {
    let t36 = n.type === "titan36",
      T = t36 ? n.t6 : n.tt,
      names = t36 ? T6_NAMES : TT_NAMES,
      heat = !t36 && mt.time < T.heatU,
      act = T.act ? `<em class="tt-act">${T.act.k} · ${names[T.act.k] || ""}</em>` : heat ? `<em class="tt-act warn">Quá nhiệt</em>` : "",
      cds = ["Q", "W", "E", "F", "R"]
        .map((k) => {
          let c = Math.max(0, T.cd[k] || 0);
          return `<span class="${T.act && T.act.k === k ? "on" : c > 0 ? "cd" : "ok"}" title="${names[k]}">${k}${c > 0 ? " " + Math.ceil(c) : ""}</span>`;
        })
        .join(""),
      extra = t36 ? ` <small>${T.mark && T.mark.hp > 0 ? "đang săn chỉ huy" : ""}${T.high.on ? (T.mark && T.mark.hp > 0 ? " · " : "") + "cao điểm" : ""}</small>` : "";
    return `<div class="tt-row"><b>${t36 ? "T-36" : "T-35"}</b><span class="tt-hp"><i style="width:${((100 * n.hp) / n.max).toFixed(1)}%"></i></span><span class="tt-cds">${cds}</span>${act}${extra}</div>`;
  });
  let html = `<div class="tt-h">Titan tự chiến đấu · chiêu tự dùng</div>` + rows.join("");
  TT_UI.innerHTML !== html && (TT_UI.innerHTML = html);
}
