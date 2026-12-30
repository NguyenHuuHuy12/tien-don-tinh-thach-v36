/**
 * Bộ dựng phim mở đầu (truyện tranh chuyển động, 102,8 giây). Không nạp trong game: game chiếu file đã xuất
 * assets/phim/mo_dau.mp4 qua js/intro.js (video vẫn chạy mượt khi trình duyệt bận nạp dữ liệu, canvas thì không).
 * Sửa kịch bản (SHOTS) ở đây rồi xuất lại bằng xuat_phim.py.
 * Dựng từ 34 khung của truyện 9 trang (assets/phim/*.jpg): máy quay lia/phóng trên từng khung, chuyển cảnh mờ chéo,
 * phụ đề kể chuyện, rung khi va chạm, chớp sét, hạt phim. Nạp TRƯỚC các file dữ liệu lớn trong index.html để phim chạy ngay.
 * Bỏ qua bằng nút "Bỏ qua", phím Esc / Enter / cách. Hết phim hoặc bỏ qua thì hiện màn hình vào game.
 * Đồng hồ phim chỉ tiến tối đa 1/20 giây mỗi khung và đứng chờ nếu khung tranh kế tiếp chưa tải xong.
 * window.__INTRO_MANUAL = true trước khi nạp file: không tự chạy, dùng __intro.draw(t) để vẽ đúng thời điểm t (xuất video).
 */
(function () {
  "use strict";
  var root = document.getElementById("intro");
  if (!root) return;
  var cv = root.querySelector("canvas"),
    g = cv.getContext("2d"),
    skip = document.getElementById("introSkip"),
    note = document.getElementById("introNote"),
    manual = !!window.__INTRO_MANUAL,
    calm = false;
  try {
    calm = matchMedia("(prefers-reduced-motion: reduce)").matches || localStorage.getItem("tdtt_calm") === "1";
  } catch (e) {}
  var DIR = window.__INTRO_DIR || "khung/";
  /* [khung, giây, phóng đầu, phóng cuối, tâm x đầu, tâm y đầu, tâm x cuối, tâm y cuối, phụ đề, dòng phụ, hiệu ứng] */
  var SHOTS = [
    ["1a", 4.0, 1.04, 1.12, 0.78, 0.45, 0.25, 0.45, "Năm 3047. Trái Đất đã bị đào rỗng đến tận xương.", null],
    ["1b", 3.0, 1.0, 1.06, 0.45, 0.3, 0.5, 0.68, "Thứ cuối cùng nó còn cho đi… chỉ là bụi.", null],
    ["1c", 3.4, 1.0, 1.06, 0.5, 0.75, 0.5, 0.4, "Hàng triệu người lặng lẽ bước lên những con tàu không có vé quay về.", null],
    ["1d", 4.2, 1.14, 1.04, 0.22, 0.45, 0.62, 0.5, "Họ mang theo tên của quê hương, và bỏ lại tất cả những thứ khác.", null],
    ["2a", 3.4, 1.0, 1.0, 0.18, 0.5, 0.82, 0.5, "Mười một năm trôi giữa khoảng tối không tên.", null],
    ["2b", 3.2, 1.02, 1.1, 0.35, 0.45, 0.5, 0.45, "Rồi vị thống tướng nhìn thấy nó.", null],
    ["2c", 5.0, 1.0, 1.1, 0.5, 0.22, 0.5, 0.7, "Elysion-9.", "Một hành tinh mọc đầy tinh thạch, đủ thắp sáng nhân loại thêm một nghìn năm."],
    ["3a", 3.4, 1.02, 1.08, 0.2, 0.5, 0.75, 0.5, "Nhưng thiên đường thì phải tự tay chiếm lấy.", null],
    ["3b", 1.6, 1.0, 1.08, 0.5, 0.4, 0.5, 0.62],
    ["3c", 2.2, 1.0, 1.1, 0.5, 0.45, 0.55, 0.55],
    ["3d", 3.8, 1.0, 1.12, 0.5, 0.5, 0.5, 0.58, "Năm chỗ ngồi mỗi khoang. Không ai hỏi ai sẽ được trở về.", null],
    ["4a", 2.6, 1.0, 1.06, 0.35, 0.45, 0.62, 0.45],
    ["4b", 1.6, 1.0, 1.1, 0.5, 0.4, 0.5, 0.4],
    ["4c", 1.6, 1.0, 1.1, 0.5, 0.4, 0.5, 0.4],
    ["4d", 2.8, 1.0, 1.08, 0.55, 0.5, 0.55, 0.5, "Tấm kính hạ xuống. Thế giới chỉ còn lại tiếng thở.", null],
    ["4e", 2.2, 1.0, 1.28, 0.5, 0.45, 0.5, 0.42, "Mười… chín… tám…", null],
    ["5a", 3.0, 1.02, 1.08, 0.3, 0.5, 0.72, 0.5, "Thả.", null],
    ["5b", 3.4, 1.0, 1.16, 0.45, 0.45, 0.42, 0.5, "Bầu trời lạ đón họ bằng lửa…", null, "rung"],
    ["5c", 3.0, 1.1, 1.0, 0.5, 0.55, 0.5, 0.5, "…và mặt đất đón họ bằng đá.", null, "va"],
    ["6a", 2.8, 1.0, 1.14, 0.6, 0.45, 0.66, 0.42],
    ["6b", 1.6, 1.0, 1.08, 0.5, 0.5, 0.5, 0.55],
    ["6c", 1.6, 1.0, 1.08, 0.5, 0.55, 0.45, 0.6],
    ["6d", 3.4, 1.0, 1.06, 0.6, 0.55, 0.35, 0.55, "Bước chân đầu tiên của loài người trên Elysion-9.", null],
    ["7a", 3.6, 1.02, 1.08, 0.25, 0.5, 0.7, 0.5, "Họ dựng lên ba tiền đồn giữa vùng đá đen.", null],
    ["7b", 2.2, 1.0, 1.08, 0.5, 0.4, 0.5, 0.5],
    ["7c", 2.4, 1.0, 1.12, 0.5, 0.45, 0.5, 0.55, "Ngày và đêm, mũi khoan cắn sâu vào lòng tinh thạch.", null, "rung"],
    ["7d", 4.0, 1.02, 1.08, 0.22, 0.55, 0.62, 0.55, "Lần đầu tiên sau mười một năm, người ta dám nghĩ đến một chữ: nhà.", null],
    ["8a", 2.2, 1.0, 1.06, 0.5, 0.5, 0.5, 0.5, "Rồi đất bắt đầu run.", null, "rung"],
    ["8b", 1.8, 1.0, 1.12, 0.5, 0.4, 0.5, 0.4],
    ["8c", 2.6, 1.02, 1.06, 0.25, 0.5, 0.62, 0.5],
    ["8d", 3.6, 1.02, 1.08, 0.3, 0.5, 0.62, 0.5, "Phía chân trời, một bức tường bụi cuộn lên giữa sấm sét.", null, "set"],
    ["8e", 2.6, 1.0, 1.3, 0.5, 0.52, 0.5, 0.55],
    ["9a", 3.2, 1.02, 1.08, 0.3, 0.5, 0.7, 0.5, "Đó không phải là bão.", null],
    ["9b", 5.0, 1.0, 1.06, 0.5, 0.2, 0.5, 0.76, "Hành tinh này chưa bao giờ thuộc về chúng ta.", "Và giờ, nó đã thức giấc.", "quai"],
  ];
  var XF = 0.45,
    TITLE = 4,
    t0s = [],
    acc = 0;
  for (var i = 0; i < SHOTS.length; i++) t0s.push(acc), (acc += SHOTS[i][1]);
  var TT = acc,
    END = TT + TITLE;

  var imgs = {},
    loaded = {};
  function load(k) {
    if (imgs[k]) return;
    var im = new Image();
    im.onload = function () {
      loaded[k] = true;
    };
    im.onerror = function () {
      loaded[k] = true;
    };
    im.src = DIR + k + ".jpg";
    imgs[k] = im;
  }
  /* tải lần lượt theo thứ tự chiếu, 4 ảnh một lúc */
  var qi = 0;
  function pump() {
    var busy = 0;
    for (var k in imgs) if (!loaded[k]) busy++;
    while (busy < 4 && qi < SHOTS.length) load(SHOTS[qi++][0]), busy++;
    if (qi < SHOTS.length) setTimeout(pump, 120);
  }
  pump();

  var W = 0,
    H = 0,
    DPR = 1;
  function size() {
    DPR = manual ? 1 : Math.min(2, window.devicePixelRatio || 1);
    W = root.clientWidth;
    H = root.clientHeight;
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  var clamp01 = function (x) {
      return Math.max(0, Math.min(1, x));
    },
    ease = function (x) {
      x = clamp01(x);
      return x * x * (3 - 2 * x);
    },
    lerp = function (a, b, k) {
      return a + (b - a) * k;
    };
  /* hạt phim */
  var grain = document.createElement("canvas");
  grain.width = grain.height = 192;
  (function () {
    var c = grain.getContext("2d"),
      d = c.createImageData(192, 192),
      s = 9;
    for (var p = 0; p < d.data.length; p += 4) {
      s = (s * 16807) % 2147483647;
      var v = (s / 2147483647) * 255;
      d.data[p] = d.data[p + 1] = d.data[p + 2] = v;
      d.data[p + 3] = 255;
    }
    c.putImageData(d, 0, 0);
  })();

  function shot(i, u, alpha) {
    var S = SHOTS[i],
      im = imgs[S[0]];
    if (!im || !loaded[S[0]] || !im.naturalWidth) return;
    var k = ease(u / S[1]),
      z = lerp(S[2], S[3], k),
      pw = im.naturalWidth,
      ph = im.naturalHeight,
      s = Math.max(W / pw, H / ph) * z,
      hw = W / (2 * s),
      hh = H / (2 * s),
      cx = Math.max(hw, Math.min(pw - hw, lerp(S[4], S[6], k) * pw)),
      cy = Math.max(hh, Math.min(ph - hh, lerp(S[5], S[7], k) * ph)),
      fx = S[10],
      ox = 0,
      oy = 0;
    if (!calm && (fx === "rung" || fx === "va" || fx === "quai")) {
      var a = fx === "va" ? Math.max(0, 1 - u / 0.9) * 9 : fx === "quai" ? (u > 1.2 ? 4 : 0) : 2.2;
      ox = (Math.sin(u * 63) + Math.sin(u * 37) * 0.6) * a;
      oy = Math.cos(u * 51) * a * 0.7;
    }
    g.globalAlpha = alpha;
    g.drawImage(im, cx - hw, cy - hh, hw * 2, hh * 2, ox - 6, oy - 6, W + 12, H + 12);
    if (!calm && fx === "va" && u < 0.35) {
      g.fillStyle = "rgba(255,255,255," + 0.85 * (1 - u / 0.35) * alpha + ")";
      g.fillRect(0, 0, W, H);
    }
    if (!calm && fx === "set") {
      var f = (u > 0.7 && u < 0.82) || (u > 1.9 && u < 1.98) || (u > 2.06 && u < 2.16) ? 0.45 : 0;
      f && ((g.fillStyle = "rgba(230,235,255," + f * alpha + ")"), g.fillRect(0, 0, W, H));
    }
    g.globalAlpha = 1;
  }
  function caption(a, b, k) {
    if (!a || k <= 0) return;
    var fs = Math.max(17, Math.min(32, W * 0.025));
    g.save();
    var band = g.createLinearGradient(0, H * 0.62, 0, H);
    band.addColorStop(0, "rgba(0,0,0,0)");
    band.addColorStop(1, "rgba(0,0,0," + 0.78 * k + ")");
    g.fillStyle = band;
    g.fillRect(0, H * 0.62, W, H * 0.38);
    g.globalAlpha = k;
    g.textAlign = "center";
    g.shadowColor = "rgba(0,0,0,0.9)";
    g.shadowBlur = 12;
    g.fillStyle = "#f4f7fc";
    g.font = "600 " + fs + "px BV, system-ui, sans-serif";
    var y = H * (b ? 0.84 : 0.875);
    wrap(a, W / 2, y, W * 0.84, fs * 1.25);
    if (b) {
      g.fillStyle = "#a9dff0";
      g.font = "400 " + fs * 0.64 + "px BV, system-ui, sans-serif";
      wrap(b, W / 2, y + fs * 1.15, W * 0.84, fs * 0.82);
    }
    g.restore();
  }
  function wrap(s, x, y, mw, lh) {
    var words = s.split(" "),
      line = "",
      lines = [];
    for (var w of words) {
      var tst = line ? line + " " + w : w;
      if (g.measureText(tst).width > mw && line) lines.push(line), (line = w);
      else line = tst;
    }
    lines.push(line);
    /* chia đều các dòng để không có dòng cuối chỉ một chữ */
    if (lines.length > 1) {
      var target = g.measureText(s).width / lines.length + 40;
      line = "";
      lines = [];
      for (var w2 of words) {
        var t2 = line ? line + " " + w2 : w2;
        if (g.measureText(t2).width > target && line) lines.push(line), (line = w2);
        else line = t2;
      }
      lines.push(line);
    }
    var y0 = y - (lines.length - 1) * lh;
    lines.forEach(function (l, j) {
      g.fillText(l, x, y0 + j * lh);
    });
  }
  function title(u) {
    g.fillStyle = "#020306";
    g.fillRect(0, 0, W, H);
    var cx = W / 2,
      fs = Math.min(W * 0.09, H * 0.15),
      k = ease((u - 0.4) / 1.8);
    g.save();
    g.textAlign = "center";
    g.globalAlpha = k;
    g.font = "700 " + fs + "px CP, BV, sans-serif";
    g.fillStyle = "#fff";
    g.fillText("TIỀN ĐỒN", cx, H * 0.47);
    g.fillStyle = "#5fe1ff";
    g.shadowColor = "rgba(95,225,255,0.5)";
    g.shadowBlur = 24;
    g.fillText("TINH THẠCH", cx, H * 0.47 + fs * 1.05);
    g.restore();
  }
  var fr = 0;
  function draw(T) {
    fr++;
    g.fillStyle = "#000";
    g.fillRect(0, 0, W, H);
    if (T >= TT) {
      title(T - TT);
    } else {
      var i = 0;
      while (i < SHOTS.length - 1 && T >= t0s[i + 1]) i++;
      var u = T - t0s[i];
      /* khung trước còn mờ dần trong XF giây đầu của khung này */
      if (i > 0 && u < XF) {
        shot(i - 1, u + SHOTS[i - 1][1], 1);
        shot(i, u, ease(u / XF));
      } else shot(i, u, 1);
      /* mờ đen ở đầu phim */
      if (T < 1.2) (g.fillStyle = "rgba(0,0,0," + (1 - T / 1.2) + ")"), g.fillRect(0, 0, W, H);
      /* tông lạnh và viền tối */
      g.save();
      g.globalCompositeOperation = "soft-light";
      g.fillStyle = "rgba(60,110,160,0.5)";
      g.fillRect(0, 0, W, H);
      g.restore();
      var vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, "rgba(0,0,0,0.6)");
      g.fillStyle = vg;
      g.fillRect(0, 0, W, H);
      g.save();
      g.globalAlpha = 0.07;
      g.globalCompositeOperation = "overlay";
      var px = (fr * 53) % 192,
        py = (fr * 97) % 192;
      g.translate(-px, -py);
      g.fillStyle = g.createPattern(grain, "repeat");
      g.fillRect(0, 0, W + 192, H + 192);
      g.restore();
      var S = SHOTS[i],
        ck = Math.min(clamp01((u - 0.3) / 0.5), clamp01((S[1] - u - 0.05) / 0.4));
      caption(S[8], S[9], ck);
    }
  }
  function need(T) {
    /* các khung đang hoặc sắp chiếu đã tải chưa */
    if (T >= TT) return true;
    var i = 0;
    while (i < SHOTS.length - 1 && T >= t0s[i + 1]) i++;
    var a = SHOTS[i][0],
      b = SHOTS[Math.min(SHOTS.length - 1, i + 1)][0];
    load(a);
    load(b);
    return loaded[a] && (T - t0s[i] < SHOTS[i][1] - XF - 0.2 || loaded[b]);
  }

  var T = 0,
    last = 0,
    done = false;
  function frame(now) {
    if (done) return;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (need(T)) T += dt;
    if (T >= END) return finish();
    draw(T);
    requestAnimationFrame(frame);
  }
  var poll = setInterval(function () {
    if (window.__sanSang) {
      note.textContent = "Đã tải xong";
      skip.textContent = "Vào game ›";
      skip.classList.add("ok");
      clearInterval(poll);
    } else {
      var l = document.getElementById("load");
      l && l.textContent && (note.textContent = l.textContent);
    }
  }, 500);
  function finish() {
    if (done) return;
    done = true;
    root.classList.add("out");
    window.removeEventListener("resize", size);
    document.removeEventListener("keydown", key, true);
    setTimeout(function () {
      root.remove();
      clearInterval(poll);
    }, 700);
  }
  function key(e) {
    if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      finish();
    }
  }
  skip.onclick = finish;
  document.addEventListener("keydown", key, true);
  window.addEventListener("resize", size);
  size();
  window.__intro = {
    END: END,
    finish: finish,
    seek: function (t) {
      T = t;
    },
    ready: function () {
      return SHOTS.every(function (s) {
        return loaded[s[0]];
      });
    },
    draw: function (t) {
      size();
      draw(t);
    },
    get t() {
      return T;
    },
  };
  manual || requestAnimationFrame(frame);
})();
