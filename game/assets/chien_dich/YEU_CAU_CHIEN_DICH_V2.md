# Elysion-9 • Ba nhịp gõ | Thiết kế chiến dịch 02

Gói thiết kế, chưa có mô phỏng chiến đấu. Dùng campaign.json mới làm nguồn kịch bản. Thư mục từng màn có bản trích mission.json cùng ảnh, lưới và độ cao gốc. Tọa độ x,z trong màn 900 × 600 ô. worldX = x + worldOriginX. terrain.bin là mã uint8 ở z × 900 + x, tra terrain.json. height.bin là độ cao minh họa (byte − 32)/3. Ảnh Map_50.webp dùng camera trực giao 50°, vị trí ảnh theo ô là x và z × sin(50°) − độ cao × cos(50°), nhân 3 để ra pixel. Đặt người và công trình bằng kiểm tra hợp lệ thật của game. Không ép quái đi theo đường cố định.

## Nhịp chiến dịch
- Trái Đất cạn tài nguyên ở thế kỷ 31. Mở đầu không lời bằng cảnh mỏ bỏ hoang, đoàn tàu trôi dạt, nguyên soái nhìn hành tinh tím và các khoang lao qua khí quyển. Khi cửa mở, chuyển sang hai chỉ huy đứng cạnh nhau. Trước đợt 4 màn 1, người lính dùng ống nhòm thấy vệt sóng đen trên đất là đàn bọ. Giữ biểu cảm chết lặng, không hét.
- Cho cả hai tướng xuất hiện trước và sau mỗi trận, làm sáng người đang nói. P là Pháo binh, B là Bộ binh. Bấm Tiếp hoặc Space, có nút bỏ qua. Dừng thời gian chiến đấu trong hội thoại. Hai tướng là người hướng dẫn trong năm màn đầu, chưa cấp buff. Màn 6 chọn một trước khi bắt đầu, người còn lại vẫn tham gia đối thoại. Chiêu F theo đúng lựa chọn. Titan không hưởng buff.
- Mỗi màn bắt đầu lại ở đợt 1. Mốc 5, 10, 15 có đúng một Boss theo lịch, tái dùng bốn mẫu đã có. Boss I đến IV giữ 1–4 chiêu, hệ số chỉ số gốc theo cấp 1/2/4/8. Không nhân đôi lần nữa theo lần tái xuất. Không tạo Boss bằng cả bộ đếm cũ và kịch bản. Chỉ huy đặc biệt chỉ tới từ đợt 10 của màn.
- Trước đợt, hiện câu hướng dẫn, tô nút và vị trí trên bản đồ. Không khởi động đợt cho tới khi người chơi bấm Sẵn sàng. Cho phép chuẩn bị an toàn ở các bài học lần đầu. Địch thử chỉ ra sau khi quân bắt buộc đáp. Trong đợt, lời nhắc nhỏ không chặn thao tác. Sau 12 giây chưa tiến triển hoặc hai thao tác sai, hiện gợi ý. Khi quân đợt đã ra đủ và bị hạ hết, kiểm tra mục tiêu. Nếu chưa xong thì tiếp tục cho thao tác, không tự báo thua. Chấp nhận mục tiêu đã hoàn thành sớm và kiểu chơi tương đương. Không yêu cầu giết lại mục tiêu đã chết.
- Giữa đợt có 20 giây chuẩn bị đề xuất, cho gọi sớm. Nếu bài học bắt buộc đang mở thì chờ Sẵn sàng. Mốc lưu chụp toàn bộ trạng thái và bộ đếm cuối đợt. Nếu thua trước mốc đầu, chơi lại từ đầu màn. Cho làm lại riêng bài nếu mất quân thiết yếu. Cấp dự phòng một lượt thay thế mỗi loại bắt buộc. Trước khi chạy cần thử giá, thời gian, sát thương và mật độ từng đợt.
- Màn 1 yểm trợ hướng dẫn do kịch bản cấp, không tiêu lượt F. Màn 2 chỉ kích hoạt N3. Màn 4 chỉ kích hoạt N13. Màn 6 khóa ba ổ đến đợt 6, sau đó có thể phá theo mọi thứ tự. Đợt 15 vào từ rìa đông, tiếp tục chơi cho tới khi vừa đủ 60 giây vừa hạ toàn bộ địch. Không tạo quân ở ổ đã mất. Những điểm N là đích tác chiến, không yêu cầu đứng trong ổ. Không đặt quân ở tâm X1 hay giữa axit.
- Điều quân bằng chuột trái để chọn, kéo trái chọn nhóm, trái xuống đất để đi, chuột phải hoặc Esc hủy. M mở bản đồ, E đổi lớp chiến thuật, P tạm dừng. Trên cảm ứng chiếu nút tương ứng.

## Thợ mỏ M-01
Mỗi căn cứ có sẵn 3 thợ khi lần đầu hoạt động. Thêm 1 thợ miễn phí sau mỗi 60 giây hoạt động, tối đa 10 mỗi căn cứ, tối đa 30 toàn quân, ngoài giới hạn 200. Đủ người thì dừng và không tích lượt. Tạm dừng khi căn cứ đang bay, không cấp lại 3 người sau hạ cánh. Khi mất căn cứ, người còn sống về nơi an toàn, tính họ vào hạn mức chung. Tự tìm mỏ phụ đã chiếm, còn trữ lượng, có đường an toàn, tối đa 3 người kể cả đang tới. Dưới 35 ô có quái thì dừng, trong 25 ô hoặc mất mỏ thì rút, an toàn 10 giây mới quay lại. Người chơi được chỉ định hoặc sơ tán. Thợ không tự chiếm mỏ, không chiến đấu.
Giả định thử nghiệm dùng thu nhập mỏ phụ hiện có nhân (1 + 0,5 × số thợ đang khoan), áp dụng thời tiết và trữ lượng một lần. Không cộng tiền lần hai khi về nhà. Màn 4 dùng 3 ID cứu hộ riêng, không thể thay bằng thợ sinh mới. Khi gặp bộ binh ở bờ đông mới tham gia, đi theo hộ tống về bờ tây, tới vùng an toàn phía tây H21 mới tính đã cứu. Không cho thợ cứu hộ tự đi tìm mỏ. Không sản sinh thêm ID cứu hộ khi nạp mốc.

## Trí tuệ đối phương
Quái thường nhận lệnh bắt buộc cho tới khi chết, nhận lệnh mới hoặc chỉ huy bị giết. Khi đó chỉ nhóm thuộc quyền bị tê liệt 2 giây, rồi nhận chỉ huy mới hoặc dùng hành vi thường. Không áp dụng lên Boss. Riêng hai đợt AUTO của M06, phân tích 30 giây cuối đợt trước, khóa biên chế trước lúc xuất hiện, không triệu hồi bổ sung giữa trận. Dùng hàng đầu tiên phù hợp.
1. Phòng không gây ít nhất 35% tổng sát thương thực → 1 chỉ huy, 4 Cự Thạch, 28 Khuyển Thạch đánh vòng.
2. Pháo và tên lửa gây ít nhất 45% → 1 chỉ huy, 10 Vương Dực, 22 Khuyển Thạch ép pháo.
3. Ít nhất 8 lính và 60% bộ binh trong bán kính 35 ô quanh một lính → 1 chỉ huy, 4 Mẫu Bào Tử, 5 Phun Axit, 18 Bọ Mảnh đánh cụm.
4. Còn lại hoặc thiếu dữ liệu → 1 chỉ huy, 2 Cự Thạch, 20 Bọ Mảnh, 4 Vương Dực và 2 Cóc Phun đánh cánh yếu.

## Báo cáo
Kết quả cuối do game tính. Thua ưu tiên hơn thắng, chỉ mở màn sau khi thắng. Khi thắng phát +, rồi * nếu đạt phụ hoặc - nếu không, rồi !. Khi thua chỉ phát F và R. Trước câu R hiển thị mục tiêu đang dở và lý do thất bại thực từ game. Thay {rescued} bằng số ID đã bàn giao duy nhất. Hiển thị số đợt đã dọn, thương vong hai phe, số thợ cứu được nếu có, mục tiêu phụ và mốc lưu. Không tự tạo số liệu nếu chưa ghi nhận. Đếm quân chết một lần theo ID, không tính thu hồi khoang là chết. Hướng dẫn HTML cho phép tự chọn kịch bản mẫu để duyệt lời thoại.


# M01 · Chạm đất

Mỏ cuối cùng trên Trái Đất đã đóng cửa. Sau nhiều năm trôi dạt, hạm đội tìm thấy thép dưới lớp đá đen của Elysion-9.

Một căn cứ hoạt động phía sau D1, hai lượt Z và ba M-01 miễn phí. Trước đợt 5 cấp thêm hai tổ chống tăng và pháo yểm trợ tự động.

Giữ căn cứ, chiếm M1, đánh bại Boss I.

**Pháo binh** — Đây là chuyến cuối khoang đổ bộ còn đủ nhiên liệu cho một lần quay về. Tôi cần biết mỏ ấy có đáng để hạ cả đoàn xuống không.

**Bộ binh** — Cho tôi bốn người ở D1. Họ sẽ mở đường đến M1. Thợ khoan chỉ bước ra khi đèn mỏ chuyển xanh.

**Pháo binh** — Trên H1 có một vệt đen. Trông như bụi cuốn, nhưng nó đang đi ngược gió.

**Bộ binh** — Tôi sẽ đặt một tổ trên đỉnh. Nếu họ hạ ống nhòm mà không trả lời, anh cứ nhìn theo hướng súng của họ.

### 1 · Khoang đầu tiên · D1

6 Bọ Mảnh. Ba cặp bọ tiến từ phía đông bãi đáp.

- Hướng dẫn — Nhấn Z, chọn nền trống gần D1 rồi bấm trái. Khoang chạm đất sẽ mở ra bốn Xạ Thủ.
- Kiểm tra — Một tiểu đội đáp trong 18 ô quanh D1.
- Gợi ý — Bóng đỏ báo vị trí bị chắn. Chuột phải để hủy, thử lại trên đất phẳng.

### 2 · Đèn mỏ chuyển xanh · M1

8 Bọ Mảnh. Bọ tiến tới mỏ từ phía K1.

- Hướng dẫn — Giữ chuột trái kéo khung chọn lính. Bấm trái xuống đất cạnh M1. Theo dõi thợ mỏ tự ra khỏi căn cứ.
- Kiểm tra — M1 thuộc phe mình và có một M-01 làm việc đủ 5 giây.
- Gợi ý — Đưa lính vào trong 12 ô, dọn quái mặt đất quanh mỏ. Không phải mua thợ.

### 3 · Bảo vệ ca khoan · M1

6 Bọ Mảnh + 2 Khuyển Thạch. Khuyển tạt sườn sau khi bọ chạm tuyến trước.

- Hướng dẫn — Đặt lính giữa mỏ và hướng quái tới. Nếu thợ bỏ chạy, dọn sạch quanh mỏ rồi chờ 10 giây.
- Kiểm tra — Mỏ còn hoạt động sau đợt đánh.
- Gợi ý — Không kéo thợ trở lại chỗ nguy hiểm. Nếu mất mỏ, dùng bộ binh chiếm lại.

### 4 · Vệt đen phía chân trời · H1

12 Bọ Mảnh + 3 Khuyển Thạch. Ba nhóm qua K1 rồi tỏa ra. Cắt cảnh ống nhòm trước khi mở đợt.

- Hướng dẫn — Nhấn M, bấm H1 rồi Esc. Chọn hai lính trở lên và bấm lên mặt đỉnh. Giữ nhóm còn lại ở mỏ.
- Kiểm tra — Hai lính đứng trên H1 trong 5 giây.
- Gợi ý — Bấm vào đất trên đỉnh, để quân tự tìm dốc. Nhấn E nếu sương che khuất.

### 5 · Chấn động đầu tiên · H1

1 Boss I + 8 Bọ Mảnh. Bọ đi trước. Boss I đến sau 15 giây từ phía đông. Pháo của hạm đội yểm trợ trong màn học.

- Hướng dẫn — Giữ lính trên cao, tách khỏi vùng báo chiêu. Hạ bọ áp sát trước khi cùng hỏa lực yểm trợ đánh Boss.
- Kiểm tra — Boss I bị hạ và M1 được giữ hoặc chiếm lại.
- Gợi ý — Lùi khỏi vùng sáng khi Boss chuẩn bị đánh. Đặt lính dự bị ở chân dốc.

**Thua** — Căn cứ bị phá.

**Mục tiêu phụ** — Bốn Xạ Thủ đầu tiên đều sống.

**Mốc lưu** — Trước đợt 5

(+) **Bộ binh** — M1 vẫn chạy. Họ báo đã nhìn rõ thứ tràn qua khe đá. Mỗi chấm đen là một con bọ.

(*) **Pháo binh** — Cả bốn tín hiệu từ khoang đầu còn sáng. Tôi vừa nhận thêm một tín hiệu thứ năm, từ một xác tàu phía đông.

(-) **Pháo binh** — Ghi lại người mất liên lạc. Hãy kiểm tra tín hiệu phía đông trước khi gọi thêm quân xuống.

(!) **Bộ binh** — Ba tiếng gõ, nghỉ một nhịp, rồi lặp lại. Trên danh sách đổ bộ của tôi không có con tàu đó.

(F) **Bộ binh** — Tôi đã để đường từ mỏ về bãi đáp trống quá lâu.

(R) **Pháo binh** — Lần tới để một tổ giữ chân dốc. Đừng cho thợ chạy ngay sau mũi tiến công.



# M02 · Tín hiệu cuối

Phù hiệu trên xác tàu giống hệt phù hiệu của đoàn đổ bộ. Một đèn báo nhỏ vẫn chớp phía dưới thân tàu.

Một căn cứ, hai đội Xạ Thủ, một suất B và hai Lính Chống Tăng đã triển khai. Chỉ N3 hoạt động.

Lấy hộp đen, phá N3, hạ Boss I, giữ bờ đông L7.

**Bộ binh** — Tôi đã đọc được số hiệu. Tàu trinh sát không người lái, rời Trái Đất trước chúng ta 47 năm.

**Pháo binh** — Tôi có tọa độ ổ N3. Một loạt đạn sẽ dọn sạch cả sườn phía nam.

**Bộ binh** — Khoan. Hộp đen nằm ngay dưới thân tàu. Cho người của tôi ba giây cạnh chiếc đèn.

**Pháo binh** — Được. Lấy xong thì đánh dấu ổ. Tôi sẽ giữ bờ tây cho đến khi người cuối cùng qua L7.

### 1 · Tín hiệu từ tàu đắm · 61,455

10 Bọ Mảnh. Bọ vòng qua phần thân tàu bị vỡ.

- Hướng dẫn — Cho một lính đi vòng đến đèn ở mép nam X1, đứng lại 3 giây.
- Kiểm tra — Nhặt hộp đen trong vòng 9 ô quanh đèn.
- Gợi ý — Không thể đứng trong thân tàu. Đi về phía nam của xác tàu.

### 2 · Tấm khiên đầu tiên · N3

8 Bọ Mảnh + 4 Khuyển Thạch. Khuyển bám theo lính đi đầu.

- Hướng dẫn — Nhấn B, thả Vệ Binh Khiên sau đội hình rồi đưa lên trước Xạ Thủ.
- Kiểm tra — Một Vệ Binh Khiên chặn địch trong khi Xạ Thủ còn sống.
- Gợi ý — Không thả sát N3. Chọn bãi xanh rồi đi bộ tới.

### 3 · Khoét giáp · N3

1 Cự Thạch + 10 Bọ Mảnh. Cự Thạch tiến trước, bọ bám sau.

- Hướng dẫn — Nhấn C để gọi Lính Chống Tăng. Đặt họ sau khiên và giữ Cự Thạch trong tầm.
- Kiểm tra — Hạ Cự Thạch.
- Gợi ý — Nếu bọ chạm được tuyến sau, cho khiên lùi ngang để chặn.

### 4 · Dập nguồn tiếp viện · N3

12 Bọ Mảnh + 4 Khuyển Thạch. N3 có quân giữ ổ. Những ổ khác tạm ngủ.

- Hướng dẫn — Đưa hỏa lực tới gần N3 để tự bắn. Giữ lối về xác tàu.
- Kiểm tra — N3 đã bị phá.
- Gợi ý — Đưa quân vào tầm từ đất trống, tránh để thân tàu che đường đạn.

### 5 · Giữ bờ tây · L7

1 Boss I + 10 Khuyển Thạch. Boss I tiếp cận từ bờ đông, khuyển vòng qua mép cầu.

- Hướng dẫn — Đặt Vệ Binh Khiên phía trước, chia Lính Chống Tăng thành hai nhóm tránh cùng trúng chiêu.
- Kiểm tra — Boss I bị hạ.
- Gợi ý — Nếu bị đẩy lùi, tập hợp ở bờ tây. Chưa cần vượt cầu.

### 6 · Qua sông lửa · L7

12 Bọ Mảnh + 2 Cóc Phun. Cóc Phun giữ phía đông, bọ băng cầu.

- Hướng dẫn — Để một nhóm bắn yểm trợ. Chọn nhóm khiên và bấm vào đất trống sau cầu L7.
- Kiểm tra — Một quân bộ vượt L7 từ tây sang đông.
- Gợi ý — Điểm đến phải nằm sau cầu. Nếu đường đông, đi theo từng nhóm nhỏ.

### 7 · Bên kia cầu · 153,402

16 Bọ Mảnh + 6 Khuyển Thạch. Hai mũi ép đầu cầu cách nhau 12 giây.

- Hướng dẫn — Cho nhóm còn lại qua, chốt bãi ngay phía đông. Dữ liệu cần 8 giây để truyền.
- Kiểm tra — Hai lính sống ở bờ đông trong 12 ô quanh bãi đủ 8 giây.
- Gợi ý — Nếu quân bị đẩy ra ngoài vòng, tập hợp lại. Tiến độ chỉ chạy khi có đủ hai người.

**Thua** — Mất căn cứ hoặc không thể bổ sung bất kỳ bộ binh nào để vượt cầu.

**Mục tiêu phụ** — Hai Lính Chống Tăng ban đầu sống sót.

**Mốc lưu** — Sau khi hạ N3 và sau đợt 5

(+) **Pháo binh** — Dữ liệu đã qua cầu. Đoạn cuối được ghi sau khi con tàu cạn pin mười một ngày.

(*) **Bộ binh** — Cả hai tổ chống tăng đã sang bờ. Một người trong số họ nhận ra tiếng máy khoan trong băng.

(-) **Bộ binh** — Tôi đã gom được phần còn lại của đội bên bờ đông. Mở đoạn băng lên.

(!) **Pháo binh** — Cứ mỗi lần mũi khoan dừng, dưới đất lại vang lên ba tiếng. Bản ghi chỉ về khu rừng trước mặt.

(F) **Pháo binh** — Đầu cầu không còn đủ người để giữ thiết bị truyền tin.

(R) **Bộ binh** — Lần tới cho khiên qua trước. Đội bắn yểm trợ chỉ rời bờ tây khi đã có chỗ đứng bên kia.



# M03 · Mất liên lạc

Đội khảo sát tiến vào rừng. Tín hiệu của họ biến mất sau các cụm tinh thể, trong khi mỏ thép hậu phương chỉ còn đủ cho một ca khoan.

Căn cứ thép gần cạn, trinh sát, tám Xạ Thủ, hai Lính Chống Tăng, hai suất xây Trạm Quan Sát. Mỏ cạn sau khi trạm đầu tiên hoạt động.

Đưa căn cứ tới Q1T, khai thác thép, duy trì trạm H15 và hạ Boss I.

**Pháo binh** — Pháo của tôi đủ tầm tới khe đá. Nhưng màn hình không hiện một mục tiêu nào.

**Bộ binh** — Tín hiệu trinh sát mất ở K13. Tôi sẽ đưa người qua khe, rồi dựng trạm trên H15.

**Pháo binh** — Còn mỏ thép? Đèn dự trữ đã đỏ.

**Bộ binh** — Khi trạm hoạt động, anh cho căn cứ bay tới Q1T. Tôi muốn lính tới bãi đáp trước cả thợ mỏ.

### 1 · Bước vào rừng · K13

10 Bọ Mảnh. Bọ ẩn sau hai mép khe.

- Hướng dẫn — Đưa trinh sát tới K13. Quan sát tầm nhìn thu hẹp giữa tinh thể.
- Kiểm tra — Có một lính tới cách K13 tối đa 16 ô.
- Gợi ý — Rừng giảm 30% tầm nhìn. E làm mỏng sương hiển thị, không tăng tầm nhìn thật.

### 2 · Dựng mắt quan sát · H15

12 Bọ Mảnh + 4 Khuyển Thạch. Khuyển vòng sau dốc.

- Hướng dẫn — Chiếm H15, nhấn 4 đặt Trạm Quan Sát trên nền trống.
- Kiểm tra — Trạm hoạt động trong 30 ô quanh H15.
- Gợi ý — Tránh cụm tinh thể và mép dốc. Nếu mất trạm, dùng suất xây lại.

### 3 · Bảo vệ trạm · H15

3 Cóc Phun + 12 Bọ Mảnh. Cóc bắn vào nhóm quân dày nhất quanh trạm.

- Hướng dẫn — Tách đội khỏi vùng axit. Cho một nhóm vòng qua khe để áp sát Cóc Phun.
- Kiểm tra — Hạ cả ba Cóc Phun và có trạm hoạt động.
- Gợi ý — Bấm đất ngoài vòng báo đạn ngay khi nó hiện ra.

### 4 · Mỏ cạn · Q1T

16 Bọ Mảnh + 4 Khuyển Thạch. Địch đi vòng tới bãi khai thác mới.

- Hướng dẫn — Khi mỏ thép cũ cạn, bấm chỉ báo phóng căn cứ thép, chọn Q1T. Cho quân bảo vệ bãi đáp.
- Kiểm tra — Căn cứ đáp tại Q1T và thu được thép.
- Gợi ý — Chọn đúng mỏ thép. Không nhầm M-01 chạy bộ với căn cứ đang bay.

### 5 · Giữ bãi đáp · Q1T

1 Boss I + 2 Cự Thạch. Boss I đi giữa, Cự Thạch ép hai bên.

- Hướng dẫn — Tập trung hỏa lực chống tăng. Giữ một đội ở sườn trạm.
- Kiểm tra — Boss I bị hạ và căn cứ thép an toàn.
- Gợi ý — Khi Boss báo chiêu, tách hai nhóm sang hai phía thay vì lùi cùng hướng.

### 6 · Ca khoan mới · M10

8 Khuyển Thạch + 12 Bọ Mảnh. Địch tìm cách chặn đường tới mỏ phụ.

- Hướng dẫn — Dùng quân chiếm M10 nếu an toàn. Theo dõi thợ tìm mỏ còn chỗ sau khi căn cứ đáp.
- Kiểm tra — Dọn đợt. M10 là bài tập tùy chọn.
- Gợi ý — Khi đường tới mỏ nguy hiểm, ưu tiên giữ căn cứ. Không cần ép thợ ra ngoài.

### 7 · Mất tầm nhìn · H15

18 Bọ Mảnh + 4 Cóc Phun. Sương dày. Hai nhóm đánh quanh trạm.

- Hướng dẫn — Mở bản đồ M để kiểm tra hai hướng. Bật E để đọc mặt đất khi điều quân.
- Kiểm tra — Trạm H15 đang hoạt động.
- Gợi ý — Nếu trạm bị phá, xây lại trước khi rời khu vực. Không phải tìm quái bằng cách tắt sương.

### 8 · Đòn nghi binh · Q1T

2 Cự Thạch + 10 Khuyển Thạch. Cự Thạch xuất hiện gần trạm, khuyển tới mỏ sau 12 giây.

- Hướng dẫn — Giữ Lính Chống Tăng bên trạm, điều dự bị về Q1T.
- Kiểm tra — Căn cứ thép sống sót.
- Gợi ý — Đừng kéo toàn bộ lực lượng về H15.

### 9 · Giải mã nhịp gõ · Q1T

20 Bọ Mảnh + 4 Cóc Phun + 2 Cự Thạch. Ba nhóm lần lượt đánh khe, trạm và mỏ.

- Hướng dẫn — Tự bố trí hai tuyến. Giữ đường truyền giữa trạm và mỏ đến cuối trận.
- Kiểm tra — Trạm H15 hoạt động và Q1T có căn cứ thép còn sống.
- Gợi ý — Chỉ cần giữ cả hai điểm ở cuối đợt. Có thể xây lại trạm.

**Thua** — Căn cứ thép bị phá. Căn cứ đang bay vẫn được tính là còn sống.

**Mục tiêu phụ** — Trạm đầu tiên không bị phá.

**Mốc lưu** — Sau đợt 4 và đợt 7

(+) **Bộ binh** — Máy khoan đã chạy lại. Trạm thu được tiếng gõ ở hai đầu khu rừng cùng một lúc.

(*) **Pháo binh** — Trạm đầu tiên ghi liên tục từ khi dựng. Tôi đối được thời điểm của cả ba xung.

(-) **Pháo binh** — Ta mất một đoạn ghi khi đổi trạm. Chừng này vẫn đủ để xác định hướng phát.

(!) **Bộ binh** — Phía bên kia sông lửa. Ba đèn cứu hộ vừa bật lên ở đó.

(F) **Bộ binh** — Đoàn khảo sát mất liên lạc giữa lúc căn cứ chuyển đi.

(R) **Pháo binh** — Hãy giữ quân ở cả H15 và bãi đáp Q1T. Trạm phải thấy được địch thì pháo mới giúp được họ.



# M04 · Cầu lửa

Ba người thợ bị kẹt bên kia sông. Nhiệt độ tăng dần và tín hiệu cứu hộ yếu đi sau mỗi nhịp rung.

Một căn cứ, hai lượt G, hai khiên, tám Xạ Thủ, bốn Lính Chống Tăng. Ba thợ cứu hộ có ID riêng, miễn bị nhắm tới trước khi gặp đoàn quân.

Phá N13, cứu ít nhất một thợ, giữ căn cứ và hạ Boss I, II.

**Bộ binh** — Tôi đếm được ba đèn trên mũ bảo hộ. Họ đang nép vào những tảng đá phía đông L16.

**Pháo binh** — Từ H21 đến ổ của chúng là 155 ô. Khẩu pháo cơ bản của tôi chỉ với tới 144.

**Bộ binh** — Anh cần đi thêm bao xa?

**Pháo binh** — Cho tôi bãi đất trước cầu. Tôi sẽ chuyển một khẩu xuống đó. Khẩu còn lại giữ đường về cho anh.

### 1 · Khẩu pháo đầu tiên · H21

10 Bọ Mảnh. Bọ xuất hiện trong tầm sau khi pháo dựng chân.

- Hướng dẫn — Nhấn G, đặt Pháo Binh lên H21. Ngừng di chuyển 2 giây và chờ bắn.
- Kiểm tra — Một khẩu triển khai trên H21 và khai hỏa hoặc hết mục tiêu thử.
- Gợi ý — Pháo cần tầm nhìn. Đưa trinh sát lên trước.

### 2 · Vùng chết · H21

10 Khuyển Thạch. Khuyển lao vào chân dốc.

- Hướng dẫn — Chặn địch bằng khiên từ xa. Pháo không bắn được mục tiêu gần hơn 20 ô.
- Kiểm tra — Dọn đợt và giữ ít nhất một khẩu pháo.
- Gợi ý — Nếu địch áp sát, dùng Xạ Thủ dọn quanh nòng.

### 3 · Chỉnh tầm · L16

14 Bọ Mảnh + 3 Cóc Phun. Cóc Phun đứng sau bờ đông.

- Hướng dẫn — Đưa trinh sát ra phía tây L16 để pháo có mục tiêu.
- Kiểm tra — Có lính quan sát bờ cầu hoặc toàn bộ Cóc Phun bị hạ.
- Gợi ý — Không đưa pháo ra sát đầu cầu.

### 4 · Đổi trận địa · 608,192

2 Cự Thạch + 12 Bọ Mảnh. Cự Thạch qua cầu trước.

- Hướng dẫn — Đưa một khẩu đến bãi đánh dấu, giữ khẩu còn lại trên cao. Dừng 2 giây.
- Kiểm tra — Pháo đứng yên trong 14 ô quanh bãi, hoặc N13 đã bị hạ từ xa.
- Gợi ý — Từ H21 tới N13 khoảng 155 ô, quá tầm gốc 144. Bãi mới cách ổ khoảng 92 ô.

### 5 · Chặn đầu cầu · L16

1 Boss I + 16 Bọ Mảnh. Boss I tiến qua L16, bọ luồn hai bên.

- Hướng dẫn — Chờ Boss rời cầu rồi giãn đội tránh chiêu. Duy trì tầm nhìn cho pháo.
- Kiểm tra — Hạ Boss I.
- Gợi ý — Đừng ra lệnh di chuyển liên tục cho khẩu đang bắn.

### 6 · Phá chốt · N13

16 Bọ Mảnh + 4 Cóc Phun. Hộ vệ ở bờ đông.

- Hướng dẫn — Giữ trinh sát sống để pháo bắn N13. Nếu đã hạ ổ, dọn quân hộ vệ.
- Kiểm tra — N13 bị phá.
- Gợi ý — Kiểm tra cả tầm nhìn và khoảng cách, sau đó dừng pháo.

### 7 · Ba đèn cứu hộ · L16

18 Khuyển Thạch. Khuyển đánh đội tiếp cận thợ mỏ.

- Hướng dẫn — Đưa một nhóm bộ binh qua L16. Tiếp cận ba M-01 có đèn vàng bên bờ đông.
- Kiểm tra — Một lính đến điểm hẹn phía đông, kích hoạt nhóm cứu hộ.
- Gợi ý — M-01 cứu hộ có dấu vàng. Thợ tự sinh ở căn cứ không thay thế được họ.

### 8 · Hành lang rút lui · L16

16 Bọ Mảnh + 2 Cự Thạch. Cự Thạch giữ đầu cầu, bọ đuổi người rút.

- Hướng dẫn — Dẫn nhóm thợ qua L16 về bờ tây. Chia quân giữ trước và sau đoàn.
- Kiểm tra — Ít nhất một thợ cứu hộ tới bờ tây.
- Gợi ý — Dọn sạch hai đầu cầu. Nếu ba thợ đều mất, nạp lại trước khi gặp họ.

### 9 · Thu hồi đội hình · H21

12 Khuyển Thạch + 3 Cóc Phun. Cóc dồn đạn vào bãi tập kết.

- Hướng dẫn — Hộ tống thợ về khu an toàn phía tây H21. Đưa pháo lên vị trí có người che chắn.
- Kiểm tra — Có ít nhất một thợ được bàn giao an toàn.
- Gợi ý — Thợ đã bàn giao rời chiến trường. Không tính họ vào số tử trận.

### 10 · Bức tường sống · H21

1 Boss II + 2 Cự Thạch + 1 Chỉ huy bầy đàn + 12 Bọ Mảnh. Boss II và chỉ huy bầy đàn đầu tiên. Chỉ huy dẫn bọ đánh pháo.

- Hướng dẫn — Dồn hỏa lực vào chỉ huy. Khi nó chết, tận dụng 2 giây nhóm dưới quyền tê liệt để đổi vị trí.
- Kiểm tra — Boss II và chỉ huy bị hạ.
- Gợi ý — Boss vẫn hoạt động. Chỉ nhóm đang nhận lệnh của chỉ huy bị tê liệt.

**Thua** — Mất căn cứ hoặc cả ba thợ cứu hộ đều chết trước khi bàn giao.

**Mục tiêu phụ** — Cứu cả ba thợ mỏ.

**Mốc lưu** — Sau đợt 5, trước khi gặp thợ và sau đợt 9

(+) **Bộ binh** — Đã điểm danh ở bờ tây. Số thợ được đưa về là {rescued} trên ba người.

(*) **Pháo binh** — Ba đèn, đủ cả ba. Chuyển họ lên tàu trước khi trời tối.

(-) **Pháo binh** — Gửi tọa độ cuối của những người chưa về cho đội tìm kiếm. Chúng ta phải rời bờ sông.

(!) **Bộ binh** — Một người mang về mảnh quặng. Khi nó rung lên, cả đàn trên vách núi đồng loạt mở cánh.

(F) **Bộ binh** — Hành lang sơ tán đã bị cắt. Tôi xin nhận lại đội hình trước khi qua cầu.

(R) **Pháo binh** — Để một khẩu ở H21. Chuyển cả hai xuống bờ sẽ bỏ trống đường rút.



# M05 · Bầu trời độc

Đàn bay ép đoàn xe về các hồ axit. Trên màn hình, đường bay của chúng đổi hướng cùng một nhịp.

Một căn cứ tại Q3N, hai lượt N, Mái Che Tổng Hợp đã xây, hai pháo, hai khiên, bốn Lính Chống Tăng và tám Xạ Thủ. T21 tùy chọn.

Giữ căn cứ Q3N qua 12 đợt, hạ Boss II và III.

**Pháo binh** — Tôi thấy xác những chiếc mũ bảo hộ ở mép hồ. Lũ bay đang dồn người xuống nước.

**Bộ binh** — H23 nhìn được cả mỏ. Anh đặt phòng không trên đỉnh là đủ chứ?

**Pháo binh** — Từ đó tới mỏ gần 130 ô. Xe của tôi chỉ bắn tới 105. Tôi cần thêm một khẩu ở bãi phía tây.

**Bộ binh** — Tôi giữ bãi cho anh. Khi chúng cụp cánh, lính của tôi sẽ tách sang hai bên.

### 1 · Cánh đầu tiên · H23

4 Phun Axit. Phun Axit tiến vào tầm từ phía bắc.

- Hướng dẫn — Nhấn N, triển khai Pháo Phòng Không ở H23 rồi dừng xe.
- Kiểm tra — Có pháo phòng không trên H23 và đã bắn hoặc hết mục tiêu bay.
- Gợi ý — Xe phải dừng. Nòng hướng lên trời, không bắn quái đất.

### 2 · Khoảng trống trên trời · 377,250

6 Phun Axit. Tốp thứ hai bay tới Q3N ngoài vùng che của H23.

- Hướng dẫn — Đặt khẩu thứ hai ở bãi phía tây mỏ và để nó đứng yên.
- Kiểm tra — Pháo dừng trong 18 ô quanh bãi, Q3N nằm trong tầm.
- Gợi ý — H23 cách mỏ khoảng 130 ô. Tầm phòng không 105, bãi mới cách mỏ khoảng 47 ô.

### 3 · Đòn bổ nhào · Q3N

6 Vương Dực. Vương Dực chọn quân lẻ.

- Hướng dẫn — Đưa lính về vùng phòng không, né sang bên lúc quái mở càng.
- Kiểm tra — Hạ sáu Vương Dực.
- Gợi ý — Cú kẹp chạm ở giây 0,70. Ra khỏi tầm trước khi càng khép.

### 4 · Ba vòng tròn · Q3N

3 Mẫu Bào Tử + 4 Phun Axit. Bào tử rơi ba lần cách nhau 0,25 giây.

- Hướng dẫn — Tách nhóm sang hai bên khi vòng đầu hiện ra. Chừa khoảng trống quanh mỏ.
- Kiểm tra — Dọn cả hai tốp.
- Gợi ý — Đừng chạy dọc hàng vòng cảnh báo. Đổi hướng ngang.

### 5 · Giáp dưới cánh · H23

1 Boss II + 6 Vương Dực. Boss II dưới đất, Vương Dực trên cao.

- Hướng dẫn — Giữ pháo phòng không đứng yên. Cho Lính Chống Tăng tập trung vào Boss.
- Kiểm tra — Hạ Boss II.
- Gợi ý — Không kéo xe phòng không theo Boss.

### 6 · Mưa axit · Q3N

14 Bọ Mảnh + 4 Phun Axit. Mưa axit bắt đầu sau cảnh báo 15 giây.

- Hướng dẫn — Đưa lính vào vùng Mái Che Tổng Hợp đã dựng sẵn. Theo dõi biểu tượng bảo vệ.
- Kiểm tra — Dọn đợt, giữ căn cứ mỏ.
- Gợi ý — Sử dụng mái che có sẵn. Không cần nghiên cứu trong lúc mưa.

### 7 · Tuyến đường khô · H23

18 Khuyển Thạch + 2 Cóc Phun. Khuyển đẩy bộ binh ra mép nước.

- Hướng dẫn — Đi theo nền đá đến H23. Chỉ vùng nước thật trên lưới mới gây sát thương.
- Kiểm tra — Có ít nhất một lính trên cao điểm sau đợt.
- Gợi ý — Lòng sâu không đi qua được. Axit nông lấy 3% máu tối đa mỗi giây.

### 8 · Giành lại bầu trời · Q3N

4 Mẫu Bào Tử + 8 Vương Dực. Hai hướng bay đánh lệch nhau 10 giây.

- Hướng dẫn — Nếu có T21, dùng nó đánh tốp bay sau. Nếu không, đặt phòng không thành hai lớp.
- Kiểm tra — Không còn quái bay.
- Gợi ý — T07 chỉ bắn mặt đất. Không dùng T07 để chặn đàn bay.

### 9 · Gọng kìm · 377,250

3 Cự Thạch + 5 Phun Axit + 16 Bọ Mảnh. Cự Thạch nhắm pháo phòng không, Phun Axit theo sau.

- Hướng dẫn — Giữ một khiên và tổ chống tăng bên khẩu thứ hai.
- Kiểm tra — Có phòng không che Q3N khi hết đợt.
- Gợi ý — Xe bị mất có thể thay thế. Đừng bỏ trống bãi quá lâu.

### 10 · Người ra lệnh · Q3N

1 Boss III + 1 Chỉ huy bầy đàn + 20 Bọ Mảnh + 4 Vương Dực. Chỉ huy dẫn bọ đánh lạc hướng. Boss III vào sau 20 giây.

- Hướng dẫn — Diệt chỉ huy trước khi bầy chạm tuyến sau. Tranh thủ 2 giây để giải vây.
- Kiểm tra — Hạ Boss III và chỉ huy.
- Gợi ý — Kéo quân bị bao vây ra trong lúc nhóm bọ đứng yên.

### 11 · Đổi mục tiêu · H23

1 Chỉ huy bầy đàn + 6 Vương Dực + 3 Mẫu Bào Tử + 14 Khuyển Thạch. Chỉ huy ưu tiên khẩu pháo tách đội.

- Hướng dẫn — Đánh chặn đàn bay, giữ một tổ cơ động để cứu pháo.
- Kiểm tra — Hạ chỉ huy và hộ vệ.
- Gợi ý — Đội nào không thuộc chỉ huy vừa chết vẫn chiến đấu.

### 12 · Ba nguồn tín hiệu · Q3N

4 Mẫu Bào Tử + 6 Phun Axit + 2 Cự Thạch + 1 Chỉ huy bầy đàn. Đợt hỗn hợp ép ba hướng quanh mỏ.

- Hướng dẫn — Tự bố trí hỏa lực theo cả hai tầng. Giữ mỏ đến lúc giải mã xong.
- Kiểm tra — Căn cứ Nguyên Tinh sống và khu vực sạch quái.
- Gợi ý — Nếu cần nhường H23, ưu tiên rút lực lượng về mỏ.

**Thua** — Q3N bị phá.

**Mục tiêu phụ** — Hai khẩu phòng không triển khai đầu tiên còn sống.

**Mốc lưu** — Sau đợt 5 và sau đợt 10

(+) **Pháo binh** — Q3N vẫn phát tín hiệu. Khi con chỉ huy ngã, một phần đàn bọ đứng yên đúng hai giây.

(*) **Bộ binh** — Cả hai khẩu đầu tiên đều trở về. Bản ghi từ hai vị trí cho ta một góc giao rất rõ.

(-) **Bộ binh** — Tôi đã cho nhặt bộ nhớ của khẩu bị hạ. Các đợt đổi hướng đều trùng với tín hiệu trong quặng.

(!) **Pháo binh** — Có ba nguồn phát. Cho tôi bản đồ các cửa hang phía đông.

(F) **Pháo binh** — Một khoảng trống trong lưới phòng không là đủ để đàn bay lọt qua.

(R) **Bộ binh** — Tôi sẽ giữ đội dự bị cạnh Q3N. Anh cho xe dừng trước khi đàn tới.



# M06 · Miệng vực

Chuyến tàu chở quặng cuối cùng đang nạp động cơ. Phía đông bãi phóng, ba cửa hang thay nhau phát tín hiệu.

Chọn Tướng Pháo binh hoặc Tướng Bộ binh. Một căn cứ bãi phóng, hai đội bộ binh, pháo, phòng không, dự bị và một tổ SM chính quy. Không bắt buộc Titan hay phi cơ.

Qua L22, giữ H29, phá ba ổ, hạ ba Boss của màn và giữ bãi phóng đến khi hoàn tất đợt 15.

**Bộ binh** — Tàu cần một phút để thoát khỏi tầm đàn bay. Nếu rút hết quân bây giờ, chúng sẽ tới bãi trước.

**Pháo binh** — Ba cửa hang. Anh muốn tôi tập trung hỏa lực vào cửa nào?

**Bộ binh** — Cửa nào cũng được, miễn là ta vẫn còn người ở cầu. Để một đội ở lại với tôi.

**Pháo binh** — Tôi giao quyền điều động cho anh nếu anh dẫn đầu. Nếu tôi chỉ huy, hãy giữ tầm nhìn cho pháo. Chuyến này chỉ có một người phát lệnh.

### 1 · Chọn người chỉ huy · L22

20 Bọ Mảnh + 4 Khuyển Thạch. Bọ chắn bờ đông.

- Hướng dẫn — Chọn một trong hai tướng trước trận. Dùng bộ binh qua L22, giữ lại quân ở bãi phóng.
- Kiểm tra — Có lính bộ vượt L22 từ tây sang đông.
- Gợi ý — Cả hai tướng xuất hiện trong hội thoại. Chỉ một người cấp nội tại và kỹ năng.

### 2 · Giữ bàn đạp · H29

3 Cự Thạch + 16 Bọ Mảnh. Cự Thạch tiến từ bắc xuống.

- Hướng dẫn — Đưa quân lên H29 và giữ trong 10 giây.
- Kiểm tra — Ít nhất một lính giữ đỉnh đủ thời gian.
- Gợi ý — Dùng khiên chắn dốc, cho hỏa lực đứng lùi.

### 3 · Mệnh lệnh đặc biệt · H29

24 Bọ Mảnh + 5 Cóc Phun. Địch tụ ở lối ra khỏi khe.

- Hướng dẫn — Nhấn F. Tướng Pháo binh pháo kích hộ vệ. Tướng Bộ binh thả Mưa Thép ở bãi trống hợp lệ.
- Kiểm tra — Dùng chiêu hợp lệ hoặc dọn đợt mà không cần chiêu.
- Gợi ý — Mưa Thép thêm 20 bộ binh và hai tổ SM ngoài giới hạn 200. Không thả quá gần ổ.

### 4 · Bảo vệ đường về · L22

16 Khuyển Thạch + 6 Vương Dực. Địch vòng xe phòng không về cầu.

- Hướng dẫn — Đưa dự bị tới L22. Không rút toàn bộ quân đang giữ đỉnh.
- Kiểm tra — Bãi phóng còn hoạt động.
- Gợi ý — Dùng M chuyển góc nhìn nhanh giữa cầu và bãi.

### 5 · Phá vòng vây · H29

1 Boss II + 3 Cự Thạch + 6 Phun Axit. Boss II ép trung lộ, Phun Axit vào hai sườn.

- Hướng dẫn — Tách hỏa lực chống đất và chống bay. Canh vùng chết của pháo.
- Kiểm tra — Hạ Boss II.
- Gợi ý — Không tính sát thương va chạm khoang lên Boss.

### 6 · Ba cánh cửa · N19

22 Bọ Mảnh + 4 Cóc Phun. Mở đồng thời ba ổ. Hộ vệ bảo vệ cửa người chơi tiếp cận đầu tiên.

- Hướng dẫn — Chọn N19 phía bắc, N20 phía đông hoặc N21 phía nam. Mốc chỉ là gợi ý.
- Kiểm tra — Dọn quân hộ vệ. Có thể phá bất kỳ ổ nào từ đây.
- Gợi ý — Không cần đánh N19 trước. Kiểm tra mỏ và đường rút trước khi tiến.

### 7 · Mũi đánh thứ nhất · N21

18 Khuyển Thạch + 3 Cự Thạch. Khuyển vòng ra sau đoàn tiến công.

- Hướng dẫn — Phá một ổ bất kỳ và giữ quân dự bị gần cầu.
- Kiểm tra — Tổng số ổ đã phá đạt ít nhất một.
- Gợi ý — Ổ bị hạ ở đợt 6 vẫn được tính.

### 8 · Bẻ gãy phản kích · N20

8 Vương Dực + 4 Mẫu Bào Tử. Đàn bay tìm tuyến pháo.

- Hướng dẫn — Kéo phòng không đi sau đội tiến công. Dừng xe khi tiếp địch.
- Kiểm tra — Dọn hết đàn bay.
- Gợi ý — Nếu không có không quân, dùng hai cụm xe phòng không hỗ trợ nhau.

### 9 · Mũi đánh thứ hai · N21

4 Cự Thạch + 18 Bọ Mảnh. Bọ giữ chân lực lượng chính, Cự Thạch đánh bãi.

- Hướng dẫn — Đánh ổ thứ hai. Điều dự bị chặn Cự Thạch.
- Kiểm tra — Tổng số ổ đã phá đạt ít nhất hai.
- Gợi ý — Bất kỳ hai ổ nào cũng hợp lệ.

### 10 · Tín hiệu đổi nhịp · H29

1 Boss III + 1 Chỉ huy bầy đàn + 6 Phun Axit + 12 Khuyển Thạch. Boss III đến cùng một chỉ huy. Ghi nhận cách bố trí hỏa lực.

- Hướng dẫn — Đánh chỉ huy để mở lối rút rồi dồn hỏa lực vào Boss.
- Kiểm tra — Hạ cả Boss III và chỉ huy.
- Gợi ý — Đợt kế tiếp phản ứng với cách bạn vừa đánh. Thay đổi vị trí trước khi nó tới.

### 11 · Địch đã học · H29

AUTO · Theo đội hình trước. Chốt thành phần dựa trên 30 giây cuối đợt 10.

- Hướng dẫn — Xem dấu hiệu trinh sát. Bổ sung loại quân còn thiếu trước khi đợt mới xuất hiện.
- Kiểm tra — Dọn nhóm thích nghi thứ nhất.
- Gợi ý — Bầy địch chỉ đổi thành phần giữa các đợt. Có thể đổi đội hình sau khi chúng chốt quân.

### 12 · Cửa cuối cùng · N20

1 Chỉ huy bầy đàn + 6 Cóc Phun + 20 Bọ Mảnh. Hộ vệ tràn từ rìa đông nếu ba cửa đã tắt.

- Hướng dẫn — Phá ổ còn lại rồi tập hợp theo hướng bãi phóng.
- Kiểm tra — Cả N19, N20 và N21 đều đã mất.
- Gợi ý — Mở bản đồ kiểm tra ba cờ mục tiêu, không cần quay lại ổ đã phá.

### 13 · Đường rút · L22

AUTO · Theo đội hình trước. Chốt đội hình từ cuối đợt 12. Đánh vào cánh ít hỏa lực.

- Hướng dẫn — Vừa rút vừa bọc hậu. Dùng kỹ năng nếu đã hồi.
- Kiểm tra — Dọn nhóm thích nghi thứ hai.
- Gợi ý — Không cần tiêu diệt quái đúng vị trí đánh dấu.

### 14 · Khoảng trời cuối · H29

2 Chỉ huy bầy đàn + 8 Vương Dực + 3 Mẫu Bào Tử + 18 Bọ Mảnh. Hai chỉ huy chia đàn đánh từ hai hướng.

- Hướng dẫn — Gọi lực lượng về giữ bãi. Chia nhóm đánh hai chỉ huy.
- Kiểm tra — Hai chỉ huy đều bị hạ, bãi phóng còn sống.
- Gợi ý — Hạ một chỉ huy chỉ làm tê liệt quân của nó.

### 15 · Ba nhịp đáp lại · L22

1 Boss IV + 2 Chỉ huy bầy đàn + 24 Bọ Mảnh + 4 Mẫu Bào Tử. Boss IV vào từ rìa đông. Hai nhóm hộ vệ nhắm bãi phóng. Đếm 60 giây từ lúc Boss xuất hiện.

- Hướng dẫn — Giữ bãi phóng, hạ Boss IV và dọn hộ vệ. Không đuổi bọ quá xa.
- Kiểm tra — Hết 60 giây, Boss IV chết và không còn quân đợt 15.
- Gợi ý — Nếu hết giờ mà Boss còn sống, tiếp tục phòng thủ. Không tự kết thúc trận.

**Thua** — Căn cứ bãi phóng bị phá trước khi hoàn thành nhiệm vụ.

**Mục tiêu phụ** — Giữ ít nhất một thành viên tổ SM chính quy ban đầu.

**Mốc lưu** — Sau đợt 5, 10, 12 và 14

(+) **Pháo binh** — Cả ba nguồn dưới đất đã im. Tàu vượt tầng mây rồi.

(*) **Bộ binh** — Tôi còn nghe được tín hiệu từ tổ SM đầu tiên. Cho họ lên chuyến thu hồi.

(-) **Bộ binh** — Tổ SM đầu tiên không còn ai trả lời. Ghi lại vị trí họ giữ đến phút cuối.

(!) **Pháo binh** — Đợi đã. Trong khoang hàng vừa có ba tiếng gõ. Và máy thu vừa bắt được ba tiếng đáp lại… từ hướng Trái Đất.

(F) **Pháo binh** — Bãi phóng đã mất. Tôi đã để hỏa lực đi quá xa khỏi con tàu.

(R) **Bộ binh** — Giữ lại một đội phía sau L22. Đừng để thứ chúng ta đuổi theo quyết định nơi ta phải phòng thủ.

