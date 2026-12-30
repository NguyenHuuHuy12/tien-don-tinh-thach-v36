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

## 5. Từng màn

### M07 · Vành đai khai thác (Vành Đai Quặng)

![Bản đồ M07](assets/chien_dich/M07.jpg)

> Chuyến quặng đầu tiên đã lên tới hạm đội. Kỹ sư trưởng tính xong phần của nó trong một buổi chiều: bốn mươi ngày điện và không khí.

- **Nhiệm vụ chính:** Chiếm M22, M23, M24. Qua tám đợt, đào đủ 6.000 quặng và còn giữ ít nhất hai mỏ.
- **Nhiệm vụ phụ:** Mất không quá ba thợ mỏ.
- **Thua khi:** Căn cứ bị phá, hoặc từ đợt 3 mất cả ba mỏ quá 45 giây.
- **Lực lượng đầu trận:** 12 Xạ Thủ, 4 Lính Chống Tăng, 3 Xe Tăng Trâu Rừng, 1 Pháo Binh; suất miễn phí: 2 × Pháo Binh, 2 × Xạ Thủ
- **Tài nguyên đầu trận:** 620 thép, 380 nguyên tinh, 220 plasma. **Thưởng mỗi đợt:** 420 / 240 / 130
- **Mốc lưu:** sau đợt 4 và sau đợt 6
- **Thưởng khi thắng:** mở màn kế, ghi dấu “đạt mục tiêu phụ” trên thẻ màn nếu hoàn thành nhiệm vụ phụ
- **Mốc bản đồ (toạ độ trong màn):** mỏ phụ: M22 (338, 116), M23 (498, 306), M24 (352, 488); cao điểm: H31 (330, 210), H32 (334, 392), H33 (590, 210); khe, cửa: K28 (430, 196), K29 (434, 412); cầu: L25 (684, 106), L26 (680, 304), L27 (680, 497); nơi quái vào: X21 (868, 104), X22 (868, 300), X23 (868, 496)

| Đợt | Tên | Quân số | Đường tới | Chuẩn bị | Việc phải làm | Qua đợt khi |
|---|---|---|---|---|---|---|
| 1 | Mỏ phía bắc | 22 Bọ Mảnh | X21 → M22 | 40 giây | Đưa bộ binh tới chiếm M22. Vách đá che một bên, nên chỉ cần quay súng về phía đông. | Chiếm được M22. |
| 2 | Chia quân | 26 Bọ Mảnh + 8 Khuyển Thạch | X22 → M23; X23 → M24 | 45 giây | Tách quân làm hai: kéo khung quanh một nửa rồi bấm M23, kéo khung quanh nửa còn lại rồi bấm M24. | Đang giữ cả M23 và M24. |
| 3 | Chỗ ít người nhất | 32 Khuyển Thạch | X22 → chỗ yếu nhất lúc đó | 26 giây | Chúng sẽ rẽ vào mỏ ít lính nhất. Đặt đội cơ động ở K28 hoặc K29 để chạy sang kịp. | Dọn đợt và còn giữ ít nhất hai mỏ. |
| 4 | Tiếng động phía bắc | 4 Cự Thạch + 17 Bọ Mảnh + 13 Bọ Nổ + 21 Khuyển Thạch | chốt lúc đợt bắt đầu theo tình hình | 26 giây | Nhóm ở M22 chỉ để kéo quân của ta. Cho pháo lo Cự Thạch, giữ đội cơ động ở giữa. | Dọn đợt và còn giữ ít nhất hai mỏ. |
| 5 | Kẻ Phá Thành | 1 Boss I + 5 Cự Thạch + 27 Bọ Mảnh | X22 → M23 sau 4 giây; X22 → M23 | 32 giây | Đón Boss ở L26. Lính Chống Tăng, xe tăng và pháo cùng bắn một mục tiêu. | Hạ Boss I. |
| 6 | Từ trên đầu | 12 Phun Axit + 19 Khuyển Thạch + 19 Bọ Nổ | chốt lúc đợt bắt đầu theo tình hình | 26 giây | Vách đá không cản được quái bay. Gọi một xe phòng không tới mỏ nào chưa có. | Dọn đợt và còn giữ ít nhất hai mỏ. |
| 7 | Ba thung lũng | 45 Bọ Mảnh + 21 Khuyển Thạch + 3 Cóc Phun | X21 → M22; X22 → M23 sau 2 giây; X23 → M24 sau 4 giây | 26 giây | Không có nhóm nghi binh. Mỗi mỏ tự giữ, đội cơ động chỉ chạy tới nơi sắp vỡ. | Dọn đợt và còn giữ ít nhất hai mỏ. |
| 8 | Ca khoan cuối | 10 Cự Thạch + 10 Cóc Phun + 36 Khuyển Thạch + 36 Bọ Mảnh | X22 → M23; X21 → M22 sau 10 giây; X23 → M24 sau 10 giây | 32 giây | Giữ mỏ cho tới khi đủ quặng. Pháo hạm đội còn lượt F thì dùng cho nhóm Cự Thạch. | Đào đủ 6.000 quặng, giữ ít nhất hai mỏ. |

**Trước trận**

- Tướng Pháo binh: “Khoang hàng bị niêm phong từ lúc có tiếng gõ. Hạm đội vẫn cần quặng. Lệnh mới là mở ba mỏ cùng lúc, trên một vành đai rộng gấp ba chỗ cũ.”
- Tướng Bộ binh: “Ba mỏ nằm trong ba thung lũng. Tôi không đủ người để đứng kín cả ba.”
- Tướng Pháo binh: “Trinh sát chụp được dấu chân trên H31 và H32. Đêm nào chúng cũng lên đó, nằm xuống, rồi bỏ đi trước khi trời sáng. Không con nào xuống mỏ.”
- Tướng Bộ binh: “Chúng xem ta đổi ca lúc nào. Vậy tôi để một đội ở khe tắt K28 và K29. Mỏ nào gọi thì đội đó chạy sang.”
- Tướng Pháo binh: “Pháo trên H31 che được M22, trên H32 che được M24. M23 nằm giữa, không đỉnh nào với tới. Đừng dồn hết lên một chỗ. Chúng đã xem ta làm vậy rồi.”

**Sau trận** (trước các câu này là hai câu tự ghép từ số liệu thật của trận)

- Thắng: Tướng Bộ binh: “Vành đai vẫn chạy. Ca đêm xin thêm người. Không phải để khoan, họ chỉ muốn có người ngồi cạnh.”
- Đạt nhiệm vụ phụ: “Thợ gần như về đủ. Họ kể lại giống nhau: con đầu đàn dừng trước mặt họ một lúc, rồi đi vòng qua chỗ máy khoan.”
- Không đạt nhiệm vụ phụ: “Danh sách thợ đã ngắn đi. Từ mai, mỗi ca khoan có một tổ lính đứng quay lưng vào máy.”
- Mở sang màn sau: Tướng Pháo binh: “Tàu tiếp tế vừa mất liên lạc. Không báo động, không tiếng nổ. Nó chỉ thôi trả lời.”
- Thua: Tướng Pháo binh: “Ta giữ được từng mỏ một, nhưng chưa bao giờ giữ được cả ba cùng lúc.”
- Lời khuyên khi thua: Tướng Bộ binh: “Lần tới tôi rải quân mỏng hơn và để đội cơ động ở giữa. Chúng luôn tới chỗ ít người nhất.”

**Bộ đàm riêng của màn** (mỗi câu nói một lần, đúng lúc xảy ra)

- Tướng Pháo binh: “Cả ba mỏ đã sáng đèn. Trên H31 có vài cái bóng vừa nằm xuống.”
- Tướng Bộ binh: “Chưa có ai ở khe tắt. Đặt một tổ ở K28 hoặc K29, từ đó tới mỏ nào cũng gần.”

**Chơi thử** (người chơi giả dùng đúng lệnh thật của game)

| Kiểu người chơi | Kết quả | Thời lượng | Lính mất | Thợ mất | Công trình đổ | Căn cứ | Nhiệm vụ phụ |
|---|---|---|---|---|---|---|---|
| Bình thường | thắng | 11 phút 40 | 100 | 3 | 0 | 100% | đạt |
| Người mới (chậm, mua ít) | thắng | 10 phút 41 | 28 | 0 | 0 | 100% | đạt |

### M08 · Những kẻ săn trên không (Cao Nguyên Gió)

![Bản đồ M08](assets/chien_dich/M08.jpg)

> Mảnh tàu tiếp tế rơi xuống cao nguyên theo một đường thẳng, cách nhau đều đặn. Cửa khoang hàng vẫn còn khóa.

- **Nhiệm vụ chính:** Qua chín đợt, giữ ít nhất hai trong ba nhà máy khai thác D21, D22, D23 và hạ Boss II.
- **Nhiệm vụ phụ:** Cả ba nhà máy còn đứng khi trận kết thúc.
- **Thua khi:** Căn cứ bị phá, hoặc mất hai nhà máy.
- **Lực lượng đầu trận:** 1 T21 Zephyr, 8 Xạ Thủ, 4 Lính Chống Tăng, 2 Xe Tăng Trâu Rừng; suất miễn phí: 2 × Pháo Phòng Không
- **Tài nguyên đầu trận:** 560 thép, 380 nguyên tinh, 260 plasma. **Thưởng mỗi đợt:** 460 / 280 / 170
- **Mốc lưu:** sau đợt 3 và sau đợt 6
- **Thưởng khi thắng:** mở màn kế, ghi dấu “đạt mục tiêu phụ” trên thẻ màn nếu hoàn thành nhiệm vụ phụ
- **Mốc bản đồ (toạ độ trong màn):** mỏ phụ: M25 (174, 392), M26 (470, 330); cao điểm: H34 (178, 112), H35 (330, 214), H36 (322, 382), H37 (140, 456), H38 (640, 232); khe, cửa: K30 (358, 300), K31 (300, 484); nơi quái vào: X24 (440, 26), X25 (868, 200), X26 (480, 574), X27 (868, 300), X28 (868, 500); nhà máy khai thác: D21 (258, 170), D22 (292, 300), D23 (236, 420)

| Đợt | Tên | Quân số | Đường tới | Chuẩn bị | Việc phải làm | Qua đợt khi |
|---|---|---|---|---|---|---|
| 1 | Khẩu súng đầu tiên | 9 Phun Axit | X24 → D21 | 26 giây | Nhấn N gọi xe phòng không xuống cạnh D21. Vách bắc sát lưng nhà máy, súng phải ở ngay đó. | Một xe phòng không cạnh D21. |
| 2 | Chặn từ xa | 11 Vương Dực | X26 → D23 | 26 giây | Bấm vào chiếc T21 rồi bấm xuống D23. Tên lửa của nó bắn được quái bay, lấp chỗ mà súng mặt đất chưa tới. | T21 đang ở gần D23. |
| 3 | Trên và dưới | 27 Bọ Mảnh + 16 Dơi Tinh Thể | X27 → căn cứ; X25 → D22 sau 6 giây | 26 giây | Bộ binh giữ K30 lo bọn dưới đất. Đừng cho họ quay súng lên trời, phần đó của phòng không. | Dọn đợt, còn ít nhất hai nhà máy. |
| 4 | Hai hướng bay | 8 Mẫu Bào Tử + 10 Phun Axit | X26 → D23; X24 → D21 sau 5 giây | 26 giây | Phun Axit tới trước. Cho T21 chặn phía nam, phòng không để dành cho Mẫu Bào Tử. | Dọn đợt, còn ít nhất hai nhà máy. |
| 5 | Ma Kính | 1 Boss II + 17 Vương Dực | X27 → căn cứ; X25 → D22 sau 8 giây | 34 giây | Chống Tăng và xe tăng ghìm Boss ở K30. Phòng không không rời nhà máy. | Hạ Boss II. |
| 6 | Cửa sau | 36 Khuyển Thạch + 9 Phun Axit | X28 → D23; X24 → D21 sau 8 giây | 32 giây | K31 dẫn thẳng tới D23. Đưa nửa số bộ binh xuống đó trước khi đếm ngược hết. | Dọn đợt, còn ít nhất hai nhà máy. |
| 7 | Vào chỗ hở | 35 Vương Dực + 12 Phi Thạch | chốt lúc đợt bắt đầu theo tình hình | 26 giây | Chúng chọn nhà máy hở nhất. Đưa T21 tới đó, hoặc gọi thêm một khẩu phòng không. | Dọn đợt, còn ít nhất hai nhà máy. |
| 8 | Đêm không trăng | 17 Mẫu Bào Tử + 22 Phun Axit + 39 Bọ Mảnh | X24 → D21; X25 → D22 sau 4 giây; X27 → căn cứ | 30 giây | Mẫu Bào Tử thả bom xuống chỗ đông. Giãn lính ra, đừng đứng thành cụm. | Dọn đợt, còn ít nhất hai nhà máy. |
| 9 | Đàn lớn | 30 Vương Dực + 10 Mẫu Bào Tử + 16 Phun Axit + 36 Khuyển Thạch + 8 Cự Thạch | X24 → D21; X26 → D23 sau 4 giây; X25 → D22 sau 8 giây; X27 → căn cứ sau 2 giây; X28 → D23 sau 12 giây | 36 giây | Đây là lần dốc hết. Dùng lượt F lên K30, giữ T21 trên nhà máy nào còn yếu. | Dọn đợt, còn ít nhất hai nhà máy. |

**Trước trận**

- Tướng Bộ binh: “Đội thu hồi đã tới thân tàu. Hàng còn nguyên. Chúng không ăn, không lục lọi. Chúng chỉ cần nó rơi.”
- Tướng Pháo binh: “Tôi đem đường bay của chúng đặt lên sơ đồ phòng không ở Đầm Axit. Chúng bay đúng vào khoảng hở giữa hai khẩu của tôi. Khoảng hở ấy tôi chưa từng ghi vào báo cáo nào.”
- Tướng Bộ binh: “Chỗ này có vách bao quanh. Bọn dưới đất chỉ vào được qua K30 và K31.”
- Tướng Pháo binh: “Vách không che được trời. Ba nhà máy D21, D22, D23 là chỗ duy nhất còn làm ra thợ mỏ. Mất chúng thì không còn ai khoan. Mỗi nhà máy phải có súng của riêng nó.”
- Tướng Bộ binh: “Chiếc T21 duy nhất còn bay được đã nạp xong tên lửa. Súng của anh giữ gần, nó chặn xa.”

**Sau trận** (trước các câu này là hai câu tự ghép từ số liệu thật của trận)

- Thắng: Tướng Pháo binh: “Nhà máy vẫn đỏ đèn. Đến cuối trận, chúng thôi bay vào chỗ hở. Chúng chờ súng của tôi hết đạn.”
- Đạt nhiệm vụ phụ: “Ba nhà máy còn đủ ba. Tổ kỹ thuật kẻ số hiệu chiếc T21 lên cửa cuốn.”
- Không đạt nhiệm vụ phụ: “Nhà máy cháy thì dựng lại. Tôi giữ tấm biển tên của nó cho ca sau.”
- Mở sang màn sau: Tướng Bộ binh: “Trong bụng con đầu đàn có một mảnh quặng của ta. Nó không ăn. Nó nuốt để nghe.”
- Thua: Tướng Pháo binh: “Một nhà máy cháy thì cả lưới hở. Chúng chỉ cần có vậy.”
- Lời khuyên khi thua: Tướng Pháo binh: “Lần tới tôi không gom phòng không về một chỗ. Mỗi nhà máy một khẩu, máy bay lo phần giữa.”

**Bộ đàm riêng của màn** (mỗi câu nói một lần, đúng lúc xảy ra)

- Tướng Bộ binh: “Nhà máy D21, D22 hoặc D23 đang cháy, còn chừng một nửa. Ai rảnh thì về đó.”
- Tướng Pháo binh: “Mất một nhà máy. Từ giờ không được mất thêm cái nào.”
- Tướng Bộ binh: “Nhà máy thủng nhiều chỗ mà ta chưa có Thợ Sửa Chữa. Gọi một người xuống cạnh nó trong lúc yên.”

**Chơi thử** (người chơi giả dùng đúng lệnh thật của game)

| Kiểu người chơi | Kết quả | Thời lượng | Lính mất | Thợ mất | Công trình đổ | Căn cứ | Nhiệm vụ phụ |
|---|---|---|---|---|---|---|---|
| Bình thường | thắng | 12 phút 06 | 92 | 0 | 1 | 100% | không |
| Người mới (chậm, mua ít) | thắng | 12 phút 22 | 79 | 0 | 0 | 100% | đạt |

### M09 · Vùng đất chết (Vùng Đất Chết)

![Bản đồ M09](assets/chien_dich/M09.jpg)

> Mũi khoan thứ ba phải xuống sâu hơn hai cây số. Chỗ duy nhất đủ mỏng để khoan là một hòn đảo khô giữa hồ axit.

- **Nhiệm vụ chính:** Chiếm M27, giữ giàn khoan chạy đủ 600 giây qua mười đợt, hạ Boss II và Boss I.
- **Nhiệm vụ phụ:** M27 không rơi vào tay quái lần nào sau khi đã chiếm.
- **Thua khi:** Căn cứ bị phá, hoặc từ đợt 3 mất M27 quá 60 giây.
- **Lực lượng đầu trận:** 12 Xạ Thủ, 5 Lính Chống Tăng, 2 Pháo Binh, 3 Xe Tăng Trâu Rừng, 1 Pháo Phòng Không; suất miễn phí: 2 × Xe Phun Lửa
- **Tài nguyên đầu trận:** 700 thép, 460 nguyên tinh, 320 plasma. **Thưởng mỗi đợt:** 480 / 290 / 180
- **Mốc lưu:** sau đợt 4 và sau đợt 7
- **Thưởng khi thắng:** mở màn kế, ghi dấu “đạt mục tiêu phụ” trên thẻ màn nếu hoàn thành nhiệm vụ phụ
- **Mốc bản đồ (toạ độ trong màn):** mỏ phụ: M27 (456, 300), M28 (210, 520); cao điểm: H39 (250, 226), H40 (250, 380), H41 (700, 236); khe, cửa: K32 (262, 304), K33 (560, 230), K34 (560, 380); nơi quái vào: X29 (868, 130), X30 (868, 476); bờ hồ axit: A21 (420, 176), A22 (440, 428)

| Đợt | Tên | Quân số | Đường tới | Chuẩn bị | Việc phải làm | Qua đợt khi |
|---|---|---|---|---|---|---|
| 1 | Hòn đảo khô | 20 Bọ Mảnh | X29 → M27 | 26 giây | Đi theo đường đất K32 để lên đảo chiếm M27. Đừng bấm đường tắt qua mặt hồ, lính sẽ lội axit. | Chiếm được M27. |
| 2 | Chốt hai đường | 12 Khuyển Thạch + 16 Bọ Mảnh | X29 → M27; X30 → M27 | 40 giây | Đặt xe tăng ở K33, Chống Tăng và Xạ Thủ ở K34. Đường hẹp nên một xe chặn được cả bầy. | Có quân ta ở cả K33 và K34. |
| 3 | Dưới lớp axit | 8 Cóc Phun + 13 Bọ Mảnh | A21 → M27; A22 → M27 sau 3 giây; X30 → M27 sau 5 giây | 26 giây | Cóc Phun nhổ xa 34 ô, từ dưới nước lên đảo. Để Xạ Thủ và pháo bắn, đừng lội xuống đuổi. | Dọn đợt, M27 vẫn chạy. |
| 4 | Vòng qua bùn | 17 Khuyển Thạch + 5 Giáp Trùng | X29 → căn cứ (đi vòng) | 26 giây | Chúng đi vòng phía bắc để tới căn cứ. Bùn làm chúng chậm lại, đó là lúc pháo bắn tốt nhất. | Căn cứ còn đứng, đợt đã dọn. |
| 5 | Ma Kính trên cạn | 1 Boss II + 3 Cự Thạch + 7 Phun Axit | X30 → M27; X29 → M27 sau 10 giây | 34 giây | Boss không lách được trên đường đất hẹp. Dồn hỏa lực vào K34 từ ba phía. | Hạ Boss II. |
| 6 | Gai từ hai bờ | 18 Gai Bắn + 26 Bọ Mảnh | X29 → M27; X30 → M27 sau 4 giây | 26 giây | Gai Bắn bắn xa 38 ô và không cần lên đảo. Cho xe tăng và lính bắn tỉa đáp trả. | Dọn đợt, M27 vẫn chạy. |
| 7 | Hai cánh cùng lúc | 30 Khuyển Thạch + 8 Giáp Trùng | X29 → căn cứ (đi vòng); X30 → căn cứ (đi vòng) | 32 giây | Hai cánh bùn cùng đỏ. Để xe phun lửa ở cửa ra của mỗi cánh, pháo bắn vào giữa vũng bùn. | Căn cứ còn đứng, đợt đã dọn. |
| 8 | Hồ dậy sóng | 12 Cóc Phun + 10 Phun Axit + 19 Bọ Nổ | A21 → M27; A22 → M27; X29 → M27 sau 5 giây; X30 → M27 sau 8 giây | 26 giây | Bọ Nổ chạy trên đường đất thì nổ dây chuyền. Bắn con đi đầu. | Dọn đợt, M27 vẫn chạy. |
| 9 | Giáp chồng giáp | 8 Cự Thạch + 12 Giáp Trùng + 12 Gai Bắn | X29 → M27; X29 → M27 sau 9 giây | 32 giây | Lượt F rơi đúng K33 là đẹp nhất: đường hẹp, không con nào tránh được. | Dọn đợt, M27 vẫn chạy. |
| 10 | Kẻ mang lửa | 1 Hỏa Độc Thạch + 1 Boss I + 25 Khuyển Thạch + 29 Bọ Mảnh | X30 → M27; X29 → M27 sau 6 giây; X30 → M27 sau 3 giây | 36 giây | Con lớn phun độc là con cầm đầu. Hạ nó trước, cả nhóm đứng sững hai giây, lúc đó dồn hết vào Boss I. | Giàn khoan chạy đủ 600 giây, đã hạ Hỏa Độc Thạch và Boss I. |

**Trước trận**

- Tướng Pháo binh: “Giàn khoan đặt ở M27. Nếu nó chạy đủ lâu, hạm đội có plasma cho cả năm.”
- Tướng Bộ binh: “Đảo có ba đường đất. K32 về phía ta, K33 và K34 về phía chúng. Lính tôi lội axit thì mất ba phần trăm máu mỗi giây. Chúng lội thì không sao.”
- Tướng Pháo binh: “Mỗi lần mũi khoan dừng, mặt hồ nổi sóng từ giữa ra. Kỹ thuật viên xin đừng cho nó dừng nữa.”
- Tướng Bộ binh: “Vậy đừng dừng. Bùn hai cánh níu bánh xích, nên xe tăng phải đi đường đất. Bộ binh giữ H39 và H40, nhìn được cả mặt hồ.”
- Tướng Pháo binh: “Có thứ gì đó bò dưới lớp axit cạn, ở A21 và A22. Tôi bắn thử một quả. Nó không chạy. Nó lặn xuống.”

**Sau trận** (trước các câu này là hai câu tự ghép từ số liệu thật của trận)

- Thắng: Tướng Pháo binh: “Plasma đã đủ một năm. Khi tắt máy, mặt hồ phẳng lại ngay, như có ai vừa đặt tay lên.”
- Đạt nhiệm vụ phụ: “M27 chưa lúc nào mất. Tổ gác đảo xin ở lại thêm một đêm để nghe cho hết.”
- Không đạt nhiệm vụ phụ: “Ta đã để mất M27, dù chỉ một lúc. Lúc lấy lại, giàn khoan không bị phá. Chúng chỉ tắt nó đi.”
- Mở sang màn sau: Tướng Pháo binh: “Mũi khoan chạm vào một khoảng rỗng. Máy đo dội về hình một đường ống thẳng đứng. Đá không tự làm ra thứ đó.”
- Thua: Tướng Bộ binh: “Trên đảo không còn ai để gọi về.”
- Lời khuyên khi thua: Tướng Pháo binh: “Lần tới cho xe tăng chặn đầu K33, K34. Để chúng đặt chân lên đảo rồi thì pháo của tôi cũng không dám bắn.”

**Bộ đàm riêng của màn** (mỗi câu nói một lần, đúng lúc xảy ra)

- Tướng Bộ binh: “Lính đang lội axit. Kéo họ về đường đất, mỗi giây mất ba phần trăm máu.”
- Tướng Pháo binh: “Mũi khoan xuống được nửa đường. Máy đo rung theo nhịp, mà nhịp đó không phải của máy.”

**Chơi thử** (người chơi giả dùng đúng lệnh thật của game)

| Kiểu người chơi | Kết quả | Thời lượng | Lính mất | Thợ mất | Công trình đổ | Căn cứ | Nhiệm vụ phụ |
|---|---|---|---|---|---|---|---|
| Bình thường | thắng | 18 phút 02 | 259 | 3 | 0 | 100% | đạt |
| Người mới (chậm, mua ít) | thắng | 17 phút 54 | 209 | 8 | 0 | 100% | không |

### M10 · Bầy đàn thức tỉnh (Lòng Chảo Vọng)

![Bản đồ M10](assets/chien_dich/M10.jpg)

> Ở nơi này không cần máy thu. Đặt tay xuống đá là nghe thấy tiếng gõ.

- **Nhiệm vụ chính:** Giữ căn cứ Q8N qua mười đợt từ bốn hướng, hạ mọi chỉ huy bầy đàn, Boss III và Boss I.
- **Nhiệm vụ phụ:** Hạ ít nhất năm chỉ huy trong vòng 60 giây sau khi chúng xuất hiện.
- **Thua khi:** Căn cứ bị phá.
- **Lực lượng đầu trận:** 12 Xạ Thủ, 6 Lính Chống Tăng, 4 Xe Tăng Trâu Rừng, 2 Pháo Binh, 2 Pháo Phòng Không; công trình: Trụ Phòng Thủ, Trụ Phòng Thủ; suất miễn phí: 2 × Xe Tăng Trâu Rừng
- **Tài nguyên đầu trận:** 820 thép, 560 nguyên tinh, 420 plasma. **Thưởng mỗi đợt:** 540 / 330 / 210
- **Mốc lưu:** sau đợt 5 và sau đợt 7
- **Thưởng khi thắng:** mở màn kế, ghi dấu “đạt mục tiêu phụ” trên thẻ màn nếu hoàn thành nhiệm vụ phụ
- **Mốc bản đồ (toạ độ trong màn):** mỏ phụ: M29 (206, 150), M30 (694, 452); cao điểm: H42 (362, 226), H43 (538, 226), H44 (538, 374), H45 (362, 374), H46 (116, 200), H47 (784, 398); khe, cửa: K35 (326, 300), K36 (574, 300), K37 (450, 176), K38 (450, 424); nơi quái vào: X31 (44, 54), X32 (858, 54), X33 (858, 548), X34 (44, 548), X35 (30, 300), X36 (870, 300), X37 (450, 26), X38 (450, 574)

| Đợt | Tên | Quân số | Đường tới | Chuẩn bị | Việc phải làm | Qua đợt khi |
|---|---|---|---|---|---|---|
| 1 | Bốn cánh cửa | 22 Bọ Mảnh + 6 Khuyển Thạch | X36 → căn cứ; X35 → căn cứ | 40 giây | Đặt mỗi cửa một tổ, quân mạnh nhất đứng giữa. Từ giữa ra cửa nào cũng dưới mười giây. | Dọn đợt, căn cứ còn đứng. |
| 2 | Con đứng im | 1 Não Vực + 20 Bọ Mảnh + 6 Khuyển Thạch | X35 → căn cứ; X35 → căn cứ sau 5 giây | 30 giây | Tìm Não Vực: mũi tên vàng ghi tên nó, và nó đi sau cùng. Chọn quân rồi bấm thẳng vào nó. Nó ngã thì cả nhóm đứng yên hai giây. | Hạ Não Vực. |
| 3 | Bắc và nam | 20 Khuyển Thạch + 8 Gai Bắn | X37 → căn cứ; X38 → căn cứ | 26 giây | Đừng dồn hết về một phía. Trụ và pháo giữ một cửa, quân cơ động giữ cửa kia. | Dọn đợt, căn cứ còn đứng. |
| 4 | Kẻ chữa lành | 1 Vương Thạch + 5 Tế Tinh + 3 Cự Thạch + 19 Bọ Mảnh | X36 → căn cứ; X36 → căn cứ sau 5 giây | 26 giây | Tế Tinh hồi máu nhanh hơn Xạ Thủ bắn. Hạ Tế Tinh, rồi Vương Thạch, sau cùng mới tới Cự Thạch. | Hạ Vương Thạch. |
| 5 | Trọng Vực | 1 Boss III + 18 Khuyển Thạch + 13 Bọ Nổ | X35 → căn cứ; X36 → căn cứ; X37 → căn cứ sau 4 giây; X38 → căn cứ sau 8 giây | 36 giây | Boss chậm. Dọn đám nhỏ trước, rồi kéo hết Chống Tăng và xe tăng về K35. | Hạ Boss III. |
| 6 | Bầy đã học | bầy tự chọn theo cách người chơi vừa đánh | bầy tự chọn cửa ít quân nhất trong K35, K36, K37, K38 | 30 giây | Bầy đã xem đợt trước và đổi quân theo. Đọc câu báo khi đợt bắt đầu, rồi đổi cách bắn. | Hạ chỉ huy bầy, dọn đợt. |
| 7 | Hai bộ não | 2 Não Vực + 24 Khuyển Thạch + 8 Cóc Phun | X35 → căn cứ; X36 → căn cứ | 26 giây | Hạ một con thì nửa bầy đứng yên. Đừng chia hỏa lực cho cả hai con. | Hạ cả hai Não Vực. |
| 8 | Kẻ ghi nhớ | 1 Thiên Não Thạch + 11 Vương Dực + 29 Bọ Mảnh | X38 → căn cứ; X38 → căn cứ sau 7 giây | 26 giây | Con này không đứng một chỗ. Khi nó hiện ra gần cửa nào, mọi khẩu súng ở đó phải bắn nó. | Hạ Thiên Não Thạch. |
| 9 | Bầy đã học lần nữa | bầy tự chọn theo cách người chơi vừa đánh | bầy tự chọn cửa ít quân nhất trong K35, K36, K37, K38 | 30 giây | Chúng vừa xem thêm ba đợt. Đọc câu báo rồi đổi cách bắn. | Hạ chỉ huy bầy, dọn đợt. |
| 10 | Bốn hướng | 1 Boss I + 1 Não Vực + 1 Vương Thạch + 4 Cự Thạch + 4 Tế Tinh + 32 Khuyển Thạch + 32 Bọ Mảnh | X35 → căn cứ; X37 → căn cứ sau 3 giây; X36 → căn cứ sau 5 giây; X38 → căn cứ sau 8 giây | 38 giây | Bốn cửa cùng đỏ. Hạ chỉ huy nào thì nhóm của nó đứng yên hai giây, lúc đó mới kéo Chống Tăng sang K38 đón Boss I. | Hạ hai chỉ huy và Boss I, dọn đợt. |

**Trước trận**

- Tướng Bộ binh: “Căn cứ nằm giữa lòng chảo, bốn cửa bốn hướng. Tôi không thích chỗ này. Ở đây không có phía nào là sau lưng.”
- Tướng Pháo binh: “Tín hiệu ở đây rõ nhất. Tôi cần thời gian để đọc nó. Anh giữ cho tôi mười đợt.”
- Tướng Bộ binh: “Trinh sát thấy một con đứng im trên gờ đá. Nó không đánh. Bọn quanh nó đổi hướng cùng một lúc, như có người hô.”
- Tướng Pháo binh: “Não Vực. Ở Đầm Axit ta đã thấy: nó ngã thì cả nhóm đứng sững hai giây.”
- Tướng Bộ binh: “Vậy thứ tự là: con đứng sau cùng trước, con lao vào mặt sau.”
- Tướng Pháo binh: “Còn một điều. Sau mỗi trận chúng sửa cách đánh. Ta lặp lại cách nào, đợt sau chúng chuẩn bị đúng cho cách ấy.”

**Sau trận** (trước các câu này là hai câu tự ghép từ số liệu thật của trận)

- Thắng: Tướng Bộ binh: “Bốn cửa vẫn là của ta. Lính ngủ ngay cạnh súng, không ai chịu nằm xuống đất.”
- Đạt nhiệm vụ phụ: “Năm con chỉ huy ngã trước khi kịp đổi đội hình. Lần đầu tiên chúng chậm hơn ta.”
- Không đạt nhiệm vụ phụ: “Có con đứng đó quá lâu. Nó xem hết những gì ta có.”
- Mở sang màn sau: Tướng Pháo binh: “Tôi đọc được rồi. Chúng không dọa ta. Chúng báo cho nhau biết ta đang khoan ở đâu, rồi chạy tới chặn.”
- Thua: Tướng Bộ binh: “Chúng không phá cửa nào cả. Chúng đợi ta tự kéo quân ra khỏi cửa.”
- Lời khuyên khi thua: Tướng Bộ binh: “Lần tới mỗi cửa để lại một tổ, dù cửa ấy đang yên. Phần còn lại đứng giữa.”

**Bộ đàm riêng của màn** (mỗi câu nói một lần, đúng lúc xảy ra)

- Tướng Bộ binh: “Cửa (tên chỗ đó) không có ai mà quái đã tới nơi. Đội giữa, sang đó.”
- Tướng Pháo binh: “Ngoài lòng chảo còn M29 phía tây bắc và M30 phía đông nam. Chiếm được một cái là đỡ phải ngồi chờ tiếp tế.”
- Tướng Pháo binh: “Chúng vừa rút hết lên gờ đá và đứng nhìn. Chúng đang so lại trận vừa rồi.”

**Chơi thử** (người chơi giả dùng đúng lệnh thật của game)

| Kiểu người chơi | Kết quả | Thời lượng | Lính mất | Thợ mất | Công trình đổ | Căn cứ | Nhiệm vụ phụ |
|---|---|---|---|---|---|---|---|
| Bình thường | thắng | 15 phút 38 | 208 | 3 | 0 | 100% | đạt |
| Người mới (chậm, mua ít) | thắng | 18 phút 51 | 165 | 3 | 1 | 97% | đạt |

### M11 · Phòng tuyến tan vỡ (Đồn Cũ)

![Bản đồ M11](assets/chien_dich/M11.jpg)

> Đồn Cũ được dựng từ tuần đầu đổ bộ. Ba cửa, hai lớp tường, một nghĩa trang nhỏ phía sau. Lính gọi đây là chỗ an toàn.

- **Nhiệm vụ chính:** Giữ căn cứ Q9T qua mười hai đợt, hạ Boss II và III. Khi trận kết thúc còn giữ ít nhất một mỏ hậu phương.
- **Nhiệm vụ phụ:** Rút được ít nhất mười quân về sau tuyến trong khi có lệnh lui (đợt 6).
- **Thua khi:** Căn cứ bị phá, hoặc mất cả hai mỏ hậu phương quá 60 giây.
- **Lực lượng đầu trận:** 4 Xạ Thủ, 4 Xạ Thủ, 4 Xạ Thủ, 2 Lính Chống Tăng, 2 Lính Chống Tăng, 2 Lính Chống Tăng, 1 Xe Tăng Trâu Rừng, 1 Xe Tăng Trâu Rừng, 1 Xe Tăng Trâu Rừng, 1 Xe Tăng Trâu Rừng, 2 Pháo Binh, 2 Pháo Phòng Không, 2 Xạ Thủ, 2 Xạ Thủ; công trình: Trụ Phòng Thủ, Trụ Phòng Thủ, Trụ Phòng Thủ, Trạm Sửa Chữa; suất miễn phí: 1 × Trạm Sửa Chữa
- **Tài nguyên đầu trận:** 760 thép, 520 nguyên tinh, 380 plasma. **Thưởng mỗi đợt:** 560 / 340 / 220
- **Mốc lưu:** sau đợt 5, 8 và 10
- **Thưởng khi thắng:** mở màn kế, ghi dấu “đạt mục tiêu phụ” trên thẻ màn nếu hoàn thành nhiệm vụ phụ
- **Mốc bản đồ (toạ độ trong màn):** mỏ phụ: M31 (168, 112), M32 (168, 490); cao điểm: H48 (340, 304), H49 (600, 208), H50 (600, 392); khe, cửa: K39 (600, 116), K40 (600, 300), K41 (600, 486), K42 (340, 196), K43 (340, 410); nơi quái vào: X39 (868, 110), X40 (868, 300), X41 (868, 490), X42 (250, 52), X43 (250, 552)

| Đợt | Tên | Quân số | Đường tới | Chuẩn bị | Việc phải làm | Qua đợt khi |
|---|---|---|---|---|---|---|
| 1 | Ba đàn | 39 Bọ Mảnh + 12 Khuyển Thạch | X39 → căn cứ; X40 → căn cứ sau 1 giây; X41 → căn cứ sau 2 giây | 34 giây | Ba cửa cùng có quái. Mỗi trụ giữ một cửa, lính đứng sau trụ, xe tăng chạy giữa K39 và K41. | Dọn đợt. |
| 2 | Cửa Bắc | 7 Cự Thạch + 13 Gai Bắn + 22 Bọ Mảnh | X39 → căn cứ; X41 → căn cứ sau 4 giây | 26 giây | Cự Thạch đập trụ rất nhanh. Dồn Chống Tăng về K39, cửa nam để trụ và xe tăng lo. | Dọn đợt. |
| 3 | Cửa Nam | 36 Khuyển Thạch + 18 Bọ Nổ | X41 → căn cứ; X41 → căn cứ sau 3 giây | 26 giây | Bọ Nổ nhắm vào trụ. Đẩy Xạ Thủ lên trước trụ mười ô để bắn từ xa. | Dọn đợt. |
| 4 | Bão tro | 14 Giáp Trùng + 18 Dơi Tinh Thể + 32 Bọ Mảnh | X39 → căn cứ; X41 → căn cứ sau 2 giây; X40 → căn cứ sau 5 giây | 26 giây | Bão tro làm đạn pháo lệch. Đừng trông vào pháo, đưa xe tăng và Chống Tăng lên gần. | Dọn đợt. |
| 5 | Ma Kính ở cửa giữa | 1 Boss II + 5 Cự Thạch + 23 Khuyển Thạch | X40 → căn cứ; X39 → căn cứ sau 8 giây | 34 giây | Boss II phá cửa giữa. Nếu trụ K40 đổ, lùi dần về phía tàn tích, vừa lùi vừa bắn. | Hạ Boss II. |
| 6 | Lệnh lui | 33 Khuyển Thạch + 3 Cự Thạch + 42 Bọ Mảnh | X39 → căn cứ; X40 → căn cứ; X41 → căn cứ | 32 giây | Tuyến ngoài vỡ rồi. Chọn hết quân (kéo khung hoặc Ctrl+A) và bấm về sau K42, K43 trước khi bầy tới. | Mười quân đã về sau tuyến trong, đợt đã dọn. |
| 7 | Cửa hẹp | 12 Cóc Phun + 10 Giáp Trùng + 24 Khuyển Thạch | X39 → căn cứ; X41 → căn cứ | 26 giây | Hai cửa hẹp và một đỉnh cao. Pháo sau H48, xe tăng giữa cửa, Xạ Thủ trên H48. | Dọn đợt. |
| 8 | Tiếng động sau lưng | 23 Khuyển Thạch + 28 Bọ Mảnh + 14 Bọ Nổ | X42 → M31; X39 → căn cứ sau 6 giây | 26 giây | Hầm mở phía sau, ở X42, cách M31 chừng trăm ô. Đội dự bị vừa đáp ở Q9T: đưa họ tới M31 ngay. | Dọn đợt, còn giữ ít nhất một mỏ. |
| 9 | Hầm thứ hai | 14 Phun Axit + 28 Khuyển Thạch + 5 Cự Thạch | X43 → M32; X41 → M32 sau 6 giây | 26 giây | Lần này là X43, phía nam. Phòng không về M32, dự bị chặn miệng hầm. | Dọn đợt, còn giữ ít nhất một mỏ. |
| 10 | Trọng Vực | 1 Boss III + 1 Não Vực + 38 Bọ Mảnh + 14 Gai Bắn | X39 → căn cứ; X39 → căn cứ sau 7 giây | 36 giây | Hạ Não Vực trước thì cả bầy đứng yên hai giây, đủ để dồn đạn vào Boss. | Hạ Boss III và Não Vực. |
| 11 | Địa Long | 1 Địa Long + 29 Khuyển Thạch + 29 Bọ Mảnh | X42 → M31; X43 → M32 sau 6 giây; X40 → căn cứ sau 3 giây | 26 giây | Địa Long đi dưới đất, trồi lên ở mỏ. Khi đất rung, tránh xa chỗ đó rồi mới bắn. | Hạ Địa Long, còn giữ ít nhất một mỏ. |
| 12 | Đêm dài nhất | 1 Não Vực + 12 Cự Thạch + 38 Khuyển Thạch + 14 Vương Dực + 38 Bọ Mảnh | X39 → căn cứ; X41 → căn cứ sau 3 giây; X42 → M31 sau 8 giây; X43 → M32 sau 12 giây; X40 → căn cứ sau 6 giây | 40 giây | Chúng đánh mọi nơi cùng lúc. Giữ căn cứ và một mỏ, mọi thứ khác bỏ được. | Hạ Não Vực, căn cứ và ít nhất một mỏ còn giữ. |

**Trước trận**

- Tướng Pháo binh: “Chúng tập trung trước cả ba cửa. Không phải một đàn. Ba đàn, và chúng chờ nhau.”
- Tướng Bộ binh: “Tôi không giữ nổi K39, K40, K41 cùng lúc. Tuyến ngoài sẽ vỡ. Tôi chỉ cần nó vỡ chậm.”
- Tướng Pháo binh: “Vỡ thì lui về K42 và K43. Cửa ở đó hẹp, và H48 nhìn được cả hai.”
- Tướng Bộ binh: “Còn M31, M32 ngay sau lưng. Chúng mà tới được đó thì tường nào cũng vô nghĩa. Tôi giữ lại một đội dự bị. Khi tôi gọi, anh đừng hỏi lý do.”
- Tướng Pháo binh: “Áp suất đang tụt. Đêm nay có bão tro. Pháo của tôi sẽ bắn lệch.”

**Sau trận** (trước các câu này là hai câu tự ghép từ số liệu thật của trận)

- Thắng: Tướng Bộ binh: “Tuyến trong giữ được. Tuyến ngoài không còn gì để giữ. Tôi đã cho nhặt hết thẻ tên.”
- Đạt nhiệm vụ phụ: “Mười người về được sau K42 trước khi cửa sập. Một trận rút lui như thế khó hơn một trận thắng.”
- Không đạt nhiệm vụ phụ: “Lệnh lui của tôi tới muộn. Phần lớn tuyến ngoài đã ở lại đó.”
- Mở sang màn sau: Tướng Bộ binh: “Chúng bỏ đi hết, về cùng một chỗ. Như thể chúng cần giữ nơi đó hơn là cần giết ta.”
- Thua: Tướng Pháo binh: “Chúng không phá tường. Chúng đi vòng qua chỗ ta tin là có tường.”
- Lời khuyên khi thua: Tướng Bộ binh: “Lần tới đội dự bị không lên tuyến ngoài, dù tuyến ngoài có gọi.”

**Bộ đàm riêng của màn** (mỗi câu nói một lần, đúng lúc xảy ra)

- Tướng Bộ binh: “Một trụ vừa đổ. Đứng sau tàn tích mà bắn, đừng chạy ra lấp chỗ.”

**Chơi thử** (người chơi giả dùng đúng lệnh thật của game)

| Kiểu người chơi | Kết quả | Thời lượng | Lính mất | Thợ mất | Công trình đổ | Căn cứ | Nhiệm vụ phụ |
|---|---|---|---|---|---|---|---|
| Bình thường | thắng | 18 phút 53 | 211 | 0 | 4 | 100% | đạt |
| Người mới (chậm, mua ít) | thắng | 22 phút 09 | 237 | 3 | 4 | 91% | đạt |

### M12 · Cuộc tổng công kích (Miệng Giếng)

![Bản đồ M12](assets/chien_dich/M12.jpg)

> Cái giếng không có trên bản đồ nào. Thành giếng nhẵn và thẳng. Trên đảo đá giữa miệng giếng có một giàn khoan, và nó không phải của chúng ta.

- **Nhiệm vụ chính:** Mười lăm đợt, ba giai đoạn: giữ bãi đáp, phá ba ổ N22, N23, N24, rồi giữ Miệng Giếng 60 giây. Hạ Boss I, III, IV.
- **Nhiệm vụ phụ:** Phá xong cả ba ổ trước khi đợt 13 bắt đầu.
- **Thua khi:** Căn cứ bị phá.
- **Lực lượng đầu trận:** 16 Xạ Thủ, 6 Lính Chống Tăng, 5 Xe Tăng Trâu Rừng, 2 Pháo Binh, 3 Pháo Phòng Không, 1 T07 Typhon, 1 T21 Zephyr, 1 Tổ Hợp SM; công trình: Trụ Phòng Thủ, Trụ Phòng Thủ, Trạm Sửa Chữa
- **Tài nguyên đầu trận:** 1000 thép, 700 nguyên tinh, 520 plasma. **Thưởng mỗi đợt:** 640 / 460 / 260
- **Mốc lưu:** sau đợt 5, 10, 12 và 14
- **Thưởng khi thắng:** hết Chương 2, ghi dấu “đạt mục tiêu phụ” trên thẻ màn nếu hoàn thành nhiệm vụ phụ
- **Mốc bản đồ (toạ độ trong màn):** mỏ phụ: M33 (214, 140), M34 (214, 462); cao điểm: H51 (330, 300), H52 (460, 176), H53 (460, 424); khe, cửa: K44 (440, 300); cầu: L28 (618, 300), L29 (730, 252), L30 (730, 348); nơi quái vào: X44 (684, 300), X45 (868, 200), X46 (868, 400), X47 (470, 24), X48 (470, 576); ổ quái: N22 (800, 96), N23 (838, 300), N24 (800, 506)

- Người chơi chọn tướng chỉ huy trước màn này.

| Đợt | Tên | Quân số | Đường tới | Chuẩn bị | Việc phải làm | Qua đợt khi |
|---|---|---|---|---|---|---|
| 1 | Chúng ra khỏi giếng | 32 Bọ Mảnh + 10 Khuyển Thạch | X44 → căn cứ | 36 giây | Giai đoạn một: giữ bãi đáp. H51 cao hai tầng, nằm giữa mọi đường. Đưa quân lên đó trước. | Dọn đợt. |
| 2 | Đường bắc | 23 Khuyển Thạch + 10 Gai Bắn | X47 → căn cứ (đi vòng) | 30 giây | Chiếm M33 trong lúc chờ. Mỏ thép phía bắc trả tiền cho cả giai đoạn sau. | Dọn đợt. |
| 3 | Đường nam | 9 Giáp Trùng + 14 Bọ Nổ + 20 Bọ Mảnh | X48 → căn cứ (đi vòng); X48 → căn cứ (đi vòng) sau 5 giây | 30 giây | Lần này là phía nam. Đưa Chống Tăng và xe tăng sang M34 đón chúng. | Dọn đợt. |
| 4 | Từ trên cao | 11 Vương Dực + 5 Mẫu Bào Tử + 25 Bọ Mảnh | X47 → căn cứ; X48 → căn cứ sau 4 giây; X44 → căn cứ | 30 giây | Đàn bay vào từ X47 và X48. T21 lo một bên, phòng không lo bên kia. T07 chỉ bắn được mặt đất, để nó ở giữa. | Dọn đợt. |
| 5 | Kẻ Phá Thành | 1 Boss I + 5 Cự Thạch + 22 Khuyển Thạch | X44 → căn cứ; X44 → căn cứ sau 6 giây | 34 giây | Boss I đi trước để hứng đạn. Hạ nó ở trước H51, đừng để nó tới căn cứ. | Hạ Boss I. |
| 6 | Phản công | 22 Khuyển Thạch + 26 Bọ Mảnh | từ ổ → căn cứ | 30 giây | Giai đoạn hai: đánh ra. Chọn quân rồi bấm thẳng vào ổ N22. Để lại một tổ ở H51. | Dọn đợt. |
| 7 | Ổ thứ nhất | 6 Cự Thạch + 10 Cóc Phun + 23 Bọ Mảnh | từ ổ → căn cứ; X48 → căn cứ sau 5 giây | 30 giây | Pháo bắn xa 144 ô. Kéo pháo tới cách ổ chừng đó thì dừng cho nó dựng chân, đừng kéo sát. | Phá xong ít nhất một ổ. |
| 8 | Đánh vào chỗ trống | 36 Khuyển Thạch + 16 Bọ Nổ | X47 → căn cứ; X48 → căn cứ sau 3 giây | 30 giây | Chúng đợi ta ra khỏi nhà. Tổ ở H51 phải cầm được tới khi quân đánh ổ quay về. | Căn cứ còn đứng, đợt đã dọn. |
| 9 | Ổ thứ hai | 12 Giáp Trùng + 12 Gai Bắn + 12 Phun Axit | từ ổ → căn cứ; X46 → căn cứ sau 6 giây | 30 giây | Đánh sang ổ thứ hai. Xe tăng đi trước, Chống Tăng bắn Giáp Trùng. Kéo một khẩu phòng không đi cùng, vì Phun Axit bay từ X46 tới. | Phá xong ít nhất hai ổ. |
| 10 | Trọng Vực | 1 Boss III + 1 Não Vực + 25 Khuyển Thạch + 6 Cự Thạch | X44 → căn cứ; X44 → căn cứ sau 7 giây | 34 giây | Boss III sắp qua cầu L28. Đợi nó ở H51 rồi hãy bắn, đừng ra đánh trên cầu. | Hạ Boss III và Não Vực. |
| 11 | Bầy đã học | bầy tự chọn theo cách người chơi vừa đánh | bầy tự chọn cửa ít quân nhất trong K44, M33, M34 | 28 giây | Giai đoạn ba: xuống giếng. Bầy đã đổi quân theo cách anh đánh, đọc câu báo trước khi tiến. | Hạ chỉ huy bầy, dọn đợt. |
| 12 | Ổ cuối cùng | 1 Liệp Giáp Thạch + 9 Cự Thạch + 39 Bọ Mảnh | từ ổ → căn cứ | 30 giây | Liệp Giáp Thạch chỉ săn xe. Cho bộ binh đi trước, xe tăng lùi lại một nhịp. | Phá đủ ba ổ. |
| 13 | Mưa bào tử | 1 Bào Tử Pháo + 11 Mẫu Bào Tử + 18 Vương Dực + 31 Bọ Mảnh | X45 → căn cứ; X45 → căn cứ sau 6 giây; X46 → căn cứ sau 4 giây | 30 giây | Nó bắn từ sau lưng bầy. Đừng đứng yên một chỗ, đưa T07 vòng ra hạ nó. | Hạ Bào Tử Pháo. |
| 14 | Đặt chân lên miệng giếng | 1 Sơn Hoàng Thạch + 1 Não Vực + 36 Khuyển Thạch + 14 Giáp Trùng | X45 → X44; X46 → X44 sau 5 giây | 36 giây | Đưa ít nhất sáu quân qua cầu lên đảo X44 và giữ mười giây. | Sáu quân đứng trên X44 đủ 10 giây, hạ hai chỉ huy. |
| 15 | Miệng giếng | 1 Boss IV + 1 Não Vực + 9 Cự Thạch + 37 Khuyển Thạch + 46 Bọ Mảnh | X45 → X44 sau 6 giây; X46 → X44 sau 12 giây; X47 → X44; X48 → X44 sau 3 giây | 40 giây | Giữ đảo X44 đủ 60 giây trong lúc tổ kỹ thuật nối dây vào giàn khoan. Boss IV sẽ tới đó. | Giữ X44 đủ 60 giây và hạ Boss IV. |

**Trước trận**

- Tướng Pháo binh: “Số hiệu trên giàn khoan trùng với mỏ cuối cùng ở Trái Đất. Tôi là người ký lệnh đóng mỏ đó. Hồ sơ ghi là hết quặng.”
- Tướng Bộ binh: “Hồ sơ ghi vậy. Còn anh?”
- Tướng Pháo binh: “Bốn mươi mốt người không lên kịp. Đêm trước khi hầm sập, họ báo có tiếng gõ từ bên dưới.”
- Tướng Bộ binh: “Vậy là anh đã biết từ đầu.”
- Tướng Pháo binh: “Tôi biết có tiếng gõ. Tôi không biết ai gõ. Hôm nay ta xuống tận nơi.”
- Tướng Bộ binh: “Chuyện đó để sau trận này. Ba ổ N22, N23, N24 đứng canh quanh giếng. Phá được chúng, tôi mới đưa người qua cầu.”

**Sau trận** (trước các câu này là hai câu tự ghép từ số liệu thật của trận)

- Thắng: Tướng Bộ binh: “Giếng im rồi. Cả đàn dừng lại cùng lúc, quay đầu, và bỏ đi. Chúng không chạy khỏi ta.”
- Đạt nhiệm vụ phụ: “Ba ổ sập trước khi chúng kịp gọi thêm. Người của anh đã đứng trên miệng giếng khi trời còn sáng.”
- Không đạt nhiệm vụ phụ: “Ta mất quá nhiều thời gian quanh mấy cái ổ. Trong lúc đó, thứ ở dưới vẫn nghe.”
- Mở sang màn sau: Tướng Bộ binh: “Bọn chúng không canh tổ. Chúng canh cái giếng này, để thứ ở dưới ngủ yên. Anh nghe đi. Lần này là bốn tiếng.”
- Câu cuối chương: Tướng Pháo binh: “Đèn bộ đàm trên giàn khoan vừa bật. Có người ở đầu bên kia đang đọc tên con tàu của chúng ta, từng chữ một.”
- Thua: Tướng Pháo binh: “Ta thua ở bãi đáp, chưa kịp nhìn thấy đáy giếng.”
- Lời khuyên khi thua: Tướng Bộ binh: “Lần tới giữ cho chắc nửa bờ tây rồi hãy phá ổ. Ba ổ không chạy đi đâu cả.”

**Bộ đàm riêng của màn** (mỗi câu nói một lần, đúng lúc xảy ra)

- Tướng Pháo binh: “Chúng đang tới căn cứ mà ở đó gần như không có ai. Thả quân ngay cạnh căn cứ, nhanh hơn kéo từ xa về.”
- Tướng Bộ binh: “Tôi đứng trên miệng giếng rồi. Không có gió. Nhưng dây áo cứ đung đưa về phía dưới.”
- Tướng Pháo binh: “Nửa thời gian rồi. Giàn khoan có điện. Tôi không hiểu nó lấy điện từ đâu.”

**Chơi thử** (người chơi giả dùng đúng lệnh thật của game)

| Kiểu người chơi | Kết quả | Thời lượng | Lính mất | Thợ mất | Công trình đổ | Căn cứ | Nhiệm vụ phụ |
|---|---|---|---|---|---|---|---|
| Bình thường, Tướng Pháo binh | thắng | 23 phút 47 | 359 | 5 | 1 | 100% | đạt |
| Bình thường, Tướng Bộ binh | thắng | 28 phút 43 | 442 | 9 | 1 | 100% | đạt |
| Người mới (chậm, mua ít), Tướng Bộ binh | thắng | 27 phút 30 | 391 | 13 | 1 | 100% | đạt |

## 6. Hệ số cân bằng

| Màn | Máu quái | Sát thương quái | Nhân quân số | Sản lượng mỏ phụ | Tiếp tế mỗi giây (thép / nguyên tinh / plasma) |
|---|---|---|---|---|---|
| M07 | ×2 | ×1.4 | ×2.25 | ×0.42 | 5.4 / 3 / 1.5 |
| M08 | ×2.1 | ×1.5 | ×2.2 | ×0.45 | 4.5 / 2.5 / 1.5 |
| M09 | ×1.9 | ×1.45 | ×1.8 | ×0.6 | 5.4 / 3 / 1.8 |
| M10 | ×1.75 | ×1.4 | ×1.7 | ×0.55 | 6.2 / 3.72 / 2.17 |
| M11 | ×2 | ×1.42 | ×2.1 | ×0.4 | 5.8 / 3.48 / 2.03 |
| M12 | ×2.1 | ×1.42 | ×2 | ×0.5 | 7.7 / 5.6 / 2.8 |

Trong mỗi màn, đợt đầu nhân thêm 0,8 (M11: 1,05), tăng đều tới 1,15 ở đợt cuối; máu quái tăng thêm 2,5% mỗi đợt. Boss và chỉ huy luôn đúng số lượng đã ghi.

## 7. Chỗ tài liệu và mã nguồn khác nhau, và cách đã chọn

| Quy tắc | Đã làm trong Chương 2 | Lý do |
|---|---|---|
| Đơn vị đặc biệt chỉ có từ đợt 10 | Đúng ở M07, M08, M09, M11, M12. Riêng M10 có chỉ huy từ đợt 2 | Phần III của bản giao việc yêu cầu màn 4 dạy về đơn vị chỉ huy; chờ tới đợt 10 thì màn không còn gì để dạy. Yêu cầu mới hơn được ưu tiên |
| Boss mỗi 5 đợt, tối đa 4 Boss | Boss ở đợt 5, 10, 15 của mọi màn đủ dài; không đợt nào quá một Boss | |
| Chỉ huy chết, bầy tê liệt 2 giây | Giữ nguyên, áp dụng cho cả tám loại đặc biệt (Chương 1 chỉ có Não Vực) | |
| Không gọi thêm quái khắc chế giữa đợt | Giữ nguyên. Quân “bầy đã học” chốt một lần lúc đợt bắt đầu | |
| Buff của tướng không áp dụng lên Titan | Giữ nguyên. M12 chọn được tướng | |
| Bom rải thảm hồi sau 180 giây | Trong Chương 2 dùng một lần mỗi màn; nút ghi rõ “1 lần mỗi màn” | Một đợt dài chừng 90–120 giây, nên hồi như cũ thì cứ hai đợt lại có một lượt dọn sạch cả đường tiến quân |
| Một lượt pháo kích F phá trọn ổ quái | Trong Chương 2 một lượt lấy khoảng một phần ba máu ổ | M12 cần người chơi đưa quân ra phá ổ |
| M08 giữ ba lò luyện | Ba Nhà Máy Khai Thác ở đúng ba chỗ cũ, cùng luật giữ hai trong ba | Chủ dự án bỏ ba lò luyện ngày 24/12; nhà máy khai thác là nguồn thợ duy nhất nên mất nó cũng đau như mất lò |
| Axit làm quái mất máu như lính | Chương 2 tắt phần mất máu của quái. Chương 1 và Thử thách giữ như cũ | Lời thoại M09 nói quái lội axit không sao, và màn cần quái dùng được địa hình của chúng |

## 8. Tệp liên quan

| Tệp | Nội dung |
|---|---|
| `src/config/campaign-2-data.js` | Lời thoại, mục tiêu, tên và thành phần từng đợt |
| `src/app/campaign-2-script.js` | Luật từng màn: quân đầu trận, nhóm ra quân, điều kiện qua đợt, thua, bộ đàm |
| `src/app/campaign-2.js` | Khung chung: đổi bản đồ, đích riêng, bầy đã học, số liệu trận, báo cáo, hệ số cân bằng |
| `src/config/campaign-2-maps.js`, `data/ban_do/chuong2.js` | Dữ liệu bản đồ, sinh bởi `tools/ban_do_c2/tao_ban_do.py`, không sửa tay |
| `tools/ban_do_c2/` | Tạo bản đồ, kiểm đường đi, chụp ảnh thẻ màn và hologram |
| `src/ui/campaign-ui.js` | Thẻ chương, danh sách màn, thoại, thẻ nhiệm vụ, bộ đàm, báo cáo |

Muốn chỉnh độ khó một màn: sửa các mảng `CAMP_HP_K`, `CAMP_DMG_K`, `CAMP_DRIP` và hai bảng `CAMP2_MUL`, `CAMP2_MINE` ở đầu `src/app/campaign-2.js`, chạy `node tools/build.mjs`. Quân số trên bảng nhiệm vụ tự cập nhật theo.
