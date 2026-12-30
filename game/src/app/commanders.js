/**
 * Ba chỉ huy (chọn trong sảnh trước trận, khóa đến hết trận): Tướng Pháo binh, Tướng Bộ binh và Tướng Công trình (app/cong-trinh.js).
 * Hệ số: CMD_CFG (assets/chi_huy/commanders.json). Trận không có chỉ huy (hướng dẫn, trình diễn, chế độ cũ): mt.cmd = null,
 * mọi thứ chạy như trước (Pháo kích ở ô F).
 *  Pháo binh: chỉ phao và ten_lua: tầm tối đa x1,2 (giữ tầm tối thiểu), chu kỳ bắn x0,8 (loạt tên lửa giữ khoảng cách từng quả).
 *             Chiêu F: Pháo kích hiện có, không nhân nội tại.
 *  Bộ binh:   bộ binh +15% máu, +10% sát thương (Thợ Sửa không tăng sát thương); siêu chiến binh +10% máu, +10% sát thương (V60).
 *             Chiêu F: Mưa Thép Đổ Bộ: một tổ 8 ATLAS và 1 Sĩ Quan SM (V60.1; V58 tới V60 là 12), +10% máu và sát thương, miễn sát thương 5 giây, khoang rơi nện mạnh gấp 4 khoang thường, hồi 420 giây mô phỏng, miễn phí, không tính vào giới hạn quân.
 * Titan và mọi loại ngoài danh sách cho phép không nhận gì.
 */
/* ba chỉ huy: khóa trong cấu hình, lớp màu, chiêu F (tên công cụ), chữ ngắn trên ô F */
var CMD_KS = ["artillery", "infantry", "construction"];
var CMD_CLS = { artillery: "arty", infantry: "inf", construction: "eng" };
var CMD_FK = { artillery: "strike", infantry: "rain", construction: "tia" };
var CMD_FN = { artillery: "Pháo kích", infantry: "Mưa Thép", construction: "Phóng tia" };
var CmdSel = "artillery";
try {
  let v = localStorage.getItem("tdtt_cmd");
  v && CMD_KS.includes(v) && (CmdSel = v);
} catch {}
const CMD_RAIN = CMD_CFG.infantry.active;
/* hệ số cho một loại quân dưới chỉ huy hiện tại (giống reference.cjs) */
function cmdK(g, type) {
  let c = g && g.cmd,
    A = CMD_CFG.artillery,
    B = CMD_CFG.infantry;
  if (!c || CMD_CFG.selection.excluded.includes(type)) return null;
  /* công trình có súng: của Tướng Công trình, một người trong đội chọn là đủ */
  if (CMD_CFG.construction.armed.includes(type)) return ctOn(g) ? { range: 1, cycle: 1, hp: 1, dmg: CMD_CFG.construction.passives[0].armedDamage } : null;
  /* chơi chung: nội tại của mọi chỉ huy trong đội cộng cho cả đội */
  if (g.dd) c = g.dd.cmd.includes(A.targets.includes(type) ? "artillery" : "infantry") ? (A.targets.includes(type) ? "artillery" : "infantry") : "";
  if (!c) return null;
  if (c === "construction") return null;
  if (c === "artillery") return A.targets.includes(type) ? { range: A.passives[0].maxRangeMultiplier, cycle: A.passives[1].cycleMultiplier, hp: 1, dmg: 1 } : null;
  let reg = B.regular.includes(type),
    sm = B.sm.includes(type);
  if (!reg && !sm) return null;
  let [H, D] = B.passives;
  return { range: 1, cycle: 1, hp: sm ? H.smMaxHp : H.regularMaxHp, dmg: sm ? D.smDamage : D.excluded.includes(type) ? 1 : D.regularDamage };
}
/* quân chính quy (không tính viện quân Mưa Thép): quân trên bản đồ, khoang quân chưa đáp, hàng trong căn cứ, khoang đã khóa */
Ki.prototype.armyCount = function () {
  let rain = (u) => u && u.source === "steelRain",
    n = 0;
  for (let d of this.defs) rain(d) || ee[d.type].worker || (n += choT(d.type));
  for (let p of this.pods) !p.done && p.kind === "unit" && !rain(khUs(p)[0] || p) && (n += khCho(p));
  for (let b of this.bases) for (let c of b.cargo || []) rain(c.u) || (n += c.u ? choT(c.u.type) : 1);
  for (let s of this.stored) if (s.us && s.sealed) for (let u of s.us) rain(u) || (n += choT(u.type));
  return n;
};
Ki.prototype.rainCount = function () {
  let n = 0;
  for (let d of this.defs) d.source === "steelRain" && n++;
  for (let p of this.pods) !p.done && p.kind === "unit" && (khUs(p)[0] || p).source === "steelRain" && (n += khN(p));
  for (let b of this.bases) for (let c of b.cargo || []) c.u && c.u.source === "steelRain" && n++;
  for (let s of this.stored) if (s.us && s.sealed) for (let u of s.us) u.source === "steelRain" && n++;
  return n;
};
/* SM chính quy (mua), kể cả đang trong khoang */
Ki.prototype.regularSM = function () {
  let n = 0;
  for (let u of this.everyUnit()) SM_TYPES.includes(u.type) && u.hp > 0 && u.source !== "steelRain" && n++;
  for (let p of this.pods) !p.done && p.kind === "unit" && !p.us && SM_TYPES.includes(p.type) && p.source !== "steelRain" && (n += khN(p));
  return n;
};
/* ---------------- Mưa Thép Đổ Bộ ---------------- */
/* hướng địch đông nhất quanh tâm, hoặc hướng từ căn cứ gần nhất tới tâm */
Ki.prototype.rainDir = function (x, z) {
  let sx = 0,
    sz = 0,
    c = 0;
  this.mhash.each(x, z, 170, (m) => {
    if (m.hp <= 0 || m.under || m.den) return;
    let d = At(m.x - x, m.z - z);
    if (d < 1 || d > 160 || !this.canSee(m)) return;
    sx += (m.x - x) / d;
    sz += (m.z - z) / d;
    c++;
  });
  if (c && Math.hypot(sx, sz) > 0.2) return Math.atan2(sx, sz);
  let b = this.bases.filter((q) => q.hp > 0).sort((p, q) => At(p.x - x, p.z - z) - At(q.x - x, q.z - z))[0];
  return b ? Math.atan2(x - b.x, z - b.z) : Math.PI / 2;
};
/* các khoang của một lần Mưa Thép (V58): 8 ATLAS và 1 Sĩ Quan SM là một tổ đội duy nhất. ATLAS xuống trước, bốn người một khoang, quây quanh tâm;
   sĩ quan xuống sau cùng ở giữa để vào tổ ngay (cmdLanded). role: [tiến về phía địch, ngang] */
const RAIN_KH = (() => {
  let q = CMD_RAIN.squad,
    L = [{ crew: [q.officer], role: [0, 0] }],
    m = Math.ceil(q.count / q.perPod);
  for (let k = 0; k < m; k++) {
    let a = (k / m) * us;
    L.push({ crew: Array(Math.min(q.perPod, q.count - k * q.perPod)).fill(q.unit), role: [Math.cos(a) * 16, Math.sin(a) * 16] });
  }
  /* chọn chỗ cho sĩ quan trước (giữa tâm), nhưng sĩ quan xuống sau cùng */
  L.forEach((o, i) => (o.t = CMD_RAIN.prepareSec + (((i || L.length) - 1) * CMD_RAIN.landingWindowSec) / (L.length + 2)));
  return L;
})();
var rainTo = () => `${CMD_RAIN.squad.count} ${ee[CMD_RAIN.squad.unit].name} và 1 ${ee[CMD_RAIN.squad.officer].name}`;
/* chỗ đáp cho từng khoang (cỡ, lớp di chuyển, khoảng cách giữa khoang, địa hình, vùng cấm gần ổ quái), tâm khoang trong 30 ô quanh điểm chọn */
Ki.prototype.rainPlan = function (x, z) {
  let R = CMD_RAIN.radius;
  if (this.nearDen(x, z)) return { err: "Tâm quá gần ổ quái" };
  if (!this.map.ok(x, z)) return { err: "Tâm không đặt quân được" };
  let a = this.rainDir(x, z),
    fx = Math.sin(a),
    fz = Math.cos(a),
    rx = fz,
    rz = -fx;
  /* chỗ chật thì cho các khoang đáp sát nhau hơn */
  for (let dan of [0.9, 0.6, 0.35]) {
    let out = [];
    for (let o of RAIN_KH) {
      let type = o.crew[0],
        px = x + fx * o.role[0] + rx * o.role[1],
        pz = z + fz * o.role[0] + rz * o.role[1],
        cls = ee[type].cls,
        gap = kiP({ type, n: o.crew.length }).size * KHG.ban,
        ok = (qx, qz) => At(qx - x, qz - z) <= R && this.map.ok(qx, qz, cls) && !this.nearDen(qx, qz) && out.every((q) => At(q.x - qx, q.z - qz) >= (gap + q.gap) * dan),
        spot = ok(px, pz) ? [px, pz] : null;
      /* ô đội hình bị chắn: lấy chỗ trống gần tâm nhất, để cả tổ đáp sát nhau và nằm trong vòng cờ của sĩ quan */
      for (let r = 0; !spot && r <= R; r += 2)
        for (let k = 0, K = Math.max(1, Math.round(r * 1.2)); k < K && !spot; k++) {
          let g = (k / K) * Math.PI * 2 + r,
            qx = x + Math.cos(g) * r,
            qz = z + Math.sin(g) * r;
          ok(qx, qz) && (spot = [qx, qz]);
        }
      if (!spot) break;
      out.push({ type, crew: o.crew, x: spot[0], z: spot[1], gap, t: o.t });
    }
    if (out.length === RAIN_KH.length) return { slots: out.sort((p, q) => p.t - q.t), dir: a };
  }
  return { err: `Không đủ chỗ đáp cho ${RAIN_KH.length} khoang trong vòng ${R} ô: hãy chọn tâm khác` };
};
/* lý do không dùng được tại (x, z), cho vòng xem trước; tính lại tối đa 6 lần mỗi giây */
Ki.prototype.rainWhy = function (x, z) {
  if (this.cmd !== "infantry") return "Chỉ Tướng Bộ binh dùng được Mưa Thép Đổ Bộ";
  if (this.state !== "play") return "Trận đã kết thúc";
  if (this.rainCd > 0) return `Mưa Thép Đổ Bộ còn hồi ${Math.ceil(this.rainCd)} giây`;
  let now = performance.now(),
    C = this.rainWC;
  if (C && now - C.t < 160 && At(C.x - x, C.z - z) < 2) return C.w;
  let w = this.rainPlan(x, z).err || "";
  this.rainWC = { t: now, x, z, w };
  return w;
};
/* xác nhận: thả mọi khoang ngay, thời gian rơi = mốc chạm đất (dropPod tự cộng weather.dropDelay đúng một lần) */
Ki.prototype.steelRain = function (x, z) {
  if (this.cmd !== "infantry") return "Chỉ Tướng Bộ binh dùng được Mưa Thép Đổ Bộ";
  if (this.state !== "play") return "Trận đã kết thúc";
  if (this.rainCd > 0) return `Mưa Thép Đổ Bộ còn hồi ${Math.ceil(this.rainCd)} giây`;
  let P = this.rainPlan(x, z);
  if (P.err) return P.err;
  let cast = (this.rainN = (this.rainN || 0) + 1),
    bat = ++sqAll(this).bat;
  for (let s of P.slots)
    this.dropCrew(s.crew.slice(), s.x, s.z, s.t, {
      source: "steelRain",
      castId: cast,
      first: 1,
      /* mọi khoang ATLAS chung một lượt nên cùng vào một tổ */
      ...(s.type === CMD_RAIN.squad.unit ? { bat, batN: CMD_RAIN.squad.count } : {}),
    });
  this.rainCd = CMD_RAIN.cooldownSec;
  this.events.push({ k: "rain", x, z, r: CMD_RAIN.radius, cast });
  return "";
};
/* quân Mưa Thép vừa đáp (gọi trong khLand): +10% máu và sát thương tới khi chết, 5 giây đầu không mất máu, chạy nhanh hơn; sĩ quan vào thẳng tổ của lần gọi đó */
function cmdLanded(g, pod, n) {
  if (!n || !pod.first) return;
  let k = CMD_RAIN.statMultiplier;
  n.rainK = k;
  n.hp *= k;
  n.max *= k;
  n.rainProtU = g.time + CMD_RAIN.protectionSec;
  n.rainSpdU = g.time + CMD_RAIN.moveSec;
  n.rainHp = n.hp;
  if (!sqhLa(n)) return;
  let a = g.defs.find((d) => d.type === CMD_RAIN.squad.unit && d.castId === pod.castId && d.source === "steelRain" && d.hp > 0 && d.sq),
    s = a && g.sqGet(a);
  if (!s || s.sqh) return;
  s.sqh = n.id;
  n.sq = s.id;
  g.sqAdopt([n], a);
  /* chỗ chật thì các khoang đáp xa nhau: chưa có lệnh và quanh đó chưa có quái thì cả tổ tụ lại quanh sĩ quan */
  let A = g.defs.filter((d) => d.sq === s.id && d !== n && d.hp > 0 && !d.rt && d.state !== "move" && !d.still);
  if (A.length < 2 || !A.some((d) => At(d.x - n.x, d.z - n.z) > 26) || g.rtsNearFoe(n.x, n.z, 90)) return;
  SQ_AI = 1;
  g.order(new Set(A.map((d) => d.id)), n.x, n.z);
  SQ_AI = 0;
}
/* còn trong thời gian miễn sát thương */
var rainMien = (g, d) => d.rainProtU > g.time;
/* mỗi bước: axit, phóng xạ, sét, mưa axit trừ thẳng vào máu, không qua hurt; trả lại cho quân còn được che */
Ki.prototype.rainStep = function () {
  for (let d of this.defs)
    if (d.rainProtU > this.time) d.hp > 0 && (d.hp < d.rainHp ? (d.hp = d.rainHp) : (d.rainHp = d.hp));
};
/* ---------------- Giao diện: chọn chỉ huy trong sảnh ---------------- */
function cmdLobby() {
  if (xt("cmdPick")) return;
  let box = document.createElement("section");
  box.id = "cmdPick";
  let card = (k, cls) =>
    `<button class="cmd-card ${cls}" data-k="${k}" role="radio" aria-checked="false"><img src="${CMD_CUT[k]}" alt="" draggable="false"><i class="cmd-tick" aria-hidden="true">✓</i><span class="cmd-name">${CMD_CFG[k].name}</span></button>`;
  box.innerHTML = `<p class="st-label">CHỈ HUY</p><div class="cmd-row" role="radiogroup" aria-label="Chọn chỉ huy">${CMD_KS.map((k) => card(k, CMD_CLS[k])).join("")}</div><ul class="cmd-info" aria-live="polite"></ul>`;
  xt("play").before(box);
  let info = box.querySelector(".cmd-info"),
    pick = (k) => {
      CmdSel = k;
      for (let b of box.querySelectorAll(".cmd-card")) b.setAttribute("aria-checked", b.dataset.k === k);
      let C = CMD_CFG[k];
      info.className = "cmd-info " + CMD_CLS[k];
      info.innerHTML =
        C.passives.map((p) => (k === "construction" ? `<li title="${ctPas(p)}"><b>${p.name}</b> ${ctNgan(p)}</li>` : `<li><b>${p.name}</b> ${cmdPasText(k, p)}</li>`)).join("") +
        `<li${k === "construction" ? ` title="${ctSay()}"` : k === "infantry" ? ` title="${rainSay()}"` : ""}><b><kbd>F</kbd>${C.active.name}</b> ${k === "artillery" ? "30 quả đạn rơi khắp vòng ngắm" : k === "construction" ? ctNganF() : rainNgan()}</li>`;
      try {
        localStorage.setItem("tdtt_cmd", k);
      } catch {}
    };
  for (let b of box.querySelectorAll(".cmd-card")) b.onclick = () => pick(b.dataset.k);
  pick(CmdSel);
}
/* chiêu F của Tướng Bộ binh: chữ ngắn trên thẻ, chữ đủ khi rê chuột */
var rainNgan = () => `${rainTo()} một tổ, +${Math.round((CMD_RAIN.statMultiplier - 1) * 100)}% máu và sát thương, ${CMD_RAIN.protectionSec} giây đầu không mất máu`;
var rainSay = () => `${rainTo()} đổ bộ thành một tổ đội, +${Math.round((CMD_RAIN.statMultiplier - 1) * 100)}% máu và sát thương tới khi chết, miễn sát thương ${CMD_RAIN.protectionSec} giây sau khi đáp, khoang rơi mạnh gấp ${CMD_RAIN.impactMultiplier} lần khoang thường. Hồi ${CMD_RAIN.cooldownSec} giây, miễn phí, không tính vào giới hạn quân`;
function cmdPasText(k, p) {
  if (k === "construction") return ctPas(p);
  if (k === "artillery") return p.maxRangeMultiplier ? `Pháo Binh, Xe Phóng Tên Lửa tầm tối đa x${String(p.maxRangeMultiplier).replace(".", ",")}` : `Pháo Binh, Xe Phóng Tên Lửa chu kỳ bắn x${String(p.cycleMultiplier).replace(".", ",")}`;
  return p.regularMaxHp
    ? `bộ binh +${Math.round((p.regularMaxHp - 1) * 100)}% máu tối đa, Praetor / Inferno / Atlas +${Math.round((p.smMaxHp - 1) * 100)}%`
    : `bộ binh +${Math.round((p.regularDamage - 1) * 100)}% sát thương (trừ Thợ Sửa Chữa), Praetor / Inferno / Atlas +${Math.round((p.smDamage - 1) * 100)}%`;
}
/* ô F trong trận: ảnh chỉ huy nhỏ + chiêu của chỉ huy đã chọn */
function cmdHudInit() {
  let b = xt("strike");
  if (!b || !mt) return;
  let c = mt.cmd;
  b.dataset.cmd = String(c);
  for (let k of CMD_KS) b.classList.toggle("cmd-" + CMD_CLS[k], c === k);
  b.innerHTML = c
    ? `<img class="cmd-mini" src="${CMD_CFG[c].portrait}" alt=""><kbd>F</kbd>${CMD_FN[c]}<small id="stk"></small>`
    : '<kbd>F</kbd>Pháo kích<small id="stk"></small>';
  b.title = c ? CMD_CFG[c].name + " · " + CMD_CFG[c].active.name : "Pháo kích";
  rtsCaps();
}
function cmdKey() {
  return (mt && CMD_FK[mt.cmd]) || "strike";
}
/* bảng hệ số theo loại, tính một lần mỗi trận */
var CMD_ONE = { range: 1, cycle: 1, hp: 1, dmg: 1 };
function cmdOf(g, type) {
  let c = g.cmdC || (g.cmdC = {});
  return c[type] || (c[type] = cmdK(g, type) || CMD_ONE);
}
{
  let sd = Ki.prototype.stepDefs;
  Ki.prototype.stepDefs = function (t) {
    try {
      return sd.call(this, t);
    } finally {
      this.atk = null;
    }
  };
}
