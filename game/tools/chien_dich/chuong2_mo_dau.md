# Chương 2 · “Tiếng đáp”

Tài liệu thiết kế sáu màn M07–M12. Phần 5 và 6 được sinh tự động từ dữ liệu game đang chạy (`tools/chien_dich/tai_lieu_c2.py`), nên số liệu ở đây luôn khớp với bản chơi.

## 1. Nối từ Chương 1

Chương 1 “Ba nhịp gõ” kết thúc ở M06: ba nguồn phát dưới đất im tiếng, chuyến tàu quặng cuối vượt tầng mây, rồi trong khoang hàng có ba tiếng gõ và máy thu bắt được ba tiếng đáp lại từ hướng Trái Đất. Chương 2 bắt đầu hai tuần sau đó. Không câu nào của Chương 1 bị sửa.

Những gì Chương 1 đã cho biết và Chương 2 dùng lại:

- Tiếng gõ vang lên mỗi lần mũi khoan dừng (M02). Ở M09, mặt hồ axit nổi sóng mỗi lần giàn khoan dừng.
- Con chỉ huy ngã thì một phần bầy đứng yên đúng hai giây (M05). M10 dựng cả màn quanh luật này.
- Tướng Pháo binh nắm hỏa lực hạm đội, nói bằng số liệu. Tướng Bộ binh nắm lực lượng đổ bộ, nói về người của mình. Chân dung, tên gọi và cách nói giữ nguyên.

## 2. Mạch truyện (có tiết lộ nội dung)

| Màn | Chuyện gì xảy ra | Điều vừa biết thêm |
|---|---|---|
| M07 | Chuyến quặng đầu cho hạm đội bốn mươi ngày điện. Phải mở ba mỏ cùng lúc. | Bầy đêm nào cũng lên cao điểm nhìn ta đổi ca. Chúng tránh máy khoan. Tàu tiếp tế mất liên lạc. |
| M08 | Tìm được tàu tiếp tế. Hàng còn nguyên. | Chúng bay đúng vào chỗ hở của lưới phòng không. Chúng nuốt quặng để nghe. |
| M09 | Khoan sâu trên đảo giữa hồ axit. | Mũi khoan chạm một ống rỗng thẳng đứng, không phải do tự nhiên. |
| M10 | Giữ lòng chảo bốn cửa để đọc tín hiệu. | Chúng không dọa ta. Chúng báo cho nhau biết ta khoan ở đâu, rồi chạy tới chặn. |
| M11 | Đồn Cũ thất thủ từng lớp. | Đang thắng thế thì chúng bỏ đi hết, về giữ một nơi duy nhất. |
| M12 | Miệng Giếng: giàn khoan lạ mang số hiệu mỏ cuối cùng ở Trái Đất, mỏ mà Tướng Pháo binh đã ký lệnh đóng khi còn bốn mươi mốt người bên dưới. | Bầy canh giếng để thứ bên dưới ngủ yên. Chúng rút đi, giếng gõ bốn tiếng, và bộ đàm trên giàn khoan đọc tên con tàu của ta. |

Câu hỏi để ngỏ cho Chương 3: ai ở đầu bên kia bộ đàm, thứ gì vừa thức dậy, và quặng đang nằm trong khoang tàu là gì.

## 3. Mỗi màn dạy và thử một điều khác nhau

| Màn | Điều người chơi phải làm mà các màn khác không có |
|---|---|
| M07 | Chọn giữa giữ chắc hai mỏ và rải quân giữ cả ba, dùng đội cơ động ở giữa |
| M08 | Chia súng phòng không cho ba nhà máy khai thác, dùng máy bay lấp chỗ hở, giữ cửa dưới đất cùng lúc |
| M09 | Đánh trên đường đất hẹp giữa hồ axit, giữ giàn khoan chạy đủ 600 giây, dùng bùn làm chậm quái |
| M10 | Bốn hướng, tìm và hạ chỉ huy trước; bầy đổi quân theo cách ta đánh đợt trước |
| M11 | Lui có trật tự khỏi tuyến ngoài, đội dự bị chặn hai đường hầm sau lưng, bão tro làm pháo lệch |
| M12 | Ba giai đoạn: giữ bãi đáp, đánh ra phá ba ổ, qua cầu giữ đảo giữa giếng 60 giây |

## 4. Cơ chế dùng trong chương

- **Bản đồ mới:** dải 5400 × 600 ô chia sáu khúc 900 ô, tách khỏi bản đồ Chương 1. Chỉ tải khi vào Chương 2 (`data/ban_do/chuong2.js`, khoảng 2 MB). Thoát ra chế độ khác thì trả lại bản đồ cũ.
- **Nhóm quân có đích riêng:** mỗi đợt chia nhóm, mỗi nhóm có nơi vào, nơi tới (mỏ, nhà máy, một điểm hoặc căn cứ), độ trễ, và có thể đi vòng qua một điểm. Trên đường chúng vẫn tự tỏa ra và tự chọn mục tiêu, không chạy theo ray. Mỏ mất hoặc nhà máy sập thì nhóm chuyển sang đích kế, hết đích thì về căn cứ.
- **Chỉ huy bầy đàn:** tám loại quái đặc biệt đều là chỉ huy. Chỉ huy chết thì nhóm dưới quyền đứng yên 2 giây.
- **Bầy đã học** (M10 đợt 6 và 9, M12 đợt 11): lúc đợt bắt đầu, bầy xem 90 giây cuối của đợt trước ta gây sát thương bằng gì, chốt quân một lần và chọn cửa ít quân nhất. Trong đợt không gọi thêm quân để khắc chế. Lý do được nói ra bằng một câu bộ đàm.
- **Bộ đàm:** hai tướng nhắc theo tình huống thật (mỏ trống người, quái bay ngoài tầm phòng không, lính lội axit…). Mỗi câu một lần trong màn; kiến thức chung đã nghe ở màn trước thì không nhắc lại. Bấm vào là tắt, có nút “Xem chỗ đó”.
- **Báo cáo sau trận:** hai câu đầu ghép từ số liệu thật (lính, xe, máy bay, thợ đã mất, công trình đổ, quái hạ, Boss, chỉ huy, quặng đào được, ổ đã phá, số lần mất mỏ), sau đó mới tới lời kết riêng của màn. Thắng và thua có lời khác nhau.
- **Dồn hỏa lực:** chọn quân rồi bấm thẳng vào Boss, chỉ huy hoặc ổ quái. Quân đã chọn bỏ mục tiêu khác và bám theo nó cho tới khi nó chết. Đơn vị mà bài đang bảo dùng có vòng sáng bao quanh.
- **Thợ và mỏ:** mỗi màn có sẵn 6 thợ, xuống bằng khoang đổ bộ. Thợ ngã là mất người; muốn có thêm phải xây Nhà Máy Khai Thác (phím U). Mỏ phụ chỉ ra quặng khi có thợ khoan ở đó. Mất mỏ là mất luôn số quặng đang chứa trong mỏ (nhiều nhất bằng 75 giây khai thác), giành lại thì thợ phải thiết lập lại. Quái ở gần thấy thợ thì đuổi thợ trước.
- **Titan:** phải xây Nhà Máy Lắp Ráp Titan (phím I) rồi chờ lắp xong, như ở Thử thách.
- **Căn cứ:** Chiến dịch dùng căn cứ cỡ thường, đứng yên cả màn. Siêu Căn Cứ chỉ có ở Thử thách, Phòng thử và Hướng dẫn, vì bản đồ mỗi màn hẹp hơn nhiều.
- **Hồ axit:** quái Chương 2 lội được phần axit cạn mà không mất máu; quân ta mất 3% máu mỗi giây.
- **Lưu tiến trình:** thắng màn nào thì ghi vào trình duyệt và mở màn kế. Trong màn có mốc lưu để chơi lại từ giữa chừng; mốc mất khi tải lại trang.
