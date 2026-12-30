# Tiền Đồn Tinh Thạch V60.1

Game thủ căn cứ 3D chạy trên trình duyệt (HTML, CSS, JavaScript, WebGL với Three.js r160). Mã gốc V36 đã được **chia lại thành nhiều file nhỏ** có tên rõ ràng, sau đó thêm hai chương chiến dịch, Titan, Siêu Căn Cứ, thợ mỏ và nhiều thứ khác. Thay đổi từng bản: `CHANGELOG.md`.

## Chạy game

Mở file `index.html` bằng trình duyệt (Chrome, Edge hoặc Firefox), giống bản cũ. Nếu muốn chạy qua máy chủ cục bộ:

```
python -m http.server 8080
```

rồi mở `http://localhost:8080`.

## Cấu trúc thư mục

```
index.html            Trang vào game (chỉ có phần giao diện HTML)
css/                  Giao diện, chia theo khu vực (fonts, base, map-long, hud, tutorial, screens, rts)
js/
  game.js             File ĐƯỢC SINH RA từ src/ bằng "node tools/build.mjs". Đừng sửa trực tiếp
  mat-dat.js          Dựng mặt đất, hình dán, khối đá 3D (đọc được, sửa trực tiếp được)
  mat-dat-net.js      Mặt đất chi tiết của góc nhìn phối cảnh (sửa trực tiếp được)
src/                  Mã nguồn game, chia nhỏ (xem docs/CAU_TRUC_MA_NGUON.md)
  manifest.json       Thứ tự ghép file. Thứ tự này quan trọng
  vendor/             Three.js r160 (không sửa)
  core/ combat/ command/ swarm/ units/ config/ systems/ world/
  models/ fx/ render/ audio/ ui/ input/ app/ demo/ tutorial/ settings/ assets/
data/                 Dữ liệu dựng sẵn rất lớn (bản đồ, mô hình 3D, nhân vật). Không sửa tay
  ban_do/  mo_hinh/  nhan_vat/
tools/                build.mjs (ghép src thành js/game.js), verify.mjs (so với bản gốc),
                      cong_thanh/ sieu_chien_binh/ titan/ titan36/ khong_quan/ quai_bay/ tho_mo/ linh_moi/: đổi mô hình GLB thành data/nhan_vat/*.js
assets/mo_hinh_3d/    Mô hình GLB gốc (game không đọc trực tiếp các file này khi chạy). sieu_chien_binh/ chỉ còn để lưu trữ: Bạt Sơn, Hỏa Ngục, Tiêu Dung đã bỏ khỏi game
docs/                 Tài liệu: CAU_TRUC_MA_NGUON.md, DANH_SACH_KIEM_THU.md, dac_ta_ai/ (đặc tả AI bầy quái), anh_chup/ (ảnh chụp trong game)
luu_tru/              Lưu trữ: game.v36.goc.js, index.v36.goc.html, ma_nguon_cu/ (script công cụ cũ)
```

## Hai bố cục trong trận

**RTS** là mặc định trên máy tính: màn hình thoáng, chuột trái chọn, chuột phải ra lệnh, phím 1–9 gọi quân đoàn. **Cổ điển** giữ nguyên thanh thẻ, chuột và phím như trước.
Đổi ở **Cài đặt → Bố cục trong trận**, hoặc nút **⚙** trong trận. Đổi giữa trận không mất gì, lựa chọn được nhớ riêng. Bảng phím: `docs/PHIM_VA_CHUOT.md`. Bàn giao: `BAN_GIAO_V42.md` (bản này), `BAN_GIAO_V41.md` (bố cục RTS).

**Góc nhìn**: phối cảnh là mặc định, *Thẳng (cũ)* giữ nguyên hình của các bản trước. Đổi ở Cài đặt hoặc nút **⚙**, cùng chỗ với công tắc **Bóng đổ** và **Màu quân** (xanh thép là mặc định, chọn *Nguyên bản* để về màu cũ).

## Chế độ chơi

- **Chiến dịch**: hai chương, mười hai màn. Chương 2 mở khi thắng màn 6 của Chương 1. Tài liệu: `CHAPTER_2_DESIGN.md`.
- **Thử thách**: 10, 15 hoặc 20 đợt, chọn độ khó, bản đồ và một trong ba chỉ huy (Pháo binh, Bộ binh, Công trình).
- **Chơi chung**: tối đa ba người cùng phòng thủ qua mạng. Chỉ chạy trên trang game ở claude.ai, vì phòng chơi do trang ấy cung cấp; mở `index.html` trên máy thì chơi một mình.
- Luật chung của Thử thách:
  Một Siêu Căn Cứ (to gấp ba) đứng yên cả trận, 9 thợ mỏ có sẵn, 9 mỏ phụ và 9 ổ quái trong một khu. Quặng không cạn, nhưng căn cứ đào rất chậm:
  muốn có quân phải chiếm mỏ và giữ cho thợ khoan. Mất căn cứ là thua; mất mỏ là mất quặng chứa ở đó và mất luôn phần thu nhập ấy. Thêm thợ bằng
  Nhà Máy Khai Thác, có Titan bằng Nhà Máy Lắp Ráp Titan. Quái nhắm thợ và mỏ trước, căn cứ sau.
- **Phòng thử**, **Hướng dẫn tân thủ**, **Hồ sơ quái vật**, **Thử hiệu ứng** ở chân màn hình đầu.

## Kiểm thử nội bộ

Chạy `node tools/build.mjs` để tạo `kiem_thu.html` rồi mở trang đó: có bảng tua nhanh, chuyển đợt, đo FPS bằng card đồ họa của máy. Bộ kiểm tự động ở `tools/kiem_thu/`, cách chạy ghi trong `NEXT_SESSION.md`. Khi đưa game lên web, đừng chép `kiem_thu.html` và `tools/`.

## Tài liệu của dự án

`TASKS.md` công việc · `PROGRESS.md` tiến độ · `BUG_REPORT.md` lỗi · `PERFORMANCE_REPORT.md` hiệu năng · `CHAPTER_2_DESIGN.md` Chương 2 · `CHANGELOG.md` thay đổi · `NEXT_SESSION.md` tiếp tục ở phiên sau

## Sửa code và build

1. Sửa file trong `src/` (hoặc `css/`, `index.html`, `js/mat-dat.js`).
2. Chạy `node tools/build.mjs` (cần Node.js, không cần cài thêm gói nào). Lệnh này ghép lại `js/game.js`.
3. Tải lại trang (Ctrl+F5).

CSS, HTML và `js/mat-dat.js` không cần build, sửa xong là chạy.

### Thêm một file mới trong src/

Tạo file, rồi thêm đường dẫn vào `src/manifest.json` đúng vị trí mong muốn. Các file trong `src/` **không dùng import/export**: tất cả được ghép vào cùng một phạm vi (scope), nên một hàm hay biến khai báo ở file này dùng được ở file khác phía sau (và cả phía trước với hàm `function`). Biến khai báo bằng `var`/`let`/`const`/`class` chỉ dùng được sau khi dòng khai báo đã chạy, nên đừng đổi thứ tự file trong manifest nếu chưa chắc.

## Kiểm tra mã khi mới chia

```
npm install
npm run verify
```

Lệnh này so `js/game.js` với `luu_tru/game.v36.goc.js` bằng cây cú pháp, để chứng minh việc chia file không đổi logic. Nó chỉ có ý nghĩa khi bạn **chưa sửa** src. Sau khi bạn sửa game, kết quả "khác" là bình thường.

## Cần biết

- Mã game gốc đã bị nén nên **tên hàm, biến vẫn là tên rút gọn** (`Ki`, `Gf`, `xt`...). Bảng tra nằm trong `docs/CAU_TRUC_MA_NGUON.md`. Muốn đặt tên dễ đọc, nên đổi dần từng file và thử chạy sau mỗi lần.
- Các script trong `luu_tru/ma_nguon_cu/va_game/` (`patch_*.py`, `split_web.py`...) được viết để vá thẳng vào file nén cũ, **không dùng được với cấu trúc mới**. Từ nay sửa trực tiếp trong `src/`. Các công cụ dựng nhân vật, shader, Bạt Sơn trong `luu_tru/ma_nguon_cu/` vẫn giữ để tham khảo, nhưng đường dẫn tương đối trong một số file có thể cần chỉnh nếu bạn chạy lại.
- Dữ liệu trong `data/` (hàng chục MB mỗi file) do công cụ sinh ra, đừng mở bằng trình soạn thảo thường.
