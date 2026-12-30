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
  ((n.textContent = s = rtsSay(s)), t && (n.className = "bad"));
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
    /* bệ của Siêu Căn Cứ trên bản đồ dài: san phẳng cả phần mô phỏng lẫn mặt đất nhìn thấy */
    s.pads = SUP.pads;
    ((ue = s),
      (ha = t),
      Zm(),
      await window.__MAPREADY,
      (ue.art = await sx()),
      (xt("load").textContent = "Đang dựng mô hình 3D…"),
      await new Promise((e) => setTimeout(e, 30)),
      await prLoadAsset(),
      await infLoadAsset(),
      await atLoadAsset(),
      await mnLoadAsset(),
      await msLoadAsset(),
      await sqhNap(),
      await lodLoad(),
      await lmNap(),
      await xeNap(),
      (vt = new Gf(hE, ue)));
    for (let e of [...Object.keys(ee), ...Object.keys(oe)]) Ac[e] = vt.icon(e);
    ((mt = new Ki(ue, 10)), (vt.zoom = 9), e1(), sl(70, ue.h / 2));
    stInit();
    cpInit();
    ((xt("demoBtn").disabled = !1),
      (xt("demoBtn").onclick = () => Yy()),
      (xt("galBtn").disabled = !1),
      (xt("galBtn").onclick = () => $y()),
      (xt("sandBtn").disabled = !1),
      (xt("sandBtn").onclick = () => sbStart()),
      (xt("tutBtn").disabled = !1),
      (xt("tutBtn").onclick = () => Xy()),
      (hn = Vy({ portrait: e5, getGame: () => mt, toast: Pe, sfx: yn, isTut: () => !!pe })));
    try {
      let e = localStorage.getItem("tdtt_wx");
      e && (xt("wxLevel").value = e);
      hinhLuu() === "nhe" && hinhDat(!0);
      let n = localStorage.getItem("tdtt_stock");
      n && (xt("stockLevel").value = n);
    } catch {}
    ((xt("load").textContent = ""),
      requestAnimationFrame(A5),
      glName(),
      glResume(),
      setTimeout(() => vt.warm(), 700),
      setTimeout(() => ttLoadScript().then(() => t6LoadScript()).then(() => vt.warm()), 1200),
      (window.__sanSang = !0),
      /* Công cụ kiểm thử nội bộ: chỉ trang kiem_thu.html khai báo window.__moKiemThu (tools/kiem_thu/bang.js). Trang chơi không mở gì ra ngoài. */
      typeof window.__moKiemThu === "function" &&
        window.__moKiemThu({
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
        /* kiểm thử: 20 bản đồ Thử thách. arena(id, n): vào trận n đợt trên bản đồ id */
        am: { MAPS: TT_MAPS, AMK, CW, chon: amChon, ke: amKe, vao: vaoTran, tai: amLoad },
        async arena(id, n = 10) {
          await amLoad(id);
          qy(n, id);
          return id;
        },
        /* kiểm thử: chỉnh thử độ khó các màn */
        tune: { CAMP_MON, CAMP_HP_K, CAMP_DMG_K, CAMP_BIG_K, CAMP_BIG_D, CAMP2_MUL, CAMP2_MINE, CAMP_DRIP, CAMP_PAY, CAMP_SPK, CAMP_DEN_K, CAMP_S, CAMP_DATA },
        /* kiểm thử: bảng chỉ số quân, công trình, quái, mã địa hình */
        bang: { ee, oe, Nt, re, TTK, PRK, INFK, ATK, SMT, SM_K, nang: [...Object.keys(zs), ...Object.keys(Mr)], nghien: Object.keys(ro), hau: Object.keys(lc) },
        /* kiểm thử: mở thế giới Chương 1 hoặc 2 với một trận trống */
        async world(ch) {
          typeof ch === "string" ? await amLoad(ch) : ch > 1 && (await campWorldLoad());
          campWorld(ch);
          mt = new Ki(ue, 10);
          vt.reset(mt);
          return ch;
        },
        sel: Ne,
        frame: T5,
        get running() {
          return Rn && !oi && !hn.holding && !CAMP_HOLD && !CARD_HOLD && !$t;
        },
        step(n) {
          for (; n-- > 0; ) (mt.step(ca), pe?.tick(ca));
        },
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
        get titan() {
          return { model: TTA, K: TTK, load: ttLoadScript };
        },
        get titan36() {
          return { model: T6M, C: T36_CFG, load: t6LoadScript };
        },
        click: x5,
        zoomAt: i1,
        toggleBig: Lc,
        miniWindow: M5,
        jumpTo: ad,
        /* kiểm thử: chụp và mở mốc lưu ngoài giao diện (tools/kiem_thu/moc_luu.py) */
        moc: { chup: cpPack, mo: cpOpen, ghi: cpSave, ds: CP_LIST, tao: freeMake },
        /* kiểm thử: mất kết nối card đồ họa (tools/kiem_thu/mat_hinh.py) */
        mat: GLM,
        /* kiểm thử: chơi chung qua mạng (tools/kiem_thu/chung_*.py) */
        chung: { set tran(g) { mt = g; vt.reset(g); puVaoHinh(); }, get KB() { return KB; }, get ME() { return DD_ME; }, PH, PU, CFG: KB_CFG, DD: DD_CFG, tao: ddMake, don: ddDon, tong: ddTong, khung: khKhung, nhip: khNhip, goi: phGoi, mo: phMoGoi, lam: ddLam, roi: ddRoi, la: ddLa, suKien: OE, tat: khTat, moi: khMoi, xem: puXem },
        /* kiểm thử: giá theo tướng, nhịp độ khó, báo tuyến sắp vỡ (tools/kiem_thu/can_bang.py, sau_tran.py) */
        cb: { gia: giaCT, toc: ctToc, DK: DK_CFG, BT: BT_CFG, ghi: btGhi, xet: btXet, say: btSay },
        /* kiểm thử: bố cục RTS (tools/kiem_thu/rts_*.py) */
        rts: { RU, TMAP, bn: RTS_CFG, xf: mapXf, vung: frDef, trong: frIn, FR: FR_DEF, thu: mapThu, lam: rtsDo, tao: (mi, c) => campMake(mi, c || "artillery", 7), gui: rtsSend, tocDo: rtsSpeed, cau: rtsSay, gan: rtsKbSet, dotMoi: (n, seed, o) => new Ki(ue, n, seed, o || {}), bw: () => RTS_COUNTER, keHoach: () => PLAN, quen: () => ((LGU.fav = TPL.l = null), 1), get v() { return RT_SPD; } },
      }));
  } catch (s) {
    (console.error(s),
      (xt("load").textContent = glNo()));
  }
}
