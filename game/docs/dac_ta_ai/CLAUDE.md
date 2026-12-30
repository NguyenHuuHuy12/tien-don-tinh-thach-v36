# Elysion-9 • Đặc tả AI cho Tiền Đồn Tinh Thạch V36

## Đọc trước khi lập trình

Ưu tiên quy tắc trong tài liệu này và cases_V3.jsonl. So_do.webp là sơ đồ người thiết kế cung cấp. Mở Elysion9_339.html để xem từng ca. Bản game V36 phải cung cấp riêng nếu cần sửa game. Không triển khai điểm triệu hồi, hồi chiêu gọi quân, mua quân, tạo viện binh theo yêu cầu hoặc thay quân đã xếp giữa đợt. archive_V2.jsonl và nguồn V2 chỉ để kiểm toán lịch sử. Giữ cơ chế sinh con, cửa hầm và lịch Boss riêng của V36.

Mục tiêu là cho từng chỉ huy đặc biệt phân tích trước khi xuất hiện. Chúng chọn số lượng lớn loài phù hợp từ quân số có sẵn của đợt sau. Trong trận chúng chỉ thay đổi lệnh. Kết quả phải có thể sai nếu người chơi đổi cách đánh.

## Vòng lặp trong sơ đồ

1. Đợt N đang đánh. Tách dữ liệu theo căn cứ đích tb Bắc, Giữa, Nam. Không gộp số liệu giữa các hướng. Dù đợt N chưa có chỉ huy, bầy thường vẫn gửi dữ liệu.
2. Thu thập hai cửa sổ giao chiến 12 giây gần nhất không chồng nhau trước lúc lập hàng đợi N+1. Chỉ tính địch từng bị phát hiện, không đọc tên tướng, tài nguyên, lệnh chuột hay quân ẩn. Lấy cụm đông nhất trong 25 ô cho mỗi loại, đếm xe phòng không trong vùng. Tính sát thương thực vào máu, bỏ phần thừa và thiên tai. Dưới ba lần trúng thì đặt tỷ lệ sát thương về 0. Giữ dấu vị trí 3 giây. Tách dữ liệu theo đợt phát sinh nếu hai đợt còn giao tranh cùng lúc.
3. Phân tích bằng 6 điểm bên dưới. Lấy giá trị nhỏ hơn theo từng trục giữa hai mẫu. Thiếu mẫu hoặc không có mối đe dọa đạt ngưỡng thì dùng tỷ lệ gốc.
4. Chọn trước chỉ huy của N+1 theo lịch, giới hạn và hạt giống ngẫu nhiên V36. S04–S10 từ đợt 10, S11 từ đợt 14 theo điều kiện riêng. Không tạo thêm chỉ huy để đạt kết quả mẫu. Không có chỉ huy hợp lệ trên một hướng thì giữ hướng đó nguyên bản. Boss không tranh quyền chỉ huy.
5. Mỗi chủ chọn chủng loài bằng build và chia quân số bằng cnt trong nguồn V3. Trộn theo trọng số trước khi làm tròn. Khóa duy nhất một bản kế hoạch cho cặp (đợt, hướng). Không đọc lại báo cáo để thay thành phần sau khi khóa.
6. Phân nhóm theo chủ, gán lệnh xuất phát cho từng nhóm. Mỗi con chỉ có một chủ. Trước khi chủ vào sân, thực hiện lệnh đã giao, không tự chuyển chủ. Không tê liệt vì chủ chưa xuất hiện.
7. Đợt N+1 xuất hiện theo thứ tự thời gian của hàng đợi. Bảo toàn số suất ở từng hướng, ổ sinh, biến thể, lịch xuất hiện và hệ số độ khó. Chỉ đổi loài của suất hợp lệ. Không thả thêm quân sau khi chủ chết. Quân đã xếp vẫn ra theo lịch.
8. Chỉ huy ra sân trực tiếp điều quân. Đánh giá sự kiện mỗi 0,5 giây, xét chiến thuật mỗi 6 giây. Sự kiện quan trọng như lao trượt hoặc hầm mất có thể phát lệnh mới ngay. Dữ liệu giao tranh trở thành đầu vào cho đợt tiếp theo.

## Công thức và thứ tự dữ liệu

Mảng x, y có 12 vị trí theo labels trong rules.json. Giá trị sát thương dùng thang 0–100. Từng nguồn thuộc duy nhất một nhóm. Số chết do sát thương vùng được đo bổ sung. Làm tròn Math.round sau khi chặn mức 100.
- Bộ binh = 6 × số lính thường.
- Pháo = 9 × số pháo và xe tên lửa + 0,65 × % sát thương của nhóm.
- Cơ giới = 9 × số xe khác ngoài phòng không + 0,65 × % sát thương nhóm.
- Công sự = 13 × số trụ và siêu pháo + 12 × nguồn sửa đang hoạt động + 0,45 × % sát thương trụ.
- Phòng không = 18 × số xe phòng không + 50 × tỷ lệ mìn bị chặn. Chưa phóng lấy 0.
- Diện rộng = 12 × số quái bị hạ bởi đòn vùng.
Chỉ cộng thiên hướng W của từng chủ vào điểm gốc từ 60 trở lên. Điểm -1 là không đủ bằng chứng. Hòa chọn mục đứng trước theo N. Mỗi chỉ huy chọn riêng. Điều kiện hơn 15 điểm nếu sử dụng chỉ dành cho thay chiến thuật trên sân, không xếp lại quân.

## Quyết định cơ cấu

Theo thứ tự A, các khóa V36 là bo, khuyen, coc, doi, cu, chua, no, giap, gai, te, me, phi. cu và chua có lịch riêng, số 0 trong bảng nghĩa là ngoài tập chia. Nếu phương án cần Cự mà không có, bỏ bước đó, không tạo Cự mới. P[6*i+j] có ba lệnh mở đầu chứa chỉ số loài và một lệnh mới khi thất bại. i = mã S trừ 4, j = vị trí trong N tính từ 0. R[i][k] là lệnh mặc định, chỉ dùng nếu không có lệnh cụ thể hơn. T mô tả tư duy. pairs dùng chỉ số từ 0.

Ví dụ thử cố định dùng 200 suất và tỷ lệ gốc ở đợt 10/20 để so sánh công bằng. Các ca S11 dùng cùng chuẩn giả lập, không cho S11 ra ở đợt 10 trong game. Khi tích hợp lấy số suất và tỷ lệ theo đợt thực tế. Trong V36 tỷ lệ Khuyển phụ thuộc tiến độ. Bọ Mảnh nhận phần xác suất còn lại.

Nếu đạt ngưỡng, bắt đầu bằng 35% cơ cấu gốc, chia 65% còn lại cho các loài có suất theo thứ tự ưu tiên với trọng số 3:2:1 sau khi loại loài lịch riêng. Chạm trần thì phân bổ lại cho các loài được ưu tiên chưa đầy, sau đó cho các loài còn chỗ theo tỷ lệ gốc. Trần được áp dụng cho phương án đã thích nghi, không ép đội hình gốc khi thiếu tín hiệu. Xem cap trong rules.json. Một chủ giữ 100%, hai chủ chia 60/40. Từ ba chủ trở lên đề xuất chủ chính 60%, chia đều 40% còn lại. Chọn chủ chính theo thứ tự đã được ấn định, không nhân quân số theo số chủ. Lấy phần nguyên rồi bù theo phần lẻ giảm dần, hòa theo thứ tự A. Ưu tiên khớp JavaScript của nguồn V3 khi có sai số dấu phẩy động.

Đề xuất triển khai phân quyền cho hai chủ trong run.cjs. Mỗi loài đã làm tròn được chia theo tỷ trọng đóng góp của hai chủ cho chính loài ấy. Bù chênh lần lượt cho phần thiếu lớn nhất tới khi đạt đúng 120/80 trên 200. Không bắt buộc mỗi loài cũng chia 60/40. Đây là quy ước bàn giao bổ sung, chưa có trong UI V3 gốc. Quân cu và chua nếu xuất hiện riêng nhận lệnh theo quyền điều khiển gần nhất hợp lệ.

## Lệnh bắt buộc và phối hợp

Giữ {waveId, frontId, ownerId, squadId, seq, verb, targetId, lastSeen, anchor, fallback, stunUntil}. Chỉ chủ hiện tại được phát seq lớn hơn. Lệnh giữ tới khi chết hoặc được thay. Ra khỏi bán kính, bị bắn, ít máu, qua đợt và xuất hiện chủ mạnh hơn đều không xóa lệnh. Lệnh chờ có điều kiện phải ghi sẵn tín hiệu kích hoạt. Không có tín hiệu thì tiếp tục chờ. Tự tìm đường tránh đá được phép, tự đổi mục tiêu bị cấm. Mục tiêu chết thì làm nhánh dự phòng đã giao hoặc giữ điểm cuối. Chỉ huy khác chỉ đề nghị, không ghi đè. Chuyển chủ cần lệnh bàn giao, trừ khi chủ chết.

Chủ chết làm mọi quân trực thuộc tê liệt đúng 2 giây kể cả ngoài bán kính. Hết thời gian, chủ hợp lệ có thể tiếp quản bằng lệnh mới. Nếu không có thì giữ lệnh cuối. Địa Long lặn không phải chết. Giữ lệnh cũ khi chủ ở dưới đất. Boss không chịu liên kết. Hầm của Địa Long chỉ sinh Bọ theo luật riêng. Không dùng chúng làm cổng chuyển quái đã tồn tại.

Đánh theo cặp khi cùng khu tác chiến và đủ điều kiện kỹ năng. Một chủ mở đòn, chủ kia quan sát sự kiện trúng hoặc trượt rồi phát lệnh riêng. Chủ thứ ba giữ sườn hoặc hỗ trợ theo nhiệm vụ. Nếu không thể phối hợp thì tự chỉ huy đội mình. Phương án dự phòng chỉ có hiệu lực khi chủ ra lệnh hoặc điều kiện đã ghi trong lệnh gốc được thỏa. Không cho quân tự ý hủy lệnh.

## Gợi ý điểm tích hợp vào V36

Trong bản đóng gói đã khảo sát, nơi tạo this.queue chọn loại quái thường trước khi chọn chỉ huy. Có thể lập danh sách suất và chủ trước, rồi thay type của suất thường theo tb ngay trước khi sắp hàng đợi. Giữ nguyên nhịp RNG khi so sánh cùng seed. wx đang xử lý liên kết, Sx điều hướng, kw chọn ý định, Ex xử lý chết. Tên rút gọn có thể thay đổi giữa bản build. Loại nhánh tự bỏ chủ do khoảng cách, nhánh tự chuyển mục tiêu gần và ghi đè hàng loạt của Vương. Tách cờ chủ chưa sinh, đang lặn và đã chết. Không làm lộ đường đi trên bản đồ.

## Kiểm chứng và giới hạn

Chạy node run.cjs rồi node verify.cjs tại thư mục này bằng Node.js 24, không cần npm. Script chạy lại hai bộ gốc, xuất bảng mới từ HTML cục bộ rồi ghi đè báo cáo trong thư mục. Chỉ chạy nguồn đã kiểm tra. Đối chiếu snapshot ban đầu bằng sha256sum -c SHA256SUMS trên Linux sau khi chạy lại cùng phiên bản. Không sửa snapshot để che sai khác.

- archive_V2.jsonl gồm đúng 339 ca gốc. Thứ tự chủ tăng dần, đồng minh tăng dần bỏ chính mình, rồi 6 kiểu nguy cơ. 337 hết điểm, 338 đủ dự bị cùng cặp S11/S10, 339 chia đều hỏa lực. Kết quả V2 bị loại bỏ về gameplay.
- cases_V3.jsonl có 336 cặp cùng đầu vào, NEW-337 thiếu mẫu, NEW-338 hai mẫu trái ngược và V3-339 dưới ngưỡng. Hai ca NEW là phép thử mới của hàm tổng hợp, không phải ca cũ. solo_V3.jsonl thêm 48 ca một chủ. Như vậy có 384 ca chọn quân cơ bản và 3 ca biên, không cộng lại các lần lặp như ca mới.
- Bộ gốc V2 chỉ kiểm tra chuỗi chi phí, nhãn mục tiêu chính và điểm dưới ngưỡng. Bản xuất V3 kiểm tra thêm quyết định cả hai chủ, tổng 200, đối chiếu số lượng trên từng hàng HTML bằng DOM giả lập, quyền sở hữu và phân bổ nguyên. Kiểm tra nhất quán dùng lại hàm của mô hình, chưa có chuẩn cân bằng độc lập.
- Chưa chạy trận 3D. Chưa thử sát thương thực, tắc đường, ba chủ trở lên, tê liệt đúng hai giây trong engine hay độ khó khi tăng quái mạnh. Trước phát hành cần kiểm thử đối chứng cùng seed, theo dõi tổng máu, DPS, số quân con, tỷ lệ lọt tuyến, tỷ lệ thắng và thời gian xử lý. Không xem 339 là số trận đã chơi.
