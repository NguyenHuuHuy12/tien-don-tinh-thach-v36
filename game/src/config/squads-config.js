/**
 * Tổ đội bộ binh, năm cấp kinh nghiệm, tự rút về chữa, thẻ chọn giữa các đợt (V43): mọi con số nằm ở đây.
 *  - Tổ đội: chỉ bộ binh. Người chơi chọn và ra lệnh theo cả tổ. Tổ hao quá nửa thì tự ghép với tổ cùng loại, ai giữ cấp người nấy.
 *  - Cấp: mọi binh chủng trừ hai Titan và thợ mỏ.
 *  - Lệnh của người chơi luôn đứng trên: ra lệnh là hủy ngay việc tự ghép tổ, tự rút về chữa.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* số người của một tổ đủ, cũng là số người của một lần thả (squad trong units-and-buildings.js phải bằng số này). Tổ ghép lại được phép dôi 25% để không ai bị bỏ lại một mình */
const SQ_CAP = { xa_thu: 12, ong_phong: 5, ban_tia: 4, cong_binh: 3, phao_thu: 3, praetor: 4, inferno: 4, atlas: 4 };
var sqMax = (t) => (ee[t].cho > 5 ? SQ_CAP[t] : Math.floor(SQ_CAP[t] * 1.25));
const SQ_CFG = {
  tick: 0.5, // giây trận giữa hai lần xét các tổ
  due: 12, // giữ chỗ trong tổ cho người cùng lượt mua còn trên khoang tối đa chừng này giây
  join: 22, // lính mới tới nhập vào tổ cùng loại còn chỗ trong khoảng này
  near: 16, // hai tổ thiếu người đứng cạnh nhau thì gộp luôn
  seek: 60, // tổ hao quá nửa đi tìm tổ cùng loại trong khoảng này
  calm: 5, // phải yên súng chừng này giây mới ghép
  foe: 45, // có quái đang thấy trong khoảng này thì chưa ghép
  walk: 30, // đi ghép quá chừng này giây thì thôi
  redo: 4, // xét lại sau chừng này giây khi chưa tìm được tổ nào
};
const LV_CFG = {
  xp: [0, 1, 2, 4, 6], // số đợt đã đánh và sống sót để đạt từng cấp
  step: 0.05, // máu và sát thương cộng thêm mỗi cấp, tính trên chỉ số gốc
  need: 10, // giây giao chiến tối thiểu trong một đợt để đợt đó được tính
  part: 3, // người trong tổ đánh ít hơn mức trên nhưng tổ có người đủ thì chỉ cần chừng này giây
  no: { titan: 1, titan36: 1, tho_mo: 1, xe_cho: 1 },
  names: ["Tân binh", "Quen trận", "Thiện chiến", "Tinh nhuệ", "Huyền thoại"],
};
/* hệ số máu, sát thương, sức chữa theo cấp */
var lvK = (lv) => 1 + LV_CFG.step * lv;
const FB_CFG = {
  hp: 0.35, // máu trung bình của tổ (hoặc của xe) xuống dưới mức này thì rút
  back: 0.85, // hồi tới mức này thì quay lại
  far: 420, // trạm sửa, thợ sửa xa hơn chừng này thì không chạy về
  area: 60, // trong vòng này không quá một phần ba quân cùng rút
  part: 1 / 3,
  stand: 70, // quái vào cách mép căn cứ chừng này thì quân quanh đó tử thủ, không rút
  wait: 45, // nằm chờ chữa tối đa chừng này giây
  dry: 14, // chừng này giây không hồi thêm máu nào thì thôi chờ
  redo: 25, // rút xong rồi thì chừng này giây sau mới được rút lần nữa
};
/* thẻ chọn 1 trong 3 giữa các đợt, chỉ có ở Thử thách. Từ V46 thẻ nào cũng chỉ có phần được (up), không còn cái giá phải trả */
const CARD_CFG = {
  every: 3, // cứ xong chừng này đợt thì được chọn một lần, trừ sau đợt cuối
  ore: 1.5, // Khai thác gấp: sản lượng quặng nhân chừng này
  help: { xa_thu: 12, ong_phong: 5 }, // Viện binh: quân thả xuống, có tính vào giới hạn quân
  L: {
    khai: { name: "Khai thác gấp", up: "Quặng về nhanh gấp rưỡi" },
    vien: { name: "Viện binh", up: "12 Xạ Thủ và 5 Chống Tăng đáp ngay cạnh căn cứ" },
    huan: { name: "Huấn luyện dã chiến", up: "Đợt kế tính hai điểm kinh nghiệm, quân lên cấp nhanh gấp đôi" },
  },
};
