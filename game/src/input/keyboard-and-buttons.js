/**
 * Phím tắt, nút tạm dừng, bật tắt hiệu ứng, sương mù, âm thanh, bản đồ toàn cảnh.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
document.documentElement.addEventListener("mouseleave", () => (Cr = null));
/* mất tiêu điểm: nhả chuột đang kéo, khung chọn và mọi phím đang giữ */
addEventListener("blur", () => {
  Cr = null;
  tn = null;
  ds = null;
  tl = 0;
  mo.clear();
  r1 = !1;
  Pi.style.cursor = "";
});
function RE(s) {
  let t = 0,
    e = 0;
  if (zc && Cr && !tn && Lr.hidden && xt("packBox").hidden) {
    let r = Cr.field ? zE : 4,
      o = (a) => (a < r ? 1 - (Math.max(0, a) / r) * 0.65 : 0);
    ((t = o(Ge - 1 - Cr.x) - o(Cr.x)), (e = o(pi - 1 - Cr.y) - o(Cr.y)));
  }
  let n = (e < 0 ? "n" : e > 0 ? "s" : "") + (t < 0 ? "w" : t > 0 ? "e" : "");
  if ((tn || (Pi.style.cursor = n ? n + "-resize" : ""), !n)) {
    Ky = 0;
    return;
  }
  if ((Ky += s) < 0.12) return;
  let i = (1100 * s) / vt.zoom;
  (camPan(t * i, (e * i) / $e), pe?.userCam());
}
function b5() {
  xt("edge2").textContent = "Trượt ở mép: " + (zc ? "bật" : "tắt");
}
xt("edge2").onclick = () => {
  zc = !zc;
  try {
    localStorage.setItem("tdtt_edge", zc ? "1" : "0");
  } catch {}
  (b5(), xt("edge2").blur());
};
b5();
/* thanh thẻ quân dài hơn màn hình: lăn chuột trên thanh để xem các thẻ phía sau */
xt("bar").addEventListener(
  "wheel",
  (e) => {
    let b = xt("bar");
    if (b.scrollWidth <= b.clientWidth + 1) return;
    e.preventDefault();
    e.stopPropagation();
    b.scrollLeft += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  },
  { passive: !1 }
);
Pi.addEventListener(
  "wheel",
  (s) => {
    (s.preventDefault(), i1(s.clientX, s.clientY, Math.exp(-s.deltaY * 0.0012)));
  },
  { passive: !1 }
);
addEventListener("keydown", (s) => {
  if (RU.live && Rn && !$t) return void rtsKey(s);
  if (Rn && !$t && (s.ctrlKey || s.metaKey) && s.code === "KeyA") {
    (s.preventDefault(), !oi && !hn.labOpen && wE());
    return;
  }
  if (!Rn || s.ctrlKey || s.metaKey) return;
  let t = s.code;
  if ($t) {
    t === "Escape"
      ? t1()
      : t === "Space"
        ? (($t.frozen = !$t.frozen), $t.gallery ? $t.buttons() : il(), s.preventDefault())
        : t === "KeyN"
          ? $t.gallery
            ? $t.show($t.i + 1, 0, "enter")
            : bo($t.i + 1)
          : /^(Key[WASD]|Arrow)/.test(t) && (di.add(t), s.preventDefault());
    return;
  }
  if (t === "KeyP") return (hn.labOpen && hn.closeLab(), cd(!oi));
  if (!oi) {
    if (t === "KeyM" && !hn.labOpen) return Lc();
    if (t === "Escape" && !Lr.hidden) return Lc(!1);
    if (hn.labOpen) {
      (t === "Escape" || t === "KeyT") && hn.closeLab();
      return;
    }
    if (
      !xt("packBox").hidden &&
      (t === "Enter" || t === "NumpadEnter" || t === "Escape" || t === "Space")
    ) {
      (s.preventDefault(), t === "Enter" || t === "NumpadEnter" ? d5() : yo());
      return;
    }
    if (t === "Space") {
      (s.preventDefault(), s.repeat || u5());
      return;
    }
    if (t === "KeyT") return hn.openLab();
    if (t === "Escape" && hn.modOpen) return hn.closeMod();
    if (t === "Enter" && pe && s.target === document.body) return (s.preventDefault(), pe.next());
    if (/^(Key[WASD]|Arrow)/.test(t)) (di.add(t), pe?.userCam(), s.preventDefault());
    else if (t && Object.values(ee).some((e) => e.code === t))
      (ua("quan"), kc(Object.keys(ee).find((e) => ee[e].code === t)));
    else if (Object.values(oe).some((e) => e.code === t)) {
      let e = Object.keys(oe).find((n) => oe[n].code === t);
      (ua(o5(e)), kc("b:" + e));
    } else if (t === "KeyF") kc(cmdKey());
    else if (t === "Digit8") carpetGo();
    else if (t === "KeyE") Pc(!Pr);
    else if (t === "Escape") xo();
    else if (/^Digit[123]$/.test(t)) {
      if (mt.camp && campKey(t)) return;
      /* 1 Siêu Căn Cứ · 2 mỏ phụ đang giữ (bấm lại để sang mỏ kế) · 3 thợ mỏ (người đang gặp quái trước) */
      supJump(+t.slice(5) - 1);
    }
  }
});
addEventListener("keyup", (s) => {
  (di.delete(s.code), s.code === "Space" && Rn && s.preventDefault());
});
addEventListener("blur", () => di.clear());
function Pc(s) {
  ((Pr = s), xt("tac").classList.toggle("on", s));
}
xt("tac").onclick = () => {
  (Pc(!Pr), xt("tac").blur());
};
function cd(s) {
  s && tyClose(); /* lớp phủ mở ra thì bảng Titan đóng lại, nếu không phím Esc sẽ đóng nhầm bảng nằm bên dưới */
  s && puBangDung();
  !Rn ||
    $t ||
    ((oi = s), (xt("paused").hidden = !s), di.clear(), s && ((Lr.hidden = !0), Jh?.hush()));
}
xt("pause").onclick = () => cd(!0);
xt("resume").onclick = () => cd(!1);
xt("quit").onclick = xt("again").onclick = () => {
  if (pe) return ed();
  let camp = mt && mt.camp,
    chung = 0;
  if (KB.on) {
    /* rời giữa trận chung là giao quân cho đồng đội: hỏi lại bằng chính nút đó */
    if (mt.state === "play" && !KB.trang && xt("quit").dataset.hoi !== "1") {
      xt("quit").dataset.hoi = "1";
      xt("quit").textContent = "Bấm lần nữa để rời trận";
      return;
    }
    chung = puThoat() ? 2 : 1;
  }
  document.body.classList.remove("camp", "camp-talk");
  CAMP_HOLD = !1;
  CAMP_COVER = 0;
  camp && (campGlow(null), (xt("campObj").hidden = !0), stShow("camp"));
  (hn.reset(),
    (Rn = !1),
    (oi = !1),
    (xt("paused").hidden = xt("end").hidden = xt("hud").hidden = !0),
    (xt("start").hidden = !1));
  chung && (chung > 1 ? puVeSanh() : puMo());
};
xt("mute").onclick = () => {
  (yn.setMuted(!yn.muted),
    yn.muted && Jh?.hush(),
    (xt("mute").textContent = yn.muted ? "Tiếng: tắt" : "Tiếng: bật"),
    xt("mute").classList.toggle("off", yn.muted),
    xt("mute").blur());
};
function v5(s) {
  ((s = s && vt.canGlow),
    (vt.useGlow = s),
    (xt("glow").textContent = s ? "Quầng sáng: bật" : "Quầng sáng: tắt"),
    e1());
}
var _5 = !0;
var Wm = 0;
xt("glow").onclick = () => {
  ((_5 = !1), v5(!vt.useGlow), xt("glow").blur());
};
xt("call").onclick = () => {
  (mt.callWave(), xt("call").blur());
};
function s1() {
  ((xt("calm").checked = Vf()),
    (xt("calm2").textContent = "Chớp và rung: " + (Vf() ? "tắt" : "bật")));
}
xt("calm").onchange = () => {
  (Nm(xt("calm").checked), s1());
};
xt("calm2").onclick = () => {
  (Nm(!Vf()), s1(), xt("calm2").blur());
};
s1();
var CE = ["tắt", "vừa", "dày"];
xt("haze").onclick = xt("haze2").onclick = (s) => {
  if (vt.fog) {
    vt.fog.level = (vt.fog.level + 1) % 3;
    for (let t of ["haze", "haze2"]) xt(t).textContent = "Sương mù: " + CE[vt.fog.level];
    s.target.blur();
  }
};
xt("lod").onchange = (s) => {
  ((vt.lodMode = s.target.value), s.target.blur());
};
xt("hinh").onchange = (s) => {
  (hinhDat(s.target.value === "nhe", !0), s.target.blur());
};
xt("stress").onclick = () => {
  (mt.stress(Math.min(ue.w - 80, vt.cx + 40), vt.cz, 300),
    xt("stress").blur(),
    Pe("Đã thả 300 quái thật ở phía đông màn hình.", !1, 3e3));
};
document.addEventListener("visibilitychange", () => {
  document.hidden && Rn && !KB.on && !CAMP_HOLD && !CARD_HOLD && cd(!0);
});
var r1 = !1;
var od = null;
var Lr = xt("bigmap");
var $m = xt("bm");
function M5() {
  /* chiến dịch: bản đồ nhỏ chỉ hiện lát của màn */
  if (mt && mt.camp) {
    let ox = CAMP_DATA[mt.camp.mi].ox;
    return [ox, ox + 900];
  }
  return fieldSpan() || [0, ue.w];
}
function w5(s, t, e, n) {
  let i = t.getBoundingClientRect();
  ad(
    e + Rc((s.clientX - i.left) / i.width, 0, 1) * (n - e),
    Rc((s.clientY - i.top) / i.height, 0, 1) * ue.h
  );
}
function S5(s) {
  od && w5(s, la, ...od);
}
la.addEventListener("pointerdown", (s) => {
  if (RU.live && od && Rn && !oi) {
    /* trái: camera (hoặc xác nhận khi đang ngắm, đang đặt); phải: lệnh cho quân đang chọn, camera đứng yên */
    let X = mapXf(la, od),
      [x, z] = X.at(s.clientX, s.clientY);
    s.preventDefault();
    if (s.altKey && s.button === 0 && KB.on) return void puChi(x, z);
    if (s.button === 1) return;
    if (rtsMapHit(x, z, s.button === 2, s.shiftKey, s.ctrlKey || s.metaKey, "bản đồ nhỏ", X.kx)) return;
  }
  ((r1 = !0), la.setPointerCapture(s.pointerId), S5(s));
});
la.addEventListener("pointermove", (s) => r1 && S5(s));
la.addEventListener("pointerup", () => (r1 = !1));
function Lc(s = Lr.hidden) {
  ((Lr.hidden = !s), s && (tyClose(), di.clear(), RU.live && tmOpen(), hd()));
}
$m.addEventListener("pointerdown", (s) => {
  if (RU.live) return void tmDown(s);
  (s.preventDefault(), w5(s, $m, ...atlas30.range()), Lc(!1));
});
xt("bmX").onclick = () => Lc(!1);
xt("full").onclick = () => {
  (Lc(), xt("full").blur());
};
xt("packGo").onclick = () => {
  (d5(), xt("packGo").blur());
};
xt("packNo").onclick = () => {
  (yo(), xt("packNo").blur());
};
xt("packHint").onclick = () => {
  (u5(), xt("packHint").blur());
};
