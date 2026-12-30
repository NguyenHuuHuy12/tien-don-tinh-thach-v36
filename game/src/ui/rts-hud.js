/**
 * Bố cục RTS trong trận: công tắc RTS / Cổ điển, chín quân đoàn, dòng thông tin lựa chọn, bảng ngữ cảnh, bảng mở theo nhóm, cảnh báo ở cạnh phải.
 *  - RU là toàn bộ trạng thái giao diện của bố cục này. Không có gì ở đây thuộc về trận đấu: tắt bố cục đi thì trận vẫn y nguyên.
 *  - Mọi thứ người chơi ra lệnh đều đi qua rtsDo (command/planning.js) rồi mt.issue / mt.build / mt.drop; giao diện không tự trừ tài nguyên.
 *  - Bố cục Cổ điển, Hướng dẫn tân thủ và các phòng trình diễn không dùng tệp này.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* mặc định: máy có chuột luôn dùng RTS, kể cả khi trang mở trong khung hẹp hoặc khung chưa hiện (V48 trở về trước xét cỡ cửa sổ
   đúng một lần lúc tải, mở ở khung hẹp là mắc lại ở Cổ điển); chỉ có cảm ứng thì dùng Cổ điển tới khi người chơi tự chọn.
   Lựa chọn "Cổ điển" lưu trước V48.1 (thiếu khóa tdtt_bocuc_v) được bỏ qua một lần: bố mày báo mất giao diện RTS */
var RTS_CHUOT = matchMedia("(any-pointer: fine)").matches && matchMedia("(any-hover: hover)").matches;
function rtsPref() {
  let v = null;
  try {
    v = localStorage.getItem("tdtt_bocuc");
    v && v !== "rts" && !localStorage.getItem("tdtt_bocuc_v") && (v = null);
  } catch {}
  return v ? v === "rts" : RTS_CHUOT || (!matchMedia("(pointer: coarse)").matches && innerWidth > 1000 && innerHeight > 520);
}
var RU = {
  on: rtsPref(),
  live: !1,
  aim: null, // đang ngắm lệnh: {k, pts, w}
  panel: null, // bảng đang mở: quan | xay | che | cap
  pin: !1,
  rep: !1, // đang đặt liên tiếp
  last: null, // công trình vừa đặt
  al: [], // cảnh báo ở cạnh phải
  mk: [], // dấu đích vừa ra lệnh
  grp: 0, // quân đoàn gọi gần nhất
  tap: [0, 0],
  ctx: "",
  lay: "",
  layN: 0,
  g: null, // trận mà giao diện đang gắn vào
};
function rtsSet(on, save = !0) {
  RU.on = on;
  if (save)
    try {
      localStorage.setItem("tdtt_bocuc", on ? "rts" : "co_dien");
      localStorage.setItem("tdtt_bocuc_v", "1");
    } catch {}
  xt("rtsBat") && (xt("rtsBat").hidden = on || !RTS_CHUOT);
  for (let id of ["bocuc", "bocuc2"]) xt(id) && (xt(id).value = on ? "rts" : "co_dien");
  rtsSync();
}
/* gọi mỗi khung hình: bố cục nào đang áp dụng. Không đụng tới trận, tài nguyên hay quân */
function rtsSync() {
  let v = RU.on && !$t && !pe && !xt("hud").hidden;
  if (v && RU.g !== mt) rtsNewGame();
  if (v === RU.live) return;
  RU.live = v;
  document.body.classList.toggle("rts", v);
  v ? rtsEnter() : rtsLeave();
}
/* đổi trận: bỏ mọi thứ còn sót của trận trước */
function rtsNewGame() {
  RU.g = mt;
  RU.aim = null;
  RU.al = [];
  RU.mk = [];
  RU.grp = 0;
  RU.last = null;
  RU.frLv = {};
  RU.ctx = "";
  RU.rep = !1;
  xt("rtAl") && (xt("rtAl").textContent = "");
  planReset();
  LGU.at = TPL.fix = null;
  LGU.n = 1;
  RU.live && (rtsDock(), rtsPanel(null, !0), lgMode("the"));
}
function rtsEnter() {
  rtsBuild();
  rtsDock();
  rtsPanel(null, !0);
  rtsSize();
  xt("info").hidden = !0;
  mt && Rn && (n1(), hd());
}
function rtsLeave() {
  /* sang Cổ điển giữa lúc dừng chiến thuật: kế hoạch chưa thi hành thì bỏ, trận chạy lại 1× */
  RU.g === mt && PLAN.length && Pe(`Bỏ ${PLAN.length} việc trong kế hoạch vì đã chuyển sang bố cục Cổ điển.`, !0, 3500);
  planReset();
  xt("rtPlan") && (xt("rtPlan").hidden = !0);
  RU.aim = null;
  RU.panel = null;
  Te = null;
  let m = xt("mm");
  m.style.width = m.style.height = "";
  xt("bar").style.bottom = xt("bar").style.maxHeight = xt("info").style.left = xt("info").style.top = "";
  xt("campObj") && (xt("campObj").style.maxHeight = "");
  xt("perf").classList.remove("open");
  for (let k of ["campObj", "ttBar", "toast", "boss"]) xt(k) && (xt(k).style.top = xt(k).style.bottom = "");
  /* nút kỹ năng về lại thanh thẻ: trả về, không xóa, vì sảnh có thể không dựng lại thanh thẻ */
  let acts = xt("rtTools")?.querySelector("#acts");
  acts && xt("bar").append(acts);
  if (mt && !xt("hud").hidden) {
    a5();
    cmdHudInit();
    n1();
    hd();
  }
}
/* ---------- dựng phần tử, một lần ---------- */
var RTS_TABS = [
  ["quan", "Quân", "panelU"],
  ["xay", "Công trình", "panelB"],
  ["che", "Bảo hộ", ""],
  ["cap", "Nghiên cứu", ""],
];
function rtsEl(tag, cls, html) {
  let e = document.createElement(tag);
  cls && (e.className = cls);
  html !== void 0 && (e.innerHTML = html);
  return e;
}
function rtsBuild() {
  if (xt("rtGrp")) return;
  let H = xt("hud"),
    mk = (id, cls, html) => {
      let e = rtsEl("div", cls, html);
      e.id = id;
      H.append(e);
      return e;
    };
  /* cạnh trái: thẻ mặt trận (ui/rts-fronts.js vẽ), cạnh phải: cảnh báo */
  mk("rtFr", "rto");
  let al = mk("rtAl", "rto");
  al.setAttribute("aria-live", "polite");
  al.onclick = (e) => {
    let b = e.target.closest("[data-i]"),
      a = b && RU.al.find((q) => q.i === +b.dataset.i);
    a && a.x !== void 0 && ad(a.x, a.z);
  };
  /* giữa dưới: dòng lựa chọn và chín quân đoàn */
  let mid = mk("rtMid", "rto", `<div id="rtSel" class="panel" hidden></div><div id="rtGrp" class="panel" role="toolbar" aria-label="Quân đoàn"></div>`);
  let G = mid.lastChild;
  rtsHello(mid);
  for (let n = 1; n < 10; n++) {
    let b = rtsEl("div", "g emp", `<button class="go" data-g="${n}" aria-label="Gọi quân đoàn ${n}"><kbd>${n}</kbd><img alt="" hidden><b class="num"></b><u><s></s></u></button><button class="as" data-as="${n}" title="Gán quân đang chọn vào quân đoàn ${n}">Gán</button>`);
    G.append(b);
  }
  G.onclick = (e) => {
    let a = e.target.closest("[data-as]"),
      b = e.target.closest("[data-g]");
    if (e.target.closest(".ro")) return lgOpenRos(+e.target.closest(".g").querySelector("[data-g]").dataset.g);
    if (a) rtsGrpSet(+a.dataset.as);
    else if (b) rtsGrpCall(+b.dataset.g, e.shiftKey);
    (a || b)?.blur();
  };
  /* bấm phải một ô: mở biên chế của quân đoàn đó */
  G.onpointerdown = (e) => {
    let b = e.button === 2 && e.target.closest(".g");
    b && (e.preventDefault(), lgOpenRos(+b.querySelector("[data-g]").dataset.g));
  };
  /* góc dưới phải: bảng ngữ cảnh, dưới nó là các nút mở bảng và kỹ năng */
  let br = mk("rtBR", "rto", `<div id="rtCtx" class="panel" hidden></div><div id="rtTools" class="panel"><div class="tb"></div><div class="ac"></div></div>`),
    tb = br.querySelector(".tb");
  for (let [k, n, act] of RTS_TABS) {
    let b = rtsEl("button", "", n);
    b.dataset.p = k;
    b.dataset.s = { quan: "Quân", xay: "Nhà", che: "Hộ", cap: "N.cứu" }[k];
    b.dataset.act = act;
    b.onclick = () => (rtsPanel(RU.panel === k ? null : k), b.blur());
    tb.append(b);
  }
  let ag = rtsEl("button", "again", `<b>↻ Đặt lại</b><small>chưa xây gì</small>`);
  ag.id = "rtAgain";
  ag.onclick = () => (rtsAgain(), ag.blur());
  br.querySelector(".ac").append(ag);
  xt("rtCtx").onclick = rtsCtxClick;
  xt("rtSel").onclick = (e) => {
    let b = e.target.closest("[data-pick]");
    if (b) rtsPickType(b.dataset.pick, e.shiftKey);
    else e.target.closest(".more") && ((RU.more = !RU.more), n1());
  };
  /* thanh trên: quân số, tốc độ, cài đặt */
  xt("rtSet").onclick = () => {
    xt("perf").classList.toggle("open");
    xt("rtSet").blur();
  };
  xt("rtSpd").onclick = (e) => {
    let b = e.target.closest("[data-s]");
    b && (rtsSpeed(+b.dataset.s), b.blur());
  };
  xt("rtKeysBtn").onclick = () => (xt("perf").classList.remove("open"), rtsKeysOpen());
}
/* lần đầu vào bố cục RTS: bốn điều khác với trước, bấm "Đã hiểu" thì không hiện nữa. Không dừng trận, không che chiến trường giữa màn hình */
function rtsHello(mid) {
  try {
    if (localStorage.getItem("tdtt_rtsbiet")) return;
  } catch {
    return;
  }
  let e = rtsEl(
      "div",
      "panel",
      `<b>Bố cục mới: bạn là tổng chỉ huy</b>
      <ul><li><u>Chuột trái</u> chọn quân, <u>chuột phải</u> ra lệnh: đất để đi, quái để dồn hỏa lực.</li>
      <li>Chọn quân rồi bấm <u>Gán</u> trên một ô dưới đây. Phím <u>1–9</u> gọi lại, bấm hai lần để tới đó.</li>
      <li><u>Bấm phải thẻ mặt trận</u> hoặc bản đồ nhỏ: gửi quân tới, camera đứng yên.</li>
      <li><u>${rtsKeyName(RTS_KB.panelU)}</u> bảng Quân, <u>${rtsKeyName(RTS_KB.panelB)}</u> bảng Công trình, <u>${rtsKeyName(RTS_KB.plan)}</u> dừng để lập kế hoạch.</li></ul>
      <div><button data-h="ok">Đã hiểu</button><button data-h="phim">Bảng phím</button><button data-h="cu">Dùng bố cục cũ</button></div>`
    ),
    xong = () => {
      e.remove();
      RU.hi = null;
      try {
        localStorage.setItem("tdtt_rtsbiet", "1");
      } catch {}
    };
  e.id = "rtHello";
  e.onclick = (v) => {
    let h = v.target.closest("[data-h]")?.dataset.h;
    if (!h) return;
    xong();
    h === "phim" && rtsKeysOpen();
    h === "cu" && (rtsSet(!1), Pe("Đã về bố cục Cổ điển. Bấm “Bật giao diện RTS” ở góc phải để quay lại.", !1, 4e3));
  };
  mid.prepend(e);
  /* không nằm lại che chiến trường: ra được ba lệnh là đã quen tay, còn để yên một phút thì cất đi, trận sau nhắc lại */
  let n = 0;
  RU.hi = () => ++n >= 3 && xong();
  setTimeout(() => e.remove(), 6e4);
}
/* đặt lại thanh thẻ thành bảng mở: gọi sau mỗi lần a5() dựng lại thẻ */
function rtsDock() {
  if (!RU.live && !RU.on) return;
  if (!xt("rtTools") || !xt("bar").firstChild) return;
  let bar = xt("bar"),
    ac = xt("rtTools").querySelector(".ac");
  let acts = bar.querySelector("#acts");
  if (acts) {
    ac.querySelector("#acts")?.remove();
    ac.prepend(acts);
  }
  if (!bar.querySelector(".rt-h")) {
    let h = rtsEl("div", "rt-h", `<b></b><span></span><button class="pin" title="Ghim: đặt xong bảng vẫn mở">Ghim</button><button class="x" title="Esc" aria-label="Đóng bảng">✕</button>`);
    h.querySelector(".pin").onclick = (e) => {
      RU.pin = !RU.pin;
      e.currentTarget.blur();
      rtsPanelHead();
    };
    h.querySelector(".x").onclick = () => rtsPanel(null, !0);
    bar.prepend(h);
    /* thợ sửa thuộc nhóm hỗ trợ trong bảng tuyển */
    let c = xt("d_cong_binh");
    if (c) {
      let lb = rtsEl("div", "ugrp", "Hỗ trợ");
      lb.dataset.tab = "quan";
      bar.insertBefore(lb, [...bar.querySelectorAll(".ugrp")].find((q) => q.textContent === "Titan") || null);
      lb.after(c);
    }
    typeof rtsRecDock === "function" && rtsRecDock(bar);
  }
  rtsCaps();
}
/* chữ phím trên thẻ và nút theo bảng phím đang dùng */
function rtsCaps() {
  if (!RU.live) return;
  let set = (e, k) => {
    let q = e && e.querySelector("kbd");
    q && campSet(q, RTS_KB[k] ? rtsKeyCap(RTS_KB[k]) : "");
  };
  for (let k in ee) set(xt("d_" + k), "u:" + k);
  for (let k in oe) set(xt("w_" + k), "b:" + k);
  set(xt("strike"), "skill");
  set(xt("carpet"), "carpet");
  set(xt("labBtn"), "tech");
  for (let b of xt("rtTools").querySelectorAll("[data-p]")) b.title = b.textContent + (b.dataset.act ? ` (${rtsKeyName(RTS_KB[b.dataset.act])})` : "");
  xt("rtAgain").title = `Đặt lại công trình vừa xây (${rtsKeyName(RTS_KB.again)})`;
  xt("full").title = `Bản đồ chiến thuật (${rtsKeyName(RTS_KB.map)})`;
  let see = xt("campObj")?.querySelector(".see kbd");
  see && (see.textContent = rtsKeyCap(RTS_KB.mineGo));
}
/* cỡ bản đồ nhỏ: đúng tỷ lệ đất, vừa khung 320 × 180 và cửa sổ */
function rtsSize() {
  if (!RU.live) return;
  let [a, b] = M5(),
    k = (b - a) / ue.h,
    big = innerWidth >= 1700 && innerHeight >= 900,
    w = big ? 308 : innerWidth >= 1340 ? 270 : 240,
    h = big ? 168 : innerHeight >= 760 ? (k < 2 ? 130 : 144) : 128;
  w / k > h ? (w = h * k) : (h = w / k);
  let m = xt("mm"),
    W = Math.round(w) + "px",
    H = Math.round(h) + "px";
  (m.style.width !== W || m.style.height !== H) && ((m.style.width = W), (m.style.height = H));
}
/* ---------- bảng mở theo nhóm ---------- */
function rtsPanel(k, force) {
  if (!k && !force && RU.pin) return;
  !k && (RU.pin = !1);
  RU.panel = k;
  k && ua(k);
  let bar = xt("bar");
  bar.classList.toggle("open", !!k);
  bar.dataset.p = k || "";
  for (let b of xt("rtTools").querySelectorAll("[data-p]")) b.classList.toggle("on", b.dataset.p === k);
  rtsPanelHead();
  k && lgHud(!0);
}
function rtsPanelHead() {
  let h = xt("bar").querySelector(".rt-h");
  if (!h) return;
  let t = RTS_TABS.find((q) => q[0] === RU.panel);
  campSet(h.querySelector("b"), t ? t[1] : "");
  campSet(h.querySelector("span"), RU.panel === "cap" ? "nâng cấp toàn quân, loại đạn, 30 đề tài" : "Giữ Shift để đặt liên tiếp. Bảng tự thu sau khi đặt xong.");
  let p = h.querySelector(".pin");
  p.classList.toggle("on", RU.pin);
  campSet(p, RU.pin ? "Đang ghim" : "Ghim");
}
/* đặt xong một món: thu bảng, trừ khi đang ghim hoặc đặt liên tiếp */
function rtsPlaced(again) {
  again || rtsPanel(null);
}
function rtsAgain() {
  if (!RU.last) return Pe("Chưa xây công trình nào để đặt lại.", !0, 2200);
  kc("b:" + RU.last);
  Te === "b:" + RU.last && Pe(`Đặt lại ${oe[RU.last].name}: bấm trái chỗ muốn xây, phải để hủy.`, !1, 2200);
}
/* ---------- quân đoàn ---------- */
function rtsGrpSet(n, add = !1) {
  let c = mt.grpSet(n, Ne, add);
  if (!c) return Pe("Chọn quân chiến đấu trước rồi gán. Thợ mỏ và công trình không vào quân đoàn.", !0, 2600);
  RU.grp = n;
  Pe(`Đã gán ${c} quân vào quân đoàn ${n}. Bấm ${n} để gọi, bấm hai lần để tới đó.`, !1, 2600);
  yn.ui(700, 900, 0.3, 0.08, "sine");
  n1();
}
function rtsGrpCall(n, add) {
  let L = mt.grpGet(n),
    now = performance.now(),
    twice = RU.tap[0] === n && now - RU.tap[1] < RTS_CFG.dbl;
  RU.tap = [n, now];
  if (!L.length) return Pe(`Quân đoàn ${n} đang trống. Chọn quân rồi bấm nút Gán trên ô ${n} (hoặc Ctrl+${n}).`, !0, 2600);
  RU.aim = null;
  Te = null;
  if (twice && !add) {
    let c = rtsMid(L);
    return ad(c[0], c[1]);
  }
  add || Ne.clear();
  zn.clear();
  Oe.clear();
  mn = -1;
  for (let d of L) Ne.add(d.id);
  RU.grp = n;
  yn.ui(620, 760, 0.25, 0.06, "sine");
  n1();
}
/* chỗ đông nhất của nhóm: không phải trung bình, vì nhóm có thể đang tách đôi */
function rtsMid(L) {
  let best = L[0],
    n = -1;
  for (let a of L.length > 60 ? L.filter((_, i) => i % 3 === 0) : L) {
    let c = 0;
    for (let b of L) At(a.x - b.x, a.z - b.z) < 40 && c++;
    c > n && ((n = c), (best = a));
  }
  let x = 0,
    z = 0,
    c = 0;
  for (let b of L) At(best.x - b.x, best.z - b.z) < 40 && ((x += b.x), (z += b.z), c++);
  return [x / c, z / c];
}
function rtsPickType(t, only) {
  for (let d of mt.defs) Ne.has(d.id) && (d.type === t) === !!only && Ne.delete(d.id);
  n1();
}
var rtsSel = () => mt.defs.filter((d) => Ne.has(d.id) && d.hp > 0);
/* ---------- cập nhật theo nhịp giao diện (n1 gọi) ---------- */
function rtsHud() {
  let sel = rtsSel();
  /* thanh trên */
  campSet(xt("rtArmy").querySelector("b"), `${mt.armyCount()}/${dcOf(mt)}` + (mt.rainCount && mt.rainCount() ? ` +${mt.rainCount()}` : ""));
  for (let b of xt("rtSpd").children) b.classList.toggle("on", +b.dataset.s === RT_SPD);
  let bw = xt("rtBw"),
    bo = rtsBossNext();
  bw.hidden = !bo;
  bo && campSet(bw, bo);
  frHud();
  rtsGrpHud();
  rtsSelHud(sel);
  rtsCtxHud(sel);
  rtsAlHud();
  let ag = xt("rtAgain");
  campSet(ag.lastChild, RU.last ? oe[RU.last].short : "chưa xây gì");
  ag.classList.toggle("on", !!RU.last && Te === "b:" + RU.last);
  ag.disabled = !RU.last;
  let o = xt("campObj");
  o && rtsGuide(o);
  /* bố cục chỉ đo lại khi có thứ đổi cỡ: đọc kích thước mỗi nhịp là việc nặng nhất của giao diện */
  let k = [Ge, pi, xt("rtFr").innerHTML.length, xt("rtFr").children.length && [...xt("rtFr").children].map((c) => +!c.hidden).join(""), RU.ctx, xt("rtCtx").hidden, xt("rtSel").hidden, xt("info").hidden, xt("boss").hidden, xt("ttBar")?.hidden, RU.panel, o ? "g" + o.className : "", RU.more].join();
  if (k !== RU.lay || RU.layN++ > 12) (RU.lay = k), (RU.layN = 0), rtsLayout(o);
}
/* bảng hướng dẫn chiến dịch, bảng Titan: nép vào cột trái và góc phải, không đè nhau */
function rtsLayout(o) {
  let f = xt("rtFr").getBoundingClientRect(),
    br = xt("rtBR").getBoundingClientRect(),
    top = Math.round(Math.max(f.bottom, xt("bases").getBoundingClientRect().bottom)) + 6 + "px",
    bt = Math.round(innerHeight - br.top) + 6 + "px",
    T = xt("ttBar"),
    B = xt("boss"),
    ts = Math.max(innerWidth > 1500 ? 52 : 42, B.hidden ? 0 : B.offsetTop + B.offsetHeight + 6) + "px",
    I = xt("info"),
    r = I.hidden ? null : xt("rtSel").getBoundingClientRect(),
    ih = I.hidden ? 0 : I.offsetHeight;
  if (o) {
    /* màn hình thấp (điện thoại nằm ngang): bảng hướng dẫn dừng trên bản đồ nhỏ, dài hơn thì cuộn */
    let mh = innerHeight <= 520 ? Math.max(60, Math.round(xt("mini").getBoundingClientRect().top - parseFloat(top)) - 6) + "px" : "";
    o.style.top !== top && (o.style.top = top);
    o.style.maxHeight !== mh && (o.style.maxHeight = mh);
  }
  T && T.style.bottom !== bt && (T.style.bottom = bt);
  /* bảng mở nằm trên cả bảng lệnh: vừa xem danh sách vừa ra lệnh được */
  xt("bar").style.bottom !== bt && ((xt("bar").style.bottom = bt), (xt("bar").style.maxHeight = Math.round(br.top) - 54 + "px"));
  xt("toast").style.top !== ts && (xt("toast").style.top = ts);
  if (r) {
    I.style.left = Math.round(r.right - 210) + "px";
    I.style.top = Math.round(r.top - ih - 6) + "px";
  }
}
/* đợt tới có Boss: báo trên thanh trên cùng */
function rtsBossNext() {
  if (mt.camp) {
    let M = CAMP_DATA[mt.camp.mi],
      W = M.waves[mt.camp.wi],
      k = W && W.roster && Object.keys(W.roster).find((q) => /^Boss/.test(q));
    return k ? `☠ ${k}` : "";
  }
  if (mt.sandbox) return "";
  let n = mt.wave + 1,
    b = Math.ceil(n / 5) * 5;
  return b > mt.total ? "" : b === n ? "☠ Đợt tới có BOSS" : b - n <= 1 ? `☠ Boss: đợt ${b}` : "";
}
function rtsGrpHud() {
  let G = xt("rtGrp"),
    R = mt.rts,
    M = null;
  for (let n = 1; n < 10; n++) {
    let e = G.children[n - 1],
      ids = (R && R.grp[n]) || [],
      b = e.firstChild;
    if (!ids.length) {
      if (e.dataset.k !== "") {
        e.dataset.k = "";
        e.classList.add("emp");
        b.children[1].hidden = !0;
        campSet(b.children[2], "");
        b.title = `Quân đoàn ${n}: trống`;
      }
      e.classList.remove("on", "hit");
      continue;
    }
    M ||= new Map(mt.defs.map((d) => [d.id, d]));
    let L = ids.map((i) => M.get(i)).filter((d) => d && d.hp > 0),
      hp = 0,
      mx = 0,
      c = {},
      hot = !1,
      on = L.length > 0;
    for (let d of L) {
      hp += d.hp;
      mx += d.max;
      c[d.type] = (c[d.type] || 0) + 1;
      d.target && d.target.hp > 0 && (hot = !0);
      Ne.has(d.id) || (on = !1);
    }
    if (!L.length) mt.grpGet(n);
    let t = Object.keys(c).sort((a, q) => c[q] - c[a])[0] || "",
      k = t + L.length;
    if (e.dataset.k !== k) {
      e.dataset.k = k;
      e.classList.toggle("emp", !L.length);
      let im = b.children[1];
      im.hidden = !t;
      t && (im.src = Ac[t]);
      campSet(b.children[2], L.length ? String(L.length) : "");
      b.title = `Quân đoàn ${n}: ${Object.entries(c)
        .map(([q, v]) => `${v} ${ee[q].short}`)
        .join(", ")}`;
    }
    let w = Math.round((hp / (mx || 1)) * 100) + "%",
      s = b.lastChild.firstChild;
    s.style.width !== w && (s.style.width = w);
    s.className = hp / mx < 0.35 ? "low" : hp / mx < 0.65 ? "mid" : "";
    e.classList.toggle("on", on);
    e.classList.toggle("hit", hot);
  }
  G.classList.toggle("sel", Ne.size > 0);
  lgHud();
  tplHud();
}
function rtsSelHud(L) {
  let S = xt("rtSel"),
    pods = Oe.size,
    wk = zn.size;
  if (!L.length) {
    S.hidden = !pods;
    if (pods) campSet(S, `<b>${pods} khoang</b><span>Bấm phải chỗ muốn phóng tới · bấm đúp một khoang để chọn hết</span>`, "innerHTML");
    return;
  }
  let c = {},
    hp = 0,
    mx = 0,
    say = {},
    fm = {},
    mu = 0,
    R = mt.rts;
  for (let d of L) {
    c[d.type] = (c[d.type] || 0) + 1;
    hp += d.hp;
    mx += d.max;
    let s = d.type === "tho_mo" ? "Thợ mỏ" : mt.rtsSay(d);
    say[s] = (say[s] || 0) + 1;
    if (d.type !== "tho_mo") {
      let f = (R && R.fm[d.id]) || "hop";
      fm[f] = (fm[f] || 0) + 1;
    }
    d.mute && mu++;
  }
  let top = (o) => Object.keys(o).sort((a, b) => o[b] - o[a]),
    T = top(c),
    s = top(say),
    f = top(fm),
    top5 = innerWidth < 1500 ? 4 : 5,
    more = T.length - top5,
    h =
      `<b class="num">${L.length}</b>` +
      sqSelSay(L) +
      T.slice(0, top5)
        .map((t) => `<button data-pick="${t}" title="${ee[t].name}: bấm để chỉ giữ lại loại này, Shift để bỏ loại này"><img src="${Ac[t]}" alt="">${c[t]}</button>`)
        .join("") +
      (more > 0 ? `<em title="${T.slice(top5).map((t) => c[t] + " " + ee[t].short).join(", ")}">+${more} loại</em>` : "") +
      `<span class="hp" title="Máu trung bình của nhóm">♥ ${Math.round((hp / mx) * 100)}%</span><span class="od">${s[0]}${s.length > 1 ? ` <em>+${L.length - say[s[0]]} khác</em>` : ""}</span>` +
      (f.length ? `<span class="fm" title="Đội hình">${RTS_FORM[f[0]].ic} ${RTS_FORM[f[0]].n}</span>` : "") +
      (mu ? `<span class="mu">⦸ ngừng bắn${mu < L.length ? " " + mu : ""}</span>` : "") +
      `<button class="more${RU.more ? " on" : ""}" title="Tầm bắn, tầm nhìn, địa hình của đơn vị đầu tiên" aria-label="Chi tiết">ⓘ</button>`;
  S.hidden = !1;
  campSet(S, h, "innerHTML");
}
/* ---------- bảng ngữ cảnh ---------- */
/* bao nhiêu quân đang chọn làm được từng lệnh */
function rtsAble(L) {
  let F = L.filter((d) => d.type !== "tho_mo"),
    G = F.filter(rtsGun).length,
    a = {};
  for (let k of RTS_KEYS_ORD) a[k] = k === "focus" || k === "mute" ? G : k === "move" || k === "regroup" || k === "retreat" ? L.length : F.length;
  return a;
}
function rtsCtxHud(L) {
  xt("rtBR").classList.toggle("army", L.length > 0);
  let C = xt("rtCtx"),
    w = zn.size === 1 && !L.length ? mt.works.find((q) => zn.has(q.id)) : null,
    base = !L.length && !w && mn >= 0 ? mt.bases[mn] : null;
  if (!L.length && !w && !base && !zn.size && tgCtxHud(C)) return;
  if (!L.length && !w && !base && !zn.size) {
    C.hidden = !0;
    RU.ctx = "";
    return;
  }
  C.hidden = !1;
  if (L.length) return rtsCtxArmy(C, L);
  if (base) return rtsCtxBase(C, base);
  if (w) return rtsCtxWork(C, w);
  rtsCtxSet(C, "z" + zn.size, `<h4>${zn.size} công trình</h4><div class="bt"><button data-c="tpl">Lưu thành mẫu xây</button><button data-c="pods">Vào khoang đổ bộ</button></div>`);
}
function rtsCtxSet(C, key, html) {
  if (RU.ctx === key) return !1;
  RU.ctx = key;
  C.innerHTML = html;
  return !0;
}
function rtsCtxArmy(C, L) {
  let A = rtsAble(L),
    n = L.length,
    F = L.filter((d) => d.type !== "tho_mo"),
    art = F.filter((d) => d.type === "phao" || d.type === "ten_lua").length,
    O = RTS_KEYS_ORD.filter((k) => A[k] > 0),
    mend = F.length > 0 && F.every((d) => d.type === "cong_binh"),
    san = F.some(sanCan),
    vao = F.some(sqhLa) ? (F.every((d) => !sqhLa(d) || d.sq) ? 2 : 1) : 0,
    key = (mend ? "m" : "a") + O.map((k) => k + (A[k] < n ? A[k] : "")).join() + "|" + (F.length ? 1 : 0) + "|" + art + (san ? "s" : "") + (vao ? "v" + vao : "");
  rtsCtxSet(
    C,
    key,
    `<div class="or">${O.map((k) => {
      let K = RTS_ORD[k],
        hk = k === "move" ? "chuột phải" : RTS_KB[k] !== void 0 ? rtsKeyName(RTS_KB[k]) : k === "focus" ? "chuột phải vào quái" : k === "escort" ? "chuột phải vào đồng đội" : "";
      return `<button data-o="${k}" title="${K.n}${hk ? ` (${hk})` : ""}: ${K.tip}${A[k] < n ? ` ${A[k]}/${n} đơn vị làm được.` : ""}" style="--c:${K.col}"><i>${K.ic}</i>${mend && k === "zone" ? "Khu sửa" : K.b}${A[k] < n ? `<em>${A[k]}/${n}</em>` : ""}</button>`;
    }).join("")}</div>` +
      (F.length
        ? /* có thêm nút sửa chữa hoặc nút đạn thì các nút chữ xuống hàng riêng cho khỏi tràn bảng */ `<div class="fo">${mend ? `<button data-c="mend" class="w me"></button>` : ""}${Object.entries(RTS_FORM)
            .map(([k, f]) => `<button data-f="${k}" title="Đội hình ${f.n.toLowerCase()}">${f.ic}</button>`)
            .join("")}${mend || art || san || vao ? `</div><div class="fo tx">` : ""}${vao ? `<button data-c="vao" class="w vo" title="${vao > 1 ? "Sĩ quan rời tổ, đứng riêng" : "Bấm rồi chọn một tổ: tổ đó bảo vệ sĩ quan và được cờ lệnh mạnh hơn"} (${rtsKeyName(RTS_KB.vao)})">⚑ ${vao > 1 ? "Rời tổ" : "Vào tổ"}</button>` : ""}${san ? `<button data-c="san" class="w sn">☠ Săn chỉ huy</button>` : ""}<button data-c="pods" class="w" title="Vào khoang đổ bộ (${rtsKeyName(RTS_KB.pods)})">Khoang</button><button data-c="fall" class="w fb">✚ Tự rút</button>${art ? `<button data-c="ammo" class="w am"></button>` : ""}</div>`
        : "")
  );
  /* trạng thái bật */
  let R = mt.rts,
    cur = {},
    fm = {};
  for (let d of F) {
    let q = d.rt && R && R.ord.find((o) => o.id === d.rt);
    q && (cur[q.k] = 1);
    d.mute && (cur.mute = (cur.mute || 0) + 1);
    fm[(R && R.fm[d.id]) || "hop"] = 1;
  }
  for (let b of C.querySelectorAll("[data-o]")) {
    b.classList.toggle("on", RU.aim?.k === b.dataset.o);
    b.classList.toggle("cur", !!cur[b.dataset.o]);
  }
  for (let b of C.querySelectorAll("[data-f]")) b.classList.toggle("on", !!fm[b.dataset.f]);
  let fb = C.querySelector(".fb");
  fb && fbHud(fb, F);
  let sn = C.querySelector(".sn");
  sn && sanHud(sn, F.filter(sanCan));
  let me = C.querySelector(".me");
  if (me) {
    let k = RTS_MEND[(R && R.ord.find((o) => F.some((d) => d.rt === o.id) && o.k === "zone")?.pri) || RU.mend || 0];
    campSet(me, k[0]);
    me.title = k[1] + " Bấm để đổi. Bấm Khu sửa rồi chọn chỗ để giao vùng: thợ chỉ chạy trong vùng đó, lệnh tay luôn được ưu tiên.";
  }
  let am = C.querySelector(".am");
  if (am) {
    let a = F.find((d) => d.type === "phao" || d.type === "ten_lua").ammo || "";
    campSet(am, r5.find((q) => q[0] === a)[1]);
    am.title = `${art} khẩu pháo, tên lửa đang chọn. Bấm để đổi loại đạn đã nghiên cứu.`;
  }
}
function rtsCtxBase(C, b) {
  let I = [0, 1, 2].map((r) => mt.incomeOf(r));
  rtsCtxSet(C, "b" + mn, `<h4>${b.name}</h4><p class="ln"></p><div class="bt"><button data-c="miners">Chọn mọi thợ mỏ</button><button data-p="cap">Nâng cấp</button></div>`);
  campSet(C.querySelector(".ln"), `Máu ${Math.ceil(b.hp)}/${b.max} · ${b.nw || 0} thợ khoan quanh đây<br>Mỗi giây về ${I.map((v, r) => `<span style="color:${pE[r]}">${Gm(+(v[0] + v[1]).toFixed(1))}</span>`).join(" · ")}`, "innerHTML");
}
/* một công trình: đang làm gì, và những nút thật sự có tác dụng với loại đó */
function rtsCtxWork(C, w) {
  let K = oe[w.type],
    B = [];
  if (w.type === "lo_cot") B.push(...lcBtns(w));
  if (w.type === "nha_linh") B.push([`barr`, w.on ? "Tạm dừng tạo lính" : "Chạy lại"], ["rally", "Điểm tập kết"]);
  if (w.type === "nha_titan") B.push(["titan", "Chọn Titan để lắp"]);
  if (w.type === "nha_khai_thac") B.push(["crew", "Chọn thợ của nhà máy"]);
  if (w.type === "nha_may") B.push(["army", "Nâng cấp toàn quân"]);
  if (w.type === "nghien_cuu") B.push(["ammo2", "Nghiên cứu đạn"]);
  if (w.type === "vien_cong_nghe") B.push(["lab", "Đề tài nghiên cứu"]);
  /* Trạm Sửa Chữa vá được mọi công trình; Thợ Sửa chữa quân, căn cứ, tường và Lô Cốt */
  if (w.hp < w.max && w.type !== "sua_chua") B.push(["fix", "Đặt Trạm Sửa cạnh đây"]);
  K.hide || B.push(["copy", "Đặt thêm một cái"]);
  B.push(["pods", "Vào khoang"]);
  rtsCtxSet(C, "w" + w.id + B.map((q) => q.join()).join(), `<h4>${K.name}</h4><p class="ln"></p><div class="bt">${B.map(([k, n]) => `<button data-c="${k}">${n}</button>`).join("")}</div>`);
  let pc = Math.round((w.hp / w.max) * 100),
    j = w.jobs && w.jobs[0],
    st =
      w.prog < 1
        ? `đang xây ${Math.floor(w.prog * 100)}%`
        : w.packing !== void 0
          ? "đang vào khoang"
          : w.type === "nha_linh"
            ? w.on
              ? w.wait || `lính kế tiếp sau ${Math.ceil(w.timer)} giây`
              : "đang tạm dừng"
            : w.type === "nha_khai_thac"
              ? `tổ ${w.crew || 0}/${w.crewMax || K.crew} thợ${(w.crew || 0) < (w.crewMax || K.crew) ? `, người kế tiếp sau ${Math.ceil(w.timer || K.make)} giây` : ", đủ người"}`
              : w.type === "nha_titan"
                ? j
                  ? `lắp ${ee[j.type].short} ${Math.floor((j.t / j.T) * 100)}%, còn ${Math.ceil(j.T - j.t)} giây` + (w.jobs.length > 1 ? ` · chờ ${w.jobs.length - 1}` : "")
                  : "đang rảnh"
                : w.type === "nha_may" && mt.job
                  ? `đang nâng cấp, còn ${Math.ceil(mt.job.dur - mt.job.t)} giây`
                  : w.type === "vien_cong_nghe" && mt.lab.length
                    ? `${ro[mt.lab[0].id].name}: còn ${Math.ceil(mt.lab[0].dur - mt.lab[0].t)} giây` + (mt.lab.length > 1 ? ` · chờ ${mt.lab.length - 1}` : "")
                    : w.type === "lo_cot"
                      ? `${mt.lcUsed(w)}/${K.slots} chỗ${mt.lcUsed(w) ? ": " + lcWho(w) : " · chọn bộ binh rồi bấm phải vào đây"}`
                    : w.wait || (K.range ? `tầm ${Math.round(mt.rangeAt(w.type, w.x, w.z))}` : "đang hoạt động");
  campSet(C.querySelector(".ln"), `Máu ${pc}% · ${st}` + (w.mods?.length ? `<br>Mô-đun: ${w.mods.map((m) => oe[m].short).join(", ")}` : ""), "innerHTML");
}
function rtsCtxClick(e) {
  let b = e.target.closest("button");
  if (!b) return;
  b.blur();
  if (b.dataset.o) return rtsOrdBtn(b.dataset.o, e.shiftKey);
  if (b.dataset.f) return rtsFormSet(b.dataset.f);
  if (b.dataset.p) return rtsPanel(b.dataset.p);
  let c = b.dataset.c,
    w = zn.size === 1 ? mt.works.find((q) => zn.has(q.id)) : null;
  if (tgAct(c)) return;
  if (c === "pods") return u5();
  if (c === "tpl") return tplSave();
  if (c === "fall") return fbToggle();
  if (c === "san") return sanToggle();
  if (c === "vao") return vaoToggle();
  if (c === "mend") {
    RU.mend = ((RU.mend || 0) + 1) % RTS_MEND.length;
    mt.rtsPri(Ne, RU.mend);
    return n1();
  }
  if (c === "miners") return rtsMiners(() => !0);
  if (c === "ammo") {
    let A = mt.defs.filter((d) => Ne.has(d.id) && (d.type === "phao" || d.type === "ten_lua")),
      L = r5.map((q) => q[0]).filter((q) => !q || mt.tech[q]),
      n = L[(L.indexOf(A[0]?.ammo || "") + 1) % L.length];
    if (L.length < 2) return Pe("Chưa nghiên cứu loại đạn nào khác. Mở bảng Nghiên cứu để mua.", !0, 2600);
    return xE(n, r5.find((q) => q[0] === n)[1]), n1();
  }
  if (!w) return;
  if (c === "barr") mt.barrOn(w.id), n1();
  else if (c === "rally") rtsAim("rally", { w: w.id });
  else if (c === "titan") tyOpen();
  else if (c === "crew") rtsMiners((d) => d.fac === w.id);
  else if (c === "army") hn.openLab("army");
  else if (c === "ammo2") rtsPanel("cap");
  else if (c === "lab") hn.openLab("boss");
  else if (c === "copy") kc("b:" + w.type);
  else if (c === "fix") kc("b:sua_chua");
}
function rtsMiners(f) {
  let L = mt.minerList().filter(f);
  if (!L.length) return Pe("Không còn thợ mỏ nào.", !0, 2e3);
  Ne.clear();
  zn.clear();
  Oe.clear();
  mn = -1;
  for (let d of L) Ne.add(d.id);
  n1();
}
function rtsFormSet(k) {
  let r = mt.rtsForm(Ne, k);
  r.ok ? Pe(`Đội hình ${RTS_FORM[k].n.toLowerCase()} cho ${r.n} đơn vị.`, !1, 1600) : Pe(r.why, !0, 2e3);
  n1();
}
/* ---------- cảnh báo ở cạnh phải: gộp theo sự việc và khu vực, bấm mới đổi camera ---------- */
var rtsAlN = 0;
function rtsAlert(key, ic, text, x, z, lv = 1, ttl = 12) {
  let now = performance.now(),
    a = RU.al.find((q) => q.key === key);
  if (a) {
    a.n++;
    a.t = now;
    a.text = text;
    a.lv = Math.max(a.lv, lv);
    x !== void 0 && ((a.x = x), (a.z = z));
  } else RU.al.unshift({ i: ++rtsAlN, key, ic, text, x, z, lv, n: 1, t: now, ttl });
  RU.al.length > 5 && RU.al.sort((p, q) => q.lv - p.lv || q.t - p.t) && (RU.al.length = 5);
}
function rtsAlHud() {
  let now = performance.now(),
    A = xt("rtAl");
  RU.al = RU.al.filter((a) => now - a.t < a.ttl * 1e3);
  campSet(
    A,
    RU.al
      .map((a) => `<button data-i="${a.i}" class="l${a.lv}"${a.x === void 0 ? " disabled" : ' title="Bấm để tới đó"'}><i>${a.ic}</i><span>${a.text}</span>${a.n > 1 ? `<b>×${a.n}</b>` : ""}</button>`)
      .join(""),
    "innerHTML"
  );
}
var rtsArea = (x, z) => (typeof frName === "function" && frName(x, z)) || bE(x, z)?.name || "";
/* sự kiện có vị trí thành cảnh báo bấm được thay cho dòng thông báo giữa màn hình. true: đã báo xong */
function rtsEv(s) {
  if (s.k === "attack") {
    let b = mt.bases[s.i];
    rtsAlert("at" + s.i, "⚠", `${s.name} đang bị đánh`, b.x, b.z, 3);
    yn.siren();
  } else if (s.k === "mineraid") {
    let m = mt.mines.find((q) => q.id === s.id);
    rtsAlert("mr" + s.id, "⛏", `Mỏ ${s.id}${kmAi(m?.pl)} sắp mất, còn ${s.s} giây`, m?.x, m?.z, 3);
    yn.siren();
  } else if (s.k === "minelost") {
    let m = mt.mines.find((q) => q.id === s.id),
      mat = oreSay(s.mat);
    rtsAlert("mr" + s.id, "⛏", `Mất mỏ ${s.id}${kmAi(s.pl)}${mat ? `, mất ${mat}` : ""}`, m?.x, m?.z, 3, 16);
    yn.siren();
  } else if (s.k === "down" && s.type === "tho_mo") rtsAlert("mn" + rtsArea(s.x, s.z), "☠", `Thợ mỏ bị giết · ${rtsArea(s.x, s.z)} · còn ${mt.minerList().length}`, s.x, s.z, 2);
  else if (s.k === "bdown") rtsAlert("bd" + rtsArea(s.x, s.z), "✖", `Mất ${oe[s.type].short} · ${rtsArea(s.x, s.z)}`, s.x, s.z, 2);
  else if (s.k === "mine") {
    let m = mt.mines.find((q) => q.id === s.id);
    rtsAlert("ms" + s.id, "⛏", `Đã chiếm mỏ ${s.id}${kmAi(s.pl)}${mt.noMiner() ? ", thiếu thợ" : ""}`, m?.x, m?.z, 0, 8);
  } else if (s.k === "mineset") {
    let m = mt.mines.find((q) => q.id === s.id);
    rtsAlert("ms" + s.id, "⛏", `Mỏ ${s.id} bắt đầu ra quặng`, m?.x, m?.z, 0, 7);
  } else if (s.k === "built") {
    let w = [...mt.works].reverse().find((q) => q.type === s.type && q.prog >= 1);
    rtsAlert("bu" + s.type, "⚒", `${oe[s.type].short} xây xong`, w?.x, w?.z, 0, 6);
  } else if (s.k === "den" && !mt.camp) {
    /* hệ quả của việc phá ổ, theo đúng luật ra quân ở launchWave: đợt chưa chốt mất cửa này và mất phần quân ổ tiếp thêm */
    let n = mt.mons.filter((m) => m.den && m.hp > 0).length,
      late = mt.queue.some((e) => e.den === s.id),
      o = mt.data.tt ? (Ow * 9) / mt.data.dens.length : Ow,
      bit = denCua(s.id),
      nx = mt.wave < mt.total && mt.wave > 0 ? ` · từ đợt ${mt.wave + 1} bớt ${Math.max(1, Math.round((100 * o) / (1 + o * (n + 1))))}% quân` : "";
    rtsAlert("dn" + s.id, "◆", `Phá ổ ${s.id}, còn ${n} ổ${bit ? ` · đã bịt ${bit}` : ""}${nx}${late ? " · quái đã chốt đợt này phải ra từ " + (bit ? "cửa khác" : mt.data.tt ? "miệng cửa" : "rìa đông") : ""}`, s.x, s.z, 0, 14);
    return !1;
  } else if (s.k === "lgdrop") {
    s.ros && rtsAlert("lg" + s.ros, "↻", `Bù quân đoàn ${s.ros}: ${ee[s.type].short}`, s.x, s.z, 0, 7);
  } else if (s.k === "lgoff") {
    rtsAlert("lo" + s.ros, "↻", `Quân đoàn ${s.ros} đổi quân: đã tắt tự bổ sung`, void 0, void 0, 1, 10);
  } else if (s.k === "rts") {
    let n = RTS_ORD[s.ord]?.s || "Lệnh";
    rtsAlert("or" + s.ord + s.why, s.t === "skip" ? "↷" : "✓", `${n}: ${s.why}`, s.x, s.z, s.t === "skip" ? 1 : 0, 8);
  } else return !1;
  return !0;
}
/* bảng hướng dẫn chiến dịch: mới vào đợt thì mở đủ, sau 14 giây thu còn tên đợt và việc cần làm; bấm vào tiêu đề để mở hoặc thu */
function rtsGuide(o) {
  let C = mt.camp;
  if (!C) return;
  let k = C.mi + ":" + C.wi;
  if (RU.gd !== k) {
    RU.gd = k;
    RU.gdT = performance.now() + 14e3;
    RU.gdOpen = null;
  }
  let h = o.querySelector("header");
  h.onclick ||= () => ((RU.gdOpen = o.classList.contains("mini")), rtsGuide(o));
  let mini = RU.gdOpen === null ? performance.now() > RU.gdT : !RU.gdOpen;
  o.classList.toggle("mini", mini);
}
/* Cài đặt: quái đặc biệt của Thử thách bắt đầu từ đợt nào (config/rts-config.js) */
xt("spWave").value = String(rtsSpWave());
xt("spWave").onchange = (e) => {
  try {
    localStorage.setItem("tdtt_dacbiet", e.target.value);
  } catch {}
};
/* công tắc góc nhìn: phối cảnh hoặc thẳng (render/camera-rig.js) */
for (let id of ["goc", "goc2"]) {
  let e = xt(id);
  e.value = GOC.on ? "phoi" : "thang";
  e.onchange = () => (gocDat(e.value === "phoi"), e.blur());
}
for (let id of ["bong", "bong2"]) {
  let e = xt(id);
  e.value = BONG.on ? "bat" : "tat";
  e.onchange = () => (bongDat(e.value === "bat"), e.blur());
}
/* màu sơn của quân ta (render/mau-quan.js) */
for (let id of ["mauquan", "mauquan2"]) {
  let e = xt(id);
  e.value = MQ.id;
  e.onchange = () => (mqChon(e.value), e.blur());
}
/* công tắc bố cục: ở Cài đặt ngoài sảnh và ở bảng ⚙ (Đồ họa) trong trận */
for (let id of ["bocuc", "bocuc2"]) {
  let e = xt(id);
  e.value = RU.on ? "rts" : "co_dien";
  e.onchange = () => (rtsSet(e.value === "rts"), e.blur());
}
/* đang ở Cổ điển trên máy có chuột: một nút ngay trong trận để về RTS */
if (xt("rtsBat")) {
  xt("rtsBat").hidden = RU.on || !RTS_CHUOT;
  xt("rtsBat").onclick = () => rtsSet(!0);
}
