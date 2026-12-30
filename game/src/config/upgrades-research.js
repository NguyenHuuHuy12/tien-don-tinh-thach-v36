/**
 * Bảng nâng cấp toàn quân, hậu cần và 30 đề tài nghiên cứu.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var wf = {
  dmg: [1, 1.25, 1.5, 1.75, 2.1, 2.55, 3.1],
  hp: [1, 1.25, 1.5, 1.75, 2, 2.25, 2.5],
  spd: [1, 1.15, 1.3, 1.45, 1.5, 1.55, 1.6],
};
var cc = [1, 1, 1, 1, 2, 3, 4];
var hc = [0, 0, 0, 0, 15, 20, 25];
var so = 2;
var Sf = 4;
var Tx = [0, 12, 18, 25, 25];
var An = (s, t, e, n, i, r, o) => ({
  id: s,
  tab: t,
  name: e,
  tier: n,
  cost: i,
  time: Tx[n],
  desc: r,
  max: 1,
  ...o,
});
var io = (s, t, e, n, i) => ({
  id: s,
  tab: "weather",
  name: t,
  desc: e,
  max: 2,
  tiers: n,
  costs: i,
  times: n.map((r) => Tx[r]),
});
var Ef = [
  An(
    "N01",
    "boss",
    "Pháo phản lực xung",
    1,
    [250, 180, 120],
    "Xe tăng, pháo: +20% sát thương lên Boss"
  ),
  An(
    "N02",
    "boss",
    "Giáp chống chấn",
    1,
    [260, 160, 100],
    "Xe Tăng: −30% sát thương Phá Thành, −40% bị đẩy"
  ),
  An(
    "N03",
    "boss",
    "Phân tích quang học",
    2,
    [300, 220, 160],
    "Lộ lõi Ma Kính trong 75 ô: +50% sát thương lên ảnh phản chiếu"
  ),
  An(
    "N04",
    "boss",
    "Đạn triệt kết tinh",
    2,
    [480, 380, 260],
    "Pháo, tên lửa đạn thường: +40% sát thương Boss (thay N01)"
  ),
  An(
    "N05",
    "boss",
    "Neo quán tính",
    3,
    [500, 360, 260],
    "Xe tự neo: lực hút −75%, thời gian bị nhấc −50%; hồi 30 giây"
  ),
  An(
    "N06",
    "boss",
    "Pháo phá tầng",
    4,
    [650, 460, 360],
    "Pháo binh, siêu pháo: +60% sát thương lên vách tinh thể, hồi +20%"
  ),
  An(
    "N07",
    "boss",
    "Khiên dã chiến",
    3,
    [580, 400, 300],
    "Xe Tăng đang chắn dựng vòm 20 ô chặn 8.000 sát thương; hồi 45 giây"
  ),
  An(
    "N08",
    "boss",
    "Khóa cảm biến",
    2,
    [300, 200, 140],
    "Phòng không: +40% sát thương bào tử, bắn bào tử trước"
  ),
  An(
    "N09",
    "boss",
    "Địa chấn kế",
    2,
    [320, 200, 150],
    "Cảnh báo Địa Long sớm 2 giây; cửa hầm chịu thêm 40%"
  ),
  An(
    "N10",
    "boss",
    "Cộng hưởng đối kháng",
    2,
    [400, 300, 220],
    "Nhiễu tâm linh của Não Vực ngắn đi một nửa"
  ),
  An(
    "N11",
    "boss",
    "Lớp giáp sinh tồn",
    3,
    [420, 300, 180],
    "Bộ binh thoát một đòn nuốt chửng, còn 10% máu; hồi 90 giây"
  ),
  An(
    "xa_thu",
    "unit",
    "Hỏa lực phân tán",
    2,
    [200, 140, 60],
    "+25% sát thương lên quái nhỏ; đứng lẻ chịu đòn diện rộng ít hơn 20%"
  ),
  An("ban_tia", "unit", "Nhắm lõi", 2, [220, 160, 80], "+35% sát thương lên Boss và Titan"),
  An(
    "ong_phong",
    "unit",
    "Đầu nổ xuyên giáp",
    2,
    [260, 180, 100],
    "Sát thương lên quái to từ ×3 thành ×3,6"
  ),
  An(
    "cong_binh",
    "unit",
    "Bộ sửa chữa mới",
    1,
    [180, 140, 60],
    "+40% tốc độ hồi máu; bớt nửa phạt hồi phục do thời tiết"
  ),
  An("giap_tang", "unit", "Giáp tầng", 2, [300, 200, 120], "Xe Tăng: +15% máu, thế chắn chặn thêm 15%"),
  An("phao_thu", "unit", "Tản nhiệt dã chiến", 2, [250, 200, 160], "Bắn nhanh hơn 15%"),
  An("xe_tang", "unit", "Pháo xuyên lõi", 3, [420, 300, 240], "+30% sát thương lên Boss và Titan"),
  An(
    "phao",
    "unit",
    "Nạp đạn nhanh",
    3,
    [420, 320, 220],
    "Nạp đạn từ 7 giây còn 5,95 giây (trừ đạn hạt nhân)"
  ),
  An(
    "ten_lua",
    "unit",
    "Tập trung loạt bắn",
    3,
    [400, 320, 240],
    "Tản đạn hẹp lại 30%, mỗi tên lửa +15% sát thương"
  ),
  An(
    "phong_khong",
    "unit",
    "Chế độ săn bào tử",
    2,
    [280, 180, 140],
    "Bắn bào tử trước, tầm phát hiện +25%"
  ),
  An(
    "phun_lua",
    "unit",
    "Hóa chất trung hòa",
    2,
    [300, 220, 160],
    "Phun vào vũng axit tạm: thời gian còn lại giảm một nửa"
  ),
];
var ro = Object.fromEntries(Ef.map((s) => [s.id, s]));
var lc = {
  F01: {
    name: "Gia cố công trình",
    tiers: [1, 2, 3],
    costs: [
      [300, 200, 100],
      [500, 340, 200],
      [800, 500, 350],
    ],
    desc: "+25% / +50% / +75% máu công trình và căn cứ",
  },
  F02: {
    name: "Trạm sửa chữa lớn",
    tiers: [2],
    costs: [[320, 220, 140]],
    desc: "Trạm sửa hồi nhanh hơn 50%, bán kính 30 ô, cứu mục tiêu sắp chết trước",
  },
  F03: {
    name: "Điều phối hậu cần",
    tiers: [2],
    costs: [[350, 240, 160]],
    desc: "Nhà Lính ra tiểu đội nhanh hơn 15%",
  },
  F04: {
    name: "Hệ thống thu hồi",
    tiers: [3],
    costs: [[420, 280, 200]],
    desc: "Quân hạ cạnh trạm sửa chữa hoàn lại 15% giá",
  },
  F05: {
    name: "Phòng tuyến chống Boss",
    tiers: [4],
    costs: [[650, 450, 300]],
    desc: "Công trình cạnh trạm sửa chữa giảm 20% sát thương của Boss",
  },
};
var oo = ["", "I", "II", "III", "IV"];
