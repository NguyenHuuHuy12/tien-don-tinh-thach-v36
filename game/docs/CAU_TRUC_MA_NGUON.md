# Bản đồ mã nguồn (src/)

Tài liệu này liệt kê từng file trong `src/`, theo đúng thứ tự ghép trong `src/manifest.json`.

> **Lưu ý quan trọng.** Mã game gốc là bản đã nén (minify) nên tên hàm, tên biến là tên rút gọn (ví dụ `Ki`, `Gf`, `Nt`, `xt`). Mình chỉ có thể chia đúng chỗ ranh giới câu lệnh, không thể đổi tên biến một cách an toàn. Mô tả từng file dưới đây được viết dựa trên đọc nội dung mã và có thể chưa đúng 100% ở các chi tiết nhỏ. Nếu bạn thấy mô tả nào sai thì cứ sửa trực tiếp trong tài liệu này.

## Các lớp và hàm chính (tên rút gọn)

| Tên trong mã | Là gì | File |
|---|---|---|
| `Ki` | Lớp mô phỏng trận đấu (đợt quái, tài nguyên, căn cứ, quân, công trình) | `core/game-simulation.js` |
| `Gf` | Lớp dựng hình chính (renderer, cảnh, camera, sương mù) | `render/renderer.js` |
| `Wf` | Lớp âm thanh (Web Audio) | `audio/sound.js` |
| `SWD`, `swPick`, `swBuild`... | Bộ não bầy quái (chấm điểm, chọn loài, chia quân) | `swarm/swarm-planner.js` |
| `wx`, `Sx`, `Ex` | Móc nối bầy quái vào vòng lặp quái | `swarm/swarm-runtime.js` |
| `ee`, `oe` | Bảng thông số quân và công trình | `config/units-and-buildings.js` |
| `Nt` | Bảng thông số quái (dùng khắp nơi), được bổ sung thêm từ bảng `cx` bằng `Object.assign(Nt, cx)` | `config/units-and-buildings.js` (khai báo), `combat/damage-and-effects.js` (bảng `cx`) |
| `xt`, `Hi`, `wn` | Lấy phần tử DOM theo id | `ui/dom-and-loading.js`, `ui/panels.js`, `demo/boss-gallery.js` |
| `A5` | Hàm vòng lặp `requestAnimationFrame` | `app/main-loop.js` |

## Danh sách file

### Thư viện bên thứ ba (`vendor/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `three.r160.min.js` | Thư viện Three.js r160 (bản rút gọn, đã nén) và hàm phụ trợ của bộ đóng gói. KHÔNG sửa tay. | 655 KB |

### Mô hình và kết cấu (`assets/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `art-loader.js` | Nạp mô hình 3D và kết cấu từ window.__ART (dữ liệu trong thư mục data/), tạo vật liệu. | 3 KB |

### Thế giới, địa hình (`world/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `terrain-grid.js` | Các loại địa hình, lưới độ cao, hàm dựng lưới bản đồ. | 21 KB |

### Chiến đấu (`combat/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `damage-and-effects.js` | Chỉ số quái, hiệu ứng trạng thái (choáng, chậm, rỉ sét...), chọn mục tiêu, sát thương, đạn, vùng nguy hiểm, hầm Địa Long. | 14 KB |
| `special-skills.js` | Chiêu thức Boss và quái đặc biệt (bảng Mw), lịch hành động của chỉ huy và ý định chiến thuật. | 24 KB |

### Bầy quái và chỉ huy (`swarm/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `swarm-planner.js` | Bộ não bầy quái: bảng SWD, chấm điểm, chọn chủng loài, chia quân số, ủy quyền giữa các chỉ huy. | 36 KB |
| `swarm-runtime.js` | Chạy bầy quái trong trận: ghi nhận trúng đòn, tiếp quản chỉ huy, kế hoạch đợt, lệnh, điều hướng, móc nối wx/Sx/Ex. | 24 KB |

### Đơn vị đặc thù (`units/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `glb-util.js` | Đọc GLB dùng chung (tách JSON và khối nhị phân, đọc accessor), giải nén base64 + gzip, dựng vật liệu và cảnh có xương kèm clip hoạt ảnh (glbScene). Ghép ngay sau `swarm/swarm-planner.js`. | 2 KB |
| `cong-thanh.js` | Pháo Công Thành: hằng số, nạp mô hình từ `data/nhan_vat/congThanh.js` (window.__CT), tạo bản mô hình cho mỗi xe. Ghép ngay sau `units/glb-util.js`. | 5 KB |
| `cong-thanh-sim.js` | Pháo Công Thành: mô phỏng (gắn vào `Ki`): tìm kẻ địch xa nhất, tích năng, bắn tia xuyên thẳng. Ghép sau `core/game-simulation.js`. | 3 KB |
| `cong-thanh-render.js` | Pháo Công Thành: dựng hình (gắn vào `Gf`): xoay tháp, giật nòng, quầng tích năng, tia năng lượng, ảnh thẻ quân. Ghép sau `render/renderer.js`. | 6 KB |
| `praetor.js` | SM-03 Praetor: hằng số 4 kỹ năng (bảng PRK), nạp mô hình có xương và 6 hoạt ảnh từ `data/nhan_vat/praetor.js` (window.__PR). | 3 KB |
| `praetor-sim.js` | Praetor: mô phỏng (gắn vào `Ki`): tự chọn kỹ năng A/S/D/F, đòn thường, giảm sát thương phía trước, khiên chặn đòn bắn của quái. | 13 KB |
| `praetor-render.js` | Praetor: dựng hình (gắn vào `Gf`): chọn và chuyển hoạt ảnh, khiên phát sáng, tường chắn lục giác, vệt kiếm, ảnh thẻ quân. | 9 KB |
| `inferno.js` | SM-02 Inferno: thông số 4 tuyệt chiêu (bảng INFK, theo Skills.json), nạp mô hình từ `data/nhan_vat/inferno.js` (window.__INF), ghi bảng vị trí và hướng hai đầu nòng theo từng khung. | 4 KB |
| `inferno-sim.js` | Inferno: mô phỏng (gắn vào `Ki`): nhịp sát thương 0,1 giây theo hình nón lửa của từng nòng, thiêu đốt, làm chậm, khựng, giảm giáp, tự chọn chiêu. | 10 KB |
| `inferno-render.js` | Inferno: dựng hình (gắn vào `Gf`): chọn clip có lửa, chuyển động tác, lửa và tàn lửa dọc hình nón, ảnh thẻ quân. | 6 KB |
| `atlas.js` | SM-01 ATLAS: thông số 4 kỹ năng (bảng ATK), nạp mô hình từ `data/nhan_vat/atlas.js` (window.__ATL). | 3 KB |
| `sm-team.js` | Tổ Hợp SM: một thẻ thả cả Praetor, Inferno, ATLAS; đội luôn đi chung: lệnh cho bất kỳ ai thành lệnh cho cả đội, ô đội hình theo 4 thế (hành quân, giao chiến, vòng tròn, rút lui), người dẫn chậm lại chờ đồng đội (`smSlot`, `smKeep`, `smRedirect`, `smPace`). | 6 KB |
| `si-quan.js` | Hai sĩ quan cầm cờ: cờ lệnh, tổ hộ vệ, giới hạn mua. | |
| `sm-brain.js` | Bộ não Tổ Hợp SM: dẫn đường quanh đá/đồi/công trình (`smGo`, `smChase`, bỏ mục tiêu không tới được), nhìn chung chiến trường, chọn thế trận và chia vai (`smBrain`, `smPost`), tín hiệu phối hợp stun/pha/gom/nap, kiểm tra đường bắn (`smLos`). | 9 KB |
| `atlas-sim.js` | ATLAS: mô phỏng (gắn vào `Ki`): đột kích bắn 9 phát, bật lùi xung kích, lựu đạn, tia Xuyên Tuyến, bắn thường cả quái bay. | 11 KB |
| `atlas-render.js` | ATLAS: dựng hình, hiệu ứng đạn plasma, lựu đạn, tia; ảnh thẻ ghép Tổ Hợp SM. | 9 KB |

### Hệ thống phụ (`systems/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `weather.js` | Thời tiết: bảng thiên tai (mưa axit, sương mù, bão điện từ...) và lớp xử lý thời tiết. | 14 KB |

### Bảng thông số (`config/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `upgrades-research.js` | Bảng nâng cấp toàn quân, hậu cần và 30 đề tài nghiên cứu. | 5 KB |
| `units-and-buildings.js` | Thông số quân và công trình (giá, tầm nhìn, sát thương), kích cỡ, tốc độ thu quặng (`Dx`), tiền tố giá. | 11 KB |

### Lõi mô phỏng (`core/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `constants-and-spatial-hash.js` | Hằng số chung và lưới băm không gian Tf. | 1 KB |
| `unit-shape.js` | Hình dạng dữ liệu chung của quái (`MonU`), quân (`DefU`), đạn (`ShellU`) và ba hàm tạo `mkMon`, `mkDef`, `mkShell`. Thêm thuộc tính mới cho chúng thì ghi tên vào đây. | 9 KB |
| `game-simulation.js` | LỚP MÔ PHỎNG CHÍNH (Ki): trận đấu, đợt quái, tài nguyên, căn cứ, quân, công trình, thiên tai, rải thảm, pháo kích... | 144 KB |
| `angle-helpers.js` | Hàm góc nhỏ (chuẩn hóa góc, xoay dần). | 0 KB |

### Dựng hình (WebGL) (`render/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `geometry-merge.js` | Gộp hình học (BufferGeometry). | 5 KB |
| `convex-hull.js` | Bao lồi và hình học liên quan (từ Three.js addons), dùng cho khối đá. | 14 KB |
| `canvas-textures-and-post.js` | Kết cấu vẽ bằng canvas, lớp hạt, bộ xử lý hậu kỳ (Nf). | 23 KB |
| `terrain-ground.js` | Dựng mặt đất, dải đá, nền bản đồ. | 23 KB |
| `violet-texture-data.js` | DỮ LIỆU: kết cấu tím (chuỗi base64 rất dài, ~1,4 MB). Đừng mở bằng trình soạn thảo thường. | 1.3 MB |
| `terrain-fog-shaders.js` | Shader sương mù chiến tranh, bản đồ tầm nhìn, hàm phụ. | 12 KB |
| `tonemap-materials.js` | Tông màu ACES và vật liệu chung. | 2 KB |
| `instancing.js` | Vẽ hàng loạt (instancing) cho quân, quái, công trình. | 14 KB |
| `renderer.js` | BỘ DỰNG HÌNH CHÍNH (Gf): renderer WebGL, cảnh, camera, sương mù, hiệu ứng, chuyển tọa độ màn hình. | 99 KB |

### Dựng mô hình bằng mã (`models/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `unit-models.js` | Dựng mô hình quân bạn và công trình bằng mã (khung xương, khớp). | 152 KB |
| `hive-kit.js` | Cấu hình và bộ dựng khung xương cho quái (HiveConfig, d22Palette, HiveKit). | 62 KB |
| `monster-models.js` | Hàm dựng mô hình quái (Kx). | 117 KB |
| `hive-motion.js` | Chuyển động bầy quái: phân tán, bước đi, pha trộn khung xương. | 5 KB |

### Hiệu ứng hình ảnh (`fx/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `combat-effects.js` | Hiệu ứng chiến đấu: nổ, khói, vết cháy, tia, vết bẩn, hiệu ứng chiêu đặc biệt. | 20 KB |
| `skill-effects.js` | Hệ thống kỹ năng: hào quang, vòng tròn, trình diễn chiêu của quân và quái. | 14 KB |
| `landing-pods.js` | Khoang đổ bộ: rơi, nổ, thả quân, tia sét, vết cháy. | 24 KB |
| `particle-textures-and-shaders.js` | Kết cấu hạt sinh bằng mã và shader hạt. | 29 KB |

### Cài đặt (`settings/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `calm-mode.js` | Chế độ dịu mắt (tắt chớp sáng, rung màn hình), lưu bằng localStorage. | 1 KB |

### Âm thanh (`audio/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `sound.js` | Âm thanh (Web Audio): tiếng súng, nổ, giọng, môi trường. | 21 KB |

### Phòng trình diễn (`demo/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `boss-gallery.js` | Phòng trình diễn Boss và đơn vị đặc biệt: dữ liệu mô tả, lớp trình diễn, cảnh dựng sẵn. | 25 KB |
| `effects-demo-scenes.js` | Các cảnh của Phòng thử hiệu ứng (cháy nổ, di chuyển, pháo bắn). | 11 KB |

### Hướng dẫn tân thủ (`tutorial/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `coach-art.js` | Đội trưởng Lam: hình SVG nhân vật hướng dẫn. | 28 KB |
| `tutorial-lessons.js` | Hướng dẫn tân thủ: các bài học, điều kiện hoàn thành, sân tập. | 50 KB |

### Giao diện (`ui/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `panels.js` | Dựng phần tử DOM và bảng nâng cấp (Vy). | 18 KB |
| `dom-and-loading.js` | Hàm DOM, thông báo nổi, nạp dữ liệu ban đầu. | 4 KB |
| `start-screen.js` | Màn hình vào game: chọn thời lượng (nhớ lựa chọn), nút VÀO TRẬN, bảng Cài đặt và Sổ tay, toàn màn hình. Tranh nền ở `assets/giao_dien/`. | 2 KB |
| `js/intro.js` (viết tay, không ghép vào game.js) | Phát phim mở đầu `assets/phim/mo_dau.mp4` (102,8 giây, 5,4 MB) trong lúc tải dữ liệu; nạp trước các file dữ liệu lớn. Bỏ qua bằng nút hoặc Esc / Enter / cách. Bản dựng truyện tranh chuyển động và kịch bản ở `tools/phim_mo_dau/`. | 3 KB |
| `hud.js` | Giao diện trong trận: thanh tài nguyên, tab, danh sách căn cứ, thông tin chọn, gợi ý, rải thảm, gói căn cứ. | 20 KB |
| `campaign-ui.js` | Giao diện chiến dịch: thẻ chương, danh sách màn, cảnh hội thoại, thẻ nhiệm vụ, bảng mục tiêu, mũi tên chỉ chỗ, bộ đàm, báo cáo và tổng kết. | 46 KB |
| `minimap-and-overlay.js` | Bản đồ nhỏ, bản đồ toàn cảnh, lớp vẽ chồng (overlay), xử lý sự kiện trận. | 24 KB |
| `atlas-and-boot.js` | Bản đồ toàn cảnh (theo khu của trận hoặc của màn), nút bật tắt hiệu năng, lệnh khởi động cuối cùng. | 7 KB |

### Luồng ứng dụng (`app/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `start-and-modes.js` | Chọn độ khó, vào trận, thoát trận, mở phòng trình diễn, điều khiển cảnh demo, camera và đổi cỡ màn hình. | 10 KB |
| `main-loop.js` | Vòng lặp chính (requestAnimationFrame) và đồng hồ. | 2 KB |
| `campaign.js` | Khung chiến dịch: tạo màn từ mốc bản đồ, vòng điều khiển đợt, tiếp tế, cứu trợ khi hết quân, mốc lưu, công cụ kiểm tra điều kiện (`campH`). | 34 KB |
| `campaign-script.js` | Luật sáu màn Chương 1 (M01–M06). | 23 KB |
| `campaign-2.js` | Phần riêng của Chương 2: đổi thế giới, ra quân theo nhóm có đích riêng, bầy đã học, số liệu trận, bộ đàm, lời báo cáo, hệ số cân bằng. | 26 KB |
| `campaign-2-script.js` | Luật sáu màn Chương 2 (M07–M12). | 31 KB |
| `commanders.js` | Ba chỉ huy: thẻ chọn, nội tại, Mưa Thép Đổ Bộ. | |
| `cong-trinh.js` | Tướng Công trình: nội tại công trình, giới hạn riêng, chiêu Tia Năng Lượng. | |
| `sandbox.js` | Phòng thử: triệu hồi quân, công trình, quái. | |

### Điều khiển (`input/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `pointer-input.js` | Chuột và cảm ứng: chọn quân, kéo chọn, bấm đúp, camera. | 7 KB |
| `keyboard-and-buttons.js` | Phím tắt, nút tạm dừng, bật tắt hiệu ứng, sương mù, âm thanh, bản đồ toàn cảnh. | 7 KB |

### Phần thêm từ 23/12

| File | Nội dung |
|---|---|
| `config/campaign-data.js` | Nội dung sáu màn Chương 1, sinh từ tài liệu của người dùng. |
| `config/campaign-2-data.js` | Nội dung sáu màn Chương 2: thoại, mục tiêu, thành phần đợt. |
| `config/campaign-2-maps.js` | Mốc, mỏ, ổ, bãi đáp của sáu bản đồ Chương 2. Sinh bởi `tools/ban_do_c2`, không sửa tay. |
| `render/joint-batch.js` | Gộp các khớp của cùng một loại quân vào một lô vẽ, kèm mức chi tiết theo khoảng cách. |
| `units/dens.js` | Ổ quái trong chiến dịch: đánh thức, lính gác, lệnh đánh ổ, thưởng. |
| `units/miner.js`, `miner-render.js` | Thợ mỏ M-01: tìm việc, khoan, chạy trốn. Bảng `MNK` giữ mức thu nhập theo thợ. |
| `units/mine-site.js`, `mine-site-render.js` | Mỏ phụ M-02: chiếm, thiết lập, khai thác, kho ở mỏ và cảnh mất mỏ (`msStep`); dấu mỏ trên hai bản đồ (`mineMark`). |
| `core/super-base.js` | Siêu Căn Cứ: gộp ba căn cứ, công thức thu nhập theo thợ (`digK`, `mineOut`), chiến trường một khu (`fieldSpan`). |
| `swarm/arena-waves.js` | 20 bản đồ Thử thách: chọn cửa ra quân, bịt miệng hầm (`ttChot`, `ttCho`, `ttMo`), quái nấp phục kích (`ttPhuc`, `napStep`). Các con số ở `TTQ`. |
| `world/arena-maps.js` | 20 bản đồ Thử thách: tải và giải mã (`amLoad`), dựng dữ liệu trận (`amData`), bốc ngẫu nhiên và nhớ lựa chọn (`amBoc`, `amChon`). |
| `ui/map-picker.js` | Ô BẢN ĐỒ và bảng chọn 20 bản đồ. |
| `swarm/hunt.js` | Bầy săn thợ và chiếm mỏ: chia mũi mỗi đợt (`huntPlan`), giữ mỏ, đuổi thợ (`huntPick`). |
| `units/door.js` | Người từ trong nhà bước ra: bảng `DOOR`, độ mở cửa, đường ra, giữ lệnh tới khi ra khỏi cửa. |
| `units/titan-yard.js` | Nhà Máy Lắp Ráp Titan: điều kiện, hàng chờ, thời gian, hủy; và san nền cho nhà to (`levelFor`). |
| `models/mine-factory.js` | Mô hình Nhà Máy Khai Thác, cánh cửa, và `mfArt`: phủ ảnh ghép cho khối dựng bằng mã. |
| `models/titan-yard-model.js`, `render/yard-render.js` | Mô hình xưởng Titan (sân, cầu trục, tay máy hàn, cổng) và phần chuyển động, Titan hiện dần khi lắp. |
| `models/base-pad.js` | Bệ đáp Siêu Căn Cứ. |
| `ui/titan-panel.js` | Bảng chọn Titan, thẻ Titan, thanh tiến độ. |
| `units/aircraft.js`, `models/air-models.js` | Máy bay T07, T21. |
| `units/fly-monsters.js`, `models/fly-models.js` | Ba quái bay: Phun Axit, Mẫu Bào Tử, Vương Dực. |

### Phần thêm ngày 25/12 (V37–V41, bố cục RTS)

| File | Nội dung |
|---|---|
| `config/rts-config.js` | Mười mệnh lệnh (`RTS_ORD`), sáu đội hình (`RTS_FORM`), số đo khi điều quân (`RTS_CFG`), phím đã chuyển chỗ (`RTS_KEYMAP`), mốc quái đặc biệt (`RTS_COUNTER`). |
| `config/arena-data.js` | Số liệu nhẹ của 20 bản đồ (`TT_MAPS`): cửa, mỏ, ổ, chỗ nấp, mặt trận, ghi chú. Sinh bằng `tools/ban_do_tt/gom.py`, không sửa tay. |
| `config/fronts-data.js` | Mặt trận của từng màn (`FR_DEF`): vùng, khe, điểm xem, điểm tập kết; trọng số và ngưỡng nguy cơ (`RTS_THREAT`). |
| `command/orders.js` | Đường xử lý lệnh chung `Ki.issue({k, ids, x, z, tgt, q, fm, src})`: kiểm tra, xếp hàng, thi hành mỗi 0,25 giây mô phỏng, quân đoàn (`grpSet`, `grpGet`). Trạng thái ở `g.rts`. |
| `command/formations.js` | Xếp chỗ đứng (`rtsSlots`), thu hàng qua khe, tỏa ra. |
| `command/fronts.js` | Đếm và chấm điểm nguy cơ bốn lần mỗi giây (`frStep`), điểm tập kết (`frRally`). Trạng thái ở `g.fr`. |
| `command/logistics.js` | Hàng đợi triển khai, biên chế, giữ tiền và chỗ, khu của Thợ Sửa, hàng nghiên cứu. Trạng thái ở `g.lg`. |
| `command/planning.js` | Tốc độ trận (`RT_SPD`), kế hoạch lúc 0× (`PLAN`). |
| `input/rts-input.js`, `input/rts-keymap.js` | Chuột, phím, đổi phím; đổi câu hướng dẫn cũ sang phím đang gán (`rtsSay`). |
| `ui/rts-hud.js`, `ui/rts-fronts.js`, `ui/rts-logistics.js`, `ui/rts-overlay.js`, `ui/tactical-map.js` | Khung giao diện, thẻ mặt trận, bảng hậu cần, đường lệnh trên chiến trường, bản đồ chiến thuật. Kiểu ở `css/rts.css`. |
| `app/checkpoint.js` | Mốc lưu giữa màn chiến dịch và trận Thử thách dở, giữ qua lần tải trang (IndexedDB). |
| `app/context-guard.js` | Mất kết nối card đồ họa: chặn trận (`GLM`), dựng lại hình (`Gf.revive`), cất trận rồi tải lại (`glReload`, `glResume`). |

### Phần thêm ở V42 (góc phối cảnh, mặt đất chi tiết, chân T-35)

| File | Nội dung |
|---|---|
| `render/camera-rig.js` | Hai góc nhìn (`GOC`): camera phối cảnh 42° và góc thẳng cũ; chiếu điểm ra màn hình và ngược lại, khung đất đang thấy, giới hạn phóng. |
| `render/mau-quan.js` | Màu sơn của quân ta (`MQ`, V42.1): nhuộm giáp trong shader theo bộ màu đang chọn, chụp lại ảnh thẻ khi đổi màu. Thêm bộ màu mới ở bảng `MQ_BANG` rồi thêm mục vào hai ô chọn trong `index.html`. Ghép ngay sau `assets/art-loader.js`. |
| `render/dung-doc.js` | Đứng theo dốc (V42.2): đo mặt đất dưới thân, nghiêng xe và quái, giữ thăng bằng cho quân hai chân và với chân xuống đất, tính lại chỗ đầu nòng. Mức nghiêng, khoảng đo từng loại ở `DD_XE`, `DD_QUAI`. Chỉ dùng khi vẽ, không ghi vào con quân. Ghép ngay trước `render/renderer.js`. |
| `render/giap-nang.js` | Dáng đi giáp nặng (V47): bước chân neo trên đất, IK hai đốt, lò xo trọng lượng cho thân, vai, súng. Lính dựng bằng khớp đi qua `gnDraw` và `pushGn` (thêm hai khớp cổ chân `ftL`, `ftR` lúc nạp ở `gnBake`); Tổ Hợp SM đi qua `gnSmBuoc`, `gnSmClip`, `gnSmTuThe`. Trạng thái cất trong WeakMap, không ghi vào con quân. Ghép ngay sau `render/renderer.js`. |
| `render/phao-binh.js` | V58: dáng máy của Pháo Binh, tính riêng cho từng khẩu ở mỗi khung hình (chân ghim đất, nhịp bước, thân, nòng), ghi đè ma trận khớp mà `xe-moi.js` vừa ghi. Số tinh chỉnh ở `PBH`. |
| `render/si-quan-render.js` | Hai mẫu sĩ quan: nạp mẫu, chọn mức chi tiết gần, xa (`sqhMuc`), chọn đoạn chuyển động, giữ màu mẫu, ngã, vòng cờ, ảnh thẻ. |
| `render/linh-moi.js` | Năm loại lính dùng mô hình mới (V48): giải mã `data/nhan_vat/linh.js`, tính tư thế từ hông, ngực, súng rồi giải IK cho hai tay (`lmTuThe`), tạo sẵn các động tác (`LM_CLIP`), vật liệu, đầu nòng (`LM_NONG`), chỗ đạn rời nòng khi vẽ (`lmDan`). Lưới có da hai khớp mỗi đỉnh, xem `JB_HEAD2` trong `render/joint-batch.js`. Ghép ngay trước `render/renderer.js`. |
| `app/do-may.js` | Dòng số liệu máy ở bảng ⚙ (V42.3): tên card đồ họa, thời gian mỗi khung hình. |
| `render/mau-quan.js`, hàm `thanDau` (V42.4) | Thân đặc tự đánh dấu vào kênh alpha của ảnh cảnh để viền không tô lên thân; `jointMat` ở `render/joint-batch.js` gọi nó cho mọi lô vẽ. |
| `js/mat-dat.js`, hàm `khoet`, `sau`, `matCard` (V42.4) | Vẽ lòng dung nham thành vực, lối qua thành dải đất; độ sâu tại một điểm; dựng lại ảnh đất khi card nối lại. |
| `render/nen-tinh.js` | Lớp nền tĩnh: camera đứng yên thì đất, đá, vật cảnh chỉ vẽ một lần (`NEN`). |
| `render/sun-cast.js` | Bóng đổ (`BONG`), ánh sáng trung tính ở góc phối cảnh. |
| `units/titan-gait.js` | Dáng đi T-35: điểm đặt chân, quán tính, giải khớp chân. Số đo ở bảng `TTG`. |
| `js/mat-dat-net.js` (viết tay, không ghép vào game.js) | Mặt đất chi tiết của góc phối cảnh: shader đất, vách, đá, cỏ, vũng nước; đá vụn 3D; số liệu đỉnh. |
| `data/ban_do/vatlieu.js` | Năm bộ vật liệu mặt đất (đất, sỏi, đá lát, rêu, vách), sinh bởi `tools/mat_dat/tao_vat_lieu.py`. Không sửa tay. |

`g.rts`, `g.fr`, `g.lg` chỉ chứa dữ liệu thường (số, chuỗi, mảng) để mốc lưu chép được. Bố cục đang dùng nằm ở `RU.on`; các tệp giao diện cũ hỏi `RU.live` trước khi vẽ phần của mình.

Dữ liệu chạy kèm: `data/ban_do/chuong2.js` (bản đồ Chương 2, chỉ tải khi vào Chương 2), `data/mo_hinh/khuat.js` (đánh dấu tam giác luôn bị che kín, để không phải vẽ; hình không đổi), `data/mo_hinh/lod.js` (bản rút gọn của mô hình cho camera xa), `data/nhan_vat/linh.js` (năm loại lính V48: lưới, tám mức rút gọn, khớp, ảnh; sinh bởi `tools/linh_moi/`).

Trang `kiem_thu.html` do `tools/build.mjs` tạo từ `index.html`, nạp thêm `tools/kiem_thu/bang.js`. Trang này không thuộc bản chơi.

## Thêm ở V45: tường phòng thủ, Lô Cốt

| File | Nội dung |
|---|---|
| `units/walls.js` | Mô phỏng tường: `g.tg` (danh sách đoạn), chia đoạn và tính giá (`tgPlan`, `tgBuild`), chặn bước quái (`tgStep`), quyết định vòng hay phá (`tgWant`), cắn và húc (`tgBite`, `tgRam`), tháo (`tgSell`). Mọi con số ở `TG`. |
| `units/bunker.js` | Lô Cốt: vào, ra, chỗ ngồi, súng máy, lúc sập (`lcSend`, `lcOut`, `lcGun`, `lcBreak`). Con số ở `LC`. |
| `models/bunker-models.js` | Mô hình đoạn tường, cột, Lô Cốt (`FortKit`). |
| `render/walls-render.js` | Vẽ tường theo chiều dài và độ dốc thật, hiệu ứng của tường và Lô Cốt (`tgDraw`, `tgEv`). |
| `ui/walls-ui.js` | Vạch tường, bảng hướng dẫn, thẻ tường, thẻ Lô Cốt, dấu trên hai bản đồ, lời báo. |

Giá và máu ở `oe.tuong`, `oe.lo_cot` (`config/units-and-buildings.js`). Chỗ móc vào mã cũ: tìm `tgN`, `tgStep`, `tgExtra`, `lcN`, `d.lc`.

## Thêm ở V43: tổ đội, cấp, thẻ chọn, AI binh chủng

| File | Nội dung |
|---|---|
| `config/squads-config.js` | Mọi con số: quân số một tổ (`SQ_CAP`), khoảng cách ghép tổ (`SQ_CFG`), cấp kinh nghiệm (`LV_CFG`), tự rút về chữa (`FB_CFG`), thẻ chọn (`CARD_CFG`). |
| `command/squads.js` | Mô phỏng tổ đội và cấp: vào tổ, giữ chỗ theo lượt mua, tự ghép, chấm điểm kinh nghiệm. Bọc `issue`, `order`, `rtsBegin` để một người nhận lệnh là cả tổ nhận lệnh. |
| `command/cards.js` | Thẻ chọn giữa các đợt ở Thử thách: `g.card = {ask, act}`, tác dụng lên thu nhập và kinh nghiệm (từ V46 thẻ chỉ có lợi). |
| `units/branch-ai.js` | Cách chọn mục tiêu và xê dịch của từng binh chủng, tự rút về chữa rồi quay lại việc cũ. |
| `ui/squads-ui.js` | Thẻ tổ trên chiến trường, cấp trên bảng chọn quân, nút Tự rút, lời báo ghép tổ và lên cấp. |
| `ui/cards-ui.js` | Bảng ba thẻ, nút Chọn thẻ, phím 1 2 3. Mở bảng thì trận dừng (`CARD_HOLD`). |

Đổi trong các file cũ: `app/checkpoint.js` đổi bản lưu trước V43 (`cpOld`, `CP_MOD`); `tutorial/coach-art.js`, `tutorial/tutorial-lessons.js` dùng tướng Pháo binh; `swarm/*` theo học thuyết V4.

## Thêm ở V49–V52

| File | Việc |
|---|---|
| `render/xe-moi.js`, `data/nhan_vat/xe.js` | V49: bảy phương tiện mới; dựng lại dữ liệu bằng `tools/xe_moi/`, vỏ Titan bằng `tools/titan/thay_vo.py` |
| `render/nen-tinh.js` | V50: hai lớp nền, vẽ dần theo ô khi camera di chuyển |
| `units/giao-tranh-sim.js` | V51: đòn giáp lá cà, tiến công luân phiên, xung phong (phần luật, `GT_CFG`) |
| `render/giao-tranh.js` | V51: hình của các đòn đó, đạn nổ, xác nằm lại (`GTV`) |
| `core/dong-doi.js` | V52: luật trận chung (`DD_CFG`), danh sách lệnh được gửi qua mạng (`DD_LENH`), chia quân khi có người rời, tổng kiểm |
| `net/phong.js` | V52: phòng chơi qua khả năng `room` của claude.ai, đóng gói dữ liệu và bản chụp trận |
| `net/khoa-buoc.js` | V52: khóa bước: chủ phòng xếp lệnh vào lượt, độ trễ tự chỉnh, so tổng kiểm, đổi chủ phòng, gửi bản chụp |
| `ui/phong-ui.js`, `css/phong.css` | V52: sảnh chung, bảng đồng đội, chỉ chỗ, vào lại trận |
| `core/khoang.js` | V53: khoang lớn chở cả tổ: gom lính cùng lượt thả vào một khoang, chỗ ngồi, cửa mở |
| `world/ban-do-ghep.js` | V53: ghép hai bản đồ lớn thành bản đồ 2.400 × 800 của trận chung (mã `L01+L04`), lòng chảo giữa, chỗ đặt khu mỏ |
| `core/khu-mo.js` | V53: khu mỏ riêng của từng người: nhà máy, thợ, mỏ lúc vào trận; mỏ đổi chủ khi có người rời hoặc vào lại |
| `core/xe-cho.js` | V53: xe viện trợ: bốc hàng, chạy, dỡ, quay về, bị phá |
| `render/xe-cho.js` | V53: hình xe viện trợ (khung Xe Phóng Tên Lửa bỏ tháp phóng) và quặng trên thùng |
| `ui/vien-tro.js` | V53: bảng chọn quặng để gửi, lời báo, nhãn và dấu của xe |
| `ui/cap-ban-do.js` | V53: ô chọn cặp bản đồ ở sảnh chung |

Quy ước của trận chung (V52):
- Mọi thao tác của người chơi làm đổi trận phải là một hàm có tên trong `DD_LENH`. Giao diện gọi hàm đó như thường; lúc chơi chung nó được gửi thành lệnh. Không gán thẳng vào trận từ giao diện, nếu không ba máy sẽ lệch nhau.
- Phần mô phỏng không được đọc giờ máy, `Math.random`, FPS, camera hay danh sách đang chọn.
- Đổi luật trận hoặc cách gửi thì tăng `PH_BAN` trong `net/phong.js`.
