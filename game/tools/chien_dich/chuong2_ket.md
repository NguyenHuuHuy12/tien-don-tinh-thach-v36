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
