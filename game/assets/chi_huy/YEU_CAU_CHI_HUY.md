# ELYSION-9  /  TIỀN ĐỒN TINH THẠCH
## Yêu cầu triển khai hai chỉ huy

Claude, hãy tích hợp hai tướng dưới đây vào dự án hiện hành, chạy thử và trả mã đã sửa kèm hướng dẫn cài đặt, danh sách tệp thay đổi và kết quả kiểm thử. Đọc commanders.json để lấy hệ số. Xem reference.cjs và check.cjs để đối chiếu logic. Chạy `node check.cjs` trong thư mục này. Đây là kiểm thử logic độc lập, cần kiểm thử thêm trong trận.

Thư mục base-23-12 chứa nguyên 5 tệp của Cap_nhat_23_12_Sua_Than_Titan.zip, gồm bundle js/game.js và bốn tệp Titan. Đây là bản cập nhật từng phần. Nếu đã có dự án mới hơn, đối chiếu rồi ghép vào mã nguồn hiện hành, giữ các sửa đổi mới. Nếu thiếu HTML, trình đóng gói hoặc mô hình, vẫn hoàn thành phần có thể sửa và ghi rõ phần chưa chạy được. Không ghi đè bản gốc. Không sửa thân, khớp, thông số hoặc kỹ năng Titan. Không thêm tướng thứ ba.

| 01 · PHÁO BINH | 02 · BỘ BINH |
|:---:|:---:|
| ![Tướng Pháo binh](assets/01-phao-binh.webp) | ![Tướng Bộ binh](assets/02-bo-binh.webp) |
| Khống chế từ xa bằng pháo và tên lửa | Mở một mặt trận mới bằng quân đổ bộ |

### 01 / Chọn tướng

Trong sảnh trước khi vào trận, hiển thị hai thẻ ảnh dọc 2:3. Dùng nguyên hai tệp WebP 1024 × 1536. Giữ rõ mặt, giáp và vũ khí, đặt nội dung bên dưới ảnh. Thẻ được chọn có viền sáng, dấu chọn và hai nội tại cùng mô tả chiêu. Dùng màu cam cho pháo binh, xanh lam cho bộ binh. Hỗ trợ chuột và chạm. Khóa lựa chọn đến hết trận. Khi nạp lại sảnh không cộng dồn chỉ số. Dùng ảnh nhỏ cạnh nút chiêu trong trận.

Đề xuất dùng chung ô F và nút cảm ứng hiện có. Tướng 1 dùng Pháo kích, tướng 2 dùng Mưa Thép Đổ Bộ. Chỉ được gọi chiêu của tướng đã chọn. Hiện vòng ngắm, báo đỏ khi không hợp lệ, cho phép hủy trước xác nhận. Giữ màn hướng dẫn Pháo kích, bản trình diễn và chế độ cũ chạy được khi chưa có dữ liệu tướng. Chỉ áp dụng nội tại cho quân thuộc người chơi tương ứng, dùng danh sách cho phép. Mọi Titan kể cả bản bổ sung về sau đều nằm ngoài phạm vi.

### 02 / Tướng Pháo binh

| Nội tại | Cách tính | Pháo Binh G | Xe Phóng Tên Lửa H |
|---|---|---:|---:|
| Ưu thế hỏa lực | Tầm tối đa ×1,20 | 144 → 172,8 | 112 → 134,4 |
| Tiếp đạn tự động | Chu kỳ bắn ×0,80 | 7 → 5,6 giây | 12 → 9,6 giây |

Chỉ áp dụng cho phao và ten_lua. Giữ tầm tối thiểu 20 và 18, điều kiện dừng, thời gian triển khai và số đạn. Bản 23/12 có 16 tên lửa mỗi loạt. Giảm thời gian chờ giữa các loạt, giữ khoảng cách từng quả. Nhân với các hệ số công nghệ, loại đạn và địa hình đang có đúng một lần. Đồng bộ vòng tầm bắn, tìm mục tiêu, điều kiện dừng và quyết định khai hỏa. Không sửa bảng ee toàn cục. Pháo Thủ Nặng, Pháo Siêu Trọng và Pháo Phòng Không không nhận hai nội tại này.

**Chiêu F · Pháo kích.** Giữ strikeAt, số lượt tích trữ, thời gian nạp, đạn, vùng tác động, hiệu ứng và miễn nhiễm hiện tại. Không nhân hai nội tại lên Pháo kích.

### 03 / Tướng Bộ binh

| Đơn vị | Ý chí thép · Máu tối đa | Quân đoàn xung kích · Sát thương |
|---|---:|---:|
| Xạ Thủ, Lính Bắn Tỉa, Lính Chống Tăng, Vệ Binh Khiên, Pháo Thủ Nặng | +25% | +20% |
| Thợ Sửa Chữa | +25% | Không đổi |
| Praetor, Inferno, Atlas | +15% | +15% kể cả kỹ năng |

Áp dụng cho quân mua, quân Nhà Lính và quân tiếp viện. Pháo Thủ Nặng theo nhóm bộ binh của bảng này. Khi sinh mới, quân đầy máu theo mức mới. Khi tái triển khai, giữ HP thực, thời gian hồi và trạng thái. Không tăng sửa chữa. Theo dõi chủ sở hữu của đạn, vùng cháy, đòn cận chiến và hiệu ứng kéo dài để tính sát thương đúng một lần, kể cả khi nguồn đã chết. Sát thương khoang tính riêng.

### 04 / Mưa Thép Đổ Bộ

Bấm F, chọn tâm, xem trước khu vực bán kính 30 ô và xác nhận. Hồi 300 giây mô phỏng tính từ lần xác nhận hợp lệ, sẵn sàng đầu trận, không tích lượt. Miễn phí. Mỗi lần gọi thêm đúng 20 bộ binh và 2 tổ SM đầy đủ. Tất cả 26 quân tồn tại đến khi chết. Không thu hồi quân đang có, không yêu cầu huấn luyện, không thay thế đợt cũ. Đủ 200/200 vẫn gọi đủ 26.

| Giây từ lúc xác nhận | Lực lượng chạm đất | Vị trí |
|---|---|---|
| 0–2 | Báo tọa độ, khoang đang bay | Xác định hướng địch đông nhất |
| 2–3 | 2 Praetor + 4 Vệ Binh Khiên | Tuyến trước |
| 3–4 | 2 Inferno | Một mỗi cánh |
| 4–6 | 8 Xạ Thủ + 2 Pháo Thủ Nặng | Trung tâm |
| 6–8 | 3 Lính Chống Tăng + 2 Lính Bắn Tỉa | Tuyến sau |
| 8–10 | 2 Atlas + 1 Thợ Sửa Chữa | Hậu tuyến |

Đây là mốc chạm đất trong điều kiện bình thường. Truyền thời gian rơi vào dropPod ngay khi xác nhận. Giữ weather.dropDelay một lần. Không chờ tới mốc rồi cộng thêm thời gian rơi. Chỉ dùng 26 khoang đơn. Gọi dropSquad cho từng Xạ Thủ sẽ nhân sai quân số. Với từng SM, dùng đúng kiểu praetor, inferno, atlas.

Trước khi tiêu hồi chiêu, tìm đủ 26 điểm đáp hợp lệ theo kích thước, lớp di chuyển, khoảng cách giữa khoang, địa hình và vùng cấm gần ổ quái. Tìm điểm thay thế trong vòng 30 ô. Nếu thiếu chỗ, báo người chơi đổi tâm, không gọi dở, không mất lượt. Nếu không thấy địch, dùng hướng từ căn cứ gần nhất tới tâm. Sau khi đáp, nhận lệnh bình thường và dùng AI gốc, không ép đi theo đường cố định.

- Mỗi khoang lần đầu gây 200% sát thương va chạm gốc. Trong podHit giữ suy giảm theo khoảng cách và bỏ qua final, boss, titan như cũ. Không tăng bán kính nổ, không nhân nội tại sát thương của lính vào va chạm.
- Từng quân nhận ×0,60 sát thương phải chịu trong 5 giây và ×1,30 tốc độ chạy trong 10 giây từ lúc chính nó đáp. Dùng hạn kết thúc tuyệt đối theo đồng hồ mô phỏng. Không làm mới khi đóng khoang, vào căn cứ hay tái triển khai.
- Giữ toàn bộ kỹ năng và hoạt ảnh của từng SM. Inferno chỉ khai hỏa khi AI có mục tiêu hợp lệ. Không tạo một đòn miễn phí ngoài bộ kỹ năng.

### 05 / Các chỗ dễ gây lỗi trong js/game.js

1. **Nguồn quân.** Truyền source, castId, teamId từ dropPod qua stepPods vào spawnDef trước smJoin. Giữ các trường khi pack, relaunch, arrive, qua cargo và lưu trận nếu có. Tách cờ firstLanding dùng một lần khỏi source tồn tại suốt đời.
2. **Quân số.** Tạo hàm đếm quân chính quy. Đếm defs, khoang quân chưa đáp, cargo và khoang đã khóa như pending hiện hành, bỏ mọi bản ghi nguồn steelRain. Khoang đang đóng vẫn thuộc defs, không đếm hai lần. Kiểm tra canDrop, Nhà Lính, chỉ số HUD nd, kiểm tra giới hạn trong sảnh thử và mọi nơi dùng defs.length cho hạn mức. Giữ ngưỡng 150 riêng của Nhà Lính và dc=200. Vẫn giữ viện quân trong mô phỏng, chọn quân, chiến đấu và tìm đường. Hiện ví dụ “200/200 · +26 viện quân”. Không tăng dc và không lấy tổng trừ cố định 26.
3. **Suất SM mua.** Ở canDrop và sbPlace, chỉ kiểm tra SM chính quy, kể cả đang trong khoang. Một người chưa mua SM vẫn có thể mua một tổ khi đủ tài nguyên và còn 3 chỗ, dù đã có viện quân. Không đổi giới hạn Titan hoặc nới kiểm tra cho loại khác.
4. **Đội hình.** smTeam hiện dùng một this.smT. Đổi thành Map theo ID đội. Mỗi lần dùng chiêu tạo hai ID riêng theo castId và cánh trái/phải. Cùng chỉ số cánh nhận một Praetor, một Inferno và một Atlas. Tổ mua có ID riêng. Không ghép theo thứ tự đáp. Tách mem, focus, mode, hướng và đồng hồ. smMate, smLead, smSlot chỉ tra trong đội. Khi Praetor chết, Inferno rồi Atlas kế nhiệm trong tổ đó. Nếu Praetor chết trước lúc đồng đội đáp, vẫn giữ ID cho khoang đang bay. Chỉ dọn đội khi không còn thành viên sống, chờ đáp hay đang vận chuyển.
5. **Vòng đời.** Khi tạm dừng, dừng đồng hồ. Khi kết thúc hoặc chơi lại, xóa hàng đợi, bộ đếm và trạng thái đội cũ. Đừng dùng setTimeout theo đồng hồ máy. Mỗi lần ra lệnh chỉ tạo một đợt kể cả khi nhấp đúp.

### 06 / Kiểm thử nghiệm thu trong trận

| Tình huống | Kết quả bắt buộc |
|---|---|
| Chọn 1 rồi chơi lại chọn 2 | Không còn buff pháo, nút F đổi đúng, không dùng được cả hai chiêu |
| Pháo binh với công nghệ nạp ×0,85, đạn thường | 7 × 0,85 × 0,8 = 4,76 giây khi không có hệ số khác |
| Bấm chiêu vào vùng cấm, hủy, hoặc bấm khi đang hồi | Không sinh quân, không mất lượt mới |
| Đủ 200 quân gồm 1 tổ SM, dùng một lần | 226 quân thực tế, 200/200, 3 tổ SM riêng, tài nguyên giữ nguyên |
| Có 146 quân chính quy và 26 viện quân | Nhà Lính vẫn có thể ra thêm 4 nếu đủ điều kiện |
| 197 quân chưa mua SM, đã gọi viện quân | Mua được 1 tổ chính quy khi đủ tiền, không mua được tổ thứ hai |
| Giết chỉ huy một tổ, chuyển khoang tổ còn lại | Đúng đội kế nhiệm, không ghép nhầm, không hồi đầy hoặc nhân buff |
| Tái triển khai sau 10 giây | Vẫn miễn giới hạn, không còn bảo vệ, tăng tốc hoặc nhân đôi va chạm |
| Dùng 5 lần, không ai chết, ban đầu 200 và 1 tổ SM | 330 thực, 200/200, 130 viện quân, 11 tổ SM. Đo FPS và kiểm tra nhắm mục tiêu |
| T35, T36, công trình, xe tăng, quái | Không nhận buff tướng. Boss giữ miễn nhiễm va chạm |
| Tạm dừng giữa đợt, chơi lại trước khi đáp hết | Không có quân rơi sót sang trận sau |

Giao bản sửa có thể chạy với tài nguyên dự án, đánh dấu từng mục đã thử hoặc còn thiếu. Giữ nguyên mọi hệ thống ngoài phạm vi hai tướng.
