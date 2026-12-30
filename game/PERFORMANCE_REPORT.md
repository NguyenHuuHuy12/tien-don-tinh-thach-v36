# Báo cáo hiệu năng trước và sau tối ưu

## V42.5 so với V42.4 (25/12/2026): card Intel UHD chỉ được 13 FPS

Số thật đầu tiên từ máy của chủ dự án (V42.4, bảng ⚙): Intel(R) UHD Graphics, khung vẽ 1919 × 1080, chất lượng cao nhất, Phòng thử, 16 quân, nhìn xa: **13 FPS, card 79 ms, bộ xử lý 7,5 ms**. Vậy nghẽn ở card, không phải ở mô phỏng.

Dựng lại đúng cảnh đó bằng phần mềm (SwiftShader, 1918 × 1080). Đây là số để so hai bản, **không phải FPS trên card thật**:

| Một khung hình | V42.4 | V42.5 | Còn lại |
|---|---|---|---|
| Camera đứng yên | 3.414 – 3.486 ms | 600 – 625 ms | khoảng 18% |
| Camera đang kéo | 3.414 – 3.486 ms | 2.350 – 2.780 ms | khoảng 70 – 80% |

Đã đo thấy: dò bóng trên đất và đá chiếm khoảng một phần ba khung hình; đất và đá không đổi mà vẫn tính lại ở mọi khung.
Hình: so từng điểm ảnh giữa lớp nền và vẽ thẳng (`nen_tinh.py`), lệch trung bình 0,02 – 0,2 trên thang 255.
Bộ nhớ card thêm khoảng 60 MB ở 1920 × 1080 (lớp nền 25, bóng của đá 27, bóng trong ảnh đất 7, sương 1). Đây là số tính từ cỡ ảnh.
Đã thử và bỏ: đọc ảnh bằng `textureGrad` (chậm hơn 2 – 3 lần), giảm lọc xiên của ảnh đất (hình mờ), tắt khử răng cưa (hình răng cưa).
**Chưa biết:** FPS thật của V42.5 trên Intel UHD. Bảng ⚙ nay ghi riêng lúc đứng yên và lúc kéo camera.

## V42.4 so với V42.1 (25/12/2026): xử lý báo cáo tụt FPS nặng

**Chưa có số FPS trên card thật.** Máy đo dựng hình bằng phần mềm; các số dưới chỉ để so hai bản với nhau. Bảng ⚙ trong trận nay ghi tên card và thời gian mỗi khung, chụp lại là có số của máy bạn.

Một khung hình, cửa sổ 1533 × 709, tỉ lệ điểm ảnh 1,25, chất lượng cao nhất, 69 quân và 159 quái, camera đi lần lượt qua ba chỗ. Hai lượt chạy xen kẽ, mỗi chỗ lấy trung vị ba khung:

| Chỗ nhìn | V42.1 | V42.4 | Giảm |
|---|---|---|---|
| Gần lối dung nham phía tây | 2.429 · 2.437 ms | 1.888 · 1.913 ms | 22% |
| Kéo sang giữa bản đồ | 2.014 · 2.044 ms | 1.551 · 1.666 ms | 21% |
| Về gần căn cứ, nhìn xa | 3.184 · 3.209 ms | 2.122 · 2.169 ms | 33% |

Nguyên nhân chính: kho ảnh đất tính sẵn đầy ở chỗ xuất phát rồi không giải phóng, nên kéo camera đi nơi khác thì 60–90% mặt đất phải tính lại từng điểm ảnh ở mọi khung. Các phần đã làm: bỏ ảnh của mảnh xa nhất khi hết chỗ; vách tính sẵn thành ảnh; sương vẽ chung với cảnh nên chỉ gộp mẫu khử răng cưa một lần; lưới rút gọn khi sai khác dưới 0,6 điểm ảnh; bóng đổ tính lại mỗi hai khung.

Hình: so sáu cảnh cố định bằng `so_anh.py` với bản trước đợt hai, chỗ khác nhau nằm ở viền quái (sửa có chủ đích, mục A26). Đất, vách, nhà và quân lệch không nhìn ra được. Riêng cảnh `vua` không so được bằng số vì vị trí quân sinh ra khác nhau giữa hai lần chụp; đã soi bằng mắt.
Luật chơi: `so_ket_qua.py` chạy T01 và T05 trên hai bản, trùng từng con số.

## V42 · Góc phối cảnh và mặt đất chi tiết so với V41.1 (25/12/2026)

**Góc mới nặng hơn góc cũ.** Nó vẽ thêm bóng đổ và mặt đất chi tiết. Không có card đồ họa ở máy đo nên chưa biết FPS thật trên máy của bạn; các số dưới chỉ để so hai bản với nhau. Chọn *Góc nhìn: Thẳng (cũ)* thì phần vẽ trở về như V41.1; *Bóng đổ: Tắt* bỏ riêng phần bóng.

CPU, lệnh gửi sang card thay bằng lệnh rỗng, 1366 × 768, đo xen kẽ hai bản (`so_toc_do.py`, 3 lượt × 60 khung):

| Bài | V41.1, ms mỗi khung | V42 góc phối cảnh | P95 | Lần vẽ |
|---|---|---|---|---|
| T03, 200 quân và 500 quái | 6,9 | **9,8** | 13,6 → 18,0 | 141 → 272 |
| T05, 200 quân và 2.000 quái | 9,9 | **12,6** | 19,1 → 25,1 | 143 → 274 |
| T07, hai Titan | 6,8 | **9,3** | 13,1 → 18,2 | 236 → 460 |

Vẽ trọn một khung bằng phần mềm, 1000 × 533, nhìn xa hết cỡ (trường hợp nặng nhất của góc mới): bản đầu của mặt đất này 2.180 ms, sau khi làm nhẹ khoảng **1.510 ms**, V41.1 góc thẳng 510 ms. Nhìn gần thì chênh ít hơn nhiều.

Đã làm nhẹ mà hình không đổi (lệch trung bình 0,6–0,9 trên thang 255 so với tính trực tiếp):
- đất bằng vẽ sẵn thành ảnh cho từng mảnh, chỉ thêm bóng ở mỗi khung;
- dò bóng nhanh bằng tầng ảnh thô: quanh điểm đang xét không có vật nào thì bỏ qua;
- đá chỉ đọc ảnh của những mặt thật sự góp màu;
- mảnh đất mới và hố đạn được tính theo dải, mỗi khung vài mili giây. Kéo camera ngang bản đồ: phần dựng đất nặng nhất (P99) từ 86 còn 16 ms.

| Bộ nhớ card, 1533 × 709 | V42 |
|---|---|
| Ở sảnh | 580 MB |
| Vừa vào trận Thử thách | 642 MB |
| Sau khi kéo camera hết bản đồ | 677 MB |

Ảnh đất tính sẵn có hạn 92 MB, quá hạn thì bỏ mảnh lâu không nhìn tới.

## V41.1 · Bộ nhớ card đồ họa (25/12/2026)

Đếm theo từng lệnh cấp phát WebGL (`tools/kiem_thu/gpu_dem.js`): ảnh, tầng ảnh nhỏ, lưới, khung vẽ. Khung 1916×886, tỉ lệ điểm ảnh 1. Trình điều khiển thật có thể cấp nhiều hơn một chút, nhưng cách đếm hai bản là như nhau.

| Lúc | V41 | V41.1 |
|---|---|---|
| Ở sảnh, đã nạp xong | 844 MB | **539 MB** |
| Vừa vào trận Thử thách | 1.251 MB | **595 MB** |

Trận có đủ hai loại Titan và mọi loài quái cùng lúc thì lên khoảng 979 MB (đo ở 1000×560) và đứng yên qua bốn trận liền, không phình dần.

**Hình không đổi.** So từng điểm ảnh với V41 bằng `so_anh.py`, thang 0–255: cảnh nhìn xa lệch 0,000; cảnh hai Titan 0,000; cảnh nhìn gần 0,013.

Cái giá: ảnh chụp của một loài quái được dựng lúc loài đó xuất hiện lần đầu, chia ra 12 khung hình; loài nặng nhất đo được 156 ms tổng cộng trên bộ dựng bằng phần mềm. Không có chương trình đổ bóng nào phải biên dịch thêm. Tự lưu một trận 150 quái mất khoảng 39 ms, mỗi đợt một lần.

## V41 · Bố cục RTS so với bản trước (25/12/2026)

Bản “trước” là gói ngày 25/12 nhận từ bạn (V36), bản “sau” là bản này ở bố cục RTS. Hai bản mở trong cùng một trình duyệt, đo xen kẽ từng lượt, cùng hạt giống, cùng camera, màn hình 1366 × 768. Máy đo: 4 nhân Intel Xeon 2,1 GHz (máy ảo), 15 GB RAM, Chromium 159.0.8154.112 dựng hình bằng SwiftShader (phần mềm). **Không có card đồ họa, nên không có FPS thật của card.** Cột ms là thời gian CPU của một khung hình, lệnh gửi sang card được thay bằng lệnh rỗng.

| Bài | Nội dung | Quân, quái, đạn thật lúc đo (bản sau) | ms mỗi khung | FPS quy đổi | ms P95 | Bước mô phỏng (ms) | Lần vẽ | Nghìn tam giác | Bộ nhớ JS (MB) | Một lần vẽ lại giao diện (ms) |
|---|---|---|---|---|---|---|---|---|---|---|
| T01 | 50 quân và 100 quái | 71, 95, 11 | 3,5 → **3,9** | 284 → **257** | 6,1 → **7,0** | 1,0 → **1,0** | 125 → **125** | 1648 → **1648** | 756 → **754** | 1,20 → **1,50** |
| T02 | 100 quân và 300 quái | 121, 282, 24 | 5,1 → **4,1** | 196 → **244** | 8,1 → **7,1** | 2,1 → **1,7** | 128 → **128** | 3041 → **3032** | 823 → **826** | 1,30 → **2,10** |
| T03 | 200 quân và 500 quái | 220, 479, 38 | 4,9 → **4,7** | 202 → **212** | 8,4 → **8,1** | 2,7 → **2,8** | 142 → **142** | 3753 → **3753** | 822 → **823** | 1,50 → **1,70** |
| T04 | 200 quân và 1.000 quái | 220, 961, 38 | 6,8 → **6,8** | 146 → **146** | 11,5 → **11,4** | 5,1 → **5,4** | 142 → **142** | 3921 → **3922** | 831 → **836** | 1,70 → **2,00** |
| T05 | 200 quân và 2.000 quái | 220, 1959, 56 | 9,4 → **9,1** | 107 → **110** | 16,2 → **16,1** | 8,6 → **8,7** | 143 → **143** | 3892 → **3889** | 832 → **832** | 2,10 → **2,50** |
| T06 | 4 Boss cùng lúc | 168, 200, 36 | 4,1 → **3,6** | 243 → **277** | 7,2 → **6,5** | 1,8 → **1,6** | 136 → **136** | 2690 → **2729** | 834 → **831** | 1,20 → **1,60** |
| T07 | Titan T35 và T36 cùng chiến đấu | 83, 388, 16 | 5,0 → **5,3** | 200 → **189** | 8,0 → **9,2** | 2,1 → **2,2** | 238 → **238** | 3121 → **3120** | 826 → **835** | 1,30 → **1,70** |
| T08 | 60 pháo đồng loạt khai hỏa | 120, 390, 37 | 4,8 → **4,9** | 208 → **202** | 7,5 → **8,0** | 2,0 → **2,2** | 140 → **140** | 3232 → **3232** | 833 → **836** | 1,00 → **1,90** |
| T10 | Không quân đánh quái bay | 65, 113, 2 | 2,1 → **2,1** | 465 → **467** | 3,3 → **3,5** | 0,4 → **0,5** | 124 → **124** | 1819 → **1820** | 831 → **834** | 1,40 → **1,30** |

Số quân gồm cả thợ mỏ và quân có sẵn. Hạt giống 20261223, trận 4242, camera ở giữa trận, mức phóng 4,6. Bốn lượt mỗi bản, mỗi lượt 90 khung sau khi làm nóng; bảng ghi trung vị.

**Kết luận:** hai bản ngang nhau; chênh lệch từng bài nằm hai phía và cỡ dao động của máy ảo. Số lần vẽ và số tam giác không đổi, tức không giảm hình. Phần tăng thật là giao diện: mỗi lần vẽ lại lâu hơn nhiều nhất 0,9 ms, chạy khoảng 7 lần mỗi giây. FPS quy đổi chỉ tính CPU, FPS thật trên máy bạn còn tùy card đồ họa và sẽ thấp hơn.

### Mở bản đồ lớn và chuyển quân đoàn liên tục

Tổng một khung gồm mô phỏng, chuẩn bị vẽ và giao diện (vẽ lại 0,15 giây một lần như trong game). Chuyển quân đoàn: cứ ba khung bấm một phím từ 1 tới 9, chín nhóm chia đều 200 quân. Bản trước không có quân đoàn nên hai dòng đó chỉ có số của bản này.

| Cảnh | Tình huống | ms mỗi khung | ms P95 | Một lần vẽ lại giao diện (ms) |
|---|---|---|---|---|
| T03 · 200 quân và 500 quái | trận thường | 7,6 → **8,2** | 14,5 → **15,8** | 2,79 → **3,58** |
| T03 · 200 quân và 500 quái | mở bản đồ lớn | 7,0 → **6,7** | 12,8 → **12,5** | 2,60 → **3,94** |
| T03 · 200 quân và 500 quái | chuyển quân đoàn liên tục | **10,2** | **18,9** | **3,21** |
| T03 · 200 quân và 500 quái | bản đồ lớn và chuyển quân đoàn | **8,3** | **16,4** | **3,33** |
| T05 · 200 quân và 2.000 quái | trận thường | 13,7 → **15,1** | 25,2 → **28,9** | 2,94 → **5,11** |
| T05 · 200 quân và 2.000 quái | mở bản đồ lớn | 15,1 → **14,7** | 27,9 → **29,3** | 4,21 → **5,55** |
| T05 · 200 quân và 2.000 quái | chuyển quân đoàn liên tục | **17,4** | **31,9** | **3,81** |
| T05 · 200 quân và 2.000 quái | bản đồ lớn và chuyển quân đoàn | **14,9** | **28,2** | **3,91** |

### Phần chiến trường bị giao diện che

Đếm trên lưới 2 điểm ảnh, chỗ chồng nhau chỉ tính một lần. Cùng một cảnh, cùng số quân. Con số là phần trăm màn hình bị che; “không chọn” và “đang chọn quân” là hai trạng thái không mở bảng nào.

| Chế độ | Màn hình | Không chọn: trước → sau | Đang chọn quân: trước → sau | Đang mở bảng xây: trước → sau |
|---|---|---|---|---|
| Thử thách | 1366 × 768 | 26,5% → **11,5%** | 29,6% → **14,7%** | 22,4% → **22,1%** |
| Thử thách | 1920 × 1080 | 11,4% → **7,3%** | 12,9% → **9,8%** | 11,4% → **12,7%** |
| Thử thách | 1280 × 720 | 25,5% → **11,8%** | 29,0% → **14,9%** | 25,5% → **23,8%** |
| Chiến dịch (M08, bảng hướng dẫn đã thu gọn) | 1366 × 768 | 35,8% → **13,0%** | 38,9% → **16,2%** | 32,1% → **23,6%** |
| Chiến dịch (M08, bảng hướng dẫn đã thu gọn) | 1920 × 1080 | 16,3% → **8,6%** | 17,9% → **11,1%** | 16,3% → **14,0%** |
| Chiến dịch (M08, bảng hướng dẫn đã thu gọn) | 1280 × 720 | 35,6% → **14,0%** | 39,2% → **17,1%** | 35,6% → **26,0%** |

Ở bản này bảng hướng dẫn chiến dịch mở đủ 14 giây đầu mỗi đợt rồi tự thu, bấm tiêu đề để mở lại. Trong lúc mở đủ, ở 1366 × 768, giao diện che 18,9% khi không chọn và 22,1% khi đang chọn quân (bản trước 35,8% và 38,9%, luôn mở đủ).

### Số thao tác để cứu mặt trận Nam khi đang chỉ huy ở Bắc

| | Bản trước | Bố cục RTS |
|---|---|---|
| Thao tác | 5 | **2** (phím số quân đoàn, bấm phải thẻ Nam) |
| Camera rời mặt trận Bắc | 2 lần | **0** |

Đo bằng `tools/kiem_thu/do_thao_tac.py`.


## Đọc trước: giới hạn của số đo

- Máy đo là máy ảo 2 nhân CPU, **không có card đồ họa**. Bộ dựng hình là `ANGLE (Mesa, Vulkan 1.4.335 (llvmpipe (LLVM 20.1.2 256 bits) (0x00000000)), llvmpipe)` (chạy bằng CPU).
- Vì vậy **không có con số FPS thật trên card đồ họa** trong báo cáo này. FPS ở bảng dưới được quy đổi từ thời gian CPU của một khung hình: mô phỏng, trí tuệ, tìm đường, chuẩn bị lệnh vẽ, giao diện chồng. Các lệnh gửi sang card được thay bằng lệnh rỗng khi đo, để thời gian chờ dựng hình bằng phần mềm không lẫn vào.
- Trên máy có card đồ họa, FPS thật là số nhỏ hơn giữa số ở đây và sức của card. Số lần vẽ, số tam giác và lượng dữ liệu gửi sang card là số đếm chính xác, không phụ thuộc máy, và cho biết card nhẹ đi bao nhiêu.
- Tốc độ máy ảo lên xuống theo thời điểm. Trước và sau mỗi bài có đo một khối việc cố định, rồi quy mọi thời gian về cùng tốc độ máy. Cột “1% thấp” vẫn dao động mạnh vì chịu ảnh hưởng của việc máy ảo bị giành CPU; đừng dùng cột đó để kết luận.
- Muốn có FPS thật trên máy của bạn: mở `kiem_thu.html`, bấm **Đo hết** ở bảng kiểm thử (khoảng 4 phút), rồi **Chép kết quả**. Bảng đó ghi cả tên card đồ họa.

Mỗi bài đo 240 khung hình sau 40 khung khởi động, màn hình 1366 × 768, cùng hạt giống ngẫu nhiên, hai bản đo xen kẽ, 2 lượt mỗi bản. Quân và quái chết bao nhiêu được bù bấy nhiêu mỗi nửa giây để tải không giảm dần. Bản “trước” là mã ngày 23/12 (commit 3bfbcc1), bản “sau” là bản bàn giao. Về hình, bản trước được đặt ở mức quái 3D cao nhất mà nó cho phép (140 suất), bản sau ở mặc định mới (200 suất), nên bản sau vẽ nhiều hơn mà vẫn phải nhẹ hơn.

Bản sau chạy luật mới của ngày 24/12: một Siêu Căn Cứ to gấp ba đứng yên thay cho ba căn cứ, thêm 9 thợ mỏ, quái biết săn thợ và chiếm mỏ. Số quân và số quái của mỗi bài giữ nguyên như bản trước, nên bảng dưới gồm cả phần tải mà luật mới thêm vào.

## Kết quả chính

| Bài | Nội dung | ms mỗi khung (CPU) | FPS trung bình quy đổi | ms P95 | FPS 1% thấp | Lần vẽ | Nghìn tam giác |
|---|---|---|---|---|---|---|---|
| T01 | 50 quân và 100 quái | 18,5 → **6,9** | 54 → **146** | 33,9 → 16,7 | 15 → 33 | 398 → **120** | 1.344 → 1.328 |
| T02 | 100 quân và 300 quái | 19,3 → **7,7** | 52 → **130** | 33,9 → 17,5 | 17 → 31 | 582 → **125** | 2.391 → 2.346 |
| T03 | 200 quân và 500 quái | 25,1 → **11,8** | 40 → **85** | 48,9 → 25,5 | 12 → 22 | 591 → **133** | 3.074 → 3.342 |
| T04 | 200 quân và 1.000 quái | 28,9 → **15,5** | 35 → **64** | 56,7 → 35,5 | 12 → 14 | 586 → **140** | 3.164 → 3.567 |
| T05 | 200 quân và 2.000 quái | 27,9 → **12,5** | 36 → **80** | 68,4 → 29,6 | 10 → 21 | 585 → **139** | 3.117 → 3.504 |
| T06 | 4 Boss cùng lúc | 19,3 → **7,6** | 52 → **131** | 33,9 → 16,2 | 19 → 28 | 737 → **135** | 2.534 → 2.271 |
| T07 | Titan T35 và T36 cùng chiến đấu | 25,0 → **12,5** | 40 → **80** | 41,2 → 25,4 | 13 → 27 | 684 → **234** | 2.355 → 2.921 |
| T08 | 60 pháo đồng loạt khai hỏa | 24,1 → **9,3** | 41 → **108** | 41,3 → 17,0 | 14 → 37 | 506 → **130** | 2.490 → 2.727 |
| T09 | 60 xe tên lửa và hiệu ứng nổ | 36,9 → **15,5** | 27 → **65** | 88,0 → 37,7 | 7 → 11 | 426 → **123** | 2.308 → 2.155 |
| T10 | Không quân đánh quái bay | 13,9 → **5,3** | 72 → **189** | 20,4 → 9,7 | 34 → 36 | 290 → **121** | 1.622 → 1.646 |
| T11 | 600 quái dồn qua khe hẹp rồi tỏa ra | 11,7 → **6,5** | 85 → **154** | 18,6 → 15,4 | 34 → 40 | 154 → **123** | 1.065 → 1.007 |
| T12 | 8 chỉ huy bầy đàn và 600 quái | 27,9 → **14,3** | 36 → **70** | 52,3 → 31,0 | 13 → 24 | 836 → **155** | 3.039 → 3.367 |
| T13 | Thiên tai kết hợp giao tranh lớn | 31,3 → **16,2** | 32 → **62** | 71,8 → 41,1 | 8 → 15 | 590 → **141** | 3.136 → 3.469 |
| T14 | Phóng to thu nhỏ và kéo camera liên tục | 18,5 → **8,5** | 54 → **117** | 35,7 → 19,8 | 13 → 24 | 407 → **106** | 1.572 → 1.356 |
| T16 | Toàn bộ cơ chế cùng lúc | 60,4 → **32,5** | 17 → **31** | 126,8 → 83,2 | 5 → 8 | 1.054 → **264** | 3.416 → 3.525 |

## Chi phí theo phần

| Bài | Bước mô phỏng (ms) | Trí tuệ quái (ms) | Tìm đường (ms) | Giãn cách, va chạm (ms) | Phần vẽ trên CPU (ms) | Gửi sang card mỗi khung (MB) |
|---|---|---|---|---|---|---|
| T01 | 3,0 → **2,5** | 1,0 → 0,7 | 0,5 → 0,8 | 0,6 → 0,4 | 15,7 → **5,0** | 0,5 → 0,3 |
| T02 | 5,2 → **3,6** | 2,3 → 1,2 | 0,3 → 0,9 | 1,8 → 0,8 | 15,7 → **5,3** | 0,7 → 0,4 |
| T03 | 9,4 → **6,8** | 3,6 → 2,5 | 0,5 → 1,3 | 4,0 → 1,9 | 18,2 → **7,5** | 0,9 → 0,4 |
| T04 | 18,8 → **11,2** | 6,8 → 5,0 | 0,3 → 1,1 | 10,5 → 3,7 | 17,4 → **8,7** | 1,0 → 0,4 |
| T05 | 26,8 → **11,4** | 9,7 → 5,1 | 0,3 → 0,7 | 15,3 → 4,3 | 12,3 → **5,6** | 1,0 → 0,4 |
| T06 | 4,7 → **3,6** | 1,7 → 1,0 | 0,3 → 1,1 | 1,8 → 0,8 | 15,7 → **5,2** | 0,8 → 0,4 |
| T07 | 6,8 → **4,8** | 2,8 → 1,5 | 0,0 → 0,9 | 2,7 → 1,0 | 20,6 → **9,1** | 0,7 → 0,4 |
| T08 | 7,2 → **3,8** | 2,9 → 1,5 | 0,4 → 0,9 | 3,0 → 0,9 | 18,8 → **6,6** | 1,0 → 0,7 |
| T09 | 11,0 → **6,0** | 4,6 → 2,3 | 0,5 → 1,1 | 4,3 → 1,4 | 20,1 → **10,2** | 1,7 → 0,9 |
| T10 | 1,3 → **0,8** | 0,2 → 0,1 | 0,0 → 0,0 | 0,5 → 0,2 | 12,7 → **4,4** | 0,4 → 0,3 |
| T11 | 5,8 → **4,8** | 2,1 → 1,7 | 0,0 → 1,1 | 3,2 → 1,4 | 8,5 → **3,7** | 0,0 → 0,1 |
| T12 | 12,5 → **9,0** | 5,5 → 3,7 | 0,0 → 1,7 | 5,8 → 2,3 | 19,3 → **8,6** | 1,0 → 0,6 |
| T13 | 19,2 → **10,2** | 8,0 → 4,4 | 0,5 → 1,3 | 8,6 → 2,9 | 19,4 → **9,3** | 1,0 → 0,5 |
| T14 | 5,2 → **4,0** | 2,1 → 1,3 | 0,3 → 1,2 | 1,9 → 0,7 | 14,8 → **5,8** | 0,8 → 0,6 |
| T16 | 43,1 → **21,1** | 14,8 → 8,4 | 0,0 → 2,3 | 24,4 → 6,6 | 34,5 → **17,7** | 1,4 → 0,9 |

## Tải trang và bộ nhớ

| Mục | Trước | Sau |
|---|---|---|
| Thời gian mở trang trên máy đo | 62 giây | 61 giây |
| RAM của trang sau khi tải (JavaScript và vùng đệm) | 732 MB | 414 MB |
| Bộ nhớ card đồ họa: ảnh (tính theo lệnh cấp phát) | 1.048 MB | 1.046 MB |
| Bộ nhớ card đồ họa: hình khối | 150 MB | 26 MB |
| Bộ nhớ card đồ họa: tổng | 1.327 MB | 1.200 MB |

## TEST 15: chơi lại 10 trận liên tiếp

| Trận thứ | RAM trước (MB) | RAM sau (MB) | Hình khối còn giữ: trước | sau | Ảnh còn giữ: trước | sau |
|---|---|---|---|---|---|---|
| 1 | 850 | 545 | 844 | 302 | 149 | 173 |
| 2 | 853 | 557 | 866 | 302 | 150 | 173 |
| 3 | 853 | 557 | 873 | 302 | 150 | 173 |
| 4 | 854 | 558 | 880 | 302 | 150 | 173 |
| 5 | 854 | 558 | 887 | 302 | 150 | 173 |
| 6 | 854 | 558 | 894 | 302 | 150 | 173 |
| 7 | 854 | 558 | 901 | 302 | 150 | 173 |
| 8 | 854 | 558 | 908 | 302 | 150 | 173 |
| 9 | 854 | 558 | 915 | 302 | 150 | 173 |
| 10 | 854 | 558 | 922 | 302 | 150 | 173 |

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
