/**
 * Chiến dịch 02: giao diện.
 *  - bảng chọn màn trên màn hình vào game (mở khóa lần lượt, lưu localStorage "tdtt_camp");
 *  - cảnh hội thoại (campScene): hai tướng đứng quanh bản đồ hologram của màn, người đang nói sáng lên và bước tới;
 *    ba kiểu trang: title (thẻ mở màn), say (lời thoại, chữ hiện dần), card (thẻ giao nhiệm vụ, thẻ tổng kết);
 *  - bảng hướng dẫn bên trái: việc cần làm, tiến trình, đếm giờ vào đợt; chữ trên thanh trên cùng (campTop, gọi từ n1);
 *  - camera bay tới nơi cần làm (campLook), vòng vàng / cột sáng / mũi tên mép màn hình chỉ chỗ (campMarks);
 *  - cảnh ống nhòm trước đợt 4 màn 1, tổng kết màn;
 *  - mốc lưu giữa màn: lưu khi mô phỏng yêu cầu (C.wantCp), mở lại từ thẻ màn hoặc từ bảng thất bại (phần cất giữ ở app/checkpoint.js).
 */
var CAMP_WHO = {
  P: { name: "Tướng Pháo binh", role: "Chỉ huy hỏa lực hạm đội" },
  B: { name: "Tướng Bộ binh", role: "Chỉ huy lực lượng đổ bộ" },
};
var CAMP_SAFE = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/* mã địa điểm (D1, M1, H15, Q3N…) và phím bấm trong câu hướng dẫn */
var CAMP_LOC = /(^|[^A-Za-z0-9À-ỹ-])([ADMHLKNQX]\d{1,2}[TNP]?)(?![A-Za-z0-9-])/g;
var campRich = (s) =>
  CAMP_SAFE(rtsSay(s, !0))
    .replace(/((?:Nhấn|nhấn|phím|Bật|Mở bản đồ|bấm phím) )((?:Shift\+)?[A-Z0-9,./;'\\`[\]=-])(?![A-Za-z0-9À-ỹ])/g, "$1<kbd>$2</kbd>")
    .replace(/\b(Esc|Space)\b/g, "<kbd>$1</kbd>")
    .replace(CAMP_LOC, '$1<b class="loc">$2</b>');
function campProg() {
  try {
    return JSON.parse(localStorage.getItem("tdtt_camp") || "{}");
  } catch {
    return {};
  }
}
function campSaveProg(p) {
  try {
    localStorage.setItem("tdtt_camp", JSON.stringify(p));
  } catch {}
}
var campOpen = (P, i) => i === 0 || !!(P.won && P.won[CAMP_DATA[i - 1].id]) || !!(window.__moKiemThu && (P.all || window.__MO_HET_MAN));
var campWonN = (P) => CAMP_DATA.filter((M) => P.won && P.won[M.id]).length;
/* ghi chữ chỉ khi đổi: tránh dựng lại DOM mỗi khung hình */
function campSet(e, t, k = "textContent") {
  e && e["_c" + k] !== t && ((e["_c" + k] = t), (e[k] = t));
}
/* chương của một màn và số thứ tự màn trong chương */
var campChap = (mi) => CAMP_CH.find((c) => mi >= c.from && mi < c.from + c.n);
var campNo = (mi) => {
  let c = campChap(mi);
  return `${c.ch > 1 ? `Chương ${c.ch} · ` : ""}Màn ${mi - c.from + 1} / ${c.n}`;
};
/* ---------- danh sách màn ở màn hình vào game ---------- */
var CAMP_TAB = 0;
function campList(tab) {
  let P = campProg(),
    box = xt("campGrid"),
    n = campWonN(P),
    all = CAMP_DATA.length,
    next = CAMP_DATA.findIndex((M, i) => campOpen(P, i) && !(P.won && P.won[M.id])),
    cps = CAMP_DATA.map((M, i) => [M, campOpen(P, i) && campCp(i)]).filter((q) => q[1]).sort((a, b) => b[1].at - a[1].at);
  campSet(xt("campCount"), (n ? (next < 0 ? `Đã thắng cả ${all} màn` : `Đã thắng ${n}/${all} màn · tiếp theo: ${CAMP_DATA[next].title}`) : `${all} màn · bắt đầu từ Chạm đất`) + (cps.length ? ` · có mốc lưu ở ${cps[0][0].title}` : ""));
  /* thẻ chương: mở sẵn chương của màn kế tiếp, hoặc chương vừa chơi */
  tab && (CAMP_TAB = tab);
  CAMP_TAB ||= campChap(next < 0 ? all - 1 : next).ch;
  let chap = CAMP_CH.find((c) => c.ch === CAMP_TAB);
  campSet(xt("campName"), chap.title.toUpperCase());
  let tabs = xt("campTabs");
  tabs.innerHTML = CAMP_CH.map((c) => {
    let w = CAMP_DATA.slice(c.from, c.from + c.n).filter((M) => P.won && P.won[M.id]).length,
      ok = campOpen(P, c.from);
    return `<button role="tab" data-ch="${c.ch}" aria-selected="${c.ch === CAMP_TAB}" class="${ok ? "" : "lock"}"><b>Chương ${c.ch}</b><span>${CAMP_SAFE(c.title)}</span><em>${ok ? `${w}/${c.n} màn` : `Thắng màn ${CAMP_SAFE(CAMP_DATA[c.from - 1].title)} để mở`}</em></button>`;
  }).join("");
  for (let b of tabs.querySelectorAll("button")) b.onclick = () => campList(+b.dataset.ch);
  box.innerHTML = CAMP_DATA.map((M, i) => {
    if (i < chap.from || i >= chap.from + chap.n) return "";
    let ok = campOpen(P, i),
      won = P.won && P.won[M.id],
      cp = ok && campCp(i);
    return `<button class="camp-card${ok ? "" : " lock"}${i === next ? " next" : ""}${won ? " won" : ""}${cp ? " cp" : ""}" data-i="${i}" ${ok ? "" : "disabled"} style="background-image:url(assets/chien_dich/${M.id}.jpg)">
      <i class="no">${i - chap.from + 1}</i><span class="tx"><small>${CAMP_SAFE(M.zone)}</small><b>${CAMP_SAFE(M.title)}</b><span>${CAMP_SAFE(M.goal)}</span></span>
      <em>${cp ? `▶ Chơi tiếp từ mốc ${CAMP_SAFE(cp.label)}` : won ? (won > 1 ? "✓ Đã thắng · đủ mục tiêu phụ" : "✓ Đã thắng") : ok ? `${M.waves.length} đợt · bấm để chơi` : "Thắng màn trước để mở"}</em></button>`;
  }).join("");
  xt("campCmd").hidden = !0;
  for (let c of box.querySelectorAll(".camp-card")) c.onclick = () => (campCp(+c.dataset.i) ? campAskCp(+c.dataset.i) : campAskCmd(+c.dataset.i));
}
/* mốc mới nhất của một màn: mốc sau đợt, hoặc trận cất lúc mất hình */
var campCp = (i) => {
  let a = cpInfo(CAMP_DATA[i].id),
    b = cpNoi(i);
  return a && b ? (b.at > a.at ? b : a) : a || b;
};
/* màn có mốc lưu: hỏi chơi tiếp hay chơi lại từ đầu */
function campAskCp(i) {
  let I = campCp(i),
    q = xt("campCmd"),
    /* có cả hai loại mốc: cho chọn mốc sau đợt */
    J = I.id === "noi" && cpInfo(CAMP_DATA[i].id),
    d = new Date(I.at),
    two = (n) => String(n).padStart(2, "0");
  q.hidden = !1;
  q.innerHTML = `<div class="st-sheet"><div class="st-sheet-h"><h2>${campNo(i)}: ${CAMP_SAFE(CAMP_DATA[i].title)}</h2><button class="st-x" data-close aria-label="Đóng">×</button></div>
    <p>Có mốc lưu <b>${CAMP_SAFE(I.label)}</b>, lúc ${two(d.getHours())}:${two(d.getMinutes())} ngày ${d.getDate()}/${d.getMonth() + 1}.</p>
    <div class="cp-two"><button data-a="cp" class="main">Chơi tiếp từ mốc</button>${J ? `<button data-a="cu">Từ mốc ${CAMP_SAFE(J.label)}</button>` : ""}<button data-a="new">Chơi lại từ đầu</button></div>
    <small>Chơi lại từ đầu không xóa mốc cũ. Mốc chỉ mất khi có mốc mới của màn này hoặc khi thắng màn.</small></div>`;
  q.querySelector('[data-a="cp"]').onclick = () => ((q.hidden = !0), campResume(I.id));
  J && (q.querySelector('[data-a="cu"]').onclick = () => ((q.hidden = !0), campResume(J.id)));
  q.querySelector('[data-a="new"]').onclick = () => ((q.hidden = !0), campAskCmd(i));
  q.querySelector(".main").focus();
}
/* màn cuối chương: chọn một chỉ huy trước khi bắt đầu; màn khác vào thẳng */
function campAskCmd(i) {
  if (!campPick(i)) return campStart(i);
  let q = xt("campCmd");
  q.hidden = !1;
  q.innerHTML =
    `<div class="st-sheet st-wide"><div class="st-sheet-h"><h2>${campNo(i)}: chọn người chỉ huy</h2><button class="st-x" data-close aria-label="Đóng">×</button></div>
        <p>Người được chọn cấp nội tại và chiêu F.</p><div class="cmd-two">` +
    CMD_KS
      .map((k) => `<button data-k="${k}" class="${CMD_CLS[k]}"><img src="${CMD_CUT[k]}" alt=""><span><b>${CMD_CFG[k].name}</b><small><kbd>F</kbd>${CMD_CFG[k].active.name}</small></span></button>`)
      .join("") +
    `</div></div>`;
  for (let b of q.querySelectorAll("[data-k]")) b.onclick = () => ((q.hidden = !0), campStart(i, b.dataset.k));
}
/* dòng báo giữa màn hình (mở bản đồ, mở mốc lưu). ms: tự tắt sau bấy nhiêu mili giây; text rỗng: tắt ngay */
function campNote(text, ms) {
  let w = xt("campWait") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "campWait" }));
  clearTimeout(CAMP_NOTET);
  w.textContent = text;
  w.hidden = !text;
  ms && (CAMP_NOTET = setTimeout(() => (w.hidden = !0), ms));
}
var CAMP_NOTET = 0;
/* đọc mốc từ kho rồi vào trận */
function campResume(id) {
  if (CAMP_WAIT) return;
  CAMP_WAIT = !0;
  campNote("Đang mở mốc lưu…");
  cpLoad(id)
    .then((rec) => {
      if (!rec) throw new Error("Kho không còn mốc này");
      CAMP_WAIT = !1;
      campNote("");
      campStart(rec.mi, rec.cmd, rec);
    })
    .catch((e) => {
      CAMP_WAIT = !1;
      campCpBad(e);
    });
}
function campCpBad(e) {
  console.warn("Không mở được mốc lưu: " + (e && e.message));
  xt("quit").onclick();
  campNote("Không mở được mốc lưu này. Hãy chọn màn rồi bấm Chơi lại từ đầu.", 7e3);
}
var campPick = (i) => i === 5 || !!CAMP_DATA[i].pick;
/* ---------- bắt đầu màn (hoặc từ mốc lưu) ---------- */
var CAMP_WAIT = !1;
/* rec: khối dữ liệu của mốc lưu (cpPack), không có thì bắt đầu màn từ đầu */
function campStart(mi, cmd, rec, again) {
  let ch = CAMP_DATA[mi].ch || 1;
  if (ch > 1 && !CW[ch]) {
    /* bản đồ Chương 2 nằm ở tệp riêng, lần đầu vào mới tải */
    if (CAMP_WAIT) return;
    CAMP_WAIT = !0;
    campNote("Đang mở bản đồ Chương 2…");
    return void campWorldLoad()
      .then(() => ((CAMP_WAIT = !1), campNote(""), campStart(mi, cmd, rec, again)))
      .catch((e) => {
        console.error(e);
        CAMP_WAIT = !1;
        campNote("Không mở được bản đồ Chương 2. Kiểm tra tệp data/ban_do/chuong2.js rồi thử lại.", 6e3);
      });
  }
  campWorld(ch);
  CAMP_TAB = campChap(mi).ch;
  let g;
  try {
    g = rec ? cpOpen(rec) : campMake(mi, cmd);
  } catch (e) {
    if (!rec) throw e;
    return campCpBad(e);
  }
  campRadioHide();
  (($t = null), (xt("demo").hidden = !0));
  hn.reset();
  mt = g;
  ((Ci = null), Ne.clear(), zn.clear(), Oe.clear(), (xt("packBox").hidden = !0), (mn = -1), (Te = null), (Rn = !0), (oi = !1), (Lr.hidden = !0));
  ((xt("start").hidden = xt("end").hidden = xt("paused").hidden = !0), (xt("hud").hidden = !1), (xt("toast").textContent = ""));
  try {
    yn.start();
  } catch {}
  (a5(), c5());
  let M = CAMP_DATA[mi];
  xt("tac").classList.toggle("on", Pr);
  document.body.classList.add("camp");
  CAMP_CAM = null;
  CAMP_FOC = null;
  if (rec) {
    campLook(0);
    campHud(!0);
    n1();
    Pe(`Đã nạp mốc lưu: ${rec.label}`, !1, 4e3);
    return;
  }
  campLook(0, 0);
  campHud(!0);
  n1();
  let go = () => {
    if (!mt.camp) return;
    mt.campPrep(0);
    /* mở trận: từ toàn cảnh tiến vào đúng nơi làm hướng dẫn đầu tiên */
    let [x, z, k] = campView(0);
    vt.zoom = k * 0.66;
    sl(x, z);
    campFly(x, z, k, 1500);
  };
  campDialog(
    [
      ...(again ? [] : [...(M.ch === 2 && mi === campChap(mi).from ? [{ page: "title", over: "Chương 2", big: campChap(mi).title, sub: "Hai tuần sau", text: "Ba tiếng gõ trong khoang hàng. Ba tiếng đáp lại từ hướng Trái Đất. Chưa ai giải thích được tiếng thứ hai, và chưa ai dám cho dừng khoan." }] : []), { page: "title", over: campNo(mi), big: M.title, sub: M.zone, text: M.opening }, ...M.brief]),
      { page: "card", html: campBrief(M), btn: "VÀO TRẬN" },
    ],
    go
  );
}
/* ---------- thẻ giao nhiệm vụ: bản đồ có đánh số từng đợt + mục tiêu ---------- */
function campBrief(M) {
  let S = CAMP_S[M.id],
    at = new Map(),
    pos = (x, z) => `left:${(((x - M.ox) / 900) * 100).toFixed(2)}%;top:${((z / 600) * 100).toFixed(2)}%`,
    b = typeof S.base === "string" ? M.marks[S.base] : { x: S.base[0] + M.ox, z: S.base[1] };
  for (let W of M.waves) {
    let k = W.x + "," + W.z;
    at.has(k) || at.set(k, { x: W.x, z: W.z, n: [] });
    at.get(k).n.push(W.n);
  }
  /* các mốc gần nhau: cắm cờ cao thấp khác nhau cho khỏi đè */
  let pins = [...at.values()].sort((p, q) => p.x - q.x);
  pins.forEach((p, i) => {
    p.l = 0;
    while (pins.slice(0, i).some((q) => q.l === p.l && Math.abs(q.x - p.x) < 84 && Math.abs(q.z - p.z) < 70)) p.l++;
  });
  let nums = (a) => {
    let o = [];
    for (let n of a) {
      let l = o[o.length - 1];
      l && l[1] === n - 1 ? (l[1] = n) : o.push([n, n]);
    }
    return o.map(([p, q]) => (p === q ? p : `${p}–${q}`)).join(", ");
  };
  return `<div class="cs-brief"><div class="cs-map"><img src="assets/chien_dich/${M.id}.jpg" alt="Bản đồ màn ${M.title}">
      <i class="bs" style="${pos(b.x, b.z)}"><u>Căn cứ</u></i>${pins.map((p) => `<i class="wp" style="${pos(p.x, p.z)};--l:${p.l}"><u>${nums(p.n)}</u></i>`).join("")}
      <small>Số trên bản đồ là đợt diễn ra ở đó</small></div>
    <div class="cs-inf"><small>Giao nhiệm vụ · ${M.id}</small><h3>${CAMP_SAFE(M.title)}</h3>
      <dl><dt>Mục tiêu</dt><dd class="big">${campRich(M.goal)}</dd><dt>Lực lượng</dt><dd>${campRich(M.setup)}</dd>
      <dt>Mục tiêu phụ</dt><dd>${campRich(M.bonus)}</dd><dt>Thua khi</dt><dd>${campRich(M.fail)}</dd></dl></div></div>`;
}
/* ---------- cảnh hội thoại ---------- */
function campScene() {
  let d = xt("campDlg");
  if (d) return d;
  d = document.createElement("div");
  d.id = "campDlg";
  d.hidden = !0;
  d.setAttribute("role", "dialog");
  d.setAttribute("aria-modal", "true");
  d.setAttribute("aria-label", "Hội thoại chiến dịch");
  let ember = "";
  for (let i = 0; i < 22; i++) {
    let r = (n) => ((Math.sin(i * 91.7 + n * 47.3) * 43758.5) % 1 + 1) % 1;
    ember += `<i style="left:${(r(1) * 100).toFixed(1)}%;--s:${(1.5 + r(2) * 2.5).toFixed(1)}px;--d:${(9 + r(3) * 11).toFixed(1)}s;--w:-${(r(4) * 20).toFixed(1)}s;--x:${((r(5) - 0.3) * 160).toFixed(0)}px"></i>`;
  }
  d.innerHTML = `<div class="cs-bg"></div><div class="cs-em" aria-hidden="true">${ember}</div>
    <div class="cs-ch p"><s></s><img src="${CMD_CUT.artillery}" alt="Tướng Pháo binh" draggable="false"></div>
    <div class="cs-ch b"><s></s><img src="${CMD_CUT.infantry}" alt="Tướng Bộ binh" draggable="false"></div>
    <div class="cs-holo" aria-hidden="true"><div class="pl"><div class="mp"></div><div class="gr"></div><div class="mk"></div></div></div>
    <div class="cs-vg"></div>
    <section class="cs-title"><p class="ov"><i></i><i></i><i></i><span></span></p><h2></h2><p class="sb"></p><p class="tx"></p><button class="next">Tiếp <kbd>Space</kbd></button></section>
    <section class="cs-say"><header><svg viewBox="0 0 24 24" aria-hidden="true"></svg><b></b><span></span></header><p aria-live="polite"></p><footer><div class="pp"></div><button class="next">Tiếp <kbd>Space</kbd></button></footer></section>
    <section class="cs-card"><div class="bd"></div><div class="row"></div></section>
    <button class="skip">Bỏ qua <kbd>Esc</kbd></button>`;
  document.body.append(d);
  return d;
}
var CAMP_ICON = {
  P: '<path d="M4 20h16M6 20l2-5h6l2 5M9 15l9-10M15.5 3.5l4 3.5"/><circle cx="11" cy="15" r="1.4"/>',
  B: '<path d="M12 3l7 3v5.5c0 4.3-2.9 7.6-7 9.5-4.1-1.9-7-5.2-7-9.5V6z"/><path d="M12 7v9M9 10.5h6"/>',
};
/* CAMP_HOLD: dừng mô phỏng. CAMP_COVER: cảnh che kín màn hình nên không cần vẽ 3D mỗi khung */
var CAMP_COVER = 0;
function campDialog(lines, done, soft) {
  let d = campScene(),
    $q = (s) => d.querySelector(s),
    M = CAMP_DATA[mt.camp.mi],
    i = -1,
    raf = 0,
    full = null,
    still = matchMedia("(prefers-reduced-motion: reduce)").matches,
    says = lines.filter((l) => !l.page),
    last = lines.length - 1;
  /* bản đồ hologram: các mốc của màn và mốc có trong lời thoại */
  let keys = new Set(M.waves.map((w) => w.key).filter((k) => M.marks[k]));
  for (let l of says) for (let m of l.text.matchAll(CAMP_LOC)) M.marks[m[2]] && keys.add(m[2]);
  $q(".mp").style.backgroundImage = `url(assets/chien_dich/${M.id}-holo.webp)`;
  $q(".mk").innerHTML = [...keys].map((k) => `<i data-k="${k}" style="left:${(((M.marks[k].x - M.ox) / 900) * 100).toFixed(1)}%;top:${((M.marks[k].z / 600) * 100).toFixed(1)}%"><b>${k}</b></i>`).join("");
  $q(".pp").innerHTML = says.map(() => "<i></i>").join("");
  let finish = () => {
      cancelAnimationFrame(raf);
      full && full();
      full = null;
    },
    /* chữ hiện dần; phần chưa hiện vẫn chiếm chỗ nên dòng không nhảy */
    type = (el, text) => {
      el.textContent = "";
      let parts = [],
        tmp = document.createElement("div"),
        walk = (n, to) => {
          for (let c of [...n.childNodes])
            if (c.nodeType === 3) {
              let a = document.createElement("span"),
                b = document.createElement("span");
              b.className = "off";
              to.append(a, b);
              parts.push([c.data, a, b]);
              b.textContent = c.data;
            } else {
              let e = c.cloneNode(!1);
              to.append(e);
              walk(c, e);
            }
        };
      tmp.innerHTML = campRich(text);
      walk(tmp, el);
      let tot = parts.reduce((a, p) => a + p[0].length, 0),
        put = (n) => {
          for (let [s, a, b] of parts) {
            let k = Math.max(0, Math.min(s.length, n));
            a.textContent.length !== k && ((a.textContent = s.slice(0, k)), (b.textContent = s.slice(k)));
            n -= s.length;
          }
        };
      if (still) return put(tot);
      let t0 = performance.now();
      full = () => put(tot);
      let f = (t) => {
        let n = Math.floor((t - t0) * 0.062);
        put(n);
        n < tot ? (raf = requestAnimationFrame(f)) : (full = null);
      };
      raf = requestAnimationFrame(f);
    },
    show = () => {
      let L = lines[i],
        pg = L.page || "say";
      d.dataset.page = pg;
      $q(".skip").hidden = i === last && pg === "card";
      if (pg === "title") {
        d.dataset.sp = "n";
        d.classList.toggle("bad", !!L.bad);
        $q(".cs-title .ov span").textContent = L.over;
        $q(".cs-title h2").textContent = L.big;
        $q(".cs-title .sb").textContent = L.sub || "";
        $q(".cs-title .tx").innerHTML = campRich(L.text);
        L.bad ? yn.ui(120, 60, 0.7, 0.2, "sine") : [0, 0.34, 0.68].forEach((w) => yn.ui(92, 48, 0.22, 0.26, "sine", w));
      } else if (pg === "card") {
        d.dataset.sp = "n";
        $q(".cs-card .bd").innerHTML = L.html;
        $q(".cs-card .row").innerHTML = L.row || `<button class="next main">${L.btn}<kbd>Space</kbd></button>`;
        L.wire && L.wire($q(".cs-card"), end);
      } else {
        let P = L.speaker === "P";
        d.dataset.sp = P ? "p" : "b";
        $q(".cs-say header b").textContent = CAMP_WHO[L.speaker].name;
        $q(".cs-say header span").textContent = CAMP_WHO[L.speaker].role;
        $q(".cs-say header svg").innerHTML = CAMP_ICON[L.speaker];
        let on = new Set([...L.text.matchAll(CAMP_LOC)].map((m) => m[2]));
        for (let m of d.querySelectorAll(".mk i")) m.classList.toggle("on", on.has(m.dataset.k));
        let n = says.indexOf(L);
        d.querySelectorAll(".pp i").forEach((e, k) => (e.className = k < n ? "ok" : k === n ? "on" : ""));
        type($q(".cs-say p"), L.text);
        yn.ui(P ? 620 : 420, P ? 560 : 380, 0.05, 0.03, "sine");
      }
    },
    end = (then) => {
      if (d.hidden || d.classList.contains("out")) return;
      cancelAnimationFrame(raf);
      removeEventListener("keydown", key, !0);
      CAMP_HOLD = !1;
      CAMP_COVER = 0;
      d.classList.add("out");
      document.body.classList.remove("camp-talk");
      setTimeout(() => (d.classList.contains("out") && ((d.hidden = !0), d.classList.remove("out"))), still ? 0 : 420);
      typeof then === "function" ? then() : done && done();
    },
    next = () => {
      if (full) return finish();
      if (i >= last) return lines[i].row ? void 0 : end();
      i++;
      show();
    },
    /* Bỏ qua: tới thẳng thẻ cuối (giao nhiệm vụ / tổng kết); đang ở thẻ cuối thì đóng */
    skip = () => {
      finish();
      if (i < last && lines[last].page === "card") return void ((i = last), show());
      lines[last].row || end();
    },
    key = (e) => {
      if (d.hidden || d.classList.contains("out")) return;
      if (e.ctrlKey || e.metaKey || /^F\d+$/.test(e.code)) return;
      e.stopPropagation();
      if (e.code === "Space" || e.code === "Enter") {
        if (e.target && e.target.tagName === "BUTTON" && e.code === "Enter") return;
        (e.preventDefault(), e.repeat || next());
      } else if (e.code === "Escape") (e.preventDefault(), skip());
    };
  d.onclick = (e) => {
    if (e.target.closest(".skip")) return skip();
    if (e.target.closest(".next")) return next();
    if (!e.target.closest("button,.cs-card")) d.dataset.page !== "card" && next();
  };
  d.classList.remove("out", "bad");
  d.classList.toggle("soft", !!soft);
  d.hidden = !1;
  document.body.classList.add("camp-talk");
  CAMP_HOLD = !0;
  /* vài khung đầu vẫn vẽ 3D để nạp sẵn hình, sau đó cảnh đã che kín thì chỉ vẽ thưa */
  CAMP_COVER = 1;
  addEventListener("keydown", key, !0);
  next();
}
/* ---------- camera: nơi cần làm hướng dẫn luôn nằm giữa phần trống của màn hình ---------- */
var CAMP_CAM = null;
var CAMP_FOC = null;
/* nơi đang phải nhìn: bước hiện tại của bài (at) hoặc điểm chính của đợt */
function campFocus(wi = mt.camp.wi) {
  let C = mt.camp,
    M = CAMP_DATA[C.mi],
    W = M.waves[Math.max(0, wi)],
    X = CAMP_S[M.id].waves[Math.max(0, wi)] || {},
    a = X.at && C.wi >= 0 ? X.at(campH(mt)) : null;
  return a ? { r: 14, ...a, at: 1 } : { x: W.x, z: W.z, r: X.r || 16, name: M.marks[W.key] ? W.key : "", W, X };
}
/* tâm và mức phóng để thấy trọn mốc (và nhóm quân gần nhất nếu bài phải đi tới mốc) */
function campView(wi = mt.camp.wi) {
  let C = mt.camp,
    M = CAMP_DATA[C.mi],
    X = CAMP_S[M.id].waves[Math.max(0, wi)] || {},
    F = campFocus(wi),
    pts = [[F.x, F.z]],
    wide = innerWidth > 760,
    top = (wide ? 0 : (xt("campObj")?.getBoundingClientRect().bottom || 0) + 52) || xt("top").getBoundingClientRect().bottom || 74,
    bot = pi - (xt("bar").getBoundingClientRect().top || pi - 110),
    lef = wide ? 346 : 0,
    W = Ge - lef,
    H = pi - top - bot;
  if (X.move && !F.at) {
    let I = mt.defs.filter((d) => d.hp > 0 && CAMP_INF.has(d.type)),
      n = I.sort((a, b) => At(a.x - F.x, a.z - F.z) - At(b.x - F.x, b.z - F.z))[0];
    if (n) {
      let g = I.filter((d) => At(d.x - n.x, d.z - n.z) < 40);
      pts.push([g.reduce((a, d) => a + d.x, 0) / g.length, g.reduce((a, d) => a + d.z, 0) / g.length]);
    }
  }
  let cap = GOC.on ? Math.min(camZoomMax(), M.cam.zoom * 0.85) : M.cam.zoom,
    z = Math.min(cap, Math.max(6.5, W / 105)),
    c;
  for (; ; z -= 0.2) {
    let q = camCenter(pts.map((p) => [p[0], p[1], vt.heightAt(p[0], p[1])]), z, lef, top, Ge, pi - bot);
    /* quá xa để thấy cả hai: ưu tiên nơi cần tới, mũi tên sẽ chỉ hướng quân */
    if (z < 4.6 && pts.length > 1) {
      pts.length = 1;
      z = Math.min(cap, 8) + 0.2;
      continue;
    }
    if (pts.length === 1 || (q.w <= W * 0.72 && q.h <= H * 0.72)) {
      c = [q.x, q.z, z];
      break;
    }
  }
  return c;
}
function campLook(ms = 900, wi) {
  let [x, z, k] = campView(wi);
  if (ms) return campFly(x, z, k, ms);
  CAMP_CAM = null;
  vt.zoom = k;
  camYawSet(camYawFor(k));
  sl(x, z);
}
function campFly(x, z, k, ms) {
  CAMP_CAM = { a: [vt.cx, vt.cz, vt.zoom], b: [x, z, k], t: 0, T: ms / 1e3, l: [vt.cx, vt.cz, vt.zoom] };
}
/* mỗi khung hình; người chơi tự dời hoặc phóng camera thì dừng bay ngay */
function campCamStep(dt) {
  let c = CAMP_CAM;
  if (!c) return;
  if (Math.abs(vt.cx - c.l[0]) + Math.abs(vt.cz - c.l[1]) + Math.abs(vt.zoom - c.l[2]) > 0.02) return void (CAMP_CAM = null);
  c.t += dt;
  let p = Math.min(1, c.t / c.T),
    e = p * p * (3 - 2 * p);
  vt.zoom = c.a[2] * Math.pow(c.b[2] / c.a[2], e);
  camYawSet(camYawFor(vt.zoom));
  sl(c.a[0] + (c.b[0] - c.a[0]) * e, c.a[1] + (c.b[1] - c.a[1]) * e);
  c.l = [vt.cx, vt.cz, vt.zoom];
  p >= 1 && (CAMP_CAM = null);
}
/* phím 2 = nơi cần làm, phím 3 = nhóm quân đông nhất (phím 1 = căn cứ như cũ) */
function campKey(t) {
  if (t === "Digit2") return campLook(500), !0;
  if (t === "Digit3") {
    let L = mt.defs.filter((d) => d.hp > 0 && d.type !== "tho_mo"),
      best = null,
      n = 0;
    for (let a of L) {
      let k = L.reduce((s, b) => s + (At(a.x - b.x, a.z - b.z) < 30 ? 1 : 0), 0);
      k > n && ((n = k), (best = a));
    }
    best && campFly(best.x, best.z, Math.max(7, vt.zoom), 500);
    return !0;
  }
  return !1;
}
/* ---------- bảng hướng dẫn ---------- */
function campObj() {
  let o = xt("campObj");
  if (o) return o;
  o = document.createElement("section");
  o.id = "campObj";
  o.setAttribute("aria-label", "Hướng dẫn");
  o.innerHTML = `<header><small></small><b></b><div class="pg"></div></header><p class="pr"></p>
    <ul><li class="a"><i></i><div><span></span><em></em></div></li><li class="k"><i></i><div><span>Hạ hết quái của đợt</span><em></em></div></li></ul>
    <p class="buy"></p><p class="hint"></p><div class="go"><span></span><u><s></s></u></div><button class="see">Xem vị trí<kbd>2</kbd></button>`;
  o.querySelector(".see").onclick = (e) => (campLook(600), e.currentTarget.blur());
  xt("hud").append(o);
  return o;
}
var CAMP_HT = 0;
function campHud(force) {
  let C = mt && mt.camp;
  document.body.classList.toggle("camp", !!C);
  if (!C) return void (xt("campObj") && (xt("campObj").hidden = !0));
  let now = performance.now();
  if (!force && now - CAMP_HT < 140) return;
  CAMP_HT = now;
  let o = campObj(),
    M = CAMP_DATA[C.mi],
    W = M.waves[C.wi],
    X = CAMP_S[M.id].waves[C.wi] || {},
    q = (s) => o.querySelector(s);
  o.hidden = !W || C.phase === "intro";
  let rg = C.rdGlow && mt.time < C.rdGlow.u ? C.rdGlow.id : null;
  campGlow((W && C.phase === "prep" && !C.latch && !mt.pods.some((p) => p.kind === "unit" || p.kind === "build") && X.ui) || rg);
  if (!W) return;
  let H = campH(mt),
    prep = C.phase === "prep",
    task = campTask(X),
    say = (X.say && X.say(H)) || "",
    left = C.mons.filter((m) => m.hp > 0).length + C.pend.length,
    all = C.mons.length + C.pend.length,
    done = C.phase === "done";
  campSet(q("header small"), `${X.learn ? "Hướng dẫn" : "Đợt"} ${C.wi + 1}/${M.waves.length}`);
  campSet(q("header b"), W.title);
  campSet(q(".pg"), M.waves.map((_, i) => `<i class="${i < C.wi || (done && i === C.wi) ? "ok" : i === C.wi ? "on" : ""}"></i>`).join(""), "innerHTML");
  campSet(q(".pr"), campRich(W.prompt), "innerHTML");
  let a = q("li.a"),
    k = q("li.k");
  a.classList.toggle("ok", !!C.latch);
  campSet(a.querySelector("span"), campRich(W.check), "innerHTML");
  campSet(a.querySelector("em"), C.latch && !X.end ? "Đã xong" : rtsSay(say, !0));
  k.hidden = prep && !!task && !C.latch;
  k.classList.toggle("ok", !prep && !left);
  campSet(k.querySelector("em"), prep ? (W.auto ? "Bầy chốt quân khi đợt bắt đầu" : W.enemy) : `${all - left}/${all}`);
  let N = campNeed(mt),
    y = q(".buy");
  y.hidden = !N;
  N && (y.classList.toggle("bad", N[0] > 1), campSet(y, campRich(N[1]).replace(/([ZCY]) (Xạ|Chống|Xe)/g, "<kbd>$1</kbd> $2"), "innerHTML"));
  let h = q(".hint");
  h.hidden = !C.hintOn;
  campSet(h, "<b>Gợi ý</b> " + campRich(W.retry), "innerHTML");
  let g = q(".go"),
    tot = task || C.readyT ? 3 : (X.prepT ?? CAMP_S[M.id].prep ?? 20);
  g.className = "go" + (done ? " ok" : prep && C.left != null ? " run" : "");
  g.hidden = !(done || prep);
  campSet(g.querySelector("span"), done ? "✓ Hoàn thành, đang sang bước tiếp theo" : C.left == null ? "Làm xong là tự vào đợt" : `Đợt bắt đầu sau ${Math.ceil(C.left)} giây`);
  g.querySelector("s").style.width = (done ? 100 : C.left == null ? 0 : Math.max(0, Math.min(100, (1 - C.left / tot) * 100))) + "%";
}
/* nút cần bấm: viền vàng nhấp nháy, tự mở đúng thẻ trên thanh công cụ */
var CAMP_UI = null;
function campGlow(id) {
  if (id === CAMP_UI && (!id || xt(id)?.classList.contains("camp-glow"))) return;
  for (let e of document.querySelectorAll(".camp-glow")) e.classList.remove("camp-glow");
  CAMP_UI = id || null;
  let e = id && xt(id);
  if (!e) return;
  e.classList.add("camp-glow");
  e.dataset.tab && e.dataset.tab !== mE && ua(e.dataset.tab);
  let b = xt("bar");
  if (b.contains(e)) {
    let r = e.getBoundingClientRect(),
      R = b.getBoundingClientRect(),
      t = xt("tabs").getBoundingClientRect().right,
      s = xt("acts").getBoundingClientRect().left;
    (r.left < t || r.right > s) && (b.scrollLeft += r.left - (t + s) / 2 + r.width / 2);
  }
}
/* chữ khối đợt trên thanh trên cùng; gọi từ n1 (một nơi duy nhất ghi vào đây, nên thanh không còn chớp) */
function campTop() {
  let C = mt.camp,
    M = CAMP_DATA[C.mi],
    S = CAMP_S[M.id],
    n = Math.max(1, C.wi + 1),
    prep = C.phase === "prep",
    call = xt("call");
  campSet(xt("wt"), `Đợt ${n}/${M.waves.length} · ${prep ? (C.left == null ? "chuẩn bị" : Math.ceil(C.left) + " giây") : C.phase === "wave" ? "đang đánh" : C.phase === "done" ? "xong" : "chuẩn bị"}`);
  campSet(
    xt("wi"),
    `Quái ${C.mons.filter((m) => m.hp > 0).length + C.pend.length} · Thợ mỏ ${mt.defs.filter((d) => d.type === "tho_mo" && !d.rescue && d.hp > 0).length}` + (S.safeX !== void 0 ? ` · Đã cứu ${C.rescued}/3` : "")
  );
  campSet(call, prep ? (C.left == null ? "Sẵn sàng" : "Vào đợt ngay") : "Sẵn sàng");
  call.disabled = !prep;
  xt("wave").classList.remove("warn", "asia");
  /* điện thoại: bảng hướng dẫn nằm ngay dưới thanh trên, không đè lên thanh thẻ quân. Bố cục RTS tự đặt chỗ (rtsLayout), ở đây không được xóa đi */
  let o = xt("campObj"),
    small = innerWidth <= 760 || innerHeight <= 520;
  if (o && !RU.live && (small || o.style.top)) {
    let t = small ? Math.round(xt("top").getBoundingClientRect().bottom) + 4 : 0,
      top = small ? t + "px" : "",
      max = small && innerHeight <= 520 ? Math.round(xt("bar").getBoundingClientRect().top) - t - 5 + "px" : "";
    o.style.top !== top && (o.style.top = top);
    o.style.maxHeight !== max && (o.style.maxHeight = max);
  }
}
/* suất miễn phí của một loại quân / công trình (hiện ngay trên thẻ) */
var campFree = (k) => (mt.camp && mt.camp.free[k] > 0 ? mt.camp.free[k] : 0);
/* ---------- chỉ chỗ trên chiến trường ---------- */
function campFoc() {
  let now = performance.now();
  if (!CAMP_FOC || CAMP_FOC.wi !== mt.camp.wi || now - CAMP_FOC.t > 220) CAMP_FOC = { ...campFocus(), wi: mt.camp.wi, t: now };
  return CAMP_FOC;
}
function campMarks() {
  campRadioMark();
  let C = mt.camp;
  if (C.wi < 0 || CAMP_HOLD || C.phase === "done" || C.phase === "intro") return;
  let F = campFoc(),
    X = F.X || CAMP_S[C.id].waves[C.wi] || {},
    t = performance.now() / 1e3,
    prep = C.phase === "prep",
    ok = C.latch && !F.at,
    col = ok ? "125,255,176" : "255,214,90",
    y = vt.heightAt(F.x, F.z),
    [sx, sy] = vt.toScreen(F.x, y + 0.3, F.z),
    top = 84,
    bot = pi - (xt("bar").offsetHeight || 100) - 16,
    see = sx > 20 && sx < Ge - 20 && sy > top && sy < bot;
  let tip = F.at ? F.name : ok ? "Đã xong" : X.tip || (prep ? (/^d_/.test(X.ui || "") ? "Thả quân vào đây" : /^w_/.test(X.ui || "") ? "Xây ở đây" : X.move ? "Đưa quân tới đây" : "") : "");
  tip = F.at || !F.name ? tip : tip ? `${F.name} · ${tip}` : F.name;
  /* đích là mỏ phụ đang được chiếm hoặc thiết lập: vòng, chữ và thanh tiến độ của mỏ (msMarks) thay cho mũi tên */
  let mine = msFocus(),
    say = mine && mt.msSay(mine),
    busy = say && say[0] !== "free" && !ok;
  busy && (tip = say[1]);
  if (busy && see);
  else if (see) {
    pn(F.x, F.z, F.r, `rgba(${col},${(0.62 + 0.3 * Math.sin(t * 3.4)).toFixed(2)})`, 3, `rgba(${col},.07)`, [12, 7]);
    if (!ok) {
      let p = (t * 0.55) % 1;
      Wt.globalAlpha = 1 - p;
      pn(F.x, F.z, F.r * (0.35 + 0.65 * p), `rgba(${col},.8)`, 2);
      Wt.globalAlpha = 1;
    }
    if (prep || F.at || X.move) {
      let h = Math.max(top + 46, sy - 150),
        g = Wt.createLinearGradient(0, h, 0, sy);
      g.addColorStop(0, `rgba(${col},0)`);
      g.addColorStop(1, `rgba(${col},.5)`);
      Wt.fillStyle = g;
      Wt.fillRect(sx - 6, h, 12, sy - h);
      let b = h + 26 + Math.sin(t * 4.2) * 6;
      Wt.beginPath();
      Wt.moveTo(sx - 14, b - 14);
      Wt.lineTo(sx + 14, b - 14);
      Wt.lineTo(sx, b + 7);
      Wt.closePath();
      Wt.fillStyle = `rgb(${col})`;
      Wt.fill();
      Wt.lineWidth = 2.5;
      Wt.strokeStyle = "#05070e";
      Wt.stroke();
      tip && jm(tip, sx, b - 32, `rgb(${col})`, 14, !0);
    } else tip && jm(tip, sx, sy - 16, `rgb(${col})`, 12);
  } else if (!ok || prep) campArrow(sx, sy, `rgb(${col})`, (tip || "Nơi cần tới") + ` · ${campAway(F.x, F.z)} ô`);
  /* bài phải đưa quân tới mốc mà quân đứng ngoài màn hình: mũi tên xanh chỉ về nhóm quân gần nhất; thấy quân thì khoanh vòng cho tới khi được chọn */
  if (prep && X.move && !ok && see && !busy) {
    let I = mt.defs.filter((d) => d.hp > 0 && CAMP_INF.has(d.type) && d.state !== "board"),
      n = I.sort((a, b) => At(a.x - F.x, a.z - F.z) - At(b.x - F.x, b.z - F.z))[0];
    if (n && At(n.x - F.x, n.z - F.z) > (F.r || 16) + 12) {
      let [qx, qy] = vt.toScreen(n.x, vt.heightAt(n.x, n.z) + 3, n.z);
      qx < 10 || qx > Ge - 10 || qy < top || qy > bot ? campArrow(qx, qy, "#7fe7ff", `Bộ binh của ta · ${campAway(n.x, n.z)} ô`) : Ne.size || pn(n.x, n.z, 9 + 2 * Math.sin(t * 5), "rgba(127,231,255,.9)", 2.5);
    }
  }
  /* bài dùng một loại quân cụ thể (X.unit): khoanh và gọi tên con đó cho tới khi được chọn */
  if (X.unit && prep && !ok) {
    let I = mt.defs.filter((d) => d.hp > 0 && d.type === X.unit && d.state !== "board"),
      n = I.sort((a, b) => At(a.x - vt.cx, a.z - vt.cz) - At(b.x - vt.cx, b.z - vt.cz))[0];
    if (n && !I.some((d) => Ne.has(d.id))) {
      let [qx, qy, qk] = vt.toScreenK(n.x, vt.heightAt(n.x, n.z) + (n.alt || 0) + 2, n.z),
        ten = ee[X.unit].name,
        R = Math.max(26, (n.r || 4) * vt.zoom * qk * 1.5) + 4 * Math.sin(t * 5);
      if (qx < 10 || qx > Ge - 10 || qy < top || qy > bot) campArrow(qx, qy, "#7fe7ff", `${ten} · ${campAway(n.x, n.z)} ô`);
      else {
        Wt.beginPath();
        Wt.ellipse(qx, qy, R, R * 0.72, 0, 0, 7);
        Wt.strokeStyle = "rgba(127,231,255,.95)";
        Wt.lineWidth = 2.5;
        Wt.stroke();
        jm(`${ten} · bấm vào đây`, qx, qy - R * 0.72 - 16, "#7fe7ff", 13, !0);
      }
    }
  }
  /* nút cần bấm trên thanh công cụ */
  if (CAMP_UI) {
    let e = xt(CAMP_UI),
      r = e && !e.hidden && e.getBoundingClientRect();
    if (r && r.width) {
      let side = r.top < pi / 2,
        bx = side ? r.right + 16 + Math.sin(t * 6) * 5 : r.left + r.width / 2,
        by = side ? r.top + r.height / 2 : Math.min(r.top, xt("bar").getBoundingClientRect().top) - 14 + Math.sin(t * 6) * 5;
      Wt.save();
      Wt.translate(bx, by);
      side && Wt.rotate(Math.PI / 2);
      Wt.beginPath();
      Wt.moveTo(-13, -12);
      Wt.lineTo(13, -12);
      Wt.lineTo(0, 9);
      Wt.closePath();
      Wt.fillStyle = "#ffd65a";
      Wt.fill();
      Wt.lineWidth = 2.5;
      Wt.strokeStyle = "#05070e";
      Wt.stroke();
      Wt.restore();
    }
  }
  /* Boss và vài con quái cuối cùng: mũi tên đỏ khi ở ngoài màn hình */
  if (C.phase === "wave") {
    let L = C.mons.filter((m) => m.hp > 0),
      T = L.filter((m) => campIsBoss(m.type));
    !C.pend.length && L.length <= 4 && (T = L);
    let mid = T[0] && [vt.cx, vt.cz],
      m = T.sort((a, b) => At(a.x - mid[0], a.z - mid[1]) - At(b.x - mid[0], b.z - mid[1]))[0];
    if (m) {
      let [mx, my] = vt.toScreen(m.x, vt.heightAt(m.x, m.z) + 4, m.z);
      (mx < 10 || mx > Ge - 10 || my < top || my > bot) && campArrow(mx, my, "#ff5c7a", campIsBoss(m.type) ? "Boss" : `Còn ${L.length} quái`);
    }
  }
}
function campAway(x, z) {
  return Math.max(1, Math.round(At(vt.cx - x, vt.cz - z)));
}
/* mũi tên ở mép màn hình chỉ về phía một điểm ngoài tầm nhìn */
function campArrow(sx, sy, col, text) {
  let l = innerWidth > 760 ? 430 : 70,
    r = Ge - 90,
    top = 150,
    bot = pi - (xt("bar").offsetHeight || 100) - 60,
    cx = (l + r) / 2,
    cy = (top + bot) / 2,
    dx = sx - cx,
    dy = sy - cy,
    k = Math.min(dx ? (dx > 0 ? r - cx : cx - l) / Math.abs(dx) : 1e9, dy ? (dy > 0 ? bot - cy : cy - top) / Math.abs(dy) : 1e9, 1),
    x = cx + dx * k,
    y = cy + dy * k,
    a = Math.atan2(dy, dx),
    s = Math.sin(performance.now() / 160) * 4;
  /* tránh bản đồ nhỏ ở góc phải dưới */
  x > Ge - 400 && y > bot - 150 && (y = bot - 170);
  Wt.save();
  Wt.translate(x + Math.cos(a) * s, y + Math.sin(a) * s);
  Wt.rotate(a);
  Wt.beginPath();
  Wt.moveTo(26, 0);
  Wt.lineTo(-4, -16);
  Wt.lineTo(3, 0);
  Wt.lineTo(-4, 16);
  Wt.closePath();
  Wt.fillStyle = col;
  Wt.fill();
  Wt.lineWidth = 2.5;
  Wt.strokeStyle = "#05070e";
  Wt.stroke();
  Wt.restore();
  jm(text, x - Math.cos(a) * 70, y - Math.sin(a) * 34 + (Math.abs(Math.sin(a)) < 0.3 ? 28 : 0), col, 13, !0);
}
/* chấm nhấp nháy trên bản đồ nhỏ và bản đồ lớn */
function campMini(a, p, d, big) {
  let C = mt.camp;
  if (C.wi < 0) return;
  let F = campFoc(),
    t = (performance.now() / 900) % 1,
    x = p(F.x),
    y = d(F.z),
    c = C.latch && !F.at ? "125,255,176" : "255,214,90";
  a.lineWidth = 2;
  a.strokeStyle = `rgba(${c},${(1 - t).toFixed(2)})`;
  a.beginPath();
  a.arc(x, y, 4 + t * (big ? 16 : 10), 0, Qh);
  a.stroke();
  a.fillStyle = `rgb(${c})`;
  a.beginPath();
  a.arc(x, y, big ? 5 : 3.5, 0, Qh);
  a.fill();
  a.lineWidth = 1.5;
  a.strokeStyle = "#05070e";
  a.stroke();
  F.name && Mi(F.name, x, y - (big ? 11 : 7), `rgb(${c})`, big ? 13 : 10, a);
}
/* ---------- băng chữ giữa màn hình khi sang bước mới ---------- */
var CAMP_BT = 0;
function campBan(small, big, cls = "", ms = 2300) {
  let b = xt("campBan");
  b || ((b = document.createElement("div")), (b.id = "campBan"), b.setAttribute("aria-live", "polite"), document.body.append(b));
  b.className = cls;
  b.innerHTML = `<small>${CAMP_SAFE(small)}</small><b>${CAMP_SAFE(big)}</b>`;
  void b.offsetWidth;
  b.classList.add("on");
  clearTimeout(CAMP_BT);
  CAMP_BT = setTimeout(() => b.classList.remove("on"), ms);
}
/* ---------- cảnh ống nhòm (trước đợt 4 màn 1) ---------- */
var CAMP_SC = null;
function campScope(done) {
  let k = CAMP_DATA[mt.camp.mi].marks.K1,
    s = xt("campScope");
  if (!s) {
    s = document.createElement("div");
    s.id = "campScope";
    s.innerHTML = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><mask id="csm"><rect width="1600" height="900" fill="#fff"/><g fill="#000"><circle cx="620" cy="420" r="318"/><circle cx="980" cy="420" r="318"/></g></mask>
      <radialGradient id="csg" gradientUnits="userSpaceOnUse" cx="800" cy="420" r="560"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient></defs>
      <rect width="1600" height="900" fill="url(#csg)"/><g stroke="rgba(150,235,255,.55)" stroke-width="1.5" fill="none"><path d="M800 300v240M680 420h240M740 412v16M860 412v16M792 360h16M792 480h16"/><path d="M560 640h480" stroke-dasharray="2 10"/></g>
      <g fill="rgba(150,235,255,.75)" font-family="CP,sans-serif" font-size="17"><text x="1064" y="426">K1 · 260 m</text><text x="466" y="426">×12</text></g>
      <rect width="1600" height="900" fill="#000" mask="url(#csm)"/></svg><p>Người lính hạ ống nhòm xuống. Anh không nói gì.<br>Phía khe đá, một vệt sóng đen đang trườn trên mặt đất.</p>`;
    document.body.append(s);
  }
  s.hidden = !1;
  CAMP_HOLD = !0;
  CAMP_CAM = null;
  document.body.classList.add("camp-talk");
  /* đàn bọ nhìn từ xa: chỉ là hình vẽ trên lớp phủ, chưa phải quân của đợt */
  CAMP_SC = { t0: performance.now(), x: k.x + 46, z: k.z, n: [] };
  for (let i = 0; i < 260; i++) {
    let u = Math.random(),
      v = (Math.random() + Math.random() + Math.random()) / 1.5 - 1;
    CAMP_SC.n.push([u * 96 - 30, v * 15 * (0.5 + u * 0.6), 0.55 + Math.random() * 0.7, Math.random() * 7]);
  }
  vt.zoom = 11;
  camYawSet(camYawFor(11));
  sl(k.x + 40, k.z);
  let end = () => {
    if (!CAMP_SC) return;
    CAMP_SC = null;
    clearTimeout(tm);
    removeEventListener("keydown", key, !0);
    s.hidden = !0;
    s.onclick = null;
    CAMP_HOLD = !1;
    document.body.classList.remove("camp-talk");
    done && done();
  };
  let key = (e) => (e.stopPropagation(), /^(Space|Enter|Escape)$/.test(e.code) && (e.preventDefault(), end())),
    tm = setTimeout(end, 5600);
  addEventListener("keydown", key, !0);
  s.onclick = end;
}
/* vẽ đàn bọ trong ống nhòm (gọi từ lớp phủ) */
function campScopeDraw() {
  let S = CAMP_SC,
    t = (performance.now() - S.t0) / 1e3;
  for (let [u, v, r, h] of S.n) {
    let x = S.x + u - t * 5.2 + Math.sin(t * 2 + h) * 0.7,
      z = S.z + v + Math.cos(t * 2.4 + h * 2) * 0.6,
      [a, b, qk] = vt.toScreenK(x, vt.heightAt(x, z) + 0.4, z),
      k = vt.zoom * qk * r * 0.62;
    Wt.fillStyle = "rgba(4,3,8,.95)";
    Wt.beginPath();
    Wt.ellipse(a, b, k * 1.25, k * 0.8, 0.5, 0, Qh);
    Wt.fill();
    Wt.strokeStyle = "rgba(4,3,8,.9)";
    Wt.lineWidth = Math.max(1, k * 0.16);
    Wt.beginPath();
    for (let q = -1; q < 2; q++) {
      let w = Math.sin(t * 14 + h + q * 2) * k * 0.4;
      (Wt.moveTo(a + q * k * 0.6, b), Wt.lineTo(a + q * k * 0.9 + w, b + k * 1.25), Wt.moveTo(a + q * k * 0.6, b), Wt.lineTo(a + q * k * 0.9 - w, b - k * 1.15));
    }
    Wt.stroke();
    Wt.fillStyle = "rgba(170,90,255,.75)";
    Wt.fillRect(a - k * 0.2, b - k * 0.35, Math.max(1, k * 0.3), Math.max(1, k * 0.2));
  }
}
/* ---------- mỗi khung hình (từ vòng chính) ---------- */
function campFrame(dt) {
  let C = mt && mt.camp;
  if (!C) return;
  oi || CAMP_HOLD || campCamStep(dt);
  campHud();
  /* đợi Boss gồng xong chiêu rồi mới chụp, tối đa 6 giây */
  if (C.wantCp && !(cpBusy(mt) && (C.cpT = (C.cpT || 0) + dt) < 6)) {
    let n = C.wantCp;
    C.wantCp = null;
    C.cpT = 0;
    let rec = cpPack(mt, n === "den" ? `sau khi hạ ${CAMP_S[C.id].cpDen}` : `sau đợt ${n}`);
    /* ghi xong mới báo; máy không cho ghi thì nói rõ mốc chỉ sống tới lúc đóng trang */
    rec.bad || (cpNoi(C.mi) && cpDrop("noi"));
    rec.bad || cpSave(rec).then((ok) => Pe(`Đã lưu mốc: ${rec.label}${ok ? "." : " (trình duyệt không cho ghi, mốc mất khi đóng trang)."}`, !1, ok ? 3500 : 6e3));
  }
  if (C.scope && C.phase === "prep" && !CAMP_HOLD) {
    C.scope = 0;
    campScope(() => campLook(900));
  }
  /* bài nhiều bước: sang bước mới thì camera đi theo */
  if (!CAMP_HOLD && C.wi >= 0 && C.phase !== "done") {
    let F = campFoc(),
      k = F.at ? F.name : "";
    C.focW === C.wi && C.focK !== k && campLook(900);
    C.focW = C.wi;
    C.focK = k;
  }
}
/* sự kiện chiến dịch từ mô phỏng */
function campEvent(s) {
  if (!mt || !mt.camp) return !1;
  let C = mt.camp,
    M = CAMP_DATA[C.mi],
    W = M.waves[(s.n || 1) - 1];
  if (s.k === "camptoast") Pe(s.text, !1, 6e3);
  else if (s.k === "campradio") campRadioShow(s);
  else if (s.k === "campwave") (campBan(`Đợt ${s.n}/${M.waves.length}`, W.auto ? "Bầy đã đổi đội hình" : W.enemy, "war"),
      yn.ui(520, 260, 0.5, 0.14),
      /* đợt bầy đã học: nói rõ chúng đổi gì và vì sao */
      W.auto && M.ch === 2 && campRadioShow({ who: "P", text: C.autoWhy, at: C.tgt ? { x: M.marks[C.tgt].x, z: M.marks[C.tgt].z, name: C.tgt } : null }));
  else if (s.k === "campdone") {
    let pay = ["thép", "nguyên tinh", "plasma"].map((n, i) => (s.pay[i] ? `+${s.pay[i]} ${n}` : "")).filter(Boolean).join("  ");
    campBan(`Hoàn thành ${CAMP_S[M.id].waves[s.n - 1]?.learn ? "hướng dẫn" : "đợt"} ${s.n}/${M.waves.length}`, pay, "win", 2400);
    [0, 0.13, 0.26].forEach((w, i) => yn.ui([523, 659, 784][i], [523, 659, 1046][i], 0.2, 0.09, "triangle", w));
  } else if (s.k === "campprep") {
    campHud(!0);
    if (s.n > 1) (campBan(`${CAMP_S[M.id].waves[s.n - 1]?.learn ? "Hướng dẫn" : "Đợt"} ${s.n}/${M.waves.length}`, W.title), C.scope || campLook(1100));
    let o = campObj();
    (o.classList.remove("new"), void o.offsetWidth, o.classList.add("new"));
  } else if (s.k === "campfree") Pe(`Đã dùng một suất miễn phí: ${(ee[s.t] || oe[s.t]).name}.`, !1, 2500);
  else if (s.k === "campsaved") Pe("Một thợ cứu hộ đã về tới vùng an toàn.", !1, 3e3);
  else if (s.k === "camprescue") Pe("Đã gặp thợ cứu hộ: họ đi theo bộ binh gần nhất.", !1, 3e3);
  else if (s.k === "campcmd") Pe("Chỉ huy bầy đàn đã ngã: nhóm dưới quyền đứng yên 2 giây.", !1, 3e3);
  else if (s.k === "won" || s.k === "lost") return campEnd(s.k === "won"), !0;
  return !1;
}
/* ---------- kết thúc màn ---------- */
function campEnd(won) {
  let C = mt.camp,
    M = CAMP_DATA[C.mi],
    R = M.reports;
  Rn = !1;
  Lr.hidden = !0;
  xt("campBan")?.classList.remove("on");
  if (won) {
    let P = campProg();
    P.won = P.won || {};
    P.won[M.id] = Math.max(P.won[M.id] || 0, C.bonus ? 2 : 1);
    campSaveProg(P);
    cpDrop(M.id);
    cpNoi(C.mi) && cpDrop("noi");
  }
  let lines = won
    ? [{ page: "title", over: campNo(C.mi), big: "Hoàn thành", sub: M.title, text: M.goal }, ...campDebrief(!0), R["+"], C.bonus ? R["*"] : R["-"], R["!"], ...(R["!!"] ? [R["!!"]] : [])]
    : [{ page: "title", bad: 1, over: `${campNo(C.mi)} · ${M.title}`, big: "Thất bại", sub: C.failWhy || "Căn cứ đã bị phá.", text: `Đang dở đợt ${C.wi + 1}: ${M.waves[C.wi]?.check || M.goal}` }, ...campDebrief(!1), R.F, R.R];
  campRadioHide();
  if (won && C.mi === CAMP_DATA.length - 1) lines.push({ page: "title", over: "Hết chương 2", big: "Bốn tiếng gõ", sub: "Còn tiếp", text: "Người ở đầu bên kia đọc xong tên con tàu thì dừng lại, như đang chờ ta trả lời." });
  campDialog([...lines.map((l) => ({ ...l, text: l.text.replace("{rescued}", C.rescued) })), campSummary(won)], null, !0);
}
function campSummary(won) {
  let C = mt.camp,
    M = CAMP_DATA[C.mi],
    n = won ? M.waves.length : C.wi,
    has = !won && cpInfo(C.id),
    s = mt.time | 0,
    cell = (v, t, c = "") => `<li class="${c}"><b>${v}</b><span>${t}</span></li>`;
  return {
    page: "card",
    html: `<div class="cs-sum ${won ? "" : "bad"}"><small>${M.id} · ${CAMP_SAFE(M.title)}</small><h3>${won ? "Hoàn thành" : "Thất bại"}</h3>
      <ul>${cell(`${n}/${M.waves.length}`, "đợt đã dọn")}${cell(mt.kills, "quái bị hạ")}${cell(C.st.lostN + C.st.thoN, "quân ta tử trận")}${cell(C.st.tru, "công trình đổ")}${cell(campNum(C.st.mined.reduce((a, b) => a + b, 0)), "quặng đào được")}${CAMP_S[M.id].safeX !== void 0 ? cell(`${C.rescued}/3`, "thợ cứu được") : ""}${cell(`${(s / 60) | 0}:${String(s % 60).padStart(2, "0")}`, "thời gian")}</ul>
      <p class="${won && C.bonus ? "ok" : ""}"><b>${won ? (C.bonus ? "✓ Đạt mục tiêu phụ" : "Chưa đạt mục tiêu phụ") : "Mục tiêu phụ"}</b>${CAMP_SAFE(M.bonus)}</p>
      ${has ? `<p><b>Mốc lưu</b>${CAMP_SAFE(has.label)}</p>` : ""}</div>`,
    row: `<button data-a="home">Danh sách màn</button><button data-a="again" class="${won || has ? "" : "main"}">Chơi lại màn</button>${has ? `<button data-a="cp" class="main">Chơi lại từ mốc</button>` : ""}${won && C.mi < CAMP_DATA.length - 1 ? `<button data-a="next" class="main">${campChap(C.mi).ch !== campChap(C.mi + 1).ch ? `Sang Chương ${campChap(C.mi + 1).ch}` : "Màn tiếp theo"}</button>` : ""}`,
    wire: (card, end) => {
      let go = (a) => {
        if (a === "next") return campPick(C.mi + 1) ? ((CAMP_TAB = campChap(C.mi + 1).ch), xt("quit").onclick(), campList(CAMP_TAB), xt("campGrid").querySelector(`[data-i="${C.mi + 1}"]`).click()) : campStart(C.mi + 1);
        if (a === "cp") return campResume(C.id);
        if (a === "again") return campStart(C.mi, C.cmd, null, !0);
        xt("quit").onclick();
      };
      for (let b of card.querySelectorAll("[data-a]")) b.onclick = () => end(() => go(b.dataset.a));
    },
  };
}
/* ---------- bộ đàm: hai tướng nhắc trong trận, một dải nhỏ dưới thanh trên, bấm vào là tắt ---------- */
var CAMP_RADT = 0;
var CAMP_RADM = null;
function campRadioHide() {
  let r = xt("campRad");
  r && r.classList.remove("on");
  CAMP_RADM = null;
  clearTimeout(CAMP_RADT);
}
function campRadioShow(s) {
  let r = xt("campRad");
  if (!r) {
    r = document.createElement("button");
    r.id = "campRad";
    r.title = "Bấm để tắt";
    r.setAttribute("aria-live", "polite");
    r.innerHTML = `<i><img alt=""></i><span><b></b><u></u></span><em></em>`;
    r.onclick = (e) => {
      let a = CAMP_RADM && CAMP_RADM.at;
      a && e.target.closest("em") && campFly(a.x, a.z, Math.max(7.5, vt.zoom), 700);
      campRadioHide();
      r.blur();
    };
    xt("hud").append(r);
  }
  let P = s.who === "P";
  r.className = P ? "p" : "b";
  let im = r.querySelector("img"),
    src = CMD_CUT[P ? "artillery" : "infantry"];
  im.getAttribute("src") !== src && im.setAttribute("src", src);
  r.querySelector("b").textContent = CAMP_WHO[s.who].name;
  r.querySelector("u").innerHTML = campRich(s.text);
  r.querySelector("em").textContent = s.at ? "Xem chỗ đó" : "";
  void r.offsetWidth;
  r.classList.add("on");
  let ms = Math.min(12e3, 3600 + s.text.length * 52);
  CAMP_RADM = { at: s.at || null, u: performance.now() + ms };
  clearTimeout(CAMP_RADT);
  CAMP_RADT = setTimeout(campRadioHide, ms);
  yn.ui(P ? 660 : 440, P ? 600 : 400, 0.05, 0.05, "sine");
}
/* nơi vừa được nhắc: vòng xanh trên đất, hoặc mũi tên ở mép màn hình khi nằm ngoài tầm nhìn */
function campRadioMark() {
  let m = CAMP_RADM;
  if (!m || !m.at || performance.now() > m.u) return;
  let [x, y] = vt.toScreen(m.at.x, vt.heightAt(m.at.x, m.at.z) + 0.3, m.at.z),
    t = performance.now() / 1e3,
    bot = pi - (xt("bar").offsetHeight || 100) - 16;
  if (x > 20 && x < Ge - 20 && y > 84 && y < bot) {
    let k = (t * 0.8) % 1;
    pn(m.at.x, m.at.z, 15, "rgba(95,225,255,.85)", 2.5);
    Wt.globalAlpha = 1 - k;
    pn(m.at.x, m.at.z, 15 + 12 * k, "rgba(95,225,255,.9)", 2);
    Wt.globalAlpha = 1;
    jm(m.at.name, x, y - 22, "#5fe1ff", 13, !0);
  } else campArrow(x, y, "#5fe1ff", `${m.at.name} · ${campAway(m.at.x, m.at.z)} ô`);
}
