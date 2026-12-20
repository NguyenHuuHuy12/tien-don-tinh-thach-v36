/**
 * Bộ não bầy quái: bảng SWD, chấm điểm, chọn chủng loài, chia quân số, ủy quyền giữa các chỉ huy.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* ===== BẦY ĐÀN V3 (theo CLAUDE.md Elysion-9) — chèn vào trước hàm wx ===== */
const SWD = {
  "W": [
    [3, 9, 4, 6, 2, 8],
    [12, 2, 6, 3, 7, 4],
    [0, 10, 12, 1, 8, 3],
    [4, 12, 5, 9, 7, 2],
    [3, 6, 7, 9, 4, 12],
    [5, 9, 3, 7, 12, 4],
    [12, 3, 1, 4, 2, 6],
    [3, 6, 8, 12, 5, 9],
  ],
  "cap": [0.45, 0.45, 0.45, 0.45, 0, 0, 0.2, 0.18, 0.45, 0.05, 0.02, 0.04],
  "P3": [
    [7, 2, 1],
    [0, 1, 3],
    [7, 8, 4],
    [4, 9, 6],
    [7, 1, 8],
    [0, 10, 1],
    [7, 1, 6],
    [0, 1, 8],
    [7, 4, 2],
    [7, 6, 8],
    [8, 1, 7],
    [7, 2, 1],
    [7, 2, 6],
    [7, 4, 1],
    [4, 6, 8],
    [7, 8, 4],
    [1, 7, 6],
    [7, 8, 4],
    [7, 2, 6],
    [4, 3, 1],
    [7, 8, 6],
    [4, 10, 1],
    [7, 1, 8],
    [0, 1, 2],
    [7, 2, 9],
    [7, 3, 1],
    [4, 9, 8],
    [4, 7, 9],
    [7, 1, 8],
    [7, 9, 1],
    [2, 8, 11],
    [7, 3, 11],
    [8, 6, 7],
    [4, 9, 11],
    [7, 1, 8],
    [3, 11, 7],
    [0, 1, 6],
    [7, 1, 2],
    [4, 8, 1],
    [7, 2, 6],
    [7, 0, 1],
    [8, 2, 7],
    [7, 2, 1],
    [9, 1, 3],
    [4, 8, 6],
    [4, 9, 10],
    [7, 1, 4],
    [9, 7, 1],
  ],
  "OP": {
    "0": {
      "7": [[["D", "xa", "L", null]], "Nhử xạ thủ quay về trái"],
      "2": [[["S", "in", null, null]], "Phun vào đội hình vừa xoay"],
      "1": [
        [
          ["F", "sn", "R", null],
          ["S", "sn", null, null],
        ],
        "Nhảy từ phải vào tổ bắn tỉa",
      ],
    },
    "1": {
      "0": [[["D", null, null, null]], "Chạy hai đợt cách nhau để lộ điểm đạn rơi"],
      "1": [
        [
          ["F", "art", "L", null],
          ["S", "art", null, null],
        ],
        "Men góc khuất vào tầm chết của pháo",
      ],
      "3": [[["S", "art", null, null]], "Bay đến xe tên lửa đang nạp"],
    },
    "2": {
      "7": [[["P", "vh", null, null]], "Cản xe dẫn đầu tại chỗ hẹp"],
      "8": [[["S", "sua", null, null]], "Bắn thợ sửa sau xe"],
      "4": [[["S", "vh", null, null]], "Đập chiếc xe bị tách xa nhất"],
    },
    "3": {
      "4": [[["S", "tw", null, null]], "Đánh trụ ngoài cùng làm mồi"],
      "9": [[["E", null, null, null]], "Duy trì hồi máu sau Cự"],
      "6": [[["S", "ws", null, null]], "Chia hai lượt đánh trạm sửa khi trụ chuyển đích"],
    },
    "4": {
      "7": [[["S", "aa", null, null]], "Ép một cạnh vùng phòng không"],
      "1": [[["S", "aa", null, null]], "Đánh xe phòng không gần mép"],
      "8": [[["S", "in", null, null]], "Cắt lính hộ tống đang ngắm Khuyển"],
    },
    "5": {
      "0": [[["D", null, null, null]], "Tách tốp thăm dò hai mép vùng nổ"],
      "10": [[["M", null, null, null]], "Bổ sung Bọ bên mép ít tổn thất"],
      "1": [[["P", null, null, null]], "Đâm sâu sau loạt đạn"],
    },
    "6": {
      "7": [[["C", null, null, null]], "Che lúc niệm"],
      "1": [[["S", "in", null, null]], "Vồ lính trúng choáng"],
      "6": [
        [
          ["H", null, null, "clump"],
          ["S", "in", null, null],
        ],
        "Chỉ lao khi còn ba lính sát nhau",
      ],
    },
    "7": {
      "0": [[["D", "in", null, null]], "Buộc quân bảo vệ lộ vị trí"],
      "1": [
        [
          ["H", null, null, "cast"],
          ["S", "art", null, null],
        ],
        "Chờ pháo bị tước vũ khí rồi áp sát",
      ],
      "8": [[["S", "sua", null, null]], "Hạ lính sửa pháo"],
    },
    "8": {
      "7": [[["S", "vh", null, null]], "Chia xe đầu khỏi xe cuối"],
      "4": [[["S", "vh", null, null]], "Đập xe bị tước vũ khí"],
      "2": [[["S", "sua", null, null]], "Phun vào thợ sửa bên cạnh"],
    },
    "9": {
      "7": [[["D", "tw", null, null]], "Dụ trụ chọn mục tiêu"],
      "6": [[["S", "tw", null, null]], "Đánh trụ bị nhiễu"],
      "8": [[["P", "sua", null, null]], "Ngăn thợ sửa tới cứu"],
    },
    "10": {
      "8": [[["S", "xa", null, null]], "Bắn xạ thủ phòng không"],
      "1": [[["S", "vh", null, null]], "Lao vào xe khi bị gây nhiễu"],
      "7": [[["P", null, null, null]], "Giữ đường vào cho Khuyển"],
    },
    "11": {
      "7": [[["P", null, null, null]], "Dẫn dụ loạt sát thương đầu"],
      "2": [[["S", "pf", null, null]], "Bắn cụm phun lửa bị áp chế"],
      "1": [[["P", null, null, null]], "Vồ đơn vị yếu nhất trong vùng nhiễu"],
    },
    "12": {
      "7": [[["P", null, null, null]], "Đẩy hàng chắn ra khỏi đường lao"],
      "2": [[["S", "in", null, null]], "Phun vào cụm hộ tống"],
      "6": [
        [
          ["H", null, null, "clump"],
          ["S", "sua", null, null],
        ],
        "Nổ khi đội cứu hộ tụ lại",
      ],
    },
    "13": {
      "7": [[["C", null, null, null]], "Che hai bên trục kéo"],
      "4": [
        [
          ["H", null, null, "stop"],
          ["S", "art", null, null],
        ],
        "Chờ điểm xe pháo rơi rồi đập",
      ],
      "1": [[["S", "sua", null, null]], "Khóa đường tới của thợ sửa"],
    },
    "14": {
      "4": [
        [
          ["H", null, null, "stop"],
          ["S", "vh", null, null],
        ],
        "Đứng tại điểm dừng xe",
      ],
      "6": [[["S", "vh", null, null]], "Nổ lần lượt khi xe tới"],
      "8": [[["S", "sua", null, null]], "Bắn thợ sửa từ mép ngoài"],
    },
    "15": {
      "7": [[["C", null, null, null]], "Giữ sườn tránh trụ bắn ngang"],
      "8": [[["S", "sua", null, null]], "Bắn đội sửa trụ"],
      "4": [[["S", "tw", null, null]], "Đập trụ mép ngoài"],
    },
    "16": {
      "1": [[["P", "aa", null, null]], "Lùa xe phòng không ra khỏi vật che"],
      "7": [[["P", "in", null, null]], "Chặn hộ tống"],
      "6": [
        [
          ["H", null, null, "stop"],
          ["S", "vh", null, null],
        ],
        "Chờ xe bị kéo mới nổ",
      ],
    },
    "17": {
      "7": [[["P", null, null, null]], "Tiến hàng thưa dọc mép vùng cháy"],
      "8": [[["S", "in", null, null]], "Bắn lính yểm trợ"],
      "4": [[["S", "pf", null, null]], "Đập xe phun lửa bị móc khỏi cụm"],
    },
    "18": {
      "7": [[["P", null, null, null]], "Giữ chân hàng đầu"],
      "2": [[["S", "in", null, null]], "Bắn lính quay về diệt hầm"],
      "6": [
        [
          ["H", null, null, "clump"],
          ["S", "in", null, null],
        ],
        "Chờ lính tụ quanh hầm rồi nổ",
      ],
    },
    "19": {
      "4": [[["P", null, null, null]], "Đánh chắn phía trước"],
      "3": [
        [
          ["H", null, null, "cast"],
          ["P", null, null, null],
        ],
        "Bay tới khi đất rung",
      ],
      "1": [[["P", null, null, null]], "Chặn đường rút từ cao điểm"],
    },
    "20": {
      "7": [[["P", "vh", null, null]], "Ngăn xe quay lại"],
      "8": [[["S", "sua", null, null]], "Bắn thợ sửa phía sau xe"],
      "6": [
        [
          ["H", null, null, "cast"],
          ["S", "vh", null, null],
        ],
        "Chặn chỗ xe dồn khi tránh vòng trồi",
      ],
    },
    "21": {
      "4": [[["P", "tw", null, null]], "Giữ trụ ngoài bận rộn"],
      "10": [[["M", null, null, null]], "Sinh Bọ ép mặt trước"],
      "1": [[["S", "in", null, null]], "Cắt tiếp viện chạy về cửa hầm"],
    },
    "22": {
      "7": [[["C", null, null, null]], "Bảo vệ lối tiếp cận mặt đất"],
      "1": [[["S", "aa", null, null]], "Khóa xe phòng không bên cạnh điểm trồi"],
      "8": [[["S", "vh", null, null]], "Hạ nhóm quân che xe"],
    },
    "23": {
      "0": [[["D", null, null, null]], "Dụ bắn về phía trước"],
      "1": [[["P", null, null, null]], "Chặn sau lưng nguồn sát thương"],
      "2": [[["S", "in", null, null]], "Phun khi lính quay về hỗ trợ"],
    },
    "24": {
      "7": [[["P", null, null, null]], "Nhận khiên đón loạt đầu"],
      "2": [
        [
          ["F", null, "R", null],
          ["S", null, null, null],
        ],
        "Phun từ góc lệch",
      ],
      "9": [[["E", null, null, null]], "Hồi cho hàng chắn vừa đổi chỗ"],
    },
    "25": {
      "7": [[["P", null, null, null]], "Nhận khiên chia hai hướng"],
      "3": [[["S", "art", null, null]], "Bay vào khi pháo đang nạp"],
      "1": [[["S", "art", null, null]], "Lao sát chân pháo sau loạt đầu"],
    },
    "26": {
      "4": [[["P", null, null, null]], "Nhận khiên trước lúc giáp mặt"],
      "9": [[["E", null, null, null]], "Bám lệch sau Cự"],
      "8": [[["S", "sua", null, null]], "Bắn kíp sửa xe"],
    },
    "27": {
      "4": [[["P", null, null, null]], "Đi trước khi có khiên"],
      "7": [[["P", null, null, null]], "Thay vị trí Cự khi khiên sắp hết"],
      "9": [[["E", null, null, null]], "Hồi từng tuyến vừa rút"],
    },
    "28": {
      "7": [[["P", null, null, null]], "Chịu hỏa lực mặt đất"],
      "1": [[["S", "aa", null, null]], "Vồ phòng không đang bận"],
      "8": [[["S", "vh", null, null]], "Bắn lính canh xe"],
    },
    "29": {
      "7": [[["P", null, null, null]], "Nhận khiên tiến từng con"],
      "9": [[["E", null, null, null]], "Đứng ngoài tâm nổ để hồi máu"],
      "1": [
        [
          ["F", null, "L", null],
          ["S", null, null, null],
        ],
        "Vượt khoảng trống sau loạt đạn",
      ],
    },
    "30": {
      "2": [[["S", "in", null, null]], "Phun vào lính dồn né mìn"],
      "8": [[["S", "in", null, null]], "Bắn những người quay lại"],
      "11": [[["B", null, null, null]], "Ném bom nơi mìn đã lọt"],
    },
    "31": {
      "7": [[["C", null, null, null]], "Giữ sườn trận địa"],
      "3": [[["S", "art", null, null]], "Bám theo xe pháo lùi"],
      "11": [[["B", "vh", null, null]], "Ném bom điểm xe dừng"],
    },
    "32": {
      "8": [[["S", "sua", null, null]], "Bắn đội sửa"],
      "6": [
        [
          ["H", null, null, "mine"],
          ["S", "vh", null, null],
        ],
        "Phục kích xe đang né mìn",
      ],
      "7": [[["P", "vh", null, null]], "Cản xe phản kích trận địa"],
    },
    "33": {
      "4": [[["S", "tw", null, null]], "Ghìm trụ ở rìa"],
      "9": [[["E", null, null, null]], "Giữ Cự sống qua loạt bắn"],
      "11": [[["B", "ws", null, null]], "Ném bom cụm trạm sửa mìn đã lọt"],
    },
    "34": {
      "7": [[["P", null, null, null]], "Mở đường mặt đất"],
      "1": [[["S", "aa", null, null]], "Săn khẩu phòng không lộ vị trí"],
      "8": [[["S", "in", null, null]], "Bắn quân hộ tống"],
    },
    "35": {
      "3": [
        [
          ["F", null, "L", null],
          ["S", null, null, null],
        ],
        "Bay vòng ngoài vùng cháy nếu an toàn",
      ],
      "11": [[["B", null, null, null]], "Đánh nguồn sát thương từ góc khác"],
      "7": [[["C", null, null, null]], "Giữ hành lang lùi cho pháo"],
    },
    "36": {
      "0": [[["P", null, "L", null]], "Ép trái"],
      "1": [[["P", null, "R", null]], "Chặn lối quay phải"],
      "6": [
        [
          ["H", null, null, "cast"],
          ["P", null, null, null],
        ],
        "Nổ ở cuối lối thoát sau khi phun",
      ],
    },
    "37": {
      "7": [[["C", null, null, null]], "Che đường tới kíp pháo"],
      "1": [[["S", "in", null, null]], "Cắt đường hộ tống"],
      "2": [[["S", "in", null, null]], "Ép lính canh rời vật che"],
    },
    "38": {
      "4": [[["S", "vh", null, null]], "Tách xe đầu"],
      "8": [[["S", "ct", null, null]], "Bắn lính chống tăng"],
      "1": [[["S", "sua", null, null]], "Đuổi thợ sửa chạy khỏi góc phun"],
    },
    "39": {
      "7": [[["C", null, null, null]], "Che sườn lúc phun"],
      "2": [[["S", "sua", null, null]], "Ép đội sửa ra khỏi sau trụ"],
      "6": [[["P", null, null, null]], "Chặn lối họ rút"],
    },
    "40": {
      "7": [[["C", null, null, null]], "Che đường dẫn tới phòng không"],
      "0": [[["S", "in", null, null]], "Ép nhóm bảo vệ về một phía"],
      "1": [[["S", "vh", null, null]], "Đánh xe sau khi lính vệ bị dồn"],
    },
    "41": {
      "8": [[["S", "in", null, null]], "Đánh lính giữ mép"],
      "2": [[["P", null, null, null]], "Phun ép họ rời chỗ"],
      "7": [[["C", null, null, null]], "Chắn góc an toàn cho Hỏa Độc"],
    },
    "42": {
      "7": [[["P", "in", null, null]], "Giữ chân bộ binh ở mép axit"],
      "2": [[["S", "in", null, null]], "Phun nơi bộ binh né bão"],
      "1": [[["S", "sua", null, null]], "Truy đội sửa đã tách cụm"],
    },
    "43": {
      "9": [[["E", null, null, null]], "Duy trì hồi máu cho Titan"],
      "1": [[["S", "art", null, null]], "Đánh pháo vừa di chuyển"],
      "3": [[["S", "art", null, null]], "Quấy xe tên lửa đang nạp"],
    },
    "44": {
      "4": [[["S", "vh", null, null]], "Ghìm nhóm xe phía trước"],
      "8": [[["S", "sua", null, null]], "Cắt thợ sửa xe"],
      "6": [[["S", "vh", null, null]], "Lao vào điểm xe dồn né axit"],
    },
    "45": {
      "4": [[["S", "tw", null, null]], "Đập trụ bị axit cô lập"],
      "9": [[["E", null, null, null]], "Hồi mũi chịu đạn"],
      "10": [[["M", null, null, null]], "Tạo Bọ cho khoảng trống vừa mở"],
    },
    "46": {
      "7": [[["C", null, null, null]], "Che bộ binh quái tiếp cận"],
      "1": [[["S", "aa", null, null]], "Bám xe phòng không"],
      "4": [[["S", "tw", null, null]], "Đập hỏa điểm bảo vệ xe"],
    },
    "47": {
      "9": [[["E", null, null, null]], "Hồi từ mép ngoài vùng nổ"],
      "7": [[["P", null, null, null]], "Đẩy qua khe từng đợt thưa"],
      "1": [
        [
          ["F", null, "L", null],
          ["S", null, null, null],
        ],
        "Vòng đến nguồn bắn sau loạt đầu",
      ],
    },
  },
  "OR": [
    [
      [[["D", "tw", null, null]], "Thăm dò từng tốp nhỏ, rút khi trụ quay nòng"],
      [
        [
          ["F", "sua", "L", null],
          ["S", "sua", null, null],
        ],
        "Vòng cánh đối diện, nhảy vào thợ sửa lộ ra",
      ],
      [[["S", "in", null, null]], "Phun vào hàng chắn đang quay về mũi nhử"],
      [[["S", "xa", null, null]], "Bay qua vách đá tiếp cận xạ thủ lẻ khi phòng không bận"],
      [
        [
          ["H", null, null, "time"],
          ["S", "tw", null, null],
        ],
        "Đợi cánh chính mở rồi đập trụ đầu tiên",
      ],
      [[["P", null, null, null]], "Dẫn đợt hai qua cửa rộng, giữ Bọ con ở sườn yếu"],
      [
        [
          ["H", null, null, "tw"],
          ["S", "tw", null, null],
        ],
        "Giữ sau đá đến khi trụ đổi mục tiêu",
      ],
      [[["P", null, null, null]], "Dẫn mũi nhử và lùi khi hỏa lực tập trung"],
      [[["S", "ct", null, null]], "Bắn lính chống tăng đang nhắm quân nặng"],
      [[["E", null, null, null]], "Đi cùng mũi chính, ưu tiên giữ Giáp Trùng sống"],
      [[["M", null, null, null]], "Đặt phía sau ngã rẽ để Bọ con bù vào cánh thiếu"],
      [[["B", "in", null, null]], "Ném bom nhóm quân dự bị đang chuyển cánh"],
    ],
    [
      [[["W", null, null, null]], "Bám mép đội hình để lính khó tản về một phía"],
      [[["S", "in", null, null]], "Nhảy vào lính bị choáng còn đủ thời gian tiếp cận"],
      [
        [
          ["H", null, null, "cast"],
          ["S", null, null, null],
        ],
        "Canh lúc choáng có hiệu lực mới phun vào cụm",
      ],
      [[["S", "sn", null, null]], "Đánh lính bắn tỉa vừa mất khả năng bắn"],
      [[["P", null, null, null]], "Đập hàng chắn khi hỏa lực sau lưng bị khóa"],
      [[["P", null, null, null]], "Giữ chân nhóm hộ vệ ngoài vòng choáng"],
      [
        [
          ["H", null, null, "cast"],
          ["S", "in", null, null],
        ],
        "Chỉ lao nếu cụm bị choáng còn ít nhất ba lính sát nhau",
      ],
      [[["C", null, null, null]], "Che Não Vực trong thời gian niệm"],
      [[["S", "in", null, null]], "Bắn nốt lính thoát khỏi mép vùng nhiễu"],
      [[["E", null, null, null]], "Theo sau hàng chắn, giữ Não Vực trong vùng hồi nếu an toàn"],
      [[["M", null, null, null]], "Đẻ Bọ ở mép giao tranh để quấy rối lính tản ra"],
      [[["B", null, null, null]], "Thả bom vào cụm bị khống chế còn đứng yên"],
    ],
    [
      [[["P", "in", null, null]], "Chặn lính hộ tống, tránh đường lao"],
      [[["S", "sua", null, null]], "Vồ thợ sửa chạy theo xe"],
      [[["S", "in", null, null]], "Phun vào nhóm hộ tống quanh điểm kéo"],
      [[["S", "ct", null, null]], "Đánh lính chống tăng bọc hậu"],
      [
        [
          ["H", null, null, "stop"],
          ["S", "vh", null, null],
        ],
        "Chờ bên điểm dừng rồi đập xe",
      ],
      [[["C", null, null, null]], "Đứng bên kia điểm dừng, ép quân cứu viện"],
      [
        [
          ["H", null, null, "stop"],
          ["S", "vh", null, null],
        ],
        "Chờ xe dừng hẳn mới lao từng con",
      ],
      [[["C", null, null, null]], "Giữ hai mép đường kéo, chừa giữa trống"],
      [[["S", "sua", null, null]], "Bắn thợ sửa từ ngoài vòng cận chiến"],
      [[["E", null, null, null]], "Giữ máu cho Liệp Giáp lúc chờ hồi lao"],
      [[["M", null, null, null]], "Cho Bọ con bám tuyến tiếp viện của xe"],
      [[["B", "vh", null, null]], "Ném bom nhóm giải cứu, bỏ qua xe đã chắc chết"],
    ],
    [
      [[["S", "as", null, null]], "Mỗi lứa bốn con chia đôi, hai bám pháo và hai bám thợ sửa"],
      [
        [
          ["F", "in", "L", null],
          ["S", "in", null, null],
        ],
        "Vòng theo lối đi bộ đến phía quân người rút",
      ],
      [[["P", null, null, null]], "Phun vào quân quay về cứu hậu tuyến"],
      [
        [
          ["F", null, "L", null],
          ["S", null, null, null],
        ],
        "Vượt địa hình đến cửa hầm lúc Địa Long trồi",
      ],
      [[["S", "kh", null, null]], "Ghìm Vệ Binh Khiên ở chính diện"],
      [[["P", "tw", null, null]], "Dồn sức đánh trụ khi quân người quay đầu"],
      [
        [
          ["H", null, null, "clump"],
          ["S", "in", null, null],
        ],
        "Đợi bộ binh tập trung diệt hầm rồi tiếp cận từ mặt đất",
      ],
      [[["C", null, null, null]], "Đứng giữ lối nối hai tuyến, tránh che cửa hầm"],
      [[["S", "in", null, null]], "Bắn lính đang tập trung bắn Bọ mới sinh"],
      [[["E", null, null, null]], "Bám nhóm mặt đất, không đuổi theo Địa Long dưới đất"],
      [[["M", null, null, null]], "Sinh thêm Bọ ở chính diện tạo sức ép cùng lúc"],
      [[["B", "art", null, null]], "Đánh bom vị trí pháo vừa di chuyển tới nếu đã thấy"],
    ],
    [
      [[["W", null, null, null]], "Đi sau quân có khiên, tản hai phía khi qua khe"],
      [
        [
          ["H", null, null, "cast"],
          ["S", null, null, null],
        ],
        "Đợi loạt đạn đầu trúng khiên rồi nhảy qua tuyến",
      ],
      [[["P", null, null, null]], "Phun qua khoảng trống giữa hai quân nặng"],
      [
        [
          ["F", null, "L", null],
          ["S", null, null, null],
        ],
        "Bay lệch hướng Thiên Não để chia hỏa lực",
      ],
      [[["P", "tw", null, null]], "Nhận khiên khi áp sát trụ rồi đập"],
      [[["W", null, null, null]], "Tiến theo Cự Thạch, thay vị trí khi Cự rút"],
      [[["P", null, null, null]], "Không chiếm suất khiên, theo sau đợt đầu"],
      [[["P", null, null, null]], "Luân phiên chắn trước khiên sắp vỡ"],
      [[["P", null, null, null]], "Bắn nhóm đang tập trung phá khiên"],
      [[["E", null, null, null]], "Hồi máu cho quân vừa rút sau lớp chắn"],
      [[["M", null, null, null]], "Ở cuối hàng, chỉ tiến khi có vị trí được che"],
      [[["B", "aa", null, null]], "Đánh phòng không đã lộ khi có góc an toàn"],
    ],
    [
      [[["W", null, null, null]], "Rải quanh trận địa để chặn cận chiến"],
      [[["W", null, null, null]], "Đón quân đột kích từ hông"],
      [[["S", "in", null, null]], "Phun vào lính áp sát Bào Tử Pháo"],
      [
        [
          ["H", null, null, "mine"],
          ["S", null, null, null],
        ],
        "Chờ kết quả đánh chặn rồi đi vòng từ bên ít đạn",
      ],
      [[["S", "aa", null, null]], "Đập phòng không nếu có đường tiếp cận"],
      [[["C", null, null, null]], "Giữ khoảng giữa trận địa và quân phản kích"],
      [
        [
          ["H", null, null, "time"],
          ["S", "in", null, null],
        ],
        "Nấp sau Giáp Trùng, chặn nhóm đột kích",
      ],
      [[["C", null, null, null]], "Bố trí vòng cung hướng về nơi có quân người"],
      [[["S", "ct", null, null]], "Bắn lính chống tăng đe dọa pháo"],
      [[["E", null, null, null]], "Đứng lệch trận địa, tránh cùng trúng một quả pháo"],
      [[["M", null, null, null]], "Dùng Bọ con canh lối vào trận địa"],
      [[["B", null, null, null]], "Theo hướng mìn lọt qua để ném bom mục tiêu ưu tiên"],
    ],
    [
      [[["P", null, null, null]], "Ép một mép, chừa lối chạy vào vùng phun"],
      [[["P", "in", null, null]], "Chặn đầu bên kia sau khi lính đổi hướng"],
      [[["S", "in", null, null]], "Phun phía sau nhóm lính đang bị ép"],
      [[["S", "in", null, null]], "Đuổi lính đã thoát khỏi hai cánh"],
      [[["S", "kh", null, null]], "Đập Vệ Binh Khiên cản hướng phun"],
      [[["C", null, null, null]], "Giữ đầu khe để ngăn viện quân"],
      [[["P", null, null, null]], "Canh lối thoát cuối đợt phun"],
      [[["C", null, null, null]], "Che sườn Hỏa Độc trong bốn giây phun"],
      [[["S", "in", null, null]], "Bắn từng lính tách khỏi vùng cháy"],
      [[["E", null, null, null]], "Bám sau sườn phun, tránh tuyến bắn trực tiếp"],
      [[["M", null, null, null]], "Cho Bọ con thay nhóm ép bị thiệt hại"],
      [[["B", null, null, null]], "Đánh vào vị trí tập hợp lại ngoài vùng phun"],
    ],
    [
      [
        [
          ["F", "tw", "R", null],
          ["S", "tw", null, null],
        ],
        "Qua khe theo tốp khi trụ đầu bị hạ",
      ],
      [
        [
          ["F", "sua", "L", null],
          ["S", "sua", null, null],
        ],
        "Vòng sau nhắm thợ sửa rời vùng axit",
      ],
      [[["P", null, null, null]], "Phun vào đám quân giữ chân Titan"],
      [[["W", null, null, null]], "Bám theo pháo rút khỏi vùng bão khi an toàn"],
      [[["S", "tw", null, null]], "Phá trụ ngoài sau loạt axit"],
      [[["C", null, null, null]], "Giữ cánh đối diện để Titan không bị bao vây"],
      [[["S", "sua", null, null]], "Lao vào cụm quân sửa trụ, chia lần tránh phí"],
      [[["C", null, null, null]], "Chặn quân cận chiến nhắm sườn Titan"],
      [[["S", "ct", null, null]], "Bắn lính chống tăng trước khi bắn lính thường"],
      [[["E", null, null, null]], "Giữ Titan trong vùng hồi khi máu giảm, đứng lệch góc pháo"],
      [[["M", null, null, null]], "Duy trì quân bổ sung khi Titan mất túi sinh sản"],
      [[["B", "tw", null, null]], "Ném bom tuyến tiếp viện phía sau cụm công sự"],
    ],
  ],
  "FB": [
    ["lost", "Không ai quay nòng sau 4 giây → đổi mũi nhử thành hàng chắn, giữ Khuyển bên phải."],
    ["lost", "Nếu lối vòng bị chặn → đổi sang đánh trạm quan sát gần nhất đã thấy."],
    ["lost", "Xe lùi đồng loạt → chiếm khe, cấm truy đuổi qua hỏa tuyến."],
    ["lost", "Trụ không đổi đích → chuyển Bọ Nổ sang hỏa điểm ngoài cùng."],
    ["lost", "Xe được che kín → đổi mục tiêu sang lính chống tăng, giữ Dơi ngoài vùng bắn."],
    ["half", "Hai mép đều bị phủ → giữ dự bị, buộc đối phương bắn từng đợt nhỏ."],
    ["miss", "Nếu choáng trượt → cho Khuyển giữ lối rút và thu Bọ Nổ về sau Giáp."],
    ["miss", "Nếu pháo miễn nhiễm → khóa đội hộ tống, Khuyển chuyển sang lính lẻ."],
    ["miss", "Nếu tước vũ khí hụt → làm chậm nhịp bắn của cụm xe, lệnh cho Cự lùi sau Giáp."],
    ["lost", "Không có trụ bị vô hiệu → ngừng đợt nổ, tập trung vào lính bảo vệ."],
    ["lost", "Nếu chỉ làm choáng được người → không thả quân bay, gọi Giáp giữ sườn."],
    ["lost", "Kẻ địch tản ra → cho Cóc bám mép an toàn và Khuyển đón lính lẻ."],
    ["lost", "Không thấy xe → giữ móc, đổi hẳn sang cắt đội sửa."],
    ["miss", "Móc trượt → bỏ điểm phục kích, đổi góc qua vật che."],
    ["lost", "Xe mục tiêu chết sớm → hủy lượt nổ còn lại, ra lệnh giữ góc kéo kế tiếp."],
    ["lost", "Nếu xe phòng vệ không rời trụ → bỏ phục kích, chỉ phá công trình từ một phía."],
    ["lost", "Nếu phòng không cố định hoặc ngoài tầm → lệnh Khuyển đánh quân canh sườn."],
    ["lost", "Nếu đường kéo cắt vùng nổ → chuyển cả ổ phục kích sang góc khác."],
    ["tun", "Người chơi bỏ hầm → ra lệnh Bọ con đánh đội sửa thay vì canh cửa."],
    ["lost", "Pháo đã rời đi → đổi Dơi sang bám dấu xe, Khuyển giữ chân dốc."],
    ["lost", "Nếu xe tách rộng → chọn một xe tụt sau, không chia quân đuổi cả đoàn."],
    ["tun", "Nếu hầm mất → lệnh Khuyển rút về mũi Cự, giữ Bọ con sống sót đánh trạm sửa."],
    ["tun", "Nếu xe chạy khỏi cửa hầm → chuyển sang trạm quan sát gần đó, không đuổi theo."],
    ["half", "Nếu cả hai đầu bị phủ lửa → ra lệnh dạt hai mép, dừng tiếp cận cửa hầm."],
    ["lost", "Khiên tan trước lúc Cóc vào tầm → đổi sang giữ sau vật che, không cấp khiên cho Bọ."],
    ["aa", "Có phòng không khai hỏa → thu Dơi ngay, chuyển suất khiên kế cho Khuyển."],
    ["lost", "Khiên vỡ quá sớm → Cự giữ góc khuất, Gai ngăn truy kích."],
    [
      "lost",
      "Nếu không có chỗ đổi hàng → ra lệnh tách về hai mép ngoài tầm trụ, tránh quay đầu trong khe.",
    ],
    [
      "hurt",
      "Nếu bản thân Thiên Não bị bắn → lùi khỏi vùng nguy hiểm, giao quyền giữ đất cho Giáp theo lệnh cũ.",
    ],
    [
      "lost",
      "Một vụ nổ làm vỡ nhiều khiên → tăng khoảng cách giữa hai đợt, dừng thay quân đồng loạt.",
    ],
    ["lost", "Nếu mìn bị chặn → cho Phi Thạch giữ ngoài, dùng Cóc bắn nhóm đánh chặn."],
    [
      "lost",
      "Nếu xe tản ra → đánh một xe xa phòng không nhất bằng mìn, Dơi không truy vượt vùng an toàn.",
    ],
    ["lost", "Nếu xe xông thẳng → Bọ Nổ giữ sát vòng bảo vệ, mìn nhắm xe đi đầu."],
    ["half", "Hai loạt bị chặn → rút Phi, lệnh Cự đổi sang xe phòng không gần nhất nếu tới được."],
    ["half", "Mất trên nửa Khuyển trước lúc chạm xe → bỏ góc này, chuyển hướng loạt mìn sau."],
    ["aa", "Nếu phòng không xuất hiện → thu cả hai nhóm bay, đổi Giáp sang che rút."],
    ["lost", "Nếu lính chạy ngang → hủy chặn, xoay phía ép cho lần phun sau."],
    ["lost", "Pháo đã lùi → không truy xe, giữ chân dốc và đốt đội tiếp viện."],
    ["lost", "Nếu chỉ còn xe → dẫn Cự đánh chiếc gần nhất, giữ Khuyển dự bị."],
    ["lost", "Nếu không có lính sửa → tập trung Bọ Nổ vào trụ đã mất máu."],
    ["lost", "Nếu hai xe yểm trợ chéo → chọn một cạnh, không luồn giữa hai xe."],
    ["lost", "Nếu mép cũng bị phủ lửa → lùi hẳn, chọn lối ép mới sau đợt phun."],
    ["lost", "Nếu lính tản xa → chuyển sang ép trụ, không truy người lẻ."],
    ["aa", "Nếu có phòng không mạnh → giữ Dơi, dùng bão đánh trận địa đã thấy."],
    ["lost", "Nếu xe tách xa → giữ Bọ Nổ ở chân Titan chống xe lao vào."],
    [
      "lost",
      "Nếu trụ được sửa nhanh → ngừng đập nhiều trụ, chuyển toàn bộ áp lực sang một trạm sửa.",
    ],
    ["lost", "Nếu không mở được góc → ra lệnh giữ cánh, lấy axit ép xe rời vị trí."],
    ["hurt", "Khi Titan chậm lại → thu Khuyển giữ sườn, ngừng đưa quân mới vào tâm nổ."],
  ],
};

const SWN = ["bo", "khuyen", "coc", "doi", "cu", "chua", "no", "giap", "gai", "te", "me", "phi"];
const SWC = ["s04", "s05", "s06", "s07", "s08", "s09", "s10", "s11"];
const SWNORM = new Set(["bo", "khuyen", "coc", "doi", "no", "giap", "gai", "te", "me", "phi"]);

const SWG = {
  xa_thu: "b",
  ban_tia: "b",
  ong_phong: "b",
  phao: "p",
  ten_lua: "p",
  xe_tang: "v",
  phao_thu: "v",
  khien: "v",
  phun_lua: "v",
  bat_son: "v",
  hoa_nguc: "v",
  tieu_dung: "v",
  phong_khong: "a",
  tru: "t",
  sieu_phao: "t",
  sua_chua: "h",
  cong_binh: "h",
};

/* ---- hàm thuần, bê nguyên từ nguồn V3 ---- */
function swScore([b, p, v, t, h, x, y, z, a, k, l, d]) {
  return [
    6 * b,
    9 * p + 0.65 * x,
    9 * v + 0.65 * y,
    13 * t + 12 * h + 0.45 * z,
    18 * a + 50 * (l ? Math.min(1, k / l) : 0),
    12 * d,
  ].map((q) => Math.min(100, Math.round(q)));
}

function swPick(i, B) {
  return B.map((v, j) => [j, v >= 60 ? v + SWD.W[i][j] : -1]).sort(
    (a, b) => b[1] - a[1] || a[0] - b[0]
  )[0];
}

function swBuild(i, B, base, cap) {
  let [j, v] = swPick(i, B);
  if (v < 0) return base.slice();
  let ids = SWD.P3[6 * i + j].filter((k) => base[k] > 0);
  let f = base.map((x) => x * 0.35),
    rem = 0.65;
  for (let rank = 0; rank < 3 && rem > 1e-8; rank++) {
    let z = ids.filter((k) => f[k] < cap[k] - 1e-9),
      w = z.reduce((t, k) => t + 3 - ids.indexOf(k), 0),
      old = rem;
    for (let k of z) {
      let add = Math.min(cap[k] - f[k], (old * (3 - ids.indexOf(k))) / w);
      rem -= add;
      f[k] += add;
    }
  }
  for (let j = 0; j < 12 && rem > 1e-8; j++) {
    let old = rem,
      t = base.reduce((v, x, k) => v + (f[k] < cap[k] - 1e-9 ? x : 0), 0);
    base.forEach((x, k) => {
      if (f[k] < cap[k] - 1e-9) {
        let add = Math.min(cap[k] - f[k], (old * x) / t);
        rem -= add;
        f[k] += add;
      }
    });
  }
  return f;
}

function swCnt(f, n) {
  let q = f.map((x) => Math.floor(n * x + 1e-8)),
    keys = f
      .map((x, i) => i)
      .filter((i) => f[i] > 0)
      .sort((i, j) => f[j] * n - q[j] - (f[i] * n - q[i]));
  keys.slice(0, n - q.reduce((a, b) => a + b, 0)).forEach((i) => q[i]++);
  return q;
}

/* tỷ lệ gốc của đợt t/e: lấy đúng từ bảng xác suất của launchWave V36 (Bọ Mảnh nhận phần còn lại) */
function swBase(t, e) {
  let l = {
      khuyen: t >= 2 ? Math.min(0.2, 0.08 + (t / e) * 0.14) : 0,
      no: t >= 2 ? 0.07 : 0,
      coc: t >= 3 ? 0.05 : 0,
      giap: t >= 3 ? 0.055 : 0,
      doi: t >= 4 ? 0.06 : 0,
      gai: t >= 4 ? 0.055 : 0,
      te: t >= 5 ? 0.018 : 0,
      phi: t >= 6 ? 0.014 : 0,
      me: t >= 6 ? 0.007 : 0,
    },
    b = SWN.map((k) => (k === "bo" ? 0 : l[k] || 0));
  b[0] = 1 - b.reduce((a, c) => a + c, 0);
  return b;
}

function swWts(m) {
  if (m <= 1) return [1];
  if (m === 2) return [0.6, 0.4];
  return [0.6].concat(Array(m - 1).fill(0.4 / (m - 1)));
}

function swQuota(w, n) {
  let q = w.map((x) => Math.floor(n * x + 1e-8)),
    k = w.map((x, i) => i).sort((i, j) => w[j] * n - q[j] - (w[i] * n - q[i]) || i - j);
  k.slice(0, n - q.reduce((a, b) => a + b, 0)).forEach((i) => q[i]++);
  return q;
}

/* quy ước chia quyền của run.cjs (hai chủ: 120/80 trên 200), mở rộng cho m chủ */
function swDeleg(counts, fs, wts, mix, n) {
  let m = wts.length,
    quota = swQuota(wts, n),
    left = counts.slice(),
    res = [];
  for (let o = 0; o < m - 1; o++) {
    let wg = counts.map((c, k) => (mix[k] ? (c * wts[o] * fs[o][k]) / mix[k] : 0)),
      mc = left.map((c, k) => Math.min(c, Math.floor(wg[k]))),
      delta = quota[o] - mc.reduce((a, b) => a + b, 0);
    while (delta !== 0) {
      let el = counts.map((c, k) => k).filter((k) => (delta > 0 ? mc[k] < left[k] : mc[k] > 0));
      if (!el.length) break;
      el.sort((a, b) => Math.sign(delta) * (wg[b] - mc[b] - (wg[a] - mc[a])) || a - b);
      let st = Math.sign(delta);
      mc[el[0]] += st;
      delta -= st;
    }
    res.push(mc);
    for (let k = 0; k < 12; k++) left[k] -= mc[k];
  }
  res.push(left);
  return res;
}

/* ---- trạng thái ---- */
function swS(s) {
  return (
    s.swm ||
    (s.swm = {
      tok: 0,
      own: new Map(),
      sq: new Map(),
      win: new Map(),
      mk: new Map(),
      K: [new Map(), new Map(), new Map()],
      pl: new Map(),
      fe: [{}, {}, {}],
      log: [],
      orph: [],
      sweepT: 0,
    })
  );
}

function swIs(e, c) {
  let t = e.type,
    w = !!e.build;
  switch (c) {
    case "in":
      return !w && (t === "xa_thu" || t === "ban_tia" || t === "ong_phong");
    case "xa":
      return !w && (t === "xa_thu" || t === "ban_tia");
    case "sn":
      return !w && t === "ban_tia";
    case "ct":
      return !w && t === "ong_phong";
    case "sua":
      return w ? t === "sua_chua" : t === "cong_binh";
    case "ws":
      return w && t === "sua_chua";
    case "ob":
      return w && t === "quan_sat";
    case "aa":
      return !w && t === "phong_khong";
    case "pf":
      return !w && t === "phun_lua";
    case "art":
      return !w && (t === "phao" || t === "ten_lua");
    case "vh":
      return (
        !w &&
        (t === "xe_tang" ||
          t === "phao_thu" ||
          t === "khien" ||
          t === "phun_lua" ||
          t === "phong_khong")
      );
    case "kh":
      return !w && t === "khien";
    case "tw":
      return w && (t === "tru" || t === "sieu_phao");
    case "as":
      return swIs(e, "art") || swIs(e, "sua");
    default:
      return !0;
  }
}

/* ---- đo đạc: cửa sổ giao chiến 12 giây theo (hướng, đợt phát sinh) ---- */
function swEv(s, tb, w) {
  let S = swS(s),
    k = tb * 1000 + w,
    q = S.win.get(k);
  q || S.win.set(k, (q = { tb, w, open: null, done: [] }));
  return (
    q.open ||
    (q.open = {
      t0: s.time,
      t1: 0,
      hit: { p: 0, v: 0, t: 0 },
      dmg: { p: 0, v: 0, t: 0 },
      tot: 0,
      mx: { b: 0, p: 0, v: 0, t: 0, h: 0, a: 0 },
      k: 0,
      l: 0,
      d: 0,
    })
  );
}

function swMark(s, tb, w, e) {
  let S = swS(s),
    k = tb * 1000 + w,
    M = S.mk.get(k);
  M || S.mk.set(k, (M = new Map()));
  M.set(e.id, { e, x: e.x, z: e.z, t: s.time });
  let K = S.K[tb];
  K && K.set(e.id, { e, x: e.x, z: e.z, t: s.time });
}

function swDet(s, r, e) {
  r.tb >= 0 && r.tb < 3 && swMark(s, r.tb, r.swv | 0, e);
}
