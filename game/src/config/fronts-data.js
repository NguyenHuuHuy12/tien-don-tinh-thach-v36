/**
 * Mặt trận của từng màn (V39): vùng, điều cần bảo vệ, điểm xem, điểm tập kết.
 *  - Vùng chia theo khe, lối đất, mỏ và hướng quái thật sự tới, không chia đều trục bản đồ. Tọa độ ghi theo lát của màn (cộng thêm ox khi dùng).
 *  - r: các hình chữ nhật [x0, z0, x1, z1]; sec: hình quạt quanh một điểm [x, z, "T" | "D" | "B" | "N"] (Tây, Đông, Bắc, Nam).
 *    Xét từ trên xuống, chạm vùng nào trước thì thuộc vùng đó, nên một đơn vị đứng ở biên chỉ được đếm một lần.
 *  - gate: khe hoặc lối đất mà quái phải qua để tới căn cứ. view: chỗ camera nhìn khi chưa có điểm nóng. rally: chỗ quân chi viện đứng, thử lần lượt.
 *  - rear: hậu phương, chỉ hiện thẻ khi có quái ở đó, có mỏ đang giữ, hoặc căn cứ mất máu.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* ba hướng của địa hình khu 1: theo ba khe K1, K2, K3, rồi ba khe K4, K5, K6, và (bản đồ dài) K7–K12 */
const FR_TT = [
  { id: "bac", n: "Bắc", s: "khe K1", r: [[190, 0, 550, 222], [550, 0, 970, 190], [970, 0, 1350, 214], [1350, 0, 1800, 205]], gate: [338, 123], view: [330, 130], rally: [[250, 150], [262, 110], [222, 183]] },
  { id: "giua", n: "Giữa", s: "khe K2", r: [[190, 222, 550, 400], [550, 190, 970, 411], [970, 214, 1350, 381], [1350, 205, 1800, 429]], gate: [340, 321], view: [330, 315], rally: [[270, 294], [255, 320], [240, 270]] },
  { id: "nam", n: "Nam", s: "khe K3", r: [[190, 400, 550, 600], [550, 411, 970, 600], [970, 381, 1350, 600], [1350, 429, 1800, 600]], gate: [336, 477], view: [330, 470], rally: [[256, 455], [262, 492], [228, 430]] },
  { id: "can", n: "Căn cứ", s: "hậu phương", rear: 1, base: 1, r: [[0, 0, 190, 600]], view: [80, 300], rally: [[140, 300], [130, 240], [130, 360]] },
];
const FR_DEF = {
  TT: FR_TT,
  M01: FR_TT,
  M02: [
    { id: "o", n: "Bắc", s: "ổ N3, xác tàu", r: [[0, 0, 128, 478]], gate: [45, 440], view: [45, 400], rally: [[55, 470], [70, 455]] },
    { id: "cau", n: "Đông", s: "lối L7, L8", r: [[128, 350, 900, 600]], gate: [146, 420], view: [150, 420], rally: [[100, 450], [96, 480], [80, 500]] },
    { id: "dongbac", n: "Đông Bắc", s: "lối L5, L6", r: [[128, 0, 900, 350]], gate: [148, 321], view: [150, 300], rally: [[100, 330], [90, 370]] },
    { id: "can", n: "Căn cứ", s: "hậu phương", rear: 1, base: 1, r: [[0, 478, 128, 600]], view: [45, 520], rally: [[70, 500], [60, 480]] },
  ],
  M03: [
    { id: "bac", n: "Bắc", s: "khe K13, trạm H15", r: [[118, 0, 900, 252]], gate: [175, 92], view: [260, 175], rally: [[235, 185], [205, 130], [190, 95]] },
    { id: "giua", n: "Giữa", s: "khe K14", r: [[118, 252, 900, 404]], gate: [175, 299], view: [250, 310], rally: [[205, 300], [150, 299]] },
    { id: "nam", n: "Nam", s: "khe K15", r: [[118, 404, 900, 600]], gate: [175, 508], view: [250, 500], rally: [[205, 505], [150, 505]] },
    { id: "can", n: "Căn cứ", s: "hậu phương", rear: 1, base: 1, r: [[0, 0, 118, 600]], view: [60, 205], rally: [[95, 215], [90, 180]] },
  ],
  M04: [
    { id: "dongbac", n: "Đông Bắc", s: "lối L13, L16", r: [[500, 0, 900, 262]], gate: [540, 150], view: [600, 150], rally: [[520, 130], [500, 110], [545, 190]] },
    { id: "dongnam", n: "Đông Nam", s: "lối L14, L15", r: [[470, 262, 900, 600]], gate: [500, 330], view: [580, 370], rally: [[480, 300], [470, 340]] },
    { id: "tay", n: "Tây", s: "mỏ M13", rear: 1, r: [[0, 0, 340, 600]], gate: [310, 200], view: [264, 150], rally: [[290, 160], [310, 120]] },
    { id: "can", n: "Căn cứ", s: "quanh Q2T", rear: 1, base: 1, r: [[0, 0, 900, 600]], view: [420, 110], rally: [[460, 110], [440, 140]] },
  ],
  M05: [
    { id: "dongbac", n: "Đông Bắc", s: "cao điểm H25", r: [[500, 0, 900, 268]], gate: [520, 215], view: [570, 200], rally: [[490, 235], [480, 210]] },
    { id: "dongnam", n: "Đông Nam", s: "mỏ M17", r: [[500, 268, 900, 600]], gate: [520, 330], view: [580, 380], rally: [[490, 310], [480, 340]] },
    { id: "nam", n: "Nam", s: "đầm B12", rear: 1, r: [[330, 360, 500, 600]], gate: [420, 380], view: [420, 430], rally: [[420, 345], [440, 335]] },
    { id: "tay", n: "Tây", s: "trạm H23, mỏ M16", r: [[0, 0, 330, 600]], gate: [345, 240], view: [300, 200], rally: [[345, 235], [350, 270]] },
    { id: "can", n: "Căn cứ", s: "quanh Q3N", rear: 1, base: 1, r: [[0, 0, 900, 600]], view: [420, 268], rally: [[460, 280], [400, 310]] },
  ],
  M06: [
    { id: "bac", n: "Bắc", s: "cao điểm H29", r: [[468, 0, 900, 246]], gate: [506, 200], view: [560, 190], rally: [[450, 210], [446, 250]] },
    { id: "giua", n: "Giữa", s: "lối L22", r: [[468, 246, 900, 388]], gate: [516, 292], view: [560, 300], rally: [[462, 295], [455, 320]] },
    { id: "nam", n: "Nam", s: "lối L23", r: [[468, 388, 900, 600]], gate: [487, 481], view: [540, 470], rally: [[445, 440], [440, 470]] },
    { id: "tay", n: "Tây", s: "mỏ M19", rear: 1, r: [[0, 0, 335, 600]], gate: [340, 250], view: [240, 160], rally: [[300, 200], [320, 260]] },
    { id: "can", n: "Căn cứ", s: "bãi phóng Q4N", rear: 1, base: 1, r: [[0, 0, 900, 600]], view: [420, 309], rally: [[450, 330], [400, 345]] },
  ],
  M07: [
    { id: "bac", n: "Bắc", s: "mỏ M22", r: [[190, 0, 900, 205]], gate: [250, 190], view: [345, 125], rally: [[300, 140], [310, 95], [270, 160]] },
    { id: "giua", n: "Giữa", s: "mỏ M23", r: [[190, 205, 900, 402]], gate: [250, 300], view: [490, 306], rally: [[455, 306], [440, 330], [400, 300]] },
    { id: "nam", n: "Nam", s: "mỏ M24", r: [[190, 402, 900, 600]], gate: [250, 410], view: [360, 485], rally: [[315, 470], [320, 505], [280, 440]] },
    { id: "can", n: "Căn cứ", s: "hậu phương", rear: 1, base: 1, r: [[0, 0, 190, 600]], view: [96, 300], rally: [[150, 300], [140, 250]] },
  ],
  M08: [
    { id: "bac", n: "Bắc", s: "nhà máy D21", r: [[190, 0, 900, 236]], gate: [200, 230], view: [280, 160], rally: [[250, 205], [225, 190], [290, 195]] },
    { id: "giua", n: "Đông", s: "nhà máy D22, cửa K30", r: [[215, 236, 900, 372]], gate: [230, 300], view: [320, 300], rally: [[262, 318], [320, 300], [255, 285]] },
    { id: "nam", n: "Nam", s: "nhà máy D23, cửa K31", r: [[60, 372, 900, 600]], gate: [190, 375], view: [255, 430], rally: [[210, 395], [240, 385], [262, 440]] },
    { id: "can", n: "Căn cứ", s: "bãi đáp Q6N", rear: 1, base: 1, r: [[0, 0, 900, 600]], view: [150, 300], rally: [[190, 310], [175, 270]] },
  ],
  M09: [
    { id: "gian", n: "Giàn M27", s: "giàn khoan", r: [[395, 238, 517, 372]], view: [456, 300], rally: [[425, 300], [440, 340], [430, 265]] },
    { id: "dongbac", n: "Đông Bắc", s: "đường K33, bờ A21", r: [[340, 0, 900, 300]], gate: [560, 230], view: [560, 230], rally: [[520, 255], [505, 280]] },
    { id: "dongnam", n: "Đông Nam", s: "đường K34, bờ A22", r: [[340, 300, 900, 600]], gate: [560, 380], view: [560, 380], rally: [[520, 350], [505, 330]] },
    { id: "tay", n: "Tây", s: "đường K32, mỏ M28", r: [[170, 0, 340, 600]], gate: [262, 304], view: [262, 304], rally: [[262, 304], [230, 304]] },
    { id: "can", n: "Căn cứ", s: "hậu phương", rear: 1, base: 1, r: [[0, 0, 170, 600]], view: [86, 300], rally: [[140, 300], [130, 260]] },
  ],
  M10: [
    { id: "can", n: "Căn cứ", s: "trong bốn cửa", rear: 1, base: 1, r: [[372, 232, 528, 368]], view: [450, 300], rally: [[450, 345], [410, 300]] },
    { id: "bac", n: "Bắc", s: "cửa K37", sec: [450, 300, "B"], gate: [450, 176], view: [450, 165], rally: [[450, 205], [430, 215], [470, 215]] },
    { id: "dong", n: "Đông", s: "cửa K36", sec: [450, 300, "D"], gate: [574, 300], view: [590, 300], rally: [[545, 300], [540, 320], [540, 280]] },
    { id: "nam", n: "Nam", s: "cửa K38", sec: [450, 300, "N"], gate: [450, 424], view: [450, 435], rally: [[450, 395], [430, 385], [470, 385]] },
    { id: "tay", n: "Tây", s: "cửa K35", sec: [450, 300, "T"], gate: [326, 300], view: [310, 300], rally: [[355, 300], [360, 320], [360, 280]] },
  ],
  M11: [
    { id: "bac", n: "Bắc", s: "cửa K39", r: [[345, 0, 900, 208]], gate: [600, 116], view: [600, 120], rally: [[565, 130], [550, 150], [400, 190]] },
    { id: "giua", n: "Giữa", s: "cửa K40", r: [[345, 208, 900, 393]], gate: [600, 300], view: [600, 300], rally: [[560, 300], [540, 320], [400, 300]] },
    { id: "nam", n: "Nam", s: "cửa K41", r: [[345, 393, 900, 600]], gate: [600, 486], view: [600, 480], rally: [[565, 475], [550, 455], [400, 415]] },
    { id: "haubac", n: "Hậu Bắc", s: "mỏ M31, hầm X42", rear: 1, r: [[120, 0, 345, 236]], gate: [340, 196], view: [200, 110], rally: [[200, 140], [215, 170]] },
    { id: "haunam", n: "Hậu Nam", s: "mỏ M32, hầm X43", rear: 1, r: [[120, 366, 345, 600]], gate: [340, 410], view: [200, 490], rally: [[200, 460], [215, 430]] },
    { id: "can", n: "Căn cứ", s: "hậu phương", rear: 1, base: 1, r: [[0, 0, 345, 600]], view: [84, 300], rally: [[140, 300], [130, 270]] },
  ],
  M12: [
    { id: "gieng", n: "Miệng Giếng", s: "ổ N22, N23, N24", r: [[628, 0, 900, 600]], gate: [684, 300], view: [700, 300], rally: [[590, 300], [585, 320], [670, 300]] },
    { id: "bac", n: "Bắc", s: "mỏ M33", r: [[175, 0, 628, 214]], gate: [250, 118], view: [225, 140], rally: [[240, 170], [205, 180]] },
    { id: "giua", n: "Giữa", s: "đường K44", r: [[175, 214, 628, 388]], gate: [440, 300], view: [420, 300], rally: [[390, 300], [360, 300], [300, 300]] },
    { id: "nam", n: "Nam", s: "mỏ M34", r: [[175, 388, 628, 600]], gate: [250, 484], view: [225, 460], rally: [[240, 435], [205, 425]] },
    { id: "can", n: "Căn cứ", s: "hậu phương", rear: 1, base: 1, r: [[0, 0, 175, 600]], view: [112, 300], rally: [[150, 300], [150, 340]] },
  ],
};
/* Trọng số và ngưỡng của điểm nguy cơ 0–100. ĐÂY LÀ GIẢ THUYẾT CẦN THỬ, không phải luật chiến đấu: đổi ở đây chỉ đổi thẻ cảnh báo, không đổi gì trong trận. */
const RTS_THREAT = {
  every: 0.25, // giây mô phỏng giữa hai lần tính
  w: { p: 30, n: 25, l: 20, a: 15, b: 10 }, // sức ép, áp sát, tổn thất gần đây, thiếu phòng không, Boss và chỉ huy
  lv: [20, 40, 60, 80], // có áp lực, cần theo dõi, cần chi viện, nguy cấp
  near: [25, 260], // ô: cách mục tiêu gần chừng này là áp sát tối đa, xa chừng này là chưa đáng kể
  calm: 4, // giây ổn định trước khi hạ cấp
  loss: 15, // giây: tổn thất phai dần
  see: 0.3, // nhìn thấy dưới tỷ lệ này của vùng mà không thấy quái thì ghi "Chưa rõ"
  mine: 6, // mỏ còn dưới chừng này giây là mất: nguy cấp
};
const FR_LV = ["Kiểm soát", "Có áp lực", "Cần theo dõi", "Cần chi viện", "Nguy cấp"];
