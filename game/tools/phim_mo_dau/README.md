# Phim mở đầu

Truyện tranh chuyển động 102,8 giây dựng từ truyện 9 trang (34 khung trong `khung/`), chiếu khi mở game trong lúc tải dữ liệu.

- `phim.js`: kịch bản (`SHOTS`: khung, thời lượng, phóng, hướng lia, phụ đề, hiệu ứng rung/va/sét/quái) và bộ vẽ canvas.
- `phim.html`: mở qua máy chủ cục bộ để xem thử bản dựng (tự chạy); thêm `?xuat` để vẽ theo từng thời điểm.
- `xuat_phim.py`: xuất MP4 1280x720 và bản web 960x540 vào `assets/phim/mo_dau.mp4`.

Game không vẽ phim bằng canvas lúc chạy vì khi trình duyệt nạp khoảng 100 MB dữ liệu, luồng chính bị nghẽn và canvas đứng hình;
thẻ video được giải mã ở luồng riêng nên vẫn chạy mượt. Xem `js/intro.js`.
