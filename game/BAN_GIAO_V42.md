# Bàn giao V42 – V42.5 · Titan T-35, góc nhìn phối cảnh, mặt đất chi tiết, tăng FPS

Ngày 25/12/2026, theo yêu cầu lúc 12:14. Bản này đi tiếp từ V41.1. Bản lưu cũ dùng tiếp được.

## 1. Mở game
1. Giải nén cả gói ra một thư mục.
2. Mở `index.html` bằng Chrome hoặc Edge bản mới.

**Muốn về góc nhìn cũ:** Cài đặt, hoặc nút **⚙** trong trận → *Góc nhìn* → **Thẳng (cũ)**. Góc camera và mặt đất trở lại đúng như V41.1.
**Muốn bỏ bóng hoặc máy chạy chậm:** cùng chỗ đó → *Bóng đổ* → **Tắt**. Đổi được giữa trận, game nhớ lựa chọn.

## 2. Titan T-35

### Cú đấm plasma không hồi chiêu
Trong trận Thử thách, cú đấm vốn vẫn hồi 30 giây. Lỗi nằm ở **Phòng thử**: công tắc “bỏ thời gian hồi” bật sẵn xóa luôn hồi chiêu của Titan. Nay ở cả hai nơi cú đấm ra ở giây 3, 33, 63. Muốn xem chiêu liên tục thì bật công tắc riêng *Titan dùng chiêu liên tục, không hồi* ở Phòng thử.

### Chân giật
Mỗi bàn chân nay có một điểm đứng cố định trên mặt đất. Chân trụ không trượt, mỗi lúc chỉ một chân nhấc lên, thân tăng tốc và hãm dần, xoay gần đúng hướng rồi mới bước, hông lún nhẹ khi chân chạm đất.

| Đo khi đi, xoay, đánh | V41.1 | V42 |
|---|---|---|
| Bàn chân trụ trượt trên đất, nhanh nhất | 184 ô/giây | **0** |
| Khớp chân nhảy nhiều nhất giữa hai khung | 38,3° | **10,5°** |
| Thân xoay nhanh nhất | 205°/giây | **26°/giây** |

### Cân bằng
| | V41.1 | V42 |
|---|---|---|
| Máu | 80.000 | **120.000** |
| Tốc độ đi | 0,96 ô/giây | **1,4 ô/giây** |
| Dậm chân cận chiến | 2,5 giây một nhát | **4 giây một nhát**, mỗi nhát mạnh hơn 1,6 lần (sát thương theo giây như cũ) |

Giáp, pháo 40.000, Gatling 0,1 giây, Q, W, E, F, R và giá không đổi. Kết quả mô phỏng T-35 đứng một mình:

| Tình huống | V41.1 | V42 |
|---|---|---|
| Đấu Boss 1 (Kẻ Phá Thành) | Chết sau 25,8 giây, Boss mất 11% máu | Chết sau 33,6 giây, Boss mất 12% máu |
| Đấu quái đặc biệt `s06` | Chết sau 45 giây, địch còn 78% | Chết sau 63 giây, địch còn 33% |
| 200 quái thường | 52.000 sát thương mỗi giây | Dọn sạch trong 30 giây, còn 81% máu |
| 400 quái thường | Chết sau 87,6 giây, địch còn 56% | Sau 90 giây địch còn 4%, Titan còn 56% máu |

Nghĩa là T-35 dọn bầy đông rất mạnh, còn một mình thì vẫn thua Boss và quái đặc biệt: phải có quân đi kèm.
Quy tắc dự án có ghi mốc 300.000 máu. Tôi không dùng mốc đó vì ngày 23/12 bạn báo Titan “quá trâu, không thể phá huỷ”. Muốn đổi thì sửa `hp` của `titan` trong `src/config/units-and-buildings.js` rồi chạy `node tools/build.mjs`.

## 3. Góc nhìn và chi tiết như video
Hai tệp video gửi kèm là cùng một nội dung (trùng từng byte). Tôi chỉ xem được ảnh tĩnh cắt từ video, không xem được chuyển động và âm thanh.

- Camera hạ từ 50° xuống 42°, có phối cảnh, nhìn chéo 45°. Thu nhỏ hết cỡ thì camera quay về nhìn thẳng bản đồ như trước.
- Đất sỏi, đá lát vỡ, rêu, cỏ khô, vách đá có thớ, vũng nước, đá vụn và bụi cỏ 3D. Vật liệu tự tạo, không lấy tài sản của game khác.
- Bóng đổ mềm của quân, quái, nhà, đá và núi. Ngày 18/12 bạn từng bảo bỏ bóng; yêu cầu mới muốn chi tiết như video nên tôi bật lại, kèm nút tắt.
- Ánh sáng trung tính thay cho tông tím, sương mù mỏng hơn nên thấy đất rõ hơn.

Luật chơi không đọc camera: đổi góc giữa trận không đổi kết quả mô phỏng.

Ảnh cùng cảnh trước và sau: `docs/anh_chup/v42/`.

### Màu quân (V42.1)
Quân ta mặc giáp xanh thép viền cam để tách khỏi đất nâu xám. Độ lệch màu giữa quân và đất (ΔE, đo trên ảnh trong game): nhìn gần 12 → 24, nhìn xa 10 → 24. Màu cam lệch ngang hoặc hơn, nhưng trùng màu dung nham và lửa nên không làm mặc định.
Đổi màu: Cài đặt hoặc **⚙** → *Màu quân*: Xanh thép, Trắng thép, Cam, Nguyên bản. Ảnh so sánh: `docs/anh_chup/v42/mau_quan_truoc_sau.jpg`, `mau_quan_bon_mau.jpg`.

### Đứng theo dốc và cao điểm (V42.2)
Dốc lên cao điểm nghiêng khoảng 28°. Trước đây mọi quân và quái (trừ T-35, thợ mỏ) luôn đứng thẳng trên đó. Nay:

| Loại | Trên dốc 26,6° |
|---|---|
| Xe tăng, pháo, xe tên lửa, phòng không, xe phun lửa, Pháo Công Thành | thân nghiêng 23–26°, nằm sát mặt dốc |
| Quái bò | 25–26° |
| Titan T-36 | 20° |
| Bộ binh, SM | người ngả 8–9°, hai bàn chân lệch mặt đất không quá 0,05 ô |

Cao điểm: mặt đỉnh đá sáng ấm, viền sáng ở mép, vách có vân tầng, đường dốc màu đất vàng có vạch bậc. Chỉ là phần vẽ, luật cao điểm (nhìn xa, bắn xa hơn) giữ nguyên.
Ảnh cùng chỗ trước và sau: `docs/anh_chup/v42/doc_truoc_sau.jpg`. Muốn chỉnh mức nghiêng từng loại: bảng `DD_XE`, `DD_QUAI` trong `src/render/dung-doc.js`.

### Lối đất qua vực dung nham, dọn lỗi hình (V42.4)
- Cầu đá qua dung nham đổi thành dải đất nện nối liền hai bờ, dung nham nằm dưới vực sâu tới 7 ô. Áp dụng cho mọi bản đồ, cả hai góc nhìn. Đường đi, ô chặn và tầm bắn của trận đấu không đổi.
- T-35 không còn mất thân sau cú đấm F. Nhà, quân và chân quái không còn loang màu viền. Mặt đất không còn đen sau khi card nối lại.

### Tăng FPS trên Intel UHD Graphics (V42.5)
Bảng ⚙ trên máy của bạn ở V42.4: 13 FPS, card 79 ms mỗi khung, bộ xử lý 7,5 ms. Vậy phần chậm nằm ở card.
- Camera đứng yên: đất, vách, đá, vật cảnh chỉ vẽ một lần rồi giữ lại. Đo bằng bộ dựng hình phần mềm, đúng cảnh trong ảnh của bạn: một khung từ khoảng 3.450 xuống 615 ms.
- Camera đang kéo: từ 3.450 xuống 2.400 – 2.800 ms.
- Độ phân giải, bóng, khử răng cưa và chi tiết giữ nguyên. Bảng ⚙ ghi riêng thời gian card lúc đứng yên và lúc kéo camera.
- **Chưa có số FPS thật của V42.5 trên máy của bạn.** Nếu kéo camera vẫn chậm, chụp bảng ⚙ gửi lại.

## 4. Đã thử những gì
Thử trong Chromium trên máy ảo, dựng hình bằng phần mềm. Danh sách từng bài ở `docs/DANH_SACH_KIEM_THU.md`.

| Cách thử | Đã chạy | Kết quả |
|---|---|---|
| Bài mới: góc nhìn | 26 mục ở cả hai góc, bằng chuột thật | đạt hết |
| Bài mới: chân T-35 và hồi chiêu | 10 mục, trong trận và ở Phòng thử | đạt hết |
| Toàn bộ 32 bài: bố cục RTS, bố cục Cổ điển, Thử thách, mốc lưu 12 màn, 40 bài hướng dẫn, trí tuệ bầy, mất kết nối card | một lượt trên V42 | 31 bài đạt ngay, 1 bài hết giờ do vẽ quá nặng; đã làm nhẹ và chạy lại đạt |
| 16 bài liên quan tới hình | chạy lại sau khi làm nhẹ | đạt hết |
| So luật chơi với V41.1 | năm trận không có Titan, tới 2.000 quái | trùng từng con số |
| Xem bằng mắt | Thử thách, M01, M04, M07, M09, bản đồ chiến thuật, dung nham, axit, hố đạn, T-35 đi bộ | hình đúng |

V42.5 chạy lại 23 bài, đều đạt; T01 và T05 trùng từng con số với V42.4.

Chưa chạy lại từ V42 tới nay: người chơi giả đánh trọn 12 màn chiến dịch.

## 5. Còn lại
- **Chưa có FPS của V42.5 trên card thật.** Góc mới nặng hơn góc cũ: CPU mỗi khung từ 6,9 lên 9,8 mili giây ở trận 200 quân và 500 quái (máy ảo 2,1 GHz); phần card phải vẽ cũng nhiều hơn, nhất là khi nhìn xa. Nếu thấy chậm: tắt *Bóng đổ* trước, rồi mới đổi *Góc nhìn*. Số đo đủ ở `PERFORMANCE_REPORT.md`.
- Bộ nhớ card lúc vào trận: 642 MB (V41.1: 595 MB).
- Mô hình quân, quái, nhà giữ nguyên; phần thay đổi là camera, mặt đất, ánh sáng và bóng. Video có mật độ hiệu ứng, khói lửa cao hơn; phần đó chưa làm thêm.
- Trang chơi thử riêng của bạn đang là V42.5, cùng mã với gói này.
