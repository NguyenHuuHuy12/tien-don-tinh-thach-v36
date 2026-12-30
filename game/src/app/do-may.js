/**
 * Đo tốc độ trên chính máy người chơi: tên card đang dùng, cỡ khung vẽ, mỗi khung bộ xử lý mất bao nhiêu và card mất bao nhiêu mili giây.
 * Hiện ở cuối bảng ⚙ (cùng chỗ với FPS) để chụp gửi lại khi máy chậm. Chỉ đọc, không tự đổi chất lượng hình.
 *  - Thời gian của card đo bằng EXT_disjoint_timer_query_webgl2, 10 khung đo một lần; trình duyệt không cho đo thì bỏ trống. Ghi riêng lúc camera đứng yên
 *    (đất đá lấy từ lớp nền, render/nen-tinh.js) và lúc đang kéo (đất đá dò lại từ lớp cũ, kèm một mảnh của lớp mới). Khung đứng yên mà có vẽ lại một phần lớp nền thì không tính.
 *  - Trình duyệt đang vẽ bằng bộ xử lý (tắt tăng tốc phần cứng, hoặc vừa tự tắt sau khi card gặp sự cố) thì báo một lần: trường hợp này game nào cũng rất chậm.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const MAY = { ten: "", mem: !1, bao: !1, cpu: 0, gpu: [0, 0], k: -1, d: 0, n: 0, q: null, dang: !1, x: void 0, at: 0 };
function mayTen() {
  glName();
  const s = GLM.gpu || "";
  /* "ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00005917) Direct3D11 vs_5_0 ps_5_0, D3D11)" → "Intel(R) UHD Graphics 620" */
  const m = /^ANGLE \([^,]*, (.*)\)$/.exec(s);
  MAY.ten = (m ? m[1] : s)
    .replace(/,\s*(D3D|OpenGL|Vulkan|Metal|Subzero|SwiftShader driver)[^,]*$/i, "")
    .replace(/\s*\(0x[0-9a-f]+\)/gi, "")
    .replace(/\s*Direct3D.*$/i, "")
    .trim();
  MAY.mem = /swiftshader|basic render|llvmpipe|softpipe|software/i.test(s);
}
/* gọi ngay trước và ngay sau khi vẽ một khung */
function mayVao() {
  const L = vt.renderer.getContext();
  MAY.x === void 0 && (MAY.x = L.getExtension("EXT_disjoint_timer_query_webgl2") || null);
  if (!MAY.x) return;
  if (MAY.q) {
    if (!L.getQueryParameter(MAY.q, L.QUERY_RESULT_AVAILABLE)) return;
    const ns = L.getQueryParameter(MAY.q, L.QUERY_RESULT);
    const g = MAY.gpu,
      k = MAY.k;
    k < 0 || L.getParameter(MAY.x.GPU_DISJOINT_EXT) || (g[k] = g[k] ? g[k] * 0.7 + (ns / 1e6) * 0.3 : ns / 1e6);
    L.deleteQuery(MAY.q);
    MAY.q = null;
  }
  if (++MAY.n % 10) return;
  MAY.d = NEN.dung;
  L.beginQuery(MAY.x.TIME_ELAPSED_EXT, (MAY.q = L.createQuery()));
  MAY.dang = !0;
}
function mayRa() {
  if (!MAY.dang) return;
  MAY.dang = !1;
  vt.renderer.getContext().endQuery(MAY.x.TIME_ELAPSED_EXT);
  MAY.k = vt.nen && vt.nen.co && !vt.nen.di ? (MAY.d !== NEN.dung ? -1 : 0) : 1;
}
/* mỗi giây một lần */
function mayHien() {
  MAY.ten || mayTen();
  if (MAY.mem && !MAY.bao && Rn && (!navigator.webdriver || window.__thuMay)) {
    MAY.bao = !0;
    Pe("Trình duyệt đang vẽ bằng bộ xử lý, không dùng card đồ họa nên game rất chậm. Vào Cài đặt của trình duyệt, mục Hệ thống, bật “tăng tốc đồ họa”, rồi đóng hẳn trình duyệt và mở lại.", !0, 2e4);
  }
  const o = xt("may");
  if (!o || !o.offsetParent) return;
  const c = vt.renderer.domElement,
    f = (v) => (v >= 10 ? Math.round(v) : v.toFixed(1).replace(".", ","));
  o.textContent =
    `Card: ${MAY.mem ? "không dùng, đang vẽ bằng bộ xử lý" : MAY.ten || "không rõ"}\n` +
    `Khung vẽ ${c.width} × ${c.height} · mỗi khung: bộ xử lý ${f(MAY.cpu)} ms` +
    (MAY.gpu[0] ? `, card ${f(MAY.gpu[0])} ms` : "") +
    (MAY.gpu[1] ? `${MAY.gpu[0] ? "," : ", card"} ${f(MAY.gpu[1])} ms khi kéo camera` : "");
}
