/**
 * Tổ đội, cấp và tự rút trên giao diện (V43).
 *  - Chọn quân: Ne.add và Ne.delete luôn tác động lên cả tổ, nên mọi lối chọn (bấm, kéo khung, bấm đúp, bản đồ, quân đoàn, chiến dịch) đều ra trọn tổ.
 *  - Thẻ tổ nổi trên đầu mỗi tổ bộ binh: chân dung, số người, vạch cấp, máu chung, dấu đang rút hoặc đang đi ghép. Bấm vào thẻ là chọn tổ.
 *  - Xe và máy bay: vạch cấp cạnh thanh máu.
 * Chỉ đọc mô phỏng, không ghi. Thẻ vẽ sẵn vào canvas nhỏ rồi dán lại nên không tốn công vẽ chữ mỗi khung hình.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
{
  let add = Ne.add,
    del = Ne.delete;
  Ne.add = function (id) {
    if (mt && mt.sqs) for (let i of mt.sqMates(id)) add.call(this, i);
    return add.call(this, id);
  };
  Ne.delete = function (id) {
    if (mt && mt.sqs) for (let i of mt.sqMates(id)) del.call(this, i);
    return del.call(this, id);
  };
}
var SQU = { img: {}, pic: new Map(), box: [], sel: 0, dpr: 0 };
/* tổ vừa ghép hoặc vừa có người mới: đang chọn một người thì chọn cả tổ. SQU.sel = số nhóm đang chọn (mỗi tổ hoặc mỗi xe là một) */
function sqSelFix() {
  SQU.sel = 0;
  if (!Ne.size || !mt.sqs) return;
  let S = new Set();
  for (let d of mt.defs)
    if (Ne.has(d.id) && d.hp > 0) {
      if (!d.sq) SQU.sel++;
      else if (!S.has(d.sq)) S.add(d.sq), SQU.sel++, Ne.add(d.id);
    }
}
/* người đứng tên của tổ: vòng tầm bắn chỉ vẽ một lần cho cả tổ */
var sqLead = (d) => !d.sq || mt.sqGet(d)?.m[0] === d.id;
/* một nhóm quân đang ở cấp nào: [thấp nhất, cao nhất, trung bình] */
function lvOf(L) {
  let a = 9,
    b = -1,
    s = 0,
    n = 0;
  for (let d of L) LV_CFG.no[d.type] || ((a = Math.min(a, d.lv)), (b = Math.max(b, d.lv)), (s += d.lv), n++);
  return n ? [a, b, Math.round(s / n)] : null;
}
/* vạch cấp trong bảng chữ */
var lvTag = (n) => (n ? `<span class="lvv">${"<i></i>".repeat(n)}</span>` : "");
/* vạch chữ V xếp chồng như quân hàm, (x, y) là đáy */
function lvDraw(g, x, y, n, w = 7) {
  g.beginPath();
  for (let i = 0; i < n; i++) {
    let v = y - i * 3.4;
    g.moveTo(x - w / 2, v);
    g.lineTo(x, v - 3);
    g.lineTo(x + w / 2, v);
  }
  g.lineWidth = 3;
  g.strokeStyle = "rgba(4,6,12,.9)";
  g.stroke();
  g.lineWidth = 1.7;
  g.strokeStyle = "#ffd24a";
  g.stroke();
}
/* thẻ tổ vẽ sẵn: loại, số người, cấp, đang chọn, việc (0 không, 1 rút về chữa, 2 đi ghép), nhỏ */
function sqPic(t, n, lv, on, job, small, co = 0) {
  let k = `${t}|${n}|${lv}|${on}|${job}|${small}|${co}`,
    c = SQU.pic.get(k);
  if (c) return c;
  let im = SQU.img[t];
  if (!im && Ac[t]) (im = SQU.img[t] = new Image()), (im.onload = () => SQU.pic.clear()), (im.src = Ac[t]);
  let h = small ? 15 : 20,
    pw = small ? 0 : 20,
    w = pw + (n > 9 ? 19 : 13) + (lv ? 11 : 0) + (job ? 13 : 0) + (co ? 12 : 0) + (small ? 3 : 2);
  c = document.createElement("canvas");
  c.w = w;
  c.h = h;
  c.width = Math.ceil((w + 2) * SQU.dpr);
  c.height = Math.ceil((h + 2) * SQU.dpr);
  let g = c.getContext("2d");
  g.setTransform(SQU.dpr, 0, 0, SQU.dpr, SQU.dpr, SQU.dpr);
  g.fillStyle = on ? "rgba(8,44,34,.92)" : "rgba(8,13,22,.86)";
  g.strokeStyle = on ? "#7dffb0" : job === 1 ? "#ffb43a" : "#4a6484";
  g.lineWidth = on ? 1.6 : 1;
  g.beginPath();
  g.roundRect(0, 0, w, h, 3);
  g.fill();
  if (pw && im && im.complete && im.naturalWidth) {
    g.save();
    g.beginPath();
    g.roundRect(1, 1, pw - 2, h - 2, 2);
    g.clip();
    /* cắt sát người, sáng hơn một chút cho dễ nhận ở cỡ nhỏ */
    let q = im.naturalWidth;
    g.filter = "brightness(1.5) contrast(1.05)";
    g.drawImage(im, q * 0.2, q * 0.08, q * 0.6, q * 0.6, 0, 0, pw, h);
    g.filter = "none";
    g.restore();
  }
  g.beginPath();
  g.roundRect(0, 0, w, h, 3);
  g.stroke();
  let x = pw + 2;
  g.font = `700 ${small ? 11 : 13}px BV, sans-serif`;
  g.textAlign = "left";
  g.textBaseline = "middle";
  g.fillStyle = "#f2f7ff";
  g.fillText(String(n), x, h / 2 + 0.5);
  x += n > 9 ? 17 : 10;
  if (lv) lvDraw(g, x + 4.5, h / 2 + 1.5 + lv * 1.7, lv), (x += 11);
  if (job) {
    g.fillStyle = job === 1 ? "#ffb43a" : "#8fd8ff";
    g.font = `700 ${small ? 11 : 12}px BV, sans-serif`;
    g.fillText(job === 1 ? "✚" : "⇄", x, h / 2 + 0.5);
    x += 13;
  }
  /* cờ lệnh: tổ này đang hộ vệ một sĩ quan */
  if (co) {
    g.strokeStyle = "#ffe0a0";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x + 1.5, 3);
    g.lineTo(x + 1.5, h - 3);
    g.stroke();
    g.fillStyle = "#ff5a3c";
    g.beginPath();
    g.moveTo(x + 2, 3);
    g.lineTo(x + 9.5, 3);
    g.lineTo(x + 7, 6.5);
    g.lineTo(x + 9.5, 10);
    g.lineTo(x + 2, 10);
    g.fill();
  }
  SQU.pic.size > 500 && SQU.pic.clear();
  SQU.pic.set(k, c);
  return c;
}
/* thẻ của mọi tổ đang thấy, vẽ sau cùng trong lớp phủ */
function sqOver(zoom) {
  SQU.box.length = 0;
  if (!mt.sqs) return;
  if (SQU.dpr !== po) (SQU.dpr = po), SQU.pic.clear();
  let G = new Map(),
    T = mt.time,
    A = [];
  for (let d of mt.defs) {
    if (!d.sq || !(d.hp > 0) || d.state === "board" || (d.lc && !Ne.has(d.id))) continue;
    let a = G.get(d.sq);
    if (sqhLa(d)) continue;
    a || G.set(d.sq, (a = { t: d.type, n: 0, x: 0, z: 0, hp: 0, mx: 0, lv: 0, up: 0, id: d.id, fall: 0, sel: 0, X: 1e9, x1: -1e9, Z: 1e9, z1: -1e9 }));
    a.n++;
    a.x += d.x;
    a.z += d.z;
    a.hp += d.hp;
    a.mx += d.max;
    a.lv += d.lv;
    d.fall && (a.fall = 1);
    d.lvT > 0 && T - d.lvT < 3 && (a.up = Math.max(a.up, 3 - (T - d.lvT)));
    Ne.has(d.id) && (a.sel = 1);
  }
  for (let [id, a] of G) {
    let x = a.x / a.n,
      z = a.z / a.n,
      [sx, sy] = vt.toScreen(x, vt.heightAt(x, z) + ee[a.t].h + 3.5, z);
    if (sx < -30 || sx > Ge + 30 || sy < -20 || sy > pi + 40) continue;
    A.push([sy, sx, a, id]);
  }
  A.sort((p, q) => q[0] - p[0]);
  let small = zoom < 3.6 ? 1 : 0;
  for (let [sy, sx, a, id] of A) {
    let s = mt.sqs.L[id],
      c = sqPic(a.t, a.n, Math.round(a.lv / a.n), a.sel, a.fall ? 1 : s && s.to ? 2 : 0, small, s && s.sqh ? 1 : 0),
      X = Math.round(sx - c.w / 2),
      Y = Math.round(sy - c.h),
      full = c.h + 5;
    /* thẻ chồng nhau thì nâng thẻ ở xa lên */
    for (let k = 0; k < 4; k++) {
      let o = SQU.box.find((b) => X < b[0] + b[2] + 1 && X + c.w + 1 > b[0] && Y < b[1] + b[3] && Y + full > b[1]);
      if (!o) break;
      Y = o[1] - full;
    }
    SQU.box.push([X, Y, c.w, full, a.id]);
    Wt.drawImage(c, X - 1, Y - 1, c.width / po, c.height / po);
    let k = a.hp / a.mx;
    Wt.fillStyle = "rgba(4,6,12,.8)";
    Wt.fillRect(X, Y + c.h + 1, c.w, 4);
    Wt.fillStyle = k < FB_CFG.hp ? "#ff5d7d" : k < 0.65 ? "#ffcf5a" : "#6fe3a0";
    Wt.fillRect(X + 0.5, Y + c.h + 1.5, (c.w - 1) * Math.max(0, k), 3);
    if (a.up > 0) lvFlash(X + c.w / 2, Y - 4, a.up);
  }
}
/* mũi tên vàng bay lên trong ba giây khi vừa lên cấp */
function lvFlash(x, y, t) {
  let k = 3 - t;
  Wt.globalAlpha = Math.min(1, t);
  Mi("▲ Lên cấp", x, y - k * 5, "#ffd24a", 12);
  Wt.globalAlpha = 1;
}
/* cấp của xe, máy bay: vạch bên trái thanh máu. Chỉ hiện khi đang chọn, đang bị thương hoặc nhìn đủ gần */
function lvMark(d, x, y, w) {
  if (d.sq || LV_CFG.no[d.type]) return;
  d.lv && lvDraw(Wt, x - w / 2 - 7, y + 3 + d.lv * 0.8, d.lv);
  d.fall && Mi("✚", x + w / 2 + 9, y + 6, "#ffb43a", 12);
  let u = mt.time - d.lvT;
  d.lvT > 0 && u >= 0 && u < 3 && lvFlash(x, y - 6, 3 - u);
}
/* bấm trúng thẻ tổ */
{
  let hit = g5;
  g5 = function (x, y) {
    let d = hit(x, y);
    if (d || !SQU.box.length) return d;
    let b = SQU.box.find((q) => x >= q[0] - 2 && x <= q[0] + q[2] + 2 && y >= q[1] - 2 && y <= q[1] + q[3] + 2);
    return b ? mt.defs.find((q) => q.id === b[4]) || null : null;
  };
}
/* ---------- chữ trong bảng ---------- */
/* câu trạng thái: việc máy tự làm nói trước lệnh cũ */
{
  let say = Ki.prototype.rtsSay;
  Ki.prototype.rtsSay = function (d) {
    if (d.fall) return d.state === "move" || d.acDest ? "Rút về chữa" : "Đang được chữa";
    let s = this.sqGet(d);
    if (s && s.to) return "Đi ghép tổ";
    if (d.san && d.sanG) return "Săn chỉ huy";
    if (s && sqhLa(d) && !d.rt && d.state !== "move") return `Dẫn tổ ${ee[s.t].short}`;
    return say.call(this, d);
  };
}
/* phần tổ và cấp cho thanh chọn quân của bố cục RTS */
function sqSelSay(L) {
  let S = new Set(),
    v = lvOf(L);
  for (let d of L) d.sq && S.add(d.sq);
  return (
    (S.size ? `<em class="sq" title="Số tổ bộ binh đang chọn">quân · ${S.size} tổ</em>` : "") +
    (v && v[1] > 0
      ? `<span class="lv" title="Cấp ${v[0] === v[1] ? v[0] + 1 : `${v[0] + 1} tới ${v[1] + 1}`}: +${Math.round(LV_CFG.step * 100)}% máu và sát thương mỗi cấp">${lvTag(v[2])}${v[0] === v[1] ? LV_CFG.names[v[1]] : `Cấp ${v[0] + 1}–${v[1] + 1}`}</span>`
      : "")
  );
}
/* dòng tổ và cấp trong bảng chi tiết của một quân */
function sqInfo(d) {
  if (LV_CFG.no[d.type]) return "";
  let s = mt.sqGet(d),
    n = LV_CFG.xp[d.lv + 1];
  return (
    sqhInfo(d, s) +
    `${s && !sqhLa(d) ? `Tổ ${s.m.length}/${sqRain(d) ? Math.max(SQ_CAP[d.type], s.peak) : SQ_CAP[d.type]} người${sqRain(d) ? " (Mưa Thép)" : ""} · ` : ""}Cấp ${d.lv + 1} ${LV_CFG.names[d.lv]}${d.lv ? ` <small>(+${Math.round(LV_CFG.step * d.lv * 100)}% máu, sát thương)</small>` : ""}` +
    (n ? `<br><small>Lên cấp sau ${n - d.xp} đợt đánh và sống sót</small>` : "<br><small>Đã ở cấp cao nhất</small>") +
    "<br>"
  );
}
/* nút Tự rút: bật khi mọi quân đang chọn đều được phép tự rút */
function fbHud(b, L) {
  let A = L.filter(fbCan),
    on = A.every((d) => !d.nf);
  b.hidden = !A.length;
  b.classList.toggle("on", on);
  b.setAttribute("aria-pressed", String(on));
  b.title = `Tự rút về chữa: ${on ? "đang bật" : "đang tắt"}. Tổ hoặc xe còn dưới ${Math.round(FB_CFG.hp * 100)}% máu sẽ lui về Trạm Sửa Chữa hay Thợ Sửa gần nhất, hồi ${Math.round(FB_CFG.back * 100)}% thì quay lại. Đang Giữ vị trí thì không bao giờ rút.`;
}
function fbToggle() {
  let r = mt.fbSet(Ne);
  if (!r) return Pe("Quân đang chọn không tự rút.", !0, 2e3);
  Pe(r.on ? `Tự rút về chữa: bật cho ${r.n} quân.` : `Tắt tự rút: ${r.n} quân sẽ đánh tới cùng.`, !1, 2200);
  n1();
}
/* ---------- Săn chỉ huy của tổ siêu chiến binh (units/sm-team.js) ---------- */
var sanCan = (d) => !!(d.team && d.team.one);
function sanHud(b, L) {
  let on = L.every((d) => d.san);
  b.classList.toggle("on", on);
  b.setAttribute("aria-pressed", String(on));
  b.title = `Săn chỉ huy (${rtsKeyName(RTS_KB.san)}): ${on ? "đang bật" : "đang tắt"}. Tổ tự tìm chỉ huy bầy đang thấy trong ${SMT.san} ô, xuyên qua bầy để hạ, xong quay về chỗ cũ. Ra lệnh khác bằng tay thì tổ thôi săn.`;
}
function sanToggle() {
  let r = mt.smSan(Ne);
  if (!r) return Pe("Săn chỉ huy chỉ dành cho tổ Praetor, Inferno hoặc ATLAS.", !0, 2400);
  Pe(r.on ? "Săn chỉ huy: bật. Tổ sẽ tự xuyên bầy tới chỉ huy gần nhất." : "Săn chỉ huy: tắt.", !1, 2200);
  n1();
}
/* ---------- cờ lệnh và tổ hộ vệ của sĩ quan (units/si-quan.js) ---------- */
var sqhPc = (k) => Math.round((k - 1) * 100);
function sqhInfo(d, s) {
  if (sqhLa(d)) {
    let c = SQH.L[d.type];
    return (
      `Cờ lệnh: ${c.sm ? "lính và siêu chiến binh" : "lính thường"} trong ${c.vung} ô bắn nhanh hơn ${sqhPc(SQH.cap)}%, mạnh hơn ${sqhPc(SQH.cap)}%<br>` +
      (s ? `Đang dẫn tổ ${ee[s.t].name} ${s.m.length} người, tổ được +${sqhPc(SQH.ho)}%<br>` : `Chưa vào tổ nào. Tổ được sĩ quan vào sẽ bảo vệ sĩ quan và được +${sqhPc(SQH.ho)}%<br>`)
    );
  }
  return d.coK > 1 ? `<em class="co">⚑ Cờ lệnh: tốc độ bắn và sát thương +${sqhPc(d.coK)}%</em><br>` : "";
}
var sqhChon = () => mt.defs.filter((d) => Ne.has(d.id) && sqhLa(d) && d.hp > 0);
/* nút Vào tổ hoặc Rời tổ. Bố cục Cổ điển không có bước ngắm nên sĩ quan vào tổ hợp lệ gần nhất */
function vaoToggle() {
  let L = sqhChon();
  if (!L.length) return Pe("Chọn một sĩ quan cầm cờ trước.", !0, 2e3);
  if (L.every((d) => d.sq)) {
    let r = mt.sqVao(new Set(L.map((d) => d.id)), 0);
    r.n && Pe("Sĩ quan rời tổ, đứng riêng.", !1, 2200);
    return n1();
  }
  let s = L.find((d) => !d.sq);
  if (RU.live) return RU.aim && RU.aim.k === "vao" ? ((RU.aim = null), n1()) : rtsAim("vao", { si: s.id });
  let b = null,
    bd = 1e9;
  for (let d of mt.defs) {
    let e = At(d.x - s.x, d.z - s.z);
    e < bd && d.hp > 0 && !mt.sqVaoWhy(s, d) && ((bd = e), (b = d));
  }
  vaoTo(s.id, b);
}
function vaoTo(id, d) {
  if (!d) return Pe("Bấm vào một tổ lính hoặc tổ siêu chiến binh.", !0, 2200);
  let r = mt.sqVao(new Set([id]), d.id);
  if (!r.n) return Pe(r.why + ".", !0, 2600);
  Pe(`Sĩ quan vào tổ ${ee[d.type].name}: tổ bảo vệ sĩ quan, bắn nhanh và mạnh hơn ${sqhPc(SQH.ho)}%.`, !1, 3e3);
  Ne.add(d.id);
  Ne.add(id);
  n1();
}
/* vòng cờ lệnh trên đất khi đang chọn sĩ quan */
function coVong() {
  for (let d of mt.defs) if (SQH.L[d.type] && d.hp > 0 && Ne.has(d.id) && d.state !== "board") pn(d.x, d.z, SQH.L[d.type].vung, "#ff9a5c", 1.6, "rgba(255,154,92,.05)", [10, 7]);
  /* quân Mưa Thép đang miễn sát thương: vòng vàng dưới chân thu dần theo thời gian còn lại */
  for (let d of mt.defs)
    if (d.rainProtU > mt.time && d.hp > 0) {
      let k = (d.rainProtU - mt.time) / CMD_RAIN.protectionSec;
      pn(d.x, d.z, d.r * (1.1 + 0.5 * k), `rgba(255,214,120,${0.45 + 0.5 * k})`, 2, `rgba(255,214,120,${0.16 * k})`);
    }
}
/* bố cục Cổ điển: nút nằm trong bảng thông tin quân */
xt("info").addEventListener("pointerdown", (e) => {
  let san = e.target.closest("[data-san]"),
    vao = e.target.closest("[data-vao]");
  if (!san && !vao && !e.target.closest("[data-fall]")) return;
  e.preventDefault();
  e.stopPropagation();
  vao ? vaoToggle() : san ? sanToggle() : fbToggle();
});
/* ---------- báo tin ---------- */
/* true: đã báo. rts = 0 là bố cục Cổ điển, chỉ báo lên cấp để không che trận */
function sqEv(s, rts) {
  if (s.k === "sqmerge") {
    sqSelFix();
    rts && rtsAlert("gt" + s.t, "⇄", `Hai tổ ${ee[s.t].short} nhập làm một: ${s.n} người`, s.x, s.z, 0, 7);
  } else if (s.k === "lvup") rts ? rtsAlert("lv", "▲", `${s.n} quân lên cấp sau đợt vừa rồi`, void 0, void 0, 0, 8) : Pe(`${s.n} quân lên cấp sau đợt vừa rồi.`, !1, 2600);
  else if (s.k === "fall") rts && rtsAlert("fb" + s.t, "✚", `${s.n > 1 ? `Tổ ${ee[s.t].short} ${s.n} người` : ee[s.t].short} rút về chữa`, s.x, s.z, 0, 7);
  else if (s.k === "sansi") rts ? rtsAlert("si", "⚑", "Chỉ huy bầy đang cho quân săn sĩ quan cầm cờ", s.x, s.z, 1, 8) : Pe("Chỉ huy bầy đang cho quân săn sĩ quan cầm cờ.", !0, 2600);
  else return !1;
  return !0;
}
