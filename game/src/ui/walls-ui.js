/**
 * Giao diện tường phòng thủ và Lô Cốt (V45), dùng chung cho bố cục RTS, bố cục Cổ điển và cảm ứng.
 *  - Đặt tường: chọn thẻ Tường, rồi bấm đầu này, bấm đầu kia (bấm tiếp thì xây nối tiếp từ đó), hoặc giữ chuột / đè ngón tay kéo một vạch.
 *      Phải chuột hoặc Esc: bỏ đầu đang giữ, lần nữa thì cất công cụ. Đang đặt thì một ngón tay vạch tường, hai ngón vẫn dời và phóng màn hình.
 *  - Xem trước ngay trên chiến trường: đoạn xanh xây được, đoạn đỏ không được kèm lý do, đoạn xám đã có sẵn vách hoặc tường.
 *  - Bấm vào tường: thẻ của đoạn đó, có nút chọn cả dãy và nút tháo. Bấm vào Lô Cốt: ai ở trong, cho ra, gọi bộ binh gần đó.
 *  - Bố cục RTS hiện thẻ ở ô ngữ cảnh góc phải dưới, Cổ điển và lúc đang đặt tường thì ở thanh #tgBar phía trên.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* a = đầu tường đang giữ (kiểu bấm hai lần); ids = đoạn đang chọn; w = lô cốt đang xem ở bố cục Cổ điển */
const TGU = { g: null, a: null, ids: new Set(), w: 0, P: null, ck: "", say: 0 };
var tgOn = () => Te === "b:tuong";
function tgSync() {
  if (TGU.g !== mt) (TGU.g = mt), (TGU.a = null), TGU.ids.clear(), (TGU.w = 0), (TGU.P = null);
  tgOn() || (TGU.a = TGU.P = null);
  if (Ne.size || zn.size || Oe.size || mn >= 0) TGU.ids.clear();
  if (Ne.size || Oe.size || RU.live) TGU.w = 0;
  for (let id of TGU.ids) mt.tg.some((s) => s.id === id && s.hp > 0) || TGU.ids.delete(id);
  TGU.w && !mt.lcGet(TGU.w) && (TGU.w = 0);
}
function tgUnsel() {
  TGU.ids.clear();
  TGU.w = 0;
}
/* phải chuột, Esc: có đầu tường đang giữ thì chỉ bỏ đầu đó */
function tgBackOut() {
  if (!tgOn() || !TGU.a) return !1;
  TGU.a = null;
  TGU.P = null;
  n1();
  return !0;
}
/* ---------- đặt ---------- */
function tgLay(x0, z0, x1, z1) {
  let P = mt.tgPlan(x0, z0, x1, z1);
  if (!P.n) return Pe(P.why, !0, 2600), null;
  let bad = P.S.find((s) => s.why),
    r = rtsDo({ t: "call", fn: "tgBuild", args: [x0, z0, x1, z1], name: `Xây ${P.n} đoạn tường`, cost: P.cost, x: (P.x0 + P.x1) / 2, z: (P.z0 + P.z1) / 2 });
  if (!r.ok) return Pe(r.why, !0, 2600), null;
  RU.last = "tuong";
  if (r.plan) Pe(`Ghi vào kế hoạch: xây ${P.n} đoạn tường.`, !1, 1600);
  else if (bad) Pe(`Xây được ${P.n} đoạn. Còn chỗ không xây được: ${bad.why.toLowerCase()}.`, !0, 3200);
  RU.live && rtsPlaced(!1);
  TGU.P = null;
  n1();
  return P;
}
/* một cú bấm khi đang cầm công cụ tường (chiến trường, bản đồ nhỏ, bản đồ chiến thuật) */
function tgPoint(x, z) {
  if (!TGU.a) {
    TGU.a = [x, z];
    yn.ui(620, 760, 0.2, 0.06, "sine");
    return n1();
  }
  let P = tgLay(...TGU.a, x, z);
  if (!P) return;
  /* xây nối tiếp: đầu vừa xong là đầu mới; hết chỗ hoặc hết tiền thì thôi */
  TGU.a = mt.canBuild("tuong") ? null : [P.x1, P.z1];
}
/* thả chuột hoặc nhấc ngón tay (pointer-input.js gọi) */
function tgUp(s, t) {
  let b = vt.toGround(s.clientX, s.clientY);
  if (!t.moved) return tgPoint(...b);
  TGU.a = null;
  tgLay(...vt.toGround(t.x, t.y), ...b);
}
/* đường đang ngắm: từ đầu đang giữ hoặc chỗ bắt đầu kéo tới con trỏ */
function tgLine() {
  let a = tn && tn.b === 0 && tn.moved ? vt.toGround(tn.x, tn.y) : TGU.a;
  if (!a || !(rd || tn)) return null;
  let b = vt.toGround(...Fs),
    k = [a[0], a[1], b[0], b[1]].map((v) => Math.round(v * 3)).join() + "|" + mt.tg.length + "|" + mt.tgVer + "|" + Math.floor(performance.now() / 250);
  k === TGU.ck && TGU.P ? 0 : ((TGU.ck = k), (TGU.P = mt.tgPlan(a[0], a[1], b[0], b[1])));
  return TGU.P;
}
/* ---------- chọn tường, lô cốt ---------- */
/* đoạn tường dưới con trỏ */
function tgPick(s, t) {
  if (!mt.tg.length) return null;
  let b = null,
    bd = 1e9;
  for (let q of mt.tg) {
    if (!(q.hp > 0)) continue;
    let [A, B] = tgEnds(q),
      hA = vt.heightAt(A[0], A[1]),
      hB = vt.heightAt(B[0], B[1]);
    for (let y of [1, 4, 7]) {
      let [ax, ay] = vt.toScreen(A[0], hA + y, A[1]),
        [bx, by] = vt.toScreen(B[0], hB + y, B[1]),
        dx = bx - ax,
        dy = by - ay,
        u = Math.max(0, Math.min(1, ((s - ax) * dx + (t - ay) * dy) / (dx * dx + dy * dy || 1))),
        d = Math.hypot(s - ax - dx * u, t - ay - dy * u);
      d < Math.max(9, vt.zoom * 1.6) && d < bd && ((bd = d), (b = q));
    }
  }
  return b;
}
function tgSelAt(s, t, add) {
  let q = tgPick(s, t);
  if (!q) return !1;
  add || TGU.ids.clear();
  TGU.ids.has(q.id) && add ? TGU.ids.delete(q.id) : TGU.ids.add(q.id);
  TGU.w = 0;
  mn = -1;
  yo();
  n1();
  return !0;
}
/* bộ binh đang chọn được giao vào lô cốt w; phần quân không vào được trả về để giao việc khác */
function lcAsk(w) {
  let L = rtsSel().filter((d) => LC.slot[d.type]);
  if (!L.length) return !1;
  let r = rtsDo({ t: "call", fn: "lcSend", args: [L.map((d) => d.id), w.id], name: "Vào Lô Cốt", x: w.x, z: w.z });
  r.ok ? (go.push({ x: w.x, z: w.z, t: 0 }), r.plan && Pe("Ghi vào kế hoạch: vào Lô Cốt.", !1, 1600)) : Pe(r.why, !0, 2600);
  return !0;
}
var lcWho = (w) => {
  let c = {};
  for (let d of mt.lcIn(w)) c[d.type] = (c[d.type] || 0) + 1;
  return Object.entries(c)
    .map(([k, n]) => `${n} ${ee[k].short}`)
    .join(", ");
};
/* dòng chữ và nút của thẻ. Trả về [khóa, tiêu đề, dòng chữ, [[mã nút, chữ], …]] hoặc null */
function tgCard() {
  if (TGU.w) {
    let w = mt.lcGet(TGU.w);
    if (w) return ["lc" + w.id, "Lô Cốt", lcSay(w), lcBtns(w)];
  }
  if (!TGU.ids.size) return null;
  let S = mt.tg.filter((s) => TGU.ids.has(s.id)),
    all = mt.tgChain(S[0].id),
    hp = S.reduce((n, s) => n + s.hp, 0),
    mx = S.reduce((n, s) => n + s.max, 0),
    low = S.filter((s) => s.prog >= 1 && s.hp < s.max * 0.4).length,
    back = mt.tgBack([...TGU.ids])[0],
    B = [];
  all.some((i) => !TGU.ids.has(i)) && B.push(["tgall", `Chọn cả dãy (${all.length})`]);
  B.push(["tgsell", `Tháo${back ? `, trả lại ${back}` : ""}`], ["tgmore", "Xây thêm"]);
  return [
    "tg" + B.map((q) => q.join()).join(),
    S.length > 1 ? `Tường · ${S.length} đoạn` : "Tường Phòng Thủ",
    `Máu ${Math.round((hp / mx) * 100)}% · ${Math.ceil(hp).toLocaleString("vi-VN")}/${Math.round(mx).toLocaleString("vi-VN")}${S.some((s) => s.prog < 1) ? " · đang dựng" : ""}${low ? ` · ${low} đoạn sắp vỡ` : ""}`,
    B,
  ];
}
var lcSay = (w) => {
  let n = mt.lcUsed(w);
  return `Máu ${Math.round((w.hp / w.max) * 100)}% · ${n}/${oe.lo_cot.slots} chỗ${n ? ": " + lcWho(w) : ", chưa có ai. Súng máy trên nóc vẫn tự bắn"}`;
};
var lcBtns = (w) => {
  let n = mt.lcUsed(w),
    B = [];
  n && B.push(["lcout", "Cho ra"]);
  lcUp(w) && n < oe.lo_cot.slots && B.push(["lccall", "Gọi bộ binh gần đây"]);
  return B;
};
function tgAct(c) {
  let w = zn.size === 1 ? mt.works.find((q) => zn.has(q.id)) : mt.lcGet(TGU.w),
    call = (fn, args, name) => {
      let r = rtsDo({ t: "call", fn, args, name });
      r.ok ? r.plan && Pe(`Ghi vào kế hoạch: ${name}.`, !1, 1600) : Pe(r.why, !0, 2600);
      n1();
      return !0;
    };
  if (c === "tgall") {
    for (let i of mt.tgChain([...TGU.ids][0])) TGU.ids.add(i);
    n1();
    return !0;
  }
  if (c === "tgsell") return call("tgSell", [[...TGU.ids]], `tháo ${TGU.ids.size} đoạn tường`);
  if (c === "tgmore") return tgUnsel(), kc("b:tuong"), n1(), !0;
  if (c === "tgdone") return (Te = null), (TGU.a = null), n1(), !0;
  if (c === "lcout" && lcIs(w)) return call("lcFree", [w.id], "cho quân ra khỏi Lô Cốt");
  if (c === "lccall" && lcIs(w)) return call("lcCall", [w.id], "gọi bộ binh vào Lô Cốt");
  return !1;
}
/* bố cục RTS: thẻ tường ở ô ngữ cảnh. true = đã vẽ */
function tgCtxHud(C) {
  tgSync();
  if (!TGU.ids.size) return !1;
  let K = tgCard();
  C.hidden = !1;
  rtsCtxSet(C, K[0], `<h4></h4><p class="ln"></p><div class="bt">${K[3].map(([k, n]) => `<button data-c="${k}">${n}</button>`).join("")}</div>`);
  campSet(C.querySelector("h4"), K[1]);
  campSet(C.querySelector(".ln"), K[2]);
  return !0;
}
/* thanh phía trên: đang đặt tường (mọi bố cục), hoặc thẻ của thứ đang chọn (Cổ điển). n1 gọi */
function tgHud() {
  tgSync();
  let e = xt("tgBar"),
    on = tgOn(),
    K = !on && !RU.live ? tgCard() : null;
  if (!on && !K) return void (e && (e.hidden = !0));
  if (!e) {
    e = rtsEl("div", "panel", `<b></b><span></span><i></i>`);
    e.id = "tgBar";
    e.onclick = (s) => {
      let b = s.target.closest("button");
      b && (b.blur(), tgAct(b.dataset.c));
    };
    xt("hud").append(e);
  }
  e.hidden = !1;
  let btn = (B) => campSet(e.lastChild, B.map(([k, n]) => `<button data-c="${k}">${n}</button>`).join(""), "innerHTML");
  if (K) return campSet(e.firstChild, K[1]), campSet(e.children[1], K[2]), btn(K[3]);
  let P = TGU.P,
    touch = matchMedia("(pointer: coarse)").matches;
  campSet(e.firstChild, `Tường ${mt.tg.length}/${oe.tuong.max}`);
  campSet(
    e.children[1],
    P && P.n
      ? `${P.n} đoạn · ${id(P.cost)}${P.S.some((s) => s.why) ? " · có chỗ không xây được" : ""}`
      : P
        ? P.why
        : TGU.a
          ? "Bấm chỗ đầu kia. Phải chuột để bỏ đầu này."
          : touch
            ? "Kéo một ngón tay để vạch tường, hai ngón để dời màn hình."
            : "Giữ chuột kéo một vạch, hoặc bấm đầu này rồi bấm đầu kia.",
    "innerHTML"
  );
  btn([["tgdone", "Xong"]]);
}
/* ---------- vẽ lớp phủ ---------- */
/* mặt đứng của một đoạn trên màn hình */
function tgFace(s, h) {
  let [A, B] = tgEnds(s),
    a = vt.heightAt(Rc(A[0], 0, ue.w - 1), Rc(A[1], 0, ue.h - 1)),
    b = vt.heightAt(Rc(B[0], 0, ue.w - 1), Rc(B[1], 0, ue.h - 1));
  return [vt.toScreen(A[0], a, A[1]), vt.toScreen(B[0], b, B[1]), vt.toScreen(B[0], b + h, B[1]), vt.toScreen(A[0], a + h, A[1])];
}
function tgPoly(F, fill, line, w = 1.5, dash = null) {
  Wt.beginPath();
  F.forEach((p, i) => (i ? Wt.lineTo(p[0], p[1]) : Wt.moveTo(p[0], p[1])));
  Wt.closePath();
  fill && ((Wt.fillStyle = fill), Wt.fill());
  Wt.setLineDash(dash || []);
  Wt.strokeStyle = line;
  Wt.lineWidth = w;
  Wt.stroke();
  Wt.setLineDash([]);
}
function tgOver(zoom, see) {
  tgSync();
  for (let s of mt.tg) {
    if (!(s.hp > 0)) continue;
    let sel = TGU.ids.has(s.id);
    if (!sel && s.prog >= 1 && s.hp > s.max * 0.985) continue;
    let [x, y, q] = vt.toScreenK(s.x, vt.heightAt(s.x, s.z) + 9, s.z);
    if (!see(x, y)) continue;
    sel && tgPoly(tgFace(s, 7.6), "rgba(125,255,176,.16)", "#7dffb0", 2);
    s.prog >= 1 ? Rr(x, y, Math.max(20, s.L * 0.55 * zoom * q), s.hp / s.max, s.hp < s.max * 0.35 ? "#ff6a5a" : s.hp < s.max * 0.7 ? "#ffc14a" : "#6fe3a0", 3) : Rr(x, y, Math.max(20, s.L * 0.55 * zoom * q), s.prog, "#7fd8ff", 3);
  }
  /* lô cốt: từng chỗ một ô, có người thì sáng */
  for (let w of mt.works) {
    if (w.type !== "lo_cot" || w.prog < 1) continue;
    let n = mt.lcUsed(w),
      sel = zn.has(w.id) || TGU.w === w.id;
    if (!n && !sel && !(Ne.size && zoom > 5)) continue;
    let [x, y0] = vt.toScreen(w.x, vt.heightAt(w.x, w.z) + oe.lo_cot.h + 1, w.z),
      y = y0 + 8;
    if (!see(x, y)) continue;
    let N = oe.lo_cot.slots;
    Wt.fillStyle = "rgba(4,6,12,.8)";
    Wt.fillRect(x - N * 3 - 2, y - 2, N * 6 + 3, 8);
    for (let i = 0; i < N; i++) (Wt.fillStyle = i < n ? "#7fd8ff" : "#33424f"), Wt.fillRect(x - N * 3 + i * 6, y, 5, 4);
    TGU.w === w.id && pn(w.x, w.z, w.r * 1.1, "#7dffb0", 2);
  }
  /* tường đã ghi trong kế hoạch lúc dừng */
  for (let p of PLAN)
    if (p.c.fn === "tgBuild") {
      let [x0, z0, x1, z1] = p.c.args,
        L = At(x1 - x0, z1 - z0) || 1;
      tgPoly(tgFace({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, dx: (x1 - x0) / L, dz: (z1 - z0) / L, L }, 6), "rgba(255,208,112,.18)", "#ffd070", 1.5, [6, 5]);
    }
  if (!tgOn() || !(rd || tn || TGU.a)) return;
  let P = tgLine();
  if (!P) {
    let g = vt.toGround(...Fs),
      a = tgSnap(mt, g[0], g[1]);
    rd && (pn(a[0], a[1], 1.6, a[2] ? "#7fd8ff" : "#7dffb0", 2), Mi(a[2] === "cot" ? "Nối vào tường cũ" : a[2] === "nha" ? "Nối vào công trình" : "Đầu tường", Fs[0], Fs[1] - 20, "#bfffd8"));
    return;
  }
  for (let s of P.S) {
    let ok = s.ok;
    tgPoly(tgFace(s, ok ? 7.6 : s.skip ? 0.6 : 5), ok ? "rgba(125,255,176,.24)" : s.skip ? null : "rgba(255,77,109,.2)", ok ? "#7dffb0" : s.skip ? "rgba(190,205,220,.55)" : "#ff4d6d", 1.6, s.skip ? [4, 5] : null);
  }
  let why = P.S.find((s) => s.why)?.why || P.why;
  Mi(P.n ? `${P.n} đoạn · ${P.cost[0]} ${co[0]}` : P.why, Fs[0], Fs[1] - 34, P.n ? "#bfffd8" : "#ffb0bd");
  P.n && why && Mi(why, Fs[0], Fs[1] - 19, "#ffb0bd", 11);
}
/* bản đồ nhỏ, bản đồ chiến thuật */
function tgMini(a, p, d, big) {
  if (!mt.tg.length) return;
  a.save();
  a.lineCap = "round";
  for (let k = 0; k < 2; k++) {
    a.lineWidth = (big ? 3.4 : 2.2) + (k ? 0 : 1.6);
    for (let s of mt.tg) {
      if (!(s.hp > 0)) continue;
      let [A, B] = tgEnds(s);
      a.strokeStyle = k ? (s.prog < 1 ? "#7fa8c8" : s.hp < s.max * 0.35 ? "#ff6a5a" : "#dfe9f4") : "#05070e";
      a.beginPath();
      a.moveTo(p(A[0]), d(A[1]));
      a.lineTo(p(B[0]), d(B[1]));
      a.stroke();
    }
  }
  a.restore();
}
/* ---------- báo tin. true = đã báo xong ---------- */
function tgSay(s) {
  if (s.k === "tgdown") {
    let k = rtsArea(s.x, s.z),
      now = performance.now();
    if (RU.live) rtsAlert("tg" + k, "▦", `Tường bị thủng${k ? " · " + k : ""}`, s.x, s.z, 2);
    else if (now - TGU.say > 5e3) (TGU.say = now), Pe(`Tường phòng thủ bị phá thủng${k ? " ở " + k : ""}!`, !0, 3500);
    return !0;
  }
  if (s.k === "lcfall") {
    let t = `Lô Cốt sập, ${s.n} người bị thương chạy ra`;
    RU.live ? rtsAlert("lf" + s.x, "✖", t, s.x, s.z, 2) : Pe(t + "!", !0, 4e3);
    return !0;
  }
  if (s.k === "lcgo") return Pe(`${s.n} người đang vào Lô Cốt${s.left ? `, ${s.left} người ở ngoài vì hết chỗ` : ""}.`, !1, 2400), !0;
  return !1;
}
