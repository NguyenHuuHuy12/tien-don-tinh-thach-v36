# Danh sách công việc

Cập nhật: 26/12/2026. Yêu cầu gốc: bản giao việc lớn "ELYSION-9" (phần I–XII), cộng bốn yêu cầu ngày 24/12: tối ưu nhưng giữ nguyên chất lượng hình (08:34); Siêu Căn Cứ, thợ mỏ, quái săn thợ (12:52); nhà đủ to và Nhà Máy Lắp Ráp Titan (13:33); lối chơi bảo vệ thợ và mỏ, bỏ phần bay đi (19:08).
Ký hiệu: [x] xong và đã chạy kiểm chứng · [~] đang làm · [ ] chưa làm.

## Tính năng
- [x] Máy bay T07, T21 to gấp 3 (phần V)
- [x] Khung Chương 2: đổi thế giới, ra quân theo nhóm, đích riêng, bầy đã học, bộ đàm, báo cáo bằng số liệu thật
- [x] Sáu bản đồ mới (5400 × 600 ô), ảnh thẻ, ảnh hologram, bản đồ nhỏ
- [x] Sáu màn M07–M12, 64 đợt, lời thoại trước, trong và sau trận
- [x] Cân bằng sáu màn bằng người chơi giả (bình thường và người mới)
- [x] Đi hết Chương 2 qua giao diện thật: thoại, thẻ nhiệm vụ, chỉ dẫn, thắng, thua, chơi lại, mốc lưu, màn kế, về sảnh

## Yêu cầu 26/12, 22:47: thay năm loại lính bằng mô hình 3D mới (V48)

- [x] Gắn khớp cho bốn mô hình người, đặt vũ khí vào tay cả năm loại.
- [x] Động tác đứng, đi, chạy, ngắm, bắn, nạp đạn, sửa chữa; đầu nòng và hiệu ứng theo vũ khí mới.
- [x] Tám mức chi tiết, một bộ ảnh chung cho cả năm loại.
- [ ] Chủ dự án xem và chốt: tư thế, màu, Bắn Tỉa dùng chung thân với Xạ Thủ.
- [ ] `models/unit-models.js` còn mã tạo dáng của năm mô hình cũ, không chạy nữa vì dữ liệu đã gỡ; dọn khi có dịp sửa tệp đó.

## Yêu cầu 26/12, 21:05: lính và siêu chiến binh di chuyển như video mẫu (V47)

- [x] Dáng đi, chạy, dừng, xoay người kiểu giáp nặng cho bốn loại lính và Pháo Thủ Nặng.
- [x] Áp cho Praetor, Inferno, ATLAS; giữ nguyên đòn đánh.
- [x] Bài kiểm riêng `buoc_chan.py`; kết quả trận giống hệt V46.
- [ ] Chủ dự án xem và chốt độ nặng, độ đổ người.

## Yêu cầu 26/12, 17:21: thẻ chỉ có lợi, thả đủ tổ, giá 1,5 lần (V46)

- [x] Bỏ phần hại của ba thẻ giữa các đợt.
- [x] Mỗi lần thả bộ binh ra đủ một tổ, giá bằng 1,5 lần giá thẻ cũ.
- [x] Tự bù quân, kế hoạch, hướng dẫn tân thủ, chiến dịch và nút thả quân theo số người mới.
- [ ] Chủ dự án chơi thử, chốt giá và độ khó.

## Yêu cầu 26/12, 09:06: lô cốt và tường phòng thủ (V45)

- [x] Xây tường bằng một vạch kéo; tường chặn quái đi bộ, không chặn quái bay.
- [x] Quái đi vòng khi còn lối, phá khi bị bịt kín.
- [x] Lô Cốt có súng máy, bộ binh vào trong bắn ra.
- [x] Thợ Sửa vá tường và Lô Cốt.
- [ ] Chủ dự án chơi thử, chốt máu tường, giá, số đoạn tối đa.

## Yêu cầu 26/12, 07:11: thay bản đồ bằng 20 bản đồ mới (V44)

- [x] Thay chiến trường của Thử thách và Phòng thử bằng 20 bản đồ (V01–V10, L01–L10).
- [x] Vào trận bốc ngẫu nhiên, hoặc chọn trước ở ô BẢN ĐỒ.
- [x] Đưa luật cửa quái và phục kích của bản thiết kế vào trận.
- [ ] Chủ dự án chơi thử, xác nhận cách hiểu "20 map" và độ khó.

## Yêu cầu 26/12, 00:05 – 00:26: tổ đội, lên cấp, thẻ chọn, AI, học thuyết (V43)
- [x] Bộ binh đi theo tổ, chọn và ra lệnh theo tổ, tự ghép với tổ cùng loại, giữ cấp
- [x] Năm cấp cho mọi binh chủng trừ Titan
- [x] Xóa Vệ Binh Khiên, Xe Tăng thay vai tuyến đầu, Mưa Thép thả 4 Chống Tăng thay khiên
- [x] AI cho từng binh chủng; quân yếu tự rút về chữa, tắt được từng tổ
- [x] Thẻ chọn 1 trong 3 giữa các đợt
- [x] Tướng Pháo binh thay người hướng dẫn tân thủ
- [x] Phong cách chỉ huy mới cho tám chỉ huy bầy, ba quái bay vào học thuyết
- [x] Tự rà lỗi và tối ưu
- [ ] Chủ dự án chơi thử, chốt các con số ở `src/config/squads-config.js`

## Yêu cầu 25/12, 22:14: fps quá thấp trên Intel UHD (V42.5)
- [x] Dựng lại đúng cảnh trong ảnh, tìm phần nặng nhất
- [x] Camera đứng yên: đất, đá chỉ vẽ một lần, hình trùng với vẽ thẳng
- [x] Camera đang kéo: bớt phần tính thừa
- [ ] Số đo trên máy của chủ dự án, cả lúc đứng yên lẫn lúc kéo (chụp bảng ⚙)
- [ ] Nếu lúc kéo vẫn chậm: hỏi chủ dự án trước khi giảm bất cứ thứ gì của hình

## Yêu cầu 25/12, 18:22 – 19:10: FPS, lỗi hình, lối qua dung nham (V42.4)
- [x] Tìm và sửa nguyên nhân chính làm tụt FPS khi kéo camera
- [x] Giảm tải đợt hai, hình giữ nguyên
- [x] Sửa T-35 mất thân; soi ảnh mọi loại quân, quái, công trình và sửa lỗi viền
- [x] Thay cầu đá bằng lối đất trên vực dung nham, cả hai chương
- [x] Số đo FPS trên máy của chủ dự án: 13 FPS, card 79 ms
- [ ] Chủ dự án xem và chốt

## Yêu cầu 25/12, 17:01: quân và quái phản ánh độ dốc, cao điểm rõ hơn (V42.2)
- [x] Đo: dốc lên cao điểm khoảng 28°, chân quân đúng độ cao nhưng thân luôn đứng thẳng
- [x] Nghiêng theo dốc cho xe, pháo, quái, Boss, T-36; bộ binh và SM giữ thăng bằng, chân với tới đất
- [x] Lửa đầu nòng, quầng, vòng chọn theo mặt dốc
- [x] Làm rõ đỉnh, mép, vách, đường dốc ở góc phối cảnh
- [ ] Chủ dự án xem và chốt

## Yêu cầu 25/12, 16:29: đổi màu quân cho nổi hơn so với đất (V42.1)
- [x] Đo độ lệch màu giữa quân và đất, thử ba bộ màu trên ảnh trong game
- [x] Áp cho mọi loại quân và ảnh thẻ, thêm lựa chọn màu, giữ được màu gốc
- [ ] Chủ dự án xem và chốt màu

## Yêu cầu 25/12, 12:14: cân bằng T-35, sửa cú đấm plasma, sửa chân T-35, góc nhìn và chi tiết như video (V42)
- [x] Đo và sửa hồi chiêu cú đấm plasma
- [x] Đo và sửa chân giật, chân trượt, thân xoay tức thì
- [x] Cân bằng T-35, đo trước và sau trên bốn tình huống
- [x] Góc nhìn phối cảnh, thao tác chuột đúng ở góc mới, đổi về góc cũ được
- [x] Mặt đất chi tiết, bóng đổ, ánh sáng trung tính
- [x] Chạy lại toàn bộ bộ thử, thêm hai bài mới
- [ ] Đo FPS của góc mới trên card đồ họa thật (cần máy của chủ dự án)

## Yêu cầu 25/12, 07:51: sửa lỗi trắng màn hình, soát lại toàn bộ (V41.1)
- [x] Dựng lại lỗi trên V41, tìm nguyên nhân, thêm phần tự khôi phục và phần cất trận rồi tải lại
- [x] Giảm bộ nhớ card đồ họa mà hình không đổi
- [x] Thử thách tự lưu ở đầu mỗi đợt
- [x] Soát phần vẽ ở mọi chế độ, mọi góc camera; soát giao diện ở màn hình tỉ lệ 125%
- [x] Chạy lại toàn bộ bộ thử
- [ ] Người chơi xác nhận trên máy có card thật

## Yêu cầu 25/12: cải tổ lối chơi và giao diện (V37–V41)
- [x] Mốc lưu giữa màn còn giữ được sau khi tải lại trang
- [x] V37: bố cục RTS thoáng, công tắc RTS / Cổ điển, bốn bảng theo nhóm, cảnh báo bấm được
- [x] V38: một đường xử lý lệnh, chuột phải ra lệnh, chín quân đoàn, mười mệnh lệnh, sáu đội hình, đổi phím
- [x] V39: mặt trận theo từng màn, điểm nguy cơ, bản đồ chiến thuật bảy lớp
- [x] V40: bảng tuyển, sáu loại hay dùng, hàng đợi, biên chế, mức dự trữ, đặt lặp, mẫu công trình, khu sửa chữa, hàng nghiên cứu
- [x] V41: tốc độ 0× tới 2×, kế hoạch lúc dừng, hệ quả phá ổ, quái đặc biệt từ đợt 10 (tắt được)
- [x] Sổ tay, lời chỉ dẫn, hội thoại chiến dịch theo phím đang gán; bảng phím cũ và mới
- [x] Nghiệm thu: 14 bài thử bố cục RTS, bài thử bố cục cũ, ảnh và số đo trước – sau, gói ZIP giải nén sạch chạy lại
- [ ] Người thật chơi bố cục RTS và đo FPS trên card đồ họa thật
- [ ] Cập nhật bản chơi trên web (chờ cho phép)

## Yêu cầu chiều 24/12
- [x] Tổ Hợp SM gọi nhiều vẫn hiện đủ
- [x] Gộp ba căn cứ thành Siêu Căn Cứ to gấp ba
- [x] Thợ có sẵn đầu trận; thêm thợ phải xây Nhà Máy Khai Thác; bỏ ba lò luyện
- [x] Quái ưu tiên thợ và mỏ, cảnh báo trên màn hình và bản đồ nhỏ
- [x] Nhà đủ to, thợ và lính bước ra từ cửa
- [x] Nhà Máy Lắp Ráp Titan: xây mất thời gian, lắp mất thời gian, Titan tự bước ra
- [x] Hướng dẫn, sổ tay, M08 viết lại theo luật mới
- [x] Chơi thử lại Thử thách, 12 màn chiến dịch, 40 bài hướng dẫn

## Yêu cầu tối 24/12
- [x] Bỏ đào cạn rồi bay đi: căn cứ đứng yên, quặng không hết, chiến trường một khu
- [x] Thu nhập nằm ở mỏ và thợ, căn cứ đào chậm còn một nửa
- [x] Mất mỏ là mất kho ở mỏ và mất thu nhập từ mỏ; giành lại được
- [x] Thanh tài nguyên, hai bản đồ, lời báo, sổ tay, hướng dẫn, M03 viết lại theo luật này

## Hiệu năng
- [x] Đo bản gốc (T01–T16)
- [x] Gộp lô vẽ, cảnh tĩnh, đường đi tính dần, băm không gian, vẽ nội suy giữa hai bước
- [x] Hình dạng dữ liệu chung cho quái, quân, đạn; Titan bỏ mảnh ẩn; biên dịch sẵn chương trình đổ bóng
- [x] Bỏ mọi cơ chế tự hạ hình khỏi mặc định; bỏ tam giác khuất; so ảnh từng điểm
- [x] Đo lại trên bản cuối cùng, kèm T15 (rò rỉ bộ nhớ)
- [ ] Đo trên card đồ họa thật (cần máy của chủ dự án: mở `kiem_thu.html`, bấm **Đo hết**)

## Ổn định
- [x] Sửa sát thương NaN của Mưa Thép Đổ Bộ và các lỗi trong `BUG_REPORT.md`
- [x] Trang kiểm thử riêng `kiem_thu.html`; bản chơi không còn mở `window.__td`
- [x] Chơi ngẫu nhiên soát bất biến (`tools/kiem_thu/bat_bien.py`)
- [x] Kiểm hồi quy trên bản cuối (387 trường hợp trí tuệ bầy và 5 bộ hành vi)
- [x] 23 mục chơi thử ở phần VII, bằng chuột và bàn phím thật

## Bàn giao
- [x] Tài liệu, ảnh chụp trong game, ZIP mã nguồn, bản chơi trên web

## Chưa làm, để dành
- [ ] Người thật chơi thử Chương 2 để chỉnh độ khó
- [ ] Kiểm âm thanh và giọng nói bằng tai
