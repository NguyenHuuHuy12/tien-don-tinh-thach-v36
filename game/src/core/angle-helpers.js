/**
 * Hàm góc nhỏ (chuẩn hóa góc, xoay dần).
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
function uc(s) {
  for (; s > Math.PI;) s -= us;
  for (; s < -Math.PI;) s += us;
  return s;
}
function Zn(s, t, e) {
  let n = uc(t - s);
  return s + Math.max(-e, Math.min(e, n));
}
