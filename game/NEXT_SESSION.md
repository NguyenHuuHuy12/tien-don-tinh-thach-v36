# Hướng dẫn tiếp tục ở phiên sau

## Mở và chạy
- Chơi: mở `index.html` bằng Chrome hoặc Edge bản mới (cần WebGL 2). Không cần máy chủ.
- Kiểm thử: chạy `node tools/build.mjs` một lần để tạo `kiem_thu.html` (gói chơi không kèm trang này), rồi mở nó. Bảng bên trái có tua nhanh, sang đợt, tới đợt bất kỳ, thắng, thua, thêm quặng, và đo FPS.
- Sửa mã trong `src/`, `css/`, `index.html`, `js/mat-dat.js`, rồi chạy `node tools/build.mjs`. Lệnh này ghép `js/game.js` và tạo lại `kiem_thu.html`.

## Tướng Bộ binh và ba loại SM (V60)
- Nội tại, Mưa Thép: `CMD_CFG.infantry` trong `src/config/commanders-config.js`; chữ trên thẻ và trong trận tự lấy theo số này. `squad.count` là số ATLAS (8 từ V60.1), phải chia hết cho `perPod` 4.
- Ba loại SM: máu ở `src/config/units-and-buildings.js`, hệ số sát thương ở `SM_K` (`src/units/sm-team.js`). `SM_K.atlas` áp cả cho ATLAS của Mưa Thép.
- Bài kiểm: `mua_thep.py`, `to_sm.py`.

## Cân bằng V59
- Số suất vẽ của từng loại: `qS` trong `src/render/instancing.js`; thiếu thì lô tự nới. Đổi giới hạn quân hay công trình thì chạy `tools/kiem_thu/ve_du_quan.py`.
- Giá công trình đọc qua `giaCT(loại, g)` (`src/app/cong-trinh.js`), đừng đọc thẳng `oe[t].cost`: Tướng Công trình còn 75%.
- Nhịp bắn công trình: `ctToc(g)` là hệ số nhanh, `ctNap(g, w, rof, dt)` đặt lại thời gian nạp và cộng phần lẻ của bước.
- Độ khó từng đợt: `DK_CFG` trong `src/config/do-kho.js` (máu quái, quặng), không áp lên chiến dịch.
- Báo tuyến sắp vỡ: ngưỡng ở `BT_CFG` trong `src/ui/bao-tuyen.js`; chỉ là giao diện, không đụng mô phỏng.
- Bài kiểm: `tools/kiem_thu/can_bang.py` (mọi con số V59, đọc trong game).

## Sĩ quan cầm cờ và Mưa Thép (V58)
- Luật cờ và tổ hộ vệ: `src/units/si-quan.js` (bảng `SQH`). `d.coK` là hệ số cờ của bước này; sát thương nhân trong `damage`, tốc độ bắn chia thời gian nạp. Sĩ quan không nằm trong `s.m` của tổ, `s.sqh` là mã sĩ quan.
- Mưa Thép: con số ở `CMD_CFG.infantry.active` (`src/config/commanders-config.js`), luật ở `src/app/commanders.js` (`RAIN_KH`, `rainPlan`, `cmdLanded`, `rainStep`). `d.rainK` = `statMultiplier` (1,1 từ V60) suốt đời, `d.rainProtU` = hết miễn sát thương lúc nào. `sqRain(d)` tách quân Mưa Thép khỏi quân mua khi ghép tổ và khi đếm giới hạn.
- Mẫu 3D: `data/nhan_vat/chinhUy.js`, `siQuan.js`, chuyển từ GLB bằng `tools/sieu_chien_binh/chuyen_glb.py`; số khớp với game ở `SQH_H` trong `src/render/si-quan-render.js`. Tệp GLB gốc và mã dựng: `si_quan/` trong tệp dự án.
- Pháo Binh: `src/render/phao-binh.js` tính dáng trong game; đoạn `walk`, `pack`, `fire` dựng sẵn trong `xe-moi.js` chỉ còn dùng cho ảnh thẻ, xác và lúc ở trong khoang.

- Chơi trọn trận theo từng tướng: `tools/kiem_thu/sau_tran.py` (`tay` qua nút thật, `may` gọi thẳng). Kết quả và số đo ở phần V58 của `docs/DANH_SACH_KIEM_THU.md`. Các đề xuất từ lần chơi thử đó đã vào game ở V59.

## Tướng Công trình (V57)
- Con số: `CMD_CFG.construction` trong `src/config/commanders-config.js`. Luật: `src/app/cong-trinh.js`; các chỗ khác chỉ gọi `ctK(g, "...")`, `ctMax(g, loại)`, `ctNhanh(g)`. Hình tia: `src/render/tia-render.js`.
- Giới hạn công trình đọc qua `ctMax`, đừng đọc thẳng `oe[t].max`.
- Nhà Máy Tên Lửa mua xong là có ngay nên không có gì để rút ngắn; nội tại nghiên cứu áp lên Viện Công Nghệ và Nhà Máy Quân Sự.

## Đọc trước khi chỉnh cân bằng (V56)
- Giá, máu, sát thương, chỗ quân: `src/config/units-and-buildings.js` (`cho` là số chỗ một người). Cỡ tổ: `src/config/squads-config.js`. T-35: `src/units/titan.js`. Tổ SM một loại: `SM_K` trong `src/units/sm-team.js`. Sức quái trận chung: `DD_CFG.quai` trong `src/core/dong-doi.js`.
- Số đo khi chọn các con số này nằm ở phần V56 của `docs/DANH_SACH_KIEM_THU.md`. Còn yếu so với giá, chưa có số mới: Pháo Công Thành, Typhon, Zephyr.
- Đổi luật trận thì tăng `PH_BAN` (`src/net/phong.js`), không thì hai bản khác luật vào chung phòng sẽ lệch máy.

## Kiểm lại sau khi sửa
```
python3 -I tools/kiem_thu/bat_bien.py  "$PWD/kiem_thu.html?an" 4 90          # chơi ngẫu nhiên, soát bất biến
python3 -I tools/kiem_thu/chay_hoi_quy.py                                     # sáu bộ kiểm hồi quy
python3 -I tools/kiem_thu/choi_chuong.py 2 1,2,3                              # người chơi giả chơi M07, M08, M09 (chương 1 thì thay 2 bằng 1)
python3 -I tools/kiem_thu/choi_giao_dien.py                                   # đi hết Chương 2 qua giao diện, chụp ảnh từng bước
python3 -I tools/kiem_thu/choi_chuot.py                                       # chơi bằng chuột, bàn phím, 32 mục
python3 -I tools/kiem_thu/choi_sup.py "$PWD/kiem_thu.html?an" anh             # Thử thách: thợ, nhà máy, xưởng Titan, phím 1 2 3
python3 -I tools/kiem_thu/giu_mo.py "$PWD/kiem_thu.html?an" anh               # chiếm mỏ, để mất, giành lại: thu nhập, kho, lời báo, bản đồ
python3 -I tools/kiem_thu/nguoi_choi_tt.py "$PWD/kiem_thu.html?an" 10 1 11,12,13        # người chơi giả đánh Thử thách, in từng đợt
python3 -I tools/kiem_thu/tuyen_quai.py                                       # đường đi thật của từng nhóm quái Chương 2
python3 -I tools/kiem_thu/hieu_nang.py "$PWD/kiem_thu.html?an" kq.json T01,T04 --khung 240
```
Chơi chung ba người (V52). Mạng thật là khả năng `room` của claude.ai, chỉ có khi trang được mở trên đó; các bài thử thay nó bằng `tools/kiem_thu/phong_gia.js` (ba thẻ trong một trình duyệt, đặt được độ trễ, mất gói, rút dây):
```
python3 tools/kiem_thu/chung_lech.py L01+L04 240 1 3         # ba người chơi giả bấm mọi lệnh ngẫu nhiên: ba máy có lệch nhau không (bản đồ, giây, hạt, tua)
python3 tools/kiem_thu/chung_mang.py L01+L04                 # mạng xấu: trễ, rớt 3 và 13 giây, lệch máy, tạm dừng, tải lại trang, chủ phòng rời, thua rồi chơi lại
python3 tools/kiem_thu/chung_chup.py L01+L04 200,420,650     # chụp trận, gửi, mở lại, chạy tiếp 15 giây: phải trùng từng số
python3 tools/kiem_thu/chung_hinh.py L01+L04                 # sảnh, bảng đồng đội, dấu màu, chọn quân, chỉ chỗ; ANH=<thư mục> để lấy ảnh
python3 tools/kiem_thu/xe_cho.py L01+L04                 # khu mỏ riêng và xe viện trợ: giao, quay về, bị phá, làm xe mới, mất nhà máy, người rời trận
python3 tools/kiem_thu/chung_do_kho.py 3 L01+L04 1,2,3 16 1.9   # người chơi giả chơi trận chung: số người, bản đồ, hạt, tới đợt, sức quái
node tools/ban_do_tt/thu_ghep.mjs tat                    # 72 cặp bản đồ ghép: cửa quái, mỏ, khu mỏ có đường tới căn cứ không
```
Sức của từng loại quân (V54):
```
python3 tools/kiem_thu/hoa_luc.py 5 xa_thu,ban_tia           # máu quái một toán hạ được trong 60 giây trước dòng quái của đợt 5; THU='{"xa_thu":{"dmg":44}}' để thử số khác
python3 tools/kiem_thu/tho_sua_ban.py                        # Thợ Sửa vừa vá vừa bắn; sát thương từng phát của bốn loại lính
LINH=1 python3 tools/kiem_thu/chung_do_kho.py 1 V05 1,2 14   # người chơi giả chỉ mua bốn loại lính đầu bảng
```
Thêm một thao tác làm đổi trận thì khai báo hàm đó trong `DD_LENH` (`src/core/dong-doi.js`) và cho `chung_bot.js` bấm nó. Đổi luật trận hoặc cách gửi thì tăng `PH_BAN` (`src/net/phong.js`). Khi ba máy lệch: `__td.chung.KB.nk` là nhật ký mạng, `KB.tk` là tổng kiểm từng mốc.

Chuyển động bắn và chém (V55) chỉ là hình, không được ghi vào con quân. Praetor: tư thế ở `SMD_THE`, thứ tự và nhịp đòn ở `SMD_CHUOI`, vệt kiếm ở `SMD_VET` (`src/render/sm-don.js`); ATLAS, Inferno: `SMD_BAN`. Lính: thế đứng và độ giật `GN_BAN`, `GN_CHEM` (`src/render/giap-nang.js`), nhát chém `LM_CHEM`, chỗ đầu nòng `LM_NONG` (`src/render/linh-moi.js`). Đổi tư thế ngắm của lính thì phải đo lại `LM_NONG`. Kiểm bằng `buoc_chan.py`, `giao_tranh.py`, rồi `so_ket_qua.py` với bản trước: phải trùng từng con số.

Bản đồ ghép (V53): mã là `L01+L04` (nửa tây lật gương + nửa đông), dựng lúc tải ở `src/world/ban-do-ghep.js`; chỗ đặt khu mỏ ở `BG_KHU`, chọn bằng `tools/ban_do_tt/khu_mo.mjs`. L08 có nhà ở giữa nên không ghép được. Số liệu khu mỏ ở `KHM`, xe viện trợ ở `VTX`, khoang lớn ở `KHG`. Sảnh nhớ cặp bản đồ ở `localStorage.tdtt_cap`.

Phương tiện mới (V49): `tools/xe_moi/`; vỏ Titan T-35: `tools/titan/thay_vo.py`. Phong cách giao tranh (V51): `GT_CFG` ở `src/units/giao-tranh-sim.js`, `GTV` ở `src/render/giao-tranh.js`.

Lính mới (V48): bốn bước nằm trong `tools/linh_moi/`, chạy lại khi đổi mô hình hoặc số đo:
```
python3 tools/linh_moi/tach_anh.py <thư mục GLB> <thư mục ảnh>           # lấy ảnh kết cấu ra khỏi GLB
python3 tools/linh_moi/dung.py     <thư mục GLB> <thư mục json>          # gắn khớp (gan_xuong.py), đặt vũ khí; số đo ở so_do.py
node    tools/linh_moi/dem.mjs     <json> <ảnh> data/nhan_vat/linh.js <node_modules có meshoptimizer 1.3, sharp>
```
Tên GLB: `<loại>_n.glb` là người, `<loại>_v.glb` là vũ khí (xa_thu, ban_tia, ong_phong, phao_thu, cong_binh; ban_tia dùng người của xa_thu). Bản gốc là năm ZIP chủ dự án gửi 26/12 (`xa_thu.zip`, `ban_tia.zip`, `chong_tang.zip`, `tho_sua.zip`, `phao_thu_nang.zip`).
Tư thế mốc ở `LM_THE`, động tác ở `LM_CLIP`, đầu nòng ở `LM_NONG`, đều trong `src/render/linh-moi.js`. Đổi tư thế ngắm thì đo lại `LM_NONG`.

Bài thử của dáng đi giáp nặng (V47):
```
python3 -I tools/kiem_thu/buoc_chan.py                   # bàn chân không trượt, khớp không rời, thân không giật, không đụng trận đấu, chi phí CPU
```
Chỉnh cảm giác ở hai bảng đầu các phần của `src/render/giap-nang.js`: `GN` (lính, Pháo Thủ Nặng) và `GN_SM` (Tổ Hợp SM). `ld` là độ đổ người, `cr` là độ chùng gối, `nang` là khối lượng, `vai` là độ lắc vai, `chay` là ngưỡng chuyển từ bước sang chạy. Động tác tay súng của lính nằm ở `LM_CLIP` trong `src/render/linh-moi.js`.

Bài thử của thả đủ tổ và thẻ chỉ có lợi (V46):
```
python3 -I tools/kiem_thu/tha_du_to.py luat              # giá, số người, giới hạn 200, ba thẻ, mở bản lưu V45
python3 -I tools/kiem_thu/tha_du_to.py rts               # nút thả quân và bảng thẻ bằng chuột; thêm co_dien (Cổ điển)
```
Số người một lần thả nằm ở `squad` và giá ở `cost` trong `src/config/units-and-buildings.js`; `squad` phải bằng `SQ_CAP` trong `squads-config.js`. `val` là giá trị một người theo giá cũ, dùng cho sát thương khoang đáp và cách bầy quái lượng sức: đổi giá thì đừng đổi `val`.

Bài thử của tường và Lô Cốt (V45):
```
python3 -I tools/kiem_thu/tuong_mo_phong.py V05          # luật tường, Lô Cốt, sửa chữa, mốc lưu; dùng V05, L03 hoặc L08
python3 -I tools/kiem_thu/tuong_mo_phong.py ket V01,L05  # chắn tường rồi thả quái: có con nào đứng ì không
python3 -I tools/kiem_thu/tuong_giao_dien.py rts         # vạch tường, thẻ, Lô Cốt bằng chuột và phím; thêm cu (Cổ điển), cham (cảm ứng)
python3 -I tools/kiem_thu/nguoi_choi_tt.py "$PWD/kiem_thu.html?an" 10 1 7 0 infantry V05 tuong   # người chơi giả có xây tường
```

Bài thử của 20 bản đồ Thử thách (V44):
```
python3 -I tools/kiem_thu/tt_sanh.py anh                 # chọn bản đồ bằng chuột, ngẫu nhiên, lưu, mở lại, Phòng thử, điện thoại
python3 -I tools/kiem_thu/tt_duong.py V01,L05 8          # quái ra từng cửa, tới nơi, kẹt, phục kích; không có quân
python3 -I tools/kiem_thu/tt_boss.py V01,L05             # từng Boss, quái đặc biệt đi từ từng cửa về căn cứ
python3 -I tools/kiem_thu/nguoi_choi_tt.py "$PWD/kiem_thu.html?an" 10 1 7 0 infantry V01,L05     # người chơi giả
BANDO=V04 python3 -I tools/kiem_thu/bat_bien.py "$PWD/kiem_thu.html?an" 2 50                     # soát bất biến trên một bản đồ
```
Sửa hình dạng bản đồ: sửa `tools/ban_do_tt/thiet_ke_*/ban_do.py`, chạy bộ thiết kế, rồi `xuat_game.py` và `gom.py` (đọc đầu mỗi tệp). Chỉnh độ khó của phần ra quân: hằng `TTQ` trong `src/swarm/arena-waves.js`.

Bài thử của bố cục RTS (V37–V41), mỗi bài chạy riêng khoảng 1–3 phút:
```
python3 -I tools/kiem_thu/rts_tron_tran.py    # đường của người chơi mới: sảnh, đổi bố cục, tải lại, Boss, thua, chơi lại, phòng thử, chiến dịch
python3 -I tools/kiem_thu/rts_bac_nam.py      # tình huống nghiệm thu chính
python3 -I tools/kiem_thu/rts_phong_thu.py    # tình huống Bắc – Nam một phút ở Phòng thử
python3 -I tools/kiem_thu/rts_giao_dien.py    # chuột, phím, quân đoàn, Esc, kéo phải
python3 -I tools/kiem_thu/rts_lenh.py         # mười lệnh, sáu đội hình qua khe, 200 quân
python3 -I tools/kiem_thu/rts_mat_tran.py     # điểm nguy cơ, chưa rõ, mặt trận của 12 màn
python3 -I tools/kiem_thu/rts_ban_do.py       # bản đồ nhỏ, bản đồ chiến thuật, không lộ quái
python3 -I tools/kiem_thu/rts_xay.py          # bảng tuyển, đặt lặp, mẫu công trình
python3 -I tools/kiem_thu/rts_hau_can.py      # biên chế, hàng đợi, 199 và 200 quân, dự trữ
python3 -I tools/kiem_thu/rts_toc_do.py       # 0×, 0,5×, 1×, 2×, kế hoạch lúc dừng
python3 -I tools/kiem_thu/rts_phan_cong.py    # phá ổ, đợt sau, chỉ huy chết, cửa hầm
python3 -I tools/kiem_thu/rts_co_man.py       # nút không tràn mép ở bốn cỡ cửa sổ
python3 -I tools/kiem_thu/rts_chu.py          # sổ tay, câu chỉ dẫn theo phím đang gán
python3 -I tools/kiem_thu/mat_hinh.py "$PWD/kiem_thu.html" anh tt   # mất kết nối card đồ họa; tt, titan, cu, chet, cd, cd2, cam, lap, sanh, moc, luu
python3 -I tools/kiem_thu/goc_nhin.py         # góc phối cảnh và góc thẳng: chiếu, bấm, kéo khung, lăn chuột, kéo bản đồ
python3 -I tools/kiem_thu/chan_t35.py         # chân T-35: trượt, nhảy khớp, tốc độ xoay; hồi chiêu F ở trận và Phòng thử
python3 -I tools/kiem_thu/mau_quan.py         # bốn màu quân, đổi giữa trận
python3 -I tools/kiem_thu/dung_doc.py         # quân, quái nghiêng theo dốc, chân chạm đất, màu đỉnh cao điểm và đường dốc
python3 -I tools/kiem_thu/khop_hong.py        # khớp T-35, T-36 không có NaN sau mọi chiêu
python3 -I tools/kiem_thu/nen_tinh.py         # camera đứng yên: lớp nền tĩnh trùng với vẽ thẳng (hố đạn, rung, vỡ đá, phóng, đổi cửa sổ)
python3 -I tools/kiem_thu/loi_dat.py          # quân đi qua lối đất hai chiều, mặt vẽ có vực hai bên
python3 -I tools/kiem_thu/moc_luu.py so       # mốc lưu mở lại đúng từng con số
python3 -I tools/kiem_thu/to_doi.py           # tổ đội, cấp, tự rút, AI, thẻ chọn, mở bản lưu V42.5; thêm 1…5 để chạy từng khối
python3 -I tools/kiem_thu/rts_ro_ri.py        # 8 trận liên tiếp: trình nghe sự kiện, nút DOM, bộ nhớ
python3 -I tools/kiem_thu/do_thao_tac.py rts  # đếm thao tác chi viện Nam; co_dien để đếm bố cục cũ
python3 -I tools/kiem_thu/rts_tai_nang.py <kiem_thu.html của bản cũ> T03,T05 4 60   # tải khi mở bản đồ, chuyển quân đoàn liên tục
python3 -I tools/kiem_thu/do_giao_dien.py     # đo phần chiến trường bị che, chụp ảnh
```
`choi_chuot.py`, `choi_sup.py`, `tap_su.py`, `giu_mo.py` mặc định mở bố cục Cổ điển vì bấm theo bộ phím cũ; `BOCUC=rts` để đổi.
Đừng dùng `add_init_script` để đặt `localStorage` trong bài có tải lại trang trên `file://`: Chromium của Playwright làm mất bản ghi (mục C của `BUG_REPORT.md`).

Khi tối ưu mã mô phỏng, chạy `so_ket_qua.py` để so từng con số của trận với bản trước; khi tối ưu phần vẽ, chạy `so_anh.py` để so từng điểm ảnh.

Cần Python 3 và Playwright (`pip install playwright`, `playwright install chromium`). Máy 8 GB RAM chỉ nên chạy một trình duyệt kiểm thử mỗi lúc.

## Việc nên làm tiếp
Xem mục “Còn lại” trong `PROGRESS.md` và `BUG_REPORT.md`.

## Quyết định kỹ thuật cần nhớ
- **Tường** (V45): tường nằm ở `g.tg`, không ở `g.works`, và không đổi lưới đi lại `map.grids`, nên quân ta không bao giờ bị nhốt. Quái biết có tường nhờ hai chỗ: bảng đường của bầy nhân giá ô có tường (`tgExtra`), và bước đi bị chặn ở `tgStep`. Mã nào dùng đường thẳng cho quái (`map.line`) thì phải hỏi thêm `tgCross`. Thêm đoạn hoặc mất đoạn thì gọi `tgCount()` để bảng đường tính lại.
- **Người trong Lô Cốt** (V45): `d.lc` khác 0 là đang ở trong, không có mặt trong `dhash`. Vòng lặp nào quét thẳng `g.defs` để gây sát thương hay chọn mục tiêu cho quái thì phải bỏ qua `d.lc`.
- **Tổ đội, cấp, tự rút, thẻ** (V43): số liệu ở `src/config/squads-config.js`; mô phỏng ở `src/command/squads.js`, `src/command/cards.js`, `src/units/branch-ai.js`; giao diện ở `src/ui/squads-ui.js`, `src/ui/cards-ui.js`. `g.sqs` và `g.card` là dữ liệu trơn để mốc lưu cất được. Muốn biết ai cùng tổ thì gọi `sqMates`, `sqWhole`, đừng đọc `s.m` (nửa giây mới dựng lại).
- **Lệnh do máy tự ra** phải nằm giữa `SQ_AI = 1` và `SQ_AI = 0`. Ngoài đoạn đó, mọi `issue`, `order`, `rtsBegin` đều coi là lệnh người chơi và hủy việc tự ghép, tự rút.
- **Bản lưu** từ V43 có `mod: 43`. Bản không có `mod` đi qua `cpOld` (trên bản chép) để đổi `khien` thành `xe_tang`. Đổi trường của tổ đội sau này thì tăng `CP_MOD` và thêm bước đổi.
- **`src/swarm/`** theo `docs/dac_ta_ai/HOC_THUYET_V4.md`. Khi hai tổ gộp xong, `squads.js` gọi `swMerge(g, x, z)`.
- **Không được giảm chất lượng hình để lấy tốc độ** (yêu cầu của chủ dự án, 24/12). Mặc định `HINH_NHE = false`: không hạ độ phân giải, không tắt quầng sáng, không đổi quái thành ảnh theo FPS. Mọi tối ưu phần vẽ phải qua `so_anh.py` và không lệch điểm ảnh nào nhìn ra được.
- **Mô hình rút gọn** (`src/render/joint-batch.js`): từ V42.4 dùng cả ở chế độ đẹp nhất, nhưng chỉ khi sai số dưới 0,6 điểm ảnh tính ở mép gần màn hình nhất (`LOD_PX`). Phóng gần thì vẽ đủ lưới gốc.
- **Lối đất và vực dung nham** (`khoet()` ở `js/mat-dat.js`): chỉ hạ độ cao vẽ (`D.B`), không đụng độ cao mô phỏng. `D.sau(x,z)` và `vucHinh(x,z)` cho biết mặt vẽ thấp hơn mặt mô phỏng bao nhiêu; thứ gì đặt lên đất ở mép vực (vết cháy, xác bay) phải cộng số đó. Kênh đỏ của `D.rgba` là độ cao mặt dung nham (ô dung nham) hoặc độ đậm của đường đất (ô khác).
- **Viền** quân, nhà, quái: thân đặc ghi `alpha = 0` vào ảnh cảnh (`thanDau`, `THAN`) để bước trộn cuối không tô viền lên thân. Vật liệu mới của thân phải đi qua `jointMat` hoặc gọi `thanDau`. Vật trong suốt để nguyên.
- Thêm hoặc sửa mô hình thì chạy lại `tools/toi_uu/bo_khuat.py` (tam giác khuất, khoảng 15 phút) và `tools/toi_uu/tao_lod.py` (bản rút gọn cho chế độ nhẹ máy). Quên thì game tự vẽ đủ lưới gốc, không sai hình.
- **Góc nhìn** (`src/render/camera-rig.js`): `GOC.on` là phối cảnh. `vt.zoom` vẫn là số điểm ảnh của một ô tại tâm màn hình; ở chỗ khác phải nhân `k` mà `toScreenK` trả thêm. Lớp phủ nào vẽ bán kính ra màn hình thì dùng `toScreenK`, còn lại dùng `toScreen`. Khung đất đang thấy lấy từ `bounds()` hoặc `viewQuad()`, đừng tự tính bằng `vt.w / vt.zoom`.
- **Mặt đất chi tiết** (`js/mat-dat-net.js`, `data/ban_do/vatlieu.js`) chỉ chạy ở góc phối cảnh. Góc thẳng vẫn dùng mặt đất tính sẵn của `js/mat-dat.js`, không đổi. Số liệu đỉnh của mỗi mảnh 100 × 100 ô được tính theo dải, mỗi khung khoảng 5 mili giây (`QUOTA`); khung đầu trận thì tính đủ một lượt.
  Đất bằng có ảnh tính sẵn (`self.san` ở `mat-dat.js`, `bake` và `song` ở `mat-dat-net.js`, hạn 92 MB); mảnh chưa có ảnh thì tính trực tiếp, hình như nhau. Sửa phần tĩnh của shader `FRAG` thì ảnh tự theo vì dùng chung mã (`#ifdef BAKE`); thêm thứ gì chạy theo thời gian hoặc theo camera thì phải nằm trong ô “sống” (`song`). So hai cách bằng `ground.debugLive(true)`; `goc_nhin.py` có bài này.
- **Lớp nền tĩnh** (`src/render/nen-tinh.js`, V42.5): camera đứng yên từ khung thứ ba thì đất, đá, vật cảnh vẽ một lần vào khung khử răng cưa rồi chép lại mỗi khung (màu, chiều sâu, độ tối nếu bị che nắng). `groupSong` (dung nham, axit, bùn) vẫn vẽ mỗi khung. Thứ gì mới làm đổi hình của phần đứng yên phải gọi `ground.vatDoi(x,z,r)` hoặc tăng `ground.ver`, nếu không hình cũ còn nguyên cho tới khi kéo camera. Thêm vật đứng yên thì đặt vào `sceneView`. Tắt để so: `NEN.on = false`. Card không chép được chiều sâu thì `vt.nen.hong` bật và game vẽ thẳng như trước.
- **Bóng của vật đứng yên** nằm trong ảnh đất (`bongDa`) và trong `sunDa`; `sunMap` chỉ còn quân, quái, nhà.
- **Đá tự nhiên và phế tích là hai chương trình tô riêng** (`XAY`): trên Windows, ảnh đọc trong lệnh `if` vẫn bị đọc ở mọi điểm ảnh.
- **Bóng đổ** (`src/render/sun-cast.js`): một ảnh 2048 × 2048 ghi (độ cao + 64) của vật gần mặt trời nhất, 0 là trống, vẽ lại mỗi khung; tầng ảnh thô (`sunLo`) cho biết quanh một điểm có vật nào đổ bóng không để khỏi dò. Loại vật mới muốn có bóng thì phải nằm trong lô vẽ của `instancing.js` hoặc gọi `sunAdd`.
- **Chân T-35** (`src/units/titan-gait.js`): điểm đặt chân nằm trong mô phỏng (`d.tt.gait`), hình chỉ đọc lại. Đừng phát clip đi bộ cho khớp chân.
- **Mất kết nối card đồ họa** (`src/app/context-guard.js`): `GLM.on` chặn vòng lặp chính. Thứ gì chỉ có trên card (vẽ vào `WebGLRenderTarget`, ảnh đã đóng `ImageBitmap`, ảnh gửi từng phần) phải tự dựng lại trong `Gf.prototype.revive` (ảnh đất tính sẵn: `ground.matCard()`); thứ có bản trong RAM thì three.js tự gửi lại. Thêm một thứ như vậy thì chạy `mat_hinh.py tt` và `titan`.
- Ảnh 4096 của Titan ngủ ở bản 1024, `bigWake` nạp bản gốc khi có Titan, `bigRest` trả về sau 20 giây không còn con nào (`src/units/glb-util.js`). Đừng nạp sẵn ảnh to vào card lúc ở sảnh.
- Thử thách tự lưu ở đầu mỗi đợt (`freeFrame`, mã lưu `thu_thach`), chiến dịch lưu ở mốc của màn. Trận cất lúc mất hình của chiến dịch dùng mã riêng `noi`, giữ tới mốc kế tiếp hoặc lúc thắng màn (`cpNoi`, `campCp`).
- Mọi tệp trong `src/` dùng chung một phạm vi, thứ tự ở `src/manifest.json`. Nhiều tên là tên rút gọn; bảng tra ở `docs/CAU_TRUC_MA_NGUON.md`.
- **Bố cục RTS**: `RU.on` là bố cục đang chọn, `RU.live` là đang chơi trận thật bằng RTS (sân tập, phòng trình diễn dùng Cổ điển). Tệp giao diện cũ chỉ thêm một câu hỏi `RU.live`; phần mới nằm ở `src/ui/rts-*.js`, `src/input/rts-*.js`, `css/rts.css`.
- Mọi lệnh của RTS đi qua `Ki.issue()` (`src/command/orders.js`). Giao diện không tự đổi vị trí quân hay tự trừ tài nguyên. Lúc 0× lệnh vào `PLAN`, chạy tiếp mới gọi `issue()`.
- `g.rts`, `g.fr`, `g.lg` phải là dữ liệu thường (không hàm, không đối tượng trận) để mốc lưu chép được.
- Không có lệnh RTS nào thì mô phỏng chạy y như bản trước: `so_ket_qua.py` so bốn trận, trùng từng con số.
- Quái đặc biệt ở Thử thách: `RTS_COUNTER.sp` (10) và `localStorage["tdtt_dacbiet"] = "5"` để về luật cũ. Bài thử gọi thẳng `new Ki` thì vẫn là đợt 5.
- Máy không có card đồ họa vẽ một khung mất khoảng một giây. Bài thử dài nên chặn `view.draw` rồi chỉ vẽ khung cuối.
- **Siêu Căn Cứ**: cỡ căn cứ của trận nằm ở biến `kn` (36; Chiến dịch 12; sân tập 20). Luật nào cần khoảng cách tới căn cứ thì tính theo `kn`, đừng viết số thẳng. `g.bases` chỉ còn một phần tử; đừng giả định có ba. Từ tối 24/12 căn cứ không dời nữa; `fieldSpan()` trả về dải x của chiến trường Thử thách, camera và bản đồ đều theo nó.
- Thu nhập căn cứ = `digK` (`src/core/super-base.js`): phần tự làm `MNK.auto` cộng `MNK.vein` khi đủ `MNK.start` (9) thợ khoan quanh căn cứ; mỏ phụ theo `mineOut` (`MNK.site` cho mỗi thợ). Kho ở mỏ: `MSK.kho` giây sản lượng, bị trừ khi mất mỏ (`msStep` ở `src/units/mine-site.js`). Muốn chỉnh độ khó thì chỉnh bảng `MNK` (`src/units/miner.js`), giá và thời gian ở `config/units-and-buildings.js`, tỉ lệ đi săn ở `huntPlan` (`src/swarm/hunt.js`).
- Nhà có người bước ra: thêm một dòng vào bảng `DOOR` (`src/units/door.js`) với đúng vị trí cửa và độ dài lối ra theo mô hình, rồi thêm vào `LEVEL` (`src/units/titan-yard.js`) nếu cần san nền.
- Titan chỉ ra đời ở `nha_titan`; `canDrop('titan')` luôn sai ngoài Phòng thử.
- Chương 2 có thế giới riêng. `campWorld(1)` phải được gọi trước mọi chế độ khác ngoài Chương 2; đã gọi ở `qy`, `Xy`, `$y`, `Yy`.
- Đích riêng của quái có số từ 40 trở lên (0–2 là căn cứ). Đích không có công trình thì không bao giờ là “trong tầm” (`hs` ở `damage-and-effects.js`, `stepMons`).
- Quái, quân, đạn được tạo qua `mkMon`, `mkDef`, `mkShell` (`src/core/unit-shape.js`). Thêm thuộc tính mới thì ghi tên vào lớp tương ứng; không dùng `delete` trên chúng, gán `void 0`. Quên thì game vẫn đúng, chỉ chậm hơn.
- Vật thể mới thêm vào cảnh phải có mặt trước khi `vt.warm()` chạy (lúc ở sảnh), nếu không lần đầu nó hiện ra sẽ khựng để biên dịch.
- Luật chơi chạy 30 bước mỗi giây; hình được nội suy (`ipMark`, `ipIn`, `ipOut` ở `main-loop.js`). Mã vẽ không được đổi trạng thái mô phỏng.
- Sát thương không phải là số bị chặn và ghi lỗi ra bảng điều khiển. Thấy dòng “Sát thương không hợp lệ” thì tìm hệ số trống, đừng tắt dòng báo.
- Tiến trình chiến dịch ở `localStorage["tdtt_camp"]` = `{won, know}`. Thêm trường mới thì giữ nguyên hai trường này.
- Bản đồ Chương 2 sinh từ `tools/ban_do_c2`. Sửa xong chạy `tao_ban_do.py <thư mục tạm> --goi`, `node tools/build.mjs`, rồi `ve_anh.py <thư mục tạm>`.
