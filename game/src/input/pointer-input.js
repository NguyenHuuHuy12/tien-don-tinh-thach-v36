/**
 * Chuột và cảm ứng: chọn quân, kéo chọn, bấm đúp, camera.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* công trình bấm vào là mở bảng: vẫn mở kể cả khi đang chọn quân */
const PANEL_WORKS = new Set(["nha_titan", "nha_may", "nghien_cuu", "vien_cong_nghe"]);
/* bấm vào căn cứ: mỗi giây về bao nhiêu, bao nhiêu trong đó là nhờ mỏ phụ */
function baseSay(i) {
  let b = mt.bases[i],
    I = [0, 1, 2].map((r) => mt.incomeOf(r)),
    f = (k) => I.map((v) => Gm(+(k < 0 ? v[0] + v[1] : v[k]).toFixed(1))).join(" · ");
  return `${mt.sup ? "" : "Căn cứ "}${b.name}: ${Math.ceil(b.hp).toLocaleString("vi-VN")} máu, ${b.nw || 0} thợ khoan quanh đây. Mỗi giây về ${f(-1)}${I[0][1] > 0 ? `, trong đó từ mỏ phụ ${f(1)}. Mất mỏ là mất phần đó.` : ". Chưa mỏ phụ nào ra quặng: chiếm mỏ rồi canh cho thợ khoan."}`;
}
function x5(s, t, e) {
  ((Te || Ne.size) && (Ci = null), hn.closeMod());
  let [n, i] = vt.toGround(s, t);
  if (SB && SB.sel && mt.sandbox) return void sbPlace(n, i);
  if (Te) {
    if (Te === "tia") {
      let w = mt.tiaBan(n, i);
      w ? Pe(w, !0, 2500) : (yn.horn(), Pe(tiaBao(), !1, 2800), (Te = null));
      return;
    }
    if (Te === "rain") {
      let w = mt.steelRain(n, i);
      w ? Pe(w, !0, 2500) : (yn.horn(), Pe(`Mưa Thép Đổ Bộ: ${RAIN_KH.length} khoang lớn đang rơi`, !1, 2500), (Te = null));
      return;
    }
    if (Te === "strike") {
      mt.strikeAt(n, i) && (yn.horn(), (Te = null));
      return;
    }
    if (Te.startsWith("b:")) {
      let u = Te.slice(2),
        h = mt.build(u, n, i);
      h ? Pe(h, !0, 2e3) : (!e || mt.canBuild(u)) && (Te = null);
      return;
    }
    let l = mt.drop(Te, n, i);
    l
      ? Pe(l, !0, 2e3)
      : (yn.ui(900, 260, 0.5, 0.12, "sine"), (!e || mt.canDrop(Te)) && (Te = null));
    return;
  }
  let r = g5(s, t);
  if (r && !e && Ne.has(r.id)) {
    let w = TE(s, t);
    if (lcIs(w) && lcAsk(w)) return;
  }
  if (r) {
    ((mn = -1),
      zn.clear(),
      Oe.clear(),
      yo(),
      e ? (Ne.has(r.id) ? Ne.delete(r.id) : Ne.add(r.id)) : (Ne.clear(), Ne.add(r.id)));
    return;
  }
  let o = p5(s, t);
  if (o) {
    ((mn = -1),
      yo(),
      e || (Ne.clear(), zn.clear(), Oe.clear()),
      e && Oe.has(o.id) ? Oe.delete(o.id) : Oe.add(o.id),
      Pe(
        `${Oe.size} khoang đang chọn. Bấm đúp để chọn tất cả; bấm chỗ đất trống để phóng tới đó.`,
        !1,
        3500
      ));
    return;
  }
  let a = TE(s, t),
    go2 = Ne.size > 0 && !pe;
  /* nhà và căn cứ rất to: đang chọn quân mà bấm trúng căn cứ hoặc mái nhà không có bảng riêng là lệnh "tới đó", không phải bật tắt Nhà Lính */
  /* bộ binh đang chọn, bấm vào Lô Cốt: vào trong (ui/walls-ui.js) */
  if (go2 && lcIs(a) && lcAsk(a)) return;
  if (a && !(go2 && !PANEL_WORKS.has(a.type))) {
    AE(a);
    return;
  }
  /* căn cứ đứng yên cả trận: không chọn quân mà bấm vào nó thì xem tình hình thu nhập */
  let c = EE(s, t);
  if (c >= 0 && !go2 && !Oe.size) {
    (Ne.clear(), zn.clear(), yo());
    return Pe(baseSay(c), !1, 6e3);
  }
  if (!go2 && !Oe.size && tgSelAt(s, t, e)) return;
  tgUnsel();
  if (Oe.size) return SE(n, i);
  if (Ne.size) {
    /* bấm thẳng vào ổ quái: cả nhóm tới tầm bắn và dồn hỏa lực vào ổ (units/dens.js) */
    let dn = bigAtScreen(s, t) || denAtScreen(s, t);
    dn && mt.rtsDrop(Ne);
    if (dn && mt.attackDen(Ne, dn)) {
      go.push({ x: dn.x, z: dn.z, t: 0, atk: 1 });
      Pe(`Dồn hỏa lực vào ${dn.den ? "ổ " + dn.den : Nt[dn.type].name}.`, !1, 2200);
      return;
    }
    mt.rtsDrop(Ne);
    mt.denNear(Ne, n, i);
    mt.order(Ne, n, i) && go.push({ x: n, z: i, t: 0 });
    return;
  }
  Ci =
    Ci && performance.now() < Ci.until && Math.hypot(Ci.x - s, Ci.y - t) < 24
      ? null
      : { x: s, y: t, until: performance.now() + 4500 };
}
function kE(s, t, e, n, i) {
  let r = Math.min(s, e),
    o = Math.max(s, e),
    a = Math.min(t, n),
    c = Math.max(t, n);
  (i || (Ne.clear(), Oe.clear()), zn.clear(), (mn = -1), (Te = null), yo());
  let l = (u, h) => u >= r && u <= o && h >= a && h <= c;
  for (let u of mt.defs)
    !u.lc && (l(...vt.toScreen(u.x, m5(u), u.z)) || l(...vt.toScreen(u.x, vt.heightAt(u.x, u.z), u.z))) &&
      Ne.add(u.id);
  if (!Ne.size)
    for (let u of mt.stored)
      u.sealed &&
        l(...vt.toScreen(u.x, vt.heightAt(u.x, u.z) + kiP(u).size * Rs * 0.4, u.z)) &&
        Oe.add(u.id);
}
function i1(s, t, e) {
  ($t && ($t.manualCam = !0), pe?.userCam());
  let [n, i] = vt.toGround(s, t);
  vt.zoom = Math.max(camZoomMin(), Math.min(camZoomMax(), vt.zoom * e));
  camYawSet(camYawFor(vt.zoom));
  /* điểm dưới con trỏ đứng yên khi phóng, thu */
  let p = vt.planeAt(s, t, vt.heightAt(n, i));
  vt.cx += n - p[0];
  vt.cz += i - p[1];
  rl();
}
var mo = new Map();
var tn = null;
var tl = 0;
var rd = 0;
Pi.addEventListener("pointerdown", (s) => {
  if (!(!Rn || oi)) {
    if (
      (Pi.setPointerCapture(s.pointerId),
      mo.set(s.pointerId, [s.clientX, s.clientY]),
      mo.size === 2)
    ) {
      let [t, e] = [...mo.values()];
      ((tl = Math.hypot(t[0] - e[0], t[1] - e[1])), (tn = null), (ds = null));
      return;
    }
    tn = {
      x: s.clientX,
      y: s.clientY,
      lx: s.clientX,
      ly: s.clientY,
      b: s.button,
      touch: s.pointerType === "touch",
      moved: !1,
    };
  }
});
Pi.addEventListener("pointerleave", () => (rd = 0));
Pi.addEventListener("pointermove", (s) => {
  if (
    ((Fs = [s.clientX, s.clientY]),
    (rd = s.pointerType === "mouse" ? performance.now() : 0),
    mo.has(s.pointerId) && mo.set(s.pointerId, [s.clientX, s.clientY]),
    mo.size === 2)
  ) {
    let [t, e] = [...mo.values()],
      n = Math.hypot(t[0] - e[0], t[1] - e[1]);
    (tl > 0 && i1((t[0] + e[0]) / 2, (t[1] + e[1]) / 2, n / tl), (tl = n));
    return;
  }
  if (tn) {
    if (
      (Math.hypot(s.clientX - tn.x, s.clientY - tn.y) > (tn.touch ? 10 : tn.b === 2 ? 8 : 6) &&
        (tn.moved = !0),
      tn.moved)
    ) {
      $t && ($t.manualCam = !0);
      /* đang đặt tường: kéo chuột trái hoặc một ngón tay là vạch tường, không dời màn hình, không khoanh chọn */
      if (tn.b === 0 && !$t && tgOn()) return;
      let t = tn.touch || tn.b === 1 || tn.b === 2;
      (t && (pe?.userCam(), (Pi.style.cursor = "grabbing")),
        t || $t
          ? (camDrag(tn.lx, tn.ly, s.clientX, s.clientY), rl())
          : tn.b === 0 && !(RU.live && (Te || RU.aim)) && (ds = [tn.x, tn.y, s.clientX, s.clientY]));
    }
    ((tn.lx = s.clientX), (tn.ly = s.clientY));
  }
});
function y5(s) {
  if (
    (mo.delete(s.pointerId), (tl = 0), (Pi.style.cursor = ""), !tn || s.type === "pointercancel")
  ) {
    ((tn = null), (ds = null));
    return;
  }
  if (tn.b === 0 && !$t && tgOn()) {
    let t = tn;
    tn = ds = null;
    return void tgUp(s, t);
  }
  if (RU.live && !$t) {
    let t = tn,
      b = ds;
    tn = ds = null;
    return void rtsUp(s, t, b);
  }
  if (tn.b === 0 && !tn.moved && !$t && s.altKey && KB.on) return (tn = ds = null), void puChi(...vt.toGround(s.clientX, s.clientY));
  (tn.b === 2 && !tn.moved && !$t && xo(),
    tn.b === 0 &&
      !$t &&
      (ds ? kE(...ds, s.shiftKey) : tn.moved || x5(s.clientX, s.clientY, s.shiftKey)),
    (tn = null),
    (ds = null));
}
Pi.addEventListener("pointerup", y5);
Pi.addEventListener("pointercancel", y5);
Pi.addEventListener("dblclick", (s) => {
  if (!Rn || $t || oi) return;
  if (RU.live) return void (RU.aim || Te || rtsDbl(s.clientX, s.clientY, s.shiftKey));
  let t = g5(s.clientX, s.clientY);
  if (!t) {
    if (!p5(s.clientX, s.clientY)) return;
    (Ne.clear(), zn.clear(), Oe.clear());
    for (let n of mt.stored) n.sealed && Oe.add(n.id);
    let e = mt.stored.filter((n) => n.sealed && n.w).length;
    (Pe(
      `Đã chọn ${Oe.size} khoang. Bấm chỗ đất trống để phóng${e ? ` (${e} khoang công trình ở lại)` : ""}.`,
      !1,
      4e3
    ),
      pe?.note("pods"));
    return;
  }
  (Ne.clear(), Oe.clear());
  for (let e of mt.defs) {
    let [n, i] = vt.toScreen(e.x, m5(e), e.z);
    e.type === t.type && !e.lc && n > 0 && n < Ge && i > 0 && i < pi && Ne.add(e.id);
  }
  pe?.note("dbl");
});
addEventListener("contextmenu", (s) => s.preventDefault());
var zE = 28;
var Cr = null;
var Ky = 0;
var zc = !0;
try {
  zc = localStorage.getItem("tdtt_edge") !== "0";
} catch {}
addEventListener("pointermove", (s) => {
  Cr =
    s.pointerType === "mouse" && !s.buttons
      ? { x: s.clientX, y: s.clientY, field: s.target === Pi }
      : null;
});
