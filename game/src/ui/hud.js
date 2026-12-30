/**
 * Giao diện trong trận: thanh tài nguyên, tab, danh sách căn cứ, thông tin chọn, gợi ý, rải thảm, gói căn cứ.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var pE = ["#cdd8f5", "#ff86b4", "#6affb0"];
var id = (s) =>
  s
    .map((t, e) => (t ? `<span style="color:${pE[e]}">${t}</span>` : ""))
    .filter(Boolean)
    .join("·");
/* giá trên thẻ quân: cả ba số đều từ một nghìn trở lên (Titan T-35) thì ghi gọn 4k·3k·2,6k; giá dài thì chữ khít hơn để không tràn mép thẻ */
var idK = (s) => (s.every((t) => t >= 1e3) ? s.map((t, e) => `<span style="color:${pE[e]}">${Gm(t / 1e3)}k</span>`).join("·") : id(s));
var idCard = (s) => `<small${s.some((t) => t < 1e3) && s.filter(Boolean).join("·").length > 10 ? ' class="dai"' : ""}>${idK(s)}</small>`;
var jy = (s) => s.replace(/^(Key|Digit)/, "").replace("Minus", "-").replace("Equal", "=").replace("BracketLeft", "[").replace("BracketRight", "]").replace("Comma", ",").replace("Period", ".");
/* trên thẻ quân: số người của một lần thả, và số chỗ quân cả lần thả chiếm trong giới hạn */
var theSo = (r) => (ee[r].squad > 1 ? `<u class="sqn">×${ee[r].squad}</u>` : "") + `<u class="scho" title="Chiếm ${choL(r)} chỗ quân${ee[r].squad > 1 ? `, mỗi người ${choT(r)} chỗ` : ""}">${choL(r)} chỗ</u>`;
var r5 = [
  ["", "Đạn thường"],
  ["chay", "Đạn cháy"],
  ["hat_nhan", "Đạn hạt nhân"],
];
var mE = "quan";
var o5 = (s) => (oe[s].shield || s === "vien_cong_nghe" ? "che" : "xay");
function ua(s) {
  mE = s;
  for (let t of xt("bar").querySelectorAll("[data-tab]")) t.hidden = t.dataset.tab !== s;
  for (let t of xt("tabs").children) t.classList.toggle("on", t.dataset.v === s);
  xt("bar").scrollLeft = 0;
}
/* nhóm binh chủng ở ô chọn quân */
var UGRP = [
  ["Bộ binh", ["xa_thu", "ban_tia", "ong_phong", "cong_binh", "phao_thu", "chinh_uy"]],
  ["Siêu chiến binh", ["praetor", "inferno", "atlas", "si_quan"]],
  ["Thiết giáp", ["xe_tang", "phun_lua", "phong_khong"]],
  ["Không quân", ["typhon", "zephyr"]],
  ["Pháo binh", ["phao", "ten_lua", "cong_thanh"]],
  ["Titan", ["titan", "titan36"]],
];
function a5() {
  let s = xt("bar");
  s.textContent = "";
  let t = document.createElement("div");
  ((t.id = "tabs"), s.append(t));
  let e = document.createElement("div");
  e.id = "acts";
  for (let [r, o] of [
    ["quan", "Quân"],
    ["xay", "Công trình"],
    ["che", "Bảo hộ"],
    ["cap", "Nâng cấp"],
  ]) {
    let a = document.createElement("button");
    ((a.textContent = o),
      (a.dataset.v = r),
      (a.onclick = () => {
        (ua(r), a.blur());
      }),
      t.append(a));
  }
  let n = (r, o, a, c, l) => {
    let u = document.createElement("button");
    ((u.id = r),
      (u.innerHTML = o),
      c && (u.dataset.tab = c),
      l && (u.className = l),
      (u.onclick = () => {
        (a(), u.blur());
      }),
      (c ? s : e).append(u));
  };
  /* thẻ quân chia theo binh chủng; nhãn nhóm cùng tab "quan" nên ẩn/hiện theo tab */
  let seen = new Set();
  for (let [label, keys] of UGRP) {
    let lb = document.createElement("div");
    ((lb.className = "ugrp"), (lb.dataset.tab = "quan"), (lb.textContent = label), s.append(lb));
    let any = !1;
    for (let r of keys) {
      let o = ee[r];
      if (!o || o.hide) continue;
      any = !0;
      seen.add(r);
      n("d_" + r, `<kbd>${jy(o.code)}</kbd><img src="${Ac[r]}" alt="">${theSo(r)}<b>${o.short}</b>${idCard(o.cost)}`, () => kc(r), "quan", "unit");
    }
    if (!any) {
      let e0 = document.createElement("div");
      ((e0.className = "ugrp-empty"), (e0.dataset.tab = "quan"), (e0.textContent = "Chưa có đơn vị"), s.append(e0));
    }
  }
  let rest = Object.keys(ee).filter((r) => !ee[r].hide && !seen.has(r));
  if (rest.length) {
    let lb = document.createElement("div");
    ((lb.className = "ugrp"), (lb.dataset.tab = "quan"), (lb.textContent = "Khác"), s.append(lb));
    for (let r of rest) {
      let o = ee[r];
      n("d_" + r, `<kbd>${jy(o.code)}</kbd><img src="${Ac[r]}" alt="">${theSo(r)}<b>${o.short}</b>${idCard(o.cost)}`, () => kc(r), "quan", "unit");
    }
  }
  for (let [r, o] of Object.entries(oe))
    o.hide ||
    n(
      "w_" + r,
      `<kbd>${jy(o.code)}</kbd><img src="${Ac[r]}" alt=""><b>${o.short}</b>${idCard(giaCT(r))}<i></i>`,
      () => kc("b:" + r),
      o5(r),
      "unit"
    );
  n(
    "labBtn",
    "<kbd>T</kbd><b>Bảng nghiên cứu</b><small>30 đề tài, hậu cần</small>",
    () => hn.openLab(),
    "cap",
    "up"
  );
  let i = `<span class="for">${["phao", "ten_lua"].map((r) => `<span><img src="${e5(r)}" alt="">${ee[r].short}</span>`).join("")}</span>`;
  for (let r of [...Object.keys(zs), ...Object.keys(Mr)])
    n("u_" + r, (Mr[r] ? i : "") + "<b></b><small></small>", () => gE(r), "cap", "up");
  for (let [r, o] of r5)
    n("a_" + r, `${i}<b>Nạp ${o.toLowerCase()}</b><small></small>`, () => xE(r, o), "cap", "up");
  (n("strike", '<kbd>F</kbd>Pháo kích<small id="stk"></small>', () => kc(cmdKey()), "", "act"),
    n("carpet", '<kbd>8</kbd>Rải thảm<small id="crp"></small>', () => carpetGo(), "", "act"),
    n("clear", '<kbd>Esc</kbd>Bỏ chọn<small id="seln">0 quân</small>', xo, "", "act"),
    s.append(e),
    (s.onwheel = (r) => {
      Math.abs(r.deltaY) > Math.abs(r.deltaX) && (s.scrollLeft += r.deltaY);
    }),
    ua("quan"));
  RU.live && rtsDock();
}
function gE(s) {
  let t = mt.upgrade(s);
  t && Pe(t, !0, 2500);
}
function xE(s, t) {
  let e = mt.defs.filter((i) => Ne.has(i.id) && (i.type === "phao" || i.type === "ten_lua")).length,
    n = mt.setWarhead(Ne, s);
  Pe(
    n ||
      (e
        ? `${e} khẩu đang chọn chuyển sang ${t.toLowerCase()}`
        : `Toàn bộ pháo và xe tên lửa chuyển sang ${t.toLowerCase()}`),
    !!n,
    2500
  );
}
function ad(s, t) {
  (pe?.userCam(), pe?.note("jump"), sl(s, t));
}
/* nhảy nhanh: 0 căn cứ, 1 mỏ phụ đang giữ (mỏ đang bị đánh trước, rồi lần lượt), 2 thợ mỏ (người đang gặp quái trước, rồi lần lượt) */
var supAt = [0, 0, 0];
var supT = -1e9;
/* mỏ đang gặp nguy tới đâu: 2 = chỉ còn quái ở đó, 1 = đang giành nhau, 0 = yên */
var raidOf = (m) => (m.held && m.ne > 0 ? (m.nf ? 1 : 2) : 0);
function supJump(k) {
  let now = performance.now(),
    L =
      k === 0
        ? mt.bases.slice(0, 1)
        : k === 1
          ? mt.mines.filter((m) => (m.held && kmCua(mt, m)) || (!m.held && m.cap > 0)).sort((a, b) => raidOf(b) - raidOf(a))
          : mt.minerList().sort((a, b) => (b.mj === "flee") - (a.mj === "flee") || a.id - b.id),
    hot = L[0] && (k === 1 ? raidOf(L[0]) > 0 : k === 2 && L[0].mj === "flee");
  /* đang có chỗ gặp nguy: lần bấm đầu tới thẳng chỗ đó */
  hot && now - supT > 4e3 && (supAt[k] = 0);
  supT = now;
  let p = L[supAt[k]++ % Math.max(1, L.length)];
  if (!p) return Pe(k === 1 ? "Chưa giữ mỏ phụ nào. Đưa quân tới đứng cạnh máy khoan cam để chiếm." : "Không còn thợ mỏ nào. Xây Nhà Máy Khai Thác (phím U) để có thợ mới.", !0, 3500);
  /* căn cứ nằm ở một phần tư bên trái màn hình để thấy phía quái tới; mỏ và thợ thì gần giữa */
  let f = Ge / (k ? 16 : 4) / vt.zoom;
  ad(p.x + f * CRx, p.z + f * CRz);
}
function c5() {
  atlas30.reset();
  let s = xt("bases");
  ((s.textContent = ""),
    mt.bases.forEach((t, e) => {
      let n = document.createElement("button");
      ((n.id = "b" + e),
        (n.innerHTML = `<span style="color:${t.color}">${t.name}</span><b></b>`),
        (n.onclick = () => {
          (ad(t.x + (Ge / 4 / vt.zoom) * CRx, t.z + (Ge / 4 / vt.zoom) * CRz), n.blur());
        }),
        s.append(n));
    }));
  /* ba thứ phải giữ: căn cứ, mỏ, thợ */
  if (mt.sup)
    for (let [k, id, name, tip] of [
      [1, "bMine", "Mỏ phụ", "Mỏ phụ đang giữ. Bấm (hoặc phím 2) để xem lần lượt từng mỏ."],
      [2, "bWork", "Thợ mỏ", "Thợ mỏ còn sống. Bấm (hoặc phím 3) để xem người đang gặp quái."],
    ]) {
      let n = document.createElement("button");
      ((n.id = id), (n.className = "sup-" + k), (n.onpointerenter = () => (n.title = rtsSay(tip))), (n.innerHTML = `<span>${name}</span><b></b>`), (n.onclick = () => (supJump(k), n.blur())), s.append(n));
    }
  /* thẻ đang chờ chọn hoặc đang có tác dụng (ui/cards-ui.js) */
  if (mt.free) {
    let n = document.createElement("button");
    ((n.id = "cardBtn"), (n.hidden = !0), (n.onclick = () => (n.blur(), mt.card && mt.card.ask && !oi && cardOpen())), s.append(n));
    CDU.s = "-";
  }
}
/* số mỏ và số thợ ở cột trái; thợ đang chạy trốn hoặc mỏ có quái thì nháy đỏ */
function supChips() {
  let a = xt("bMine"),
    b = xt("bWork");
  if (!a || !b) return;
  let L = mt.minerList(),
    M = mt.mines.filter((m) => m.held && kmCua(mt, m)),
    dig = L.filter((d) => d.wk).length,
    flee = L.filter((d) => d.mj === "flee").length;
  campSet(a.querySelector("b"), mt.dd ? `${M.length} · đội ${mt.mines.reduce((n, m) => n + (m.held ? 1 : 0), 0)}` : `${M.length}/${mineTotal()}`);
  campSet(b.querySelector("b"), dig < L.length ? `${dig}/${L.length}` : String(L.length));
  b.title = `${L.length} thợ còn sống, ${dig} đang khoan${flee ? `, ${flee} đang chạy trốn quái` : ""}. Bấm (hoặc phím 3) để xem.`;
  a.classList.toggle("hit", M.some((m) => m.ne) || mt.goals.some((g) => g.m > 0 && g.mine && g.mine.held && kmCua(mt, g.mine)));
  b.classList.toggle("hit", flee > 0);
  b.querySelector("b").className = L.length < 4 ? "low" : L.length < MNK.start ? "mid" : "";
}
var h5 = {
  deployed: "đang khai thác",
  packing: "đang gập",
  moving: "đang di chuyển",
  flying: "đang bay",
  deploying: "đang dựng",
  idle: "đứng chờ, không khai thác",
};
function yE(s) {
  return h5[s.state];
}
/* dòng thu nhập của một loại quặng: tổng mỗi giây, bên dưới là phần đang về từ mỏ phụ. Tổng tụt từ 12% trở lên (mất mỏ, thợ bỏ chạy) thì nháy đỏ */
var RATE = [0, 1, 2].map(() => ({ v: 0, t: 0, until: 0, g: null }));
function rateHud(h) {
  let [b, m] = mt.incomeOf(h),
    d = b + m,
    R = RATE[h],
    now = performance.now(),
    e = xt("m" + h),
    f = xt("s" + h);
  if (R.g !== mt) Object.assign(R, { g: mt, v: d, t: now, until: 0 });
  /* so với mức cách đây tối đa 4 giây, để thợ đổi ca khoan không làm số nháy oan */
  if (d < R.v * 0.88 && d < R.v - 0.05) (R.until = now + 3500), (R.v = d), (R.t = now);
  else if (d > R.v || now - R.t > 4e3) (R.v = d), (R.t = now);
  let rot = now < R.until;
  campSet(e, d > 0 ? `${rot ? "▼ " : ""}+${Gm(d)}/s` : "ngừng");
  e.style.color = "";
  e.className = rot || !(d > 0) ? "rot" : m > 0 || !mt.mnOn ? "" : "it";
  let held = mt.mines.some((q) => q.held && kmCua(mt, q));
  f.hidden = !(mt.mnOn || mt.camp) || !mineTotal();
  campSet(f, m > 0 ? `từ mỏ +${Gm(m)}` : held ? "mỏ chưa có thợ" : "chưa giữ mỏ");
  f.style.color = m > 0 ? "#7fdcc0" : "#ffb43a";
}
/* số mỏ có thể giữ trong trận này */
function mineTotal() {
  return mt.mines.reduce((n, m) => n + (m.relic ? 0 : 1), 0);
}
function n1() {
  tgHud();
  ttHud();
  tyHud();
  cardHud();
  for (let h = 0; h < 3; h++) {
    xt("r" + h).textContent = Math.floor(mt.res[h]);
    rateHud(h);
  }
  let s = Math.max(0, Math.ceil(mt.timeToWave)),
    t = `${(s / 60) | 0}:${String(s % 60).padStart(2, "0")}`,
    e = mt.wave >= mt.total;
  /* chiến dịch có chữ riêng (campTop). Mỗi ô chỉ một nơi ghi: hai nơi thay nhau ghi thì thanh sẽ chớp liên tục */
  if (mt.camp) campTop();
  else {
    let n = !pe && (mt.dd ? mt.dd.diff0 : mt.diff) > 1;
    campSet(
      xt("wt"),
      (n ? "Châu Á · " : "") +
        (pe
          ? pe.step?.keep
            ? mt.wave > 5
              ? "Đợt tập"
              : `Đợt tập · ${t}`
            : "Sân tập"
          : e
            ? `Đợt cuối ${mt.wave}/${mt.total}`
            : `Đợt ${mt.wave + 1}/${mt.total} · ${t}`)
    );
    xt("wt").classList.toggle("asia", n);
    campSet(
      xt("wi"),
      `quái: ${mt.foes() + mt.queue.length} · ổ còn: ${mt.mons.filter((h) => h.den).length}/${(mt.data.dens || []).length}` + (mt.lostMines ? ` · mất mỏ: ${mt.lostMines} lần` : "")
    );
    campSet(xt("call"), "Gọi đợt ngay");
    let i = pe ? !!pe.step?.keep && mt.wave <= 5 : !e;
    (xt("wave").classList.toggle("warn", i && s <= 60), (xt("call").disabled = !i));
  }
  sbHud();
  for (let h of Object.keys(ee)) {
    let p = xt("d_" + h);
    if (!p) continue;
    if (tyIs(h) && !mt.sandbox) {
      titanCard(p, h);
      continue;
    }
    ((p.disabled = !!mt.canDrop(h)), p.classList.toggle("on", Te === h), (p.title = mt.canDrop(h)));
    /* chiến dịch: loại còn suất miễn phí thì ghi thẳng trên thẻ */
    let q = campFree(h);
    (p.classList.toggle("free", q > 0), campSet(p.querySelector("small"), q ? `<span>miễn phí ×${q}</span>` : idK(ee[h].cost), "innerHTML"));
  }
  for (let [h, p] of Object.entries(oe)) {
    if (p.hide) continue;
    let d = xt("w_" + h),
      f = mt.canBuild(h),
      x = mt.waiting(h);
    ((d.disabled = !!f),
      d.classList.toggle("on", Te === "b:" + h),
      (d.title =
        f ||
        (x
          ? `${p.name}: ${x} khoang đang chờ, đặt xuống là bay tới, không tốn tài nguyên`
          : p.name)),
      (d.querySelector("i").textContent = `${mt.count(h)}/${ctMax(mt, h)}`));
    let q = campFree(h);
    d.classList.toggle("free", q > 0);
    let g = q ? `<span>miễn phí ×${q}</span>` : x ? `<span style="color:#7dffb0">${x} khoang · 0</span>` : id(giaCT(h)),
      m = d.querySelector("small");
    m.dataset.v !== g && ((m.dataset.v = g), (m.innerHTML = g));
  }
  for (let h of [...Object.keys(zs), ...Object.keys(Mr)]) {
    let p = xt("u_" + h),
      d = mt.upgradeInfo(h),
      f = d.level >= d.max;
    ((p.disabled = !!d.why),
      (p.title = d.why || d.name),
      (p.querySelector("b").textContent = zs[h] ? `${d.name} ${d.level}/${d.max}` : d.name),
      (p.querySelector("small").innerHTML = f
        ? zs[h]
          ? "đã tối đa"
          : "đã mở khóa"
        : d.why.startsWith("Cần")
          ? `cần ${zs[h] ? "NM Quân Sự" : "NC Tên Lửa"}`
          : id(d.cost)));
  }
  let r = mt.defs.filter((h) => Ne.has(h.id) && (h.type === "phao" || h.type === "ten_lua"));
  for (let [h] of r5) {
    let p = xt("a_" + h);
    ((p.disabled = !!h && !mt.tech[h]),
      p.classList.toggle("on", r.length ? r.every((d) => d.ammo === h) : mt.warhead === h),
      (p.querySelector("small").textContent =
        h && !mt.tech[h]
          ? "chưa nghiên cứu"
          : r.length
            ? `${r.length} khẩu đang chọn`
            : "mọi pháo, tên lửa"));
  }
  let o = mt.strike;
  xt("strike").dataset.cmd !== String(mt.cmd) && cmdHudInit();
  mt.cmd === "construction"
    ? ((xt("stk").textContent = mt.tiaCd > 0 ? `hồi ${Math.ceil(mt.tiaCd)}s` : "sẵn sàng"),
      (xt("strike").disabled = mt.tiaCd > 0),
      xt("strike").classList.toggle("on", Te === "tia"),
      xt("strike").classList.toggle("nhanh", ctNhanh(mt)))
    : mt.cmd === "infantry"
    ? ((xt("stk").textContent = mt.rainCd > 0 ? `hồi ${Math.ceil(mt.rainCd)}s` : "sẵn sàng"),
      (xt("strike").disabled = mt.rainCd > 0),
      xt("strike").classList.toggle("on", Te === "rain"))
    : ((xt("stk").textContent =
        `${o.charges}/${ao}` + (o.charges < ao ? ` · ${RU.live ? "" : "hồi "}${Math.ceil(Mm - o.t)}s` : RU.live ? " lượt" : " · sẵn sàng")),
      (xt("strike").disabled = o.charges < 1),
      xt("strike").classList.toggle("on", Te === "strike"));
  {
    let q = mt.carpet;
    ((xt("crp").textContent = q.run
      ? "đang rải bom"
      : q.charges
        ? camp2On(mt)
          ? "1 lần mỗi màn"
          : RU.live
            ? "1/1 lượt"
            : "1/1 · sẵn sàng"
        : camp2On(mt)
          ? "đã dùng"
          : `${RU.live ? "" : "0/1 · "}hồi ${Math.ceil(180 - q.t)}s`),
      (xt("carpet").disabled = !q.charges || !!q.run));
  }
  for (let h of zn) mt.works.some((p) => p.id === h) || zn.delete(h);
  for (let h of Oe) mt.stored.some((p) => p.id === h) || Oe.delete(h);
  let a = mt.defs.filter((h) => Ne.has(h.id)).length;
  xt("seln").textContent =
    mn >= 0
      ? `căn cứ ${mt.bases[mn].name}`
      : Oe.size
        ? `${Oe.size} khoang`
        : zn.size
          ? `${a} quân · ${zn.size} nhà`
          : `${a} quân`;
  let c = (a >= 2 || zn.size) && xt("packBox").hidden,
    l = xt("packHint");
  if (((l.hidden = RU.live || !(c || Oe.size)), !l.hidden)) {
    ((l.textContent = Oe.size
      ? `${Oe.size} khoang đã chọn: bấm chỗ đất trống để phóng tới`
      : mt.packCd > 0
        ? `Khoang đang nạp lại: ${Math.ceil(mt.packCd)}s`
        : "Vào khoang đổ bộ (phím cách)"),
      (l.disabled = !Oe.size && mt.packCd > 0),
      l.classList.toggle("info", !!Oe.size));
    let h = Math.round(innerHeight - xt("bar").getBoundingClientRect().top) + 8 + "px";
    l.style.bottom !== h && (l.style.bottom = h);
  }
  xt("packBox").hidden || f5();
  let u = Math.round(xt("top").getBoundingClientRect().bottom) + 3 + "px";
  (xt("bases").style.top !== u && (xt("bases").style.top = u),
    mt.bases.forEach((h, p) => {
      let d = xt("b" + p),
        f = d.querySelector("b"),
        x = h.hp > 0 ? Math.max(1, Math.floor((h.hp / h.max) * 100)) : 0;
      ((f.textContent = x + "%"),
        (f.className = x <= 30 ? "low" : x <= 60 ? "mid" : ""),
        (d.title = `${p + 1} · ${h.name}: ${yE(h)}` + (mt.sup ? ` · ${Math.ceil(h.hp)}/${h.max} máu · ${h.nw || 0} thợ đang khoan quanh căn cứ` : "")),
        d.classList.toggle("hit", h.alarm > 0),
        d.classList.toggle("on", mn === p));
    }),
    supChips(),
    (!RU.live || RU.more) ? ME() : (xt("info").hidden = !0),
    hn.update(),
    (xt("nd").textContent = mt.cmd ? `${mt.armyCount()}/${dcOf(mt)}` + ((q_) => (q_ ? ` · +${q_} viện quân` : ""))(mt.rainCount()) : `${mt.defs.length}/${dcOf(mt)}`),
    (xt("nhi").textContent = vt.stats.hi),
    (xt("nlo").textContent = vt.stats.lo));
  sqSelFix();
  RU.live && (rtsHud(), planHud());
}
var Pr = !1;
var Ci = null;
var nl = (s) => (s > 1 ? `+${Math.round((s - 1) * 100)}%` : "như thường");
var l5 = { G: "⬢", U: "◌", P: "⚒", H: "▲", K: "◎", L: "═", A: "☣", B: "≋", D: "▭", R: "▦", X: "✦", N: "✸", M: "⛏" };
var sd = {
  P: "#ffd070",
  H: "#ffe066",
  K: "#5fb8ff",
  L: "#ffb45a",
  A: "#7dff5a",
  B: "#d0a070",
  D: "#cfd8f5",
  R: "#e6e6f5",
  X: "#9fe8ff",
  N: "#ff5d9a",
  M: "#60f0d0",
  G: "#ff5d6a",
  U: "#d58cff",
};
function bE(s, t) {
  return ue.marks.find((e) => Math.hypot(e.x - s, e.z - t) < e.r);
}
/* một mỏ phụ: đang về bao nhiêu, mất mỏ thì mất gì; mỏ chưa chiếm thì cho biết đủ thợ sẽ về bao nhiêu */
function mineTip(id) {
  let m = mt.mines.find((q) => q.id === id);
  if (!m) return "Mỏ này không dùng trong trận.";
  let rate = (k) => [0, 1, 2].map((r) => `${Gm(zx[r] * k * mt.digSpeed)} ${co[r]}`).join(" · ");
  if (!m.held) return `Chiếm được và đủ ${MNK.perMine} thợ thì mỗi giây về ${rate(mt.mineOut({ drill: MNK.perMine, giau: m.giau }))}.`;
  return (m.on && mt.mineOut(m) > 0 ? `Mỗi giây về ${rate(mt.mineOut(m))}.` : "Chưa có thợ khoan nên chưa ra quặng.") + (oreSay(m.kho) ? `<br>Mất mỏ là mất luôn ${oreSay(m.kho)} đang chứa ở đây.` : "");
}
function vE(s, t) {
  let e = mt.map,
    n = e.codeAt(s, t),
    i = ui[n],
    r = mt.level(s, t),
    o = rc[r],
    a = [`<b>${i.name}</b>${r ? ` · cao cấp ${r}` : ""}`];
  r && a.push(`Tầm nhìn ${nl(o.vision)}, tầm bắn ${nl(o.range)}`);
  let c = mt.defs.filter((u) => Ne.has(u.id));
  if (
    (i.walk &&
      a.push(
        `Tốc độ đi ${Math.round(e.slow(s, t) * 100)}%${mt.terrain.dent(s, t) < -1 ? " (hố đạn)" : ""}`
      ),
    c.length)
  ) {
    /* máy bay bay qua mọi địa hình nên không tính vào "không đứng được" */
    let u = c.filter((h) => !ee[h.type].aircraft && !e.ok(s, t, h.cls));
    a.push(
      c.every((h) => ee[h.type].aircraft)
        ? '<span class="ok">Máy bay đang chọn bay tới được</span>'
        : u.length
        ? `<span class="no">${u.length}/${c.length} quân đang chọn không đứng được ở đây</span>`
        : '<span class="ok">Quân đang chọn đi được</span>'
    );
  }
  (a.push(i.build ? "Xây được (nếu nền đủ rộng, phẳng)" : "Không xây được"),
    i.acid && a.push(`<span class="no">Nguy hiểm: −${i.acid * 100}% máu tối đa mỗi giây</span>`),
    a.push(`<i>${i.note}</i>`));
  let l = bE(s, t),
    dn = mt.mons.find((m) => m.den && m.hp > 0 && (!mt.needSight || m.known) && Math.hypot(m.x - s, m.z - t) < m.r + 3);
  dn && a.unshift(`<b style="color:#ff8ab8">Ổ quái ${dn.den}</b> · máu ${Math.ceil(dn.hp)}/${dn.max}<br>${c.length ? '<span class="ok">Bấm để cả đội dồn hỏa lực vào ổ</span>' : "Chọn quân rồi bấm vào ổ để đánh"}`);
  return (
    l &&
      a.push(
        `<span style="color:${sd[l.kind]}">${l5[l.kind]} ${l.id} ${l.name}</span><br><i>${l.kind === "M" ? mineTip(l.id) : l.note}</i>`
      ),
    a.join("<br>")
  );
}
function _E() {
  let s = xt("tip"),
    t = null,
    e = null;
  if (
    (Rn &&
      !oi &&
      (Ci && performance.now() < Ci.until
        ? ([t, e] = [Ci.x, Ci.y])
        : rd && !Te && !tn && (Pr || performance.now() - rd > 450) && ([t, e] = Fs)),
    t === null)
  ) {
    s.hidden = !0;
    return;
  }
  let [n, i] = vt.toGround(t, e);
  if (n < 0 || i < 0 || n >= ue.w || i >= ue.h) {
    s.hidden = !0;
    return;
  }
  ((s.innerHTML = vE(n, i)), (s.hidden = !1));
  let r = s.offsetWidth,
    o = s.offsetHeight,
    a = xt("bar").getBoundingClientRect().top || pi,
    c = xt("mini").getBoundingClientRect(),
    l = Math.max(4, Math.min(a - o - 4, e + 16)),
    u = t + 18 + r > Ge ? t - r - 14 : t + 18;
  (u + r > c.left && l + o > c.top && (u = Math.min(t - r - 14, c.left - r - 4)),
    (s.style.left = Math.max(4, u) + "px"),
    (s.style.top = l + "px"));
}
function ME() {
  let s = xt("info"),
    t = mt.defs.filter((x) => Ne.has(x.id));
  if (!t.length) {
    s.hidden = !0;
    return;
  }
  let e = t[0],
    n = ee[e.type],
    i = mt.map,
    r = i.codeAt(e.x, e.z),
    o = mt.level(e.x, e.z),
    a = i.slow(e.x, e.z),
    c = n.speed * mt.mul(e.type, "spd"),
    l = mt.rangeOf(e),
    u = e.type === "tho_mo" ? 0 : n.range,
    h = [];
  (e.march && h.push('<span class="ok">hành quân: đi nhanh gấp 2,2 khi không có quái gần</span>'),
    o && h.push(`cao điểm cấp ${o}`),
    r === 3 && h.push("lội bùn"),
    r === 6 && h.push('<span class="no">đang dính axit</span>'),
    r === 4 && h.push("trong rừng tinh thể (nhìn −30%)"),
    r === 10 && n.inf && h.push("nấp tường đổ (−20% đạn thẳng)"),
    mt.terrain.dent(e.x, e.z) < -1 && h.push("dưới hố đạn"),
    e.rad && h.push('<span class="no">nhiễm xạ</span>'),
    (s.innerHTML =
      `<b>${n.name || n.short}</b>${t.length > 1 ? ` <small>+${t.length - 1} quân khác</small>` : ""}<br>${sqInfo(e)}Máu ${Math.ceil(e.hp)}/${Math.round(e.max)}<br>Tốc độ ${(c * a).toFixed(1)}${a < 1 ? ` <small>(gốc ${c.toFixed(1)} × ${Math.round(a * 100)}%)</small>` : ""}<br>` +
      (u
        ? `Tầm bắn ${Math.round(l)}${l > u ? ` <small>(gốc ${u} ${nl(l / u)})</small>` : ""}${n.minRange ? ` · mù gần ${n.minRange}` : ""}<br>`
        : "") +
      `Tầm nhìn ${Math.round(mt.sightAt(e.type, e.x, e.z))}<br><i>${h.join(" · ") || "đất bằng, không có hiệu ứng"}</i>` + (e.type === "tho_mo" ? `<br><span class="ok">Việc: ${mt.mnSay(e)}</span>` : "") +
      (!RU.live && t.some(fbCan) ? `<br><button data-fall="1"${t.filter(fbCan).every((d) => !d.nf) ? ' class="on"' : ""}>✚ Tự rút về chữa: ${t.filter(fbCan).every((d) => !d.nf) ? "bật" : "tắt"}</button>` : "") +
      (!RU.live && t.some(sqhLa) ? `<br><button data-vao="1">⚑ ${t.every((d) => !sqhLa(d) || d.sq) ? "Rời tổ" : "Vào tổ gần nhất"}</button>` : "") +
      (!RU.live && t.some(sanCan) ? `<br><button data-san="1"${t.filter(sanCan).every((d) => d.san) ? ' class="on"' : ""}>☠ Săn chỉ huy: ${t.filter(sanCan).every((d) => d.san) ? "bật" : "tắt"}</button>` : "")),
    (s.hidden = !1));
  let p = xt("bar").getBoundingClientRect().top,
    d = xt("bases").getBoundingClientRect(),
    f = !pe && d.bottom + 8 + s.offsetHeight < p - 4;
  ((s.style.left = (f ? d.left : d.right + 6) + "px"),
    (s.style.top = (f ? d.bottom + 8 : d.top) + "px"),
    pe &&
      Ge > 760 &&
      ((s.style.left = Ge - s.offsetWidth - 8 + "px"), (s.style.top = d.top + "px")));
  /* chiến dịch: nằm dưới bảng hướng dẫn, thiếu chỗ thì sang bên phải bảng */
  if (mt.camp && !xt("campObj")?.hidden) {
    let o = xt("campObj").getBoundingClientRect(),
      w = Ge > 760 && o.bottom + 8 + s.offsetHeight >= p - 4;
    ((s.style.left = (w ? o.right + 8 : o.left) + "px"), (s.style.top = (w ? o.top : o.bottom + 8) + "px"));
  }
}
function carpetGo() {
  let q = mt.carpet;
  if (q.run) {
    Pe("Đang rải thảm bom.", !1, 2e3);
    return;
  }
  if (q.charges < 1) {
    Pe(camp2On(mt) ? "Hạm đội chỉ còn đủ bom cho một lần rải thảm mỗi màn." : `Rải thảm đang hồi ${Math.ceil(180 - q.t)}s`, !0, 2e3);
    return;
  }
  let [a, b] = M5(),
    Z = ue.zones,
    nm = "";
  if (fieldSpan()) {
    /* cả chiến trường; kéo quá rìa đông để mật độ bom giữ như trước trên mọi cỡ bản đồ (300 quả trên 2.700 × 600 ô) */
    (b = Math.max(b, a + 162e4 / ue.h)), (nm = "cả chiến trường");
  } else if (Z && Z.length) {
    let i0 = Z.findIndex((z) => z.x1 > a + 1),
      i1 = Z.length - 1 - [...Z].reverse().findIndex((z) => z.x0 < b - 1);
    i0 < 0 && (i0 = 0);
    let c = Z.findIndex((z) => vt.cx < z.x1);
    c < 0 && (c = Z.length - 1);
    c = Math.max(i0, Math.min(i1, c));
    let p = c < i1 ? c : Math.max(i0, c - 1),
      r = Math.min(i1, p + 1);
    ((a = Z[p].x0), (b = Z[r].x1), (nm = p === r ? Z[p].name : Z[p].name + " và " + Z[r].name));
  } else b = Math.min(b, a + 1800);
  mt.carpetAt(a, b) &&
    (yn.horn(),
    Pe(
      `Rải thảm: ${Math.round(300 * Math.min(1, (ue.w - a) / (b - a)))} quả bom, vòng nổ ${Math.round(oe.sieu_phao.splash * 1.5)}, phủ ${nm || "khu đang nhìn"}.`,
      !1,
      5e3
    ));
}
function kc(s) {
  if (tyIs(s) && !mt.sandbox) return titanPick(s);
  if (Te === s) {
    Te = null;
    return;
  }
  let t =
    s === "tia"
      ? mt.tiaWhy(0, 0)
      : s === "rain"
      ? mt.cmd !== "infantry"
        ? "Chỉ Tướng Bộ binh dùng được Mưa Thép Đổ Bộ"
        : mt.rainCd > 0
          ? `Mưa Thép Đổ Bộ còn hồi ${Math.ceil(mt.rainCd)} giây`
          : ""
      : s === "strike"
      ? mt.cmd === "infantry" || mt.cmd === "construction"
        ? `${CMD_CFG[mt.cmd].name} dùng ${CMD_CFG[mt.cmd].active.name} thay cho Pháo kích`
        : mt.strike.charges < 1
        ? "Pháo kích đang hồi"
        : ""
      : s.startsWith("b:")
        ? mt.canBuild(s.slice(2))
        : mt.canDrop(s);
  if (t) {
    Pe(t, !0, 2e3);
    return;
  }
  Te = s;
  /* vạch tường cần thấy chiến trường: thu bảng lại, thanh #tgBar lo phần giá và nút Xong */
  tgOn() && RU.live && rtsPanel(null);
}
function xo() {
  if (SB && SB.sel) return void ((SB.sel = null), sbBuild());
  if (tgBackOut()) return;
  tgUnsel();
  (Ne.clear(), zn.clear(), Oe.clear(), (mn = -1), (Te = null), yo());
}
function wE() {
  xo();
  for (let s of mt.defs) s.state !== "board" && !s.lc && Ne.add(s.id);
  for (let s of mt.works) s.packing === void 0 && zn.add(s.id);
  if (!Ne.size && !zn.size) for (let s of mt.stored) s.sealed && Oe.add(s.id);
  if (!Ne.size && !zn.size && !Oe.size)
    return Pe("Chưa có quân hay công trình nào để chọn", !0, 2e3);
  Pe(
    Oe.size
      ? `Đã chọn ${Oe.size} khoang. Bấm nơi muốn phóng tới.`
      : `Đã chọn toàn bộ ${Ne.size} quân, ${zn.size} công trình. Ấn phím cách để vào khoang đổ bộ.`,
    !1,
    3500
  );
}
function u5() {
  let s = mt.defs.filter((e) => Ne.has(e.id)).length,
    t = mt.works.filter((e) => zn.has(e.id)).length;
  if (!s && !t) return Pe("Chọn quân trước (Ctrl+A chọn tất cả) rồi ấn phím cách", !0, 2600);
  ((xt("packP").textContent = `Đang chọn ${s} quân và ${t} công trình.`),
    (xt("packBox").hidden = !1),
    f5());
}
function f5() {
  let s = mt.packCd;
  ((xt("packGo").disabled = s > 0),
    (xt("packGo").textContent =
      s > 0 ? `Khoang đang nạp lại: ${Math.ceil(s)}s` : "Vào khoang đổ bộ (Enter)"));
}
function d5() {
  mt.rtsDrop(Ne);
  let s = mt.pack(Ne, zn);
  if ((yo(), s)) return Pe(s, !0, 2500);
  (Ne.clear(),
    zn.clear(),
    (Te = null),
    pe?.note("pack"),
    Pe(
      `Đang vào khoang (${wr} giây). Xong thì bấm đúp một khoang để chọn tất cả, rồi bấm nơi muốn phóng tới.`,
      !1,
      6e3
    ));
}
function yo() {
  xt("packBox").hidden = !0;
}
function SE(s, t) {
  let e = mt.launchStored(Oe, s, t);
  if (e) return Pe(e, !0, 2800);
  (go.push({ x: s, z: t, t: 0 }), Oe.clear(), pe?.note("relaunch"));
  let n = mt.stored.filter((i) => i.w).length;
  Pe(
    "Khoang quân đang phóng: đáp theo đội hình bộ binh, thiết giáp, pháo." +
      (n
        ? ` ${n} khoang công trình ở lại: chọn xây công trình đó ở nơi mới thì nó bay tới, không tốn gì.`
        : ""),
    !1,
    6e3
  );
}
function p5(s, t) {
  let e = null,
    n = 1e9;
  for (let i of mt.stored) {
    if (!i.sealed) continue;
    let r = kiP(i).size * Rs,
      [o, a, q] = vt.toScreenK(i.x, vt.heightAt(i.x, i.z) + r * 0.45, i.z),
      c = Math.hypot(o - s, a - t);
    c < Math.max(18, r * 0.34 * vt.zoom * q) && c < n && ((n = c), (e = i));
  }
  return e;
}
var m5 = (s) => vt.heightAt(s.x, s.z) + (ee[s.type].aircraft ? 0 : ee[s.type].h * 0.4) + (s.alt || 0);
/* khoảng cách màn hình từ con trỏ tới thân máy bay (đoạn thẳng dọc theo chiều dài thân), đã trừ nửa bề dày; <= 0 là bấm trúng */
function acHit(i, s, t) {
  let B = acBody(i.type),
    y = m5(i),
    wide = B.hx > B.hz,
    L = Math.max(B.hx, B.hz) * 0.8,
    a = i.yaw + (wide ? Math.PI / 2 : 0),
    [x1, y1, q] = vt.toScreenK(i.x + Math.sin(a) * L, y, i.z + Math.cos(a) * L),
    [x2, y2] = vt.toScreen(i.x - Math.sin(a) * L, y, i.z - Math.cos(a) * L),
    dx = x2 - x1,
    dy = y2 - y1,
    u = Math.max(0, Math.min(1, ((s - x1) * dx + (t - y1) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(s - x1 - dx * u, t - y1 - dy * u) - Math.max(16, Math.max(Math.min(B.hx, B.hz), B.hy * 0.7) * vt.zoom * q);
}
function g5(s, t) {
  let e = null,
    n = 1e9;
  for (let i of mt.defs) {
    if (i.lc) continue;
    let [r, o, q] = vt.toScreenK(i.x, m5(i), i.z),
      a = Math.hypot(r - s, o - t);
    if (ee[i.type].aircraft) {
      acHit(i, s, t) <= 0 && a < n && ((n = a), (e = i));
      continue;
    }
    a < Math.max(16, i.r * vt.zoom * q * 1.25) && a < n && ((n = a), (e = i));
  }
  return e;
}
function EE(s, t) {
  return mt.bases.findIndex((e) => {
    let [n, i, q] = vt.toScreenK(e.x, 4, e.z);
    return Math.hypot(n - s, (i - t) / 0.9) < kn * vt.zoom * q * 0.85;
  });
}
function TE(s, t) {
  return mt.works.find((e) => {
    let [n, i, q] = vt.toScreenK(e.x, vt.heightAt(e.x, e.z) + 3, e.z);
    return Math.hypot(n - s, (i - t) / 0.9) < e.r * vt.zoom * q * 0.85;
  });
}
function AE(s) {
  let t = oe[s.type];
  if (s.type === "quan_sat" || s.type === "sua_chua") return;
  if (s.type === "lo_cot") return tgUnsel(), (TGU.w = s.id), n1();
  if (s.type === "vien_cong_nghe") return hn.openLab("boss");
  if (!pe && s.type === "nha_may") return (ua("cap"), hn.openLab("army"));
  if (oe[s.type].shield) return Pe(`${t.name}: che chở quanh nó khỏi thời tiết.`, !1, 2500);
  if (s.type === "nha_linh") {
    let on = !s.on;
    (mt.barrOn(s.id),
      Pe(
        on ? "Nhà lính tiếp tục tạo lính." : "Nhà lính tạm dừng. Bấm vào lần nữa để chạy lại.",
        !1,
        3e3
      ));
    return;
  }
  if (s.type === "nha_titan") return tyOpen();
  if (s.type === "nha_khai_thac")
    return Pe(
      `${t.name}: tổ ${s.crew || 0}/${s.crewMax || t.crew} thợ${(s.crew || 0) < (s.crewMax || t.crew) ? `, người kế tiếp sau ${Math.ceil(s.timer || t.make)} giây` : ", đủ người"}. Mỗi thợ khoan ở mỏ phụ đem về ${[0, 1, 2].map((r) => `${Gm(mt.digEach(r, 1))} ${co[r]}`).join(" · ")} mỗi giây, gấp ${Math.round(mt.digEach(0, 1) / mt.digEach(0))} lần khoan quanh căn cứ.`,
      !1,
      5e3
    );
  (ua("cap"), Pe(`${t.name}: mua nâng cấp ở thẻ "Nâng cấp" bên dưới.`, !1, 3e3));
}
