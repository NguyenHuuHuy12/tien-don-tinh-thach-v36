# Nhật ký thay đổi

Ghi chú chi tiết của các bản trước 24/12 nằm trong `CAP_NHAT_21_12.txt`.

## 29/12/2026 · V60.1: Mưa Thép còn 8 ATLAS

Yêu cầu của chủ dự án lúc 15:25 ngày 29/12 (giờ Việt Nam): "giảm 12 còn 8, đồng thời xuất file zip".

- **Mưa Thép Đổ Bộ**: 12 → 8 ATLAS (hai khoang bốn người) và 1 Sĩ Quan SM. Mọi số khác của chiêu giữ như V60: +10% máu và sát thương, 5 giây miễn sát thương, khoang rơi gấp 4, hồi 420 giây.
- Mã luật trận 60.1: chơi chung cần mọi máy cùng bản này.

## 29/12/2026 · V60: giảm Tướng Bộ binh, cân bằng lại ba loại siêu chiến binh

Yêu cầu của chủ dự án lúc 11:18 ngày 29/12 (giờ Việt Nam): "giám sức mạnh chiêu và buff của tướng bộ binh,cân bằn lại các SM," (hiểu "giám" là "giảm"). Không kèm con số; mức dưới đây chọn bằng số đo, xem mục V60 trong `docs/DANH_SACH_KIEM_THU.md`.

- **Nội tại Tướng Bộ binh**: lính thường +25% → +15% máu, +20% → +10% sát thương; siêu chiến binh và Sĩ Quan SM +15% → +10% máu, +15% → +10% sát thương.
- **Mưa Thép Đổ Bộ**: vẫn 12 ATLAS và 1 Sĩ Quan SM, hồi 420 giây; phần tăng máu và sát thương +50% → +10%, miễn sát thương 7 → 5 giây, khoang rơi gấp 6 → gấp 4 khoang thường.
- **ATLAS** (yếu nhất trước đây): sát thương tổ một loại ×6 → ×7, khi đánh chỉ huy bầy nhân thêm ×1,7 → ×2, máu 9.000 → 9.500.
- **Inferno** (chết nhanh nhất): máu 10.000 → 12.000.
- **Praetor** (đắt nhất): máu 14.000 → 17.000.
- Giá, số chỗ quân, tốc độ của ba loại giữ nguyên; siêu chiến binh vẫn rẻ hơn xe tăng.
- Số bản ở góc dưới sảnh trước đây còn ghi V58, nay ghi V60.
- Mã luật trận 60: chơi chung cần mọi máy cùng bản này.

## 28/12/2026 · V59.1: quân đông hiện đủ

Chủ dự án báo lúc 12:27: "lỗi không hiển thị được hết quân khi đang triệu hồi nhiều quân".

- **Nguyên nhân**: mỗi loại quân có một lô vẽ với số suất cố định, lính là 140 từ thời giới hạn 200 quân. Từ V56 trận cho 400 chỗ, nên Xạ Thủ thứ 141 trở đi vẫn đánh, vẫn trúng đòn nhưng không hiện hình.
- **Sửa**: lô vẽ tự nới khi thiếu chỗ (`jh.lon`, `JointTex.lon`), lính có sẵn 416 suất.
- **Cùng nguyên nhân, sửa luôn**: Trụ thứ 11 và 12, Lô Cốt thứ 9, Nhà Máy Khai Thác thứ 11 trở đi của Tướng Công trình; quái to ở đợt đông (`cu` quá 40 con, `phi` quá 36, `me` quá 16); quầng dưới chân khi quá 1.400 con.
- Mỗi khung chỉ gửi lên card đồ họa phần quầng, bóng đang dùng, trước đây gửi cả bảng.
- Chỉ đổi hình, luật trận giữ nguyên 59.1.

## 28/12/2026 · V59: gói cân bằng sau chơi thử, Tướng Công trình xây rẻ và bắn nhanh hơn

Yêu cầu của chủ dự án lúc 09:19 ngày 28/12 (giờ Việt Nam): "sửa theo đề xuất, ngoài ra tướng công trình nhận nội tại giảm 25% giá của công trình và tăng 25% tốc bắn cho công trình". "Đề xuất" là sáu mục cuối báo cáo chơi thử V58.

- **Tướng Công trình**: mọi công trình, kể cả tường, còn 75% giá; Trụ Súng, Lô Cốt, Pháo Siêu Trọng bắn nhanh thêm 25% (cộng với +25% sát thương sẵn có), trong 12 giây của chiêu F thì nhân tiếp gấp đôi. Giá đã giảm hiện ở thẻ xây, bảng xây, bản đồ và bản vẽ.
- **Pháo kích**: mỗi quả 20.000 → 60.000. Chiến dịch giữ 20.000.
- **Tia Năng Lượng**: Boss, chỉ huy bầy, ổ quái mất 300.000 + 30.000 mỗi công trình đang đứng, nhiều nhất 1.200.000 (trước là 100.000 + 10.000, nhiều nhất 400.000).
- **Mưa Thép Đổ Bộ** hồi 300 → 420 giây: phần dự phòng trong đề xuất, dùng vì sau chín trận máy chơi lại Bộ binh vẫn thắng 3/3 còn Pháo binh 2/3, Công trình 1/3.
- **Trụ Súng** 260 → 780 sát thương. **Lô Cốt** 145/80/35 → 73/40/18.
- **Xe Tên Lửa** 300 → 480 (cháy 80 → 128), **Xe Phun Lửa** 180 → 288.
- **Độ khó Thử thách**: máu quái đợt 6 tới 9 +50%; đợt 16, 17, 20 −15%, kể cả Boss đợt 20 và con cuối (`src/config/do-kho.js`).
- **Nguyên Tinh** +25% từ đợt 12, chỉ Thử thách.
- **Báo tuyến sắp vỡ** (`src/ui/bao-tuyen.js`): mất từ 10% số chỗ quân (ít nhất 12) quanh một chỗ trong 10 giây, hoặc cả đội tụt còn 55% trong một phút, thì hiện chữ giữa màn hình, còi và một dòng ở cạnh phải bấm được để tới chỗ đó.
- **Sửa**: Trụ và các công trình bắn đúng nhịp ghi trong bảng; trước đây sai số làm tròn khiến Trụ bắn 0,533 giây một phát thay vì 0,5.
- Mã luật trận 59.1.

## 28/12/2026 · V58: hai sĩ quan cầm cờ, Mưa Thép mới

Yêu cầu của chủ dự án lúc 02:13, 02:17 và 03:19 ngày 28/12 (giờ Việt Nam).

- **Chính Ủy** (`chinh_uy`): giá 60, 250 máu, 1 chỗ, súng lục 120 sát thương mỗi 1,2 giây, nhiều nhất 6 người. Cờ lệnh tăng sức cho bộ binh thường trong vòng 30 ô.
- **Sĩ Quan SM** (`si_quan`): giá 340, 14.000 máu, 6 chỗ, súng lục 1.000 sát thương mỗi 1,2 giây, nhiều nhất 2 người. Cờ lệnh tăng sức cho bộ binh và siêu chiến binh trong vòng 40 ô.
- **Cờ lệnh**: +15% tốc độ bắn và +15% sát thương, không cộng dồn, sĩ quan chết là mất. Không áp lên xe, máy bay, Titan.
- **Tổ hộ vệ**: nút Vào tổ cho sĩ quan gia nhập một tổ; tổ đó được +25% và bắn con quái đang đe dọa sĩ quan trước.
- **Chỉ huy bầy** thấy sĩ quan thì giao phần lớn quân đi giết sĩ quan trước.
- **Mưa Thép Đổ Bộ** (chiêu F của Tướng Bộ binh): thay toàn bộ đội hình cũ bằng một tổ 12 ATLAS và 1 Sĩ Quan SM. Tổ này +50% máu và sát thương tới khi chết, miễn mọi sát thương 7 giây từ lúc mỗi người đáp (vòng vàng dưới chân), khoang rơi mạnh gấp 3 bản trước (gấp 6 khoang thường). Vẫn hồi 300 giây, miễn phí, ngoài giới hạn quân, ngoài mức 4 tổ SM và 2 Sĩ Quan SM. Không ghép chung với tổ mua.
- **Mẫu 3D bản 2 của hai sĩ quan**: tay có đủ ngón, tà áo, áo choàng và lá cờ có khớp vải riêng, bốn động tác đứng, đi, bắn, phất cờ. Mỗi lưới có mức gần và mức xa, ảnh 1024.
- **Pháo Binh đi lại như cỗ máy** (yêu cầu 03:55): bàn chân ghim xuống đất, nhịp bước theo quãng đường đi thật nên không trượt lúc hành quân; hai cặp chân chéo thay phiên nhấc thẳng, đưa tới đều, dập xuống; khớp gập như bản lề; thân nặng, chúi theo dốc, rung rồi tắt sau mỗi cú dập; triển khai thì từng cặp chân xòe ra và thân hạ xuống chốt; bắn thì nòng giật mạnh rồi trở về đều, hạ nòng nạp đạn và nâng lên trước phát kế. Chỉ là hình, luật và chỉ số giữ nguyên (`src/render/phao-binh.js`).
- Tệp mới `src/units/si-quan.js` (luật), `src/render/si-quan-render.js` (hình), `src/render/phao-binh.js` (hình). Mã luật trận 58.2.
- **Bấm phải lên lính nhà là đi tới đó** (tìm thấy khi chơi trọn trận qua giao diện): trước đây con trỏ chạm một người lính trong đám đông là thành lệnh Hộ tống, chiếm khoảng ba phần tư số lần ra lệnh di chuyển. Lên xe, siêu chiến binh, sĩ quan, Titan, máy bay, thợ mỏ, công trình vẫn là hộ tống (`RTS_LINH` trong `src/input/rts-input.js`).
- **Hộ tống không khựng lại khi người được theo ngã xuống**: nhóm theo tiếp người gần nhất còn sống cùng tổ, mất cả tổ mới dừng (`rtsNoiTo` trong `src/command/orders.js`).

## 28/12/2026 · V57: tướng thứ ba, Tướng Công trình

Yêu cầu của chủ dự án từ 01:56 tới 02:09 ngày 28/12 (giờ Việt Nam): "nội tại nên là buff dame và hiệu quả của công trình", "tăng giới hạn của các công trình gây sát thương phòng thủ nữa", "pháo siêu trong của các tướng kia chỉ có 2", rồi "ok chốt". Chân dung do chủ dự án gửi.

- **Nội tại 1, Hỏa lực công sự**: Trụ Súng, Lô Cốt, Pháo Siêu Trọng +25% sát thương.
- **Nội tại 2, Vận hành tối ưu**: Trạm Sửa Chữa sửa nhanh hơn 30%, vùng rộng hơn 20%; Trạm Quan Sát nhìn xa hơn 25%; lính trong Lô Cốt bắn xa thêm 25% (tướng khác 15%); Viện Công Nghệ và việc nâng cấp ở Nhà Máy Quân Sự nhanh hơn 20%; mỏ có Nhà Máy Khai Thác đào thêm 10%; tường dội lại 20% sát thương cho con quái đang cắn.
- **Giới hạn công trình**: Trụ 8 → 12, Lô Cốt 6 → 9, Pháo Siêu Trọng 4. Với hai tướng kia và trận không có tướng: Pháo Siêu Trọng 3 → 2.
- **Chiêu F, Tia Năng Lượng**: chọn chỗ, 4 giây chờ (quái trong vùng đi chậm một nửa), rồi tia đánh xuống. Quái thường chết hết; Boss, chỉ huy bầy và ổ quái mất 100.000 + 10.000 mỗi công trình đang đứng (tường không tính), nhiều nhất 400.000. Quân và công trình của ta không sao. 12 giây sau đó Trụ, Lô Cốt, Pháo Siêu Trọng bắn nhanh gấp đôi. Hồi 5 phút.
- **Chơi chung**: một người chọn là cả đội được hưởng; hai người cùng chọn không cộng dồn.
- Tệp mới `src/app/cong-trinh.js` (luật), `src/render/tia-render.js` (hình). Con số ở `src/config/commanders-config.js`. Mã luật trận 57.1.

## 28/12/2026 · V56: tổ đội đông hơn, 400 chỗ quân, giá và chỉ số mới, tổ SM một loại, T-35 mạnh hơn

Yêu cầu của chủ dự án từ 23:34 ngày 27/12 tới 01:47 ngày 28/12 (giờ Việt Nam). Lời cho làm: "vậy hãy tăng sm của T#% cho phù hợp, và chỉnh sửa theo bạn đề xuất, tôi tốc dộ của các chiến binh SM đang hơi chậm". Đọc là: tăng sức mạnh của T-35, đưa gói số đã sửa sau khi máy đánh thử vào game, tăng tốc độ di chuyển của SM (nhịp đánh giữ nguyên).

- **Tổ đội**: Xạ Thủ 12, Chống Tăng 5, Bắn Tỉa 4, Thợ Sửa 3, Pháo Thủ Nặng 3 (`SQ_CAP`, `ee[t].squad`).
- **Giới hạn 400 chỗ** (`dc`): mỗi loại chiếm số chỗ riêng, `ee[t].cho` (lính 1, Pháo Thủ Nặng 2, Phòng Không 4, Pháo Binh, Tên Lửa và máy bay 5, SM 6, Xe Tăng, Phun Lửa 7, Công Thành 10, T-36 30, T-35 60). Đọc qua `choT`, `choL`.
- **Giá**: gần như mọi quân và công trình rẻ hơn, giảm Thép nhiều nhất. Giá một siêu chiến binh thấp hơn một Xe Tăng.
- **Tổ siêu chiến binh một loại**: mua riêng tổ 4 Praetor, 4 Inferno hoặc 4 ATLAS, nhiều nhất 4 tổ. Sát thương của tổ này theo `SM_K` (`src/units/sm-team.js`), mạnh hơn hẳn lên chỉ huy quái. Lệnh **Săn chỉ huy** (`smSan`, phím Shift + /, nút trong bảng quân đang chọn). Tổ ba loại còn trong Mưa Thép và chiến dịch, giữ luật cũ.
- **SM đi nhanh hơn 62%** (5,2 → 8,4 ô/giây); bước chân theo kịp, không trượt (`gnNhip` trong `src/render/giap-nang.js`).
- **T-35**: máu 120.000 → 200.000; pháo plasma mỗi 2 giây thay vì 4; tên lửa 8.000 → 30.000 mỗi quả, nạp 8 giây thay vì 12; chiêu E 24.000, R 30.000 mỗi quả. Không lên 300.000 máu vì ngày 23/12 chủ dự án từng chê Titan quá trâu, không phá được.
- **Trận chung**: sức quái hai người ×1,75, ba người ×2,0 (trước 2,1 và 2,4). Mức hai người suy ra theo tỷ lệ, chưa đánh thử.
- **Sửa lỗi**: quái chạy quẩn giữa đường làm trận không kết thúc (`SW_QUAN`, `swNav` trong `src/swarm/swarm-runtime.js`).
- Mã luật trận 56.1: bản cũ không vào chung phòng được.

## 27/12/2026 · V55: chuyển động bắn súng và chém

Yêu cầu của chủ dự án lúc 23:15 ngày 27/12 (giờ Việt Nam), kèm ba đoạn video mẫu: "chuyển động bắn súng và chém của siêu chiến binh và lính thường." Chỉ lấy cảm giác chuyển động, không lấy tên hay hình của thương hiệu trong video.

Đây là bản chỉ đổi hình: máu, sát thương, nhịp đánh, tầm và lúc tính trúng giữ nguyên V54.

- **Praetor**: đòn thường thành chuỗi bốn đòn nối nhau: chém chéo xuống, vung ngược lên, húc khiên, bổ thẳng qua đầu. Mỗi đòn có lấy đà, chém rất nhanh, ghìm thế; thế ghìm đó là đà của đòn sau. Hông, ngực, gối và bước chân đi theo kiếm. Ba chiêu, lúc lao, lúc chạy và lúc dựng khiên có dáng riêng. Vệt kiếm bám đúng đường lưỡi kiếm đi qua.
- **ATLAS, Inferno**: đứng tấn rộng, hạ người khi bắn; giật cả thân theo phát bắn rồi về chậm. Lửa và tia của ATLAS xuất phát đúng đầu nòng.
- **Lính thường**: đứng nghiêng người, tì vai khi bắn; giật từ súng lan qua vai, ngực, hông. Áp sát thì bật lưỡi plasma ở đầu nòng, thay nhau chém chéo và đâm thẳng; Pháo Thủ Nặng quét cả thân pháo.
- Tệp mới `src/render/sm-don.js` (bảng tư thế `SMD_THE`, chuỗi đòn `SMD_CHUOI`, vệt kiếm `SMD_VET`, thế bắn `SMD_BAN`, lưỡi đầu nòng `LUOI`). Thế đứng và độ giật của lính: `GN_BAN`, `GN_CHEM` (`src/render/giap-nang.js`), nhát chém: `LM_CHEM` (`src/render/linh-moi.js`).
- Mã luật trận vẫn là 54.1.

## 27/12/2026 · V54: lính mạnh và lì hơn, Pháo Binh ép được đợt lớn

Yêu cầu của chủ dự án ngày 27/12 (giờ Việt Nam): 21:56 "tôi thấy hoả lực từ 4 đơn vị lính đầu tiên đang có phần lép vế trước sức mạnh của quái"; 22:37 "tôi thấy lính đang quá yếu cần điều chingr, và pháo binh chưa đủ mạnh để trở thành 1 lực lượng gây áp lực lên các đợt quái lớn"; 22:39 "chỉ có pháo thôi". Sau khi xem bảng chỉ số, chủ dự án chọn hướng "Nổ rộng, ghìm chân quái" cho Pháo Binh và đồng ý tăng cả máu cho lính. Mức tăng của lính do người làm chọn theo số đo của `hoa_luc.py`.

Bốn loại lính là bốn ô đầu của nhóm Bộ binh:

| Loại | Hỏa lực trước → nay | Máu trước → nay | Vai trò giữ nguyên |
|---|---|---|---|
| Xạ Thủ (`xa_thu`) | 17 → 40 mỗi phát | 220 → 380 | chống bầy quái nhỏ |
| Bắn Tỉa (`ban_tia`) | 300 mỗi 2,2 giây → 650 mỗi 1,7 giây: một phát hạ một con bọ thường | 200 → 300 | bắn xa, quái to và chỉ huy |
| Chống Tăng (`ong_phong`) | 520 mỗi 2,6 giây, nổ 6 ô → 780 mỗi 2,4 giây, nổ 7 ô; vẫn gấp 3 lên quái to | 300 → 450 | quái to, Boss |
| Thợ Sửa (`cong_binh`) | vá 55 → 80 máu mỗi giây; có thêm đèn cắt plasma tự bắn 50 mỗi 0,6 giây trong 36 ô, vừa vá vừa bắn | 320 → 480 | cứu chữa |

**Pháo Binh** (`phao`): sát thương 1.500 → 2.400, vùng nổ 18 → 22 ô. Quái còn sống trong vùng nổ chậm lại 2 giây: quái nhỏ đi chậm một nửa, quái to và Boss chậm 20%. Con đang bị ghìm có quầng cam sát đất và bụi quanh chân. Giá, máu, tầm bắn, nhịp bắn giữ nguyên; hố đạn vẫn to như trước.

- Đòn giáp lá cà của bốn loại lính tăng theo: 220, 200, 240, 220 (trước 110, 90, 130, 120).
- Giá, tốc độ, tầm bắn, số người một tổ của lính và sức đợt quái giữ nguyên. Xe Phóng Tên Lửa, Pháo Công Thành, Siêu Pháo giữ nguyên.
- Phát bắn của Thợ Sửa là tia màu cam, khác tia vá màu xanh, và có tiếng riêng. Ngồi trong Lô Cốt vẫn bắn được.
- Áp dụng ở mọi chế độ chơi, cả chiến dịch và hướng dẫn.
- Máy còn chạy V53 và máy chạy V54 không vào chung phòng được: mã luật trận là 54.1, tải lại trang là có bản mới.
- Số liệu ở `ee` (`src/config/units-and-buildings.js`; pháo ghìm chân: `ghim`), `GT_CFG.danh` (`src/units/giao-tranh-sim.js`); mã bắn của Thợ Sửa: `healGun` (`src/core/game-simulation.js`).

## 27/12/2026 · V53: bản đồ ghép, mỏ riêng, xe viện trợ, khoang chở cả tổ

Yêu cầu của chủ dự án lúc 11:33 ngày 27/12 (giờ Việt Nam): "tôi muốn map là sự két hợp của 2 map lớn khác nhau. và người choi sẽ có map mỏ riêng, và mỏ cho tốc đội khai thác lớn hơn để phù hợp với chế độ 3 người. người chơi có thể gửi viện chợ cho nhau. sẽ có 1 chiếc xe chở từ nhà máy khai thác của họ sang nhà máy khai thác của đồng đội. néu xe này bị phá huỷ, mất sạch tài nguyên đã gửi. giờ không dùn mỗi lính 1 khoang nữa mà dùng 1 khoang lớn chứa đủ tổ đội." Cách hiểu và các con số dưới đây do người làm chọn, chưa được xác nhận.

- **Bản đồ ghép (chỉ ở Chơi chung).** Hai bản đồ lớn khác nhau nối thành một chiến trường 2.400 × 800 ô: nửa tây và nửa đông giữ nguyên địa hình của từng bản đồ, ở giữa là một lòng chảo đặt Siêu Căn Cứ. Chủ phòng chọn từng nửa hoặc bấm Bốc cặp khác. Có 72 cặp (tính cả thứ tự tây, đông) từ chín bản đồ lớn. Đợt nào quái cũng đến từ cả hai đầu.
- **Mỗi người một khu mỏ.** Vào trận đã có sẵn ba mỏ đang khai thác, một Nhà Máy Khai Thác, sáu thợ và một tổ Xạ Thủ canh mỏ. Quặng của mỏ nào vào kho của người giữ mỏ đó, không chia đều như V52. Mỏ trong trận chung cho quặng gấp 1,6 lần, một nhà máy nuôi chín thợ, mỗi người xây tối đa ba nhà máy.
- **Xe viện trợ.** Bấm Gửi ở bảng đồng đội, chọn số quặng, xe bốc hàng 3 giây rồi tự chạy sang nhà máy của người nhận, dỡ 2,5 giây thì quặng mới vào kho họ. Mỗi người một xe, xe về tới nhà mới gửi tiếp được. Quái đuổi theo xe có hàng. Xe bị phá là mất sạch hàng, nhà máy làm xe mới sau 30 giây. Người nhận mất nhà máy thì xe giao ở Siêu Căn Cứ; người nhận rời trận thì xe chở hàng về.
- **Khoang lớn.** Cả tổ bộ binh ngồi chung một khoang lớn, ở mọi chế độ chơi: thả quân, Mưa Thép, quân tiếp viện của chiến dịch, gọi quân về bằng khoang.
- **Độ khó trận chung:** mỗi người có mỏ riêng nên đợt quái mạnh lên theo: gấp 2,1 lần cho hai người, 2,4 lần cho ba người (V52 là 1,25 và 1,55).
- **Sửa lỗi cũ:** ra lệnh cho nhóm chỉ gồm Tổ Hợp SM đang đi theo tổ rồi để nhóm đó tự về chỗ có thể làm trận dừng hẳn (`rtsBack` trong `src/command/orders.js`).
- Máy còn chạy V52 và máy chạy V53 không vào chung phòng được: mã luật trận là 53.1, tải lại trang là có bản mới.
- Số liệu: `KHM` (`src/core/khu-mo.js`), `VTX` (`src/core/xe-cho.js`), `BG_KHU` và `BGK` (`src/world/ban-do-ghep.js`), `DD_CFG` (`src/core/dong-doi.js`).

## 27/12/2026 · V52: chơi chung ba người qua mạng

Yêu cầu của chủ dự án lúc 00:53 ngày 27/12 (giờ Việt Nam): "bổ xung chế độ 3 người phối hợp cùng nhau phòng thủ chơi qua mạng. test lỗi, độ trễ và FPS". Các con số và luật chia dưới đây do người làm chọn, chưa được xác nhận.

- **Nút Chơi chung ở sảnh.** Một người tạo phòng, gửi mã phòng cho tối đa hai người bạn. Người chưa có mã thấy phòng đang mở trong danh sách. Mọi người bấm Sẵn sàng thì chủ phòng bắt đầu.
- **Riêng từng người:** đội quân, kho quặng, hàng đợi thả quân, quân đoàn, tướng. Giới hạn quân mỗi người là 100 (hai người) hoặc 66 (ba người).
- **Chung cả đội:** Siêu Căn Cứ, công trình, nghiên cứu, thợ mỏ, thẻ giữa đợt, lượt hồi chiêu. Thu nhập chia đều; tổng thu nhập gấp 1,25 hoặc 1,5 lần chơi một mình. Sức đợt quái gấp 1,25 hoặc 1,55 lần.
- **Phối hợp:** quân đồng đội có vòng màu và tên, bảng đồng đội ở góc trái, Alt + bấm trái để chỉ một chỗ cho cả đội, ai cũng tạm dừng được cả trận.
- **Mạng xấu:** rớt vài giây thì nối lại chơi tiếp. Tải lại trang thì sảnh có nút Vào lại trận đang chơi. Người mở phòng rời đi thì người khác giữ nhịp thay. Người rời hẳn thì quân chia cho người còn lại.
- **Cách làm:** ba máy cùng tính một trận, mạng chỉ chở lệnh (khoảng 1 đến 3 KB mỗi giây một người). Cứ một giây so tổng kiểm một lần; máy nào lệch thì nhận bản chụp trận để khớp lại.
- **Điều kiện:** mở game trên claude.ai và đăng nhập, chủ trang mời bạn qua nút Chia sẻ, cả đội dùng Chrome hoặc Edge. Mở tệp trên máy thì chỉ chơi một mình được.
- Trận một mình không đổi.

## 27/12/2026 · V51: giao tranh nặng tay, sửa ba phòng mất hình

Yêu cầu lúc 00:53 ngày 27/12: "tự rà xoát lại lỗi và chuyển động. làm lại phong cách chiến đấu và di chuyển, hoc tập theo warhamer 40 k". Chỉ học cảm giác nặng tay và áp sát, không dùng tên hay hình của thương hiệu đó.

- **Đòn giáp lá cà:** quái lọt vào sát người thì lính đập báng súng, đạp bật ra rồi bắn tiếp; Pháo Thủ Nặng quét cả khẩu súng.
- **Tiến công luân phiên:** ra lệnh Tiến công thì mỗi tổ chia hai nửa, nửa bắn ghìm, nửa bước lên.
- **Xung phong:** Praetor lao vào địch ở tầm vừa và hất văng cả cụm, Inferno chạy theo sát.
- **Hình:** đạn nổ khi trúng, vỏ đạn, xác quái nằm lại một lúc rồi chìm xuống đất, rung nhẹ theo cỡ vũ khí.
- **Sửa lỗi của V50:** Hướng dẫn tân thủ, Hồ sơ quái vật và Thử hiệu ứng bị mất hình.
- Số liệu ở `GT_CFG` (`src/units/giao-tranh-sim.js`) và `GTV` (`src/render/giao-tranh.js`).

## 27/12/2026 · V50: hết khựng khi lia chuột

- Nguyên nhân: nền chỉ được vẽ lại khi camera đi hết phần đệm, nên cứ một lúc lại có một khung rất nặng. Nay nền có hai lớp, phần sắp cần được vẽ dần theo ô ở các khung trước.
- Không giảm độ nét, bóng hay hiệu ứng.

## 27/12/2026 · V49: bảy phương tiện dùng mô hình 3D mới

- Thay bảy mẫu trong `phuong_tien_quan_su.zip`. Giữ màu của mô hình, tháp pháo và nòng quay riêng, bánh xích và chân chạy theo quãng đường thật. Máu, sát thương, tầm, giá và cỡ va chạm không đổi.
- Xe Phun Lửa không có tháp nên xoay cả thân để phun.

## 27/12/2026 · V48.1: trả lại giao diện RTS

- Bản V48 chọn giao diện theo bề ngang cửa sổ nên cửa sổ hẹp bị đưa về bố cục cũ. Nay máy có chuột luôn vào giao diện RTS.

## 26/12/2026 · V48: năm loại lính dùng mô hình 3D mới

Yêu cầu của chủ dự án lúc 22:47 ngày 26/12 (giờ Việt Nam), kèm năm tệp ZIP: "thay thế các đơn vị trên bằng mo hình 3 D trên, kết hợp mô hình người cùng vũ khí". Mỗi ZIP có một người và một vũ khí, là tượng liền khối, chưa có xương và chưa có động tác.

- **Năm loại lính mới:** Xạ Thủ, Bắn Tỉa, Chống Tăng, Thợ Sửa, Pháo Thủ Nặng. Người được gắn 20 khớp, mảng giáp cứng, vải và khớp nối co giãn; vũ khí nằm trong tay, hai tay tự với tới tay cầm.
- **Động tác:** đứng thở, quan sát, đi, chạy, giương súng, bắn có giật, nạp đạn (Xạ Thủ), xoay cụm nòng (Pháo Thủ Nặng), hàn cắt (Thợ Sửa). Dáng đi giáp nặng của V47 giữ nguyên.
- **Đầu nòng, vệt đạn, luồng phụt sau ống phóng, tên lửa vai** lấy lại chỗ theo vũ khí mới.
- **Màu:** giữ đúng màu của mô hình khi Màu quân là *Xanh thép* hoặc *Nguyên bản*; chọn *Sáng* hoặc *Cam* thì giáp được nhuộm lại.
- **Người làm chọn, chưa được xác nhận:** ZIP Bắn Tỉa chứa đúng tệp người của Xạ Thủ nên hai loại chung thân, khác súng; Thợ Sửa bỏ máy tính bảng ở tay phải để cầm mỏ cắt plasma, dây nối về ba lô; hộp tên lửa rời đi kèm súng quay nòng gắn lên vai phải Pháo Thủ Nặng; Pháo Thủ Nặng còn một súng quay nòng thay cho hai.
- **Không đổi:** máu, sát thương, tầm bắn, tốc độ, giá, số người mỗi tổ.
- Dữ liệu năm mô hình cũ được gỡ khỏi `data/mo_hinh/` (8,2 MB), thêm `data/nhan_vat/linh.js` (7,6 MB).

## 26/12/2026 · V47: lính và siêu chiến binh di chuyển kiểu giáp nặng

Yêu cầu của chủ dự án lúc 21:05 ngày 26/12 (giờ Việt Nam), kèm hai video mẫu: "cho các đơn vị lính, siêu chiến binh di chuyển như thế nyaf, phải vừa có tạm giác nặng nề và đầm của giáp nặng, nhưng vừa linh hoạt do được tăng cường". Cách hiểu do người làm chọn, chưa được xác nhận: "tạm giác" là "cảm giác"; áp cho Xạ Thủ, Bắn Tỉa, Chống Tăng, Thợ Sửa, Pháo Thủ Nặng, Praetor, Inferno, ATLAS; không áp cho thợ mỏ, xe, Titan, quái. Hai video chỉ dùng để học nhịp di chuyển.

- **Bàn chân đứng yên trên đất.** Nhịp chân tính theo quãng đường thật. Trước đây chân vung theo một nhịp cố định nên trượt khi hành quân.
- **Có trọng lượng.** Lấy đà thì đổ người về trước, hãm thì ngả lại, mỗi bước chạm đất thân lún xuống, vai và súng đi trễ hơn hông, dừng thì bước thêm một chân để ghìm thế.
- **Có sức.** Hành quân thì lính chạy sải dài, chân sau đá cao; Tổ Hợp SM chạy chậm và nặng; giao tranh thì hạ thấp trọng tâm mà bước. Pháo Thủ Nặng luôn bước dậm.
- **Xoay người:** ngực và súng quay trước, hông và chân theo sau. Địch ở phía sau thì vừa lùi vừa bắn.
- **Leo dốc:** từng bàn chân đặt đúng cao độ mặt đất ở chỗ nó giẫm.
- Bụi nhỏ dưới chân khi nhìn gần, có hạn mức cho cả màn hình.
- **Không đổi:** tốc độ di chuyển, máu, sát thương, tầm bắn, va chạm. Cùng hạt giống, V46 và V47 cho kết quả trận giống hệt nhau.
- Đòn đánh riêng của Tổ Hợp SM (chém, lao khiên, phun lửa, nhảy lùi...) giữ nguyên clip gốc.

## 26/12/2026 · V46: thả quân ra đủ tổ, thẻ chỉ có lợi

Yêu cầu của chủ dự án lúc 17:21 ngày 26/12 (giờ Việt Nam): "Thẻ chỉ có buff chứ không neff, khi thả quân sẽ triệu hồi đủ tổ đội. Giá mới sẽ bằng 1,5 giá của thẻ cũ". Cách hiểu dưới đây do người làm chọn, chưa được chủ dự án xác nhận.

### Thả bộ binh: một lần ra đủ một tổ

| Loại quân | Trước | V46 | Giá trước (Thép / Nguyên Tinh / Plasma) | Giá V46 |
|---|---|---|---|---|
| Xạ Thủ | 4 người | 8 người | 80 / 40 | 120 / 60 |
| Chống Tăng | 1 | 4 | 110 / 60 | 165 / 90 |
| Bắn Tỉa | 1 | 2 | 90 / 60 | 135 / 90 |
| Thợ Sửa | 1 | 2 | 100 / 70 | 150 / 105 |
| Pháo Thủ | 1 | 2 | 320 / 180 / 150 | 480 / 270 / 225 |

- Nút thả quân ghi số người (×8, ×4, ×2). Tổ vừa thả luôn là một tổ riêng, không bị chia vào tổ đang thiếu người ở gần.
- Tính theo đầu người, Chống Tăng rẻ hơn khoảng 62%, bốn loại kia rẻ hơn 25%.
- Giới hạn 200 quân giữ nguyên. Thiếu chỗ cho cả tổ thì không thả và nói rõ còn mấy chỗ, cần mấy chỗ; không trừ tiền.
- Không đổi: xe, pháo, máy bay, Tổ Hợp SM, Titan; Nhà Lính (bốn người mỗi lượt, 96 / 56); sát thương lúc khoang đáp tính theo từng người; cách bầy quái lượng sức một hướng.
- Tự bù quân của quân đoàn: thiếu từ nửa tổ thì gọi thêm một tổ. Bật "Cho phép dư" thì thiếu một người cũng gọi.
- Màn M01: thẻ miễn phí cũng ra đủ 8 người; mục tiêu phụ đổi từ "bốn Xạ Thủ đầu tiên đều sống" thành tám người của tổ đầu tiên.

### Thẻ giữa các đợt: chỉ còn phần lợi

| Thẻ | Còn | Bỏ |
|---|---|---|
| Khai thác gấp | quặng về nhiều hơn 50% trong một đợt | đợt sau đông thêm 20% quái |
| Viện binh | 8 Xạ Thủ và 4 Chống Tăng tới ngay, không mất tiền | một mỏ ngừng khai thác; phải đang giữ mỏ |
| Huấn luyện gấp | quân đánh trong đợt sau tính hai điểm lên cấp | cấm thả quân, cấm lắp Titan, Nhà Lính ngừng |

Bản lưu của V45 mở được; thẻ đang chạy trong bản lưu cũ cũng mất phần hại.

Sửa kèm một lỗi có từ V43: nút "Chọn thẻ" (hoặc một ô viền cam trống) vẫn nằm trong danh sách căn cứ khi không có lượt chọn nào, bấm vào không có gì xảy ra. Nay hết lượt là nút ẩn hẳn.

## 26/12/2026 · V45: tường phòng thủ và Lô Cốt

Yêu cầu của chủ dự án lúc 09:06 ngày 26/12 (giờ Việt Nam): "Thêm cơ chế cho người chơi có thể xây lô cốt và tường phòng thủ đi. Tường có Hp lớn đủ để chống chịu 1 lúc với bầy quái,( không thể cản quái bay) thợ sửa có thể sửa tường". Các con số dưới đây do người làm chọn, chưa được chủ dự án chốt.

### Tường phòng thủ (phím B)
- Giữ chuột kéo một vạch là thành tường, hoặc bấm từng điểm để xây nối tiếp. Đang kéo thì thấy từng đoạn (xanh là xây được, đỏ là không, kèm lý do), số đoạn và tổng giá. Đầu tường tự dính vào cột cũ, vào mép nhà, và kéo dài thêm tới vách đá ở gần cho kín. Vẽ đè lên tường cũ thì chỉ xây phần còn thiếu.
- 40 Thép mỗi đoạn (dài tối đa 11 ô), 12.000 máu, dựng trong 3 giây, tối đa 80 đoạn. Tháo thì hoàn 60% giá nhân với phần máu còn lại.
- Chặn quái đi bộ. **Quái bay đi qua**, quái đang đào đất cũng vậy. Quân và thợ của ta đi xuyên, tấm chắn hạ xuống rồi dựng lại; đạn của ta bay qua đầu tường; lính nấp sát sau tường đỡ được đạn bắn thẳng như nấp sau đá.
- Quái còn lối khác gần đó thì đi vòng, bị bịt kín thì phá. Đoạn nào sập thì cả bầy đổi hướng chui qua chỗ thủng.
- Sức chịu, đo trên V05, không có ai bắn và không ai sửa: 54 con quái thường cần hơn một phút mới thủng; một quái to khoảng 40 giây; quái đặc biệt 13–26 giây; Boss 10–20 giây.
- Hình hư dần theo ba mức, bốc khói rồi cháy trước khi sập. Có lời báo khi tường bị thủng, tường hiện trên bản đồ nhỏ và bản đồ chiến thuật.

### Lô Cốt (Shift + B ở bố cục RTS, O ở bố cục Cổ điển)
- 240 Thép, 120 Nguyên Tinh, 40 Plasma, 14.000 máu, tối đa 6 cái. Súng máy đôi trên nóc tự bắn, kể cả khi không có ai bên trong.
- 8 chỗ cho bộ binh: Xạ Thủ chiếm một chỗ; Bắn Tỉa, Chống Tăng, Thợ Sửa hai chỗ. Vào ra theo cả tổ. Chọn bộ binh rồi bấm vào Lô Cốt, hoặc bấm Lô Cốt rồi "Gọi bộ binh gần đây".
- Người bên trong bắn xa hơn 15%, tự hồi máu chậm, quái chỉ đánh được Lô Cốt. Ra lệnh khác là họ bước ra. Lô Cốt sập thì mọi người chạy ra, mất 40% máu.

### Sửa chữa
- **Thợ Sửa** vá tường và Lô Cốt, tự tìm tới chỗ hư khi rảnh; hai Thợ Sửa vá khoảng 330 máu tường mỗi giây. Trạm Sửa Chữa cũng vá tường trong tầm, chậm hơn.

### Phần máy
- Không có tường và không có Lô Cốt thì trận chạy trùng từng con số với V44 (`so_ket_qua.py`).
- Mốc lưu cất được tường, người trong Lô Cốt; mốc của V44 vẫn mở được.
- Mô hình dựng bằng khối, vẽ gộp: một đoạn tường 1.692 tam giác, 80 đoạn chỉ thêm vài lần gọi vẽ.

## 26/12/2026 · V44: hai mươi bản đồ cho Thử thách và Phòng thử

Yêu cầu của chủ dự án lúc 07:11 ngày 26/12 (giờ Việt Nam): "thay thế các map hiện tại bằng 20 map này, vô trận sẽ random hoặc có thể tùy chọn trước khi vào trận". Cách hiểu đã dùng: 20 bản đồ là mười bản đồ 900 × 600 (V01–V10) và mười bản đồ 1200 × 800 (L01–L10) đã thiết kế trước đó; "map hiện tại" là chiến trường của Thử thách và Phòng thử. Chiến dịch, hướng dẫn tân thủ, cảnh nền sảnh vẫn dùng bản đồ riêng.

### Người chơi thấy gì
- Phần chuẩn bị của Thử thách có ô **BẢN ĐỒ**: để **Ngẫu nhiên** (bốc một trong 20, không lặp lại ba trận gần nhất) hoặc bấm vào chọn một bản đồ. Bảng chọn có ảnh, số cao điểm, số mỏ, số cửa quái, lời giới thiệu, và dấu căn cứ, mỏ, cửa quái trên ảnh. Lựa chọn được nhớ. Phòng thử dùng chung ô này.
- Vào trận có lời báo tên bản đồ. Đầu mỗi đợt có lời báo quái ra từ cửa nào, cửa nào đông nhất.
- Bản đồ chiến thuật (M) có thêm lớp **Cửa quái** (mũi tên đỏ, gạch chéo khi đã bịt, vòng tím là chỗ quái có thể nấp) và cột ghi chú thế trận: cao điểm, khe, từng mỏ.

### Luật ra quân trên bản đồ mới (`src/swarm/arena-waves.js`)
- Số quái, loại quái, Boss, chỉ huy bầy của mỗi đợt giữ nguyên như V43. Chỉ chỗ ra quân đổi: hai đợt đầu một cửa, đợt 3–4 hai cửa, từ đợt 5 mọi cửa; mỗi đợt một cửa chính, không trùng cửa chính của đợt trước.
- Miệng hầm gần căn cứ mở từ đợt 4 và ít quân hơn. Phá ổ quái ở miệng hầm là bịt cửa đó tới hết trận.
- Các ổ còn sống vẫn tiếp thêm quân cho đợt như V43 (tổng khi chưa phá ổ nào bằng nhau), chia đều cho số ổ của bản đồ.
- **Phục kích:** từ đợt 3, một phần của đợt (12–20%, có trần theo cỡ chỗ nấp) đi nằm im ở chỗ khuất gần mỏ của người chơi. Chỉ bị thấy trong 26 ô. Xông ra khi có người tới gần 24 ô, khi bị bắn, khi mỏ gần đó bị đánh, sau 80 giây, hoặc khi phần còn lại của trận đã hết. Không sinh thêm quái giữa đợt.
- Cóc Phun (`coc`) và Phun Axit (`phun_axit`) không mất máu khi lội đầm axit trên 20 bản đồ này.

### Phần máy
- `src/world/arena-maps.js`: mỗi bản đồ là một tệp dữ liệu riêng (0,35–0,8 MB) và một ảnh, chỉ tải khi cần, giữ tối đa ba bản đồ gần nhất trong bộ nhớ. Ở phần chuẩn bị, bản đồ của trận sắp mở được tải sẵn.
- `js/mat-dat.js`, `js/mat-dat-net.js`: bộ vẽ mặt đất nhận bản đồ mọi kích cỡ. Vật liệu dùng chung giữ lại khi đổi bản đồ nên không biên dịch lại shader.
- Trận tự lưu ghi mã bản đồ. Trận lưu từ V43 mở lại trên bản đồ dài cũ.
- Dữ liệu sinh từ bộ thiết kế bằng `tools/ban_do_tt/` (xuat_game.py, gom.py); bộ thiết kế nằm ở `tools/ban_do_tt/thiet_ke_900x600` và `thiet_ke_1200x800`.

### Lỗi sửa kèm
- Đổi từ Chương 2 về Chương 1 để lại sân phẳng căn cứ của Chương 2 (A32).

## 26/12/2026 · V43: tổ đội, năm cấp, thẻ chọn, AI cho mọi binh chủng, học thuyết chỉ huy V4

Theo các quyết định của chủ dự án từ 00:05 tới 00:26 ngày 26/12 (giờ Việt Nam). Mọi con số của phần tổ đội, cấp, rút về chữa và thẻ nằm ở `src/config/squads-config.js`.

### Tổ đội bộ binh
- Bộ binh đi theo tổ: Xạ Thủ 8 người, Chống Tăng 4, Bắn Tỉa 2, Thợ Sửa 2, Pháo Thủ 2. Bấm hay kéo khung trúng một người là chọn cả tổ; mọi lệnh áp cho cả tổ. Thẻ tổ trên chiến trường ghi quân số, cấp và máu.
- Tổ còn không quá nửa quân số, đã yên súng 5 giây và không có quái quanh đó thì tự đi tìm tổ **cùng loại** gần nhất để nhập. Hai tổ thiếu người đứng cạnh nhau thì nhập luôn. Ai giữ cấp người nấy. Tổ đang Giữ vị trí không tự bỏ chỗ đi.
- Quân Mưa Thép vẫn nằm ngoài giới hạn 200 dù nhập vào tổ nào.

### Năm cấp
- Tân binh, Quen trận, Thiện chiến, Tinh nhuệ, Huyền thoại: cần 0, 1, 2, 4, 6 đợt đã đánh thật (từ 10 giây giao chiến) và sống sót. Mỗi cấp thêm 5% máu và 5% sát thương, tính trên chỉ số gốc. Titan và thợ mỏ không lên cấp. Cấp không mang sang trận sau.
- Sửa kèm: nâng cấp “Sát thương toàn quân” trước đây không có tác dụng với Xạ Thủ, Bắn Tỉa, Chống Tăng (xem A30 trong `BUG_REPORT.md`).

### AI binh chủng và tự rút về chữa
- Mỗi binh chủng có cách chọn mục tiêu và xê dịch riêng quanh chỗ được giao (`src/units/branch-ai.js`). Xe Tăng đứng yên một giây thì vào thế chắn, chỉ nhận 60% sát thương và kéo quái về mình.
- Tổ hoặc xe còn dưới 35% máu tự về Trạm Sửa Chữa hay Thợ Sửa gần nhất, hồi 85% thì quay lại đúng việc cũ. Nút **✚ Tự rút** tắt được cho từng tổ. Không bao giờ rút khi Giữ vị trí, khi đang đi theo lệnh, hay khi quái đã áp sát căn cứ gần đó. Lệnh của người chơi luôn hủy việc tự động.

### Thẻ chọn 1 trong 3 (chỉ ở Thử thách)
- Cứ xong ba đợt thì trận dừng và hiện ba thẻ: Khai thác gấp, Viện binh, Huấn luyện dã chiến. Mỗi thẻ có phần được và cái giá, hiệu lực một đợt. Bấm chuột hoặc phím 1 2 3; Esc để xem chiến trường rồi mở lại bằng nút Chọn thẻ; được bỏ qua.

### Lỗi đã sửa kèm
- Trận dừng hẳn khi quái dựng tường đất gần máy bay đang bay (A31).
- “Sát thương toàn quân” không có tác dụng với ba loại bộ binh (A30).

### Xóa Vệ Binh Khiên
- Bỏ `khien` khỏi quân, thẻ mua, nghiên cứu, hướng dẫn và cả 12 màn chiến dịch. Xe Tăng nhận vai tuyến đầu, mỗi lượt Mưa Thép thả 4 Chống Tăng thay cho 4 khiên. Nghiên cứu khiên cũ thành Giáp Tầng của Xe Tăng.
- Trận lưu từ V42.5 trở về trước mở lại được: khiên thành Xe Tăng cùng tỷ lệ máu; bản lưu gốc không bị sửa.

### Hướng dẫn tân thủ
- Người hướng dẫn là **tướng Pháo binh**. Thêm bài “Lên cấp, ghép tổ, tự rút”.

### Học thuyết chỉ huy bầy đàn V4
- **Tám chỉ huy có tám lối đánh riêng**, bám theo tổ đội, cấp và việc tự rút về chữa: Vương Thạch dồn từng tổ, Não Vực canh lúc tổ gộp, Liệp Giáp Thạch chờ Xe Tăng rời thế chắn, Địa Long chặn đường lui, Thiên Não Thạch che khiên cho quái bay, Bào Tử Pháo thả hai tầng, Hỏa Độc Thạch lùa tổ vào góc phun, Sơn Hoàng Thạch giết nguồn chữa.
- Bầy nhận ra thêm ba thứ ở đợt trước để soạn đợt sau: tổ đội tinh nhuệ, vòng rút về chữa, không quân. Nhiều chỉ huy không còn chọn trùng một việc.
- **Phun Axit, Mẫu Bào Tử, Vương Dực** vào học thuyết: có phần trong đợt đổi quân và nghe lệnh chỉ huy. Hai loài đầu không còn bắn máy bay mà đạn không chạm tới.
- Tổng số quái mỗi đợt không đổi. Đo mô phỏng thấy khó hơn khoảng 13%. Mục xem Boss ghi phong cách của từng chỉ huy. Chi tiết: `docs/dac_ta_ai/HOC_THUYET_V4.md`.

### Bài thử mới
- `tools/kiem_thu/to_doi.py` (tổ, cấp, tự rút, AI, thẻ, bản lưu cũ) và `tools/kiem_thu/hoi_quy/hoc_thuyet_test.py`.

## 25/12/2026 · V42.5: đất và đá đứng yên chỉ vẽ một lần

Theo yêu cầu 22:14 ngày 25/12 (“fps quá thấp”, ảnh bảng ⚙: Intel UHD Graphics, 1919 × 1080, 13 FPS, card 79 ms mỗi khung, bộ xử lý 7,5 ms). Chỉ đổi cách vẽ; luật chơi, chỉ số, mô hình và chất lượng hình giữ nguyên.

- **Camera đứng yên:** đất, vách, đá, cỏ và vật cảnh được vẽ một lần rồi giữ lại (`src/render/nen-tinh.js`). Mỗi khung chỉ thêm bóng của quân, dung nham, axit, bùn, quân, quái và hiệu ứng.
- **Camera đang kéo:** bóng của đá và vật cảnh đổ lên đất được tính sẵn vào ảnh đất; đá bị che khuất không còn phải tô; đất dưới dung nham và hồ axit không tính thừa; lưới đất thưa hơn ở nơi nhìn xa.
- Ảnh đất cỡ lớn chia ra nhiều khung để kéo và phóng camera bớt khựng.
- Rung màn hình khi nổ dời theo điểm ảnh nguyên, không phải vẽ lại nền.
- Sương tính độ cao một lần mỗi khi camera đổi chỗ.
- Bảng ⚙ ghi riêng thời gian card lúc đứng yên và lúc kéo camera.
- Bài thử mới: `tools/kiem_thu/nen_tinh.py`.

## 25/12/2026 · V42.4: lối đất qua vực dung nham, dọn lỗi hình, giảm tải

Theo các yêu cầu 18:22, 19:08 và 19:10 ngày 25/12. Luật chơi, đường đi, giá, máu, sát thương giữ nguyên.

### Lối qua dung nham
- **Bỏ cầu đá, thay bằng dải đất.** Lối đi là đất nện nâu nối liền hai bờ. Dung nham nằm dưới vực sâu tới 7 ô, vách đá dựng đứng, chân vách ửng đỏ. Áp dụng cho cả Thử thách, Chương 1 và Chương 2, ở cả hai góc nhìn.
- Chỉ độ cao **vẽ** thay đổi. Ô đi được, ô chặn, tầm bắn của mô phỏng y như cũ. Vết cháy và xác bay rơi quá mép thì chìm xuống lòng vực, không treo lơ lửng.
- Chữ trong game đổi theo: “cầu”, “cầu đá” thành “lối đất”, “lối qua dung nham”.

### Lỗi hình
- **T-35 mất thân sau cú đấm F** (BUG_REPORT mục A25).
- **Nhà loang đỏ và xanh ngọc, quân dính vệt hồng, mút chân quái lớn hồng đặc** khi quân, nhà và quái đứng sát nhau (mục A26).
- Bụi, đá văng, hơi nước quanh T-35 trở lại đúng màu.
- **Mất kết nối card rồi nối lại**: mặt đất không còn đen kịt (mục A28).

### Nhẹ hơn, hình giữ nguyên
- Ảnh đất tính sẵn được giải phóng khi camera đi xa, không còn phải tính lại từng điểm ảnh mỗi khung.
- Sương vẽ chung với cảnh nên mỗi khung chỉ gộp mẫu khử răng cưa một lần; khung canvas không khử răng cưa lần hai.
- Vách đá ở góc phối cảnh cũng được tính sẵn thành ảnh.
- Quân và quái ở xa dùng lưới rút gọn khi sai khác dưới 0,6 điểm ảnh ở mép gần màn hình nhất. Trước đây chỉ chế độ nhẹ máy mới dùng.
- Bóng đổ tính lại mỗi hai khung.
- Bài thử mới: `tools/kiem_thu/khop_hong.py`, `tools/kiem_thu/loi_dat.py`.

## 25/12/2026 · V42.2: quân và quái đứng theo dốc, cao điểm nhìn ra ngay

Theo yêu cầu 17:01 ngày 25/12. Chỉ đổi phần vẽ; tầm bắn, tầm nhìn, đường đi, chỉ số và giá giữ nguyên.

- **Xe, pháo, quái bò nằm theo mặt dốc.** Trước đây cả thân luôn đứng thẳng nên một đầu lơ lửng, một đầu cắm vào đất. Nay thân đo mặt đất ở bốn phía theo đúng chiều dài, chiều rộng của nó rồi nghiêng theo, chuyển êm khi qua mép dốc.
- **Quân đi hai chân** (bộ binh, SM) chỉ ngả người nhẹ để giữ thăng bằng; chân phía cao co lên, chân phía thấp hạ xuống nên cả hai bàn chân chạm đất. Titan T-36 nghiêng vừa phải. T-35 và thợ mỏ đã có phép tính chân riêng, không đổi. Máy bay và quái bay không nghiêng.
- Lửa đầu nòng, luồng lửa, quầng dưới chân và vòng chọn quân cũng theo mặt dốc.
- **Cao điểm** ở góc phối cảnh: mặt đỉnh là đá sáng ấm, tầng 28 ô sáng hơn tầng 16 ô; mép đỉnh có viền sáng; vách có vân tầng ngang, chân vách tối; **dốc lên** là đường đất vàng có vạch bậc cắt ngang chiều dốc. Góc Thẳng (cũ) vốn đã phân biệt được đỉnh nên giữ nguyên mặt đất.
- Bài thử mới: `tools/kiem_thu/dung_doc.py`.

## 25/12/2026 · V42.1: màu quân nổi trên mặt đất

Theo yêu cầu 16:29 ngày 25/12. Chỉ đổi màu giáp; luật chơi, chỉ số, mô hình, nhà, quái và mặt đất giữ nguyên.

- **Quân ta mặc giáp xanh thép viền cam**: bộ binh, xe, pháo, SM, Titan, máy bay, thợ mỏ. Trước đây giáp nâu xám gần trùng màu đất của góc nhìn mới. Chỗ tối của giáp vẫn tối, mép sáng ngả trắng nên khối và chi tiết còn nguyên; đèn và kính xanh giữ màu cũ.
- **Chọn được màu**: Cài đặt hoặc nút ⚙ trong trận → *Màu quân*: Xanh thép, Trắng thép, Cam, Nguyên bản. Đổi ngay giữa trận, ảnh thẻ quân đổi theo, game nhớ lựa chọn.
- Đây là màu sơn trên giáp, không phải quầng sáng bao quanh quân.
- Bài thử mới: `tools/kiem_thu/mau_quan.py`.

## 25/12/2026 · V42: góc nhìn phối cảnh, mặt đất chi tiết, sửa Titan T-35

Theo yêu cầu 12:14 ngày 25/12 (cân bằng T-35, cú đấm plasma không hồi chiêu, chân T-35 giật, góc nhìn và chi tiết như video mẫu). Chỉ chỉ số của T-35 đổi; giá, máu, sát thương của mọi quân và quái khác giữ nguyên.

### Titan T-35
- **Cú đấm plasma (F) có hồi chiêu.** Trong trận vốn hồi 30 giây; ở Phòng thử công tắc bỏ hồi chiêu bật sẵn nên Titan đấm liên tục. Nay Phòng thử cũng hồi đúng, muốn thử liên tục thì tự bật “Titan dùng chiêu liên tục, không hồi”.
- **Chân hết giật, hết trượt.** Mỗi bàn chân có một điểm đặt đứng yên trên mặt đất, mỗi lúc chỉ nhấc một chân; thân có quán tính, xoay gần đúng hướng rồi mới bước, hãm trước khi tới nơi. Hông, gối, cổ chân được giải theo cao độ đất dưới từng bàn chân. Sát thương bước chân tính đúng lúc bàn chân chạm đất.
- **Cân bằng:** máu 80.000 → **120.000**; tốc độ 0,96 → **1,4** ô/giây; dậm chân cận chiến 2,5 → **4 giây** một nhát, mỗi nhát mạnh hơn 1,6 lần nên sát thương theo giây không đổi. Giáp, pháo, Gatling, Q, W, E, F, R giữ nguyên. Số đo trước và sau ở `BAN_GIAO_V42.md`.

### Góc nhìn và chi tiết
- **Góc nhìn phối cảnh** (mặc định): camera hạ còn 42°, nhìn chéo 45°, vật ở xa nhỏ dần. Chọn quân, kéo khung, ra lệnh, đặt nhà, bản đồ nhỏ, thanh máu, mũi tên hướng dẫn đều tính theo góc mới.
- **Mặt đất chi tiết:** đất sỏi, đá lát vỡ, rêu và cỏ khô, vách đá có thớ, vũng nước, đá vụn và bụi cỏ 3D. Năm bộ vật liệu 1024 × 1024 tự tạo bằng `tools/mat_dat/tao_vat_lieu.py`, không lấy của game nào.
- **Bóng đổ mềm** của quân, quái, nhà, đá trên mặt đất; bóng núi; ánh sáng trung tính thay cho tông tím; sương mù mỏng hơn.
- **Đổi lại được hết:** Cài đặt hoặc nút ⚙ trong trận → *Góc nhìn: Thẳng (cũ)* trả về đúng góc và mặt đất của bản trước; *Bóng đổ: Tắt* bỏ bóng.
- **Làm nhẹ mà hình không đổi:** đất bằng được vẽ sẵn thành ảnh cho từng mảnh 100 × 100 ô, mỗi khung chỉ thêm bóng; vách, dung nham, axit, bùn vẫn tính từng điểm ảnh. Hố đạn thì vẽ lại đúng chỗ bị khoét. So với tính trực tiếp, hình lệch trung bình dưới 1 trên thang 255.
- Kéo camera sang vùng mới, hay pháo nổ dồn dập, không còn khựng: mặt đất được dựng theo dải, mỗi khung vài mili giây.
- Bài thử mới: `tools/kiem_thu/goc_nhin.py`, `tools/kiem_thu/chan_t35.py`.

## 25/12/2026 · V41.1: sửa lỗi trắng chiến trường, soát lại toàn bộ

Giá, máu, sát thương, giới hạn quân, thời gian huấn luyện, cỡ mô hình và chất lượng hình không đổi.

- **Sửa lỗi cả chiến trường thành mảng trắng giữa trận.** Trình duyệt mất kết nối với card đồ họa thì trận đứng yên, game tự dựng lại hình rồi cho chơi tiếp đúng chỗ cũ. Không nối lại được thì có nút **Cất trận và tải lại**, trang mở lại là vào đúng trận đó. Trận chiến dịch đã cất còn mở được từ thẻ màn, kể cả sau khi bật lại trình duyệt.
- **Bộ nhớ card đồ họa lúc vào trận từ 1.251 MB còn 595 MB**, để việc trên ít có cớ xảy ra. Ảnh 4096 của Titan vẫn dùng bản gốc, chỉ nạp khi trong trận có Titan.
- **Thử thách tự lưu ở đầu mỗi đợt.** Sảnh có nút **Chơi tiếp trận dở**. Trận thắng hoặc thua thì bản lưu tự xóa.
- Bản đồ chiến thuật dùng hết chỗ trống, không còn đè lên bảng quân, chú giải; nhãn mặt trận không đè nhãn mỏ; tên căn cứ không bị cụt.
- Lời chào lần đầu tự ẩn khi mở bảng hoặc bản đồ. Chữ dưới nút kỹ năng không còn bị cắt.
- Trình duyệt cấm hẳn card đồ họa thì game chỉ cách bật lại, không còn bảo đổi trình duyệt.
- Bài thử mới `tools/kiem_thu/mat_hinh.py`; `giu_mo.py` chạy được ở cả hai bố cục; `so_anh.py` chờ ảnh nạp xong rồi mới so.

## 25/12/2026 · V37–V41: bố cục RTS, chín quân đoàn, mặt trận, hậu cần, dừng chiến thuật

Theo “Lệnh triển khai cải tổ lối chơi và giao diện trong trận”. Giá, máu, sát thương, giới hạn quân, thời gian huấn luyện và cỡ mô hình không đổi. Bố cục cũ còn nguyên, chọn lại lúc nào cũng được.

### V37 · Màn hình thoáng, theo dõi mặt trận
- **Bố cục RTS** mặc định trên máy tính: thanh trên mỏng, thẻ mặt trận bên trái, cảnh báo bấm được bên phải, bản đồ nhỏ góc trái dưới, chín ô quân đoàn ở giữa, bảng ngữ cảnh góc phải dưới. Đổi RTS / Cổ điển ở Cài đặt hoặc nút ⚙ trong trận; đổi giữa trận không làm mất gì.
- Dải thẻ dài thay bằng bốn bảng Quân, Công trình, Bảo hộ, Nghiên cứu. Mỗi lúc mở một bảng, ra lệnh xong tự thu, trừ khi ghim hoặc đang đặt liên tiếp.
- Phần chiến trường bị che khi chưa mở bảng, ở Thử thách: 1366×768 từ 26,5% còn **11,5%**; 1920×1080 từ 11,4% còn **7,3%**; 1280×720 từ 25,5% còn **11,8%**. Ở Chiến dịch 1366×768 từ 35,8% còn **13,0%** (số đo đủ ở `PERFORMANCE_REPORT.md`).
- Lời chào một lần cho người mới, có nút “Dùng bố cục cũ”. Sổ tay có bảng phím của cả hai bố cục. Lời chỉ dẫn trong chiến dịch tự đổi theo phím đang gán.

### V38 · Mệnh lệnh và quân đoàn
- Chuột trái chọn, chuột phải ra lệnh. Shift để thêm, bớt quân hoặc nối lệnh. Bấm phải lên thẻ mặt trận hay bản đồ để gửi quân mà camera đứng yên.
- Chín quân đoàn: Ctrl + số để gán, số để gọi, bấm hai lần để tới đó. Phím số không còn mua quân hay xây nhà ở bố cục RTS.
- Mười mệnh lệnh: đi, tiến công, giữ vị trí, thủ vùng, rút lui, hộ tống, tuần tra, dồn hỏa lực, ngừng bắn, tái tập hợp. Sáu đội hình; qua khe thì thu hàng, hết khe thì tỏa ra.
- Mọi phím gán lại được. Bảng phím cũ và mới: `docs/PHIM_VA_CHUOT.md`.

### V39 · Nhiều mặt trận, bản đồ chiến thuật
- Mỗi màn có mặt trận riêng theo khe, cầu, mỏ và hướng quái tới. Thẻ ghi mức nguy hiểm, hai nguyên nhân chính, số quái đã thấy, Boss, chỉ huy, mỏ bị tranh chấp. Chưa thấy thì ghi “Chưa rõ” hoặc lần thấy cuối.
- Phím M mở bản đồ chiến thuật: chọn quân, ra lệnh, vẽ tuyến phòng thủ, tuần tra, điểm tập kết, kỹ năng tướng, bảy lớp thông tin có chú giải. Trận không dừng khi mở bản đồ.
- Quái chưa phát hiện không lộ trên bản đồ, thẻ hay lời báo.

### V40 · Hậu cần
- Bảng tuyển chia bảy nhóm, ghim sáu loại hay dùng, hàng đợi có nơi đến và lý do chờ, hủy được.
- Biên chế cho từng quân đoàn (mặc định tắt): quân số mục tiêu, điểm tập kết, ưu tiên, mức dự trữ. Hệ thống chỉ mua đúng phần thiếu, giữ tiền một lần, không vượt 200 quân.
- Giữ Shift để xây liên tiếp, “Đặt lại” loại vừa xây, chép loại từ nhà đang chọn, lưu và xoay mẫu nhiều nhà. Hàng nghiên cứu. Khu làm việc cho Thợ Sửa Chữa.

### V41 · Dừng chiến thuật, phản công
- Tốc độ 0×, 0,5×, 1×, 2×. Ở 0× trận đứng hẳn mà vẫn xem, chọn và lập kế hoạch được; lệnh và việc xây hiện mũi tên, thứ tự, chi phí. Chạy tiếp thì mỗi việc được xét lại và làm đúng một lần, việc hỏng có báo lý do.
- Phá ổ quái: thông báo nói rõ đợt sau bớt bao nhiêu và quái đã chốt đi đường nào. Mức giảm giữ đúng luật gốc (4% mỗi ổ).
- **Luật mới, tắt được:** ở Thử thách, quái đặc biệt và chỉ huy bầy chỉ xuất hiện từ đợt 10 (trước là đợt 5). Cài đặt → “Quái đặc biệt trong Thử thách” để trở lại luật cũ. Chiến dịch không đổi.

### Sửa
- Mốc lưu giữa màn chiến dịch còn nguyên sau khi tải lại trang; mở lại chạy tiếp ra đúng từng con số như trận chưa tắt.
- Tên lửa của Titan T-36 có lúc nổ nhầm viên đạn vừa được dùng lại.
- Trong bố cục RTS, thanh Boss và dấu Boss trên bản đồ không còn lộ vị trí khi chưa trinh sát tới.

## 24/12/2026, tối · Bảo vệ thợ và mỏ, không còn đào cạn rồi bay đi

Theo tin nhắn 19:08. Mục này thay phần “bay sang khu kế” và “căn cứ tự làm 40%” của mục buổi chiều.

### Bỏ
- Quặng cạn và chuyến bay của Siêu Căn Cứ ở mọi chế độ chơi: không còn cột sáng ở khu kế, không còn đồng hồ quặng còn lại, không còn lệnh dời. Căn cứ đứng yên cả trận, quặng đào mãi không hết.
- Thử thách không còn dùng bốn khu phía đông. Cả trận diễn ra trong Khu nhà (1.800 × 600 ô, 9 mỏ phụ, 9 ổ quái); camera, bản đồ nhỏ và bản đồ toàn cảnh chỉ gồm khu này.

### Đổi
- **Thu nhập nằm ở mỏ.** Căn cứ và 9 thợ quanh nó chỉ được 3 Thép mỗi giây, bằng một nửa trước đây; không còn thợ nào thì được 1,5. Một mỏ phụ đủ 3 thợ được 2,88 Thép, 1,92 Nguyên Tinh, 1,2 Plasma mỗi giây. Mỏ không có thợ thì không ra quặng.
- **Mất mỏ là mất tài nguyên.** Mỗi mỏ có kho giữ quặng vừa đào, nhiều nhất 216 Thép, 144 Nguyên Tinh, 90 Plasma. Quái chiếm được mỏ thì phá kho, số quặng đó bị trừ khỏi tài nguyên, và thu nhập từ mỏ dừng ngay. Giành lại thì thợ phải thiết lập lại từ đầu.
- Quái nhắm mỏ nhiều hơn: 40% quân số ở đợt đầu, tăng dần tới 65%.
- Ô chọn “Lượng quặng” ở màn hình vào trận đổi thành “Tốc độ thu quặng” (Chậm ×0,7 · Thường ×1 · Nhanh ×1,4).
- **M03** của chiến dịch viết lại: không phóng căn cứ nữa, thay bằng chiếm và giữ mỏ M10 từ đợt 4 tới đợt cuối. Ở M01 và M03, hai màn xoay quanh một mỏ, căn cứ đào chậm hơn và mỏ cho nhiều hơn; các màn khác giữ nhịp thu nhập cũ. Luật mất kho áp dụng ở mọi màn.
- Hướng dẫn, sổ tay, lời báo viết lại theo luật này.

### Thêm
- Thanh tài nguyên ghi thu nhập mỗi giây của từng loại quặng và phần đến từ mỏ; tụt mạnh thì nháy đỏ.
- Mỏ chỉ còn quái đứng thì có còi và lời báo số giây còn lại; phím 2 đưa camera tới thẳng mỏ đang bị đánh, phím 3 tới thợ đang chạy trốn.
- Mỏ bị mất vỡ tinh thể, đèn đỏ nháy; giành lại và thiết lập xong thì tinh thể mọc lại.
- Bản đồ nhỏ và bản đồ toàn cảnh tô mỏ theo tình hình: chưa chiếm, chờ thợ, đang ra quặng, đang bị đánh, đã mất. Bản đồ toàn cảnh ghi tên mỏ và số thợ; trong chiến dịch nó chỉ gồm khu của màn đang chơi.
- Màn kết thúc ghi số mỏ còn giữ, số thợ còn sống, số lần mất mỏ.

### Sửa
- Xe nặng đang đứng yên mà bị đám đông chen lên hòn đá nhỏ thì nghiền vỡ hòn đá đó, không nằm lồng trong đá nữa.
- Điện thoại và máy tính bảng thấy được tổng thu nhập mỗi giây; trước đây dòng này bị giấu trên màn hẹp.
- Giá dài trên thẻ quân (Tổ Hợp SM, T21, Titan) không còn tràn mép thẻ; giá T-35 ghi gọn 4k·3k·2,6k.

## 24/12/2026, chiều · Siêu Căn Cứ, giữ thợ giữ mỏ, Nhà Máy Lắp Ráp Titan

### Thêm
- **Siêu Căn Cứ**: ba căn cứ gộp thành một, to gấp ba, máu bằng cả ba, đào cả ba loại quặng. Dùng ở Thử thách, Phòng thử, Hướng dẫn; Chiến dịch giữ căn cứ cỡ cũ vì bản đồ hẹp.
- **Thợ mỏ có sẵn từ đầu trận** (9 người; Chiến dịch 6, M01 là 3). Mỏ và mạch quặng chỉ cho nhiều khi có thợ khoan.
- **Nhà Máy Khai Thác** (phím U): nguồn thợ duy nhất, nuôi 5 người, 15 giây ra một người, tối đa 6 nhà máy.
- **Quái săn thợ và chiếm mỏ**: một phần mỗi đợt đi thẳng tới mỏ phụ đáng đánh nhất, phần còn lại đánh căn cứ; thấy thợ ở gần thì bỏ lính mà đuổi thợ. Tổng số quái không đổi. Mỏ bị nhắm có vòng đỏ và nháy trên bản đồ nhỏ.
- **Nhà đủ to cho người đi ra**: Nhà Máy Khai Thác, Nhà Lính có cửa cao hơn người, cửa cuốn mở, thợ và lính bước ra thật. Nhà Máy Quân Sự, Nhà Máy Nghiên Cứu Tên Lửa to theo. Nhà to tự san nền và lối ra.
- **Nhà Máy Lắp Ráp Titan** (phím I): Titan không rơi từ trời nữa mà lắp tại chỗ, T-36 mất 40 giây, T-35 mất 90 giây, xếp hàng ba chiếc, hủy thì trả lại đủ. Titan hiện dần từ chân lên đầu rồi tự bước ra cổng.

### Bỏ
- Ba lò luyện thép, tinh, plasma. Mô hình gốc còn giữ ở `tools/nha_khai_thac/ba_lo_cu.js`. M08 thay ba lò bằng ba Nhà Máy Khai Thác.

### Đổi
- Phím 1, 2, 3 và ba thẻ bên trái: căn cứ, mỏ phụ đang giữ, thợ mỏ.
- Bài hướng dẫn, sổ tay, lời ở màn hình chọn trận viết lại theo luật mới; thêm bài “Giữ thợ và mỏ” và bài về nhà máy Titan.
- Phòng thử thả được nhiều Tổ Hợp SM một lúc, và vẫn gọi Titan thẳng ra sân để thử nhanh.
- Trong chiến dịch, hết sạch thợ thì bảng nhiệm vụ và bộ đàm chỉ cách xây Nhà Máy Khai Thác; không đủ tiền thì được cấp một suất miễn phí.
- M09 bớt khoảng 5% quân số quái: thợ chết không còn được thay nên người chơi giả mức “người mới” thua sát nút ở đợt cuối.

### Sửa
- Gọi nhiều Tổ Hợp SM thì hiện đủ mọi chiến binh.
- Quái kẹt ở mũi đá, sát vách, trong hốc kín, hoặc bị chính ổ của chúng chắn lối làm Thử thách không kết thúc; khoang rơi vào tường đất; chỉ huy bầy một mình không chịu vào trận; báo lỗi khi vào trận quá sớm. Khoang của Siêu Căn Cứ lún xuống đất không còn để lại vùng viền sáng lạ. Quân đi qua cụm nhà to không còn khựng lại. Chi tiết: `BUG_REPORT.md` A13–A19.
- Đang chọn quân mà bấm trúng Nhà Lính, trụ, trạm hay Siêu Căn Cứ thì quân tới đứng cạnh đó (trước đây Nhà Lính bị tắt, quân không đi). Không chọn quân thì bấm vào nhà vẫn như cũ.
- Thả quân trúng nóc căn cứ hoặc nhà thì khoang dạt ra mép, không rơi xuyên nóc nữa.
- Phím Esc và P đóng đúng bảng đang nhìn thấy khi bảng Titan và bảng nâng cấp mở chồng nhau.
- Điện thoại cầm ngang: bảng chọn Titan gọn lại nên thấy đủ giá và hàng đang lắp mà không phải cuộn; tên dài trên thẻ hẹp không còn tràn mép.

## 24/12/2026 · Chương 2, tối ưu hiệu năng, dọn lỗi

### Thêm
- **Chương 2 “Tiếng đáp”**: sáu màn M07–M12, 64 đợt, nối thẳng từ kết thúc Chương 1. Sáu bản đồ mới. Xem `CHAPTER_2_DESIGN.md`.
- Danh sách màn chia theo chương; Chương 2 mở khi thắng M06. Thắng M06 rồi bấm “Màn tiếp theo” là vào M07.
- Nhóm quái có đích riêng (mỏ, xưởng, một điểm), có độ trễ, có thể đi vòng.
- “Bầy đã học”: lúc đợt bắt đầu, bầy chọn quân theo cách người chơi vừa đánh ở đợt trước và chọn cửa ít quân nhất.
- Bộ đàm: hai tướng nhắc theo tình huống trong trận, mỗi câu một lần, bấm để tắt, có nút “Xem chỗ đó”.
- Báo cáo sau trận của cả hai chương ghép từ số liệu thật: quân mất theo loại, công trình đổ, quái và Boss hạ, quặng đào được, ổ phá, số lần mất mỏ.
- Dồn hỏa lực: chọn quân rồi bấm thẳng vào Boss hoặc quái đặc biệt.
- Mũi tên xanh chỉ về phía bộ binh khi bài cần đưa quân tới một mốc mà quân đứng ngoài màn hình; vòng sáng quanh đơn vị mà bài đang bảo dùng.
- Trang kiểm thử nội bộ `kiem_thu.html`: tua nhanh, sang đợt, thắng, thua, thêm quặng, và đo FPS 15 tình huống bằng card đồ họa thật của máy.

### Chất lượng hình
- Game không còn tự làm hình xấu đi khi máy chậm: không tự hạ độ phân giải, không tự tắt quầng sáng, không đổi quái 3D thành ảnh theo FPS. Phóng gần thì 200 con gần nhất luôn là 3D thật (trước: 16–140 suất tùy FPS, lại bị chặn theo số tam giác nên bọ nhỏ chỉ được vài chục con). Kéo ra xa, ảnh và 3D nhìn như nhau, game vẫn dùng ảnh cho phần đông còn lại.
- Bảng Đồ họa có mục “Hình ảnh”: đẹp nhất (mặc định) hoặc nhẹ máy. Máy chậm kéo dài thì game nhắc một lần, không tự đổi.
- Mô hình rút gọn theo khoảng cách chỉ dùng ở chế độ nhẹ máy, và chỉ khi đó mới tải.
- Bỏ các tam giác nằm khuất hẳn bên trong mô hình: hình không đổi, card đỡ phải tính 25% số mặt.
- Nút “Thử đám đông: +300 quái” chuyển sang trang kiểm thử.

### Đổi
- Hình vẽ được nội suy giữa hai bước mô phỏng, chuyển động mượt ở mọi tốc độ màn hình. Luật chơi vẫn chạy 30 bước mỗi giây.
- Quái, quân, đạn dùng chung một hình dạng dữ liệu; Titan bỏ qua mảnh ẩn; chương trình đổ bóng được biên dịch sẵn lúc ở sảnh để vụ nổ, máy bay, quái bay đầu tiên không làm khựng hình.
- Vẽ gộp theo lô, đường đi tính dần, băm không gian, giải phóng bộ nhớ. Xem `PERFORMANCE_REPORT.md`.
- Quân đi vướng công trình thì men theo mép để qua. Đội hình mới không xếp vào chỗ đã có người hoặc công trình.
- Chương 2: bom rải thảm dùng một lần mỗi màn, một lượt pháo kích F lấy khoảng một phần ba máu ổ quái. Chương 1 và Thử thách không đổi.
- Bố cục riêng cho màn hình thấp và điện thoại nằm ngang.
- Trong chiến dịch, dòng dưới tài nguyên ghi “mạch còn …” thay cho “khu 3 còn …”.
- Bản chơi (`index.html`) không còn mở công cụ `window.__td` ra ngoài.

### Sửa
- Mưa Thép Đổ Bộ làm quái có máu không hợp lệ và bất tử.
- Quân kẹt mãi vào mép công trình của ta.
- Sơn Hoàng Thạch bị chính đàn hộ vệ đẩy lùi, đứng chôn chân mà vẫn nã pháo (M12 đợt 14).
- Khoang hàng thả sát vách núi đặt xe lọt vào trong đá.
- Quái tầm xa có đích riêng đứng từ xa bắn vào chỗ trống; Boss IV tự nâng đất chặn đường mình, hoặc đứng ngoài tầm mọi khẩu pháo.
- Quái bay lượn mãi dưới máy bay mà không trúng.
- Công trình dựng sẵn trong chiến dịch ở trạng thái chưa xong.
- Danh sách đầy đủ kèm nguyên nhân: `BUG_REPORT.md`.

## 23–24/12/2026
- Phá được mọi ổ quái trong chiến dịch, lệnh bấm thẳng vào ổ.
- Máy bay T07, T21 to gấp 3.
- Thợ mỏ M-01, mỏ phụ M-02 (chiếm rồi thiết lập).
- Màn hình đầu có hai lựa chọn: Chiến dịch và Thử thách; sửa hướng dẫn, camera, thanh tài nguyên.
- Chương 1 “Ba nhịp gõ” sáu màn. Ba quái bay, hai máy bay, hai chỉ huy, Titan T-35 và T-36, Tổ Hợp SM.
