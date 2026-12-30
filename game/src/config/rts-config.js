/**
 * Cấu hình lối chơi RTS (V37–V41): mệnh lệnh, đội hình, phím mặc định, trọng số đánh giá nguy cơ, hậu cần, tốc độ trận.
 * Không có con số cân bằng nào của quân, quái hay kinh tế ở đây. Mục RTS_COUNTER là luật mới duy nhất và có công tắc riêng.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* mười mệnh lệnh. n: tên đủ; s: tên ngắn; b: chữ trên nút; at: cần chọn điểm trên bản đồ; tg: cần chọn mục tiêu; pace: cả nhóm đi theo tốc độ của người chậm nhất */
const RTS_ORD = {
  move: { n: "Di chuyển", s: "Di chuyển", b: "Đi tới", ic: "➜", at: 1, col: "#7dffb0", tip: "Đi tới điểm, vừa đi vừa bắn nếu bắn được khi đi, không đuổi theo quái." },
  attack: { n: "Tiến công tới", s: "Tiến công", b: "Đánh tới", ic: "⚔", at: 1, pace: 1, col: "#ff9a5c", tip: "Đi tới điểm, gặp quái thì dừng lại đánh, dọn xong mới đi tiếp." },
  hold: { n: "Giữ vị trí", s: "Giữ vị trí", b: "Giữ chỗ", ic: "■", col: "#9fd4ff", tip: "Đứng yên bắn trong tầm, không đuổi theo." },
  zone: { n: "Phòng thủ vùng", s: "Thủ vùng", b: "Thủ vùng", ic: "◎", at: 1, pace: 1, col: "#9fd4ff", tip: "Chặn quái vào vòng tròn quanh điểm này, xong trở về chỗ cũ." },
  retreat: { n: "Rút lui", s: "Rút lui", b: "Rút lui", ic: "↩", col: "#ffd070", tip: "Bỏ đánh, chạy thẳng về điểm an toàn gần nhất, không quay lại đuổi." },
  escort: { n: "Hộ tống", s: "Hộ tống", b: "Hộ tống", ic: "⛨", tg: 1, pace: 1, col: "#b69cff", tip: "Bám theo một đơn vị, thợ mỏ hoặc công trình, đánh quái tới gần nó." },
  patrol: { n: "Tuần tra", s: "Tuần tra", b: "Tuần tra", ic: "⟲", at: 2, pace: 1, col: "#7fdcc0", tip: "Bấm ít nhất hai mốc rồi bấm Xong (hoặc Enter): đi qua lại giữa các mốc, gặp quái thì đánh." },
  focus: { n: "Tập trung hỏa lực", s: "Dồn hỏa lực", b: "Dồn lửa", ic: "✛", tg: 1, col: "#ff5d7a", tip: "Cả nhóm bắn một mục tiêu đã nhìn thấy, tự tới đúng tầm của từng loại súng." },
  mute: { n: "Ngừng bắn", s: "Ngừng bắn", b: "Im súng", ic: "⦸", flip: 1, col: "#cfd8f5", tip: "Tắt tự khai hỏa. Bấm lại, hoặc ra lệnh Tiến công, Tập trung hỏa lực thì bắn tiếp." },
  regroup: { n: "Tái tập hợp", s: "Tập hợp", b: "Tập hợp", ic: "⌂", at: 1, pace: 1, col: "#7dffb0", tip: "Dồn cả nhóm về một điểm theo đội hình." },
};
const RTS_KEYS_ORD = ["move", "attack", "hold", "zone", "retreat", "escort", "patrol", "focus", "mute", "regroup"];
/* sáu đội hình */
const RTS_FORM = {
  ngang: { n: "Hàng ngang", ic: "▬" },
  doc: { n: "Hàng dọc", ic: "▮" },
  nhon: { n: "Mũi nhọn", ic: "▲" },
  tron: { n: "Vòng tròn", ic: "○" },
  tan: { n: "Phân tán", ic: "⁘" },
  hop: { n: "Hỗn hợp", ic: "▦" },
};
/* chỗ của từng loại trong đội hình hỗn hợp: 0 hàng trước, 1 hàng giữa, 2 hàng sau, 3 hai cánh */
const RTS_ROLE = {
  xe_tang: 0, praetor: 0, phun_lua: 0, titan: 0, titan36: 0,
  xa_thu: 1, ong_phong: 1, phao_thu: 1, ban_tia: 1, inferno: 1, atlas: 1,
  phao: 2, ten_lua: 2, cong_thanh: 2, cong_binh: 2, chinh_uy: 2, si_quan: 1,
  phong_khong: 3,
};
/* Thợ Sửa trong khu được giao: ai được chữa trước. Hồi máu bao nhiêu, tầm bao nhiêu vẫn theo bảng quân */
const RTS_MEND = [
  ["Nặng trước", "Chữa người còn ít máu nhất trước."],
  ["Xe trước", "Chữa xe, Titan và quân lớn trước, rồi tới lính."],
  ["Căn cứ trước", "Chữa căn cứ trước, rồi tới quân."],
];
const RTS_CFG = {
  think: 0.25, // giây mô phỏng giữa hai lần xét một lệnh
  gap: 1.6, // khoảng hở giữa hai người trong hàng
  spread: 10, // khoảng hở khi phân tán: rộng hơn phần lớn vòng nổ của quái
  zoneR: 45, // bán kính phòng thủ vùng mặc định
  escortR: 40,
  clear: 1.2, // hết quái bao lâu thì đi tiếp
  back: 2, // hết quái bao lâu thì về chỗ
  near: 80, // đồng đội cách chỗ đánh tới chừng này thì vào tiếp sức
  lost: 6, // mất dấu mục tiêu bao lâu thì thôi dồn hỏa lực
  haltR: 150, // súng tầm rất xa khi tiến công chỉ dừng khi quái vào trong khoảng này
  queue: 12, // số lệnh nối tiếp tối đa
  dbl: 300, // ms: bấm cùng số hai lần thì camera tới quân đoàn
};
/* phím mặc định của bố cục RTS. "S+" là giữ Shift. old = phím ở bố cục Cổ điển (để lập bảng cũ, mới) */
const RTS_KEYMAP = {
  baseGo: { n: "Tới căn cứ", d: "Comma", old: "1" },
  mineGo: { n: "Tới mỏ phụ (chiến dịch: nơi cần làm)", d: "Period", old: "2" },
  workGo: { n: "Tới thợ mỏ (chiến dịch: nhóm quân đông nhất)", d: "Slash", old: "3" },
  "b:quan_sat": { n: "Xây Trạm Quan Sát", d: "S+KeyJ", old: "4" },
  "b:tru": { n: "Xây Trụ Phòng Thủ", d: "S+KeyK", old: "5" },
  "b:sieu_phao": { n: "Xây Pháo Siêu Trọng", d: "S+KeyL", old: "6" },
  "b:sua_chua": { n: "Xây Trạm Sửa Chữa", d: "S+KeyU", old: "7" },
  "b:lo_cot": { n: "Xây Lô Cốt", d: "S+KeyB", old: "O" },
  carpet: { n: "Rải thảm", d: "S+KeyF", old: "8" },
  "u:praetor": { n: "Thả tổ Praetor", d: "KeyO", old: "9" },
  "u:inferno": { n: "Thả tổ Inferno", d: "S+KeyO", old: "," },
  "u:atlas": { n: "Thả tổ ATLAS", d: "S+KeyI", old: "." },
  "u:chinh_uy": { n: "Thả Chính Ủy", d: "S+KeyV", old: "" },
  "u:si_quan": { n: "Thả Sĩ Quan SM", d: "S+KeyP", old: "" },
  vao: { n: "Sĩ quan gia nhập tổ đội", d: "S+KeyG", old: "" },
  san: { n: "Bật, tắt Săn chỉ huy (tổ siêu chiến binh)", d: "S+Slash", old: "" },
  attack: { n: "Lệnh Tiến công tới", d: "Semicolon", old: "" },
  hold: { n: "Lệnh Giữ vị trí", d: "Quote", old: "" },
  retreat: { n: "Lệnh Rút lui", d: "Backslash", old: "" },
  regroup: { n: "Lệnh Tái tập hợp", d: "S+Semicolon", old: "" },
  zone: { n: "Lệnh Phòng thủ vùng", d: "S+Quote", old: "" },
  mute: { n: "Lệnh Ngừng bắn", d: "S+Backslash", old: "" },
  form: { n: "Đổi đội hình kế tiếp", d: "Backquote", old: "" },
  panelU: { n: "Mở bảng Quân", d: "Tab", old: "" },
  panelB: { n: "Mở bảng Công trình", d: "S+Tab", old: "" },
  again: { n: "Đặt lại công trình vừa xây", d: "Backspace", old: "" },
  plan: { n: "Dừng chiến thuật / tiếp tục", d: "S+Space", old: "" },
  slower: { n: "Giảm tốc độ trận", d: "S+Comma", old: "" },
  faster: { n: "Tăng tốc độ trận", d: "S+Period", old: "" },
};
/**
 * Luật đợt quái của Thử thách có thể tắt (V41). Chiến dịch ra quân theo kịch bản từng màn nên không dùng.
 *  - sp: đợt bắt đầu có quái đặc biệt và chỉ huy bầy. Luật dự án là đợt 10 (docs/dac_ta_ai, mục 4), bản trước chạy từ đợt 5.
 *    Người chơi đổi ở Cài đặt; số con của mỗi đợt, giới hạn, lịch Boss và s11 (từ đợt 14) giữ nguyên.
 *  - Phá ổ: luật gốc đã trừ 4% quân số mỗi ổ và bỏ cửa ra ở lần chốt đợt sau, nên không cộng thêm lợi ích nào nữa.
 *  - Ổ bay, tổ axit: dữ liệu bản đồ không có loại ổ riêng nên không tạo thêm. Cửa hầm là đường hầm của Boss Đào hầm (tunnel): phá được, luật gốc
 *    ngừng cho quái chui ra từ đó và giữ nguyên những con đã lên mặt đất.
 */
const RTS_COUNTER = { sp: 10, spOld: 5 };
var rtsSpWave = () => {
  try {
    return localStorage.getItem("tdtt_dacbiet") === "5" ? RTS_COUNTER.spOld : RTS_COUNTER.sp;
  } catch {
    return RTS_COUNTER.sp;
  }
};
