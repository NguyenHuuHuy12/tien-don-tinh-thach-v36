# Học thuyết chỉ huy bầy đàn V4 (V43)

Viết ngày 26/12/2026 theo yêu cầu: phong cách chỉ huy mới cho lối chơi tổ đội, và đưa quái mới vào học thuyết. Mã: `src/swarm/swarm-planner.js` (bảng SWD, chấm điểm, chọn quân) và `src/swarm/swarm-runtime.js` (thi hành lệnh). Bản V3 trong thư mục này vẫn đúng cho phần cách tính; V4 chỉ thêm.

## Luật giữ nguyên
- Đợt sau được soạn trước khi ra quân, từ hai cửa sổ giao tranh 12 giây của đợt trước. Tổng số quái của đợt không đổi, giữa đợt không thêm quân.
- Boss, Cự Thạch và Chúa Tinh Thạch theo lịch riêng, không bị thêm qua kế hoạch. Chỉ huy có từ đợt 10.
- Chỉ huy chết thì đúng quân thuộc quyền tê liệt 2 giây.
- Bầy chỉ biết thứ nó nhìn thấy: lính, cấp, người rút, tổ gộp đều phải ở gần quái mới được ghi nhận.

## Tám phong cách
- **Vương Thạch** (`s04`), Chẻ đội hình: Nhử một tổ quay nòng, cánh kia dồn vào đúng một tổ, tổ cấp cao trước. Diệt gọn rồi mới sang tổ khác, không cho gộp lại.
- **Não Vực** (`s05`), Canh điểm gộp: Nấp chờ hai tổ sứt mẻ nhập một hoặc sóng nhiễu trúng cụm lính, lúc đó cả bầy mới vồ.
- **Liệp Giáp Thạch** (`s06`), Bẻ xe chắn: Không húc vào Xe Tăng đang ghìm. Giữ hai bên, đợi xe nhúc nhích hoặc bị móc ra rồi dồn quân nặng.
- **Địa Long** (`s07`), Cắt đường lui: Vòng ra giữa tuyến đầu và chỗ chữa. Ai yếu máu bỏ tuyến là gặp chúng.
- **Thiên Não Thạch** (`s08`), Khiên mở đường bay: Gom quái bay quanh mình, mái vòm bật thì cả tốp lao vào tổ mạnh, phòng không và máy bay.
- **Bào Tử Pháo** (`s09`), Mưa hai tầng: Mìn bào tử ép quân né trước, Mẫu Bào Tử thả tầng hai vào đúng chỗ vừa né tới.
- **Hỏa Độc Thạch** (`s10`), Lùa tổ vào góc phun: Ép một mép, bắn mép kia, chừa đúng lối dẫn vào góc phun. Người bỏ chạy bị lùa ngược lại.
- **Sơn Hoàng Thạch** (`s11`), Bóp nguồn chữa: Giết Thợ Sửa và Trạm Sửa trước. Quân bị thương lùi về không còn ai chữa thì tuyến tự vỡ.

## Chín nguy cơ
Sáu nguy cơ của V3 giữ nguyên công thức. Ba nguy cơ mới, tối đa 100 điểm, từ 60 điểm là đủ để đổi quân:

| Nguy cơ | Cách chấm |
|---|---|
| tổ đội tinh nhuệ | 4 × (tổng cấp trên Quen trận của cụm mạnh nhất trong 25 ô) + 0,4 × (% sát thương do quân từ cấp Thiện chiến) |
| vòng rút về chữa | 12 × số người đã rút + 8 × số nguồn chữa; dưới 2 người thì 0 |
| không quân | 15 × số máy bay + 0,65 × (% sát thương của máy bay) |

- Nhiều chỉ huy cùng mặt trận: ai chọn sau bị trừ 15 điểm cho nguy cơ đã có người nhận, để không cả bọn làm một việc.
- Trần sức mạnh `SWMAX` = 1,6: đổi quân không làm đợt mạnh quá 1,6 lần đội hình gốc cùng quân số (V3 không có trần, lúc cao nhất là 1,94).

## Phương án cho ba nguy cơ mới

### Tổ đội tinh nhuệ
- **Vương Thạch**: Khuyển Thạch: vòng phải, dồn cả nhóm vào đúng tổ cấp cao nhất; Giáp Trùng: kéo tổ mạnh nhất xoay nòng sang trái; Vương Dực: bổ nhào từng người của tổ đó. Dự phòng: Tổ mạnh vừa được bù người → thôi dồn một tổ, chuyển ra sau đón người rút.
- **Não Vực**: Khuyển Thạch: tổ cấp cao trúng nhiễu mới vồ, không lao vào nòng súng còn bắn; Gai Bắn: tỉa người cấp cao đứng ngoài vùng nhiễu; Giáp Trùng: che Não Vực lúc niệm. Dự phòng: Không còn tổ cấp cao trong tầm → thu quân về quanh Não Vực.
- **Liệp Giáp Thạch**: Cự Thạch: xe vừa rời chỗ là đập; Khuyển Thạch: vòng trái qua xe chắn, vào tổ mạnh phía sau; Giáp Trùng: ghìm Xe Tăng đang chắn trước tổ mạnh. Dự phòng: Mất nửa nhóm vòng trước khi chạm tổ mạnh → bỏ đường vòng, quay về chặn xe.
- **Địa Long**: Khuyển Thạch: vòng ra sau, khóa lối về rồi vồ tổ mạnh từ lưng; Bọ Mảnh: giữ chân tổ mạnh ở mặt trước; Vương Dực: nhắm người cấp cao đứng rìa tổ. Dự phòng: Tổ mạnh không lùi → bỏ khóa lối, đánh đội sửa sau lưng nó.
- **Thiên Não Thạch**: Vương Dực: nhận khiên rồi cả tốp bổ nhào vào một tổ cấp cao; Giáp Trùng: đi dưới đội bay, hút đạn; Phun Axit: rải axit lên tổ mà Vương Dực sắp bổ xuống. Dự phòng: Phòng không khai hỏa → thu đội bay về dưới mái vòm, đợi lượt khiên sau.
- **Bào Tử Pháo**: Mẫu Bào Tử: tổ mạnh vừa né mìn là thả tầng hai xuống đó; Phun Axit: bắn người cấp cao vừa rời vật che; Gai Bắn: bắn lính chống tăng nhắm Bào Tử Pháo. Dự phòng: Phòng không khai hỏa → thu Mẫu Bào Tử, để mìn dò lại từ hướng khác.
- **Hỏa Độc Thạch**: Bọ Mảnh: ép tổ mạnh từ bên trái; Phun Axit: bắn từ bên phải, chặn lối tản; Cóc Phun: phun vào tổ mạnh khi nó dồn một góc. Dự phòng: Tổ mạnh đã tản → ép tổ gần nhất thay vào.
- **Sơn Hoàng Thạch**: Giáp Trùng: ghìm tổ mạnh trong vùng axit; Khuyển Thạch: vòng trái vào tổ mạnh đang bị ghìm; Phun Axit: thêm axit từ trên không. Dự phòng: Mất nửa nhóm vòng → giữ cánh, để Titan tự ép.

### Vòng rút về chữa
- **Vương Thạch**: Khuyển Thạch: đón ở đường về, ai rút thì vồ; Bọ Mảnh: ép chính diện để tổ yếu phải rút; Vương Dực: đuổi người vừa rời tổ. Dự phòng: Không ai chịu rút → nhóm đón đánh vào sườn, dồn từng tổ.
- **Não Vực**: Khuyển Thạch: đợi hai tổ sứt mẻ nhập một rồi vồ lúc chưa xếp xong hàng; Mẫu Bào Tử: thả bào tử xuống điểm gộp; Bọ Nổ: nổ giữa lúc hai tổ trộn vào nhau. Dự phòng: Không còn tổ sứt mẻ nào → bám người đang rút về trạm.
- **Liệp Giáp Thạch**: Khuyển Thạch: nằm sau lưng xe, đón người lùi; Vương Dực: cắp người chạy lẻ sau lưng xe; Giáp Trùng: giữ Xe Tăng bận, không cho lùi che đường rút. Dự phòng: Không ai rút → cả bầy quay lại bẻ xe.
- **Địa Long**: Khuyển Thạch: nằm giữa trạm sửa và tuyến đầu, ai lùi thì vồ; Bọ Mảnh: luồn trái vào đội sửa; Vương Dực: cắp người đang lùi một mình. Dự phòng: Không ai rút nữa → đánh thẳng trạm sửa.
- **Thiên Não Thạch**: Vương Dực: bổ nhào người đang rút; Phun Axit: bắn Thợ Sửa qua đầu hàng chắn; Tế Tinh: hồi cho quân vừa hết khiên. Dự phòng: Phòng không khai hỏa → thu đội bay về dưới mái vòm.
- **Bào Tử Pháo**: Mẫu Bào Tử: thả bào tử xuống trạm sửa, nơi quân bị thương dồn về; Khuyển Thạch: đuổi người đang rút; Giáp Trùng: giữ khoảng giữa pháo và quân phản kích. Dự phòng: Phòng không khai hỏa → thu Mẫu Bào Tử, chỉ còn mìn đánh trạm.
- **Hỏa Độc Thạch**: Khuyển Thạch: chặn đường về trạm, lùa người rút quay lại góc phun; Bọ Mảnh: ép mép trái; Cóc Phun: phun vào người đang rút. Dự phòng: Không ai rút → bỏ chặn, đổi mép ép.
- **Sơn Hoàng Thạch**: Cự Thạch: đập trạm sửa trước mọi trụ; Khuyển Thạch: vòng trái, giết đội sửa trước khi đánh tuyến đầu; Vương Dực: bổ nhào Thợ Sửa; Tế Tinh: giữ máu cho Titan. Dự phòng: Không còn ai chữa → cả bầy quay ra phá trụ.

### Không quân
- **Vương Thạch**: Vương Dực: bổ nhào máy bay đang quay vòng; Dơi Tinh Thể: bám đuôi máy bay; Gai Bắn: đứng quanh Vương Thạch, máy bay sà xuống là bắn. Dự phòng: Máy bay đã về bãi → quay xuống đánh phòng không.
- **Não Vực**: Gai Bắn: bắn máy bay sà vào vùng nhiễu; Dơi Tinh Thể: bám đuôi máy bay; Giáp Trùng: che Não Vực khỏi rốc két. Dự phòng: Phòng không khai hỏa → thu quái bay về quanh Não Vực.
- **Liệp Giáp Thạch**: Gai Bắn: bắn máy bay bay thấp qua đường kéo; Dơi Tinh Thể: bám đuôi máy bay; Giáp Trùng: giữ hai mép đường kéo. Dự phòng: Phòng không khai hỏa → thu quái bay, chờ móc được xe phòng không.
- **Địa Long**: Vương Dực: bổ nhào máy bay; Gai Bắn: bắn máy bay từ mặt đất; Bọ Mảnh: ép mặt trước để máy bay phải sà thấp. Dự phòng: Trời đã trống → chuyển sang phòng không.
- **Thiên Não Thạch**: Vương Dực: bật khiên rồi giành trời; Dơi Tinh Thể: bám đuôi máy bay; Gai Bắn: đi dưới đội bay, bắn máy bay sà thấp. Dự phòng: Trời đã trống → cả đội bay chuyển sang phòng không.
- **Bào Tử Pháo**: Vương Dực: đánh máy bay tới thả bom trận địa; Gai Bắn: đứng quanh Bào Tử Pháo, bắn máy bay lao xuống; Giáp Trùng: giữ khoảng giữa trận địa. Dự phòng: Máy bay đã về bãi → đánh phòng không để mìn lọt qua.
- **Hỏa Độc Thạch**: Gai Bắn: bắn máy bay lượn trên góc phun; Bọ Mảnh: áp sát, máy bay thả bom là trúng quân mình; Giáp Trùng: che sườn lúc phun. Dự phòng: Trời đã trống → đánh phòng không.
- **Sơn Hoàng Thạch**: Gai Bắn: bắn máy bay bay vào sườn Titan; Dơi Tinh Thể: bám đuôi máy bay; Giáp Trùng: che chân Titan. Dự phòng: Phòng không khai hỏa → thu quái bay về sườn Titan.

## Ba quái bay mới
Trước đây chúng không nằm trong bảng nên không theo chỉ huy nào. Nay có phần trong đợt đổi quân (trần: Phun Axit 14 %, Mẫu Bào Tử 5 %, Vương Dực 12 %) và có lệnh mặc định dưới từng chỉ huy. Phun Axit và Mẫu Bào Tử thả đạn rơi xuống đất nên không nhắm máy bay; Vương Dực thì có.

| Chỉ huy | Phun Axit | Mẫu Bào Tử | Vương Dực |
|---|---|---|---|
| Vương Thạch | Bắn mép tổ xạ thủ ở cánh chưa bị nhử | Bay trên đầu tổ đông nhất, thả bào tử theo tổ | Bổ nhào lính bắn tỉa đứng xa tuyến |
| Não Vực | Bắn nốt người thoát khỏi vùng nhiễu | Thả bào tử vào cụm đang choáng | Cắp Thợ Sửa chạy tới cứu |
| Liệp Giáp Thạch | Bắn lính nấp sau xe chắn | Thả bào tử vào đội hộ tống quanh điểm kéo | Bổ nhào Thợ Sửa theo xe |
| Địa Long | Bắn pháo và thợ sửa ở hậu tuyến | Thả vào nhóm quay về diệt hầm | Đón người lùi về trạm sửa |
| Thiên Não Thạch | Nhận khiên rồi bắn từ mép đội hình | Nhận khiên rồi bay qua đầu tổ lính | Nhận khiên rồi bổ nhào người cấp cao |
| Bào Tử Pháo | Bắn xạ thủ đang ngắm mìn | Thả tầng hai lên chỗ vừa né mìn | Theo sau mìn, bổ nhào bắn tỉa |
| Hỏa Độc Thạch | Bắn mép ngoài, dồn tổ về góc phun | Thả vào chỗ lính tập hợp ngoài vùng phun | Vồ người chạy khỏi góc phun |
| Sơn Hoàng Thạch | Bắn Thợ Sửa sau hàng trụ | Thả vào chỗ lính dồn né axit | Bổ nhào Thợ Sửa |

## Động từ và tín hiệu mới
- `K` dồn một tổ: cả nhóm chỉ đánh một tổ đội cho tới khi hết người. Tổ đã có quá ba con mỗi lính thì nhóm sau chọn tổ khác.
- `I` đón đường lui: vòng một bên ra giữa lính và chỗ chữa; có người rút thì vồ người đó. Quái đất tự chọn bên không bị vách chắn.
- `H merge` chờ hai tổ gộp trong tầm nhìn, `H unbr` chờ Xe Tăng thôi chắn, `H dome` chờ được Thiên Não cho khiên. Khi chờ, chúng bám sau lưng chỉ huy; tới nơi rồi thì chờ tối đa 14 đến 20 giây, tính cả đường đi là 90 giây.
- Điều kiện dự phòng mới `gop`: tổ đang bị dồn vừa được bù người. Phương án có thể ghi rõ các bước dự phòng.

## Trường đọc từ quân người chơi
`d.sq`, `d.lv`, `d.fall`, `d.brace`, `g.sqs.L`. Thiếu trường nào thì phần đó tự bỏ qua. Tệp khác gọi vào: `swMerge(g, x, z)`, `swNav`, `swDig`, `swDome`.

## Kiểm chứng
- `hoi_quy/verify_cases.py`: 387 ca V3 với bảng cũ nạp tạm, 600 ca V4 so với bản tính lại bằng Python, soát bảng lệnh.
- `hoi_quy/hoc_thuyet_test.py`: hành vi từng động từ, tín hiệu, quái bay, tổng số quân, tê liệt 2 giây.
- Độ khó đo trên V42.5 có giả lập tổ đội và cấp, 7 hạt, cùng một đội quân đứng thủ: tới lúc quân còn một nửa thì hạ được trung bình 850 quái với học thuyết cũ, 740 với học thuyết mới, tức khó hơn khoảng 13 %.
