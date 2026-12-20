/**
 * Vòng lặp chính (requestAnimationFrame) và đồng hồ.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Jy = -1e9;
var t5 = 0;
var Os = 0;
var Tc = 60;
var qm = 0;
var Xm = 0;
var E5 = !1;
function T5(s) {
  if ($t) return dE(s);
  if (Rn && !oi) {
    if (!hn.holding) {
      Os += s;
      let e = 0;
      for (; Os >= ca && e < 4;) (mt.step(ca), pe?.tick(ca), (Os -= ca), e++);
      e === 4 && (Os = 0);
    }
    let t = (900 * s) / vt.zoom;
    ((di.has("KeyA") || di.has("ArrowLeft")) && (vt.cx -= t),
      (di.has("KeyD") || di.has("ArrowRight")) && (vt.cx += t),
      (di.has("KeyW") || di.has("ArrowUp")) && (vt.cz -= t / $e),
      (di.has("KeyS") || di.has("ArrowDown")) && (vt.cz += t / $e),
      RE(s),
      rl());
  }
  for (let t of mt.events) (pe?.event(t), OE(t));
  ((mt.events.length = 0),
    pe && Rn && pe.frame(s, oi),
    yn.listen(vt.cx, vt.cz, Ge / 2 / vt.zoom),
    vt.draw(mt, oi || hn?.holding ? 0 : s),
    FE(s),
    _E());
}
function A5(s) {
  if ((requestAnimationFrame(A5), E5)) return;
  let t = (s - t5) / 1e3 || 0.016,
    e = Math.min(0.1, t);
  ((t5 = s),
    (Tc += (1 / Math.max(t, 0.001) - Tc) * 0.05),
    T5(e),
    (qm += e),
    (Xm += e),
    qm > 1 &&
      ((qm = 0),
      Rn &&
        !oi &&
        vt.lodMode === "auto" &&
        (vt.budget =
          Tc < 45
            ? Math.max(16, vt.budget - 12)
            : Tc > 55
              ? Math.min(140, vt.budget + 8)
              : vt.budget),
      Rn &&
        !oi &&
        _5 &&
        vt.useGlow &&
        ((Wm = Tc < 27 ? Wm + 1 : 0),
        Wm > 5 &&
          (v5(!1),
          Pe("Máy đang chậm nên đã tắt quầng sáng. Có thể bật lại ở góc phải.", !1, 5e3)))),
    Xm > 0.15 &&
      !xt("hud").hidden &&
      ((Xm = 0), n1(), hd(), (xt("fps").textContent = Math.round(Tc))));
}
