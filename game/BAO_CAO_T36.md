# Báo cáo tích hợp Titan T-36 Light (23/12)

Nguồn: assets/mo_hinh/T36_Light.glb, T36_Config.json, T36_Claude.md. Số liệu đọc từ JSON (src/units/titan36-config.js được sinh tự động
bằng tools/titan36/chuyen_t36.py), mốc sự kiện chiêu đọc một nguồn duy nhất (JSON), đường cong dịch chuyển gốc và xoay thân lấy từ GLB.
Kiểm thử chạy trên máy ảo không có GPU (SwiftShader); FPS thật cần thử trên máy có card đồ họa.

## Kết quả

| Kiểm tra | Kết quả |
|---|---|
| 27 khớp, 26 clip | Đủ (đọc từ GLB khi nạp: 26 clip) |
| Q (30 / 60 / 120 FPS, khung trễ 0,35 giây) | 20 viên ở mọi tốc độ khung; bước ngang tối đa 12 ô rồi về điểm đầu |
| W | 6 viên, giảm giáp tối đa 3 lần (45%), hai viên cùng loạt một cộng dồn |
| E | 8 tên lửa + 26 phát phòng không ở 30/60/120 FPS |
| R | 40 pháo chính + 26 phòng không = 66 phát, 8 tên lửa, 3 sóng ở 30/60/120 FPS |
| F | Đúng 1 lần chạm đất; ranh 3 ô: quái nhỏ bị nghiền; 7 ô: 35.000 + choáng; 14 ô: 15.000; 22 ô: không ảnh hưởng; Boss ở tâm không bị xử tử |
| Chân hỏng | 1/2/3/4 chân hỏng: tốc độ 90/75/50/0%; từ 3 chân khóa F |
| Sát thương chân | 40 đòn x 3.000: thân còn 35.455 (không có chân: 22.000), sáu chân mất 600–4.100 độ bền |
| Sửa chân | Thợ Sửa Chữa sửa chân hỏng nặng nhất trước rồi mới tới thân |
| 3 T36 cùng bắn một chỉ huy | Cả 3 đánh dấu, đúng 1 sự kiện tê liệt đàn (10 quái choáng 2 giây), chỉ chiếc kết liễu nhận thưởng |
| Giảm sát thương vật lý | 1.000 còn 650 (35%) |
| Né chủ động | Đạn axit sắp rơi: né 1 lần, dịch 6 ô |
| Tốc độ so với xe tăng | 1,53 lần trên cùng quãng đường (yêu cầu 1,5) |
| Đấu Boss 1 một chọi một | T36 thắng, còn 8.980 máu sau 53 giây (Boss 1 700.000) |
| 60 quái + 15 dơi | Sạch trong 30 giây, T36 gần như không mất máu |

## Quyết định khi dữ liệu game không có sẵn
- Chiêu: theo yêu cầu mới, mọi chiêu của T35 và T36 do máy tự dùng; người chơi không bấm chiêu (bỏ phím Q W E F R và nút chiêu).
  Q tự chọn phía an toàn hơn, F tự chọn điểm đáp (thoát vây hoặc đột kích chỉ huy / quái đặc biệt).
- Giá 35% T35 = 1.400 / 1.050 / 910. Game không có thời gian sản xuất (quân thả bằng khoang), nên mục "40% thời gian sản xuất" không áp dụng.
- Tối đa 3 chiếc (tính cả khoang đang rơi). Phím chọn: dấu trừ (-).
- Đòn trúng chân: game chưa có sát thương bộ phận, dùng quy ước đề xuất: 50% đòn trúng một chân ngẫu nhiên (vùng axit/dung nham luôn trúng chân),
  70% vào thân, 30% vào chân, phần dư khi chân hết độ bền chuyển về thân.
- Giảm giáp W tác động lên chỉ số kháng (resist) của quái; quái không có kháng thì giảm giáp không đổi sát thương.
- Đạn W, Q bắn từ từng đầu nòng vào mục tiêu; R bay theo hướng nòng (theo đường xoay thân của clip).
- Cao điểm = ô "Cao điểm" của bản đồ; đứng yên 1 giây thì nhận thưởng.

## Chưa làm hoặc chưa kiểm thử
- Bước qua đá thấp và tường đồng minh: lưới tìm đường dùng chung cho mọi quân, chưa tách riêng cho T36.
- IK bàn chân theo mặt đất (Climb chỉ phát hoạt ảnh minh họa khi ở dốc).
- Tắt tự né: có cờ trong mã (dodge.on), chưa có nút trên giao diện.
- FPS thật 30/60/120 trên máy có GPU; các phép đếm trên đã chạy theo bước mô phỏng 1/30, 1/60, 1/120 giây.
