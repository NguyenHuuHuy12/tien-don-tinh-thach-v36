/**
 * Phim mở đầu (102,8 giây) chiếu khi mở game, trong lúc trình duyệt tải bản đồ và mô hình 3D.
 * Phát assets/phim/mo_dau.mp4 (H.264), hoặc mo_dau.webm (VP9) nếu trình duyệt không có H.264; không tiếng, phụ đề in sẵn; bằng thẻ video: video được giải mã ở luồng riêng
 * nên vẫn chạy mượt khi trình duyệt bận nạp dữ liệu. Bản dựng và kịch bản ở tools/phim_mo_dau/.
 * Bấm chuột (chạm) vào bất kỳ đâu, hoặc phím Esc / Enter / cách, để bắt đầu: bỏ qua phim và hiện màn hình vào game.
 * Hết phim thì đứng ở cảnh tên game cho tới khi người chơi bấm.
 * Nạp TRƯỚC các file dữ liệu lớn trong index.html.
 */
(function () {
  "use strict";
  var root = document.getElementById("intro");
  if (!root) return;
  var v = root.querySelector("video"),
    bar = root.querySelector(".intro-bar"),
    done = false;
  function finish() {
    if (done) return;
    done = true;
    root.classList.add("out");
    document.removeEventListener("keydown", key, !0);
    setTimeout(function () {
      try {
        v.pause();
        v.removeAttribute("src");
        v.load();
      } catch (e) {}
      root.remove();
    }, 700);
  }
  function key(e) {
    if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      finish();
    }
  }
  /* trang vừa tải lại để nối lại trận dở (src/app/context-guard.js): vào thẳng, không chiếu phim */
  try {
    if (sessionStorage.getItem("tdtt_noi")) return finish();
  } catch (e) {}
  v.addEventListener("ended", function () {
    root.classList.add("end");
  });
  /* lỗi ở nguồn cuối cùng (không phát được cả hai định dạng) thì bỏ phim */
  var srcs = v.querySelectorAll("source");
  srcs.length && srcs[srcs.length - 1].addEventListener("error", finish);
  v.addEventListener("error", finish);
  v.addEventListener("timeupdate", function () {
    v.duration && (bar.style.width = (100 * v.currentTime) / v.duration + "%");
  });
  /* trình duyệt chặn tự phát: hiện nút phát */
  var p = v.play && v.play();
  p &&
    p.catch &&
    p.catch(function () {
      root.classList.add("tap");
      root.addEventListener(
        "click",
        function (e) {
          e.stopPropagation();
          root.classList.remove("tap");
          v.play().catch(finish);
        },
        { once: !0 }
      );
    });
  root.addEventListener("click", function () {
    root.classList.contains("tap") || finish();
  });
  document.addEventListener("keydown", key, !0);
  window.__intro = {
    finish: finish,
    get t() {
      return v.currentTime;
    },
  };
})();
