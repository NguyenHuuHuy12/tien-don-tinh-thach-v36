/**
 * Bộ não bầy quái: bảng SWD, chấm điểm, chọn chủng loài, chia quân số, ủy quyền giữa các chỉ huy.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* ===== HỌC THUYẾT BẦY ĐÀN V4 (V43) =====
 * Bản V3 (docs/dac_ta_ai) chỉ biết 12 loài và 6 kiểu nguy cơ. V4 giữ nguyên cách tính, thêm:
 *  - ba quái bay Phun Axit, Mẫu Bào Tử, Vương Dực: có suất trong đợt đổi quân và có lệnh riêng dưới từng chỉ huy;
 *  - ba nguy cơ của lối chơi mới: tổ đội tinh nhuệ (cấp d.lv), vòng rút về chữa (d.fall), không quân;
 *  - mỗi chỉ huy một phong cách (STY): ống ngắm riêng khi chọn mục tiêu;
 *  - động từ K (dồn từng tổ) và I (đón đường lui); tín hiệu merge, unbr, dome cho lệnh chờ H;
 *  - trần sức mạnh swFit: đổi quân không làm đợt mạnh quá SWMAX lần đội hình gốc cùng quân số.
 * Trường của quân người chơi (thiếu trường nào thì phần đó tự bỏ qua): d.sq tổ đội, d.lv cấp 0–4, d.fall đang rút, d.brace xe đang chắn. */
const SWD = {
  /* phong cách của từng chỉ huy: tên, cách đánh, và ống ngắm (điểm cộng khi chọn mục tiêu, tính bằng ô: lv = mỗi cấp trên Quen trận,
     sut = tổ còn từ nửa quân trở xuống, fall = đang rút về chữa, run = Xe Tăng không ở thế chắn, heal = Thợ Sửa hoặc Trạm Sửa) */
  STY: [
    { id: "s04", ten: "Chẻ đội hình", y: "Nhử một tổ quay nòng, cánh kia dồn vào đúng một tổ, tổ cấp cao trước. Diệt gọn rồi mới sang tổ khác, không cho gộp lại.", ngam: { lv: 9, sut: 10 } }, // Vương Thạch
    { id: "s05", ten: "Canh điểm gộp", y: "Nấp chờ hai tổ sứt mẻ nhập một hoặc sóng nhiễu trúng cụm lính, lúc đó cả bầy mới vồ.", ngam: { sut: 16 } }, // Não Vực
    { id: "s06", ten: "Bẻ xe chắn", y: "Không húc vào Xe Tăng đang ghìm. Giữ hai bên, đợi xe nhúc nhích hoặc bị móc ra rồi dồn quân nặng.", ngam: { run: 26 } }, // Liệp Giáp Thạch
    { id: "s07", ten: "Cắt đường lui", y: "Vòng ra giữa tuyến đầu và chỗ chữa. Ai yếu máu bỏ tuyến là gặp chúng.", ngam: { fall: 34, sut: 6 } }, // Địa Long
    { id: "s08", ten: "Khiên mở đường bay", y: "Gom quái bay quanh mình, mái vòm bật thì cả tốp lao vào tổ mạnh, phòng không và máy bay.", ngam: { lv: 7 } }, // Thiên Não Thạch
    { id: "s09", ten: "Mưa hai tầng", y: "Mìn bào tử ép quân né trước, Mẫu Bào Tử thả tầng hai vào đúng chỗ vừa né tới.", ngam: { sut: 8 } }, // Bào Tử Pháo
    { id: "s10", ten: "Lùa tổ vào góc phun", y: "Ép một mép, bắn mép kia, chừa đúng lối dẫn vào góc phun. Người bỏ chạy bị lùa ngược lại.", ngam: { fall: 14, sut: 8 } }, // Hỏa Độc Thạch
    { id: "s11", ten: "Bóp nguồn chữa", y: "Giết Thợ Sửa và Trạm Sửa trước. Quân bị thương lùi về không còn ai chữa thì tuyến tự vỡ.", ngam: { heal: 24 } }, // Sơn Hoàng Thạch
  ],
  /* sĩ quan cầm cờ (V58): điểm cộng khi chọn mục tiêu, thấy trong bao xa thì săn, phần quân được giao đi săn, mất dấu bao lâu thì thôi */
  SI: { diem: 40, xa: 260, phan: 0.6, quen: 12 },
  /* thiên hướng cộng vào điểm nguy cơ từ 60 trở lên; cột theo thứ tự SWAX */
  W: [
    [3, 9, 4, 6, 2, 8, 13, 5, 6], // Vương Thạch
    [12, 2, 6, 3, 7, 4, 7, 11, 1], // Não Vực
    [0, 10, 12, 1, 8, 3, 5, 3, 0], // Liệp Giáp Thạch
    [4, 12, 5, 9, 7, 2, 5, 14, 1], // Địa Long
    [3, 6, 7, 9, 4, 12, 9, 4, 14], // Thiên Não Thạch
    [5, 9, 3, 7, 12, 4, 4, 5, 9], // Bào Tử Pháo
    [12, 3, 1, 4, 2, 6, 6, 8, 0], // Hỏa Độc Thạch
    [3, 6, 8, 12, 5, 9, 7, 13, 4], // Sơn Hoàng Thạch
  ],
  /* phần lớn nhất của mỗi loài trong một đợt đã đổi quân; cột theo thứ tự SWN */
  cap: [0.45, 0.45, 0.45, 0.45, 0, 0, 0.2, 0.18, 0.45, 0.05, 0.02, 0.04, 0.14, 0.05, 0.12],
  /* PL[chỉ huy][nguy cơ]: p = loài ưu tiên, o = lệnh mở đầu theo loài [các bước, lời giải thích], fb = [điều kiện, lời giải thích, các bước (nếu có)] */
  PL: [
    /* ===== Vương Thạch: Chẻ đội hình ===== */
    [
      /* bộ binh tụ cụm */
      {
        p: [7, 2, 1, 12],
        o: {
          1: [[["F", "sn", "R", null], ["K", "in", null, null]], "Vòng phải, cả nhóm dồn vào chung một tổ"],
          2: [[["S", "in", null, null]], "Phun vào đội hình vừa xoay"],
          7: [[["D", "xa", "L", null]], "Nhử xạ thủ quay về trái"],
          12: [[["F", "in", "R", null], ["S", "in", null, null]], "Bay vòng phải, bào mòn mép tổ vừa xoay"],
        },
        fb: ["lost", "Không ai quay nòng sau 4 giây → đổi mũi nhử thành hàng chắn, giữ Khuyển bên phải."],
      },
      /* pháo và tên lửa */
      {
        p: [0, 1, 3, 14],
        o: {
          0: [[["D", null, null, null]], "Chạy hai đợt cách nhau để lộ điểm đạn rơi"],
          1: [[["F", "art", "L", null], ["S", "art", null, null]], "Men góc khuất vào tầm chết của pháo"],
          3: [[["S", "art", null, null]], "Bay đến xe tên lửa đang nạp"],
          14: [[["S", "sua", null, null]], "Bổ nhào Thợ Sửa chạy tới cứu pháo"],
        },
        fb: ["lost", "Nếu lối vòng bị chặn → đổi sang đánh trạm quan sát gần nhất đã thấy."],
      },
      /* đội hình cơ giới */
      {
        p: [7, 8, 4],
        o: {
          4: [[["S", "vh", null, null]], "Đập chiếc xe bị tách xa nhất"],
          7: [[["P", "vh", null, null]], "Cản xe dẫn đầu tại chỗ hẹp"],
          8: [[["S", "sua", null, null]], "Bắn thợ sửa sau xe"],
        },
        fb: ["lost", "Xe lùi đồng loạt → chiếm khe, cấm truy đuổi qua hỏa tuyến."],
      },
      /* cụm công sự */
      {
        p: [4, 9, 6],
        o: {
          4: [[["S", "tw", null, null]], "Đánh trụ ngoài cùng làm mồi"],
          6: [[["S", "ws", null, null]], "Chia hai lượt đánh trạm sửa khi trụ chuyển đích"],
          9: [[["E", null, null, null]], "Duy trì hồi máu sau Cự"],
        },
        fb: ["lost", "Trụ không đổi đích → chuyển Bọ Nổ sang hỏa điểm ngoài cùng."],
      },
      /* phòng không */
      {
        p: [7, 1, 8],
        o: {
          1: [[["S", "aa", null, null]], "Đánh xe phòng không gần mép"],
          7: [[["S", "aa", null, null]], "Ép một cạnh vùng phòng không"],
          8: [[["S", "in", null, null]], "Cắt lính hộ tống đang ngắm Khuyển"],
        },
        fb: ["lost", "Xe được che kín → đổi mục tiêu sang lính chống tăng, giữ Dơi ngoài vùng bắn."],
      },
      /* hỏa lực diện rộng */
      {
        p: [0, 10, 1, 12],
        o: {
          0: [[["D", null, null, null]], "Tách tốp thăm dò hai mép vùng nổ"],
          1: [[["K", "in", null, null]], "Áp sát từng tổ, pháo sợ trúng quân mình nên phải ngừng"],
          10: [[["M", null, null, null]], "Bổ sung Bọ bên mép ít tổn thất"],
          12: [[["S", "art", null, null]], "Bay rời từng con, bắn pháo từ xa để đòn vùng không trúng cụm"],
        },
        fb: ["half", "Hai mép đều bị phủ → giữ dự bị, buộc đối phương bắn từng đợt nhỏ."],
      },
      /* tổ đội tinh nhuệ */
      {
        p: [1, 7, 14],
        o: {
          1: [[["F", "vet", "R", null], ["K", "vet", null, null]], "Vòng phải, dồn cả nhóm vào đúng tổ cấp cao nhất"],
          7: [[["D", "vet", "L", null]], "Kéo tổ mạnh nhất xoay nòng sang trái"],
          14: [[["K", "vet", null, null]], "Bổ nhào từng người của tổ đó"],
        },
        fb: ["gop", "Tổ mạnh vừa được bù người → thôi dồn một tổ, chuyển ra sau đón người rút.", [["I", null, null, null], ["K", "in", null, null]]],
      },
      /* vòng rút về chữa */
      {
        p: [1, 0, 14],
        o: {
          0: [[["P", null, null, null]], "Ép chính diện để tổ yếu phải rút"],
          1: [[["I", null, null, null], ["K", "sut", null, null]], "Đón ở đường về, ai rút thì vồ"],
          14: [[["S", "fall", null, null], ["K", "sut", null, null]], "Đuổi người vừa rời tổ"],
        },
        fb: ["lost", "Không ai chịu rút → nhóm đón đánh vào sườn, dồn từng tổ.", [["K", "in", null, null]]],
      },
      /* không quân */
      {
        p: [14, 3, 8],
        o: {
          3: [[["S", "air", null, null]], "Bám đuôi máy bay"],
          8: [[["C", null, null, null]], "Đứng quanh Vương Thạch, máy bay sà xuống là bắn"],
          14: [[["S", "air", null, null], ["K", "in", null, null]], "Bổ nhào máy bay đang quay vòng"],
        },
        fb: ["lost", "Máy bay đã về bãi → quay xuống đánh phòng không.", [["S", "aa", null, null]]],
      },
    ],
    /* ===== Não Vực: Canh điểm gộp ===== */
    [
      /* bộ binh tụ cụm */
      {
        p: [7, 1, 6, 13],
        o: {
          1: [[["H", null, null, "cast"], ["K", "in", null, null]], "Chờ sóng nhiễu trúng rồi vồ trọn một tổ"],
          6: [[["H", null, null, "clump"], ["S", "in", null, null]], "Chỉ lao khi còn ba lính sát nhau"],
          7: [[["C", null, null, null]], "Che lúc niệm"],
          13: [[["H", null, null, "cast"], ["S", "in", null, null]], "Thả bào tử vào cụm đang choáng"],
        },
        fb: ["miss", "Nếu choáng trượt → cho Khuyển giữ lối rút và thu Bọ Nổ về sau Giáp."],
      },
      /* pháo và tên lửa */
      {
        p: [0, 1, 8],
        o: {
          0: [[["D", "in", null, null]], "Buộc quân bảo vệ lộ vị trí"],
          1: [[["H", null, null, "cast"], ["S", "art", null, null]], "Chờ pháo bị tước vũ khí rồi áp sát"],
          8: [[["S", "sua", null, null]], "Hạ lính sửa pháo"],
        },
        fb: ["miss", "Nếu pháo miễn nhiễm → khóa đội hộ tống, Khuyển chuyển sang lính lẻ."],
      },
      /* đội hình cơ giới */
      {
        p: [7, 4, 2],
        o: {
          2: [[["S", "sua", null, null]], "Phun vào thợ sửa bên cạnh"],
          4: [[["S", "vh", null, null]], "Đập xe bị tước vũ khí"],
          7: [[["S", "vh", null, null]], "Chia xe đầu khỏi xe cuối"],
        },
        fb: ["miss", "Nếu tước vũ khí hụt → làm chậm nhịp bắn của cụm xe, lệnh cho Cự lùi sau Giáp."],
      },
      /* cụm công sự */
      {
        p: [7, 6, 8],
        o: {
          6: [[["S", "tw", null, null]], "Đánh trụ bị nhiễu"],
          7: [[["D", "tw", null, null]], "Dụ trụ chọn mục tiêu"],
          8: [[["P", "sua", null, null]], "Ngăn thợ sửa tới cứu"],
        },
        fb: ["lost", "Không có trụ bị vô hiệu → ngừng đợt nổ, tập trung vào lính bảo vệ."],
      },
      /* phòng không */
      {
        p: [8, 1, 7],
        o: {
          1: [[["S", "vh", null, null]], "Lao vào xe khi bị gây nhiễu"],
          7: [[["P", null, null, null]], "Giữ đường vào cho Khuyển"],
          8: [[["S", "xa", null, null]], "Bắn xạ thủ phòng không"],
        },
        fb: ["lost", "Nếu chỉ làm choáng được người → không thả quân bay, gọi Giáp giữ sườn."],
      },
      /* hỏa lực diện rộng */
      {
        p: [7, 2, 1],
        o: {
          1: [[["P", null, null, null]], "Vồ đơn vị yếu nhất trong vùng nhiễu"],
          2: [[["S", "pf", null, null]], "Bắn cụm phun lửa bị áp chế"],
          7: [[["P", null, null, null]], "Dẫn dụ loạt sát thương đầu"],
        },
        fb: ["lost", "Kẻ địch tản ra → cho Cóc bám mép an toàn và Khuyển đón lính lẻ."],
      },
      /* tổ đội tinh nhuệ */
      {
        p: [1, 8, 7],
        o: {
          1: [[["H", null, null, "cast"], ["K", "vet", null, null]], "Tổ cấp cao trúng nhiễu mới vồ, không lao vào nòng súng còn bắn"],
          7: [[["C", null, null, null]], "Che Não Vực lúc niệm"],
          8: [[["S", "vet", null, null]], "Tỉa người cấp cao đứng ngoài vùng nhiễu"],
        },
        fb: ["lost", "Không còn tổ cấp cao trong tầm → thu quân về quanh Não Vực.", [["C", null, null, null]]],
      },
      /* vòng rút về chữa */
      {
        p: [1, 13, 6],
        o: {
          1: [[["H", null, null, "merge"], ["K", "sut", null, null]], "Đợi hai tổ sứt mẻ nhập một rồi vồ lúc chưa xếp xong hàng"],
          6: [[["H", null, null, "merge"], ["S", "in", null, null]], "Nổ giữa lúc hai tổ trộn vào nhau"],
          13: [[["H", null, null, "merge"], ["S", "in", null, null]], "Thả bào tử xuống điểm gộp"],
        },
        fb: ["lost", "Không còn tổ sứt mẻ nào → bám người đang rút về trạm.", [["I", null, null, null], ["K", "in", null, null]]],
      },
      /* không quân */
      {
        p: [8, 3, 7],
        o: {
          3: [[["S", "air", null, null]], "Bám đuôi máy bay"],
          7: [[["C", null, null, null]], "Che Não Vực khỏi rốc két"],
          8: [[["S", "air", null, null]], "Bắn máy bay sà vào vùng nhiễu"],
        },
        fb: ["aa", "Phòng không khai hỏa → thu quái bay về quanh Não Vực."],
      },
    ],
    /* ===== Liệp Giáp Thạch: Bẻ xe chắn ===== */
    [
      /* bộ binh tụ cụm */
      {
        p: [7, 2, 6],
        o: {
          2: [[["S", "in", null, null]], "Phun vào cụm hộ tống"],
          6: [[["H", null, null, "clump"], ["S", "sua", null, null]], "Nổ khi đội cứu hộ tụ lại"],
          7: [[["P", null, null, null]], "Đẩy hàng chắn ra khỏi đường lao"],
        },
        fb: ["lost", "Không thấy xe → giữ móc, đổi hẳn sang cắt đội sửa."],
      },
      /* pháo và tên lửa */
      {
        p: [7, 4, 1],
        o: {
          1: [[["S", "sua", null, null]], "Khóa đường tới của thợ sửa"],
          4: [[["H", null, null, "stop"], ["S", "art", null, null]], "Chờ điểm xe pháo rơi rồi đập"],
          7: [[["C", null, null, null]], "Che hai bên trục kéo"],
        },
        fb: ["miss", "Móc trượt → bỏ điểm phục kích, đổi góc qua vật che."],
      },
      /* đội hình cơ giới */
      {
        p: [4, 6, 8, 12],
        o: {
          4: [[["H", null, null, "unbr"], ["S", "vh", null, null]], "Chờ xe hết thế chắn, nhúc nhích hoặc bị móc, rồi đập"],
          6: [[["H", null, null, "unbr"], ["S", "vh", null, null]], "Nổ lần lượt khi xe đang chạy"],
          8: [[["S", "sua", null, null]], "Bắn thợ sửa từ mép ngoài"],
          12: [[["S", "in", null, null]], "Bắn axit qua đầu xe vào tổ lính nấp sau"],
        },
        fb: ["lost", "Xe mục tiêu chết sớm → hủy lượt nổ còn lại, ra lệnh giữ góc kéo kế tiếp."],
      },
      /* cụm công sự */
      {
        p: [7, 8, 4],
        o: {
          4: [[["S", "tw", null, null]], "Đập trụ mép ngoài"],
          7: [[["C", null, null, null]], "Giữ sườn tránh trụ bắn ngang"],
          8: [[["S", "sua", null, null]], "Bắn đội sửa trụ"],
        },
        fb: ["lost", "Nếu xe phòng vệ không rời trụ → bỏ phục kích, chỉ phá công trình từ một phía."],
      },
      /* phòng không */
      {
        p: [1, 7, 6],
        o: {
          1: [[["P", "aa", null, null]], "Lùa xe phòng không ra khỏi vật che"],
          6: [[["H", null, null, "stop"], ["S", "vh", null, null]], "Chờ xe bị kéo mới nổ"],
          7: [[["P", "in", null, null]], "Chặn hộ tống"],
        },
        fb: ["lost", "Nếu phòng không cố định hoặc ngoài tầm → lệnh Khuyển đánh quân canh sườn."],
      },
      /* hỏa lực diện rộng */
      {
        p: [7, 8, 4],
        o: {
          4: [[["S", "pf", null, null]], "Đập xe phun lửa bị móc khỏi cụm"],
          7: [[["P", null, null, null]], "Tiến hàng thưa dọc mép vùng cháy"],
          8: [[["S", "in", null, null]], "Bắn lính yểm trợ"],
        },
        fb: ["lost", "Nếu đường kéo cắt vùng nổ → chuyển cả ổ phục kích sang góc khác."],
      },
      /* tổ đội tinh nhuệ */
      {
        p: [4, 1, 7],
        o: {
          1: [[["F", "kh", "L", null], ["K", "vet", null, null]], "Vòng trái qua xe chắn, vào tổ mạnh phía sau"],
          4: [[["H", null, null, "unbr"], ["S", "vh", null, null]], "Xe vừa rời chỗ là đập"],
          7: [[["P", "kh", null, null]], "Ghìm Xe Tăng đang chắn trước tổ mạnh"],
        },
        fb: ["half", "Mất nửa nhóm vòng trước khi chạm tổ mạnh → bỏ đường vòng, quay về chặn xe.", [["S", "vh", null, null]]],
      },
      /* vòng rút về chữa */
      {
        p: [1, 14, 7],
        o: {
          1: [[["I", null, null, null], ["S", "sua", null, null]], "Nằm sau lưng xe, đón người lùi"],
          7: [[["P", "kh", null, null]], "Giữ Xe Tăng bận, không cho lùi che đường rút"],
          14: [[["S", "fall", null, null], ["S", "sua", null, null]], "Cắp người chạy lẻ sau lưng xe"],
        },
        fb: ["lost", "Không ai rút → cả bầy quay lại bẻ xe.", [["S", "vh", null, null]]],
      },
      /* không quân */
      {
        p: [8, 3, 7],
        o: {
          3: [[["S", "air", null, null]], "Bám đuôi máy bay"],
          7: [[["C", null, null, null]], "Giữ hai mép đường kéo"],
          8: [[["S", "air", null, null]], "Bắn máy bay bay thấp qua đường kéo"],
        },
        fb: ["aa", "Phòng không khai hỏa → thu quái bay, chờ móc được xe phòng không."],
      },
    ],
    /* ===== Địa Long: Cắt đường lui ===== */
    [
      /* bộ binh tụ cụm */
      {
        p: [7, 2, 6],
        o: {
          2: [[["S", "in", null, null]], "Bắn lính quay về diệt hầm"],
          6: [[["H", null, null, "clump"], ["S", "in", null, null]], "Chờ lính tụ quanh hầm rồi nổ"],
          7: [[["P", null, null, null]], "Giữ chân hàng đầu"],
        },
        fb: ["tun", "Người chơi bỏ hầm → ra lệnh Bọ con đánh đội sửa thay vì canh cửa."],
      },
      /* pháo và tên lửa */
      {
        p: [4, 3, 1, 14],
        o: {
          1: [[["P", null, null, null]], "Chặn đường rút từ cao điểm"],
          3: [[["H", null, null, "cast"], ["P", null, null, null]], "Bay tới khi đất rung"],
          4: [[["P", null, null, null]], "Đánh chắn phía trước"],
          14: [[["I", null, null, null], ["S", "sua", null, null]], "Đón kíp pháo lùi về, vồ Thợ Sửa đi theo"],
        },
        fb: ["lost", "Pháo đã rời đi → đổi Dơi sang bám dấu xe, Khuyển giữ chân dốc."],
      },
      /* đội hình cơ giới */
      {
        p: [7, 8, 6],
        o: {
          6: [[["H", null, null, "cast"], ["S", "vh", null, null]], "Chặn chỗ xe dồn khi tránh vòng trồi"],
          7: [[["P", "vh", null, null]], "Ngăn xe quay lại"],
          8: [[["S", "sua", null, null]], "Bắn thợ sửa phía sau xe"],
        },
        fb: ["lost", "Nếu xe tách rộng → chọn một xe tụt sau, không chia quân đuổi cả đoàn."],
      },
      /* cụm công sự */
      {
        p: [4, 10, 1],
        o: {
          1: [[["S", "in", null, null]], "Cắt tiếp viện chạy về cửa hầm"],
          4: [[["P", "tw", null, null]], "Giữ trụ ngoài bận rộn"],
          10: [[["M", null, null, null]], "Sinh Bọ ép mặt trước"],
        },
        fb: ["tun", "Nếu hầm mất → lệnh Khuyển rút về mũi Cự, giữ Bọ con sống sót đánh trạm sửa."],
      },
      /* phòng không */
      {
        p: [7, 1, 8],
        o: {
          1: [[["S", "aa", null, null]], "Khóa xe phòng không bên cạnh điểm trồi"],
          7: [[["C", null, null, null]], "Bảo vệ lối tiếp cận mặt đất"],
          8: [[["S", "vh", null, null]], "Hạ nhóm quân che xe"],
        },
        fb: ["tun", "Nếu xe chạy khỏi cửa hầm → chuyển sang trạm quan sát gần đó, không đuổi theo."],
      },
      /* hỏa lực diện rộng */
      {
        p: [0, 1, 2],
        o: {
          0: [[["D", null, null, null]], "Dụ bắn về phía trước"],
          1: [[["P", null, null, null]], "Chặn sau lưng nguồn sát thương"],
          2: [[["S", "in", null, null]], "Phun khi lính quay về hỗ trợ"],
        },
        fb: ["half", "Nếu cả hai đầu bị phủ lửa → ra lệnh dạt hai mép, dừng tiếp cận cửa hầm."],
      },
      /* tổ đội tinh nhuệ */
      {
        p: [1, 0, 14],
        o: {
          0: [[["P", "in", null, null]], "Giữ chân tổ mạnh ở mặt trước"],
          1: [[["I", null, null, null], ["K", "vet", null, null]], "Vòng ra sau, khóa lối về rồi vồ tổ mạnh từ lưng"],
          14: [[["S", "vet", null, null]], "Nhắm người cấp cao đứng rìa tổ"],
        },
        fb: ["lost", "Tổ mạnh không lùi → bỏ khóa lối, đánh đội sửa sau lưng nó.", [["S", "sua", null, null]]],
      },
      /* vòng rút về chữa */
      {
        p: [1, 0, 14],
        o: {
          0: [[["F", "sua", "L", null], ["S", "sua", null, null]], "Luồn trái vào đội sửa"],
          1: [[["I", null, null, null], ["S", "sua", null, null]], "Nằm giữa trạm sửa và tuyến đầu, ai lùi thì vồ"],
          14: [[["S", "fall", null, null], ["S", "sua", null, null]], "Cắp người đang lùi một mình"],
        },
        fb: ["lost", "Không ai rút nữa → đánh thẳng trạm sửa.", [["S", "ws", null, null]]],
      },
      /* không quân */
      {
        p: [14, 8, 0],
        o: {
          0: [[["P", null, null, null]], "Ép mặt trước để máy bay phải sà thấp"],
          8: [[["S", "air", null, null]], "Bắn máy bay từ mặt đất"],
          14: [[["S", "air", null, null]], "Bổ nhào máy bay"],
        },
        fb: ["lost", "Trời đã trống → chuyển sang phòng không.", [["S", "aa", null, null]]],
      },
    ],
    /* ===== Thiên Não Thạch: Khiên mở đường bay ===== */
    [
      /* bộ binh tụ cụm */
      {
        p: [7, 2, 9, 13],
        o: {
          2: [[["F", null, "R", null], ["S", null, null, null]], "Phun từ góc lệch"],
          7: [[["P", null, null, null]], "Nhận khiên đón loạt đầu"],
          9: [[["E", null, null, null]], "Hồi cho hàng chắn vừa đổi chỗ"],
          13: [[["H", null, null, "dome"], ["S", "in", null, null]], "Nhận mái vòm rồi mới bay qua đầu tổ lính"],
        },
        fb: ["lost", "Khiên tan trước lúc Cóc vào tầm → đổi sang giữ sau vật che, không cấp khiên cho Bọ."],
      },
      /* pháo và tên lửa */
      {
        p: [7, 3, 1, 14],
        o: {
          1: [[["S", "art", null, null]], "Lao sát chân pháo sau loạt đầu"],
          3: [[["S", "art", null, null]], "Bay vào khi pháo đang nạp"],
          7: [[["P", null, null, null]], "Nhận khiên chia hai hướng"],
          14: [[["H", null, null, "dome"], ["S", "art", null, null]], "Có khiên mới bổ nhào vào pháo"],
        },
        fb: ["aa", "Có phòng không khai hỏa → thu Dơi ngay, chuyển suất khiên kế cho Khuyển."],
      },
      /* đội hình cơ giới */
      {
        p: [4, 9, 8],
        o: {
          4: [[["P", null, null, null]], "Nhận khiên trước lúc giáp mặt"],
          8: [[["S", "sua", null, null]], "Bắn kíp sửa xe"],
          9: [[["E", null, null, null]], "Bám lệch sau Cự"],
        },
        fb: ["lost", "Khiên vỡ quá sớm → Cự giữ góc khuất, Gai ngăn truy kích."],
      },
      /* cụm công sự */
      {
        p: [4, 7, 9],
        o: {
          4: [[["P", null, null, null]], "Đi trước khi có khiên"],
          7: [[["P", null, null, null]], "Thay vị trí Cự khi khiên sắp hết"],
          9: [[["E", null, null, null]], "Hồi từng tuyến vừa rút"],
        },
        fb: ["lost", "Nếu không có chỗ đổi hàng → ra lệnh tách về hai mép ngoài tầm trụ, tránh quay đầu trong khe."],
      },
      /* phòng không */
      {
        p: [7, 1, 8],
        o: {
          1: [[["S", "aa", null, null]], "Vồ phòng không đang bận"],
          7: [[["P", null, null, null]], "Chịu hỏa lực mặt đất"],
          8: [[["S", "vh", null, null]], "Bắn lính canh xe"],
        },
        fb: ["hurt", "Nếu bản thân Thiên Não bị bắn → lùi khỏi vùng nguy hiểm, giao quyền giữ đất cho Giáp theo lệnh cũ."],
      },
      /* hỏa lực diện rộng */
      {
        p: [7, 9, 1],
        o: {
          1: [[["F", null, "L", null], ["S", null, null, null]], "Vượt khoảng trống sau loạt đạn"],
          7: [[["P", null, null, null]], "Nhận khiên tiến từng con"],
          9: [[["E", null, null, null]], "Đứng ngoài tâm nổ để hồi máu"],
        },
        fb: ["lost", "Một vụ nổ làm vỡ nhiều khiên → tăng khoảng cách giữa hai đợt, dừng thay quân đồng loạt."],
      },
      /* tổ đội tinh nhuệ */
      {
        p: [14, 7, 12],
        o: {
          7: [[["P", "in", null, null]], "Đi dưới đội bay, hút đạn"],
          12: [[["S", "vet", null, null]], "Rải axit lên tổ mà Vương Dực sắp bổ xuống"],
          14: [[["H", null, null, "dome"], ["K", "vet", null, null]], "Nhận khiên rồi cả tốp bổ nhào vào một tổ cấp cao"],
        },
        fb: ["aa", "Phòng không khai hỏa → thu đội bay về dưới mái vòm, đợi lượt khiên sau."],
      },
      /* vòng rút về chữa */
      {
        p: [14, 12, 9],
        o: {
          9: [[["E", null, null, null]], "Hồi cho quân vừa hết khiên"],
          12: [[["S", "sua", null, null]], "Bắn Thợ Sửa qua đầu hàng chắn"],
          14: [[["S", "fall", null, null], ["S", "sua", null, null]], "Bổ nhào người đang rút"],
        },
        fb: ["aa", "Phòng không khai hỏa → thu đội bay về dưới mái vòm."],
      },
      /* không quân */
      {
        p: [14, 3, 8],
        o: {
          3: [[["S", "air", null, null]], "Bám đuôi máy bay"],
          8: [[["W", null, null, null]], "Đi dưới đội bay, bắn máy bay sà thấp"],
          14: [[["H", null, null, "dome"], ["S", "air", null, null]], "Bật khiên rồi giành trời"],
        },
        fb: ["lost", "Trời đã trống → cả đội bay chuyển sang phòng không.", [["S", "aa", null, null]]],
      },
    ],
    /* ===== Bào Tử Pháo: Mưa hai tầng ===== */
    [
      /* bộ binh tụ cụm */
      {
        p: [2, 8, 13, 11],
        o: {
          2: [[["S", "in", null, null]], "Phun vào lính dồn né mìn"],
          8: [[["S", "in", null, null]], "Bắn những người quay lại"],
          11: [[["B", null, null, null]], "Ném bom nơi mìn đã lọt"],
          13: [[["H", null, null, "mine"], ["S", "in", null, null]], "Thả tầng hai lên tổ vừa dạt ra né mìn"],
        },
        fb: ["lost", "Nếu mìn bị chặn → cho Phi Thạch giữ ngoài, dùng Cóc bắn nhóm đánh chặn."],
      },
      /* pháo và tên lửa */
      {
        p: [7, 3, 11],
        o: {
          3: [[["S", "art", null, null]], "Bám theo xe pháo lùi"],
          7: [[["C", null, null, null]], "Giữ sườn trận địa"],
          11: [[["B", "vh", null, null]], "Ném bom điểm xe dừng"],
        },
        fb: ["lost", "Nếu xe tản ra → đánh một xe xa phòng không nhất bằng mìn, Dơi không truy vượt vùng an toàn."],
      },
      /* đội hình cơ giới */
      {
        p: [8, 6, 7],
        o: {
          6: [[["H", null, null, "mine"], ["S", "vh", null, null]], "Phục kích xe đang né mìn"],
          7: [[["P", "vh", null, null]], "Cản xe phản kích trận địa"],
          8: [[["S", "sua", null, null]], "Bắn đội sửa"],
        },
        fb: ["lost", "Nếu xe xông thẳng → Bọ Nổ giữ sát vòng bảo vệ, mìn nhắm xe đi đầu."],
      },
      /* cụm công sự */
      {
        p: [4, 9, 11],
        o: {
          4: [[["S", "tw", null, null]], "Ghìm trụ ở rìa"],
          9: [[["E", null, null, null]], "Giữ Cự sống qua loạt bắn"],
          11: [[["B", "ws", null, null]], "Ném bom cụm trạm sửa mìn đã lọt"],
        },
        fb: ["half", "Hai loạt bị chặn → rút Phi, lệnh Cự đổi sang xe phòng không gần nhất nếu tới được."],
      },
      /* phòng không */
      {
        p: [7, 1, 8],
        o: {
          1: [[["S", "aa", null, null]], "Săn khẩu phòng không lộ vị trí"],
          7: [[["P", null, null, null]], "Mở đường mặt đất"],
          8: [[["S", "in", null, null]], "Bắn quân hộ tống"],
        },
        fb: ["half", "Mất trên nửa Khuyển trước lúc chạm xe → bỏ góc này, chuyển hướng loạt mìn sau."],
      },
      /* hỏa lực diện rộng */
      {
        p: [3, 11, 7, 12],
        o: {
          3: [[["F", null, "L", null], ["S", null, null, null]], "Bay vòng ngoài vùng cháy nếu an toàn"],
          7: [[["C", null, null, null]], "Giữ hành lang lùi cho pháo"],
          11: [[["B", null, null, null]], "Đánh nguồn sát thương từ góc khác"],
          12: [[["S", "art", null, null]], "Bắn trả nguồn pháo từ một góc khác"],
        },
        fb: ["aa", "Nếu phòng không xuất hiện → thu cả hai nhóm bay, đổi Giáp sang che rút."],
      },
      /* tổ đội tinh nhuệ */
      {
        p: [13, 12, 8],
        o: {
          8: [[["S", "ct", null, null]], "Bắn lính chống tăng nhắm Bào Tử Pháo"],
          12: [[["S", "vet", null, null]], "Bắn người cấp cao vừa rời vật che"],
          13: [[["H", null, null, "mine"], ["K", "vet", null, null]], "Tổ mạnh vừa né mìn là thả tầng hai xuống đó"],
        },
        fb: ["aa", "Phòng không khai hỏa → thu Mẫu Bào Tử, để mìn dò lại từ hướng khác."],
      },
      /* vòng rút về chữa */
      {
        p: [13, 1, 7],
        o: {
          1: [[["S", "fall", null, null], ["K", "sut", null, null]], "Đuổi người đang rút"],
          7: [[["C", null, null, null]], "Giữ khoảng giữa pháo và quân phản kích"],
          13: [[["S", "ws", null, null], ["S", "in", null, null]], "Thả bào tử xuống trạm sửa, nơi quân bị thương dồn về"],
        },
        fb: ["aa", "Phòng không khai hỏa → thu Mẫu Bào Tử, chỉ còn mìn đánh trạm."],
      },
      /* không quân */
      {
        p: [14, 8, 7],
        o: {
          7: [[["C", null, null, null]], "Giữ khoảng giữa trận địa"],
          8: [[["C", null, null, null]], "Đứng quanh Bào Tử Pháo, bắn máy bay lao xuống"],
          14: [[["S", "air", null, null]], "Đánh máy bay tới thả bom trận địa"],
        },
        fb: ["lost", "Máy bay đã về bãi → đánh phòng không để mìn lọt qua.", [["S", "aa", null, null]]],
      },
    ],
    /* ===== Hỏa Độc Thạch: Lùa tổ vào góc phun ===== */
    [
      /* bộ binh tụ cụm */
      {
        p: [0, 1, 6, 12],
        o: {
          0: [[["P", "in", "L", null]], "Ép tổ lính từ bên trái"],
          1: [[["P", null, "R", null]], "Chặn lối quay phải"],
          6: [[["H", null, null, "cast"], ["P", null, null, null]], "Nổ ở cuối lối thoát sau khi phun"],
          12: [[["F", "in", "R", null], ["S", "in", null, null]], "Bắn mép bên kia, dồn tổ về góc phun"],
        },
        fb: ["lost", "Nếu lính chạy ngang → hủy chặn, xoay phía ép cho lần phun sau."],
      },
      /* pháo và tên lửa */
      {
        p: [7, 1, 2],
        o: {
          1: [[["S", "in", null, null]], "Cắt đường hộ tống"],
          2: [[["S", "in", null, null]], "Ép lính canh rời vật che"],
          7: [[["C", null, null, null]], "Che đường tới kíp pháo"],
        },
        fb: ["lost", "Pháo đã lùi → không truy xe, giữ chân dốc và đốt đội tiếp viện."],
      },
      /* đội hình cơ giới */
      {
        p: [4, 8, 1],
        o: {
          1: [[["S", "sua", null, null]], "Đuổi thợ sửa chạy khỏi góc phun"],
          4: [[["S", "vh", null, null]], "Tách xe đầu"],
          8: [[["S", "ct", null, null]], "Bắn lính chống tăng"],
        },
        fb: ["lost", "Nếu chỉ còn xe → dẫn Cự đánh chiếc gần nhất, giữ Khuyển dự bị."],
      },
      /* cụm công sự */
      {
        p: [7, 2, 6],
        o: {
          2: [[["S", "sua", null, null]], "Ép đội sửa ra khỏi sau trụ"],
          6: [[["P", null, null, null]], "Chặn lối họ rút"],
          7: [[["C", null, null, null]], "Che sườn lúc phun"],
        },
        fb: ["lost", "Nếu không có lính sửa → tập trung Bọ Nổ vào trụ đã mất máu."],
      },
      /* phòng không */
      {
        p: [7, 0, 1],
        o: {
          0: [[["S", "in", null, null]], "Ép nhóm bảo vệ về một phía"],
          1: [[["S", "vh", null, null]], "Đánh xe sau khi lính vệ bị dồn"],
          7: [[["C", null, null, null]], "Che đường dẫn tới phòng không"],
        },
        fb: ["lost", "Nếu hai xe yểm trợ chéo → chọn một cạnh, không luồn giữa hai xe."],
      },
      /* hỏa lực diện rộng */
      {
        p: [8, 2, 7],
        o: {
          2: [[["P", null, null, null]], "Phun ép họ rời chỗ"],
          7: [[["C", null, null, null]], "Chắn góc an toàn cho Hỏa Độc"],
          8: [[["S", "in", null, null]], "Đánh lính giữ mép"],
        },
        fb: ["lost", "Nếu mép cũng bị phủ lửa → lùi hẳn, chọn lối ép mới sau đợt phun."],
      },
      /* tổ đội tinh nhuệ */
      {
        p: [0, 12, 2],
        o: {
          0: [[["P", "in", "L", null]], "Ép tổ mạnh từ bên trái"],
          2: [[["S", "vet", null, null]], "Phun vào tổ mạnh khi nó dồn một góc"],
          12: [[["F", "vet", "R", null], ["S", "vet", null, null]], "Bắn từ bên phải, chặn lối tản"],
        },
        fb: ["lost", "Tổ mạnh đã tản → ép tổ gần nhất thay vào.", [["K", "in", null, null]]],
      },
      /* vòng rút về chữa */
      {
        p: [1, 0, 2],
        o: {
          0: [[["P", "in", "L", null]], "Ép mép trái"],
          1: [[["I", null, null, null], ["S", "in", null, null]], "Chặn đường về trạm, lùa người rút quay lại góc phun"],
          2: [[["S", "fall", null, null], ["S", "in", null, null]], "Phun vào người đang rút"],
        },
        fb: ["lost", "Không ai rút → bỏ chặn, đổi mép ép.", [["P", null, "R", null]]],
      },
      /* không quân */
      {
        p: [8, 0, 7],
        o: {
          0: [[["P", null, null, null]], "Áp sát, máy bay thả bom là trúng quân mình"],
          7: [[["C", null, null, null]], "Che sườn lúc phun"],
          8: [[["S", "air", null, null]], "Bắn máy bay lượn trên góc phun"],
        },
        fb: ["lost", "Trời đã trống → đánh phòng không.", [["S", "aa", null, null]]],
      },
    ],
    /* ===== Sơn Hoàng Thạch: Bóp nguồn chữa ===== */
    [
      /* bộ binh tụ cụm */
      {
        p: [7, 2, 1, 13],
        o: {
          1: [[["S", "sua", null, null]], "Truy đội sửa đã tách cụm"],
          2: [[["S", "in", null, null]], "Phun nơi bộ binh né bão"],
          7: [[["P", "in", null, null]], "Giữ chân bộ binh ở mép axit"],
          13: [[["S", "in", null, null]], "Thả bào tử vào chỗ lính dồn lại né axit"],
        },
        fb: ["lost", "Nếu lính tản xa → chuyển sang ép trụ, không truy người lẻ."],
      },
      /* pháo và tên lửa */
      {
        p: [9, 1, 3],
        o: {
          1: [[["S", "art", null, null]], "Đánh pháo vừa di chuyển"],
          3: [[["S", "art", null, null]], "Quấy xe tên lửa đang nạp"],
          9: [[["E", null, null, null]], "Duy trì hồi máu cho Titan"],
        },
        fb: ["aa", "Nếu có phòng không mạnh → giữ Dơi, dùng bão đánh trận địa đã thấy."],
      },
      /* đội hình cơ giới */
      {
        p: [4, 8, 6],
        o: {
          4: [[["S", "vh", null, null]], "Ghìm nhóm xe phía trước"],
          6: [[["S", "vh", null, null]], "Lao vào điểm xe dồn né axit"],
          8: [[["S", "sua", null, null]], "Cắt thợ sửa xe"],
        },
        fb: ["lost", "Nếu xe tách xa → giữ Bọ Nổ ở chân Titan chống xe lao vào."],
      },
      /* cụm công sự */
      {
        p: [4, 9, 10],
        o: {
          4: [[["S", "tw", null, null]], "Đập trụ bị axit cô lập"],
          9: [[["E", null, null, null]], "Hồi mũi chịu đạn"],
          10: [[["M", null, null, null]], "Tạo Bọ cho khoảng trống vừa mở"],
        },
        fb: ["lost", "Nếu trụ được sửa nhanh → ngừng đập nhiều trụ, chuyển toàn bộ áp lực sang một trạm sửa."],
      },
      /* phòng không */
      {
        p: [7, 1, 4],
        o: {
          1: [[["S", "aa", null, null]], "Bám xe phòng không"],
          4: [[["S", "tw", null, null]], "Đập hỏa điểm bảo vệ xe"],
          7: [[["C", null, null, null]], "Che bộ binh quái tiếp cận"],
        },
        fb: ["lost", "Nếu không mở được góc → ra lệnh giữ cánh, lấy axit ép xe rời vị trí."],
      },
      /* hỏa lực diện rộng */
      {
        p: [9, 7, 1],
        o: {
          1: [[["F", null, "L", null], ["S", null, null, null]], "Vòng đến nguồn bắn sau loạt đầu"],
          7: [[["P", null, null, null]], "Đẩy qua khe từng đợt thưa"],
          9: [[["E", null, null, null]], "Hồi từ mép ngoài vùng nổ"],
        },
        fb: ["hurt", "Khi Titan chậm lại → thu Khuyển giữ sườn, ngừng đưa quân mới vào tâm nổ."],
      },
      /* tổ đội tinh nhuệ */
      {
        p: [7, 1, 12],
        o: {
          1: [[["F", "vet", "L", null], ["K", "vet", null, null]], "Vòng trái vào tổ mạnh đang bị ghìm"],
          7: [[["P", "in", null, null]], "Ghìm tổ mạnh trong vùng axit"],
          12: [[["S", "vet", null, null]], "Thêm axit từ trên không"],
        },
        fb: ["half", "Mất nửa nhóm vòng → giữ cánh, để Titan tự ép.", [["C", null, null, null]]],
      },
      /* vòng rút về chữa */
      {
        p: [4, 1, 14, 9],
        o: {
          1: [[["F", "sua", "L", null], ["S", "sua", null, null]], "Vòng trái, giết đội sửa trước khi đánh tuyến đầu"],
          4: [[["S", "ws", null, null]], "Đập trạm sửa trước mọi trụ"],
          9: [[["E", null, null, null]], "Giữ máu cho Titan"],
          14: [[["S", "sua", null, null]], "Bổ nhào Thợ Sửa"],
        },
        fb: ["lost", "Không còn ai chữa → cả bầy quay ra phá trụ.", [["S", "tw", null, null]]],
      },
      /* không quân */
      {
        p: [8, 3, 7],
        o: {
          3: [[["S", "air", null, null]], "Bám đuôi máy bay"],
          7: [[["C", null, null, null]], "Che chân Titan"],
          8: [[["C", null, null, null]], "Bắn máy bay bay vào sườn Titan"],
        },
        fb: ["aa", "Phòng không khai hỏa → thu quái bay về sườn Titan."],
      },
    ],
  ],
  /* OR[chỉ huy][loài]: lệnh mặc định khi phương án không nhắc tới loài đó, hoặc khi chỉ huy nhận quân lạc */
  OR: [
    /* Vương Thạch */
    [
      [[["D", "tw", null, null]], "Thăm dò từng tốp nhỏ, rút khi trụ quay nòng"],
      [[["F", "sua", "L", null], ["K", "in", null, null]], "Vòng cánh đối diện, dồn cả nhóm vào một tổ"],
      [[["S", "in", null, null]], "Phun vào hàng chắn đang quay về mũi nhử"],
      [[["S", "xa", null, null]], "Bay qua vách đá tiếp cận xạ thủ lẻ khi phòng không bận"],
      [[["H", null, null, "time"], ["S", "tw", null, null]], "Đợi cánh chính mở rồi đập trụ đầu tiên"],
      [[["P", null, null, null]], "Dẫn đợt hai qua cửa rộng, giữ Bọ con ở sườn yếu"],
      [[["H", null, null, "tw"], ["S", "tw", null, null]], "Giữ sau đá đến khi trụ đổi mục tiêu"],
      [[["P", null, null, null]], "Dẫn mũi nhử và lùi khi hỏa lực tập trung"],
      [[["S", "ct", null, null]], "Bắn lính chống tăng đang nhắm quân nặng"],
      [[["E", null, null, null]], "Đi cùng mũi chính, ưu tiên giữ Giáp Trùng sống"],
      [[["M", null, null, null]], "Đặt phía sau ngã rẽ để Bọ con bù vào cánh thiếu"],
      [[["B", "in", null, null]], "Ném bom nhóm quân dự bị đang chuyển cánh"],
      [[["S", "xa", null, null]], "Bắn mép tổ xạ thủ ở cánh chưa bị nhử"],
      [[["K", "in", null, null]], "Bay trên đầu tổ đông nhất, thả bào tử theo tổ"],
      [[["S", "sn", null, null]], "Bổ nhào lính bắn tỉa đứng xa tuyến"],
    ],
    /* Não Vực */
    [
      [[["W", null, null, null]], "Bám mép đội hình để lính khó tản về một phía"],
      [[["S", "in", null, null]], "Nhảy vào lính bị choáng còn đủ thời gian tiếp cận"],
      [[["H", null, null, "cast"], ["S", null, null, null]], "Canh lúc choáng có hiệu lực mới phun vào cụm"],
      [[["S", "sn", null, null]], "Đánh lính bắn tỉa vừa mất khả năng bắn"],
      [[["P", null, null, null]], "Đập hàng chắn khi hỏa lực sau lưng bị khóa"],
      [[["P", null, null, null]], "Giữ chân nhóm hộ vệ ngoài vòng choáng"],
      [[["H", null, null, "cast"], ["S", "in", null, null]], "Chỉ lao nếu cụm bị choáng còn ít nhất ba lính sát nhau"],
      [[["C", null, null, null]], "Che Não Vực trong thời gian niệm"],
      [[["S", "in", null, null]], "Bắn nốt lính thoát khỏi mép vùng nhiễu"],
      [[["E", null, null, null]], "Theo sau hàng chắn, giữ Não Vực trong vùng hồi nếu an toàn"],
      [[["M", null, null, null]], "Đẻ Bọ ở mép giao tranh để quấy rối lính tản ra"],
      [[["B", null, null, null]], "Thả bom vào cụm bị khống chế còn đứng yên"],
      [[["S", "in", null, null]], "Bắn nốt người thoát khỏi vùng nhiễu"],
      [[["H", null, null, "cast"], ["S", "in", null, null]], "Thả bào tử vào cụm đang choáng"],
      [[["S", "sua", null, null]], "Cắp Thợ Sửa chạy tới cứu"],
    ],
    /* Liệp Giáp Thạch */
    [
      [[["P", "in", null, null]], "Chặn lính hộ tống, tránh đường lao"],
      [[["S", "sua", null, null]], "Vồ thợ sửa chạy theo xe"],
      [[["S", "in", null, null]], "Phun vào nhóm hộ tống quanh điểm kéo"],
      [[["S", "ct", null, null]], "Đánh lính chống tăng bọc hậu"],
      [[["H", null, null, "unbr"], ["S", "vh", null, null]], "Chờ xe hết thế chắn rồi đập"],
      [[["C", null, null, null]], "Đứng bên kia điểm dừng, ép quân cứu viện"],
      [[["H", null, null, "unbr"], ["S", "vh", null, null]], "Chờ xe rời chỗ mới lao từng con"],
      [[["C", null, null, null]], "Giữ hai mép đường kéo, chừa giữa trống"],
      [[["S", "sua", null, null]], "Bắn thợ sửa từ ngoài vòng cận chiến"],
      [[["E", null, null, null]], "Giữ máu cho Liệp Giáp lúc chờ hồi lao"],
      [[["M", null, null, null]], "Cho Bọ con bám tuyến tiếp viện của xe"],
      [[["B", "vh", null, null]], "Ném bom nhóm giải cứu, bỏ qua xe đã chắc chết"],
      [[["S", "in", null, null]], "Bắn lính nấp sau xe chắn"],
      [[["S", "in", null, null]], "Thả bào tử vào đội hộ tống quanh điểm kéo"],
      [[["S", "sua", null, null]], "Bổ nhào Thợ Sửa theo xe"],
    ],
    /* Địa Long */
    [
      [[["S", "as", null, null]], "Mỗi lứa bốn con chia đôi, hai bám pháo và hai bám thợ sửa"],
      [[["I", null, null, null], ["S", "in", null, null]], "Vòng ra sau, đón người lùi về chỗ chữa"],
      [[["P", null, null, null]], "Phun vào quân quay về cứu hậu tuyến"],
      [[["F", null, "L", null], ["S", null, null, null]], "Vượt địa hình đến cửa hầm lúc Địa Long trồi"],
      [[["P", "kh", null, null]], "Ghìm Xe Tăng đang chắn ở chính diện"],
      [[["P", "tw", null, null]], "Dồn sức đánh trụ khi quân người quay đầu"],
      [[["H", null, null, "clump"], ["S", "in", null, null]], "Đợi bộ binh tập trung diệt hầm rồi tiếp cận từ mặt đất"],
      [[["C", null, null, null]], "Đứng giữ lối nối hai tuyến, tránh che cửa hầm"],
      [[["S", "in", null, null]], "Bắn lính đang tập trung bắn Bọ mới sinh"],
      [[["E", null, null, null]], "Bám nhóm mặt đất, không đuổi theo Địa Long dưới đất"],
      [[["M", null, null, null]], "Sinh thêm Bọ ở chính diện tạo sức ép cùng lúc"],
      [[["B", "art", null, null]], "Đánh bom vị trí pháo vừa di chuyển tới nếu đã thấy"],
      [[["S", "as", null, null]], "Bắn pháo và thợ sửa ở hậu tuyến"],
      [[["S", "in", null, null]], "Thả vào nhóm quay về diệt hầm"],
      [[["I", null, null, null], ["S", "sua", null, null]], "Đón người lùi về trạm sửa"],
    ],
    /* Thiên Não Thạch */
    [
      [[["W", null, null, null]], "Đi sau quân có khiên, tản hai phía khi qua khe"],
      [[["H", null, null, "cast"], ["S", null, null, null]], "Đợi loạt đạn đầu trúng khiên rồi nhảy qua tuyến"],
      [[["P", null, null, null]], "Phun qua khoảng trống giữa hai quân nặng"],
      [[["F", null, "L", null], ["S", null, null, null]], "Bay lệch hướng Thiên Não để chia hỏa lực"],
      [[["P", "tw", null, null]], "Nhận khiên khi áp sát trụ rồi đập"],
      [[["W", null, null, null]], "Tiến theo Cự Thạch, thay vị trí khi Cự rút"],
      [[["P", null, null, null]], "Không chiếm suất khiên, theo sau đợt đầu"],
      [[["P", null, null, null]], "Luân phiên chắn trước khiên sắp vỡ"],
      [[["P", null, null, null]], "Bắn nhóm đang tập trung phá khiên"],
      [[["E", null, null, null]], "Hồi máu cho quân vừa rút sau lớp chắn"],
      [[["M", null, null, null]], "Ở cuối hàng, chỉ tiến khi có vị trí được che"],
      [[["B", "aa", null, null]], "Đánh phòng không đã lộ khi có góc an toàn"],
      [[["H", null, null, "dome"], ["S", "in", null, null]], "Nhận khiên rồi bắn từ mép đội hình"],
      [[["H", null, null, "dome"], ["S", "in", null, null]], "Nhận khiên rồi bay qua đầu tổ lính"],
      [[["H", null, null, "dome"], ["S", "vet", null, null]], "Nhận khiên rồi bổ nhào người cấp cao"],
    ],
    /* Bào Tử Pháo */
    [
      [[["W", null, null, null]], "Rải quanh trận địa để chặn cận chiến"],
      [[["W", null, null, null]], "Đón quân đột kích từ hông"],
      [[["S", "in", null, null]], "Phun vào lính áp sát Bào Tử Pháo"],
      [[["H", null, null, "mine"], ["S", null, null, null]], "Chờ kết quả đánh chặn rồi đi vòng từ bên ít đạn"],
      [[["S", "aa", null, null]], "Đập phòng không nếu có đường tiếp cận"],
      [[["C", null, null, null]], "Giữ khoảng giữa trận địa và quân phản kích"],
      [[["H", null, null, "time"], ["S", "in", null, null]], "Nấp sau Giáp Trùng, chặn nhóm đột kích"],
      [[["C", null, null, null]], "Bố trí vòng cung hướng về nơi có quân người"],
      [[["S", "ct", null, null]], "Bắn lính chống tăng đe dọa pháo"],
      [[["E", null, null, null]], "Đứng lệch trận địa, tránh cùng trúng một quả pháo"],
      [[["M", null, null, null]], "Dùng Bọ con canh lối vào trận địa"],
      [[["B", null, null, null]], "Theo hướng mìn lọt qua để ném bom mục tiêu ưu tiên"],
      [[["S", "xa", null, null]], "Bắn xạ thủ đang ngắm mìn"],
      [[["H", null, null, "mine"], ["S", "in", null, null]], "Thả tầng hai lên chỗ vừa né mìn"],
      [[["H", null, null, "mine"], ["S", "sn", null, null]], "Theo sau mìn, bổ nhào bắn tỉa"],
    ],
    /* Hỏa Độc Thạch */
    [
      [[["P", null, null, null]], "Ép một mép, chừa lối chạy vào vùng phun"],
      [[["P", "in", null, null]], "Chặn đầu bên kia sau khi lính đổi hướng"],
      [[["S", "in", null, null]], "Phun phía sau nhóm lính đang bị ép"],
      [[["S", "in", null, null]], "Đuổi lính đã thoát khỏi hai cánh"],
      [[["S", "kh", null, null]], "Đập Xe Tăng chắn hướng phun"],
      [[["C", null, null, null]], "Giữ đầu khe để ngăn viện quân"],
      [[["P", null, null, null]], "Canh lối thoát cuối đợt phun"],
      [[["C", null, null, null]], "Che sườn Hỏa Độc trong bốn giây phun"],
      [[["S", "in", null, null]], "Bắn từng lính tách khỏi vùng cháy"],
      [[["E", null, null, null]], "Bám sau sườn phun, tránh tuyến bắn trực tiếp"],
      [[["M", null, null, null]], "Cho Bọ con thay nhóm ép bị thiệt hại"],
      [[["B", null, null, null]], "Đánh vào vị trí tập hợp lại ngoài vùng phun"],
      [[["S", "in", null, null]], "Bắn mép ngoài, dồn tổ về góc phun"],
      [[["S", "in", null, null]], "Thả vào chỗ lính tập hợp ngoài vùng phun"],
      [[["S", "fall", null, null], ["S", "in", null, null]], "Vồ người chạy khỏi góc phun"],
    ],
    /* Sơn Hoàng Thạch */
    [
      [[["F", "tw", "R", null], ["S", "tw", null, null]], "Qua khe theo tốp khi trụ đầu bị hạ"],
      [[["F", "sua", "L", null], ["S", "sua", null, null]], "Vòng sau nhắm Thợ Sửa rời vùng axit"],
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
      [[["S", "sua", null, null]], "Bắn Thợ Sửa sau hàng trụ"],
      [[["S", "in", null, null]], "Thả vào chỗ lính dồn né axit"],
      [[["S", "sua", null, null]], "Bổ nhào Thợ Sửa"],
    ],
  ],
};

const SWN = ["bo", "khuyen", "coc", "doi", "cu", "chua", "no", "giap", "gai", "te", "me", "phi", "phun_axit", "mau_bao_tu", "vuong_duc"];
/* sáu nguy cơ của V3, rồi tổ tinh nhuệ, vòng rút về chữa, không quân */
const SWAX = ["bộ binh tụ cụm", "pháo và tên lửa", "đội hình cơ giới", "cụm công sự", "phòng không", "hỏa lực diện rộng", "tổ đội tinh nhuệ", "vòng rút về chữa", "không quân"];
/* sức một con (căn bậc hai của máu thật nhân sát thương mỗi giây), chỉ để so hai đội hình cùng quân số */
const SWPW = [121, 351, 610, 220, 1500, 0, 175, 807, 214, 600, 1700, 1200, 370, 705, 408];
const SWMAX = 1.6;
const SWC = ["s04", "s05", "s06", "s07", "s08", "s09", "s10", "s11"];
const SWNORM = new Set(SWN.filter((k) => k !== "cu" && k !== "chua"));

const SWG = {
  xa_thu: "b",
  ban_tia: "b",
  ong_phong: "b",
  chinh_uy: "b",
  phao: "p",
  ten_lua: "p",
  cong_thanh: "p",
  praetor: "v",
  inferno: "v",
  atlas: "b",
  si_quan: "v",
  sm: "v",
  titan: "v",
  titan36: "v",
  xe_tang: "v",
  phao_thu: "v",
  phun_lua: "v",
  phong_khong: "a",
  typhon: "k",
  zephyr: "k",
  tru: "t",
  sieu_phao: "t",
  lo_cot: "t",
  sua_chua: "h",
  cong_binh: "h",
};

/* ---- hàm thuần: sáu điểm đầu, cách chọn và cách chia bê nguyên từ nguồn V3 ----
 * vt = tổng cấp trên Quen trận của cụm mạnh nhất, vp = % sát thương do quân từ cấp Thiện chiến; f = số người khác nhau đã rút về chữa;
 * c = số máy bay, cp = % sát thương của máy bay */
function swScore([b, p, v, t, h, x, y, z, a, k, l, d, vt = 0, vp = 0, f = 0, c = 0, cp = 0]) {
  return [
    6 * b,
    9 * p + 0.65 * x,
    9 * v + 0.65 * y,
    13 * t + 12 * h + 0.45 * z,
    18 * a + 50 * (l ? Math.min(1, k / l) : 0),
    12 * d,
    4 * vt + 0.4 * vp,
    f < 2 ? 0 : 12 * f + 8 * h,
    15 * c + 0.65 * cp,
  ].map((q) => Math.min(100, Math.round(q)));
}

function swPick(i, B) {
  return B.map((v, j) => [j, v >= 60 ? v + SWD.W[i][j] : -1]).sort(
    (a, b) => b[1] - a[1] || a[0] - b[0]
  )[0];
}

/* nhiều chỉ huy cùng một mặt trận: người đi trước chọn theo ý mình, mỗi người chọn trùng làm nguy cơ đó bớt hấp dẫn 15 điểm với người sau.
   Chỉ một nguy cơ đủ ngưỡng thì cả bọn vẫn cùng nhắm vào đó. Trả về [nguy cơ, điểm] của từng người, đúng thứ tự vào */
function swPicks(L, B) {
  let n = B.map(() => 0);
  return L.map((i) => {
    let b = [0, -1],
      bs = -1e9;
    B.forEach((v, j) => {
      if (v < 60) return;
      let q = v + SWD.W[i][j] - 15 * n[j];
      q > bs && ((bs = q), (b = [j, v + SWD.W[i][j]]));
    });
    b[1] >= 0 && n[b[0]]++;
    return b;
  });
}

function swBuild(i, B, base, cap, pk) {
  let [j, v] = pk || swPick(i, B);
  if (v < 0) return base.slice();
  let pr = SWD.PL[i][j].p,
    n = pr.length,
    ids = pr.filter((k) => base[k] > 0);
  let f = base.map((x) => x * 0.35),
    rem = 0.65;
  for (let rank = 0; rank < n && rem > 1e-8; rank++) {
    let z = ids.filter((k) => f[k] < cap[k] - 1e-9),
      w = z.reduce((t, k) => t + n - ids.indexOf(k), 0),
      old = rem;
    for (let k of z) {
      let add = Math.min(cap[k] - f[k], (old * (n - ids.indexOf(k))) / w);
      rem -= add;
      f[k] += add;
    }
  }
  for (let j = 0; j < base.length && rem > 1e-8; j++) {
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

/* đổi quân mà mạnh quá SWMAX lần đội hình gốc thì kéo bớt về phía gốc, tổng phần vẫn là 1 */
function swFit(f, base) {
  let pw = (q) => q.reduce((a, x, k) => a + x * SWPW[k], 0),
    b = pw(base),
    v = pw(f);
  if (v <= b * SWMAX) return f;
  let l = (b * (SWMAX - 1)) / (v - b);
  return f.map((x, k) => base[k] + l * (x - base[k]));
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

/* tỷ lệ gốc của đợt t/e: lấy đúng từ bảng xác suất của launchWave V36 (Bọ Mảnh nhận phần còn lại). Ba quái bay mới được launchWave
   cộng thêm vào đợt theo FLY_WAVE, nên cả bảng được chia lại cho tổng bằng 1 */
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
  for (let [k, w, x] of FLY_WAVE) t >= w && (b[SWN.indexOf(k)] = x);
  let q = b.reduce((a, c) => a + c, 0);
  return b.map((x) => x / q);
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
    for (let k = 0; k < left.length; k++) left[k] -= mc[k];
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

/* tổ của quân d: { id, t, m, peak }; undefined nếu không theo tổ (command/squads của người chơi) */
const swSqd = (s, d) => (d.sq > 0 && s.sqs ? s.sqs.L[d.sq] : void 0);
/* tổ sứt mẻ: còn từ nửa quân số lớn nhất trở xuống */
const swThin = (s, d) => {
  let q = swSqd(s, d);
  return !!q && q.m.length * 2 <= q.peak;
};

/* e thuộc lớp mục tiêu c không. sut cần s để tra tổ */
function swIs(e, c, s) {
  let t = e.type,
    w = !!e.build;
  switch (c) {
    case "in":
      return !w && (t === "xa_thu" || t === "ban_tia" || t === "ong_phong" || t === "chinh_uy");
    /* sĩ quan cầm cờ lệnh (units/si-quan.js) */
    case "si":
      return !w && !!SQH.L[t];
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
      return !w && (t === "xe_tang" || t === "phao_thu" || t === "phun_lua" || t === "phong_khong");
    /* Xe Tăng: từ V43 đứng chắn tuyến thay Vệ Binh Khiên */
    case "kh":
      return !w && t === "xe_tang";
    case "tw":
      return w && (t === "tru" || t === "sieu_phao" || t === "lo_cot");
    case "as":
      return swIs(e, "art") || swIs(e, "sua");
    /* người chơi có cấp từ Thiện chiến trở lên */
    case "vet":
      return !w && e.lv >= 2 && !ee[t].aircraft;
    /* đang tự rút về chữa */
    case "fall":
      return !w && !!e.fall && !ee[t].aircraft;
    /* lính thuộc tổ sứt mẻ */
    case "sut":
      return !w && !!s && swThin(s, e);
    case "air":
      return !w && !!ee[t].aircraft;
    default:
      return w || !ee[t].aircraft;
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
      hit: { p: 0, v: 0, t: 0, k: 0 },
      dmg: { p: 0, v: 0, t: 0, k: 0 },
      vet: 0,
      tot: 0,
      mx: { b: 0, p: 0, v: 0, t: 0, h: 0, a: 0, k: 0, vt: 0 },
      f: new Set(),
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
  e.fall && S.fe[tb] && (S.fe[tb].fall = s.time);
  let K = S.K[tb];
  K && K.set(e.id, { e, x: e.x, z: e.z, t: s.time });
}

function swDet(s, r, e) {
  r.tb >= 0 && r.tb < 3 && swMark(s, r.tb, r.swv | 0, e);
}
