/**
 * Chuột, phím và lối ra lệnh của bố cục RTS.
 *  Trái: chọn, kéo chọn, xác nhận khi đang ngắm hoặc đặt. Phải: ra lệnh (hoặc hủy khi đang ngắm, đang đặt). Giữa, hoặc kéo phải: trượt camera.
 *  Mọi lệnh đi qua rtsSend → rtsDo → mt.issue. Bố cục Cổ điển vẫn dùng x5, kE, xo như cũ.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* gửi một lệnh cho quân đang chọn (hoặc c.ids), báo lại bằng dấu đích và một dòng chữ */
function rtsSend(c) {
  c.ids ||= [...Ne];
  let r = rtsDo(c),
    K = RTS_ORD[c.k];
  if (!r.ok) {
    Pe(r.why, !0, 2600);
    yn.ui(220, 180, 0.35, 0.1, "square");
    return r;
  }
  RU.hi?.();
  if (r.x !== void 0) {
    go.push({ x: r.x, z: r.z, t: 0, atk: c.k === "attack" || c.k === "focus" });
    RU.mk.push({ x: r.x, z: r.z, t: performance.now(), col: K.col });
    RU.mk.length > 12 && RU.mk.shift();
  }
  let [sx, sy] = r.x === void 0 ? [0, 0] : vt.toScreen(r.x, vt.heightAt(r.x, r.z), r.z),
    off = r.x !== void 0 && (sx < 0 || sy < 0 || sx > Ge || sy > pi),
    where = r.x === void 0 ? "" : rtsArea(r.x, r.z),
    say = c.k === "mute" ? (r.on ? "Ngừng bắn" : "Bắn trở lại") : K.n;
  /* đích ngoài màn hình, nối hàng, hoặc có người không làm được thì nói rõ bằng chữ; còn lại dấu đích là đủ */
  if (off || c.q || r.skip || r.plan || c.k === "mute" || c.src !== "chuột")
    Pe(`${r.plan ? "Kế hoạch · " : ""}${c.q ? "Nối hàng · " : ""}${say}${c.to ? " → " + c.to : off && where ? " → " + where : ""}: ${r.n} đơn vị${r.skip ? `, ${r.skip} không làm được` : ""}${c.to && where && where !== c.to ? `. Tập kết ở phía ${where}` : ""}.`, !1, 2200);
  yn.ui(900, 700, 0.25, 0.06, "sine");
  n1();
  return r;
}
/* ---------- ngắm lệnh ---------- */
function rtsAim(k, o = {}) {
  Te = null;
  RU.aim = { k, pts: [], ...o };
  let t =
    k === "vao"
      ? "Bấm trái vào tổ lính hoặc tổ siêu chiến binh mà sĩ quan sẽ dẫn. Phải để hủy."
      : k === "rally"
      ? `Bấm trái chỗ ${o.ros || o.hq ? "khoang quân sẽ đáp" : "lính mới sẽ tới đứng"}, trên chiến trường hoặc bản đồ. Phải để hủy.`
      : k === "patrol"
        ? "Tuần tra: bấm trái từng mốc (ít nhất hai), rồi bấm lại nút Tuần tra hoặc Enter để bắt đầu. Phải để hủy."
        : k === "line"
          ? "Tuyến phòng thủ: bấm trái hai đầu mút. Phải để hủy."
          : RTS_ORD[k]?.tg
            ? `${RTS_ORD[k].n}: bấm trái vào ${k === "focus" ? "con quái hoặc ổ" : "đồng đội, thợ mỏ hay công trình"}. Phải để hủy.`
            : `${RTS_ORD[k].n}: bấm trái chỗ muốn tới, trên chiến trường hoặc bản đồ. Giữ Shift để nối hàng. Phải để hủy.`;
  Pe(t, !1, 3600);
  n1();
}
/* nút lệnh hoặc phím lệnh */
function rtsOrdBtn(k, q) {
  let K = RTS_ORD[k];
  if (!Ne.size) return Pe("Chọn quân trước rồi ra lệnh.", !0, 1800);
  if (RU.aim && RU.aim.k === k) {
    if (k === "patrol" && RU.aim.pts.length > 1) return rtsPatrolGo(q);
    RU.aim = null;
    return n1();
  }
  if (K.at || K.tg) return rtsAim(k);
  rtsSend({ k, q, src: "nút" });
}
function rtsPatrolGo(q) {
  let a = RU.aim;
  if (!a || a.k !== "patrol") return;
  if (a.pts.length < 2) return Pe("Tuần tra cần ít nhất hai mốc.", !0, 2e3);
  RU.aim = null;
  rtsSend({ k: "patrol", pts: a.pts, q, src: "nút" });
}
/* bấm trái khi đang ngắm. pick: {m, d, w, b} vật nằm dưới con trỏ, có thể trống khi bấm trên bản đồ */
function rtsAimAt(x, z, q, pick, src) {
  let a = RU.aim,
    k = a.k,
    K = RTS_ORD[k];
  if (k === "vao") return (RU.aim = null), vaoTo(a.si, pick && pick.d), n1();
  if (k === "rally" && (a.ros || a.hq)) return (RU.aim = null), lgAim(a, x, z), n1();
  if (k === "rally") {
    let W = mt.works.filter((o) => (a.w ? o.id === a.w : o.type === "nha_linh"));
    RU.aim = null;
    let p = W.length && mt.map.nearestOk(x, z, 1, 24);
    if (!p) return Pe(W.length ? "Không có chỗ đứng ở đó." : "Nhà lính đó không còn nữa.", !0, 2e3);
    for (let w of W) mt.rpSet(w.id, p[0], p[1]);
    return Pe(`Lính mới của ${W.length > 1 ? W.length + " Nhà Lính" : oe[W[0].type].name} sẽ tới ${rtsArea(p[0], p[1]) || "điểm vừa chọn"}.`, !1, 2400);
  }
  if (k === "patrol") {
    if (!mt.map.nearestOk(x, z, 0, 24)) return Pe("Mốc này không có chỗ đứng.", !0, 2e3);
    a.pts.push([x, z]);
    go.push({ x, z, t: 0 });
    return n1();
  }
  if (k === "line") {
    a.pts.push([x, z]);
    go.push({ x, z, t: 0 });
    if (a.pts.length < 2) return;
    RU.aim = null;
    return rtsLine(a.pts, src);
  }
  if (k === "zone" && !K.tg) {
    q || (RU.aim = null);
    return rtsSend({ k, x, z, r: RTS_CFG.zoneR, q, src });
  }
  let c = { k, x, z, q, src };
  if (K.tg) {
    c.tgt = k === "focus" ? pick.m && { t: "m", id: pick.m.id } : pick.d ? { t: "d", id: pick.d.id } : pick.w ? { t: "w", id: pick.w.id } : pick.b >= 0 ? { t: "b", id: pick.b } : null;
    if (!c.tgt) return Pe(k === "focus" ? "Không có quái nào đang nhìn thấy ở đó." : "Không có đồng đội hay công trình ở đó.", !0, 2e3);
  }
  /* giữ Shift thì ngắm tiếp mốc sau */
  q || (RU.aim = null);
  rtsSend(c);
}
/* tuyến phòng thủ hai đầu mút: chia nhóm dàn đều theo tuyến, quay mặt về phía quái, mỗi đoạn giữ vùng của mình */
function rtsLine(P, src) {
  let L = rtsSel().filter((d) => !ee[d.type].worker),
    [a, b] = P,
    len = At(b[0] - a[0], b[1] - a[1]);
  if (!L.length) return Pe("Chọn quân trước rồi vẽ tuyến.", !0, 2e3);
  let n = Math.max(1, Math.min(6, Math.ceil(len / 60), L.length)),
    ux = (b[0] - a[0]) / (len || 1),
    uz = (b[1] - a[1]) / (len || 1),
    G = Array.from({ length: n }, () => []);
  /* mỗi vai trò rải đều qua các đoạn, người gần đoạn nào thì vào đoạn đó */
  let R = {};
  for (let d of L) (R[rtsRole(d)] ||= []).push(d);
  for (let A of Object.values(R)) {
    A.sort((p, q) => (p.x - a[0]) * ux + (p.z - a[1]) * uz - ((q.x - a[0]) * ux + (q.z - a[1]) * uz));
    A.forEach((d, i) => G[Math.min(n - 1, Math.floor(((i + 0.5) / A.length) * n))].push(d.id));
  }
  let ok = 0,
    why = "";
  G.forEach((ids, i) => {
    if (!ids.length) return;
    let t = ((i + 0.5) / n) * len,
      r = rtsDo({ k: "zone", ids, x: a[0] + ux * t, z: a[1] + uz * t, r: Math.max(30, Math.min(60, len / n / 2 + 18)), fm: "ngang", src });
    r.ok ? ((ok += r.n), RU.mk.push({ x: r.x, z: r.z, t: performance.now(), col: "#9fd4ff" })) : (why = r.why);
  });
  ok ? Pe(`Lập tuyến phòng thủ dài ${Math.round(len)} ô: ${ok} đơn vị chia ${n} đoạn.${why ? " Có đoạn không tới được: " + why : ""}`, !!why, 3200) : Pe(why || "Không lập được tuyến ở đó.", !0, 2600);
  n1();
}
/* ---------- tìm vật dưới con trỏ ---------- */
function rtsMonAt(s, t) {
  let e = null,
    n = 1e9;
  for (let m of mt.mons) {
    if (m.den || m.hp <= 0 || m.under || !mt.canSee(m) || Nt[m.type].spore) continue;
    let [x, y, q] = vt.toScreenK(m.x, vt.heightAt(m.x, m.z) + (m.alt || 0) + (Nt[m.type].h || 4) * 0.45, m.z),
      d = Math.hypot(x - s, y - t);
    d < Math.max(14, m.r * vt.zoom * q * 1.15) && d < n && ((n = d), (e = m));
  }
  return e || bigAtScreen(s, t) || denAtScreen(s, t);
}
var rtsPick = (s, t) => ({ m: rtsMonAt(s, t), d: g5(s, t), w: TE(s, t), b: EE(s, t) });
/* ---------- chuột trái ---------- */
function rtsLeft(s, t, shift, touch) {
  hn.closeMod();
  xt("perf").classList.remove("open");
  let [x, z] = vt.toGround(s, t);
  if (SB && SB.sel && mt.sandbox) return void sbPlace(x, z);
  if (Te) return rtsPlace(x, z, shift);
  if (RU.aim) return rtsAimAt(x, z, shift, rtsPick(s, t), "chuột");
  let d = g5(s, t);
  /* thẻ của chính tổ đang chọn che lên Lô Cốt: chạm vào đó vẫn là cho họ vào trong */
  if (touch && d && Ne.has(d.id) && lcIs(TE(s, t))) return rtsRight(s, t, !1);
  if (d) {
    mn = -1;
    zn.clear();
    Oe.clear();
    yo();
    if (shift) Ne.has(d.id) ? Ne.delete(d.id) : Ne.add(d.id);
    else Ne.clear(), Ne.add(d.id);
    return n1();
  }
  let p = p5(s, t);
  if (p) {
    mn = -1;
    yo();
    shift || (Ne.clear(), zn.clear(), Oe.clear());
    shift && Oe.has(p.id) ? Oe.delete(p.id) : Oe.add(p.id);
    return n1();
  }
  /* cảm ứng không có nút phải: đang chọn quân mà chạm đất, chạm quái thì là ra lệnh, như trước */
  if (touch && (Ne.size || Oe.size)) return rtsRight(s, t, !1);
  let w = TE(s, t);
  if (!w && tgSelAt(s, t, shift)) return Ne.clear(), zn.clear(), Oe.clear();
  tgUnsel();
  if (w) {
    if (shift) zn.has(w.id) ? zn.delete(w.id) : zn.add(w.id);
    else Ne.clear(), Oe.clear(), zn.clear(), zn.add(w.id);
    mn = -1;
    return n1();
  }
  let b = EE(s, t);
  if (b >= 0) {
    if (shift) return;
    Ne.clear();
    zn.clear();
    Oe.clear();
    mn = b;
    return n1();
  }
  let m = rtsMonAt(s, t);
  if (m) {
    let N = Nt[m.type];
    return Pe(m.den ? `Ổ quái ${m.den} · máu ${Math.ceil(m.hp)}/${m.max}. Chọn quân rồi bấm phải vào ổ để đánh.` : `${N.name} · máu ${Math.ceil(m.hp)}/${Math.round(m.max)}${rtsAir(m) ? " · đang bay" : ""}`, !1, 2600);
  }
  /* đất trống: bỏ chọn, không bao giờ ra lệnh đi */
  let had = Ne.size || zn.size || Oe.size || mn >= 0;
  if (!shift) {
    Ne.clear();
    zn.clear();
    Oe.clear();
    mn = -1;
    yo();
    rtsPanel(null);
    had && n1();
  }
  /* chưa chọn gì mà bấm đất: xem địa hình ở đó */
  Ci = had || (Ci && performance.now() < Ci.until && Math.hypot(Ci.x - s, Ci.y - t) < 24) ? null : { x: s, y: t, until: performance.now() + 3500 };
}
/* xác nhận chỗ đặt: nhà, quân, pháo kích, Mưa Thép, mẫu xây */
function rtsPlace(x, z, shift) {
  let k = Te,
    rep = shift || RU.rep,
    c;
  if (k === "tpl") return tplPlace(x, z, shift);
  if (k === "b:tuong") return tgPoint(x, z);
  if (k === "rain" || k === "strike" || k === "tia") c = { t: k, x, z };
  else if (k.startsWith("b:")) c = { t: "build", type: k.slice(2), x, z };
  else c = { t: "drop", type: k, x, z };
  let r = rtsDo(c);
  /* hỏng thì giữ nguyên công cụ và nói lý do */
  if (!r.ok) return Pe(r.why, !0, 2400);
  if (c.t === "build") RU.last = c.type;
  if (c.t === "tia") Pe(r.plan ? `Kế hoạch: ${CT_F.name}` : tiaBao(), !1, 2800);
  else if (c.t === "rain") Pe(r.plan ? "Kế hoạch: Mưa Thép Đổ Bộ" : `Mưa Thép Đổ Bộ: ${RAIN_KH.length} khoang lớn đang rơi`, !1, 2500);
  else if (r.plan) Pe(`Ghi vào kế hoạch: ${planName(c)}.`, !1, 1500);
  c.t === "drop" && yn.ui(900, 260, 0.5, 0.12, "sine");
  let more = (c.t === "build" && !mt.canBuild(c.type)) || (c.t === "drop" && !mt.canDrop(c.type));
  if (!(rep && more)) Te = null;
  rtsPlaced(!!Te);
  n1();
}
/* ---------- chuột phải ---------- */
/* Bộ binh đứng thành đám đông (tới 400 quân): bấm phải trúng một người lính là đi tới chỗ đó, không phải hộ tống riêng người ấy.
 * Bấm phải vào xe, siêu chiến binh, sĩ quan, Titan, máy bay, thợ mỏ vẫn là hộ tống; muốn hộ tống một tổ lính thì dùng nút Hộ tống. */
const RTS_LINH = new Set(["xa_thu", "ban_tia", "ong_phong", "cong_binh", "phao_thu"]);
function rtsRight(s, t, shift, ctrl) {
  if (RU.aim) {
    if (RU.aim.k === "patrol" && RU.aim.pts.length) RU.aim.pts.pop();
    else RU.aim = null;
    return n1();
  }
  if (tgBackOut()) return;
  if (Te) return (Te = null), n1();
  if (SB && SB.sel) return (SB.sel = null), sbBuild();
  let [x, z] = vt.toGround(s, t);
  if (Oe.size) {
    let ids = [...Oe];
    if (rtsRate() === 0) {
      let r = rtsDo({ t: "pods", ids, x, z });
      return r.ok ? Oe.clear() : Pe(r.why, !0, 2400);
    }
    return SE(x, z);
  }
  if (!Ne.size) return;
  let m = rtsMonAt(s, t);
  if (m) return rtsSend({ k: "focus", tgt: { t: "m", id: m.id }, x: m.x, z: m.z, q: shift, src: "chuột" });
  if (ctrl) return rtsSend({ k: "attack", x, z, q: shift, src: "chuột" });
  /* bộ binh vào Lô Cốt; quân khác trong nhóm đứng bảo vệ quanh đó */
  let lc = TE(s, t);
  if (lcIs(lc) && !shift && lcAsk(lc)) {
    let R = rtsSel().filter((q) => !LC.slot[q.type] && !ee[q.type].worker);
    R.length && rtsDo({ k: "escort", ids: R.map((q) => q.id), tgt: { t: "w", id: lc.id }, x: lc.x, z: lc.z, src: "chuột" });
    return n1();
  }
  let d = g5(s, t),
    army = rtsSel().some((q) => !ee[q.type].worker);
  d && RTS_LINH.has(d.type) && (d = null);
  if (army && d && !(Ne.has(d.id) && Ne.size === 1) && !Ne.has(d.id)) return rtsSend({ k: "escort", tgt: { t: "d", id: d.id }, x: d.x, z: d.z, q: shift, src: "chuột" });
  let w = army && !d && TE(s, t);
  if (w) return rtsSend({ k: "escort", tgt: { t: "w", id: w.id }, x: w.x, z: w.z, q: shift, src: "chuột" });
  rtsSend({ k: "move", x, z, q: shift, src: "chuột" });
}
/* kéo khung chọn: ưu tiên quân chiến đấu; khung chỉ có thợ mỏ thì chọn thợ */
function rtsBox(s, t, e, n, add) {
  let r = Math.min(s, e),
    o = Math.max(s, e),
    a = Math.min(t, n),
    c = Math.max(t, n),
    l = (u, h) => u >= r && u <= o && h >= a && h <= c,
    F = [],
    W = [];
  for (let u of mt.defs) {
    if (u.state === "board" || u.lc || !(l(...vt.toScreen(u.x, m5(u), u.z)) || l(...vt.toScreen(u.x, vt.heightAt(u.x, u.z), u.z)))) continue;
    (ee[u.type].worker ? W : F).push(u.id);
  }
  add || (Ne.clear(), Oe.clear());
  zn.clear();
  mn = -1;
  yo();
  for (let i of F.length || (add && Ne.size) ? F : W) Ne.add(i);
  if (!Ne.size)
    for (let u of mt.stored) u.sealed && l(...vt.toScreen(u.x, vt.heightAt(u.x, u.z) + kiP(u).size * Rs * 0.4, u.z)) && Oe.add(u.id);
  n1();
}
/* bấm đúp: mọi quân cùng loại trên màn hình */
function rtsDbl(s, t, add) {
  let d = g5(s, t);
  if (!d) {
    if (!p5(s, t)) return;
    Ne.clear();
    zn.clear();
    Oe.clear();
    for (let n of mt.stored) n.sealed && Oe.add(n.id);
    return n1();
  }
  add || Ne.clear();
  Oe.clear();
  zn.clear();
  for (let e of mt.defs) {
    let [n, i] = vt.toScreen(e.x, m5(e), e.z);
    e.type === d.type && e.state !== "board" && !e.lc && n > 0 && n < Ge && i > 0 && i < pi && Ne.add(e.id);
  }
  n1();
}
/* thả chuột trên chiến trường (y5 gọi khi bố cục RTS đang bật) */
function rtsUp(s, tn_, box) {
  if (tn_.b === 2) return tn_.moved || rtsRight(s.clientX, s.clientY, s.shiftKey, s.ctrlKey || s.metaKey);
  if (tn_.b !== 0) return;
  if (box) return (RU.aim || Te) ? 0 : rtsBox(...box, s.shiftKey);
  if (!tn_.moved && s.altKey && KB.on) return void puChi(...vt.toGround(s.clientX, s.clientY));
  tn_.moved || rtsLeft(s.clientX, s.clientY, s.shiftKey, tn_.touch);
}
/* Ctrl+A: mọi quân chiến đấu còn ở ngoài trận, không kéo theo thợ, công trình, khoang, quân đang vận chuyển */
function rtsAll() {
  zn.clear();
  Oe.clear();
  Ne.clear();
  mn = -1;
  Te = RU.aim = null;
  for (let d of mt.defs) d.state !== "board" && !d.lc && !d.exit && !ee[d.type].worker && d.hp > 0 && Ne.add(d.id);
  Pe(Ne.size ? `Đã chọn ${Ne.size} quân chiến đấu.` : "Chưa có quân chiến đấu nào.", !Ne.size, 2e3);
  n1();
}
/* Esc: hộp thoại trên cùng → ngắm → công cụ → bảng mở → bỏ chọn */
function rtsEsc() {
  if (!xt("packBox").hidden) return yo();
  if (hn.labOpen) return hn.closeLab();
  if (hn.modOpen) return hn.closeMod();
  if (xt("perf").classList.contains("open")) return xt("perf").classList.remove("open");
  if (!Lr.hidden) return RU.aim || Te ? ((RU.aim = Te = null), n1()) : Lc(!1);
  if (RU.aim) return (RU.aim = null), n1();
  if (tgBackOut()) return;
  if (Te) return (Te = null), n1();
  if (SB && SB.sel) return (SB.sel = null), sbBuild();
  if (RU.panel) return rtsPanel(null, !0);
  tgUnsel();
  Ne.clear();
  zn.clear();
  Oe.clear();
  mn = -1;
  n1();
}
/* ---------- phím ---------- */
function rtsKey(s) {
  let c = s.code,
    ctl = s.ctrlKey || s.metaKey,
    dg = /^(Digit|Numpad)([1-9])$/.exec(c);
  if (xt("rtKeys") && !xt("rtKeys").hidden) return rtsKeysKey(s);
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(s.target?.tagName) && s.target.type !== "checkbox") return;
  if (!oi && !hn.labOpen && !CAMP_HOLD) {
    if (dg && (ctl || s.altKey)) return s.preventDefault(), rtsGrpSet(+dg[2], s.shiftKey);
    if (ctl && c === "KeyA") return s.preventDefault(), rtsAll();
  }
  if (ctl || s.altKey) return;
  if (c === "KeyP") return hn.labOpen && hn.closeLab(), cd(!oi);
  if (oi || CAMP_HOLD) return;
  if (c === "Escape") return s.preventDefault(), rtsEsc();
  let act = RTS_KB_AT[(s.shiftKey ? "S+" : "") + c] || (s.shiftKey && !dg ? RTS_KB_AT[c] : "");
  if (hn.labOpen) return act === "tech" && hn.closeLab();
  if (!xt("packBox").hidden) {
    if (c === "Enter" || c === "NumpadEnter") return s.preventDefault(), d5();
    return act === "pods" && (s.preventDefault(), yo());
  }
  /* đang đặt mẫu xây: R xoay mẫu, không gọi quân */
  if (Te === "tpl" && c === "KeyR") return s.preventDefault(), tplRot(s.shiftKey ? -15 : 15);
  if (dg) return s.preventDefault(), rtsGrpCall(+dg[2], s.shiftKey);
  if (c === "Enter" || c === "NumpadEnter") return RU.aim?.k === "patrol" && (s.preventDefault(), rtsPatrolGo(s.shiftKey));
  if (/^(Key[WASD]|Arrow)/.test(c) && !(s.shiftKey && RTS_KB_AT["S+" + c])) return di.add(c), s.preventDefault();
  if (!act) return;
  s.preventDefault();
  if (s.repeat) return;
  rtsAct(act, s.shiftKey);
}
function rtsAct(k, shift) {
  if (k === "map") return Lc();
  if (k === "layer") return Pc(!Pr);
  if (k === "skill") return (RU.aim = null), kc(cmdKey());
  if (k === "carpet") return carpetGo();
  if (k === "tech") return hn.openLab();
  if (k === "pods") return u5();
  if (k === "baseGo") return supJump(0);
  if (k === "mineGo") return mt.camp ? campLook(500) : supJump(1);
  if (k === "workGo") return mt.camp ? campKey("Digit3") : supJump(2);
  if (k === "form") {
    let L = rtsSel().filter((d) => !ee[d.type].worker);
    if (!L.length) return Pe("Chọn quân trước rồi đổi đội hình.", !0, 1800);
    let K = Object.keys(RTS_FORM);
    return rtsFormSet(K[(K.indexOf(mt.rtsFmOf(L)) + 1) % K.length]);
  }
  if (k === "san") return sanToggle();
  if (k === "vao") return vaoToggle();
  if (k === "panelU") return rtsPanel(RU.panel === "quan" ? null : "quan", !0);
  if (k === "panelB") return rtsPanel(RU.panel === "xay" ? null : "xay", !0);
  if (k === "again") return rtsAgain();
  if (k === "plan") return rtsPlanKey();
  if (k === "slower") return rtsSpeedStep(-1);
  if (k === "faster") return rtsSpeedStep(1);
  if (RTS_ORD[k]) return rtsOrdBtn(k, !1);
  RU.aim = null;
  if (k.startsWith("u:")) return kc(k.slice(2));
  if (k.startsWith("b:")) return kc(k);
}
/* ---------- bản đồ nhỏ và bản đồ chiến thuật: cùng một phép đổi tọa độ cho vẽ và nhận chuột ---------- */
function mapXf(cv, [a, b]) {
  /* phần đất nằm trong viền của canvas: trừ viền, và tính cả khi trang bị phóng to thu nhỏ */
  let R = cv.getBoundingClientRect(),
    sx = R.width / (cv.offsetWidth || 1),
    sy = R.height / (cv.offsetHeight || 1),
    r = { left: R.left + cv.clientLeft * sx, top: R.top + cv.clientTop * sy, width: cv.clientWidth * sx, height: cv.clientHeight * sy },
    kx = r.width / (b - a),
    kz = r.height / ue.h;
  return {
    kx,
    kz,
    px: (x) => (x - a) * kx,
    pz: (z) => z * kz,
    at: (cx, cy) => [a + Rc((cx - r.left) / r.width, 0, 1) * (b - a), Rc((cy - r.top) / r.height, 0, 1) * ue.h],
  };
}
/* khoảng đất mà bản đồ đang vẽ: nhỏ hoặc chiến thuật */
var mapThu = (big) => (big ? [$m, atlas30.range()] : [la, od]);
/* quái đã thấy, quân mình, công trình gần nhất quanh một điểm bản đồ (R: ô) */
function rtsNearPick(x, z, R) {
  let near = (A, f) => {
    let e = null,
      n = R;
    for (let o of A) {
      if (!f(o)) continue;
      let d = At(o.x - x, o.z - z) - (o.r || 0) * 0.5;
      d < n && ((n = d), (e = o));
    }
    return e;
  };
  let b = mt.bases.findIndex((q) => q.hp > 0 && At(q.x - x, q.z - z) < kn);
  return {
    m: near(mt.mons, (m) => m.hp > 0 && !m.under && (m.den ? !mt.needSight || m.known : mt.canSee(m))),
    d: near(mt.defs, (d) => d.hp > 0 && d.state !== "board" && !d.lc),
    w: near(mt.works, (w) => w.hp > 0),
    b,
  };
}
/* bấm phải (hoặc bấm trái khi đang ngắm, đang đặt) trên bản đồ: ra lệnh, camera đứng yên */
function rtsMapHit(x, z, right, shift, ctrl, src, k) {
  if (!right) {
    if (Te) return rtsPlace(x, z, shift), !0;
    if (RU.aim) return rtsAimAt(x, z, shift, rtsNearPick(x, z, 9 / k), src), !0;
    return !1;
  }
  if (tgBackOut()) return !0;
  if (RU.aim || Te) return (RU.aim = Te = null), n1(), !0;
  if (Oe.size) return SE(x, z), !0;
  if (!Ne.size) return Pe("Chọn quân trước (bấm số quân đoàn), rồi bấm phải lên bản đồ để điều quân tới đó.", !0, 2600), !0;
  let P = src === "bản đồ chiến thuật" ? rtsNearPick(x, z, 7 / k) : {};
  if (P.m && !ctrl) return rtsSend({ k: "focus", tgt: { t: "m", id: P.m.id }, x: P.m.x, z: P.m.z, q: shift, src }), !0;
  return rtsSend({ k: ctrl ? "attack" : "move", x, z, q: shift, src }), !0;
}
