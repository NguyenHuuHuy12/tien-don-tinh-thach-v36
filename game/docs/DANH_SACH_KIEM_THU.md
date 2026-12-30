# Danh sách kiểm thử

Mọi bài dưới đây chạy trên game thật trong Chromium không giao diện (WebGL 2 dựng bằng phần mềm, không có card đồ họa). Cột “Lần cuối” là kết quả trên bản bàn giao.
“Người chơi giả” là chương trình ra lệnh bằng đúng các lệnh của game, không phải người thật.

| Bài | Lệnh | Kiểm điều gì | Lần cuối |
|---|---|---|---|
| Chơi bằng chuột, bàn phím | `tools/kiem_thu/choi_chuot.py` | 23 mục ở phần VII của bản giao việc và vài mục thêm, từ khởi động tới lưu tiến trình | 32/32 mục đạt, 0 lỗi JavaScript |
| Thử thách theo luật mới | `tools/kiem_thu/choi_sup.py` | Thợ có sẵn, nhà máy khai thác, xưởng Titan: xây, chọn, hủy, xếp hàng, Titan ra cổng, phím 1 2 3, mỏ bị nhắm | 28/28 mục đạt, 0 lỗi trang |
| Luật giữ thợ, giữ mỏ | `tools/kiem_thu/giu_mo.py` | Căn cứ đứng yên, thu nhập từ mỏ, kho đầy, quái chiếm mỏ thì mất đúng số quặng trong kho, giành lại, đào 40 phút không cạn, camera và bản đồ một khu | 21/21 mục đạt, 0 lỗi trang |
| Chiến dịch khi hết thợ | `tools/kiem_thu/het_tho.py` | Giết hết thợ ở M09: có lời nhắc, có suất nhà máy miễn phí, thợ mới ra, mỏ chạy lại | 10/10 mục đạt |
| Quân đi qua khu nhà to | `tools/kiem_thu/quan_quanh_nha.py` | Đếm quân kẹt giữa Siêu Căn Cứ và các nhà to | 356 quân, 13 nhà: 0 lượt kẹt (trước khi sửa: 22) |
| Hướng dẫn tân thủ | `tools/kiem_thu/tap_su.py` | Mở lần lượt 40 bài, đặt công trình đúng vòng vàng | 40/40 bài mở được, mọi vòng vàng đều xây được, 0 lỗi |
| Chương 2 qua giao diện | `tools/kiem_thu/choi_giao_dien.py` | Thoại, thẻ nhiệm vụ, thắng, thua, chơi lại từ mốc, màn kế, về sảnh | Đi liền M07 → M12, một lần cố ý thua rồi chơi lại từ mốc lưu; cả sáu màn thắng, 0 lỗi |
| Người chơi giả, 12 màn | `tools/kiem_thu/choi_chuong.py` | Chơi trọn từng màn, mức bình thường và mức người mới | 25/25 lượt thắng: 12 màn mức bình thường, 12 màn mức người mới, thêm M12 với Tướng Pháo binh |
| Người chơi giả, Thử thách | `tools/kiem_thu/nguoi_choi_tt.py` | Độ khó luật mới so với luật cũ, từng đợt | Mức Thường, 10 đợt: luật ba căn cứ cũ thua ở đợt 6–8 sau 785–935 giây (bốn hạt giống), luật giữ thợ giữ mỏ thua ở đợt 7 sau 867–902 giây (cùng bốn hạt giống). Người chơi giả đánh kém người thật, số này chỉ để so hai luật |
| Chơi ngẫu nhiên | `tools/kiem_thu/bat_bien.py` | Soát sau mỗi bước: máu, vị trí, đạn, sát thương, tài nguyên, chiêu, Boss, máy bay, nhà máy, kẹt cửa | 8 trận, 472 lệnh điều quân, 526 lượt thả quân thành công: không điều nào sai, 0 lỗi JavaScript |
| Quái kẹt đường | `tools/kiem_thu/quai_ket.py` | Đếm quái đứng im trước khi tới căn cứ | 2.400 con ở bốn khu: bản gốc 323 lượt kẹt, 3 con không thoát; bản này 3 lượt, con nào cũng tự thoát |
| Boss và quái đặc biệt về tới nơi | `tools/kiem_thu/boss_ket.py` | 12 loại, mỗi loại đi một mình từ bốn ổ về căn cứ ở bốn khu | 192/192 lượt tới nơi, không lượt nào đứng im quá 12 giây |
| Trí tuệ bầy | `hoi_quy/verify_cases.py` | 387 tình huống có đáp án sẵn | 387/387 |
| Đơn vị đặc biệt, mệnh lệnh, pháo kích, dọn đợt, đồng hồ đợt | `tools/kiem_thu/chay_hoi_quy.py` | Năm bộ hành vi | 5/5 bộ chạy hết, không lỗi trang |
| Bản chơi trên web | `tools/kiem_thu/ban_web.py` | Mở như người mới: đủ tệp, không lộ công cụ kiểm thử, vào được màn | 69 tệp, không thiếu tệp nào, 0 dòng lỗi, không lộ công cụ kiểm thử, vào được M07 |
| Hiệu năng T01–T16 | `tools/kiem_thu/hieu_nang.py` | Trước và sau tối ưu | Xem `PERFORMANCE_REPORT.md` |

## V42.1, màu quân (25/12/2026)

| Bài | Kiểm điều gì | Cách thử | Lần cuối |
|---|---|---|---|
| `khop_hong.py` | Mọi khớp của T-35, T-36 không có NaN khi đi, bắn và sau từng chiêu | gọi nội bộ | 6/6 |
| `nen_tinh.py` | Camera đứng yên: lớp nền tĩnh trùng với vẽ thẳng ở các cảnh đứng yên, hố đạn, rung, vỡ đá, phóng gần, nhìn xa, đổi cỡ cửa sổ; kéo camera thì vẽ thẳng ngay khung đó | gọi nội bộ | 13/13 |
| `loi_dat.py` | Tám lối đất ở Thử thách: quân đi qua cả hai chiều, không con nào vào ô dung nham; mặt lối ngang bờ, hai bên là vực | gọi nội bộ | 5/5 |
| `mau_quan.py` | Bốn màu đổi được giữa trận; quái, mặt đất và trận đấu không đổi; ảnh thẻ đổi theo; mở lại vẫn nhớ | chuột thật ở bảng ⚙, đọc điểm ảnh | 11/11 |

Chạy lại trên V42.1: `rts_giao_dien` 40/40, `goc_nhin` 26/26, `chan_t35` 10/10, `rts_ro_ri` 4/4, `rts_phong_thu` 6/6, `mat_hinh` (Titan 11/11, Thử thách 8/8, chiến dịch 10/10, bố cục Cổ điển 8/8, sảnh 4/4), `bat_bien` không lỗi, `choi_chuot` 32/32.

## V42, góc phối cảnh và Titan T-35 (25/12/2026)

| Bài | Kiểm điều gì | Cách thử | Lần cuối |
|---|---|---|---|
| `goc_nhin.py` | Cả hai góc nhìn ở 1533×709: chiếu ra màn hình và ngược lại, chọn lính, kéo khung, bấm phải ra lệnh, lăn chuột vào chỗ con trỏ, kéo bản đồ, không loại nhầm vật trong khung; bật tắt bóng; ảnh đất tính sẵn trùng với tính trực tiếp, kể cả sau khi khoét hố; nhớ lựa chọn | chuột phím, nội bộ | 26/26 |
| `chan_t35.py` | Chân trụ T-35 không trượt, khớp không nhảy, tốc độ xoay thân; cú đấm F ra ở giây 3, 33, 63 trong trận và ở Phòng thử | nội bộ | 10/10 |

Toàn bộ 32 bài được chạy trên bản V42: 31 bài đạt ngay. `mat_hinh.py titan` hết giờ ở bước nhìn xa vì mặt đất mới vẽ quá nặng trên bộ dựng bằng phần mềm; đã làm nhẹ mặt đất, sửa bài thử để không dồn 110 khung một lúc, chạy lại đạt 11/11. Sau lần làm nhẹ đó, 16 bài liên quan tới hình được chạy lại và đạt hết; các bài về luật chơi không chạy lại vì mã mô phỏng không đổi.
`so_ket_qua.py` so với V41.1: ba trận T01, T03, T05 (tới 2.000 quái) và hai trận ngẫu nhiên không có Titan trùng từng con số, tức là ngoài T-35 thì luật chơi không đổi. Hai trận ngẫu nhiên so ở góc thẳng, vì bài đó dùng đồng hồ giả đếm theo số lần gọi nên góc mới làm lệch nhịp đo.
Lượt người chơi giả đánh đủ 12 màn chiến dịch **không** chạy lại ở V42.

## V41.1, mất kết nối card đồ họa (25/12/2026)

Ép mất bằng `WEBGL_lose_context`, đúng sự kiện trình duyệt gửi khi mất thật. Chạy trên bộ dựng bằng phần mềm, không phải card thật.

| Bài | Kiểm điều gì | Lần cuối |
|---|---|---|
| `mat_hinh.py tt` | Thử thách đầu trận: mất rồi nối lại, trận đứng yên, chơi tiếp, hình như trước | 8/8 |
| `mat_hinh.py titan` | Có hai Titan và đông quái: ảnh 4096 của Titan và ảnh quái nhìn xa đều lên lại | 11/11 |
| `mat_hinh.py cu` | Như trên ở bố cục Cổ điển | 8/8 |
| `mat_hinh.py lap` | Mất ba lần liền, chọn “hình nhẹ hơn” | 10/10 |
| `mat_hinh.py sanh` | Mất lúc còn ở sảnh, vào trận sau đó vẫn có hình | 4/4 |
| `mat_hinh.py chet` | Không nối lại được: cất trận Thử thách, tải lại trang, vào đúng trận cũ, trùng từng con số | 10/10 |
| `mat_hinh.py cd`, `cd2` | Như trên ở Chương 1 và Chương 2; bật lại trình duyệt thì vào trận đã cất từ thẻ màn | 10/10, 12/12 |
| `mat_hinh.py cam` | Trình duyệt cấm hẳn WebGL lúc mở trang: báo đúng việc cần làm, trận đã cất còn nguyên | 4/4 |
| `mat_hinh.py luu` | Thử thách tự lưu đầu mỗi đợt, tắt trang rồi vào lại, thua thì bản lưu tự xóa | 8/8 |
| `mat_hinh.py moc` | Cất rồi mở trận Thử thách ở ba đợt: chạy tiếp 30 giây ra đúng từng con số | 4/4 |

Các bài còn lại chạy lại trên bản này: 14 bài bố cục RTS bên dưới, 32 mục chuột phím, 28 mục Thử thách, 40 bài hướng dẫn, mốc lưu 12 màn, 21 mục giữ mỏ ở cả hai bố cục, chơi ngẫu nhiên soát bất biến, sáu bộ hồi quy. Kết quả trùng cột “Lần cuối” ở các bảng dưới.
Soát thêm bằng tay: bốn trận Thử thách nối nhau, 12 màn chiến dịch, phòng thử, phòng trưng bày, 12 cảnh trình diễn, hướng dẫn: không có lỗi WebGL, không có chương trình đổ bóng hỏng, không có lỗi trang, không thiếu tệp. Góc camera trong ảnh người chơi gửi, bốn góc và mọi mức phóng: 0% điểm ảnh trắng.

## Bố cục RTS, V37–V41 (25/12/2026)

Cột “Cách thử”: **chuột phím** là bấm thật trên trang như người chơi; **nội bộ** là gọi thẳng luật của trận, không qua giao diện; **không vẽ** là chỉ chạy mô phỏng. Cảnh thử được dựng bằng lệnh nội bộ để lần nào cũng giống nhau.

| Bài | Kiểm điều gì | Cách thử | Lần cuối |
|---|---|---|---|
| `rts_tron_tran.py` | Người mới vào Thử thách, đổi bố cục giữa trận, tải lại trang, gọi đợt, Boss, Mưa Thép, thua, chơi lại, phòng thử, hướng dẫn, M05 trong sương, sang Chương 2 | chuột phím | 24/24 |
| `rts_bac_nam.py` | Tình huống nghiệm thu chính Bắc – Nam, từ cảnh báo tới đặt lại công trình | chuột phím | 20/20 |
| `rts_phong_thu.py` | Cùng tình huống, dựng bằng tay ở Phòng thử trong một phút | chuột phím | 6/6 |
| `rts_giao_dien.py` | Chọn, kéo, Shift, nhóm giao nhau, nhóm bị diệt, đổi trận, Esc, mất tiêu điểm, bấm xuyên bảng | chuột phím | 40/40 |
| `rts_lenh.py` | Mười lệnh, đổi lệnh khi đang đánh, đích chết, sáu đội hình qua khe rồi tỏa ra, 200 quân | không vẽ | 48/48 |
| `rts_mat_tran.py` | Điểm nguy cơ: gần xa, quái bay, vách chắn, chưa trinh sát, đổi camera, quân ở biên, đủ 12 màn | nội bộ | 26/26 |
| `rts_ban_do.py` | Bốn góc và tâm, đổi cỡ cửa sổ, lát chiến dịch, bảy lớp, không lộ quái và Boss chưa thấy | chuột phím | 25/25 |
| `rts_xay.py` | Bảng tuyển, ghim, hàng đợi, giữ Shift, mẫu thiếu tiền, thiếu chỗ, xoay mẫu; so kho trước và sau | chuột phím | 30/30 |
| `rts_hau_can.py` | Bù quân 20/5/5/2, 199 và 200 quân, hai nhóm tranh tiền, dự trữ, điểm tập kết mất an toàn, Titan, mốc lưu giữa hàng chờ | không vẽ | 20/20 |
| `rts_toc_do.py` | 30 giây mô phỏng ở 0,5×, 1×, 2× ra cùng một trận; kế hoạch lúc 0×; đổi tab; menu và thua khi đang dừng | chuột phím, nội bộ | 32/32 |
| `rts_phan_cong.py` | Phá ổ trước và sau lúc chốt đợt, hết nguồn ổ, đợt cuối, quái đặc biệt từ đợt 10, chỉ huy chết, cửa hầm | nội bộ | 16/16 |
| `rts_chu.py`, `rts_co_man.py` | Câu chỉ dẫn theo phím đang gán; nút không tràn mép ở 1100×700, 1280×720, 1366×768, 1920×1080 | chuột phím | 9/9, 10/10 |
| `rts_ro_ri.py` | Chơi 8 trận liên tiếp: trình nghe sự kiện, nút DOM, bộ nhớ | chuột phím | 4/4: 217 trình nghe sự kiện từ trận 1 tới trận 8, nút DOM 2.380 → 2.384, bộ nhớ 46 → 46 MB |
| `moc_luu.py` | Mốc lưu giữa màn: 12 màn mở lại rồi chạy tiếp trùng từng con số; tải lại trang; kho hỏng, bị chặn | nội bộ, chuột phím | 12/12 màn, các ca lỗi đạt |
| `do_thao_tac.py` | Số thao tác gửi quân dự bị từ Bắc xuống Nam | chuột phím | bản gốc 5, RTS 2 |
| `rts_tai_nang.py` | Tải của giao diện khi trận đông: mở bản đồ lớn, chuyển quân đoàn mỗi ba khung; so với bản trước | nội bộ | xem `PERFORMANCE_REPORT.md` |
| `so_ket_qua.py` | Không ra lệnh RTS thì trận có giống bản gốc không | không vẽ | 4/4 trận trùng từng con số |

Các bài cũ chạy lại trên bản này: sáu bộ hồi quy (387/387 tình huống trí tuệ bầy, năm bộ hành vi cho cùng kết quả với bản gốc), 32/32 mục chuột phím ở bố cục Cổ điển, người chơi giả thắng đủ 12 màn chiến dịch, trong đó M07–M09 đi qua giao diện RTS, có một lần thua rồi chơi lại từ mốc.
`orders_test.py` đặt mốc quái đặc biệt về đợt 5 vì bài đó thử chỉ huy bầy ở đợt 8.

## Chưa kiểm được ở đây
- FPS trên card đồ họa thật.
- Âm thanh, giọng nói bằng tai.
- Người thật chơi: độ khó và cảm giác điều khiển.

## V60.1: Mưa Thép còn 8 ATLAS (29/12/2026)

Dựng hình bằng phần mềm, máy chơi. `mua_thep.py` 11/11 (một mục của bài phải sửa cách tìm khoang vì nay chỉ có hai khoang ATLAS, chạy lại phần "luat" 10/10), `tuong_giao_dien.py` 26/26, `to_sm.py` 18/18, `chung_lech.py` ba máy 9/9, `trung_ten` sạch, `ban_web` và `ban_web_tt` mã 0.

| Trận (Tướng Bộ binh, Thường, 20 đợt) | Kết quả, quân mất | Mưa Thép |
|---|---|---|
| L05 hạt 7 | thắng, 416 | 2,7% |
| V05 hạt 7 | thắng, 748 | 14,7% |
| L05 hạt 11 | thắng, 513 | 11,4% |
| V05 hạt 11 | thắng, 1.002 | 9,0% |

Tổng máu quái Mưa Thép hạ mỗi trận, trung bình: V59 14,8 triệu → V60 9,1 → V60.1 6,2. Phần trong tổng sát thương: 22% → 15% → 9%.
Tổ đứng một mình giữa bầy đợt 16 dày đặc (160 con cùng lúc): 12 ATLAS trụ 177 giây, 8 ATLAS trụ 36 giây. Nên gọi sau hoặc cạnh tuyến có sẵn.
Tướng Bộ binh vẫn thắng 4/4: phần mạnh còn lại nằm ở lính thường và công trình, không ở chiêu.

## V60: giảm Tướng Bộ binh, cân bằng lại ba loại SM (29/12/2026)

Dựng hình bằng phần mềm, máy chơi, không có người chơi.

| Bài | Kết quả |
|---|---|
| `mua_thep.py` | 11/11, kỳ vọng đổi theo số mới |
| `to_sm.py` | 18/18, kỳ vọng đổi theo `SM_K` mới |
| `tuong_giao_dien.py` | 26/26 |
| `si_quan.py`, `can_bang.py`, `tuong_cong_trinh.py` | 27/27, 18/18, 28/28 |
| `to_doi.py`, `rts_hau_can.py`, `tha_du_to.py` | 32/32, 20/20, 29/29 |
| `moc_luu.py` | 0 hỏng |
| `chung_lech.py` L01+L04, 3 máy, 240 giây trận | 9/9, không máy nào lệch |
| `trung_ten`, `ban_web`, `ban_web_tt` | sạch, mã 0 |

Sáu bài ở dòng 4 tới 6 chạy trước lần chỉnh cuối (tổ Mưa Thép +20% → +10%, ATLAS đánh chỉ huy bầy ×2,5 → ×2); lần chỉnh đó chỉ đổi hai con số trong cấu hình.

### Tướng Bộ binh, trọn trận 20 đợt, mức Thường (`sau_tran.py may`)

| Trận | V59: kết quả, quân mất, Mưa Thép | V60: kết quả, quân mất, Mưa Thép |
|---|---|---|
| L05 hạt 7 | thắng, 358, 20,5% | thắng, 544, 20,2% |
| V05 hạt 7 | thắng, 553, 23,2% | thắng, 912, 11,8% |
| L05 hạt 11 | thắng, 282, 23,4% (hồi 300 giây) | thắng, 449, 13,2% |
| V05 hạt 11 | thắng, 1.023, 22,7% | thua đợt 20, 925, 13,8% |

Tổng máu quái Mưa Thép hạ mỗi trận: trung bình 14,8 → 9,1 triệu (−39%); mỗi lần gọi 3,19 → 2,34 triệu (−27%).
Tướng Pháo binh 2/3 và Tướng Công trình 1/3, bằng V59 (cùng ba hạt giống; chạy trước lần chỉnh cuối của Mưa Thép).
Phương án đã thử rồi bỏ: tổ +20% chỉ số (một trận Mưa Thép lên 36%), 8 ATLAS (thua một trong ba trận), bỏ hẳn phần cộng chỉ số (hai trận chạy dở tới đợt 17 và 19 vẫn 15 tới 16%, không giảm thêm rõ rệt).

### Một tổ SM bốn người, trước → sau (nghìn máu quái hạ được, bầy đợt 6 / 10 / 16)

| Loại | Bầy | Một mục tiêu lớn | Săn chỉ huy 60.000 / 162.000 máu |
|---|---|---|---|
| Praetor | 220 / 186 / 207 → 230 / 215 / 235 | 69 → 69 | 29 / 50 giây, không đổi |
| Inferno | 243 / 186 / 179 → 274 / 231 / 214 | 73 → 73 | 23 / 56 giây, không đổi |
| ATLAS | 142 / 119 / 100 → 173 / 166 / 105 | 184 → 215 | 52 / 73 → 38 / 60 giây |

Vai trò: Praetor giữ tuyến lâu nhất, Inferno dọn bầy và hạ chỉ huy nhỏ nhanh nhất, ATLAS đánh mục tiêu to, cần đứng sau tuyến chắn.

## V59: gói cân bằng sau chơi thử (28/12/2026)

Dựng hình bằng phần mềm. Bài mới: `can_bang.py`, đọc mọi con số V59 ngay trong trận (giá, nhịp bắn, sát thương, máu quái từng đợt, quặng, báo tuyến sắp vỡ).

| Bài | Kết quả |
|---|---|
| `can_bang.py` | 18/18 |
| `tuong_cong_trinh.py` | 28/28 |
| `rts_giao_dien.py` | 42/42 |
| `rts_xay.py` | 30/30 |
| `rts_hau_can.py` | 20/20 |
| `to_doi.py` | 32/32 |
| `si_quan.py` | 27/27 |
| `mua_thep.py` | 11/11 (hồi 420 giây) |
| `tuong_giao_dien.py` | 26/26, giá đọc từ game |
| `tuong_mo_phong.py` V05 | 20/20 |
| `tho_sua_ban.py` | 11/11 |
| `moc_luu.py` | 0 hỏng |
| `choi_chuot.py` | 33/33 |
| `chung_lech.py` L01+L04, 3 máy, 240 giây trận | 9/9, không máy nào lệch |
| `trung_ten`, `ban_web`, `ban_web_tt` | sạch, mã 0 |

`rts_xay.py` sửa ba kỳ vọng cũ từ trước V56: tổ Pháo Thủ nay 3 người, tổ Xạ Thủ 12 người nên thiếu 4 người chưa đủ nửa tổ để đặt.

**V59.1, vẽ đủ quân:** bài mới `ve_du_quan.py` đếm suất vẽ của từng loại rồi so với số có thật. Bản V59 hỏng 6 mục (400 Xạ Thủ chỉ vẽ 140); sau sửa đạt hết: 400 người cùng loại, đội hình trộn, gọi liên tiếp 32 tổ rồi đếm trong 8 giây, quái to, công trình tới giới hạn.

### Chơi trọn trận (`sau_tran.py may`), mức Thường, một người, 20 đợt

| Tướng | L05 hạt 7 | L05 hạt 11 | V05 hạt 7 | V58 cùng ba trận |
|---|---|---|---|---|
| Pháo binh | thắng, 41:53, mất 423 | thắng, 42:25, mất 433 | thua đợt 18 | thắng, thắng, thua đợt 17 |
| Bộ binh, Mưa Thép hồi 300 giây | thắng, 41:07, mất 606 | thắng, 44:28, mất 282 | thắng, 42:20, mất 488 | thắng cả ba |
| Bộ binh, Mưa Thép hồi 420 giây (bản lên trang) | thắng, 45:03, mất 358 | chưa chạy | thắng, 42:24, mất 553 | |
| Công trình | thua đợt 20 | thắng, 43:22, mất 587 | thua đợt 20 | thua đợt 13, thua đợt 20, thắng |

Sát thương mỗi lần dùng chiêu: Pháo kích khoảng 0,07–0,17 triệu, Tia Năng Lượng 0,08–0,32 triệu, Mưa Thép 2,1–3,9 triệu. Báo tuyến sắp vỡ hiện 1 tới 11 lần mỗi trận, hầu hết từ đợt 11 trở đi, sớm hơn lúc quân tụt hẳn từ nửa phút tới vài phút.

Chưa thử: người chơi thật, mức ×2, FPS trên GPU thật, mạng thật.

## V58: hai sĩ quan cầm cờ, Mưa Thép mới (28/12/2026)

Dựng hình bằng phần mềm. Bài mới: `si_quan.py` (cờ, tổ hộ vệ, chỉ huy bầy săn sĩ quan, lưu, nút), `mua_thep.py` (`luat`, `luu`) và `phao_binh.py` (đo chân Pháo Binh trên ma trận khớp thật gửi cho GPU).

| Bài | Kết quả |
|---|---|
| `si_quan.py` | 27/27 |
| `mua_thep.py` | 11/11 |
| `phao_binh.py` | 10/10. Hành quân 62 ô: mỗi bàn chân trượt tổng cộng 0,2 ô; quay đầu 180 độ rồi đi 40 ô: 0,7 ô; khớp không giãn; 20 khẩu cùng đi tốn 0,3 ms mỗi khung hình |
| `rts_giao_dien.py` | 40/40 |
| `to_doi.py` | 32/32 |
| `to_sm.py` | 18/18. Bài lưu trận nay bỏ bản nhớ đường đi tạm trước khi chụp (như lúc chơi chung), để hai bản tính đường như nhau; thêm tổ ba loại của chiến dịch vì Mưa Thép không còn dùng tổ đó |
| `tha_du_to.py` luat | 29/29 |
| `moc_luu.py` | đủ 12 màn, 0 hỏng |
| `choi_chuot.py` | 0 hỏng |
| `chung_lech.py` L01+L04, 3 máy, 200 giây trận | 9/9, không máy nào lệch, có một lần gọi Mưa Thép |
| Thẻ tướng ở sảnh, 1533 × 709 | nút Vào trận nằm trọn trên chân trang |

**V58.2, sau khi sửa bấm phải và Hộ tống:** `rts_lenh` 50/50 (thêm hai mục hộ tống khi người được theo ngã xuống), `rts_giao_dien` 42/42 (thêm hai mục bấm phải lên lính nhà và lên xe), `to_doi` 32/32, `si_quan` 27/27, `mua_thep` 11/11, `choi_chuot` 33/33, `chung_lech` 9/9, `trung_ten` sạch, `ban_web` và `ban_web_tt` mã 0. Hai mục hay hỏng ngẫu nhiên của `rts_lenh` là do bài thử, đã sửa: viên đạn Xe Tăng rời nòng trước lệnh Ngừng bắn vẫn bay tới trong 0,4 giây; lệnh Tiến công trên bản đồ dài mất 51 tới 69 giây trong khi giới hạn cũ là 70 giây.

### Chơi trọn trận (`sau_tran.py`)

`tay` bấm chuột và phím thật trên trang (bot quyết định, kịch bản đặt camera, đồng hồ tua nhanh), `may` gọi thẳng lệnh, không vẽ hình. Mức Thường, một người, 20 đợt. Không trận nào có lỗi trang.

| Tướng | tay V05 | may L05 hạt 7 | may L05 hạt 11 | may V05 hạt 7 | may L05 mức ×2 |
|---|---|---|---|---|---|
| Pháo binh | thắng, 44:54, mất 546 | thắng, 42:36, mất 449 | thắng | thua đợt 17 | thua đợt 16 |
| Bộ binh | thắng, 40:36, mất 405 | thắng, 47:56, mất 859 | thắng | thắng | thua đợt 17 |
| Công trình | thắng, 45:01, mất 611 | thua đợt 13 | thua đợt 20 | thắng | thua đợt 12 |

Lượt `tay` đầu tiên bấm sai phím Rải thảm nên không dùng được chiêu này: Pháo binh thua đợt 19, Bộ binh thắng, Công trình thua đợt 17. Các trận này chơi trước khi có hai bản sửa điều quân. Báo cáo cho chủ dự án: https://claude.ai/artifact/GHDbNoSm27nHUDoTxpy43v

Chưa thử: chơi chung hai người, FPS trên GPU thật, mạng thật, người chơi thật.

## V57: Tướng Công trình (28/12/2026)

Dựng hình bằng phần mềm. Bài mới: `tuong_cong_trinh.py` (bốn phần: `so` số liệu nội tại và giới hạn, `f` chiêu Tia Năng Lượng, `luu` lưu và mở lại, `nut` bấm thật trên trang).

| Bài | Kết quả |
|---|---|
| `tuong_cong_trinh.py` | so 12/12, f 11/11, luu 2/2, nut 6/6 |
| `rts_giao_dien.py` | 40/40 |
| `choi_chuot.py` | 0 hỏng, 0 lỗi trang |
| `moc_luu.py` | đủ 12 màn, 0 hỏng |
| `tuong_mo_phong.py` | 20/20 (sửa kỳ vọng theo giá tường 25 của V56) |
| `chung_lech.py` L01+L04, 3 máy, mỗi máy một tướng, 200 giây trận | 9/9, không máy nào lệch, có một lần bắn Tia Năng Lượng |
| Thẻ tướng ở sảnh, 1533 × 709, 1366 × 768, 1280 × 640, 1920 × 1080 | nút Vào trận nằm trọn trên chân trang |

Chưa thử: FPS trên GPU thật, mạng thật, người chơi thật.

## V56: tổ đội 12/5/4/3/3, 400 chỗ, giá mới, tổ SM một loại, T-35 (28/12/2026)

Dựng hình bằng phần mềm. Bài mới: `to_sm.py` (mua, Săn chỉ huy, lưu, thẻ và nút; 4 phần) và `chay_quan.py` (quái đi vòng giữa đường phải về được căn cứ; hỏng trên V55, đạt trên V56).

**Đạt:** `to_sm` 7 + 4 + 3 + 7, `chay_quan` 3/3, `buoc_chan` 13/13, `giao_tranh` 19/19, `rts_hau_can` 20/20, `tha_du_to` luật 29/29, RTS 10/10, cổ điển 10/10, `to_doi` 1 tới 5, `rts_giao_dien` 40/40, `dung_doc` 13/13, `khop_hong` 6/6, `mau_quan` 13/13, `cac_phong` 10/10, `xe_cho` 15/15, `trung_ten` sạch.

**Kỳ vọng đổi vì luật đổi**, không phải để che lỗi: cỡ tổ, giới hạn 400 chỗ, giá, máu Xe Tăng 16.000, thẻ Viện binh thả 12 Xạ Thủ + 5 Chống Tăng, giá lượt Nhà Lính 32/23 (`to_doi.py`, `tha_du_to.py`, `rts_hau_can.py`).

**Người chơi giả đánh Thử thách với cấu hình thật** (V55 cùng cách đo: một người đợt 11, ba người đợt 13 và 17): L05 một người thắng đủ 20 đợt, V05 một người tới đợt 17, L01+L04 ba người tới đợt 18.

**T-35**, sát thương 60 giây: một mục tiêu 2,06 triệu → 3,78 triệu; bầy 10,5 → 12,1 triệu; máu còn lại sau trận 67–81% (trước 38–74%).

Chưa thử: hai người chơi chung (sức quái 1,75 suy ra theo tỷ lệ), card đồ họa thật, mạng thật, người thật chơi trọn trận.

## V55: chuyển động bắn và chém (27/12/2026)

| Bài | Kiểm điều gì | Lần cuối |
|---|---|---|
| `so_ket_qua.py` | Kết quả trận V54 và V55: T01, T05 và hai trận ngẫu nhiên | trùng từng con số, tức là chỉ đổi hình |
| `buoc_chan.py` | Chân không trượt, thế đứng, đổi thế | 13/13 |
| `khop_hong.py` | Khớp không có NaN | 6/6 |
| `giao_tranh.py` | Áp sát, tiến nửa tổ, xác nằm lại, phần vẽ không ghi vào trận | 19/19 |
| `dung_doc.py` | Đứng theo dốc | 13/13 |
| `rts_giao_dien.py`, `mau_quan.py`, `cac_phong.py`, `to_doi.py` | Giao diện RTS, màu quân, các phòng phụ, tổ đội và thẻ | 40/40, 13/13, 10/10, 32/32 |
| `bat_bien.py` | Chơi ngẫu nhiên, soát bất biến | 2 trận, không điều nào sai, 0 lỗi trang |
| `chung_lech.py L01+L04 240 1 3` | Ba máy chơi chung có lệch nhau không | 9/9, không lệch |
| `ban_web.py`, `ban_web_tt.py` | Bản đặt trên trang | đủ tệp, vào được Thử thách và M07, 0 lỗi, không lộ công cụ kiểm thử |
| `hieu_nang.py` T01, T03 | Thời gian mỗi khung so với V54 | T01 trung bình 10,7 ms (V54 11,3), T03 12,2 ms (V54 14,6), dựng bằng phần mềm, sai số lớn; số tam giác và lần vẽ như cũ |

Dáng đánh được xem bằng ảnh chụp từng khung trong phòng dựng và trong trận thật. Chưa đo trên máy có card đồ họa thật.

## V54: lính mạnh và lì hơn, Pháo Binh ép đợt lớn (27/12/2026)

| Bài | Nội dung | Kết quả |
|---|---|---|
| `hoa_luc.py` (mới) | Máu quái hạ được khi cùng dùng 24 người trước dòng quái đợt 5, V53 và V54 | Xạ Thủ 6,3 → 21,9 nghìn; Bắn Tỉa 13,3 → 106,5; Chống Tăng 55,8 → 195; Thợ Sửa 7,8 → 64 (đo với máu × 1,5, số chốt lệch dưới 15%) |
| `hoa_luc.py lon` (mới) | 6 khẩu Pháo Binh bắn 60 giây vào 120 con bị chặn sau hàng xe tăng | 504 → 997 nghìn; có Tướng Pháo binh 619 → 1.281 nghìn |
| `tho_sua_ban.py` (mới) | Thợ Sửa bắn, vừa vá vừa bắn, bắn từ Lô Cốt, không bắn quái độn thổ | 11/11 |
| `chung_do_kho.py 1` | Người chơi giả đánh một mình, V05 và L05, hai hạt giống, số đợt trụ được | V53: 7, 9, 7, 7 → V54: 10, 7, 11, 11 |
| `chung_do_kho.py 3 L01+L04` | Ba người chơi giả trên bản đồ ghép | V53: 13, 12 → V54: 16, 12 |
| `chung_lech.py L01+L04` | Ba người chơi giả bấm mọi lệnh ngẫu nhiên 4 phút trận | 9/9, không mốc nào lệch |
| `chung_chup.py L01+L04` | Chụp trận, mở lại, chạy tiếp 15 giây | trùng từng số |
| `to_doi.py` | Tổ đội, cấp, tự rút, thẻ (máu gốc đọc từ cấu hình thay vì ghi cứng 220) | 32/32, khối 3 chạy lại sau khi sửa bài thử |
| `giao_tranh.py` | Giáp lá cà, tiến công luân phiên, xung phong (quái trong bài phát lại có máu × 4 để vẫn áp sát được) | 19/19 |

**Chạy lại:** `rts_giao_dien` 40/40, `rts_hau_can` 20/20, `tha_du_to luat` 29/29, `tuong_giao_dien`, `cac_phong` 10/10, `bat_bien` 3 trận, `moc_luu so` màn 1 và 9, `ban_web`, `ban_web_tt` đều đạt; `trung_ten` không trùng.
**Chưa kiểm:** cảm giác của người thật; số liệu lính do người làm chọn. Chiến dịch dùng chung chỉ số nên dễ hơn trước; không chỉnh lại sức quái chiến dịch.

## V53: bản đồ ghép, mỏ riêng, xe viện trợ, khoang lớn (27/12/2026)

Vẫn đo trên phòng giả như V52; phòng thật của claude.ai, ba người thật và card đồ họa thật chưa thử được.

| Bài | Nội dung | Kết quả |
|---|---|---|
| `tools/ban_do_tt/thu_ghep.mjs tat` (mới) | 72 cặp bản đồ ghép: mọi cửa quái, mỏ và khu mỏ có đường tới Siêu Căn Cứ | 72/72, không chỗ nào kẹt |
| `xe_cho.py` (mới) | Mỗi người đủ 3 mỏ, nhà máy, thợ, xe; giao hàng, quay về, hai xe cùng lúc, quái đuổi và phá xe, làm xe mới sau 30 giây, người nhận mất nhà máy, người nhận hoặc người gửi rời trận | 16/16 trên L01+L04, phần giao hàng và rời trận chạy thêm trên L09+L02 |
| `chung_lech.py L01+L04` | Ba người chơi giả bấm mọi lệnh ngẫu nhiên, có cả gửi viện trợ | 9/9, hơn 1.100 lệnh, 10 đợt, không mốc nào lệch; chạy thêm L06+L02 và L09+L05 sau khi sửa `rtsBack`: 9/9 mỗi trận |
| `chung_chup.py L01+L04` | Chụp trận lúc xe đang chở hàng, mở lại, chạy tiếp 15 giây | trùng từng số; gói 105 và 120 KB |
| `chung_hinh.py` | Thêm: bấm Gửi bằng chuột, bảng nằm trong màn 1533 × 709, ba máy thấy cùng một chuyến xe | 7/7 |
| `chung_mang.py L01+L04` | Trễ lệnh, rớt 3 và 13 giây, cố ý làm lệch, tạm dừng, tải lại trang, chủ phòng rời, thua rồi về lại phòng | đạt cả; trễ người giữ nhịp 80 ms, hai người kia 361–384 ms. Lúc máy thử quá tải có hai mục hỏng (trễ 403 ms, máy thứ ba về sảnh chậm hơn 9,5 giây), chạy riêng thì đạt |
| `chung_do_kho.py` | Người chơi giả trên bản đồ ghép (mỗi người giữ một đầu), số đợt trụ được | ba người: quái × 1,55 → 11 tới hơn 16 đợt; × 2,7 → 12, 7, 11, 13; chốt 2,4. Hai người: × 1,9 → hơn 12, 12, 12, hơn 12; chốt 2,1. Một người (V05, L05) 7, 9, 7, 7, như V52 |
| `tha_du_to.py` | Một lần thả là một khoang lớn đủ tổ; chuyển quân bằng khoang; Mưa Thép | luật 29/29, chuột 10/10 |

**CPU của mô phỏng** (ba người, 216–240 quân, tới 200 quái, Chromium không card): trung bình 1,1 ms một bước, P99 4,8 ms; trên bản đồ đơn V05 là 0,5 và 3,2 ms. Bước dài nhất trước khi sửa là 47 ms (thợ dò đường khắp bản đồ rộng gấp đôi), đã chặn vùng dò.
**Chạy lại:** `to_doi` 32/32, `rts_giao_dien` 40/40, `cac_phong` 10/10, `rts_hau_can`, `tt_sanh`, `tuong_giao_dien`, `bat_bien` 3 trận, `moc_luu` (so và trang) đều đạt; `trung_ten` không trùng.
**Khung hình** (`chung_fps`, L01+L04, 104 quân, 139 quái, chỉ tính CPU): phần vẽ 3,7 ms một khung, như V52. Bài này còn bắt được một lỗi có từ trước V52: `rtsBack` đọc bảng ô trống khi cả nhóm là Tổ Hợp SM, làm trận dừng; đã sửa.

## V52: chơi chung ba người qua mạng (27/12/2026)

Phòng thật của claude.ai không thử được từ máy dựng bản này: cần hai, ba người thật đăng nhập. Mọi con số dưới đây đo trên **phòng giả** (`phong_gia.js`): ba thẻ trong một trình duyệt, trễ 50–90 ms một chiều, 2% gói phải gửi lại.

| Bài | Nội dung | Kết quả |
|---|---|---|
| `chung_lech.py` (mới) | Ba người chơi giả bấm mọi loại lệnh ngẫu nhiên, so tổng kiểm mỗi giây trận | V05, V02, L05 (4, 3 và 5 phút trận, tới 10 đợt gọi sớm, hơn 3.000 lệnh): 9/9 mỗi trận, không mốc nào lệch |
| `chung_mang.py` (mới) | Trễ lệnh; rớt 3 và 13 giây; chủ phòng rớt 14 giây; cố ý làm lệch một máy; tạm dừng cả đội; tải lại trang; chủ phòng rời; thua rồi về lại phòng | tất cả đạt |
| `chung_chup.py` (mới) | Chụp trận ở giây 200, 420, 650, gửi, mở lại, chạy tiếp 15 giây | trùng từng số; gói 69, 291, 391 KB (trước khi nén bảng đường: 304, 1.374, 2.226 KB) |
| `chung_hinh.py` (mới) | Sảnh vừa màn 1533 × 709, bảng đồng đội, dấu màu, kéo khung chỉ chọn quân mình, Alt + bấm trái | 5/5 |
| `chung_fps.py` (mới) | Phần thêm của trận chung trong một khung hình | khoảng 0,3 ms một khung; gửi khoảng 7 KB mỗi giây; gói lớn nhất dưới 4 KB |
| `chung_do_kho.py` (mới) | Người chơi giả, V05 và L05, hai hạt giống, số đợt trụ được | một người 7, 10, 7, 10; hai người (quái × 1,2) 10, 11, 10, 7; ba người (× 1,4) 12, 11, 11, 10 và (× 1,7) 11, 11, 7, 7. Chốt 1,25 và 1,55 |

**Độ trễ từ lúc bấm tới lúc quân nghe lệnh** (mạng giả 50–90 ms một chiều): người giữ nhịp 74–80 ms, hai người kia 320–350 ms (P95 khoảng 430 ms). Trước khi sửa cách để dành lượt là 507–518 ms.
**Trận một mình không đổi** (`so_ket_qua.py`, V51 với V52, 480 bước): T01, T05 và hai trận ngẫu nhiên 31, 32 trùng từng con số.
**Lỗi do bài thử tìm ra và đã sửa:** bán tường trong trận chung làm dừng cả ba máy; bản chụp quá lớn nên vào lại mất gần một phút; hai thẻ cùng máy nhận nhầm mã của nhau; người rớt mạng tự nhận là chủ phòng rồi kéo cả đội lùi 13 giây; hàm nghiêng theo dốc bị đè tên nên hỏng hình lính; tên đội hình lạ làm hỏng bảng nhóm quân.
**Chạy lại:** `rts_giao_dien` 40/40, `cac_phong` 10/10, `to_doi` 32/32, `tha_du_to rts` 10/10, `trung_ten` không trùng tên, `ban_web` và `ban_web_tt` 0 lỗi; `tt_sanh`, `tuong_giao_dien`, `rts_hau_can`, `bat_bien` đạt.

Chưa kiểm được: phòng thật của claude.ai, ba người thật, card đồ họa thật.

## V51: giao tranh nặng tay (27/12/2026)

`giao_tranh.py` (mới) 18/18, `to_doi` 32/32, `tha_du_to` 29/29, `buoc_chan` 13/13, `khop_hong` 6/6, `dung_doc` 13/13, `rts_giao_dien` 40/40, `cac_phong` (mới) 10/10, `bat_bien` 3 trận không điều nào sai, `ban_web` và `ban_web_tt` 0 lỗi.
Người chơi giả đánh Thử thách: trung bình 7,87 đợt so với 7,67 ở V50, tức độ khó gần như giữ nguyên.

## V50 và V49 (27/12/2026)

V50: `lia_cpu`, so khung hình lúc camera chạy và lúc đứng; lỗi mất hình ba phòng phụ lọt qua vì chưa có bài `cac_phong`, nay đã có.
V49: `so_ket_qua.py` V48 với V49 trùng từng con số; `ban_web`, `ban_web_tt` 0 lỗi; xem bằng ảnh từng xe đứng, chạy, quay tháp, bắn, lên dốc.

## V48: năm loại lính dùng mô hình 3D mới (26/12/2026)

**Trận đấu không đổi** (`so_ket_qua.py`, V47 với V48, 480 bước): T01, T05 và hai trận ngẫu nhiên 31, 32 trùng từng con số.
**Bài chạy lại:** `buoc_chan` 13/13, `dung_doc` 13/13, `khop_hong` 6/6, `to_doi` 32/32, `tha_du_to.py luat` 29/29, `rts_tron_tran` 25/25, `mau_quan` 12/12.
Hai lỗi do bài thử tìm ra và đã sửa: Pháo Thủ Nặng chạy lướt thay vì bước (chân mới dài hơn nên phải nâng ngưỡng `chay`), độ cao gót chân của lưới mới để trống. `mau_quan.py` tách xe và lính: từ V48 lính giữ màu của mô hình ở *Xanh thép*, xe vẫn ngả xanh.
**Tốc độ** (`hieu_nang.py`, 240 khung, hai lượt xen kẽ, V47 → V48, kết xuất phần mềm, chỉ là thời gian bộ xử lý): T01 5,86 / 5,50 → 5,62 / 6,33 ms một khung; T03 10,48 / 10,19 → 10,19 / 8,47 ms, tức ngang nhau trong độ dao động của phép đo. Số lần vẽ T01 90 → 90, T03 114 → 113. Số tam giác T01 682.000 → 646.000, T03 2.131.000 → 2.014.000 (ít hơn khoảng 5,5 %).
**Bộ nhớ card:** 541 → 563 MB (một bộ ảnh chung 2048 × 2560 cho cả năm loại thay cho năm bộ ảnh riêng).
**Chơi ngẫu nhiên có soát bất biến** (`bat_bien.py`, hai trận): không điều nào sai, 0 lỗi trang.
**Trang chơi:** `ban_web`, `ban_web_tt` trên đúng cách xếp tệp của trang: màn đầu chiến dịch, M07, bản đồ L06 chọn tay, một bản đồ ngẫu nhiên; 0 lỗi, không thiếu tệp.
Xem bằng ảnh chụp từng khung cho cả năm loại: đứng, đi, chạy, dừng, lên dốc, vừa đi vừa bắn, nạp đạn, hàn, bắn có hiệu ứng ở góc camera trong trận, ảnh thẻ, bốn màu quân.
Chưa thử trên card thật, chưa có người thật xem chuyển động liên tục.

## V47: dáng đi giáp nặng cho lính và Tổ Hợp SM (26/12/2026)

| Bài | Nội dung | Kiểu | Kết quả |
|---|---|---|---|
| `buoc_chan.py` (mới) | Bàn chân trụ không trượt kể cả lúc quay đầu gấp, ống chân không rời bàn chân, đầu không giật, lính chạy còn Pháo Thủ Nặng bước, độ dài bước, dừng và tạm dừng, 30 và 3 khung một giây, vẽ không ghi gì vào trận đấu, thời gian CPU cho 200 lính | nội bộ | 13/13 |

**Trận đấu không đổi** (`so_ket_qua.py`, V46 với V47): T01, T05 và hai trận ngẫu nhiên 31, 32 trùng từng con số.
**Bài cũ chạy lại:** `to_doi` 32/32, `tha_du_to.py luat` 29/29, `rts_tron_tran` 25/25, `dung_doc` 13/13, `mau_quan` 11/11, `khop_hong` 6/6. `dung_doc.py` đổi cách đọc ma trận vì lính nay vẽ qua `pushGn`; ngưỡng giữ nguyên.
**Tốc độ** (`hieu_nang.py`, chỉ bộ xử lý, 240 khung, hai lượt xen kẽ, V46 → V47): T01 (71 quân, 97 quái) 5,29 và 5,42 → 5,78 và 6,22 ms một khung; T03 (221 quân, 464–467 quái) 6,74 và 6,82 → 8,18 và 7,92 ms. Phần tăng nằm ở khâu tính bước chân khi vẽ, khoảng 1 ms cho hơn 200 quân. Số lần vẽ (90 và 112), số tam giác, bộ nhớ hình (541 MB) như cũ, nên phần việc của card đồ họa không tăng.
**Chơi ngẫu nhiên có soát bất biến** (`bat_bien.py`, hai trận): không điều nào sai, 0 lỗi trang.
**Trang chơi:** `ban_web`, `ban_web_tt` trên đúng cách xếp tệp của trang: 0 lỗi, không thiếu tệp (phim mở đầu bị ngắt khi bấm bỏ qua là bình thường).
Xem bằng ảnh chụp từng khung cho cả 8 loại quân: đi, chạy, dừng, quay đầu 180°, vừa lùi vừa bắn, đi ngang, lên xuống dốc, và góc camera trong trận.
Chưa thử trên card thật, chưa có người thật xem chuyển động liên tục.

## V46: thả đủ tổ, thẻ chỉ có lợi (26/12/2026)

| Bài | Nội dung | Kiểu | Kết quả |
|---|---|---|---|
| `tha_du_to.py luat` | Giá và số người của năm loại bộ binh, tổ riêng, giới hạn 200 (192, 193, 196–200), thiếu tiền, Nhà Lính, ba thẻ, mở bản lưu V45 | nội bộ | 29/29 |
| `tha_du_to.py rts`, `co_dien` | Nút thả quân, số người trên nút, thả bằng chuột, bảng thẻ, nút Chọn thẻ ẩn khi hết lượt | chuột | 10/10, 10/10 |

**Bài cũ chạy lại:** `to_doi` 32/32, `rts_hau_can` 20/20, `rts_giao_dien` 40/40, `rts_xay` 30/30, `rts_tron_tran` 25/25, `rts_phan_cong` 16/16, `rts_mat_tran` 26/26, `rts_lenh` 48/48, `choi_chuot` 33/33, `giu_mo` 21/21, `tuong_mo_phong V05` 20/20, `tuong_giao_dien rts` 26/26, `moc_luu` 0 lệch, `tap_su` 0 lỗi, `verify_cases`, `hoc_thuyet_test`, `strike_test`, `orders_test` không lỗi. `choi_sup` 27/28: mục "phím 2 khi chưa giữ mỏ" hỏng y như ở V44 và V45, do cách dựng cảnh của bài thử.
Kỳ vọng đổi vì luật đổi: số người và giá mỗi lượt trong `to_doi`, `rts_hau_can`, `rts_xay`; phần hại của thẻ trong `to_doi`.
**Chơi ngẫu nhiên có soát bất biến** (`bat_bien.py`, bản đồ cũ và V05): không điều nào sai.
**Người chơi giả, Thử thách 10 đợt, V45 → V46** (hạt 7 / 8): V02 thua đợt 7 / 7 → 7 / 7; V05 7 / 6 → 9 / 10; L05 7 / 7 → 7 / 7; V08 6 / 6 → 6 / 6. Quân có mặt ở đợt 1 từ 45–56 lên 74–76 người.
**Người chơi giả, chiến dịch:** thắng cả 12 màn, căn cứ còn 100%, mục tiêu phụ của M01 vẫn đạt.
**Trang chơi:** `ban_web_tt`, `ban_web` không lỗi, không thiếu tệp.
Chưa thử trên card thật, chưa có người thật chơi.

## V45, tường phòng thủ và Lô Cốt (26/12/2026)

Dựng hình bằng phần mềm, tối đa 3 trình duyệt cùng lúc.

| Bài mới | Thử gì | Cách thử | Kết quả |
|---|---|---|---|
| `tuong_mo_phong.py [bản đồ]` | Giá, giới hạn, chỗ cấm, quân đi xuyên, quái vòng chỗ hở, kín thì phá, quái bay qua, vá, tháo, Lô Cốt vào ra, bắn, sập, lưu tải | nội bộ | V05, L03, L08: 20/20 |
| `tuong_mo_phong.py ket <mã,…>` | Vây kín căn cứ, 30 con: không con nào đứng yên quá 15 giây | nội bộ | 20/20 bản đồ, 25–30 con tới căn cứ trong 80 giây |
| `tuong_giao_dien.py rts / cu / cham` | Kéo vạch tường, Lô Cốt, cho tổ vào ra, vá, tháo ở bố cục RTS, Cổ điển, cảm ứng | chuột, phím, chạm thật | 26/26, 22/22, 9/9 |
| `nguoi_choi_tt.py … tuong` | Người chơi giả có xây tường và Lô Cốt | nội bộ | xem dưới |
| `bat_bien.py` (thêm thao tác tường) | Chơi ngẫu nhiên có xây, tháo tường, cho quân vào ra, soát bất biến | nội bộ | V05, L04, V04, L06, V08: không điều nào sai |

**Người chơi giả, không xây và có xây tường** (10 đợt, hạt 7): V05, V07, L05 đều thua ở đợt 7 trong cả hai cách; có tường thì mất ít quân hơn (123 → 87, 133 → 89, 109 → 86). Bot xây theo một khuôn cố định, không phải thước đo cho người thật.
**So với V44 khi không xây tường** (`so_ket_qua.py`): T01, T03, T05 và ba trận ngẫu nhiên trùng từng con số (trận ngẫu nhiên tắt thao tác xây tường và Lô Cốt để so được với V44).
**Lỗi tự gây ra, tìm được nhờ phép so này:** máu của ATLAS trong trận bị đổi từ 9.000 thành 12.000 khi thêm số của tường; đã trả lại 9.000.
**Bài cũ chạy lại:** verify_cases, hoc_thuyet, orders, special, strike, clear, timer không lỗi; moc_luu 0 lệch; các bài rts_*, goc_nhin, nen_tinh, loi_dat, giu_mo, het_tho, chan_t35, khop_hong, mau_quan, dung_doc, mat_hinh, tt_boss, tt_sanh đạt; người chơi giả thắng đủ 12 màn chiến dịch.
**Bài sửa cách thử, không đổi luật:** `to_doi.py` (chờ đủ 8 lính chung một tổ rồi mới thử; V44 cũng lúc đạt lúc hỏng), `choi_chuot.py` và `choi_sup.py` ghim bản đồ V05 vì L03 không có chỗ đặt xưởng Titan gần căn cứ, `choi_chuot.py` (33/33) dọn quái và chọn thẻ khi bảng thẻ chặn phím trước lúc lắp Titan vì xưởng nằm ngoài tuyến bị phá sập là đúng luật.
**Còn lúc đạt lúc hỏng, V44 cũng vậy:** `tt_phuc.py L06` mục "nằm im một chỗ": quái nằm phục bị đồng loại chen xê dịch 1–2 ô trong 4 giây.
`choi_sup.py` mục "phím 2 khi chưa giữ mỏ nào" trên V05 hỏng ở cả V44 và V45 (27/28 mỗi bản): quân thả ở mục trước đang chiếm dở một mỏ nên phím 2 đưa tới mỏ đó, bài thử cần đổi chứ không phải game (đoán từ mã, `mt.mines.filter(m => m.held || m.cap > 0)`).
**Tốc độ:** 80 đoạn tường thêm vài lần gọi vẽ; mỗi đoạn 1.692 tam giác. Chưa đo trên card thật, chưa có người thật chơi trọn một trận.

## V44, hai mươi bản đồ Thử thách (26/12/2026)

Dựng hình bằng phần mềm, 1 tới 3 trình duyệt cùng lúc.

| Bài mới | Thử gì | Cách thử | Kết quả |
|---|---|---|---|
| `tt_sanh.py` | Ô BẢN ĐỒ, bảng 20 bản đồ, ngẫu nhiên không trùng, nhớ lựa chọn, tự lưu, chơi tiếp trận dở, Phòng thử, cỡ điện thoại | chuột thật | 25/25 |
| `tt_duong.py` | 8 đợt không có quân canh: quái của từng cửa tới được căn cứ và mỏ, không kẹt | nội bộ | 20/20 bản đồ |
| `tt_boss.py` | Từng Boss và quái đặc biệt đi từ từng cửa về căn cứ | nội bộ | 980/980 lượt, lâu nhất 178 giây trận |
| `tt_phuc.py` | Quái nằm phục không bị thấy, quân tới gần thì xông ra; phá ổ miệng hầm thì cửa đó hết quân; số cửa theo đợt | nội bộ | V02 11/11, V05 11/11, L01 8/8, L06 8/8 |
| `ban_web_tt.py` | Bản xếp tệp như trang chơi: chọn bản đồ, vào trận, bản đồ chiến thuật, ngẫu nhiên, không thiếu tệp | chuột thật | 0 lỗi, không thiếu tệp |

**Người chơi giả** (`nguoi_choi_tt.py`, 10 đợt, hạt giống 7, độ khó thường): bản đồ cũ thua ở đợt 7. Trên 20 bản đồ mới: V07 và V10 tới đợt 10; V02, V03, V06, V08, L02, L08 thua ở đợt 6; các bản đồ còn lại đợt 7. Không lỗi trang ở cả 20. Sau khi chỉnh rải thảm chạy lại V02, V05, L05 (đợt 7) và L08 (đợt 6).
**Bản đồ dài cũ không đổi:** `so_ket_qua.py` so V43 với V44 ở T01, T03 và hai trận ngẫu nhiên: trùng từng con số. Ảnh mặt đất hai chương: năm trong sáu góc gần như trùng từng điểm ảnh, góc còn lại khác vì V43 chưa kịp tô đất.
**Hồi quy và các bài cũ:** `verify_cases` 387 + 600, `hoc_thuyet_test`, `orders_test`, `special_test`, `strike_test`, `clear_test`, `timer_test` không lỗi; `to_doi` 32/32, `moc_luu` 0 lệch, `rts_giao_dien` 40/40, `rts_ban_do` 25/25, `rts_mat_tran` 26/26, `rts_phong_thu` 6/6, `rts_lenh` 48/48, `rts_hau_can` 20/20, `rts_xay` 30/30, `rts_phan_cong` 16/16, `rts_co_man` 10/10, `rts_chu` 9/9, `rts_bac_nam` 20/20, `rts_toc_do` 32/32, `rts_tron_tran` 25/25, `rts_ro_ri` 4/4, `goc_nhin` 26/26, `nen_tinh` 13/13, `loi_dat` 5/5, `giu_mo` 21/21, `choi_sup` 28/28, `choi_chuot` 33/33, `het_tho` 10/10, `chan_t35` 10/10, `mau_quan` 11/11, `khop_hong` 6/6, `dung_doc` 13/13, `mat_hinh` (tt 9/9, chet 10/10, sanh 4/4), `choi_giao_dien` 0 lỗi, `ban_web` không lỗi.
**Chơi ngẫu nhiên có soát bất biến** (`bat_bien.py`): bản đồ cũ, V04, V08 không điều nào sai; L06 có một lần một Xạ Thủ đứng yên 14 giây giữa đường và một lần Typhon thấp hơn nóc nhà 1,2 ô, chuyện lính đứng yên cũng gặp trên bản đồ dài cũ nên không do bản đồ mới.
**Bản lưu:** trận Thử thách đang dở của V43 (đầu đợt 3) mở lại trên V44 đúng đợt, đúng bản đồ dài cũ, chơi tiếp không lỗi.
**Người chơi giả chơi chiến dịch:** cả 12 màn đều thắng được, căn cứ còn 96–100%. Riêng M06 thắng một trong ba lượt; hai lượt kia bot để sót vài con quái quá 330 giây ở đợt 13. V43 chạy cùng cách thắng một trong hai lượt, lượt kia sót quái ở đợt 10 (xem mục E của `BUG_REPORT.md`).
**Tốc độ** (phần mềm, 960 × 500): bản đồ cũ trên V43 2,2–2,7 giây một khung, bản đồ mới 1,4–2,1; số lần vẽ, đỉnh, bộ nhớ hình (552–586 MB) tương đương; bước mô phỏng dài nhất 26–32 ms.
Chưa thử trên card thật, chưa có người thật chơi trọn một trận trên bản đồ mới.

## V43, chạy lại (26/12/2026)

Dựng hình bằng phần mềm, 1 tới 3 trình duyệt cùng lúc. **Bấm chuột, phím thật:** `rts_giao_dien.py` 40/40, `rts_xay.py` 30/30, `rts_co_man.py` 10/10, `choi_sup.py` 28/28, `giu_mo.py` 21/21, `het_tho.py` 10/10, `goc_nhin.py` 26/26, `choi_chuot.py` 33/33, `rts_tron_tran.py` 25/25, phần chọn tổ và bảng thẻ của `to_doi.py`.
**Gọi lệnh nội bộ trong trận thật:** `to_doi.py` (bài mới, 32 mục đạt; mục đo sát thương phải sửa cách đo rồi chạy lại riêng nhóm 2), `rts_lenh.py` 49/49, `rts_hau_can.py` 20/20, `rts_mat_tran.py` 26/26, `rts_phan_cong.py` 16/16, `rts_bac_nam.py` 20/20, `rts_ban_do.py` 25/25, `rts_toc_do.py` 32/32, `rts_chu.py` 9/9, `rts_phong_thu.py` 6/6, `rts_ro_ri.py` 4/4, `moc_luu.py so` 12 màn không lệch, `mat_hinh.py` (tt 9/9, cu 9/9, cd 10/10, chet 10/10, moc 4/4, luu 10/10, titan 12/12).
**Hình:** `mau_quan.py` 11/11, `nen_tinh.py` 13/13, `chan_t35.py` 10/10, `loi_dat.py` 5/5, `khop_hong.py` 6/6, `dung_doc.py` 13/13.
**Người chơi giả:** đủ 12 màn chiến dịch, thắng cả 12, căn cứ còn 97 – 100%, không lỗi trang. Thử thách 10 đợt, 16 trận (không thẻ và từng thẻ, bốn hạt giống): thua ở đợt 7 sau 859 – 913 giây, bản V42.5 thua ở đợt 7 sau 848 – 902 giây. Sau khi ghép học thuyết V4 chạy lại bốn trận: đợt 7, 870 – 905 giây. `ban_web.py` trên đúng cách xếp tệp của trang chơi: không lỗi.
**Hồi quy:** `verify_cases` 387 + 600, `hoc_thuyet_test`, `orders_test`, `special_test`, `strike_test`, `clear_test`, `timer_test` không lỗi.
**Tốc độ so với V42.5** (`so_toc_do.py`, chỉ bộ xử lý, 5 lượt × 60 khung): T03 22,5 → 19,0 ms, T05 23,9 → 24,5, T07 24,6 → 24,1, T16 29,3 → 34,4 (dao động giữa các lượt lớn hơn mức chênh này, bước mô phỏng 14,2 → 15,1).

Kỳ vọng được đổi vì luật đổi, không phải để che lỗi: bấm một lính nay chọn cả tổ (`goc_nhin.py`, `rts_giao_dien.py`); `khien` đổi thành quân khác trong các bài dựng cảnh; `rts_tron_tran.py` bấm chọn thẻ khi bảng thẻ hiện; `rts_lenh.py` cho Xe Tăng thêm 4 giây xếp chỗ và đo đội hình phân tán không có Xe Tăng; `choi_chuot.py` dựng lại Nhà Máy Quân Sự nếu đợt trước đã phá nó.
Chưa thử trên card thật.

## V42.5, chạy lại (25/12/2026)

Dựng hình bằng phần mềm. `nen_tinh.py` 13/13, `loi_dat.py` 5/5, `mat_hinh.py` (titan 12/12, tt 9/9, cu 9/9, cd 10/10, sanh 4/4), `mau_quan.py` 11/11, `rts_giao_dien.py` 40/40, `goc_nhin.py` 26/26, `chan_t35.py` 10/10, `rts_ro_ri.py` 4/4, `rts_phong_thu.py` 6/6, `rts_bac_nam.py` 20/20, `rts_ban_do.py` 25/25, `choi_chuot.py` 32/32, `choi_sup.py` 28/28, `dung_doc.py` 13/13, `khop_hong.py` 6/6, `bat_bien.py`, `quan_di.py`, `quai_ket.py`, `rts_tron_tran.py`.
`so_ket_qua.py` T01 và T05: trùng từng con số với V42.4. `so_toc_do.py` T03 và T07 (chỉ bộ xử lý): không chậm hơn V42.4; số lần vẽ mỗi khung 257 → 137 và 399 → 293.
Chưa chạy lại: người chơi giả đi hết 12 màn chiến dịch, bộ hiệu năng T01–T16. Chưa thử trên card thật.

## V42.4, chạy lại toàn bộ (25/12/2026)

21 bài trên bản V42.4, dựng hình bằng phần mềm: `mat_hinh.py` (titan, tt, cd, cu, sanh), `mau_quan.py`, `rts_giao_dien.py`, `goc_nhin.py`, `chan_t35.py`, `rts_ro_ri.py`, `choi_chuot.py` 32/32, `rts_phong_thu.py`, `bat_bien.py`, `dung_doc.py`, `choi_sup.py` 28/28, `khop_hong.py`, `quan_di.py`, `quai_ket.py`, `rts_bac_nam.py`, `rts_ban_do.py`, `rts_tron_tran.py`. Hai mươi bài đạt ngay.
`rts_tron_tran.py` có hai mục lúc đạt lúc hỏng do chính bài thử: chọn chỗ thả Mưa Thép ở sát ranh giới đáp được (bản trước cũng vậy tại đúng điểm đó), và bấm phím 1 hai lần quá sát nhau nên game hiểu là đưa camera tới quân đoàn. Đã sửa bài thử.
Chưa chạy lại: người chơi giả đi hết 12 màn chiến dịch, bộ hiệu năng T01–T16.
