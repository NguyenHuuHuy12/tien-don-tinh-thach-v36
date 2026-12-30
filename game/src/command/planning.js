/**
 * Tốc độ trận (0×, 0,5×, 1×, 2×) và kế hoạch lúc dừng chiến thuật.
 *  - rtsDo(c) là cửa vào chung của giao diện RTS. Trận đang chạy: làm ngay. Đang 0×: xét trước, ghi vào kế hoạch, chưa trừ tài nguyên và chưa hồi chiêu.
 *  - Chạy tiếp: từng lệnh được xét lại đúng thứ tự (đích, quân, tài nguyên, chỗ) rồi thi hành một lần; lệnh hỏng thì báo lý do.
 *  - Ba khóa thời gian tách rời: oi (menu Dừng), hn.holding / CAMP_HOLD (bảng, hội thoại), RT_SPD (tốc độ). Mở khóa này không mở khóa kia.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var RT_SPD = 1;
var RT_WAS = 1;
var PLAN = [];
var planN = 0;
/* tốc độ đang áp dụng cho mô phỏng: bố cục Cổ điển và sân tập luôn 1× */
var rtsRate = () => (RU.live ? RT_SPD : 1);
const RTS_SPEEDS = [0, 0.5, 1, 2];
function rtsSpeed(v) {
  if (v === RT_SPD) return;
  if (KB.on) return void Pe("Chơi chung luôn chạy ở tốc độ 1×. Muốn dừng: mở bảng Dừng (phím P) rồi bấm Tạm dừng cả đội.", !1, 3500);
  let was = RT_SPD;
  was && (RT_WAS = was);
  RT_SPD = v;
  /* phần lẻ của đồng hồ khi dừng không được chạy bù */
  v === 0 && (Os = 0);
  if (was === 0) planRun();
  if (v === 0) Pe("Dừng chiến thuật: ra lệnh, xây, thả quân đều được ghi vào kế hoạch và chỉ thi hành khi chạy tiếp.", !1, 4200);
  Rn && RU.live && n1();
}
var rtsPlanKey = () => rtsSpeed(RT_SPD ? 0 : RT_WAS);
function rtsSpeedStep(k) {
  let i = RTS_SPEEDS.indexOf(RT_SPD);
  rtsSpeed(RTS_SPEEDS[Math.max(0, Math.min(RTS_SPEEDS.length - 1, i + k))]);
}
/* sang trận khác: kế hoạch cũ không được dính sang */
function planReset() {
  RT_SPD = RT_WAS = 1;
  PLAN = [];
  planN = 0;
}
/* ---------- giá và tên của một việc ---------- */
function planCost(c) {
  if (c.t === "build") return mt.waiting(c.type) ? null : giaCT(c.type);
  if (c.t === "drop") return ee[c.type].cost;
  if (c.t === "call") return c.cost || null;
  return null;
}
function planSum() {
  let s = [0, 0, 0];
  for (let p of PLAN) planCost(p.c)?.forEach((v, i) => (s[i] += v));
  return s;
}
function planName(c) {
  return c.t === "build"
    ? "Xây " + oe[c.type].short
    : c.t === "drop"
      ? "Thả " + dropName(c.type)
      : c.t === "strike"
        ? "Pháo kích"
        : c.t === "rain" || c.t === "tia"
          ? (c.t === "tia" ? CT_F : CMD_RAIN).name
          : c.t === "form"
            ? "Đội hình " + RTS_FORM[c.fm].n.toLowerCase()
            : c.t === "pods"
              ? "Phóng khoang đổ bộ"
              : c.t === "call"
                ? c.name
                : RTS_ORD[c.k].n;
}
/* ---------- thi hành thật ---------- */
function rtsExec(c) {
  let no = (why) => ({ ok: !1, why }),
    ok = (o) => ({ ok: !0, x: c.x, z: c.z, ...o });
  if (c.t === "build") {
    let why = mt.build(c.type, c.x, c.z);
    return why ? no(why) : ok();
  }
  if (c.t === "drop") {
    let why = mt.drop(c.type, c.x, c.z);
    return why ? no(why) : ok();
  }
  if (c.t === "strike") return mt.strikeAt(c.x, c.z) ? (yn.horn(), ok()) : no("Pháo kích đang hồi");
  if (c.t === "rain" || c.t === "tia") {
    let why = c.t === "tia" ? mt.tiaBan(c.x, c.z) : mt.steelRain(c.x, c.z);
    return why ? no(why) : (yn.horn(), ok());
  }
  if (c.t === "form") return mt.rtsForm(new Set(c.ids), c.fm);
  if (c.t === "pods") {
    let why = mt.launchStored(new Set(c.ids), c.x, c.z);
    return why ? no(why) : ok();
  }
  if (c.t === "call") {
    PLAN_RAW = !0;
    let why = "";
    try {
      why = mt[c.fn](...c.args);
    } finally {
      PLAN_RAW = !1;
    }
    return why ? no(why) : ok();
  }
  return mt.issue(c);
}
/* xét trước khi ghi vào kế hoạch: không đổi gì trong trận */
function planWhy(c) {
  let sum = planSum(),
    cost = planCost(c);
  if (cost && cost.some((v, i) => mt.res[i] < v + sum[i])) return "Không đủ tài nguyên sau khi trừ các việc đã ghi trong kế hoạch";
  if (c.t === "build") {
    let K = oe[c.type],
      n = PLAN.filter((p) => p.c.t === "build" && p.c.type === c.type).length;
    if (!mt.waiting(c.type) && mt.count(c.type) + n >= ctMax(mt, c.type)) return `Tối đa ${ctMax(mt, c.type)} ${K.name}`;
    let near = PLAN.find((p) => p.c.t === "build" && At(p.c.x - c.x, p.c.z - c.z) < oe[p.c.type].r + K.r + 1);
    if (near) return "Quá sát công trình khác trong kế hoạch";
    return mt.canBuild(c.type) || mt.spot(c.type, c.x, c.z);
  }
  if (c.t === "drop") {
    let n = PLAN.reduce((s, p) => s + (p.c.t === "drop" ? choL(p.c.type) : 0), 0);
    if (mt.armyCount() + n + choL(c.type) > dcOf(mt)) return `Đã đạt giới hạn ${dcOf(mt)} quân (tính cả kế hoạch)`;
    return mt.canDrop(c.type) || mt.dropWhy(c.type, c.x, c.z);
  }
  if (c.t === "strike") return mt.strike.charges - PLAN.filter((p) => p.c.t === "strike").length < 1 ? "Pháo kích đang hồi" : "";
  if (c.t === "tia") return PLAN.some((p) => p.c.t === "tia") ? `${CT_F.name} đã có trong kế hoạch` : mt.tiaWhy(c.x, c.z);
  if (c.t === "rain") return PLAN.some((p) => p.c.t === "rain") ? "Mưa Thép đã có trong kế hoạch" : mt.rainWhy(c.x, c.z);
  if (c.t === "form" || c.t === "pods" || c.t === "call") return "";
  let L = mt.rtsUnits(c.ids || []);
  if (!L.length) return "Chưa chọn quân nào";
  let F = L.filter((d) => !ee[d.type].worker);
  if (!F.length) return c.k === "move" || c.k === "regroup" || c.k === "retreat" ? "" : "Thợ mỏ chỉ nhận lệnh di chuyển";
  if (c.k === "mute") return F.some(rtsGun) ? "" : "Đơn vị đang chọn không có súng để ngừng bắn";
  return mt.rtsWhy(c, F);
}
function rtsDo(c) {
  if (rtsRate() !== 0) return rtsExec(c);
  let why = planWhy(c);
  if (why) return { ok: !1, why };
  /* lệnh mới (không nối hàng) cho đúng những quân đó thay lệnh cũ còn nằm trong kế hoạch */
  if (!c.t && !c.q && c.k !== "mute") {
    let S = new Set(c.ids);
    PLAN = PLAN.filter((p) => p.c.t || p.c.k === "mute" || !p.c.ids.every((i) => S.has(i)));
  }
  PLAN.push({ n: ++planN, c });
  Rn && n1();
  return { ok: !0, plan: 1, n: c.ids ? mt.rtsUnits(c.ids).length : 1, skip: 0, x: c.x, z: c.z };
}
function planRun() {
  let L = PLAN,
    bad = [],
    n = 0;
  PLAN = [];
  if (!L.length) return;
  for (let p of L) {
    let r = rtsExec(p.c);
    if (r.ok) n++;
    else {
      bad.push(`${planName(p.c)}: ${r.why}`);
      rtsAlert("pl" + p.n, "✖", `${planName(p.c)}: ${r.why}`, p.c.x, p.c.z, 1, 14);
    }
  }
  Pe(`Kế hoạch: ${n}/${L.length} việc đã bắt đầu.${bad.length ? ` Không làm được ${bad.length}: ${bad[0]}.` : ""}`, !!bad.length, 5e3);
}
function planUndo() {
  let p = PLAN.pop();
  p && Pe(`Đã bỏ: ${planName(p.c)}.`, !1, 1500);
  n1();
}
function planClear() {
  PLAN = [];
  n1();
}
/* ---------- những nút mua bán có sẵn (nâng cấp, nghiên cứu, hậu cần, lắp Titan, mô-đun, gọi đợt, đổi đạn): đang 0× thì cũng vào kế hoạch ---------- */
var PLAN_RAW = !1;
{
  let P = Ki.prototype,
    W = {
      upgrade: (g, a) => [`Nâng cấp ${g.upgradeInfo(a[0]).name}`, g.upgradeInfo(a[0]).cost, g.upgradeInfo(a[0]).why],
      research: (g, a) => [`Nghiên cứu ${g.researchInfo(a[0]).name}`, g.researchInfo(a[0]).cost, g.researchInfo(a[0]).why],
      cancelResearch: (g, a) => [`Hủy nghiên cứu ${g.researchInfo(a[0]).name}`, null, ""],
      logistics: (g, a) => [g.logiInfo(a[0]).name, g.logiInfo(a[0]).cost, g.logiInfo(a[0]).why],
      addModule: (g, a) => ["Gắn mô-đun " + oe[a[1]].short, giaCT(a[1], g), ""],
      tyMake: (g, a) => ["Lắp " + ee[a[0]].short, ee[a[0]].cost, g.tyWhy(a[0])],
      callWave: () => ["Gọi đợt ngay", null, ""],
      setWarhead: (g, a) => ["Đổi loại đạn", null, a[1] && !g.tech[a[1]] ? "Chưa nghiên cứu loại đạn này" : ""],
      pack: () => ["Vào khoang đổ bộ", null, ""],
      carpetAt: () => ["Rải thảm", null, ""],
    };
  for (let [fn, info] of Object.entries(W)) {
    let f = P[fn];
    P[fn] = function (...a) {
      if (PLAN_RAW || this !== mt || !Rn || rtsRate() !== 0) return f.apply(this, a);
      let [name, cost, why] = info(this, a);
      if (why) return why;
      if (fn !== "setWarhead" && fn !== "addModule" && PLAN.some((p) => p.c.fn === fn && p.c.args[0] === a[0])) return "Việc này đã có trong kế hoạch";
      a = a.map((v) => (v instanceof Set ? new Set(v) : v));
      let r = rtsDo({ t: "call", fn, args: a, name, cost });
      if (r.ok) Pe(`Ghi vào kế hoạch: ${name}.`, !1, 1800);
      return r.ok ? (fn === "carpetAt" ? !1 : "") : r.why;
    };
  }
}
/* thanh kế hoạch dưới thanh trên cùng */
function planHud() {
  let e = xt("rtPlan"),
    on = RT_SPD === 0;
  if (!e) {
    if (!on) return;
    e = rtsEl("div", "panel rto", `<b>DỪNG CHIẾN THUẬT</b><span></span><button class="u">Bỏ việc cuối</button><button class="c">Xóa hết</button><button class="r">▶ Chạy tiếp</button>`);
    e.id = "rtPlan";
    e.querySelector(".u").onclick = planUndo;
    e.querySelector(".c").onclick = planClear;
    e.querySelector(".r").onclick = () => rtsSpeed(RT_WAS);
    xt("hud").append(e);
  }
  e.hidden = !on;
  if (!on) return;
  let s = planSum();
  campSet(e.querySelector("span"), PLAN.length ? `${PLAN.length} việc${s.some((v) => v) ? ` · dự kiến ${id(s)}` : ""}` : "chưa có việc nào", "innerHTML");
  e.querySelector(".u").disabled = e.querySelector(".c").disabled = !PLAN.length;
}
/* vẽ kế hoạch lên chiến trường: vẽ bởi rtsOver (ui/rts-overlay.js) */
