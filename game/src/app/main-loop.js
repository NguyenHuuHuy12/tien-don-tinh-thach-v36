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
/* === nội suy khi vẽ ===
   Mô phỏng chạy cố định 30 bước mỗi giây, màn hình 60 khung trở lên. Khi vẽ, tạm đặt mỗi đơn vị vào chỗ nằm giữa bước trước và bước hiện tại,
   vẽ xong trả lại đúng như cũ: chuyển động mượt theo màn hình, kết quả trận đánh không phụ thuộc FPS.
   ipMark: gọi đầu mỗi bước mô phỏng; ipIn / ipOut: gọi trước và sau khi vẽ. */
var IP = new Float64Array(6 * 2048);
var IPK = 1; // tỉ lệ nội suy của khung đang vẽ, cho phần dựng hình tự nội suy dữ liệu riêng (chân Titan)
function ipMark(g) {
  for (const u of g.mons) {
    u.qx = u.x;
    u.qz = u.z;
    u.qw = u.yaw;
    u.qn = u.anim;
    u.qh = u.alt;
  }
  for (const u of g.defs) {
    u.qx = u.x;
    u.qz = u.z;
    u.qw = u.yaw;
    u.qa = u.aim;
    u.qn = u.anim;
    u.qh = u.alt;
  }
  for (const u of g.shells) u.qt = u.t;
}
var ipAng = (a, b, k) => {
  let d = b - a;
  return a + (d - us * Math.round(d / us)) * k;
};
function ipIn(g, k) {
  IPK = k;
  const need = (g.mons.length + g.defs.length) * 6 + g.shells.length;
  IP.length < need && (IP = new Float64Array(need * 2));
  let n = 0;
  for (let s = 0; s < 2; s++)
    for (const u of s ? g.defs : g.mons) {
      if (!(u.qx < 1e9)) continue; // NaN: vừa sinh ra trong bước này
      const x = u.x,
        z = u.z,
        dx = x - u.qx,
        dz = z - u.qz;
      IP[n] = x;
      IP[n + 1] = z;
      IP[n + 2] = u.yaw;
      IP[n + 3] = s ? u.aim : NaN;
      IP[n + 4] = u.anim;
      IP[n + 5] = u.alt;
      n += 6;
      /* nhảy xa hơn 14 ô trong một bước là dịch chuyển (chui lên, đáp xuống): không kéo lê qua màn hình */
      if (dx * dx + dz * dz < 196) {
        u.x = u.qx + dx * k;
        u.z = u.qz + dz * k;
        u.alt >= 0 && u.qh >= 0 && (u.alt = u.qh + (u.alt - u.qh) * k);
      }
      u.yaw - u.qw && (u.yaw = ipAng(u.qw, u.yaw, k));
      s && u.aim - u.qa && (u.aim = ipAng(u.qa, u.aim, k));
      const da = u.anim - u.qn;
      da > 0 && da < 0.6 && (u.anim = u.qn + da * k);
    }
  for (const u of g.shells)
    if (u.qt < 1e9) {
      IP[n++] = u.t;
      u.t = u.qt + (u.t - u.qt) * k;
    }
}
function ipOut(g) {
  let n = 0;
  for (let s = 0; s < 2; s++)
    for (const u of s ? g.defs : g.mons) {
      if (!(u.qx < 1e9)) continue;
      const w = IP[n + 2],
        a = IP[n + 3],
        m = IP[n + 4],
        h = IP[n + 5];
      u.x = IP[n];
      u.z = IP[n + 1];
      /* NaN: đơn vị không có thuộc tính đó, để nguyên */
      w === w && (u.yaw = w);
      a === a && (u.aim = a);
      m === m && (u.anim = m);
      h === h && (u.alt = h);
      n += 6;
    }
  for (const u of g.shells) u.qt < 1e9 && (u.t = IP[n++]);
  IPK = 1;
}
function T5(s) {
  /* đang mất kết nối với card đồ họa: trận đứng yên, không vẽ (app/context-guard.js) */
  if (GLM.on) return;
  rtsSync();
  if ($t) return dE(s);
  let v = rtsRate(),
    pl = 0;
  if (KB.on) (v = KB.dungAll ? 0 : 1), Rn && ((pl = khKhung(mt, s)), puLoc(), puSuKien(), RU.live && mt.frStep());
  if (Rn && !oi) {
    /* v: tốc độ trận. 0× thì đồng hồ mô phỏng đứng hẳn, camera và giao diện vẫn chạy; không bao giờ chạy bù phần đã dừng */
    if (!KB.on && !hn.holding && !CAMP_HOLD && !CARD_HOLD && v) {
      Os += s * v;
      let e = 0,
        E = v > 1 ? 8 : 4;
      for (; Os >= ca && e < E;) (mt.step(ca), pe?.tick(ca), (Os -= ca), e++);
      e === E && (Os = 0);
      RU.live && mt.frStep();
    }
    let t = (900 * s) / vt.zoom;
    ((di.has("KeyA") || di.has("ArrowLeft")) && camPan(-t, 0),
      (di.has("KeyD") || di.has("ArrowRight")) && camPan(t, 0),
      (di.has("KeyW") || di.has("ArrowUp")) && camPan(0, -t / $e),
      (di.has("KeyS") || di.has("ArrowDown")) && camPan(0, t / $e),
      RE(s),
      rl());
  }
  for (let t of mt.events) (pe?.event(t), RU.live && mt.frLoss(t), btGhi(mt, t), OE(t));
  Rn && !oi && !mt.camp && btKhung();
  ((mt.events.length = 0),
    pe && Rn && pe.frame(s, oi),
    yn.listen(vt.cx, vt.cz, Ge / 2 / vt.zoom),
    /* cảnh hội thoại che kín màn hình: vẽ 3D 10 khung đầu để nạp sẵn hình, sau đó chỉ vẽ thưa cho máy nhẹ */
    CAMP_COVER && ++CAMP_COVER > 10 && CAMP_COVER % 15 ? 0 : (ipIn(mt, KB.on ? pl : Os / ca), mayVao(), vt.draw(mt, !KB.on && (oi || hn?.holding) ? 0 : s * v), mayRa(), FE(s), KB.on && puVeTren(), ipOut(mt)),
    _E(),
    Rn && mt.camp && campFrame(s),
    Rn && mt.free && !mt.dd && freeFrame(s));
}
function A5(s) {
  if ((requestAnimationFrame(A5), E5)) return;
  let t = (s - t5) / 1e3 || 0.016,
    e = Math.min(0.1, t),
    cpu0;
  ((t5 = s),
    (Tc += (1 / Math.max(t, 0.001) - Tc) * 0.05),
    (cpu0 = performance.now()),
    T5(e),
    (MAY.cpu += (performance.now() - cpu0 - MAY.cpu) * 0.05),
    (qm += e),
    (Xm += e),
    qm > 1 &&
      ((qm = 0),
      Rn &&
        !oi &&
        vt.lodMode === "auto" &&
        (vt.budget = !HINH_NHE
          ? QUAI_3D
          : Tc < 45
            ? Math.max(16, vt.budget - 12)
            : Tc > 55
              ? Math.min(140, vt.budget + 8)
              : vt.budget),
      Rn &&
        !oi &&
        _5 &&
        vt.useGlow &&
        HINH_NHE &&
        ((Wm = Tc < 27 ? Wm + 1 : 0),
        Wm > 5 &&
          (v5(!1),
          Pe("Máy đang chậm nên đã tắt quầng sáng. Có thể bật lại ở góc phải.", !1, 5e3)))),
    qm === 0 && mayHien(),
    qm === 0 && Rn && !oi && (HINH_NHE ? ttResStep() : hinhNhac()),
    Xm > 0.15 &&
      !xt("hud").hidden &&
      ((Xm = 0), n1(), hd(), (xt("fps").textContent = Math.round(Tc))));
}

/* Chất lượng hình. Mặc định giữ nguyên: không bao giờ tự hạ độ phân giải, tự tắt quầng sáng hay tự đổi quái 3D thành ảnh, dù máy chậm.
   Mô hình rút gọn chỉ dùng khi sai khác dưới 0,6 điểm ảnh (render/joint-batch.js). Chỉ khi người chơi tự chọn "nhẹ máy" ở bảng Đồ họa thì các cách giảm tải đó mới được dùng. */
var HINH_NHE = !1;
/* số quái được vẽ bằng mô hình 3D thật cùng lúc, tính từ phía căn cứ; đông hơn nữa thì những con còn lại dùng ảnh chụp sẵn của chính mô hình đó */
var QUAI_3D = 200;
var hinhLuu = () => {
  try {
    return localStorage.getItem("tdtt_hinh");
  } catch {
    return null;
  }
};
var hinhCham = 0;
var hinhDaNhac = !1;
function hinhDat(nhe, luu) {
  HINH_NHE = nhe;
  if (!nhe) {
    ResK !== 1 && ((ResK = 1), e1());
    vt.budget = QUAI_3D;
    vt.useGlow || !_5 || v5(!0);
  }
  xt("hinh").value = nhe ? "nhe" : "net";
  if (luu)
    try {
      localStorage.setItem("tdtt_hinh", nhe ? "nhe" : "net");
    } catch {}
}
/* máy chậm kéo dài thì nhắc một lần là có lựa chọn nhẹ hơn, không tự đổi hình */
function hinhNhac() {
  hinhCham = Tc < 24 ? hinhCham + 1 : 0;
  if (hinhDaNhac || hinhCham < 12) return;
  hinhDaNhac = !0;
  Pe("Máy đang chậm. Muốn nhẹ hơn, mở Đồ họa ở góc phải rồi chọn “nhẹ máy”. Hình sẽ kém nét hơn.", !1, 9e3);
}
/* độ phân giải động (chỉ ở chế độ nhẹ máy): FPS thấp (dưới 38) thì giảm dần độ phân giải vẽ tới 60%, FPS cao (trên 56) thì tăng lại;
   giao diện và chữ vẫn sắc nét vì chỉ khung 3D đổi độ phân giải */
var ResK = 1;
var ResLo = 0;
var ResHi = 0;
function ttResStep() {
  ResLo = Tc < 38 ? ResLo + 1 : 0;
  ResHi = Tc > 56 ? ResHi + 1 : 0;
  let k = ResK;
  ResLo >= 2 && ResK > 0.6 && ((k = Math.max(0.6, ResK - 0.1)), (ResLo = 0));
  ResHi >= 4 && ResK < 1 && ((k = Math.min(1, ResK + 0.05)), (ResHi = 0));
  k !== ResK && ((ResK = k), e1());
}
