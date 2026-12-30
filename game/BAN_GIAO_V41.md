# Bàn giao V41.1 · Bố cục RTS, chín quân đoàn, mặt trận, hậu cần, dừng chiến thuật

Ngày 25/12/2026. Bản này đi tiếp từ gói ngày 25/12 (V36 đã chia tệp, hai chương chiến dịch, Titan, Siêu Căn Cứ). Gói cũ còn nguyên, là bản để quay lại khi cần.

## 0. V41.1 sửa gì so với V41
**Lỗi trắng chiến trường.** Hình “mặt buồn” mờ ở góc trái trên của vùng trắng là dấu của Chrome khi mất kết nối với card đồ họa. V41 không xử lý việc này nên trắng luôn trong khi trận vẫn chạy.

Bây giờ khi việc đó xảy ra:
1. Trận đứng yên ngay, hiện bảng **Đang nối lại card đồ họa**.
2. Nối lại được, thường trong một hai giây: bảng đổi thành **Hình đã trở lại**, bấm **Chơi tiếp**, trận đi tiếp đúng chỗ cũ.
3. Không nối lại được sau bảy giây: bấm **Cất trận và tải lại**. Trang tải lại rồi mở đúng trận đang đánh, ở trạng thái tạm dừng. Dùng được ở Thử thách và Chiến dịch; Sân tập, Phòng thử phải mở lại từ đầu.

Dòng nhỏ cuối bảng ghi tên card đồ họa. Nếu lỗi còn lặp lại, chụp cả bảng đó gửi lại.

**Bớt nguy cơ xảy ra:** bộ nhớ card đồ họa lúc vào trận từ 1.251 MB còn 595 MB, hình giữ nguyên.

**Thử thách tự lưu ở đầu mỗi đợt.** Tắt trang rồi mở lại, sảnh có nút **Chơi tiếp trận dở**.

**Năm lỗi giao diện** ở màn hình tỉ lệ 125%, chủ yếu ở bản đồ chiến thuật: xem mục B của `BUG_REPORT.md`.

**Chưa chắc:** máy làm việc không có card đồ họa thật. Lỗi được dựng lại bằng cách ép trình duyệt cắt kết nối, nên phần tự khôi phục đã thử được, còn lý do máy của bạn bị cắt thì chưa biết chắc.

## 1. Mở game
1. Giải nén cả gói ra một thư mục.
2. Mở `index.html` bằng Chrome hoặc Edge bản mới. Không cần cài gì thêm.

**Về giao diện cũ:** Cài đặt → *Bố cục trong trận* → **Cổ điển**, hoặc nút **⚙** trong trận, hoặc nút **Dùng bố cục cũ** ở lời chào đầu tiên. Đổi giữa trận không mất quân, quặng hay lệnh.

**Về luật cũ của quái đặc biệt:** Cài đặt → *Quái đặc biệt trong Thử thách* → **Từ đợt 5**.

Tiến trình chiến dịch đã lưu ở trình duyệt dùng tiếp được nếu mở game ở đúng chỗ cũ. Mở ở thư mục khác thì trình duyệt coi là trang mới; bản lưu cũ vẫn nằm ở chỗ cũ, không bị ghi đè.

## 2. Thử tình huống Bắc – Nam trong một phút
Làm ở **Phòng thử** (chân màn hình đầu), không tốn tài nguyên.
1. Bảng bên phải: chọn **Xạ Thủ**, số lượng **5**. Bấm trái thẻ **Bắc** ở cạnh trái rồi bấm lên đất. Bấm thẻ **Nam**, bấm lên đất.
2. Bấm phím **,** để về căn cứ, bấm lên đất cạnh căn cứ: đây là toán dự bị. Bấm lại **Xạ Thủ** ở bảng để cất công cụ. Bấm đúp vào một người trong toán, rồi bấm **Gán** ở ô số 2.
3. Bảng bên phải: **Quái**, số lượng **10**, **Khuyển Thạch**. Bấm thẻ **Nam**, bấm lên đất gần quân của bạn. Bấm lại **Khuyển Thạch** để cất công cụ.
4. Bấm thẻ **Bắc** để về xem Bắc. Thẻ Nam đổi màu, ghi số quái và hai nguyên nhân.
5. **Bấm 2, rồi bấm phải vào thẻ Nam.** Quân dự bị lên đường, có lời xác nhận, camera vẫn ở Bắc.
6. Bấm trái thẻ Nam để xem. Thử nút **⁘** (phân tán), bấm phải vào một con quái để dồn hỏa lực, phím **\\** để rút lui.
7. **Shift + Tab** mở bảng Công trình, xây một trụ, rồi phím **Backspace** để đặt tiếp cùng loại. Bấm **1** hay **2** để quay lại quân đoàn.

## 3. Có gì mới
Danh sách đầy đủ ở `CHANGELOG.md`. Phím cũ và mới ở `docs/PHIM_VA_CHUOT.md`, trong game có ở Sổ tay.

| Mốc | Người chơi thấy gì |
|---|---|
| V37 | Màn hình thoáng, bốn bảng mở theo nhóm, cảnh báo bấm được, đổi bố cục giữa trận |
| V38 | Chuột phải ra lệnh, chín quân đoàn, mười mệnh lệnh, sáu đội hình, nối lệnh bằng Shift, đổi phím |
| V39 | Thẻ mặt trận theo từng màn, mức nguy hiểm kèm nguyên nhân, bản đồ chiến thuật bảy lớp |
| V40 | Bảng tuyển theo nhóm, sáu loại hay dùng, hàng đợi, tự bù quân theo biên chế, đặt lặp, mẫu công trình |
| V41 | Tốc độ 0× tới 2×, lập kế hoạch khi dừng, lời báo hệ quả phá ổ |

## 4. Trước và sau
Ảnh cùng cảnh, cùng camera nằm ở `docs/anh_chup/v41/`: `*_truoc.jpg` là bản cũ, `*_sau.jpg` là bản này.

| | Bản cũ | Bản này |
|---|---|---|
| Chi viện Nam khi đang chỉ huy ở Bắc | 5 thao tác, camera rời Bắc 2 lần | **2 thao tác, camera đứng yên** |
| Thử thách 1366 × 768, chưa chọn gì: bị che | 26,5% | **11,5%** |
| Thử thách 1920 × 1080 | 11,4% | **7,3%** |
| Chiến dịch 1366 × 768, bảng hướng dẫn đã tự thu (lúc mở đủ: 18,9%) | 35,8% | **13,0%** |
| CPU mỗi khung, 200 quân và 500 quái | 4,9 ms | 4,7 ms |
| CPU mỗi khung, 200 quân và 2.000 quái | 9,4 ms | 9,1 ms |

Mục tiêu “ít nhất 85% chiến trường thoáng khi chưa mở bảng” đạt ở Thử thách cả ba cỡ màn hình, kể cả lúc đang chọn quân, và ở Chiến dịch khi chưa chọn quân và bảng hướng dẫn đã tự thu. **Chưa đạt** ở Chiến dịch trong 14 giây đầu mỗi đợt, khi bảng hướng dẫn mở đủ, và lúc vừa có bảng đó vừa đang chọn quân trên màn hình nhỏ: 1366 × 768 còn 83,8% thoáng, 1280 × 720 còn 82,9%. Số đo đủ ở `PERFORMANCE_REPORT.md`.

## 5. Đã thử những gì
Thử trên bản dựng cuối, Chromium trong máy ảo, dựng hình bằng phần mềm. Danh sách từng bài: `docs/DANH_SACH_KIEM_THU.md`.

| Cách thử | Đã chạy | Kết quả |
|---|---|---|
| Bấm chuột, phím thật trên trang, bố cục RTS | Trọn trận từ sảnh, Boss, thua, chơi lại, tải lại trang, phòng thử, M05, sang M07 (24 mục); chọn quân và quân đoàn (40); bảng tuyển, xây (30); bản đồ (25); Bắc – Nam (20); cỡ màn hình (10); chữ và phím (9); phòng thử một phút (6); chơi 8 trận liên tiếp (4) | đạt hết |
| Bấm chuột, phím thật, bố cục Cổ điển | 32 mục của bản giao việc cũ, 28 mục Thử thách | đạt hết |
| Chuột phím và gọi luật trong trận | Dừng chiến thuật, tốc độ, đổi tab (32); mặt trận và điểm nguy cơ, đủ 12 màn (26); phá ổ, đợt sau, chỉ huy chết (16); mốc lưu 12 màn | đạt hết |
| Chỉ chạy mô phỏng, không vẽ | Mười lệnh, sáu đội hình qua khe, 200 quân (48); hậu cần, 199 và 200 quân (20); 387 tình huống trí tuệ bầy và năm bộ hành vi cũ; 4 trận so với bản gốc, tới 2.000 quái | đạt hết; 4 trận trùng bản gốc từng con số |
| Người chơi giả | 12 màn chiến dịch; M07–M09 đi qua giao diện RTS, có một lần thua và chơi lại từ mốc | thắng cả 12 |

## 6. Điểm khác tài liệu cũ, đã giữ theo bản đang chạy
- Tài liệu cũ ghi căn cứ định kỳ cấp thêm thợ. Bản đang chạy chỉ có thợ sẵn đầu trận và Nhà Máy Khai Thác. Giữ theo bản đang chạy, không cộng hai nguồn.
- Quy tắc dự án nhắc ba vị chỉ huy; game có hai vị (Pháo binh và Bộ binh). Không tự thêm.
- Tổ Hợp SM không có thời gian huấn luyện trong game; chỉ Titan có thời gian lắp. Bảng tuyển ghi đúng như vậy.
- Quy tắc dự án ghi quái đặc biệt từ đợt 10, mã cũ chạy từ đợt 5. Bản này theo đợt 10 ở Thử thách, có công tắc về đợt 5. Chiến dịch giữ kịch bản từng màn.
- Bản đồ không có ổ bay hay tổ axit riêng nên không tạo thêm. Cửa hầm là đường hầm của Boss Đào hầm.
- Thợ Sửa Chữa chỉ chữa quân và căn cứ, không sửa công trình, đúng luật cũ.

## 7. Còn lại
- Chưa có số FPS trên card đồ họa thật. Môi trường làm việc chỉ có bộ dựng phần mềm. Trong thư mục `game`, chạy `node tools/build.mjs` rồi mở `kiem_thu.html`, bấm **Đo hết** để có số của máy bạn.
- Chưa có người thật chơi bố cục RTS. Mục tiêu 75% thời gian cho quyết định quân sự mới là hướng thiết kế, chưa đo.
- Điểm nguy cơ là giả thuyết cần chỉnh theo cảm nhận: `RTS_THREAT` trong `src/config/fronts-data.js`.
- Cảm ứng mới thử ở mức nút lệnh và bố cục, chưa chơi trên điện thoại thật. Chưa mở bằng Firefox, Safari. Chưa kiểm âm thanh bằng tai.
- Bản chơi trên web chưa cập nhật, đang chờ bạn cho phép.
