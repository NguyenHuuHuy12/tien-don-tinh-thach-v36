# Báo cáo hiệu năng trước và sau tối ưu

## Đọc trước: giới hạn của số đo

- Máy đo là máy ảo 2 nhân CPU, **không có card đồ họa**. Bộ dựng hình là `{{RENDER}}` (chạy bằng CPU).
- Vì vậy **không có con số FPS thật trên card đồ họa** trong báo cáo này. FPS ở bảng dưới được quy đổi từ thời gian CPU của một khung hình: mô phỏng, trí tuệ, tìm đường, chuẩn bị lệnh vẽ, giao diện chồng. Các lệnh gửi sang card được thay bằng lệnh rỗng khi đo, để thời gian chờ dựng hình bằng phần mềm không lẫn vào.
- Trên máy có card đồ họa, FPS thật là số nhỏ hơn giữa số ở đây và sức của card. Số lần vẽ, số tam giác và lượng dữ liệu gửi sang card là số đếm chính xác, không phụ thuộc máy, và cho biết card nhẹ đi bao nhiêu.
- Tốc độ máy ảo lên xuống theo thời điểm. Trước và sau mỗi bài có đo một khối việc cố định, rồi quy mọi thời gian về cùng tốc độ máy. Cột “1% thấp” vẫn dao động mạnh vì chịu ảnh hưởng của việc máy ảo bị giành CPU; đừng dùng cột đó để kết luận.
- Muốn có FPS thật trên máy của bạn: mở `kiem_thu.html`, bấm **Đo hết** ở bảng kiểm thử (khoảng 4 phút), rồi **Chép kết quả**. Bảng đó ghi cả tên card đồ họa.

Mỗi bài đo {{KHUNG}} khung hình sau 40 khung khởi động, màn hình 1366 × 768, cùng hạt giống ngẫu nhiên, hai bản đo xen kẽ, {{LUOT}} lượt mỗi bản. Quân và quái chết bao nhiêu được bù bấy nhiêu mỗi nửa giây để tải không giảm dần. Bản “trước” là mã ngày 23/12 (commit 3bfbcc1), bản “sau” là bản bàn giao. Về hình, bản trước được đặt ở mức quái 3D cao nhất mà nó cho phép (140 suất), bản sau ở mặc định mới (200 suất), nên bản sau vẽ nhiều hơn mà vẫn phải nhẹ hơn.

Bản sau chạy luật mới của ngày 24/12: một Siêu Căn Cứ to gấp ba đứng yên thay cho ba căn cứ, thêm 9 thợ mỏ, quái biết săn thợ và chiếm mỏ. Số quân và số quái của mỗi bài giữ nguyên như bản trước, nên bảng dưới gồm cả phần tải mà luật mới thêm vào.

## Kết quả chính

{{BANG_CHINH}}

## Chi phí theo phần

{{BANG_CPU}}

## Tải trang và bộ nhớ

{{BANG_BO_NHO}}

## TEST 15: chơi lại 10 trận liên tiếp

{{BANG_T15}}

## Đã làm những gì

**Vẽ**
- Gộp các khớp của cùng một loại quân vào một lô vẽ duy nhất, vị trí khớp đọc từ ảnh dữ liệu. Trước đây mỗi khớp là một lệnh vẽ riêng.
- Bỏ tam giác khuất: mô hình ghép từ nhiều khối lồng vào nhau, nhiều mặt nằm hẳn bên trong và không bao giờ hiện ra. Công cụ `tools/toi_uu/bo_khuat.py` vẽ từng mô hình ở mọi tư thế, từ 600 hướng, để tìm ra chúng (`data/mo_hinh/khuat.js`). Con Bọ Mảnh bớt 37% số mặt, trung bình 72 mô hình bớt 25%. Hình không đổi: chín cảnh so từng điểm ảnh với bản vẽ đủ, lệch lớn nhất 7 trên 255.
- Cảnh tĩnh (đá, tinh thể, xác tàu) tính vị trí một lần, chỉ gắn vào cảnh khi nằm trong tầm nhìn.
- Vết cháy, hố bom chỉ vẽ lại khi có thay đổi và đang nhìn thấy, tối đa 6 ô mỗi khung.
- Mặt đất chỉ gộp những ô phẳng tuyệt đối (sai lệch dưới 1/4 điểm ảnh ở mức phóng gần nhất).
- Titan: mỗi khung bỏ qua các mảnh đang ẩn (T-35 có 1.521 mảnh, chỉ 446 mảnh hiện), và không dựng lại ma trận của mảnh không cử động. Ảnh chụp trước và sau giống nhau từng điểm ảnh.
- Biên dịch sẵn chương trình đổ bóng lúc còn ở sảnh. Trước đây có 23 chương trình chỉ được biên dịch khi vụ nổ, tường, quái bay hay máy bay xuất hiện lần đầu giữa trận; giờ còn 1–2. Trên card thật đây là nguyên nhân khựng hình ở những phút đầu.
- **Chất lượng hình giữ nguyên theo yêu cầu.** Mặc định game không bao giờ tự hạ độ phân giải, tự tắt quầng sáng, đổi quái 3D thành ảnh theo FPS, hay dùng mô hình rút gọn. Các cách đó chỉ chạy khi người chơi tự chọn “nhẹ máy” ở bảng Đồ họa. Bản cũ tự làm cả ba điều đầu khi máy chậm. Phóng gần thì 200 con gần nhất luôn là 3D thật (bản cũ 16–140 suất tùy FPS, lại bị chặn theo số tam giác nên bọ nhỏ chỉ được vài chục con).

**Mô phỏng và trí tuệ**
- Quái, quân, đạn sinh ra với đủ thuộc tính ngay từ đầu (`src/core/unit-shape.js`). Trước đây một trận lớn có tới 68 hình dạng dữ liệu khác nhau nên trình duyệt không tối ưu được lệnh đọc số; giờ mỗi loại một hình dạng. Mười trận cùng hạt giống cho kết quả giống nhau từng con số trước và sau khi đổi.
- Băm không gian cho mọi phép tìm “ai ở gần”, thay cho duyệt toàn bộ.
- Bảng đường đi được tính dần qua nhiều bước, chia sẻ cho cả nhóm cùng đích, tính lại khi địa hình đổi.
- Hướng đi, kiểm tra tầm nhìn thẳng của từng con được nhớ lại 0,12–0,2 giây (chưa đi hết một ô).
- Phép giãn đội hình của bầy dùng lưới 4 ô riêng.

**Vòng lặp**
- Mô phỏng chạy đúng 30 bước mỗi giây, độc lập với tốc độ vẽ. Hình được nội suy giữa hai bước, nên ở 60 hoặc 144 hình/giây chuyển động vẫn mượt; tốc độ bắn, đi, hồi chiêu không đổi theo FPS.

**Bộ nhớ**
- Dữ liệu ảnh và mô hình dạng chữ được giải phóng ngay sau khi giải mã.
- Đá, cây, ổ quái, đồ vật của trận cũ được giải phóng khi vào trận mới, trừ tài nguyên dùng chung.

**Không làm** (theo đúng yêu cầu): không bỏ loại quân, không giảm số quái, không bỏ hoạt ảnh chiến đấu, không thay bằng hình 2D, không làm quái kém thông minh, không ép giảm đồ họa, không đổi cân bằng. Bộ kiểm hồi quy 387 trường hợp cùng 5 bộ kiểm hành vi chạy đạt trên bản đã tối ưu.

## Cách đo lại

```
python3 -I tools/kiem_thu/hieu_nang.py <đường dẫn index.html hoặc kiem_thu.html?an> ket_qua.json T01,T02 --khung 240 --thuc 3
python3 -I tools/kiem_thu/tim_diem_nong.py <đường dẫn trang> T05 120 45      # hàm nào tốn thời gian nhất
python3 -I tools/kiem_thu/tim_rac.py <đường dẫn trang> T05,T16               # hàm nào tạo nhiều rác bộ nhớ
python3 -I tools/kiem_thu/so_toc_do.py <trang bản A> <trang bản B> T05,T16   # hai bản đo xen kẽ trong một trình duyệt (cần khoảng 6 GB RAM trống)
python3 -I tools/kiem_thu/so_ket_qua.py <trang bản A> <trang bản B> T01,T16  # luật chơi có đổi không: so từng con số của trận
python3 -I tools/kiem_thu/bao_cao.py truoc.json sau.json truoc_T15.json sau_T15.json
```
