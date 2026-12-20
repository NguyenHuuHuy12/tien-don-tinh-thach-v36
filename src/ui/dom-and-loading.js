/**
 * Hàm DOM, thông báo nổi, nạp dữ liệu ban đầu.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Rc = (s, t, e) => (s < t ? t : s > e ? e : s);
var xt = (s) => document.getElementById(s);
var hE = xt("gl");
var Pi = xt("ov");
var Wt = Pi.getContext("2d");
var la = xt("mm");
var tA = la.getContext("2d");
var ca = 1 / 30;
var Qh = Math.PI * 2;
var ue;
var vt;
var mt;
var ha;
var Rn = !1;
var oi = !1;
var yn = new Wf();
var Ac = {};
var lE = {};
var e5 = (s) => (lE[s] ||= vt.icon(s, 144, !0));
var Ge = 1;
var pi = 1;
var po = 1;
var Ne = new Set();
var zn = new Set();
var Oe = new Set();
var mn = -1;
var Te = null;
var Fs = [0, 0];
var ds = null;
var go = [];
var di = new Set();
var $t = null;
var Km = 1;
var pe = null;
var Jh = null;
var Wy = null;
var n5 = null;
var hn = null;
function Pe(s, t = !1, e = 3800) {
  let n = document.createElement("div");
  ((n.textContent = s), t && (n.className = "bad"));
  for (let i of [...xt("toast").children]) i.textContent === s && i.remove();
  for (xt("toast").append(n); xt("toast").children.length > (pe ? 2 : 3);)
    xt("toast").firstChild.remove();
  setTimeout(() => n.remove(), e);
}
var uE = (s) =>
  new Promise((t, e) => {
    let n = new Image();
    ((n.onload = () => t(n)), (n.onerror = e), (n.src = s));
  });
async function fE() {
  try {
    let [s, t] = await Promise.all([
      Promise.resolve(window.__A.data),
      new Promise((e, n) => {
        let i = new Image();
        ((i.onload = () => e(i)), (i.onerror = n), (i.src = window.__A.mini));
      }),
    ]);
    ((ue = s),
      (ha = t),
      Zm(),
      await window.__MAPREADY,
      (ue.art = await sx()),
      (xt("load").textContent = "Đang dựng mô hình 3D…"),
      await new Promise((e) => setTimeout(e, 30)),
      await bsLoadAsset(),
      await hrLoadAssets(),
      (vt = new Gf(hE, ue)));
    for (let e of [...Object.keys(ee), ...Object.keys(oe)]) Ac[e] = vt.icon(e);
    ((mt = new Ki(ue, 10)), (vt.zoom = 9), e1(), sl(70, ue.h / 2));
    for (let e of document.querySelectorAll("#modes button"))
      ((e.disabled = !1), (e.onclick = () => qy(+e.dataset.n)));
    ((xt("demoBtn").disabled = !1),
      (xt("demoBtn").onclick = () => Yy()),
      (xt("galBtn").disabled = !1),
      (xt("galBtn").onclick = () => $y()),
      (xt("tutBtn").disabled = !1),
      (xt("tutBtn").onclick = () => Xy()),
      (hn = Vy({ portrait: e5, getGame: () => mt, toast: Pe, sfx: yn, isTut: () => !!pe })));
    try {
      let e = localStorage.getItem("tdtt_wx");
      e && (xt("wxLevel").value = e);
      let n = localStorage.getItem("tdtt_stock");
      n && (xt("stockLevel").value = n);
    } catch {}
    ((xt("load").textContent = "Chọn chế độ để bắt đầu."),
      requestAnimationFrame(A5),
      (window.__td = {
        get ui() {
          return hn;
        },
        sfx: yn,
        startGallery: $y,
        startDemo: Yy,
        loadScene: bo,
        get demo() {
          return $t;
        },
        updateUI: n1,
        drawMini: hd,
        setTactical: Pc,
        view: vt,
        get game() {
          return mt;
        },
        start: qy,
        sel: Ne,
        frame: T5,
        setManual(e) {
          E5 = e;
        },
        get selBase() {
          return mn;
        },
        setSelBase(e) {
          mn = e;
        },
        setMode(e) {
          Te = e;
        },
        get mode() {
          return Te;
        },
        startTutorial: Xy,
        exitTutorial: ed,
        get tut() {
          return pe;
        },
        click: x5,
        zoomAt: i1,
        toggleBig: Lc,
        miniWindow: M5,
        jumpTo: ad,
      }));
  } catch (s) {
    (console.error(s),
      (xt("load").textContent =
        "Không mở được game trên trình duyệt này (cần WebGL 2). Hãy thử Chrome hoặc Edge bản mới trên máy tính."));
  }
}
