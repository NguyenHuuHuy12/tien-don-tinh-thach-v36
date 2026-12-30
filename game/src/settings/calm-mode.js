/**
 * Chế độ dịu mắt (tắt chớp sáng, rung màn hình), lưu bằng localStorage.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
function WS() {
  try {
    let s = localStorage.getItem("tdtt_calm");
    if (s !== null) return s === "1";
  } catch {}
  return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
var tr = WS();
var Vf = () => tr;
function Nm(s) {
  tr = !!s;
  try {
    localStorage.setItem("tdtt_calm", s ? "1" : "0");
  } catch {}
}
