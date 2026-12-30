/**
 * Giao diện hậu cần của bố cục RTS (V40): sáu ô quân yêu thích, hàng đợi triển khai, bảng biên chế của chín quân đoàn, mẫu công trình.
 *  - Chỉ đọc trận và gọi mt.lgAdd / lgCancel / rosOn / rosSet (command/logistics.js) hoặc rtsDo; không tự trừ tài nguyên.
 *  - Lưu trên máy: tdtt_yeuthich (sáu ID quân), tdtt_mau (mẫu xây). Biên chế và hàng đợi thuộc về trận nên nằm trong trận.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const LGU = { m: "the", n: 1, fav: null, tm: 0 };
function lgFav() {
  if (LGU.fav) return LGU.fav;
  let v = null;
  try {
    v = JSON.parse(localStorage.getItem("tdtt_yeuthich"));
  } catch {}
  return (LGU.fav = (Array.isArray(v) ? v : ["xa_thu", "ong_phong", "phao_thu", "xe_tang"]).filter((t) => lgTypes().includes(t)).slice(0, 6));
}
function lgPin(t) {
  let F = lgFav(),
    i = F.indexOf(t);
  if (i >= 0) F.splice(i, 1);
  else if (F.length >= 6) return Pe("Đã ghim đủ sáu loại. Bấm ★ trên một thẻ đang ghim để bỏ bớt.", !0, 2600);
  else F.push(t);
  try {
    localStorage.setItem("tdtt_yeuthich", JSON.stringify(F));
  } catch {}
  lgHud(!0);
}
/* chữ ngắn của một loại, không kèm số người trong tổ */
var lgName = (t) => ee[t].short;
/* ---------- gắn vào bảng Quân và bảng Công trình (gọi sau mỗi lần thẻ được dựng lại) ---------- */
function rtsRecDock(bar) {
  let mk = (id, tab) => {
      let e = rtsEl("div", "lg");
      e.id = id;
      e.dataset.tab = tab;
      return e;
    },
    T = mk("lgTop", "quan"),
    Q = mk("lgQ", "quan"),
    B = mk("lgB", "quan"),
    P = mk("tplTop", "xay");
  T.innerHTML = `<div class="sub"><button data-m="the">Thẻ quân</button><button data-m="hang">Hàng đợi<b></b></button><button data-m="bc">Biên chế quân đoàn<b></b></button></div><div class="fav"></div>`;
  bar.querySelector(".rt-h").after(T, Q, B, P);
  for (let t of lgTypes()) {
    let c = xt("d_" + t);
    if (!c) continue;
    c.insertAdjacentHTML("beforeend", `<i class="st" data-pin="${t}" title="Ghim hoặc bỏ ghim">★</i><i class="pl" data-add="${t}" title="Xếp một tổ vào hàng đợi: đủ tài nguyên và chỗ thì tự thả">+</i>`);
  }
  if (!bar.dataset.lg) {
    bar.dataset.lg = 1;
    /* ★ và + nằm trong thẻ: chặn trước khi thẻ nhận cú bấm */
    bar.addEventListener("click", lgClick, !0);
    bar.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  lgMode(LGU.m);
}
function lgMode(m) {
  LGU.m = m;
  let bar = xt("bar");
  if (!xt("lgTop")) return;
  for (let k of ["the", "hang", "bc"]) bar.classList.toggle("m-" + k, k === m);
  LGU.kQ = LGU.kB = LGU.kT = "";
  RU.live && lgHud(!0);
}
/* mở bảng biên chế của một quân đoàn */
function lgOpenRos(n) {
  LGU.n = n;
  RU.panel !== "quan" && rtsPanel("quan");
  lgMode("bc");
}
function lgClick(e) {
  if (!RU.live) return;
  let b = e.target.closest("[data-pin],[data-add],[data-m],[data-fav],[data-l]");
  if (!b || !xt("bar").contains(b)) return;
  e.stopPropagation();
  e.preventDefault();
  b.closest("button")?.blur();
  let D = b.dataset;
  if (D.pin) return lgPin(D.pin);
  if (D.m) return lgMode(D.m);
  if (D.fav) return kc(D.fav), n1();
  if (D.add) return lgAsk(D.add, e.shiftKey ? 5 : 1);
  lgDo(D.l, D);
}
function lgAsk(t, n = 1) {
  let p = LGU.at && LGU.g === mt ? LGU.at : null,
    why = mt.lgAdd(t, n, p?.[0], p?.[1]);
  if (why) return Pe(why + ".", !0, 2600);
  Pe(`Xếp hàng: ${n > 1 ? n + " lượt " : ""}${dropName(t)}. Đủ tài nguyên, đủ chỗ và điểm đến an toàn thì tự thả.`, !1, 2200);
  lgHud(!0);
}
/* các nút trong hàng đợi, biên chế, mẫu xây */
function lgDo(k, D) {
  let n = LGU.n,
    R = mt.rosOf(n),
    v = +D.v || 0;
  if (k === "x") mt.lgCancel(+D.i);
  else if (k === "xall") for (let o of [...lgOf(mt).q]) o.ros || mt.lgCancel(o.id);
  else if (k === "at") return rtsAim("rally", { hq: 1 });
  else if (k === "at0") LGU.at = null;
  else if (k === "n") LGU.n = +D.n;
  else if (k === "on") {
    if (!R.on && !Object.keys(R.tg).length && !mt.rosTake(n)) return Pe("Chưa có quân số mục tiêu. Thêm loại quân ở hàng dưới, hoặc gán quân vào quân đoàn này rồi bấm Lấy theo quân đang có.", !0, 3600);
    let bat = !R.on,
      sh = mt.rosOn(n, bat);
    Pe(bat && sh ? `Quân đoàn ${n}: bật tự bổ sung. ${sh} người đang do quân đoàn khác bù nên đã trừ khỏi mục tiêu ở đây.` : bat ? `Quân đoàn ${n}: bật tự bổ sung. Chỉ mua phần còn thiếu và luôn chừa mức dự trữ.` : `Quân đoàn ${n}: tắt tự bổ sung, đơn đang chờ được hủy và trả tiền.`, !1, 3e3);
  } else if (k === "take") mt.rosTake(n) || Pe(`Quân đoàn ${n} chưa có ai để lấy làm mẫu.`, !0, 2200);
  else if (k === "pri") mt.rosPut(n, "pri", +D.v);
  else if (k === "over") mt.rosPut(n, "over", !R.over);
  else if (k === "keep") mt.rosPut(n, "keep", [+D.r, v]);
  else if (k === "tg") mt.rosSet(n, D.t, (R.tg[D.t] || 0) + v * (ee[D.t].squad || 1));
  else if (k === "ros") return rtsAim("rally", { ros: n });
  else if (k === "ros0") mt.rosPut(n, "at", null);
  else if (k === "tpl") return tplPick(+D.i);
  else if (k === "tplx") return tplDel(+D.i);
  else if (k === "tpls") return tplSave();
  lgHud(!0);
}
/* điểm đến vừa chọn trên chiến trường hoặc bản đồ (rtsAimAt gọi) */
function lgAim(a, x, z) {
  let p = mt.map.nearestOk(x, z, 1, 24),
    bad = !p || mt.nearDen(p[0], p[1]);
  if (bad) return Pe(p ? "Quá gần ổ quái, không thả quân xuống đó được." : "Không có chỗ đứng ở đó.", !0, 2400);
  if (a.ros) mt.rosPut(a.ros, "at", p);
  else (LGU.at = p), (LGU.g = mt);
  Pe(`${a.ros ? `Quân bù của quân đoàn ${a.ros}` : "Hàng đợi"} sẽ tới ${rtsArea(p[0], p[1]) || "điểm vừa chọn"}.`, !1, 2400);
  lgHud(!0);
}
/* ---------- vẽ theo nhịp giao diện ---------- */
function lgHud(now) {
  if (!mt || !RU.live) return;
  let t = performance.now();
  if (!now && t - LGU.tm < 280) return;
  LGU.tm = t;
  if (LGU.g !== mt) (LGU.g = mt), (LGU.at = null);
  lgBadge();
  if (RU.panel === "xay") return tplTopHud();
  if (RU.panel !== "quan" || !xt("lgTop")) return;
  let L = lgOf(mt),
    T = xt("lgTop"),
    on = Object.keys(L.ros).filter((n) => L.ros[n].on).length;
  for (let b of T.querySelectorAll("[data-m]")) b.classList.toggle("on", b.dataset.m === LGU.m);
  campSet(T.querySelector('[data-m="hang"] b'), L.q.length ? String(L.q.length) : "");
  campSet(T.querySelector('[data-m="bc"] b'), on ? `${on} đang bật` : "");
  for (let i of xt("bar").querySelectorAll("[data-pin]")) i.classList.toggle("on", lgFav().includes(i.dataset.pin));
  if (LGU.m === "the")
    campSet(
      T.querySelector(".fav"),
      lgFav()
        .map((t) => `<button data-fav="${t}" class="${Te === t ? "on" : ""}${tyIs(t) ? (mt.tyWhy(t) ? " off" : "") : mt.canDrop(t) ? " off" : ""}" title="${ee[t].name}: ${tyIs(t) ? mt.tyWhy(t) || "lắp ở nhà máy" : mt.canDrop(t) || "bấm rồi chọn chỗ thả"}"><img src="${Ac[t]}" alt=""><span>${lgName(t)}</span><i data-add="${t}" title="Xếp hàng">+</i></button>`)
        .join("") + (lgFav().length < 6 ? `<em>Bấm ★ trên thẻ để ghim, tối đa sáu loại</em>` : ""),
      "innerHTML"
    );
  LGU.m === "hang" && lgQHud(L);
  LGU.m === "bc" && lgBHud(L);
}
const LG_ST = { cho: "chờ", giu: "giữ chỗ, sắp thả" };
var lgSay = (o) => (o.why ? o.why : LG_ST[o.st]);
function lgHoldSay() {
  let h = mt.lgHold(),
    n = mt.lgHeld();
  return n ? `Đang giữ ${id(h)} và ${n} chỗ cho đơn sắp thả.` : "Chưa giữ tài nguyên nào.";
}
function lgQHud(L) {
  let G = new Map();
  /* gộp các đơn giống nhau: cùng loại, cùng nơi đặt, cùng lý do */
  for (let o of L.q) {
    let k = o.type + "|" + o.ros + "|" + lgSay(o);
    G.has(k) ? G.get(k).push(o) : G.set(k, [o]);
  }
  let jobs = mt.works.flatMap((w) => w.jobs || []),
    h =
      `<div class="r"><span>Thêm một tổ:</span>${lgTypes().map((t) => `<button data-add="${t}" class="ic" title="${ee[t].name} · ${ee[t].cost.join(" / ")} · ${choL(t)} chỗ"><img src="${Ac[t]}" alt="${lgName(t)}"></button>`).join("")}</div>` +
      `<div class="r"><span>Điểm đến:</span><b>${LGU.at ? rtsArea(...LGU.at) || `${Math.round(LGU.at[0])}, ${Math.round(LGU.at[1])}` : "tự chọn chỗ an toàn cạnh căn cứ"}</b><button data-l="at">Chọn trên bản đồ</button>${LGU.at ? `<button data-l="at0">Mặc định</button>` : ""}</div>` +
      (G.size
        ? [...G.values()]
            .map((A) => `<div class="o"><img src="${Ac[A[0].type]}" alt=""><b>${A.length > 1 ? A.length + " lượt " : ""}${dropName(A[0].type)}</b><em>${A[0].ros ? "quân đoàn " + A[0].ros : "tự đặt"}</em><span>${lgSay(A[0])}</span><button data-l="x" data-i="${A[A.length - 1].id}" title="Hủy một đơn, tiền đã giữ được trả lại đủ">Hủy</button></div>`)
            .join("")
        : `<p>Hàng đợi trống. Bấm + trên thẻ quân hoặc một hình ở trên để xếp hàng.</p>`) +
      (jobs.length ? `<p>Nhà Máy Lắp Ráp Titan: ${jobs.map((j) => `${ee[j.type].short} ${Math.floor((j.t / j.T) * 100)}%`).join(", ")}. Hủy trong bảng Titan.</p>` : "") +
      `<div class="r"><span class="g">${lgHoldSay()} Tổ siêu chiến binh và quân thường xuống bằng khoang ngay khi đủ điều kiện; Titan phải lắp ở nhà máy; Nhà Lính vẫn tự ra quân riêng.</span>${L.q.some((o) => !o.ros) ? `<button data-l="xall">Hủy hết đơn tự đặt</button>` : ""}</div>`;
  campSet(xt("lgQ"), h, "innerHTML");
}
function lgBHud(L) {
  let n = LGU.n,
    R = mt.rosOf(n),
    S = mt.rosStat(n),
    say = (t, v) => (t === "sm" ? `${+(v / 3).toFixed(1)} tổ` : String(v)),
    W = L.q.find((o) => o.ros === n && o.why),
    rows = Object.values(S)
      .filter((s) => s.tg || s.od || s.mk || s.ar || (R.on && s.al))
      .map(
        (s) =>
          `<tr${s.need || s.od ? ' class="mi"' : ""}><td><img src="${Ac[s.t]}" alt="">${lgName(s.t)}</td><td class="tg"><button data-l="tg" data-t="${s.t}" data-v="-1" aria-label="Bớt">−</button><b>${say(s.t, s.tg)}</b><button data-l="tg" data-t="${s.t}" data-v="1" aria-label="Thêm">+</button></td><td>${say(s.t, s.al)}</td><td>${s.od ? say(s.t, s.od) : "·"}</td><td>${s.mk ? s.mk : "·"}</td><td>${s.ar ? say(s.t, s.ar) : "·"}</td><td>${s.need ? say(s.t, s.need) : "·"}</td></tr>`
      )
      .join(""),
    add = lgTypes().filter((t) => !R.tg[t]),
    h =
      `<div class="r nn">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<button data-l="n" data-n="${i}" class="${i === n ? "on" : ""}${L.ros[i]?.on ? " act" : ""}" title="Quân đoàn ${i}${L.ros[i]?.on ? ": đang tự bổ sung" : ""}">${i}</button>`).join("")}<button data-l="on" class="sw${R.on ? " on" : ""}" role="switch" aria-checked="${!!R.on}">${R.on ? "● Tự bổ sung: BẬT" : "○ Tự bổ sung: tắt"}</button><button data-l="take" title="Đặt mục tiêu bằng đúng số quân đang có trong quân đoàn ${n}">Lấy theo quân đang có</button></div>` +
      (rows ? `<table><tr><th>Loại</th><th>Mục tiêu</th><th>Còn sống</th><th>Đã đặt</th><th>Đang lắp</th><th>Đang tới</th><th>Thiếu</th></tr>${rows}</table>` : `<p>Chưa có quân số mục tiêu cho quân đoàn ${n}.</p>`) +
      `<div class="r"><span>Thêm loại:</span>${add.map((t) => `<button data-l="tg" data-t="${t}" data-v="1" class="ic" title="${ee[t].name}"><img src="${Ac[t]}" alt="${lgName(t)}"></button>`).join("")}</div>` +
      `<div class="r"><span>Điểm tập kết:</span><b>${R.at ? rtsArea(...R.at) || `${Math.round(R.at[0])}, ${Math.round(R.at[1])}` : "tự chọn chỗ an toàn gần quân đoàn"}</b><button data-l="ros">Chọn trên bản đồ</button>${R.at ? `<button data-l="ros0">Mặc định</button>` : ""}<span>Ưu tiên:</span>${["Cao", "Thường", "Thấp"].map((s, i) => `<button data-l="pri" data-v="${i}" class="${R.pri === i ? "on" : ""}">${s}</button>`).join("")}</div>` +
      `<div class="r"><span>Luôn chừa lại:</span>${["Thép", "Nguyên Tinh", "Plasma"].map((s, i) => `<em style="color:${pE[i]}">${s}</em><button data-l="keep" data-r="${i}" data-v="-100" aria-label="Bớt ${s}">−</button><b>${R.keep[i]}</b><button data-l="keep" data-r="${i}" data-v="100" aria-label="Thêm ${s}">+</button>`).join("")}</div>` +
      `<div class="r"><button data-l="over" class="${R.over ? "on" : ""}" title="Bộ binh xuống theo tổ đủ người: Xạ Thủ 8, Chống Tăng 4, các loại khác 2. Tắt: thiếu từ nửa tổ trở lên mới đặt thêm một tổ. Bật: thiếu một người cũng đặt cả tổ.">${R.over ? "☑" : "☐"} Cho phép dư khi tổ không tròn</button><span class="g">${R.off || (R.on ? (W ? `Đang chờ: ${W.why.toLowerCase()}. ` : "") + (R.odd ? `Thiếu ${R.odd} người, chưa tới nửa tổ nên chưa đặt. ` : "") + lgHoldSay() : "Đang tắt: không tự tiêu tài nguyên.")}</span></div>`;
  campSet(xt("lgB"), h, "innerHTML");
}
/* chấm trên ô quân đoàn: đang bật bù, và số còn thiếu */
function lgBadge() {
  let G = xt("rtGrp"),
    L = mt.lg;
  if (!G) return;
  let U = null;
  for (let n = 1; n < 10; n++) {
    let e = G.children[n - 1],
      R = L && L.ros[n],
      b = e.querySelector(".ro");
    if (!R || !R.on) {
      b && b.remove();
      continue;
    }
    b || e.append((b = rtsEl("i", "ro")));
    U ||= mt.rosClaim();
    let m = Object.values(mt.rosStat(n, U)).reduce((s, q) => s + (q.tg ? Math.max(0, q.tg - q.al) : 0), 0),
      o = L.q.find((q) => q.ros === n && q.why);
    campSet(b, m ? "↻" + m : "↻");
    b.classList.toggle("w", !!o);
    b.title = `Tự bổ sung đang bật${m ? `, còn thiếu ${m}` : ", đủ quân số"}${o ? ". Đang chờ: " + o.why : ""}. Bấm để mở bảng biên chế.`;
  }
}
/* ---------- mẫu công trình ---------- */
var TPL = { l: null, i: 0, rot: 0, fix: null, c: null, ck: "" };
function tplList() {
  if (TPL.l) return TPL.l;
  let v = null;
  try {
    v = JSON.parse(localStorage.getItem("tdtt_mau"));
  } catch {}
  return (TPL.l = (Array.isArray(v) ? v : []).filter((m) => m && typeof m.n === "string" && Array.isArray(m.it)).map((m) => ({ n: m.n.slice(0, 24), it: m.it.filter((q) => oe[q[0]] && !oe[q[0]].hide && Number.isFinite(q[1]) && Number.isFinite(q[2])).slice(0, 14) })).filter((m) => m.it.length > 1).slice(0, 8));
}
function tplStore() {
  try {
    localStorage.setItem("tdtt_mau", JSON.stringify(tplList()));
  } catch {}
}
/* công trình đang chọn; chưa chọn từ hai cái thì lấy những cái đang nhìn thấy trên màn hình */
function tplSrc() {
  let W = mt.works.filter((w) => zn.has(w.id) && w.hp > 0 && !oe[w.type].hide);
  if (W.length > 1) return [W, "đang chọn"];
  W = mt.works.filter((w) => {
    if (w.hp <= 0 || w.packing !== void 0 || oe[w.type].hide) return !1;
    let [x, y] = vt.toScreen(w.x, vt.heightAt(w.x, w.z), w.z);
    return x > 0 && x < Ge && y > 40 && y < pi;
  });
  return [W.slice(0, 14), "trên màn hình"];
}
function tplSave() {
  let [W] = tplSrc(),
    L = tplList();
  if (W.length < 2) return Pe("Cần ít nhất hai công trình đang chọn hoặc đang nhìn thấy để lưu mẫu.", !0, 2600);
  if (L.length >= 8) return Pe("Đã đủ tám mẫu. Xóa bớt một mẫu trước.", !0, 2400);
  W = W.slice(0, 14);
  let cx = W.reduce((s, w) => s + w.x, 0) / W.length,
    cz = W.reduce((s, w) => s + w.z, 0) / W.length,
    k = 1;
  while (L.some((m) => m.n === "Mẫu " + k)) k++;
  /* chỉ nhớ loại và chỗ đứng tương đối: không nhân bản máu, cấp hay hàng sản xuất */
  L.push({ n: "Mẫu " + k, it: W.map((w) => [w.type, +(w.x - cx).toFixed(1), +(w.z - cz).toFixed(1)]) });
  tplStore();
  Pe(`Đã lưu Mẫu ${k}: ${W.length} công trình.`, !1, 2200);
  lgHud(!0);
}
function tplDel(i) {
  tplList().splice(i, 1);
  tplStore();
  Te === "tpl" && (Te = null);
  lgHud(!0);
}
function tplPick(i) {
  if (!tplList()[i]) return;
  TPL.i = i;
  TPL.fix = null;
  TPL.rot = 0;
  RU.aim = null;
  Te = "tpl";
  n1();
}
function tplRot(d) {
  TPL.rot = (TPL.rot + d + 360) % 360;
  TPL.ck = "";
  n1();
}
/* xét từng chỗ của mẫu tại (x, z). Tiền tính dồn theo thứ tự; khoang nhà đang chờ thì đặt không mất tiền */
function tplCheck(x, z) {
  let M = tplList()[TPL.i];
  if (!M) return null;
  let k = [TPL.i, TPL.rot, Math.round(x * 2), Math.round(z * 2), mt.works.length, mt.pods.length, PLAN.length, Math.floor(performance.now() / 300)].join();
  if (TPL.ck === k) return TPL.c;
  TPL.ck = k;
  let a = (TPL.rot * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a),
    cnt = {},
    wait = {},
    sum = [0, 0, 0],
    part = [0, 0, 0],
    plan = planSum(),
    n = 0,
    I = [];
  for (let [t, dx, dz] of M.it) {
    let K = oe[t],
      X = x + dx * c - dz * s,
      Z = z + dx * s + dz * c,
      free = mt.waiting(t) > (wait[t] || 0),
      cost = free ? [0, 0, 0] : giaCT(t),
      why = "";
    sum = sum.map((v, i) => v + cost[i]);
    if (K.enabled === !1) why = "Công trình này đang tắt";
    else if (!free && mt.count(t) + (cnt[t] || 0) + PLAN.filter((p) => p.c.t === "build" && p.c.type === t).length >= ctMax(mt, t)) why = `Tối đa ${ctMax(mt, t)} ${K.short}`;
    else why = mt.spot(t, X, Z) || (I.some((o) => !o.why && At(o.x - X, o.z - Z) < oe[o.t].r + K.r + 1) ? "Quá sát công trình khác trong mẫu" : "");
    if (!why && cost.some((v, i) => mt.res[i] < part[i] + plan[i] + v)) why = "Không đủ tài nguyên";
    if (!why) {
      part = part.map((v, i) => v + cost[i]);
      n++;
      cnt[t] = (cnt[t] || 0) + (free ? 0 : 1);
      free && (wait[t] = (wait[t] || 0) + 1);
    }
    I.push({ t, x: X, z: Z, why });
  }
  return (TPL.c = { x, z, I, n, sum, part, ok: n === I.length, lack: sum.map((v, i) => Math.max(0, Math.ceil(v + plan[i] - mt.res[i]))) });
}
function tplWhy(C) {
  let g = {};
  for (let o of C.I) o.why && (g[o.why] = (g[o.why] || 0) + 1);
  return Object.entries(g)
    .map(([w, n]) => `${n} chỗ: ${w.toLowerCase()}`)
    .join("; ");
}
/* bấm trái: hợp lệ cả mẫu thì xây hết; có chỗ hỏng thì đứng yên mẫu tại đó, chờ người chơi quyết định */
function tplPlace(x, z, shift) {
  TPL.ck = "";
  let C = tplCheck(x, z);
  if (!C) return void (Te = null);
  if (!C.ok) {
    TPL.fix = [x, z];
    Pe(`Chưa xây: ${tplWhy(C)}.${C.n ? " Bấm trái chỗ khác, xoay mẫu, hoặc bấm nút xây phần hợp lệ ở thanh trên." : ""}`, !0, 3600);
    return n1();
  }
  tplRun(C, shift || RU.rep);
}
function tplRun(C, again) {
  let ok = 0,
    bad = "";
  for (let o of C.I) {
    if (o.why) continue;
    let r = rtsDo({ t: "build", type: o.t, x: o.x, z: o.z });
    r.ok ? (ok++, (RU.last = o.t)) : (bad = r.why);
  }
  TPL.fix = null;
  TPL.ck = "";
  Pe(`${rtsRate() ? "Đang thả" : "Ghi vào kế hoạch"} ${ok}/${C.I.length} công trình của mẫu.${bad ? " Có chỗ không xây được: " + bad : ""}`, !!bad, 2600);
  again || (Te = null);
  rtsPlaced(!!Te);
  n1();
}
/* thanh trên lúc đang đặt mẫu: tổng chi phí, xoay, xây từng phần */
function tplHud() {
  let e = xt("rtTpl"),
    on = RU.live && Te === "tpl";
  if (!e) {
    if (!on) return;
    e = rtsEl("div", "panel rto", `<b></b><span></span><button data-r="-15" title="Shift+R">⟲ 15°</button><button data-r="15" title="R">⟳ 15°</button><button class="pt"></button><button class="cx">Hủy</button>`);
    e.id = "rtTpl";
    e.onclick = (s) => {
      let b = s.target.closest("button");
      if (!b) return;
      b.blur();
      if (b.dataset.r) return tplRot(+b.dataset.r);
      if (b.classList.contains("cx")) return (Te = null), n1();
      TPL.ck = "";
      let C = TPL.fix && tplCheck(...TPL.fix);
      C && C.n && tplRun(C, !1);
    };
    xt("hud").append(e);
  }
  e.hidden = !on;
  if (!on) return void (TPL.fix = null);
  let M = tplList()[TPL.i],
    p = TPL.fix || TPL.at,
    C = p && tplCheck(...p);
  if (!M) return void (Te = null);
  campSet(e.querySelector("b"), `${M.n} · ${M.it.length} công trình`);
  campSet(e.querySelector("span"), C ? `${id(C.sum)} ${C.ok ? "· đặt được cả mẫu" : `· ${C.n}/${C.I.length} chỗ hợp lệ${C.lack.some((v) => v) ? ` · thiếu ${id(C.lack)}` : ""}`}` : "", "innerHTML");
  let b = e.querySelector(".pt"),
    show = !!(TPL.fix && C && !C.ok && C.n);
  b.hidden = !show;
  show && campSet(b, `Chỉ xây ${C.n} chỗ hợp lệ · ${id(C.part)}`, "innerHTML");
}
/* bóng từng công trình trên chiến trường, chữ lý do ngay tại chỗ bị chặn */
function tplDraw() {
  if (!TPL.fix) {
    if (!rd) return;
    TPL.at = vt.toGround(...Fs);
  }
  let C = tplCheck(...(TPL.fix || TPL.at));
  if (!C) return;
  for (let o of C.I) {
    let col = o.why ? "#ff5c7a" : "#7dffb0",
      [x, y] = rtsPt(o.x, o.z);
    pn(o.x, o.z, oe[o.t].r, col, 2, col + "22", o.why ? [5, 5] : null);
    oe[o.t].range && !o.why && pn(o.x, o.z, mt.rangeAt(o.t, o.x, o.z), "rgba(255,208,112,.28)", 1, null, [4, 8]);
    Mi(oe[o.t].short, x, y - 4, "#fff", 11);
    o.why && Mi(o.why, x, y + 11, "#ffb0bd", 11);
  }
}
function tplTopHud() {
  let [W, src] = tplSrc(),
    L = tplList();
  campSet(
    xt("tplTop"),
    `<div class="r"><span>Mẫu xây:</span>${L.map((m, i) => `<span class="tp1${Te === "tpl" && TPL.i === i ? " on" : ""}"><button data-l="tpl" data-i="${i}" title="${Object.entries(m.it.reduce((o, q) => ((o[q[0]] = (o[q[0]] || 0) + 1), o), {})).map(([t, n]) => `${n} ${oe[t].short}`).join(", ")}">${m.n} · ${m.it.length}</button><button data-l="tplx" data-i="${i}" title="Xóa mẫu" aria-label="Xóa ${m.n}">✕</button></span>`).join("")}<button data-l="tpls"${W.length > 1 ? "" : " disabled"}>＋ Lưu mẫu từ ${W.length} công trình ${src}</button></div>`,
    "innerHTML"
  );
}
