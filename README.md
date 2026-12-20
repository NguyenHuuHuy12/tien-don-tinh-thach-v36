# Tiền Đồn Tinh Thạch V36

Game 3D chạy trên trình duyệt (HTML, CSS, JavaScript, WebGL với Three.js r160). Phiên bản này là bản **chia lại cấu trúc** từ gói gốc: cách chạy, hình ảnh và cơ chế game giữ nguyên, chỉ khác là mã được chia thành nhiều file nhỏ có tên rõ ràng.

## Chạy game

Mở file `index.html` bằng trình duyệt (Chrome, Edge hoặc Firefox), giống bản cũ. Nếu muốn chạy qua máy chủ cục bộ:

```
python -m http.server 8080
```

rồi mở `http://localhost:8080`.

## Cấu trúc thư mục

```
index.html            Trang vào game (chỉ có phần giao diện HTML)
css/                  Giao diện, chia theo khu vực (fonts, base, map-long, hud, tutorial, screens)
js/
  game.js             File ĐƯỢC SINH RA từ src/ bằng "node tools/build.mjs". Đừng sửa trực tiếp
  mat-dat.js          Dựng mặt đất, hình dán, khối đá 3D (đọc được, sửa trực tiếp được)
src/                  Mã nguồn game, chia nhỏ (xem docs/CAU_TRUC_MA_NGUON.md)
  manifest.json       Thứ tự ghép file. Thứ tự này quan trọng
  vendor/             Three.js r160 (không sửa)
  core/ combat/ swarm/ heroes/ config/ systems/ world/
  models/ fx/ render/ audio/ ui/ input/ app/ demo/ tutorial/ settings/ assets/
data/                 Dữ liệu dựng sẵn rất lớn (bản đồ, mô hình 3D, nhân vật). Không sửa tay
  ban_do/  mo_hinh/  nhan_vat/
tools/                build.mjs (ghép src thành js/game.js), verify.mjs (so với bản gốc)
assets/mo_hinh_3d/    Mô hình GLB gốc và mô hình siêu chiến binh (game không đọc trực tiếp các file này khi chạy)
docs/                 Tài liệu: CAU_TRUC_MA_NGUON.md và dac_ta_ai/ (đặc tả AI bầy quái)
luu_tru/              Lưu trữ: game.v36.goc.js, index.v36.goc.html, ma_nguon_cu/ (script công cụ cũ)
```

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
