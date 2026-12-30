# Báo cáo tích hợp Titan T-35 (23/12)

Kiểm thử chạy trên máy ảo không có GPU (Chromium, kết xuất phần mềm SwiftShader), nên số FPS tuyệt đối thấp hơn máy thật nhiều.
Các phép đo tốc độ bắn, sát thương và kỹ năng chạy bằng thời gian mô phỏng (bước 1/30 giây), không phụ thuộc FPS.

## Kết quả kiểm thử

| # | Tình huống | Kết quả |
|---|---|---|
| 1 | Đi bộ liên tục, sóng chấn động | 20 giây đi 59 ô, 7 bước chân, mỗi bước tính sát thương đúng lúc chân chạm đất (pha 0,271 và 0,771 của Walk_InPlace) |
| 2 | Vừa đi vừa bắn cả 4 hệ | Trong 6,5 giây đầu cảnh trình diễn (đang đi): 34 viên Gatling, 2 Plasma, 90 phát phòng không, 8 tên lửa |
| 3–5 | 100 / 500 / 1.000 quái | Mô phỏng: 1.000 quái + Titan = 3,0 ms mỗi bước; Titan thêm khoảng 1 ms. Không lỗi |
| 6 | Boss 1 | Hạ Boss 1 (700.000) trong 40 giây, Titan mất 63.000 máu, tự dùng F |
| 7 | Boss 2 | Sau 40 giây Boss 2 còn 728.000/1.400.000, Titan mất 5.880 máu |
| 8 | Bốn Boss cùng lúc | Không lỗi; Titan đánh Boss trong tầm, chỉ mất 4.410 máu trong 45 giây |
| 9 | Bao vây mặt đất + quái bay | 120 quái vòng tròn bán kính 45 ô + 20 dơi: sạch trong 25 giây, Titan mất 2.195 máu |
| 10 | Pháo binh sinh học bắn xa | Hạ 1/2 Bào Tử Pháo trong 30 giây bằng tên lửa, Titan không mất máu |
| 11 | Plasma đúng 40.000 | Đo trên Chúa Tinh Thạch: đúng 40.000 |
| 12 | Gatling 10 viên/giây | Đúng 100 viên trong 10 giây (sau 0,8 giây tăng tốc nòng) |
| 13 | Q đủ 120 viên | Đúng 120; giảm giáp cộng dồn tới 10 lần |
| 14 | R đủ 400 viên | Đúng 400; luồng plasma đúng 25 nhịp |
| 15 | F hai thời điểm | Va chạm 120.000 ở giây 1,5, phát bắn 80.000 + 8% máu tối đa ở giây 1,8 (Boss 1: 136.000); tổng 256.000 = 200.000 + 8% x 700.000 |
| 16 | Quá nhiệt sau R | Có: 8 giây, tốc độ còn 30%, Q W F bị khóa, phòng không vẫn bắn; hết 8 giây trở lại bình thường |
| 17 | FPS và bộ nhớ | Thêm Titan: mô phỏng +1 ms/bước. Ảnh 4096 được giải phóng khỏi RAM sau khi lên GPU. Shader Titan biên dịch trước khi nạp |
| 18 | Titan bị tiêu diệt | Titan rời trận, mô hình ẩn, đạn và hiệu ứng riêng của Titan bị bỏ theo |

Kiểm tra thêm: giảm sát thương vật lý 65% (1.000 còn 350), axit 50% (1.000 còn 500); miễn kéo và hất tung; W giết sạch quái thường trong 6 ô;
E hạ 14 dơi; thả bằng khoang và giới hạn 1 Titan đúng; phím E khi chọn Titan dùng kỹ năng; bộ hồi quy cũ (6 bài) đều đạt.

## Lỗi phát hiện và đã sửa
- Biến góc camera của bản 22/12 trùng tên với một biến mô phỏng (tính tuyến đường) – đã đổi tên.
- Các nút hiệu ứng dựng sẵn trong GLB hiện thường trực khi clip của chúng không chạy – nay mặc định ẩn.
- Luồng đạn Gatling quá chói (10 viên/giây cộng sáng) – giảm sáng và giới hạn số vụ nổ đầy đủ trên màn hình.
- Hạt hiệu ứng và quân dạng ảnh dùng trục X cố định nên bị hẹp khi xoay camera – nay lấy hướng từ camera.

## Quyết định và giới hạn
- 1 ô = 1 đơn vị bản đồ (cùng thước tầm bắn các quân khác). Kích thước: cao 62 như Boss 1.
- "100% sát thương đạn xe tăng" = 600 (chỉ số đòn của xe tăng, có nâng cấp sát thương xe tăng).
- Giảm giáp của Q và phá giáp của F được tính là quái nhận thêm sát thương (+5% mỗi lần, tối đa +50%; F +60% trong 6 giây, áp sau phát bắn sát mặt để tổng F đúng như bảng).
- Tâm khe nứt của W đặt đúng điểm Plasma bắn xuống trong hoạt ảnh W_Fault_Line (phía trước bên trái Titan); 8 khe nứt là hiệu ứng tạm, không đổi địa hình.
- Ảnh bề mặt giữ độ phân giải gốc nhưng nén JPEG chất lượng 92 để gói còn 24 MB (bản PNG gốc 62 MB vượt giới hạn tệp của trang chơi). Bản GLB gốc vẫn ở assets/mo_hinh.
- R: mặc định chỉ "đề xuất" (nút R nhấp nháy và ghi lý do); bật "Tự dùng R" để Titan tự kích hoạt.
- Tốc độ hành quân khi không có quái gần (x2,2) là luật chung của mọi quân, Titan cũng theo.

## Chưa hoàn thành / cần thử trên máy thật
- FPS thật chỉ đo được trên máy có GPU; máy ảo chỉ đo được thời gian CPU.
- Hoạt ảnh khuỵu chân khi quá nhiệt và nghiêng thân khi bắn luồng plasma là chuyển động bổ sung bằng mã (GLB không có sẵn).
- Hiệu ứng "biến dạng nhiệt" quanh đầu nòng R được thay bằng chớp sáng rung (game không có lớp hậu kỳ khúc xạ).
