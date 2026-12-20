/**
 * Đội trưởng Lam: hình SVG nhân vật hướng dẫn.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Ly = "Đội trưởng Lam";
var KS = `<svg id="lam" viewBox="0 0 170 270" role="img" aria-label="${Ly}, huấn luyện viên">
<ellipse cx="84" cy="263" rx="56" ry="6" fill="#000" opacity=".45"/>
<g id="lamBody">
  <path d="M60 180 L54 250 L77 250 L84 196 L91 250 L114 250 L108 180 Z" fill="#27304d"/>
  <path d="M63 205 h16 v13 h-17 z M90 205 h16 l1 13 h-17 z" fill="#323d60"/>
  <path d="M50 246 h29 v15 h-33 q-1 -9 4 -15z M89 246 h29 q5 6 4 15 h-33z" fill="#12182b"/>
  <path d="M52 256 h26 M91 256 h26" stroke="#5fd8ff" stroke-width="2"/>
  <path d="M55 106 Q84 95 113 106 L120 186 Q84 196 48 186 Z" fill="#1d4054"/>
  <path d="M84 104 V190" stroke="#0f2534" stroke-width="2.5"/>
  <path d="M70 101 L84 121 L98 101 L92 97 L84 106 L76 97 Z" fill="#ffb43a"/>
  <path d="M55 107 L68 104 L70 116 L54 121 Z M113 107 L100 104 L98 116 L114 121 Z" fill="#ffb43a"/>
  <path d="M50 171 Q84 180 118 171 L119 183 Q84 192 49 183 Z" fill="#12182b"/>
  <rect x="78" y="175" width="12" height="10" rx="2" fill="#8fa0c8"/>
  <path d="M97 128 l8 -4 8 4 v9 l-8 5 -8 -5z" fill="#0c1c2a" stroke="#5fd8ff" stroke-width="1.6"/>
  <path d="M105 127 l3 6 -3 6 -3 -6z" fill="#7de8ff"/>
  <!-- tay trái cầm bảng -->
  <path d="M55 110 Q38 128 39 160 L52 163 Q53 140 64 126 Z" fill="#1d4054"/>
  <g transform="rotate(-9 46 166)"><rect x="24" y="148" width="40" height="30" rx="4" fill="#0c1422" stroke="#5fd8ff" stroke-width="2"/>
    <path d="M30 156 h18 M30 162 h27 M30 168 h14" stroke="#7de8ff" stroke-width="2" opacity=".85"/></g>
  <circle cx="45" cy="171" r="7" fill="#d9a27c"/>
  <!-- tay phải giơ chỉ -->
  <g id="lamArm">
    <path d="M110 110 Q128 120 137 143 L126 150 Q117 134 104 127 Z" fill="#1d4054"/>
    <path d="M126 148 L136 141 L150 119 L141 113 Z" fill="#1d4054"/>
    <path d="M139 115 l12 6" stroke="#ffb43a" stroke-width="4"/>
    <circle cx="148" cy="112" r="7.5" fill="#d9a27c"/>
    <path d="M150 107 l7 -12" stroke="#d9a27c" stroke-width="4.6" stroke-linecap="round"/>
  </g>
</g>
<g id="lamHead">
  <rect x="76" y="84" width="16" height="18" rx="5" fill="#c4906c"/>
  <path d="M52 66 Q48 22 86 22 Q122 24 117 68 Q119 86 110 92 L104 62 Q84 58 66 46 Q62 60 61 70 L60 92 Q50 86 52 66 Z" fill="#231a2e"/>
  <ellipse cx="84" cy="62" rx="26" ry="31" fill="#e0ab85"/>
  <path d="M57 58 Q56 27 85 27 Q112 28 112 56 Q100 54 92 41 Q82 55 57 58 Z" fill="#2d2240"/>
  <path d="M92 29 Q108 36 111 53" stroke="#3ee6d2" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <path id="lamBrowL" d="M67 55 q7 -4 13 -1" stroke="#231a2e" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path id="lamBrowR" d="M90 54 q6 -3 13 1" stroke="#231a2e" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <g id="lamEyes"><ellipse cx="74" cy="64" rx="3.6" ry="4.4" fill="#1b1a2c"/><ellipse cx="96" cy="64" rx="3.6" ry="4.4" fill="#1b1a2c"/>
    <circle cx="75.2" cy="62.4" r="1.2" fill="#fff"/><circle cx="97.2" cy="62.4" r="1.2" fill="#fff"/></g>
  <path d="M85 68 q3 6 -2 8" stroke="#b77f5d" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <path id="lamMouth" d="M76 82 q8 4 17 0" stroke="#8c3f47" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <ellipse id="lamOpen" cx="84.5" cy="83" rx="6.4" ry="4.6" fill="#6d2b38" opacity="0"/>
  <!-- tai nghe có mic -->
  <path d="M55 62 Q52 26 85 25 Q116 26 113 60" stroke="#8fa0c8" stroke-width="4" fill="none"/>
  <rect x="50" y="56" width="11" height="19" rx="5" fill="#2f3b60" stroke="#8fa0c8" stroke-width="1.5"/>
  <rect x="108" y="54" width="11" height="19" rx="5" fill="#2f3b60" stroke="#8fa0c8" stroke-width="1.5"/>
  <path d="M55 73 Q58 92 73 92" stroke="#8fa0c8" stroke-width="2.6" fill="none"/>
  <rect x="71" y="88.5" width="9" height="6" rx="3" fill="#5fd8ff"/>
</g>
</svg>`;
var Tt = {
  line: "#8fa0c8",
  hot: "#ffb43a",
  cyan: "#5fd8ff",
  green: "#7dffb0",
  red: "#ff6a80",
  body: "#18213a",
  text: "#dfe8ff",
  dim: "#9aa7cc",
};
var fn = (s, t, e, n) =>
  `<svg class="art" viewBox="0 0 ${s} ${t}" width="${s}" role="img" aria-label="${n}">${e}</svg>`;
var ce = (s, t, e, n = Tt.text, i = 12, r = "middle", o = 400) =>
  `<text x="${s}" y="${t}" fill="${n}" font-size="${i}" font-weight="${o}" text-anchor="${r}" font-family="BV, sans-serif">${e}</text>`;
var Sn = (s, t, e, n, i = Tt.hot, r = 2.5) => {
  let o = Math.atan2(n - t, e - s),
    a = 8;
  return `<path d="M${s} ${t} L${e} ${n} M${e - Math.cos(o - 0.5) * a} ${n - Math.sin(o - 0.5) * a} L${e} ${n} L${e - Math.cos(o + 0.5) * a} ${n - Math.sin(o + 0.5) * a}" stroke="${i}" stroke-width="${r}" fill="none" stroke-linecap="round"/>`;
};
var yc = (s, t, e) => `<g transform="translate(${s} ${t})">
  <rect x="0" y="0" width="46" height="66" rx="22" fill="${Tt.body}" stroke="${Tt.line}" stroke-width="2"/>
  ${e === "left" ? `<path d="M22 2 Q2 3 2 27 H22 Z" fill="${Tt.hot}"/>` : ""}
  ${e === "right" ? `<path d="M24 2 Q44 3 44 27 H24 Z" fill="${Tt.hot}"/>` : ""}
  <path d="M23 1 V28 M2 28 H44" stroke="${Tt.line}" stroke-width="1.5"/>
  <rect x="19" y="9" width="8" height="15" rx="4" fill="${e === "wheel" ? Tt.hot : Tt.line}"/></g>`;
var Qn = (s, t, e) =>
  `<g>${e ? `<ellipse cx="${s}" cy="${t + 6}" rx="9" ry="4" fill="none" stroke="${Tt.green}" stroke-width="1.8"/>` : ""}<circle cx="${s}" cy="${t - 4}" r="4" fill="${Tt.cyan}"/><path d="M${s - 5} ${t + 6} Q${s} ${t - 4} ${s + 5} ${t + 6}Z" fill="${Tt.cyan}"/></g>`;
var bc = (s, t) =>
  `<path d="M${s} ${t} l0 17 4.5 -4 3.5 8 4 -2 -3.5 -7.5 6 -.5 z" fill="#fff" stroke="#10172a" stroke-width="1.4"/>`;
var Kf = (s, t) =>
  `<g transform="translate(${s} ${t})"><path d="M10 0 q5 -1 5 5 v15 q12 0 16 4 3 3 1 12 l-3 10 q-1 4 -6 4 h-10 q-3 0 -6 -4 l-8 -12 q-2 -4 1 -5 3 -2 6 2 l2 3 v-29 q0 -5 2 -5z" fill="#d9a27c" stroke="#10172a" stroke-width="1.4"/></g>`;
var ra = (s, t, e, n, i = "") =>
  `<ellipse cx="${s}" cy="${t}" rx="${e}" ry="${e * 0.62}" fill="none" stroke="${n}" stroke-width="2" ${i ? `stroke-dasharray="${i}"` : ""}/>`;
var oa = (s, t, e, n = 30, i = !1) =>
  `<rect x="${s}" y="${t}" width="${n}" height="28" rx="5" fill="${i ? "#4a3510" : Tt.body}" stroke="${i ? Tt.hot : Tt.line}" stroke-width="1.6"/>` +
  ce(s + n / 2, t + 19, e, Tt.text, 13, "middle", 700);
var vc = (s, t, e) =>
  `<path d="M${s} ${t - 22} L${s + 13} ${t - 6} L${s + 7} ${t + 16} H${s - 7} L${s - 13} ${t - 6} Z" fill="${e}" opacity=".9"/><path d="M${s} ${t - 22} L${s} ${t + 16}" stroke="#fff" opacity=".35"/>`;
var fs = (s, t, e = "#ff3d7a") =>
  `<ellipse cx="${s}" cy="${t}" rx="6" ry="4.5" fill="${e}"/><path d="M${s - 5} ${t + 2} l-4 4 M${s} ${t + 4} v5 M${s + 5} ${t + 2} l4 4" stroke="${e}" stroke-width="1.6"/>`;
var ve = {
  welcome: () =>
    fn(
      300,
      96,
      [20, 40, 60]
        .map(
          (s, t) =>
            `<rect x="14" y="${s - 9}" width="20" height="16" rx="3" fill="${["#22d3ee", "#ffb43a", "#4dff9a"][t]}"/>` +
            ce(42, s + 3, ["Bắc", "Giữa", "Nam"][t], Tt.text, 11, "start")
        )
        .join("") +
        [
          [215, 24],
          [240, 50],
          [222, 74],
          [262, 36],
          [270, 66],
        ]
          .map(([s, t]) => fs(s, t))
          .join("") +
        Sn(200, 24, 92, 24, Tt.red) +
        Sn(205, 50, 92, 44, Tt.red) +
        Sn(200, 72, 92, 62, Tt.red) +
        ce(245, 93, "quái từ phía đông", Tt.dim, 11),
      "Ba căn cứ phía tây, quái kéo tới từ phía đông"
    ),
  select: () =>
    fn(
      300,
      92,
      yc(14, 12, "left") +
        Qn(150, 50, !0) +
        Qn(178, 62, !1) +
        Qn(196, 40, !1) +
        bc(152, 46) +
        Sn(72, 40, 130, 46) +
        ce(236, 76, "vòng xanh = đã chọn", Tt.green, 11),
      "Bấm chuột trái vào lính để chọn"
    ),
  move: () =>
    fn(
      300,
      92,
      yc(8, 12, "left") +
        Qn(100, 56, !0) +
        ra(232, 60, 22, Tt.hot, "5 4") +
        bc(232, 56) +
        Sn(116, 52, 204, 58, Tt.green) +
        ce(232, 26, "bấm chỗ muốn đến", Tt.dim, 11),
      "Bấm chuột trái xuống đất để ra lệnh đi"
    ),
  right: () =>
    fn(
      300,
      92,
      yc(40, 12, "right") +
        Qn(170, 52, !1) +
        Qn(196, 60, !1) +
        ce(186, 24, "bỏ chọn", Tt.dim, 12) +
        oa(236, 34, "Esc", 46) +
        ce(160, 86, "chuột phải hoặc phím Esc", Tt.dim, 11),
      "Chuột phải hoặc phím Esc để bỏ chọn"
    ),
  box: () =>
    fn(
      300,
      100,
      yc(8, 16, "left") +
        `<rect x="96" y="18" width="140" height="68" fill="rgba(125,255,176,.12)" stroke="${Tt.green}" stroke-width="1.5"/>` +
        [
          [122, 44],
          [150, 62],
          [176, 40],
          [204, 60],
        ]
          .map(([s, t]) => Qn(s, t, !0))
          .join("") +
        bc(236, 86) +
        Sn(100, 8, 160, 26, Tt.hot, 2) +
        ce(266, 30, "giữ rồi", Tt.dim, 11) +
        ce(266, 44, "kéo", Tt.dim, 11),
      "Giữ chuột trái và kéo thành ô để chọn nhiều lính"
    ),
  dbl: () =>
    fn(
      300,
      84,
      yc(40, 8, "left") +
        ce(116, 50, "× 2", Tt.hot, 24, "start", 700) +
        Qn(196, 38, !0) +
        Qn(224, 54, !0) +
        Qn(252, 34, !0) +
        ce(224, 80, "cả loại đó được chọn", Tt.dim, 11),
      "Bấm đúp để chọn mọi lính cùng loại trên màn hình"
    ),
  scroll: () =>
    fn(
      300,
      110,
      oa(46, 6, "W") +
        oa(14, 38, "A") +
        oa(46, 38, "S") +
        oa(78, 38, "D") +
        ce(62, 86, "hoặc phím mũi tên", Tt.dim, 11) +
        yc(150, 6, "wheel") +
        Sn(212, 30, 212, 6, Tt.cyan) +
        Sn(212, 46, 212, 70, Tt.cyan) +
        ce(256, 24, "lăn: phóng", Tt.dim, 11) +
        ce(256, 40, "to, thu nhỏ", Tt.dim, 11) +
        ce(172, 92, "giữ nút giữa", Tt.dim, 11) +
        ce(172, 105, "để kéo bản đồ", Tt.dim, 11),
      "Phím WASD hoặc mũi tên để cuộn, con lăn để phóng to thu nhỏ"
    ),
  tap: () =>
    fn(
      300,
      92,
      ra(104, 46, 14, Tt.hot) +
        Qn(104, 44, !0) +
        Kf(96, 42) +
        ce(214, 38, "chạm = bấm", Tt.text, 13) +
        ce(214, 56, "(như chuột trái)", Tt.dim, 11),
      "Chạm một ngón để chọn hoặc ra lệnh"
    ),
  drag: () =>
    fn(
      300,
      96,
      Kf(44, 22) +
        Sn(36, 20, 4, 20, Tt.cyan) +
        Sn(84, 20, 116, 20, Tt.cyan) +
        ce(62, 92, "một ngón: kéo bản đồ", Tt.dim, 11) +
        Kf(182, 26) +
        Kf(232, 14) +
        Sn(178, 26, 158, 46, Tt.cyan) +
        Sn(268, 16, 290, 2, Tt.cyan) +
        ce(222, 92, "hai ngón: phóng to, nhỏ", Tt.dim, 11),
      "Một ngón kéo bản đồ, hai ngón phóng to thu nhỏ"
    ),
  mini: () =>
    fn(
      300,
      96,
      `<rect x="60" y="10" width="180" height="62" rx="3" fill="#232a40" stroke="${Tt.line}"/><rect x="72" y="20" width="56" height="38" fill="none" stroke="#fff" stroke-width="1.5"/>` +
        [
          [68, 22, "#22d3ee"],
          [68, 41, "#ffb43a"],
          [68, 60, "#4dff9a"],
        ]
          .map(([s, t, e]) => `<circle cx="${s}" cy="${t}" r="3.5" fill="${e}"/>`)
          .join("") +
        fs(206, 30) +
        fs(218, 48) +
        bc(150, 40) +
        ce(150, 90, "bấm vào bản đồ nhỏ để nhảy tới đó", Tt.dim, 11),
      "Bấm vào bản đồ nhỏ để tới chỗ đó, khung vàng là vùng đang xem"
    ),
  res: () =>
    fn(
      300,
      96,
      vc(60, 40, "#cdd8f5") +
        vc(150, 40, "#ff86b4") +
        vc(240, 40, "#6affb0") +
        ce(60, 76, "Thép", "#cdd8f5", 12, "middle", 700) +
        ce(150, 76, "Nguyên Tinh", "#ff86b4", 12, "middle", 700) +
        ce(240, 76, "Plasma", "#6affb0", 12, "middle", 700) +
        ce(60, 91, "mỏ Bắc", Tt.dim, 10) +
        ce(150, 91, "mỏ Giữa", Tt.dim, 10) +
        ce(240, 91, "mỏ Nam", Tt.dim, 10),
      "Ba tài nguyên, mỗi căn cứ khai thác một loại"
    ),
  drop: () =>
    fn(
      300,
      112,
      `<path d="M150 4 q14 8 12 34 h-24 q-2 -26 12 -34z" fill="${Tt.body}" stroke="${Tt.cyan}" stroke-width="2"/><path d="M142 40 l8 18 8 -18z" fill="${Tt.hot}"/>` +
        Sn(186, 10, 186, 68, Tt.hot) +
        ra(150, 86, 46, Tt.hot, "5 4") +
        [
          [122, 86],
          [176, 92],
          [160, 76],
        ]
          .map(([s, t]) => fs(s, t))
          .join("") +
        ce(52, 50, "1. chọn loại quân", Tt.dim, 11) +
        ce(52, 66, "2. bấm chỗ thả", Tt.dim, 11) +
        ce(252, 96, "vòng nổ", Tt.hot, 11),
      "Khoang đổ bộ rơi từ quỹ đạo, nổ lớn khi chạm đất"
    ),
  arty: () =>
    fn(
      300,
      110,
      `<rect x="16" y="78" width="30" height="14" rx="3" fill="${Tt.cyan}"/><path d="M36 78 L58 58" stroke="${Tt.cyan}" stroke-width="5" stroke-linecap="round"/><path d="M58 58 Q150 -34 244 82" fill="none" stroke="${Tt.hot}" stroke-width="2" stroke-dasharray="6 4"/>` +
        Qn(120, 80, !1) +
        Qn(138, 86, !1) +
        ra(31, 88, 34, Tt.red, "4 4") +
        ra(246, 88, 28, Tt.hot) +
        fs(238, 86) +
        fs(256, 90) +
        ce(31, 109, "quá gần: không bắn", Tt.red, 10) +
        ce(150, 104, "đạn bay qua đầu quân mình", Tt.dim, 10),
      "Pháo bắn cầu vồng qua đầu bộ binh, không bắn được mục tiêu quá gần"
    ),
  air: () =>
    fn(
      300,
      96,
      `<rect x="40" y="70" width="34" height="16" rx="3" fill="${Tt.cyan}"/><path d="M50 70 L70 46 M62 70 L82 46" stroke="${Tt.cyan}" stroke-width="4"/>` +
        Sn(86, 42, 188, 22) +
        '<path d="M196 26 q10 -14 18 0 q8 -14 18 0 l-10 -2 -8 8 -8 -8z" fill="#ff3d7a"/>' +
        ce(232, 64, "quái bay", Tt.text, 12) +
        ce(232, 80, "bỏ qua núi, axit", Tt.dim, 11),
      "Pháo phòng không chuyên bắn quái bay"
    ),
  heal: () =>
    fn(
      300,
      80,
      Qn(70, 44, !1) +
        `<path d="M100 40 h88" stroke="${Tt.green}" stroke-width="3" stroke-dasharray="7 5"/><rect x="200" y="28" width="52" height="24" rx="5" fill="${Tt.body}" stroke="${Tt.cyan}"/><path d="M226 8 v14 M219 15 h14" stroke="${Tt.green}" stroke-width="4"/>` +
        ce(70, 72, "thợ sửa", Tt.dim, 11) +
        ce(226, 72, "xe bị hỏng", Tt.dim, 11),
      "Thợ sửa hồi máu cho đồng đội đứng gần"
    ),
  high: () =>
    fn(
      300,
      112,
      `<path d="M20 96 H90 L150 46 H230 L236 96 H280" fill="none" stroke="${Tt.line}" stroke-width="3"/><path d="M90 96 L150 46" stroke="#e1c846" stroke-width="5"/>` +
        Qn(196, 36, !1) +
        Sn(208, 34, 272, 76, Tt.green) +
        ce(90, 70, "dốc lên", "#e1c846", 11) +
        ce(196, 16, "đứng cao", Tt.text, 11) +
        ce(150, 110, "cấp 1: nhìn +15%, bắn +10% · cấp 2: +30%, +20%", Tt.dim, 10.5),
      "Đứng trên cao điểm nhìn xa và bắn xa hơn"
    ),
  fog: () =>
    fn(
      300,
      92,
      `<circle cx="80" cy="44" r="38" fill="rgba(95,216,255,.16)" stroke="${Tt.cyan}" stroke-dasharray="5 4"/>` +
        Qn(80, 44, !1) +
        fs(100, 36) +
        '<rect x="146" y="6" width="146" height="76" rx="16" fill="#1a2036"/>' +
        fs(210, 44, "#4a3050") +
        ce(219, 70, "vùng chưa trinh sát", Tt.dim, 11) +
        ce(80, 90, "tầm nhìn", Tt.cyan, 11),
      "Chỉ thấy và bắn được quái nằm trong tầm nhìn"
    ),
  base: () =>
    fn(
      300,
      92,
      '<rect x="18" y="30" width="44" height="34" rx="5" fill="#ffb43a"/>' +
        bc(40, 46) +
        ce(40, 80, "1. bấm căn cứ", Tt.dim, 11) +
        Sn(70, 46, 188, 46, Tt.green) +
        ra(222, 50, 24, Tt.green, "5 4") +
        bc(222, 46) +
        ce(222, 80, "2. bấm nơi đến", Tt.dim, 11) +
        ce(132, 36, "gập, chạy, dựng lại", Tt.dim, 10.5),
      "Bấm căn cứ rồi bấm nơi muốn rút tới"
    ),
  wave: () =>
    fn(
      300,
      88,
      `<circle cx="46" cy="42" r="28" fill="none" stroke="${Tt.line}" stroke-width="3"/><path d="M46 24 V42 L60 50" stroke="${Tt.hot}" stroke-width="3" fill="none" stroke-linecap="round"/>` +
        ce(46, 84, "1 phút báo trước", Tt.dim, 11) +
        Sn(86, 42, 130, 42) +
        [
          [152, 30],
          [170, 52],
          [190, 32],
          [206, 56],
          [222, 38],
        ]
          .map(([s, t]) => fs(s, t))
          .join("") +
        fs(256, 40, "#b040ff") +
        ce(204, 84, "đợt sau đông gấp 1,5", Tt.dim, 11),
      "Mỗi đợt quái được báo trước một phút, đợt sau đông hơn"
    ),
  strike: (s) =>
    fn(
      300,
      100,
      ra(150, 70, 78, Tt.hot) +
        [
          [108, 70],
          [130, 82],
          [160, 64],
          [188, 76],
          [150, 72],
          [204, 66],
        ]
          .map(([t, e]) => fs(t, e))
          .join("") +
        [110, 148, 192].map((t) => Sn(t + 16, 4, t, 46, Tt.hot, 3)).join("") +
        (s ? "" : oa(16, 14, "F", 32, !0)) +
        ce(258, 24, "mưa 30 quả đạn", Tt.dim, 11),
      "Gọi pháo kích rồi chọn chỗ: 30 quả đạn rơi khắp vòng"
    ),
  crate: () =>
    fn(
      300,
      96,
      Qn(34, 56, !0) +
        Sn(52, 54, 106, 54, Tt.green) +
        `<circle cx="140" cy="54" r="30" fill="rgba(95,216,255,.18)"/><rect x="124" y="42" width="32" height="24" rx="3" fill="#3a5f86" stroke="${Tt.cyan}" stroke-width="2"/><path d="M124 52 h32 M140 42 v24" stroke="${Tt.cyan}" stroke-width="1.6"/>` +
        Sn(176, 54, 206, 54, Tt.hot) +
        vc(230, 48, "#cdd8f5") +
        vc(258, 48, "#ff86b4") +
        vc(286, 48, "#6affb0") +
        ce(140, 90, "đi ngang qua là nhặt", Tt.dim, 11) +
        ce(258, 90, "+ cả ba loại", Tt.dim, 11),
      "Cho quân đi ngang qua thùng hàng để nhận tài nguyên"
    ),
  mine: () => {
    let s = (t, e) =>
      `<path d="M${t - 24} 70 L${t} 24 L${t + 24} 70 M${t - 14} 52 h28" stroke="${Tt.line}" stroke-width="3" fill="none"/><circle cx="${t}" cy="20" r="7" fill="${e}"/><ellipse cx="${t}" cy="72" rx="34" ry="8" fill="none" stroke="${e}" stroke-width="2"/>`;
    return fn(
      300,
      100,
      s(70, "#ffcf4a") +
        Qn(128, 60, !1) +
        Sn(142, 56, 188, 56, Tt.green) +
        s(232, "#35f0d0") +
        Qn(232, 62, !1) +
        ce(70, 96, "chưa chiếm: đèn vàng", Tt.dim, 11) +
        ce(232, 96, "đang giữ: đèn xanh", Tt.dim, 11),
      "Đưa quân vào mỏ phụ để chiếm"
    );
  },
  den: () =>
    fn(
      300,
      100,
      '<ellipse cx="236" cy="52" rx="34" ry="28" fill="#3b1140" stroke="#ff5d9a" stroke-width="2.5"/><ellipse cx="236" cy="52" rx="14" ry="12" fill="#ff2a7a" opacity=".8"/>' +
        [
          [186, 34],
          [176, 62],
          [196, 76],
        ]
          .map(([s, t]) => fs(s, t))
          .join("") +
        `<ellipse cx="236" cy="52" rx="60" ry="46" fill="none" stroke="${Tt.red}" stroke-dasharray="5 4"/><rect x="24" y="40" width="34" height="18" rx="4" fill="${Tt.cyan}"/><path d="M58 49 h22" stroke="${Tt.cyan}" stroke-width="4"/>` +
        Sn(88, 49, 164, 49, Tt.green) +
        ce(62, 28, "cho quân đi vào", Tt.green, 11) +
        ce(92, 94, "vòng đỏ: không thả, không xây", Tt.red, 11),
      "Ổ quái: không thả quân gần ổ, phải cho quân đi tới phá"
    ),
  upgrade: () =>
    fn(
      300,
      86,
      [
        ["Sát thương", "+25%", Tt.hot],
        ["Máu giáp", "+25%", Tt.green],
        ["Tốc độ", "+15%", Tt.cyan],
      ]
        .map(([s, t, e], n) => {
          let i = 50 + n * 100;
          return (
            Sn(i, 46, i, 12, e, 6) +
            ce(i, 64, s, Tt.text, 12) +
            ce(i, 80, t + " mỗi bậc", Tt.dim, 11)
          );
        })
        .join(""),
      "Ba loại nâng cấp: sát thương, máu giáp, tốc độ"
    ),
  keys: (s) =>
    fn(
      300,
      40,
      s.map((t, e) => oa(150 - s.length * 19 + e * 38, 6, t, 32, !0)).join(""),
      "Phím tắt " + s.join(" ")
    ),
  terrain: (s) =>
    `<ul class="swatches">${s.map((t) => `<li><i style="background:${ui[re[t]].color}"></i><span><b>${ui[re[t]].name}</b> ${ui[re[t]].note}</span></li>`).join("")}</ul>`,
  cards: (s, t) =>
    `<ul class="cards">${s.map(([e, n, i]) => `<li><img src="${t[e]}" alt=""><span><b>${n}</b> ${i}</span></li>`).join("")}</ul>`,
};
var _c = class {
  constructor(t, e) {
    ((this.sfx = t), (this.voiceOn = !0), (this.mini = !1));
    let n = (this.el = document.createElement("div"));
    ((n.id = "coach"),
      (n.hidden = !0),
      (n.innerHTML = `<div id="coachFig">${KS}</div>
      <section class="panel" id="coachBox" aria-label="Hướng dẫn">
        <div id="cHead"><b class="num">${Ly}</b><span id="cStep"></span></div>
        <h3 class="num" id="cTitle"></h3>
        <div id="cBody"><p id="cText" aria-live="polite"></p><div id="cArt"></div></div>
        <ul id="cTasks"></ul>
        <div id="cToc" hidden></div>
        <div id="cBtns">
          <button id="cPrev">◀ Trước</button>
          <button id="cNext" title="Phím Enter">Tiếp ▶</button>
          <button id="cExtra" hidden></button>
          <button id="cLook" title="Đưa máy quay về chỗ đang giảng">Chỉ lại chỗ</button>
          <button id="cList">Mục lục</button>
          <button id="cVoice">Giọng đọc: bật</button>
          <button id="cMin">Thu gọn</button>
          <button id="cExit">Thoát</button>
        </div>
      </section>`),
      document.body.append(n));
    let i = (o) => n.querySelector("#" + o);
    ((this.$ = i),
      (i("cPrev").onclick = (o) => {
        (o.target.blur(), e.prev());
      }),
      (i("cNext").onclick = (o) => {
        (o.target.blur(), e.next());
      }),
      (i("cExtra").onclick = (o) => {
        (o.target.blur(), e.extra());
      }),
      (i("cLook").onclick = (o) => {
        (o.target.blur(), e.look());
      }),
      (i("cList").onclick = (o) => {
        (o.target.blur(), this.setToc(i("cToc").hidden));
      }),
      (i("cVoice").onclick = (o) => {
        (o.target.blur(),
          (this.voiceOn = !this.voiceOn),
          (o.target.textContent = "Giọng đọc: " + (this.voiceOn ? "bật" : "tắt")),
          this.voiceOn ? this.speak() : this.hush());
      }),
      (i("cMin").onclick = (o) => {
        (o.target.blur(), this.setMini(!this.mini));
      }),
      (i("cExit").onclick = () => e.exit()),
      (this.full = ""),
      (this.shown = 0),
      (this.plain = ""),
      (this.clock = 0),
      (this.blink = 2),
      (this.mouthT = 0),
      (this.blipAt = 0),
      (this.cheer = 0),
      (this.pointing = !1));
    let r = () => {
      this.viVoice =
        window.speechSynthesis?.getVoices().find((o) => /^vi\b|^vi[-_]/i.test(o.lang)) || null;
    };
    (r(), window.speechSynthesis?.addEventListener?.("voiceschanged", r), (this.pick = r));
  }
  extra(t) {
    let e = this.$("cExtra");
    ((e.hidden = !t), (e.textContent = t || ""));
  }
  setToc(t) {
    ((this.$("cToc").hidden = !t), this.el.classList.toggle("toc", t), t && this.setMini(!1));
  }
  setMini(t) {
    ((this.mini = t),
      this.el.classList.toggle("mini", t),
      (this.$("cMin").textContent = t ? "Mở rộng" : "Thu gọn"));
  }
  toc(t, e) {
    let n = this.$("cToc");
    n.textContent = "";
    for (let i of t) {
      let r = document.createElement("h4");
      ((r.textContent = i.name), n.append(r));
      for (let o of i.steps) {
        let a = document.createElement("button");
        ((a.textContent = `${o.i + 1}. ${o.title}`),
          (a.dataset.i = o.i),
          (a.onclick = () => {
            (this.setToc(!1), e(o.i));
          }),
          n.append(a));
      }
    }
  }
  show(t, e, n) {
    ((this.el.hidden = !1),
      this.setToc(!1),
      this.setMini(!1),
      (this.$("cStep").textContent = `${t.chapter} · bài ${e + 1}/${n}`),
      (this.$("cTitle").textContent = t.title),
      (this.$("cArt").innerHTML = t.art || ""),
      this.el.classList.toggle("wide", this.$("cArt").querySelectorAll(".cards li").length > 4),
      (this.$("cBody").scrollTop = 0),
      (this.$("cPrev").disabled = e === 0));
    for (let i of this.$("cToc").querySelectorAll("button"))
      i.classList.toggle("on", +i.dataset.i === e);
    (this.tasks(t.tasks || [], 0), this.say(t.text));
  }
  tasks(t, e) {
    this.$("cTasks").innerHTML = t
      .map(
        (r, o) =>
          `<li class="${o < e ? "done" : o === e ? "now" : ""}"><i>${o < e ? "✔" : "☐"}</i><span>${r}</span></li>`
      )
      .join("");
    let n = this.$("cNext"),
      i = e >= t.length;
    ((n.textContent = i ? "Tiếp ▶" : "Bỏ qua ▶"), n.classList.toggle("pulse", i && t.length > 0));
  }
  say(t) {
    ((this.full = t), (this.shown = 0));
    let e = document.createElement("div");
    ((e.innerHTML = t.replace(/<br\s*\/?>/g, ". ").replace(/<\/(li|p)>/g, ". ")),
      (this.plain = e.textContent
        .replace(/\s+/g, " ")
        .replace(/[◀▶▲◎═☣≋▭▦✦✸⛏]/g, "")
        .trim()),
      (this.$("cText").innerHTML = ""),
      this.hush(),
      this.speak());
  }
  praise(t) {
    ((this.cheer = 1.6),
      this.say(this.full + `<br><em>${t}</em>`),
      (this.shown = this.full.length - t.length - 9),
      this.hush(),
      this.speak(t));
  }
  speak(t) {
    if (
      !(!this.voiceOn || this.sfx.muted || this.el.hidden || !window.speechSynthesis) &&
      (this.viVoice || this.pick(), !!this.viVoice)
    )
      for (let e of (t || this.plain).match(/[^.!?;:]+[.!?;:]*/g) || []) {
        if (!e.trim()) continue;
        let n = new SpeechSynthesisUtterance(e.trim());
        ((n.voice = this.viVoice),
          (n.lang = this.viVoice.lang),
          (n.rate = 1.06),
          speechSynthesis.speak(n));
      }
  }
  hush() {
    window.speechSynthesis?.cancel();
  }
  hide() {
    ((this.el.hidden = !0), this.hush());
  }
  cut(t) {
    let e = "",
      n = 0,
      i = 0,
      r = this.full;
    for (; i < r.length && n < t;) {
      if (r[i] === "<") {
        let o = r.indexOf(">", i);
        ((e += r.slice(i, o + 1)), (i = o + 1));
        continue;
      }
      ((e += r[i++]), n++);
    }
    return e;
  }
  update(t, e) {
    if (this.el.hidden) return;
    ((this.clock += t), (this.pointing = e));
    let n = this.shown < this.full.length;
    if (n) {
      let u = this.shown | 0;
      if (
        ((this.shown = Math.min(this.full.length, this.shown + t * 70)), (this.shown | 0) !== u)
      ) {
        this.$("cText").innerHTML = this.cut(this.shown | 0);
        let h = this.$("cBody");
        if (
          (h.scrollHeight - h.clientHeight > 4 &&
            (h.scrollTop = Math.min(
              h.scrollTop + 2,
              this.$("cText").offsetHeight - h.clientHeight + 6
            )),
          this.voiceOn && !this.viVoice && this.shown > this.blipAt + 3)
        ) {
          this.blipAt = this.shown;
          let p = 430 + Math.random() * 190;
          this.sfx.ui(p, p * 0.9, 0.045, 0.035, "triangle");
        }
      }
    } else this.blipAt = 0;
    let i = n || (window.speechSynthesis?.speaking ?? !1),
      r = (u) => this.el.querySelector(u);
    if (((this.mouthT -= t), this.mouthT <= 0)) {
      this.mouthT = 0.07 + Math.random() * 0.07;
      let u = i ? Math.random() : 0;
      (r("#lamOpen").setAttribute("opacity", u > 0.35 ? 1 : 0),
        r("#lamOpen").setAttribute("ry", (1.5 + u * 3.6).toFixed(1)),
        r("#lamMouth").setAttribute("opacity", u > 0.35 ? 0 : 1));
    }
    ((this.blink -= t),
      r("#lamEyes").setAttribute(
        "transform",
        this.blink < 0.12 ? "translate(0 57.6) scale(1 .1)" : ""
      ),
      this.blink <= 0 && (this.blink = 1.8 + Math.random() * 3),
      (this.cheer = Math.max(0, this.cheer - t)));
    let o = Math.sin(this.clock * 2) * 1.1,
      a = i ? Math.sin(this.clock * 7) * 1.3 : 0;
    (r("#lamHead").setAttribute(
      "transform",
      `translate(0 ${(o * 0.6).toFixed(2)}) rotate(${a.toFixed(2)} 84 92)`
    ),
      r("#lamBody").setAttribute("transform", `translate(0 ${(o * 0.25).toFixed(2)})`));
    let c =
      this.cheer > 0
        ? -34 + Math.sin(this.clock * 12) * 6
        : e
          ? -4 + Math.sin(this.clock * 4) * 5
          : 30;
    ((this.armA = (this.armA ?? 30) + (c - (this.armA ?? 30)) * Math.min(1, t * 8)),
      r("#lamArm").setAttribute("transform", `rotate(${this.armA.toFixed(1)} 108 116)`));
    let l = this.cheer > 0 ? "M76 80 q8 9 17 0" : "M76 82 q8 4 17 0";
    r("#lamMouth").setAttribute("d", l);
  }
};
