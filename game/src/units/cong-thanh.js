/**
 * Pháo Công Thành (cong_thanh): xe thiết giáp bắn tia năng lượng xuyên thẳng.
 * Từ V49 mô hình nằm chung với các xe khác (render/xe-moi.js, data/nhan_vat/xe.js); ở đây chỉ còn số chỉnh cho phần hình.
 * Thuộc bundle game: không có import/export, dùng chung phạm vi theo thứ tự trong src/manifest.json.
 */
const CTS = {
  ha: 4, // tốc độ hạ nòng khi tích năng, nâng lại khi nghỉ (mỗi giây)
  giat: 3.2, // tốc độ nòng trượt về chỗ sau phát bắn (mỗi giây)
};
