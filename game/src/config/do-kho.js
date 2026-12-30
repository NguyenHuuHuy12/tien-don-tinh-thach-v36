/**
 * Nhịp độ khó của Thử thách (V59): hệ số máu quái theo đợt và phần Nguyên Tinh thêm cuối trận. Chiến dịch không dùng các số này.
 * Số đo khi chọn: phần V58 và V59 của docs/DANH_SACH_KIEM_THU.md (đợt 1 tới 9 gần như không mất quân, đợt 16, 17, 20 dồn dập).
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const DK_CFG = {
  mau: { 6: 1.5, 7: 1.5, 8: 1.5, 9: 1.5, 16: 0.85, 17: 0.85, 20: 0.85 }, // nhân máu mọi con quái ra ở đợt đó, kể cả Boss và chỉ huy
  quang: { tu: 12, loai: 1, k: 1.25 }, // từ đợt tu, quặng loại 1 (Nguyên Tinh) đào được nhân k
};
var dkMau = (t) => DK_CFG.mau[t] || 1;
var dkQuang = (g, t) => (t === DK_CFG.quang.loai && !g.camp && g.wave >= DK_CFG.quang.tu ? DK_CFG.quang.k : 1);
