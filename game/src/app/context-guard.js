/**
 * Giữ hình khi trình duyệt mất kết nối với card đồ họa (WebGL context lost).
 * Trình duyệt cắt kết nối khi card hết bộ nhớ, trình điều khiển treo hoặc khởi động lại, máy ngủ dậy, đổi card tích hợp / card rời…
 * Không xử lý thì cả chiến trường thành một mảng trắng trong khi trận vẫn chạy phía sau (lỗi bản V41).
 *  1. Mất kết nối: trận đứng yên ngay (GLM.on chặn T5), che khung trắng, báo cho người chơi.
 *  2. Trình duyệt nối lại: dựng lại mọi thứ chỉ nằm trên card (Gf.revive), vẽ thử và đọc lại điểm ảnh, đạt mới cho chơi tiếp đúng chỗ cũ.
 *  3. Không nối lại được: cất cả trận vào kho trên máy (app/checkpoint.js), tải lại trang rồi mở lại đúng trận đó.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* on: đang chặn trận · st: lost | back | dead | save · n: số lần mất trong lần mở trang này */
var GLM = { on: !1, st: "", n: 0, at: 0, tm: 0, cho: 7e3, loi: "" };

/* dựng lại phần chỉ có trên card. Lưới, ảnh thường, chương trình đổ bóng thì three.js tự gửi lại từ bản trong RAM */
Gf.prototype.revive = function () {
  const r = this.renderer;
  r.setClearColor(460816);
  /* ánh sáng môi trường được tính sẵn trên card */
  this.sunS = null;
  this.nenBo();
  this.fog && (this.fog.kY = "");
  /* ảnh mặt đất tính sẵn */
  this.ground && this.ground.matCard && this.ground.matCard();
  this.env = this.scene.environment = new Ho(r).fromScene(new Af(), 0.04).texture;
  /* ảnh ma trận khớp: lần gửi đầu phải cấp phát đủ chiều cao */
  for (const t of JT_ALL) ((t.up = !1), (t.tex.image.height = t.cap), (t.tex.needsUpdate = !0));
  /* ảnh chụp quái: loài nào đang có trong trận thì chụp lại dần */
  this.impQ = null;
  for (const I of Object.values(this.imp)) I.drop();
  /* ảnh 4096 của Titan: bản giải mã đã bỏ khỏi RAM, về bản nhỏ rồi giải mã lại */
  for (const m of [TTA, T6M]) bigRest(m);
};

/* vẽ một khung rồi đọc vài điểm: hình có thật sự trở lại không (cả màn một màu là chưa) */
function glOk() {
  const r = vt.renderer,
    L = r.getContext();
  if (L.isContextLost()) return !1;
  camYawSet(camYawFor(vt.zoom));
  vt.draw(mt, 0);
  const b = new Uint8Array(4),
    W = L.drawingBufferWidth,
    H = L.drawingBufferHeight,
    seen = new Set();
  r.setRenderTarget(null);
  for (let i = 0; i < 48; i++) {
    L.readPixels(Math.floor((((i * 7) % 48) + 0.5) * (W / 48)), Math.floor((i + 0.5) * (H / 48)), 1, 1, L.RGBA, L.UNSIGNED_BYTE, b);
    seen.add((b[0] << 16) | (b[1] << 8) | b[2]);
  }
  return !L.isContextLost() && seen.size > 3;
}

/* trận nào cất được: chiến dịch và Thử thách đang đánh dở */
var glSaveOk = () => !!(Rn && !KB.on && !$t && !pe && mt && (mt.camp || mt.free) && mt.state === "play");

function glSay(st, loi) {
  GLM.st = st;
  loi && (GLM.loi = loi);
  const B = xt("matHinh"),
    tran = glSaveOk(),
    T = {
      lost: ["Đang nối lại card đồ họa", "Trình duyệt vừa mất kết nối với card đồ họa. " + (Rn ? "Trận đã đứng yên, không mất gì." : "")],
      back: ["Hình đã trở lại", Rn ? "Trận vẫn đứng yên đúng chỗ cũ. Bấm Chơi tiếp khi bạn sẵn sàng." : "Bấm Chơi tiếp để tiếp tục."],
      dead: [
        "Trình duyệt không nối lại được card đồ họa",
        tran
          ? "Bấm nút dưới đây: game cất trận này vào máy, tải lại trang rồi mở lại đúng chỗ đang chơi."
          : "Cần tải lại trang để vẽ lại hình." + (Rn ? " Sân tập và phòng thử không cất được, phải mở lại từ đầu." : ""),
      ],
      save: ["Đang cất trận", "Chờ một chút, trang sẽ tự tải lại."],
      nosave: ["Không cất được trận", "Trình duyệt không cho ghi vào máy" + (GLM.loi ? " (" + GLM.loi + ")" : "") + ". Tải lại trang lúc này sẽ mất trận đang đánh."],
    }[st];
  xt("mhT").textContent = T[0];
  xt("mhP").textContent = T[1];
  xt("mhQ").hidden = st !== "lost" && st !== "save";
  xt("mhPlay").hidden = st !== "back";
  xt("mhLite").hidden = st !== "back" || GLM.n < 2 || HINH_NHE;
  xt("mhLoad").hidden = st !== "dead" && st !== "nosave";
  xt("mhLoad").textContent = st === "nosave" || !tran ? "Tải lại trang" : "Cất trận và tải lại";
  xt("mhTry").hidden = st !== "dead" && st !== "nosave";
  xt("mhTip").hidden = st !== "dead" && (st !== "back" || GLM.n < 2);
  /* để người chơi chụp lại khi báo lỗi */
  xt("mhInfo").textContent = `${GLM.gpu || "không đọc được tên card"} · lần ${GLM.n} · ${GLM.mo}` + (mt && Rn ? ` · giây thứ ${Math.round(mt.time)} của trận` : "");
  B.hidden = !1;
  document.body.classList.toggle("mat-hinh", st !== "back");
  const f = [...B.querySelectorAll("button")].find((q) => !q.hidden);
  f && f.focus({ preventScroll: !0 });
}

function glLost(e) {
  e && e.preventDefault();
  if (!vt) return;
  GLM.on || (GLM.at = performance.now());
  GLM.on = !0;
  GLM.n++;
  GLM.mo = `${vt.renderer.info.memory.textures} ảnh, ${vt.renderer.info.memory.geometries} lưới, khung ${hE.width}×${hE.height}`;
  di.clear();
  try {
    window.speechSynthesis?.cancel();
    Jh?.hush();
  } catch {}
  console.warn("Mất kết nối card đồ họa, lần " + GLM.n);
  glSay("lost");
  clearTimeout(GLM.tm);
  GLM.tm = setTimeout(() => GLM.st === "lost" && glSay("dead"), GLM.cho);
}

function glBack() {
  if (!vt || !GLM.on) return;
  clearTimeout(GLM.tm);
  /* đợi một nhịp cho trình duyệt nối xong hẳn rồi mới gửi dữ liệu lên card */
  GLM.tm = setTimeout(() => {
    try {
      if (vt.renderer.getContext().isContextLost()) return;
      vt.revive();
      if (glOk() || glOk()) return (vt.warm(), glSay("back"));
      glSay("dead");
    } catch (e) {
      console.error("Không dựng lại được hình", e);
      glSay("dead");
    }
  }, 60);
}

function glPlay() {
  GLM.on = !1;
  GLM.st = "";
  t5 = performance.now();
  xt("matHinh").hidden = !0;
  document.body.classList.remove("mat-hinh");
}

/* cất trận rồi tải lại trang; lần mở trang sau tự vào lại trận (glResume) */
async function glReload() {
  if (GLM.st === "dead" && glSaveOk()) {
    glSay("save");
    let rec = null;
    try {
      rec = cpPack(mt, "lúc mất hình");
      rec.bad && (GLM.loi = "dữ liệu trận có phần không ghi được");
    } catch (e) {
      GLM.loi = (e && e.message) || "lỗi khi chụp trận";
    }
    /* chiến dịch dùng mốc riêng "noi", không đè lên mốc sau đợt của màn, còn trong kho tới mốc kế tiếp hoặc lúc thắng màn (cpNoi); Thử thách chỉ có một trận dở nên ghi luôn vào đó */
    let id = rec && (rec.mi < 0 ? rec.id : "noi");
    if (!rec || rec.bad || !(await cpSave({ ...rec, goc: rec.id, id }))) return glSay("nosave");
    try {
      sessionStorage.setItem("tdtt_noi", id);
    } catch {}
  }
  location.reload();
}

/* trang vừa tải lại sau khi cất trận: vào thẳng trận đó, để ở trạng thái tạm dừng */
async function glResume() {
  let co = null;
  try {
    co = sessionStorage.getItem("tdtt_noi");
    sessionStorage.removeItem("tdtt_noi");
  } catch {}
  if (!co) return !1;
  try {
    const rec = await cpLoad(co);
    if (!rec) throw new Error("không thấy trận đã cất");
    /* bản đồ Chương 2 ở tệp riêng: có rồi mới vào trận, để còn dừng được trận ngay khi mở */
    rec.mi >= 0 && (CAMP_DATA[rec.mi].ch || 1) > 1 && (await campWorldLoad());
    rec.mi < 0 && (await freeMap(rec));
    rec.mi < 0 ? freeOpen(rec) : campStart(rec.mi, rec.cmd, rec);
    if (!Rn) return !1;
    cd(!0);
    return !0;
  } catch (e) {
    console.warn("Không mở lại được trận đã cất: " + (e && e.message));
    return !1;
  }
}

/* game không mở được: trình duyệt đang cấm WebGL (hay gặp ngay sau khi card bị lỗi) khác với trình duyệt quá cũ */
function glNo() {
  let L = null;
  try {
    L = document.createElement("canvas").getContext("webgl2");
  } catch {}
  if (L) return "Không mở được game. Tải lại trang để thử lại; nếu vẫn vậy, giải nén lại gói game ra thư mục mới.";
  let co = !1;
  try {
    co = !!sessionStorage.getItem("tdtt_noi");
  } catch {}
  return `Trình duyệt đang không cho game dùng card đồ họa. Hãy đóng hẳn trình duyệt rồi mở lại. Vẫn không được thì vào Cài đặt của trình duyệt, mục Hệ thống, bật tăng tốc đồ họa. Game cần Chrome hoặc Edge bản mới.${co ? " Trận vừa cất vẫn còn trong máy." : ""}`;
}

/* tên card và trình điều khiển, đọc lúc còn kết nối */
function glName() {
  try {
    const L = vt.renderer.getContext(),
      x = L.getExtension("WEBGL_debug_renderer_info");
    GLM.gpu = String(L.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : L.RENDERER)).slice(0, 140);
  } catch {}
}

hE.addEventListener("webglcontextlost", glLost, !1);
hE.addEventListener("webglcontextrestored", glBack, !1);
xt("mhPlay").onclick = glPlay;
xt("mhLite").onclick = () => (hinhDat(!0, !0), glPlay());
xt("mhLoad").onclick = glReload;
xt("mhTry").onclick = () => {
  /* người chơi muốn chờ thêm: mốc hẹn mới, không mất gì */
  glSay("lost");
  clearTimeout(GLM.tm);
  GLM.tm = setTimeout(() => GLM.st === "lost" && (vt.renderer.getContext().isContextLost() ? glSay("dead") : glBack()), GLM.cho);
};
/* bảng đang mở thì phím không lọt xuống trận */
addEventListener(
  "keydown",
  (e) => {
    if (!GLM.on || e.key === "Tab" || e.key === "Enter" || e.key === " " || e.key.startsWith("F")) return;
    e.stopImmediatePropagation();
    e.preventDefault();
  },
  !0
);
