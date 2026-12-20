# Bản đồ mã nguồn (src/)

Tài liệu này liệt kê từng file trong `src/`, theo đúng thứ tự ghép trong `src/manifest.json`.

> **Lưu ý quan trọng.** Mã game gốc là bản đã nén (minify) nên tên hàm, tên biến là tên rút gọn (ví dụ `Ki`, `Gf`, `Nt`, `xt`). Mình chỉ có thể chia đúng chỗ ranh giới câu lệnh, không thể đổi tên biến một cách an toàn. Mô tả từng file dưới đây được viết dựa trên đọc nội dung mã và có thể chưa đúng 100% ở các chi tiết nhỏ. Nếu bạn thấy mô tả nào sai thì cứ sửa trực tiếp trong tài liệu này.

## Các lớp và hàm chính (tên rút gọn)

| Tên trong mã | Là gì | File |
|---|---|---|
| `Ki` | Lớp mô phỏng trận đấu (đợt quái, tài nguyên, căn cứ, quân, công trình) | `core/game-simulation.js` |
| `Gf` | Lớp dựng hình chính (renderer, cảnh, camera, sương mù) | `render/renderer.js` |
| `Wf` | Lớp âm thanh (Web Audio) | `audio/sound.js` |
| `BatSon` | Siêu chiến binh Bạt Sơn | `heroes/bat-son.js` |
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

### Siêu chiến binh (`heroes/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `bat-son.js` | Siêu chiến binh Bạt Sơn: dữ liệu chiêu thức, lớp BatSon, đọc GLB và hoạt cảnh khung xương. | 43 KB |
| `hero-rig.js` | Hỏa Ngục, Tiêu Dung: tải mô hình, khung xương, tư thế cầm vũ khí, ống dẫn; giáp vai Bạt Sơn. | 19 KB |

### Hệ thống phụ (`systems/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `weather.js` | Thời tiết: bảng thiên tai (mưa axit, sương mù, bão điện từ...) và lớp xử lý thời tiết. | 14 KB |

### Bảng thông số (`config/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `upgrades-research.js` | Bảng nâng cấp toàn quân, hậu cần và 30 đề tài nghiên cứu. | 5 KB |
| `units-and-buildings.js` | Thông số quân và công trình (giá, tầm nhìn, sát thương), kích cỡ, trữ lượng mỏ, tiền tố giá. | 11 KB |

### Lõi mô phỏng (`core/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `constants-and-spatial-hash.js` | Hằng số chung và lưới băm không gian Tf. | 1 KB |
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
| `hud.js` | Giao diện trong trận: thanh tài nguyên, tab, danh sách căn cứ, thông tin chọn, gợi ý, rải thảm, gói căn cứ. | 20 KB |
| `minimap-and-overlay.js` | Bản đồ nhỏ, bản đồ toàn cảnh, lớp vẽ chồng (overlay), xử lý sự kiện trận. | 24 KB |
| `atlas-and-boot.js` | Bản đồ khu (atlas), nút bật tắt hiệu năng, lệnh khởi động cuối cùng. | 7 KB |

### Luồng ứng dụng (`app/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `start-and-modes.js` | Chọn độ khó, vào trận, thoát trận, mở phòng trình diễn, điều khiển cảnh demo, camera và đổi cỡ màn hình. | 10 KB |
| `main-loop.js` | Vòng lặp chính (requestAnimationFrame) và đồng hồ. | 2 KB |

### Điều khiển (`input/`)

| File | Nội dung | Kích thước |
|---|---|---|
| `pointer-input.js` | Chuột và cảm ứng: chọn quân, kéo chọn, bấm đúp, camera. | 7 KB |
| `keyboard-and-buttons.js` | Phím tắt, nút tạm dừng, bật tắt hiệu ứng, sương mù, âm thanh, bản đồ toàn cảnh. | 7 KB |
