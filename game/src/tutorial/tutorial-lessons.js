/**
 * Hướng dẫn tân thủ: các bài học, điều kiện hoàn thành, sân tập.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Om = Math.PI * 2;
var Iy = "#ffd04a";
var ri = Math.hypot;
var Dy = [1600, 1200, 900];
var ZS = new Set(["land", "cannon", "boom", "cache", "spawn", "wipe"]);
var QS = (s, t, e, n, i = 30) => s.defs.find((r) => r.type === t && ri(r.x - e, r.z - n) < i);
function Mc(s, t, e, n, i = 24) {
  return QS(s, t, e, n, i) || s.spawnDef(t, e, n);
}
function Bs(s, t, e) {
  let n = s.defs.filter((i) => i.type === "xa_thu" && ri(i.x - t, i.z - e) < 26);
  for (let i = n.length; i < 4; i++)
    n.push(s.spawnDef("xa_thu", t + (i % 2) * 8 - 4, e + (i >> 1) * 8 - 4));
  return n;
}
function zr(s, t, e, n, i, r) {
  let o = [];
  for (let a = 0; a < e; a++) {
    let c = a * 2.4,
      l = Math.sqrt((a + 0.5) / e) * r,
      u = s.g.spawnMon(t[a % t.length], n + Math.cos(c) * l, i + Math.sin(c) * l, 1);
    u && ((u.speed *= 0.08), (u.dummy = !0), o.push(u));
  }
  return o;
}
var wc = (s) => !s || s.every((t) => t.hp <= 0 || t.gone);
var JS = (s, t) => s.g.works.some((e) => e.type === t && e.prog >= 1);
var Uy = (s, t) =>
  s.g.works.some((e) => e.type === t) || s.g.pods.some((e) => !e.done && e.type === t);
var Hm = (s, t) => s.api.getMode() === t;
var Zf = (s) => {
  for (let z of [45, 150, 255]) Bs(s.g, 50, z);
};
var Kh = (s, t) => s.seen.some((e) => e.k === "land" && e.type === t);
var tE = (s, t, e, n) => s.g.order(new Set(t.map((i) => i.id)), e, n);
var Sc = (s, t, e) => [
  { t: `Mở thẻ Công trình, chọn ${t} (phím ${e})`, done: (n) => Hm(n, "b:" + s) || Uy(n, s) },
  { t: "Đặt vào vòng vàng", done: (n) => Uy(n, s) },
  { t: "Chờ dựng xong", done: (n) => JS(n, s) },
];
var Ec = (s, t, e) => (n, i) =>
  i === 0
    ? [{ ui: '#tabs [data-v="xay"]' }, { ui: "#w_" + s }, { x: t, z: e, r: Math.max(10, oe[s].r), label: "đặt ở đây" }]
    : i === 1
      ? [{ x: t, z: e, r: Math.max(10, oe[s].r), label: "đặt ở đây" }]
      : [{ x: t, z: e, r: Math.max(10, oe[s].r) }];
var Qf = [
  ["xa_thu", "Xạ Thủ", `một lần thả ra đủ tổ ${ee.xa_thu.squad} người; cả tổ dồn vào một con, đứng sát nhau thì bắn mau hơn.`],
  ["ban_tia", "Bắn Tỉa", `tổ ${ee.ban_tia.squad} người; mỗi phát hạ gọn một con quái nhỏ, bắn rất xa, nhắm chỉ huy bầy, Tế Tinh và quái to trước, bị áp sát thì lùi.`],
  ["ong_phong", "Chống Tăng", `tổ ${ee.ong_phong.squad} người; đạn plasma nổ, sát thương gấp 3 lên quái to.`],
  ["cong_binh", "Thợ Sửa", `tổ ${ee.cong_binh.squad} người; hồi máu cho đồng đội và căn cứ ở gần, đèn cắt plasma tự bắn quái trong tầm ngắn.`],
];
var eE = [
  ["phao_thu", "Pháo Thủ", `tổ ${ee.phao_thu.squad} người; giáp dày, súng quay nòng và loạt tên lửa vai.`],
  ["xe_tang", "Xe Tăng", "đứng yên là hạ giáp chắn đòn và kéo quái về mình; pháo nòng lớn, cán quái nhỏ khi chạy."],
  ["phun_lua", "Xe Phun Lửa", "lưỡi lửa hình quạt, đốt cả đám."],
  ["phong_khong", "Phòng Không", "chỉ bắn quái bay, cực đau."],
  ["phao", "Pháo Binh", "bắn xa nhất, đạn cầu vồng, nổ rộng; quái trúng đạn mà còn sống thì chậm lại 2 giây."],
  ["ten_lua", "Xe Tên Lửa", "loạt 16 quả rải thảm, để lại vùng cháy."],
];
var Ny = [
  ["tru", "Trụ Súng (5)", "tự bắn quái lại gần."],
  ["sieu_phao", "Siêu Pháo (6)", "đại bác đứng yên, tầm rất xa."],
  ["sua_chua", "Sửa Chữa (7)", "hồi máu quân, công trình, căn cứ quanh nó."],
  ["quan_sat", "Quan Sát (4)", "mở rộng tầm nhìn."],
];
var By = [
  ["bo", "Bọ Mảnh", "con thường, rất đông."],
  ["khuyen", "Khuyển Thạch", "chạy nhanh, vồ xa."],
  ["coc", "Cóc Phun", "phun axit từ xa."],
  ["doi", "Dơi Tinh Thể", "biết bay."],
  ["no", "Bọ Nổ", "áp sát là nổ, giữ xa."],
  ["giap", "Giáp Trùng", "vỏ dày đỡ đạn súng."],
  ["gai", "Gai Bắn", "bắn gai tầm xa."],
  ["te", "Tế Tinh", "hồi máu cho bầy: diệt trước."],
  ["me", "Tổ Mẹ", "liên tục đẻ quái con."],
  ["phi", "Phi Thạch", "bay cao, thả axit."],
  ["phun_axit", "Phun Axit", "bay, bắn axit xa vào lính rìa đội hình, trúng là ăn mòn 3 giây."],
  ["mau_bao_tu", "Mẫu Bào Tử", "bay chậm, thả 3 quả bào tử vào chỗ lính đông: thấy vòng tím thì tản ra."],
  ["vuong_duc", "Vương Dực", "bay nhanh, bổ nhào cắp lính đứng lẻ."],
  ["cu", "Cự Thạch", "to lớn, nện nát công trình."],
  ["chua", "Chúa Tinh Thạch", "trùm; con ở đợt cuối không sợ pháo kích và khoang đổ bộ."],
];
var nE = [
  {
    ch: "Làm quen",
    title: "Chào chỉ huy!",
    art: () => ve.welcome(),
    cam: [75, 150, 190, 250],
    text: () =>
      "Chào chỉ huy, tôi là <b>Tướng Pháo binh</b>, lo hỏa lực cho cả hạm đội. Hôm nay tôi kèm chỉ huy ở sân tập. Thế kỷ 31, trạm khai thác lớn nhất của ta trên hành tinh mới đang bị quái tinh thạch kéo tới từ phía đông. Có ba thứ phải giữ: <b>Siêu Căn Cứ</b>, <b>thợ mỏ</b> và <b>mỏ</b>. <b>Mất căn cứ là thua</b>; mất thợ và mỏ thì hết quặng để gọi quân. Ở sân tập này quái rất yếu, cứ thử thoải mái. Bấm <b>Tiếp</b> để bắt đầu.",
    setup: Zf,
    focus: (s) => s.g.bases.map((t) => ({ x: t.x, z: t.z, r: kn + 4, label: "Siêu Căn Cứ" })),
  },
  {
    ch: "Làm quen",
    title: (s) => (s.touch ? "Chạm để chọn quân" : "Chuột trái: chọn quân"),
    art: (s) => (s.touch ? ve.tap() : ve.select()),
    cam: [62, 150, 80, 56],
    text: (s) =>
      s.touch
        ? "Bộ binh của ta đi theo <b>tổ đội</b>. <b>Chạm một ngón</b> vào một người lính trong vòng vàng là chọn cả tổ. Thẻ nhỏ trên đầu ghi số người, cấp và máu chung của tổ; chạm vào thẻ cũng được."
        : "Bộ binh của ta đi theo <b>tổ đội</b>. Đưa con trỏ vào một người lính trong vòng vàng rồi <b>bấm chuột trái</b> một cái là chọn cả tổ. Thẻ nhỏ trên đầu ghi số người, cấp và máu chung của tổ; bấm vào thẻ cũng được.",
    setup: (s) => {
      (Bs(s.g, 46, 150), s.api.clear());
    },
    tasks: [{ t: "Chọn một tổ lính", done: (s) => s.sel.size >= 1 }],
    focus: () => [{ x: 46, z: 150, r: 19, label: "tổ đội của bạn" }],
  },
  {
    ch: "Làm quen",
    title: "Ra lệnh di chuyển",
    art: (s) => (s.touch ? ve.tap() : ve.move()),
    cam: [74, 140, 96, 66],
    text: (s) =>
      `Đang chọn lính thì <b>${s.touch ? "chạm" : "bấm chuột trái"} xuống đất</b> ở chỗ muốn đến. Hãy đưa lính vào vòng vàng. Lính tự tìm đường tránh núi; khi quanh đó không có quái, chúng hành quân nhanh gấp 2,2. Lính <b>vừa đi vừa bắn</b>; riêng Pháo Binh, Xe Tên Lửa và Pháo Phòng Không phải đứng lại mới bắn.`,
    setup: (s) => {
      let t = Bs(s.g, 46, 150);
      s.sel.size || s.api.select(t);
    },
    tasks: [
      {
        t: "Đưa lính vào vòng vàng",
        done: (s) => s.g.defs.some((t) => ri(t.x - 96, t.z - 130) < 15),
      },
    ],
    focus: () => [{ x: 96, z: 130, r: 13, label: "đi tới đây" }],
  },
  {
    ch: "Làm quen",
    title: (s) => (s.touch ? "Thôi chọn quân" : "Chuột phải: bỏ chọn"),
    art: (s) => (s.touch ? ve.tap() : ve.right()),
    cam: [80, 140, 100, 70],
    text: (s) =>
      s.touch
        ? "Muốn thôi chọn, bấm nút <b>Bỏ chọn</b> ở thanh dưới. Làm vậy trước khi chạm chỗ khác, để quân không chạy theo."
        : "Muốn thôi chọn, <b>bấm chuột phải</b> (hoặc phím <b>Esc</b>, hoặc nút <b>Bỏ chọn</b> ở thanh dưới). Đang cầm một loại quân để thả mà đổi ý cũng bấm chuột phải để hủy.",
    setup: (s) => {
      s.api.select(Bs(s.g, 96, 130));
    },
    tasks: [{ t: "Bỏ chọn", done: (s) => s.sel.size === 0 && s.age > 0.4 }],
    focus: () => [{ ui: "#clear" }],
  },
  {
    ch: "Làm quen",
    title: "Chọn nhiều quân một lúc",
    art: (s) => (s.touch ? ve.tap() : ve.box()),
    cam: [52, 150, 80, 60],
    text: (s) =>
      s.touch
        ? "Trên màn cảm ứng, kéo một ngón là để trượt bản đồ. Muốn chọn mọi tổ cùng loại, <b>chạm đúp</b> thật nhanh vào một người lính."
        : "<b>Giữ chuột trái và kéo</b> thành một ô phủ lên hai tổ lính rồi thả tay; ô chạm một người là lấy cả tổ. Giữ thêm <b>Shift</b> để chọn cộng dồn. Chọn xong, một cú bấm xuống đất sẽ đưa cả đội đi.",
    setup: (s) => {
      (s.api.clear(), Bs(s.g, 46, 148), Bs(s.g, 80, 148));
    },
    tasks: [{ t: "Chọn hai tổ cùng lúc", done: (s) => new Set(s.g.defs.filter((d) => s.sel.has(d.id) && d.sq).map((d) => d.sq)).size >= 2 }],
    focus: () => [{ x: 63, z: 148, r: 30, label: "hai tổ lính" }],
  },
  {
    ch: "Làm quen",
    only: "mouse",
    title: "Bấm đúp: chọn cùng loại",
    art: () => ve.dbl(),
    cam: [52, 150, 90, 64],
    text: () =>
      "<b>Bấm đúp</b> vào một người lính để chọn mọi tổ cùng loại đang thấy trên màn hình. Nhanh hơn kéo ô khi quân đứng rải rác.",
    setup: (s) => {
      (s.api.clear(), Bs(s.g, 46, 148), Bs(s.g, 80, 148));
    },
    tasks: [{ t: "Bấm đúp vào một Xạ Thủ", done: (s) => s.notes.has("dbl") && s.sel.size >= 5 }],
    focus: () => [{ x: 63, z: 148, r: 30 }],
  },
  {
    ch: "Làm quen",
    title: "Cuộn và phóng to bản đồ",
    art: (s) => (s.touch ? ve.drag() : ve.scroll()),
    cam: [110, 150, 160, 120],
    text: (s) =>
      s.touch
        ? "<b>Kéo một ngón</b> để trượt bản đồ. <b>Chụm hai ngón</b> để thu nhỏ, <b>xòe ra</b> để phóng to."
        : "Để trượt bản đồ, <b>đưa chuột sát mép màn hình</b> về phía muốn xem, hoặc <b>giữ nút phải</b> (hay nút giữa) rồi kéo. <b>W A S D</b> và phím mũi tên cũng được. <b>Lăn con lăn</b> để phóng to, thu nhỏ.",
    setup: (s) => {
      Bs(s.g, 96, 140);
    },
    tasks: [
      {
        t: "Cuộn bản đồ sang chỗ khác",
        done: (s) => s.base && ri(s.view.cx - s.base.cx, s.view.cz - s.base.cz) > 35,
      },
      {
        t: "Phóng to hoặc thu nhỏ",
        done: (s) => s.base && Math.abs(Math.log(s.view.zoom / s.base.zoom)) > 0.14,
      },
    ],
  },
  {
    ch: "Làm quen",
    title: "Bản đồ nhỏ và ba thẻ",
    art: () => ve.mini(),
    cam: [90, 150, 180, 140],
    mini: !0,
    text: (s) =>
      `Góc phải là <b>bản đồ nhỏ</b>: bấm hoặc kéo trên đó để nhảy tới nơi khác. Chấm xanh là quân ta, chấm đỏ là quái. ${s.touch ? "Nút <b>Toàn bản đồ</b>" : "Phím <b>M</b>"} mở bản đồ toàn cảnh. Bên trái là ba <b>thẻ</b>: <b>Siêu Căn Cứ</b>, <b>Mỏ phụ</b>, <b>Thợ mỏ</b>. Bấm thẻ${s.touch ? "" : " (hoặc phím <b>1 2 3</b>)"} để tới ngay chỗ đó; thẻ nhấp nháy đỏ nghĩa là đang bị đánh.`,
    setup: Zf,
    tasks: [
      { t: "Nhảy tới nơi khác bằng bản đồ nhỏ hoặc một thẻ", done: (s) => s.notes.has("jump") },
    ],
    focus: () => [{ ui: "#mini", label: "bản đồ nhỏ" }, { ui: "#bases" }],
  },
  {
    ch: "Tài nguyên và quân",
    title: "Ba loại tài nguyên",
    art: () => ve.res(),
    cam: [60, 150, 130, 240],
    text: () =>
      "Thanh trên cùng là kho chung: <b>Thép</b>, <b>Nguyên Tinh</b>, <b>Plasma</b>. Số xanh là lượng về mỗi giây: <b>càng nhiều mỏ có thợ khoan, số này càng lớn</b>; dòng nhỏ bên dưới ghi phần về từ mỏ phụ. Số chuyển đỏ là vừa mất mỏ hoặc thợ bỏ chạy. Gọi quân cần đủ các loại ghi trên nút; <b>chỉ đơn vị cơ giới mới cần Plasma</b>. Sân tập tự bù tài nguyên cho bạn, trận thật thì không.",
    setup: Zf,
    focus: (s) => [
      { ui: "#top" },
      ...s.g.bases.map((t) => ({ x: t.x, z: t.z, r: kn + 3, label: "đào cả ba loại" })),
    ],
  },
  {
    ch: "Tài nguyên và quân",
    title: "Thả quân từ quỹ đạo",
    art: () => ve.drop(),
    cam: [96, 140, 96, 70],
    text: (s) =>
      `Quân <b>rơi từ trời xuống trong khoang đổ bộ</b>, thả được ở gần như mọi chỗ đất trống. Bấm nút <b>Xạ Thủ</b>${s.touch ? "" : " (phím <b>Z</b>)"} ở thanh dưới, rồi ${s.touch ? "chạm" : "bấm"} chỗ muốn thả. Cả tổ bộ binh ngồi chung <b>một khoang lớn</b>: số <b>×8</b> trên nút là số người. Vòng xanh là thả được, vòng đỏ là không.`,
    setup: (s) => {
      (s.api.clear(), s.api.tab("quan"));
    },
    tasks: [
      {
        t: "Chọn Xạ Thủ ở thanh dưới",
        done: (s) =>
          Hm(s, "xa_thu") ||
          Kh(s, "xa_thu") ||
          s.g.pods.some((t) => !t.done && t.type === "xa_thu"),
      },
      { t: "Thả xuống vòng vàng", done: (s) => Kh(s, "xa_thu") },
    ],
    focus: (s, t) =>
      t === 0
        ? [
            { ui: "#d_xa_thu", label: "Xạ Thủ" },
            { x: 96, z: 140, r: 13, label: "thả ở đây" },
          ]
        : [{ x: 96, z: 140, r: 13, label: "thả ở đây" }],
  },
  {
    ch: "Tài nguyên và quân",
    clear: !0,
    title: "Khoang đổ bộ cũng là vũ khí",
    art: () => ve.drop(),
    cam: [102, 180, 90, 64],
    text: (s) =>
      `Chỗ khoang chạm đất sẽ <b>nổ lớn và chỉ làm hại quái</b>. Hãy thả một <b>Xe Tăng</b>${s.touch ? "" : " (phím <b>Y</b>)"} thẳng vào đám quái trong vòng vàng.`,
    setup: (s) => {
      (s.api.clear(),
        s.api.tab("quan"),
        (s.mem.d = zr(s, ["bo", "bo", "khuyen"], 16, 106, 182, 13)));
    },
    tick: (s) => {
      !s.done &&
        wc(s.mem.d) &&
        !s.g.pods.some((t) => !t.done) &&
        (s.mem.d = zr(s, ["bo", "bo", "khuyen"], 14, 106, 182, 13));
    },
    tasks: [
      {
        t: "Thả Xe Tăng vào giữa đám quái",
        done: (s) =>
          s.seen.some(
            (t) => t.k === "land" && t.type === "xe_tang" && ri(t.x - 106, t.z - 182) < 36
          ),
      },
    ],
    focus: () => [{ ui: "#d_xe_tang" }, { x: 106, z: 182, r: 15, label: "thả vào đàn quái" }],
  },
  {
    ch: "Tài nguyên và quân",
    title: "Lính bộ binh",
    art: (s) => ve.cards(Qf, s.icons),
    cam: [70, 184, 74, 44],
    text: () =>
      "Đây là bốn loại lính thường: rẻ, không cần Plasma, đi lọt cả khe hẹp. Mỗi loại một việc, xem bảng dưới.",
    setup: (s) => {
      (s.api.clear(), Qf.forEach(([t], e) => Mc(s.g, t, 52 + e * 13, 186, 8)));
    },
    focus: () => Qf.map(([s, t], e) => ({ x: 52 + e * 13, z: 186, r: 5.5 })),
  },
  {
    ch: "Tài nguyên và quân",
    title: "Thiết giáp và pháo binh",
    art: (s) => ve.cards(eE, s.icons),
    cam: [96, 196, 130, 66],
    text: () =>
      "Đơn vị cơ giới cần <b>Plasma</b>: to, trâu, đánh mạnh, nâng cấp được. Xe lớn không chui qua khe hẹp nhưng cán được đá rời.",
    setup: (s) => {
      (s.api.clear(),
        ["xe_tang", "phao_thu", "phao", "phun_lua", "phong_khong", "ten_lua"].forEach((t, e) =>
          Mc(s.g, t, 46 + e * 21, 204, 10)
        ));
    },
    focus: () => [{ x: 98, z: 204, r: 64, label: "đội cơ giới" }],
  },
  {
    ch: "Tài nguyên và quân",
    clear: !0,
    title: "Pháo binh bắn qua đầu",
    art: () => ve.arty(),
    cam: [112, 196, 120, 74],
    text: (s) =>
      `Thả một khẩu <b>Pháo Binh</b>${s.touch ? "" : " (phím <b>G</b>)"} vào vòng vàng. Pháo hạ càng, nâng nòng rồi tự nã vào chỗ quái đông nhất. Vòng đỏ nét đứt quanh pháo đang chọn là <b>vùng quá gần, không bắn được</b>. Pháo chỉ bắn được quái mà quân ta nhìn thấy.`,
    setup: (s) => {
      (s.api.clear(),
        s.api.tab("quan"),
        (s.g.defs = s.g.defs.filter((t) => t.type !== "phao")),
        (s.mem.d = zr(s, ["bo", "bo", "khuyen"], 22, 146, 198, 13)));
    },
    tick: (s) => {
      s.n < 2 && wc(s.mem.d) && (s.mem.d = zr(s, ["bo", "bo", "khuyen"], 20, 146, 198, 13));
    },
    tasks: [
      { t: "Thả Pháo Binh vào vòng vàng", done: (s) => Kh(s, "phao") },
      { t: "Xem pháo khai hỏa", done: (s) => s.seen.some((t) => t.k === "cannon") },
    ],
    focus: (s, t) =>
      t === 0
        ? [
            { ui: "#d_phao" },
            { x: 90, z: 198, r: 12, label: "đặt pháo" },
            { x: 146, z: 198, r: 16, label: "quái" },
          ]
        : [{ x: 146, z: 198, r: 18 }],
  },
  {
    ch: "Tài nguyên và quân",
    clear: !0,
    title: "Đối phó quái bay",
    art: () => ve.air(),
    cam: [116, 152, 96, 66],
    text: (s) =>
      `Quái bay bỏ qua núi và hồ axit, đạn pháo không chạm tới. Hãy thả <b>Phòng Không</b>${s.touch ? "" : " (phím <b>N</b>)"} vào vòng vàng để bắn hạ bầy dơi.`,
    setup: (s) => {
      (s.api.clear(),
        s.api.tab("quan"),
        (s.g.defs = s.g.defs.filter((t) => t.type !== "phong_khong")),
        (s.mem.d = zr(s, ["doi"], 7, 142, 150, 12)));
    },
    tasks: [
      { t: "Thả Phòng Không vào vòng vàng", done: (s) => Kh(s, "phong_khong") || wc(s.mem.d) },
      { t: "Bắn hạ hết dơi", done: (s) => wc(s.mem.d) },
    ],
    focus: (s, t) =>
      t === 0
        ? [
            { ui: "#d_phong_khong" },
            { x: 96, z: 152, r: 11, label: "đặt ở đây" },
            { x: 142, z: 150, r: 15, label: "dơi" },
          ]
        : [{ x: 142, z: 150, r: 17 }],
  },
  {
    ch: "Tài nguyên và quân",
    title: "Sửa chữa",
    art: () => ve.heal(),
    cam: [92, 130, 70, 50],
    text: (s) =>
      `Chiếc xe tăng này đang hỏng. Thả một <b>Thợ Sửa</b>${s.touch ? "" : " (phím <b>V</b>)"} ngay cạnh nó: thợ tự hồi máu cho đồng đội và căn cứ ở gần.`,
    setup: (s) => {
      (s.api.clear(),
        s.api.tab("quan"),
        (s.g.defs = s.g.defs.filter(
          (e) => e.type !== "cong_binh" && !(e.type === "xe_tang" && ri(e.x - 92, e.z - 130) < 20)
        )));
      let t = s.g.spawnDef("xe_tang", 92, 130);
      ((t.hp = t.max * 0.6), (s.mem.t = t), s.api.select([t]));
    },
    tasks: [
      { t: "Thả Thợ Sửa cạnh xe tăng", done: (s) => Kh(s, "cong_binh") },
      { t: "Chờ xe hồi quá 3/4 máu", done: (s) => s.mem.t.hp > s.mem.t.max * 0.75 },
    ],
    focus: (s, t) =>
      t === 0
        ? [{ ui: "#d_cong_binh" }, { x: 92, z: 130, r: 16, label: "thả cạnh xe" }]
        : [{ x: 92, z: 130, r: 16 }],
  },
  {
    ch: "Tài nguyên và quân",
    title: "Lên cấp, ghép tổ, tự rút",
    art: () => ve.ranks(),
    cam: [74, 150, 90, 62],
    text: () =>
      `Đánh xong một đợt mà còn sống thì quân <b>lên cấp</b>, mỗi cấp thêm ${Math.round(LV_CFG.step * 100)}% máu và sát thương. Tổ mất quá nửa người sẽ <b>tự nhập</b> với tổ cùng loại ở gần, ai giữ cấp người nấy: nhìn hai tổ trong vòng vàng. Quân sắp gục thì <b>tự rút về chữa</b> rồi quay lại. Muốn họ đánh tới cùng, chọn họ rồi tắt nút <b>Tự rút</b>, hoặc ra lệnh Giữ vị trí.`,
    setup: (s) => {
      s.api.clear();
      let g = s.g;
      g.defs = g.defs.filter((d) => !(d.type === "xa_thu" && ri(d.x - 74, d.z - 150) < 60));
      /* hai tổ đứng cách nhau 40 ô, mỗi tổ chỉ còn 3 người */
      for (let [x, lv] of [[54, 3], [94, 1]]) {
        let L = [0, 1, 2].map((i) => g.spawnDef("xa_thu", x + (i % 2) * 5, 146 + i * 5));
        for (let d of L) g.lvSet(d, lv);
        let q = g.sqGet(L[0]);
        q && ((q.peak = 8), (q.nx = g.time + 3));
      }
    },
    focus: () => [{ x: 74, z: 150, r: 34, label: "hai tổ sắp nhập làm một" }],
  },
  {
    ch: "Địa hình",
    clear: !0,
    title: "Cao điểm",
    art: () => ve.high(),
    cam: [146, 214, 130, 80],
    tactical: !1,
    text: () =>
      "<b>Cao điểm</b> là đồi mặt phẳng, chỉ lên được bằng <b>dốc</b>. Đứng trên đó nhìn xa hơn, bắn xa hơn và nã được xuống dưới. Hãy đưa <b>Lính Bắn Tỉa</b> đang chọn lên đỉnh.",
    setup: (s) => {
      s.g.defs = s.g.defs.filter((e) => !(e.type === "ban_tia" && e.x > 90));
      let t = s.g.spawnDef("ban_tia", 98, 214);
      s.api.select([t]);
    },
    tasks: [
      {
        t: "Đưa một người lính lên đỉnh cao điểm",
        done: (s) =>
          s.g.defs.some((t) => s.g.level(t.x, t.z) >= 2 && ri(t.x - 180, t.z - 214) < 30),
      },
    ],
    focus: () => [
      { x: 180, z: 214, r: 24, label: "đỉnh cao cấp 2" },
      { x: 126, z: 214, r: 11, label: "dốc lên" },
    ],
  },
  {
    ch: "Địa hình",
    clear: !0,
    title: "Đá rời phá được",
    art: () => ve.terrain(["ROCK"]),
    cam: [116, 110, 80, 56],
    text: () =>
      "<b>Đá rời</b> chặn lính bộ và quái nhỏ, nhưng xe lớn cán qua được và đạn nổ cũng phá được. Xem chiếc xe tăng ủi một lối qua bãi đá; lính bộ đi theo sau được.",
    setup: (s) => {
      (s.api.clear(),
        (s.g.defs = s.g.defs.filter(
          (e) => !(e.type === "xe_tang" && ri(e.x - 100, e.z - 116) < 50)
        )));
      let t = s.g.spawnDef("xe_tang", 92, 114);
      ((s.mem.t = t), (s.mem.go = 1.2));
    },
    tick: (s) => {
      s.mem.go && s.age > s.mem.go && ((s.mem.go = 0), tE(s, [s.mem.t], 138, 110));
    },
    focus: () => [{ x: 116, z: 110, r: 14, label: "bãi đá rời" }],
  },
  {
    ch: "Địa hình",
    clear: !0,
    title: "Núi và khe hẹp",
    art: () => ve.terrain(["CLIFF"]),
    cam: [286, 148, 120, 130],
    text: () =>
      "<b>Núi</b> không ai đi qua được (trừ quái bay) và chắn đạn bắn thẳng. Quái phải dồn qua các <b>khe hẹp</b>: đó là chỗ đặt pháo ngon nhất. Khe phụ rất hẹp chỉ quân nhỏ và vừa đi lọt.",
    setup: (s) => {
      s.api.clear();
    },
    focus: () => [
      { x: 286, z: 150, r: 17, label: "đèo giữa" },
      { x: 286, z: 104, r: 12, label: "khe phụ hẹp" },
    ],
  },
  {
    ch: "Địa hình",
    clear: !0,
    title: "Bùn và rừng tinh thể",
    art: () => ve.terrain(["MUD", "CRYSTAL"]),
    cam: [240, 160, 120, 130],
    text: () =>
      "<b>Bùn</b> làm mọi đơn vị đi chậm gần một nửa: nơi tốt để giữ chân quái. <b>Rừng tinh thể</b> làm quân đứng trong đó nhìn ngắn đi 30%.",
    focus: () => [
      { x: 236, z: 112, r: 24, label: "đầm bùn" },
      { x: 246, z: 206, r: 23, label: "rừng tinh thể" },
    ],
  },
  {
    ch: "Địa hình",
    clear: !0,
    title: "Dung nham và lối đất",
    art: () => ve.terrain(["LAVA", "BRIDGE"]),
    cam: [382, 130, 100, 120],
    text: () =>
      "<b>Sông dung nham</b> không quân nào lội qua: chỉ vượt bằng <b>lối đất</b>. Lối rộng cho xe lớn đi, lối hẹp thì xe lớn khó qua. Giữ đầu lối đất là giữ được cả một mặt trận.",
    focus: () => [
      { x: 381, z: 150, r: 16, label: "lối rộng" },
      { x: 389, z: 104, r: 10, label: "lối hẹp" },
    ],
  },
  {
    ch: "Địa hình",
    clear: !0,
    title: "Hồ axit",
    art: () => ve.terrain(["ACID", "DEEP"]),
    cam: [455, 98, 100, 70],
    text: () =>
      "Lội <b>hồ axit</b> thì quân ta lẫn quái đi bộ mất 3% máu tối đa mỗi giây. Chỗ nước sẫm ở giữa sâu quá, không lội được. Quái bay không hề gì.",
    setup: (s) => {
      s.mem.d = zr(s, ["giap"], 3, 438, 100, 7);
    },
    focus: () => [{ x: 455, z: 96, r: 26, label: "hồ axit" }],
  },
  {
    ch: "Địa hình",
    clear: !0,
    title: "Phố đổ nát và xác tàu",
    art: () => ve.terrain(["RUINS", "WRECK"]),
    cam: [335, 155, 110, 140],
    text: () =>
      "Lính bộ nấp sau <b>tường đổ</b> chịu ít hơn 20% sát thương từ gai bắn thẳng. <b>Xác tàu</b> và di tích lớn thì như núi nhỏ: không đi xuyên được, chắn đạn.",
    focus: () => [
      { x: 336, z: 202, r: 32, label: "phố đổ nát" },
      { x: 336, z: 106, r: 27, label: "xác tàu" },
    ],
  },
  {
    ch: "Địa hình",
    clear: !0,
    title: "Xem thông tin mặt đất",
    mini: !0,
    art: (s) => (s.touch ? ve.tap() : ve.keys(["E"])),
    cam: [230, 150, 220, 190],
    text: (s) =>
      s.touch
        ? "Khi không chọn quân, <b>chạm vào đất trống</b> để xem loại đất và ảnh hưởng. Nút <b>Lớp chiến thuật</b> trên bản đồ nhỏ hiện tên mọi địa điểm."
        : "<b>Rê chuột</b> lên mặt đất và giữ yên nửa giây: bảng nhỏ cho biết loại đất và ảnh hưởng. Phím <b>E</b> (hoặc nút <b>Lớp chiến thuật</b> trên bản đồ nhỏ) hiện tên mọi địa điểm.",
    setup: (s) => {
      (s.api.clear(), s.api.setTactical(!1));
    },
    tasks: [{ t: "Bật Lớp chiến thuật", done: (s) => s.api.tactical() }],
    focus: () => [{ ui: "#tac", label: "bấm để bật" }],
  },
  {
    ch: "Trên bản đồ",
    title: "Thùng hàng tiếp tế",
    art: () => ve.crate(),
    cam: [74, 100, 72, 50],
    tactical: !1,
    text: () =>
      "Những thùng phát ánh xanh là <b>kho tiếp tế</b> bỏ quên. Cho quân đi ngang qua là nhặt, được ngay một khoản cả ba tài nguyên. Hãy đưa lính đang chọn tới thùng.",
    setup: (s) => {
      (s.api.setTactical(!1),
        s.g.caches.some((t) => t.i === 0) || s.g.caches.push({ ...s.data.caches[0], i: 0 }),
        (s.g.defs = s.g.defs.filter((t) => ri(t.x - 84, t.z - 100) > 12)),
        s.api.select(Bs(s.g, 58, 102)));
    },
    tasks: [
      {
        t: "Nhặt thùng hàng",
        done: (s) => s.seen.some((t) => t.k === "cache") || !s.g.caches.some((t) => t.i === 0),
      },
    ],
    focus: () => [{ x: 84, z: 100, r: 9, label: "thùng hàng" }],
  },
  {
    ch: "Trên bản đồ",
    title: "Mỏ phụ",
    art: () => ve.mine(),
    cam: [88, 230, 80, 56],
    text: () =>
      "<b>Mỏ phụ</b> là máy khoan màu cam trên đống đá, đèn vàng. Cho quân đứng cạnh khoảng <b>10 giây</b> (càng đông càng nhanh) cho tới khi vòng vàng đầy là chiếm được. Sau đó phải <b>thiết lập</b> thêm một lúc: trong trận thật thợ mỏ tự đi tới làm việc này, và mỏ chỉ ra quặng khi có thợ khoan ở đó. Đèn xanh sáng đều, máy khoan quay thì cả ba tài nguyên về nhanh hơn. Quái đứng cạnh mỏ mà không có quân canh thì mất mỏ, mất luôn số quặng vừa đào ở đó.",
    setup: (s) => {
      for (let t of s.g.mines) t.held = t.on = !1, t.cap = t.set = 0;
      ((s.g.defs = s.g.defs.filter((t) => ri(t.x - 96, t.z - 238) > 22)),
        s.api.select(Bs(s.g, 68, 228)));
    },
    tasks: [
      { t: "Đưa lính tới cạnh mỏ, giữ tới khi chiếm xong", done: (s) => s.g.mines[0].held },
      { t: "Chờ mỏ thiết lập xong", done: (s) => s.g.mines[0].on },
    ],
    focus: () => [{ x: 96, z: 238, r: 18, label: "mỏ phụ M1" }],
  },
  {
    ch: "Trên bản đồ",
    title: "Sương mù và Trạm Quan Sát",
    builds: "quan_sat",
    art: () => ve.fog(),
    cam: [160, 186, 190, 130],
    text: (s) =>
      `Vùng mây tối là nơi ta <b>chưa nhìn thấy</b>: quái ở đó vẫn đi lại nhưng bạn không thấy và quân không tự bắn. Mỗi đơn vị, căn cứ, công trình có một tầm nhìn. Mở thẻ <b>Công trình</b>, xây <b>Trạm Quan Sát</b>${s.touch ? "" : " (phím <b>4</b>)"} để nhìn rất xa.`,
    setup: (s) => {
      s.api.clear();
    },
    tasks: Sc("quan_sat", "Quan Sát", "4"),
    focus: Ec("quan_sat", 136, 186),
  },
  {
    ch: "Công trình và nâng cấp",
    title: "Nhà Máy Khai Thác: thêm thợ mỏ",
    builds: "nha_khai_thac",
    art: () => ve.miner(),
    cam: [92, 128, 150, 104],
    text: (s) =>
      `Đầu trận bạn có sẵn một tổ <b>thợ mỏ</b>. Thợ chết thì <b>không ai thay</b>, trừ khi có <b>Nhà Máy Khai Thác</b>${s.touch ? "" : " (phím <b>U</b>)"}: mỗi nhà máy nuôi thêm 5 thợ và làm lại người đã mất. Xây một cái, rồi xem thợ bước ra và tự đi khoan. Ô xanh dưới con trỏ là nền xây được, ô đỏ là chỗ vướng.`,
    setup: (s) => {
      (s.api.clear(), (s.g.defs = s.g.defs.filter((t) => ri(t.x - 90, t.z - 126) > 40)));
      /* từ bài này sân tập có thợ mỏ như trận thật; nhà máy làm nhanh cho khỏi phải chờ */
      (s.g.mnOn = 1), (s.g.mnQuick = 4);
    },
    tasks: [
      ...Sc("nha_khai_thac", "Nhà Máy Khai Thác", "U"),
      { t: "Chờ thợ đầu tiên bước ra", done: (s) => s.g.minerList().some((d) => d.fac) },
    ],
    focus: Ec("nha_khai_thac", 90, 120),
  },
  {
    ch: "Công trình và nâng cấp",
    title: "Nhà Lính",
    builds: "nha_linh",
    art: (s) => ve.cards(Qf.slice(0, 3), s.icons),
    cam: [54, 206, 140, 96],
    text: (s) =>
      `<b>Nhà Lính</b>${s.touch ? "" : " (phím <b>J</b>)"} cứ 8 giây tự gọi một tổ: 2 xạ thủ, 1 bắn tỉa, 1 chống tăng, rẻ hơn thả từ quỹ đạo chừng một phần ba. Lính mới tự chạy tới đồng đội gần nhất. Bấm vào nhà để tạm dừng hoặc chạy lại.`,
    setup: (s) => {
      (s.api.clear(), (s.g.defs = s.g.defs.filter((t) => ri(t.x - 42, t.z - 212) > 38)));
      for (let t of s.g.works) t.type === "nha_linh" && (t.on = !0);
    },
    tasks: [
      ...Sc("nha_linh", "Nhà Lính", "J"),
      { t: "Chờ nhà lính ra một tổ", done: (s) => s.seen.some((t) => t.k === "spawn") },
    ],
    focus: (s, t) =>
      t < 3 ? Ec("nha_linh", 42, 204)(s, t) : [{ x: 42, z: 204, r: oe.nha_linh.r, label: "bấm để tạm dừng" }],
  },
  {
    ch: "Công trình và nâng cấp",
    title: "Công trình phòng thủ",
    builds: "tru",
    art: (s) =>
      ve.cards(s.touch ? Ny.map(([t, e, n]) => [t, e.replace(/ \(\d\)/, ""), n]) : Ny, s.icons),
    cam: [86, 196, 96, 68],
    text: (s) =>
      `Bốn công trình giữ đất thay quân. Hãy thử xây một <b>Trụ Phòng Thủ</b>${s.touch ? "" : " (phím <b>5</b>)"}.`,
    setup: (s) => {
      s.api.clear();
      for (let t of s.g.works) t.type === "nha_linh" && (t.on = !1);
      s.g.defs = s.g.defs.filter((t) => ri(t.x - 86, t.z - 204) > 14);
    },
    tasks: Sc("tru", "Trụ Súng", "5"),
    focus: Ec("tru", 86, 204),
  },
  {
    ch: "Công trình và nâng cấp",
    title: "Nhà Máy Quân Sự: nâng cấp",
    builds: "nha_may",
    art: () => ve.upgrade(),
    cam: [116, 146, 130, 90],
    text: () =>
      "<b>NM Quân Sự</b> mở khóa nâng cấp cho đơn vị cơ giới: <b>Sát thương</b> +25%, <b>Máu giáp</b> +25%, <b>Tốc độ</b> +15%, mỗi thứ 3 bậc. Xây nhà máy, rồi sang thẻ <b>Nâng cấp</b> mua một bậc bất kỳ.",
    setup: (s) => {
      s.g.up = { dmg: 0, hp: 0, spd: 0 };
    },
    tasks: [
      ...Sc("nha_may", "NM Quân Sự", "K"),
      { t: "Sang thẻ Nâng cấp, mua một bậc", done: (s) => s.g.up.dmg + s.g.up.hp + s.g.up.spd > 0 },
    ],
    focus: (s, t) =>
      t < 3
        ? Ec("nha_may", 118, 148)(s, t)
        : [{ ui: '#tabs [data-v="cap"]' }, { ui: "#u_dmg" }, { x: 118, z: 148, r: oe.nha_may.r }],
  },
  {
    ch: "Công trình và nâng cấp",
    title: "Đầu đạn cho pháo và tên lửa",
    builds: "nghien_cuu",
    art: () => ve.arty(),
    cam: [122, 184, 140, 92],
    text: () =>
      "<b>NC Tên Lửa</b> nghiên cứu hai đầu đạn. <b>Đạn cháy</b>: đốt 10% máu tối đa mỗi giây trong 3 giây. <b>Hạt nhân</b>: nổ rộng gấp đôi, để lại đất nhiễm xạ 30 giây, <b>hại cả quân mình</b>. Xây nhà máy, nghiên cứu Đạn cháy, rồi bấm <b>Nạp đạn cháy</b>.",
    setup: (s) => {
      (s.api.clear(),
        (s.g.defs = s.g.defs.filter((t) => ri(t.x - 104, t.z - 181) > 20)),
        Mc(s.g, "phao", 74, 172, 30),
        (s.g.warhead = ""),
        (s.g.tech.chay = !1));
    },
    tick: (s) => {
      s.n >= 4 &&
        wc(s.mem.d) &&
        !s.seen.some((t) => t.k === "boom" && t.ammo === "chay") &&
        (s.mem.d = zr(s, ["bo", "bo", "khuyen"], 24, 156, 176, 13));
    },
    tasks: [
      ...Sc("nghien_cuu", "NC Tên Lửa", "L"),
      { t: "Thẻ Nâng cấp: nghiên cứu Đạn cháy", done: (s) => s.g.tech.chay },
      {
        t: "Bấm Nạp đạn cháy",
        done: (s) => s.g.warhead === "chay" || s.g.defs.some((t) => t.ammo === "chay"),
      },
      {
        t: "Xem pháo bắn đạn cháy",
        done: (s) => s.seen.some((t) => t.k === "boom" && t.ammo === "chay"),
      },
    ],
    focus: (s, t) =>
      t < 3
        ? Ec("nghien_cuu", 104, 181)(s, t)
        : t === 3
          ? [{ ui: '#tabs [data-v="cap"]' }, { ui: "#u_chay" }]
          : t === 4
            ? [{ ui: '#tabs [data-v="cap"]' }, { ui: "#a_chay" }]
            : [{ x: 156, z: 176, r: 17, label: "xem ở đây" }],
  },
  {
    ch: "Công trình và nâng cấp",
    title: "Nhà Máy Lắp Ráp Titan",
    art: () => ve.yard(),
    cam: [118, 170, 150, 104],
    text: (s) =>
      `Titan không thả từ trời xuống được. Vào trận thật, xây <b>Nhà Máy Lắp Ráp Titan</b>${s.touch ? "" : " (phím <b>I</b>)"}, chờ xây xong rồi ${s.touch ? "chạm" : "bấm"} vào nhà máy để chọn <b>T-35</b> hoặc <b>T-36</b>. Nhà máy lắp Titan từ chân lên đầu: T-36 mất 40 giây, T-35 mất 90 giây, xong thì Titan tự bước ra cổng. Nhà máy cần chỗ phẳng rất rộng, và nếu nó sập khi đang lắp thì bạn mất một nửa tài nguyên đã bỏ vào.`,
    setup: (s) => s.api.clear(),
  },
  {
    ch: "Đánh trận",
    clear: !0,
    title: "Nhận mặt quái",
    art: (s) => ve.cards(By, s.icons),
    cam: [150, 150, 110, 76],
    text: () =>
      "Mười hai loại quái. Con bay cần phòng không hoặc lính; Tế Tinh nên diệt trước; con to thì dùng Chống Tăng và pháo.",
    setup: (s) => {
      (s.api.clear(),
        (s.mem.d = []),
        By.forEach(([t], e) => {
          let n = s.g.spawnMon(t, 120 + (e % 6) * 14, 138 + ((e / 6) | 0) * 22, 1);
          n && ((n.speed = 0), (n.brood = 1e9), s.mem.d.push(n));
        }),
        (s.g.defs = s.g.defs.filter((t) => t.x < 90 || ri(t.x - 156, t.z - 150) > 90)));
    },
    hold: !0,
    focus: () => [{ x: 155, z: 149, r: 48, label: "bầy quái mẫu" }],
  },
  {
    ch: "Đánh trận",
    clear: !0,
    title: "Ổ quái tiền tiêu",
    art: () => ve.den(),
    cam: [450, 154, 112, 116],
    text: (s) =>
      `<b>Ổ quái</b> ngoài chiến trường tiếp thêm quân cho mỗi đợt; phá được thì thưởng lớn. <b>Không thả quân hay xây gần ổ</b>, phải cho quân đi vào. Ba xe tăng chờ sẵn bên kia lối đất: chọn chúng${s.touch ? " (chạm đúp)" : " (kéo ô hoặc bấm đúp)"} rồi đưa tới ổ.`,
    setup: (s) => {
      if ((s.api.clear(), !s.g.denAt("N1"))) {
        let t = s.data.dens[0],
          e = s.g.spawnMon("o_quai", t.x, t.z, 2, 1, 1, !1, 0, !0);
        Object.assign(e, { den: t.id, tier: t.tier, last: e.hp, guardT: 2, yaw: 0, known: !0 });
      }
      s.g.defs = s.g.defs.filter((t) => t.x < 395 || t.x > 560);
      for (let t = 0; t < 3; t++) s.g.spawnDef("xe_tang", 412, 110 + t * 19);
    },
    tasks: [
      {
        t: "Chọn xe tăng",
        done: (s) => s.g.defs.some((t) => t.type === "xe_tang" && t.x > 380 && s.sel.has(t.id)),
      },
      {
        t: "Đưa xe tới gần ổ",
        done: (s) => !s.g.denAt("N1") || s.g.defs.some((t) => ri(t.x - 462, t.z - 196) < 62),
      },
      { t: "Phá ổ quái", done: (s) => !s.g.denAt("N1") },
    ],
    focus: (s, t) =>
      t === 0
        ? [
            { x: 412, z: 129, r: 27, label: "xe tăng" },
            { x: 462, z: 196, r: 15, label: "ổ quái" },
          ]
        : [{ x: 462, z: 196, r: 15, label: "ổ quái" }],
  },
  {
    ch: "Đánh trận",
    clear: !0,
    title: "Pháo kích",
    art: (s) => ve.strike(s.touch),
    cam: [172, 152, 190, 140],
    text: (s) =>
      `Khi bị dồn, gọi <b>Pháo kích</b>${s.touch ? " (nút ở thanh dưới)" : " (phím <b>F</b>)"}: 30 quả đạn từ quỹ đạo rơi khắp một vòng rất rộng, mỗi quả nổ mạnh và đánh được cả Boss. Có 3 lượt, mỗi lượt hồi 90 giây. Trùm đợt cuối không bị hại. Có thêm <b>Rải thảm</b> (phím <b>8</b>): 300 quả bom càn quét 2 khu (khu camera đang nhìn và khu kế phía đông), mỗi quả sát thương như đạn Siêu Pháo, vòng nổ gấp 1,5 lần, dùng 1 lần rồi hồi 180 giây. Khi có <b>chỉ huy bầy</b>, thả một tổ <b>siêu chiến binh</b> (Praetor, Inferno hoặc ATLAS, mỗi tổ ${ee.praetor.squad} người cùng loại), chọn tổ rồi bật <b>Săn chỉ huy</b>: tổ tự xuyên qua bầy để hạ chỉ huy.`,
    setup: (s) => {
      (s.api.clear(),
        (s.g.strike.charges = ao),
        (s.g.strikes = []),
        (s.mem.d = zr(s, ["bo", "bo", "khuyen", "coc", "giap"], 40, 178, 152, 34)));
    },
    tick: (s) => {
      s.n < 2 &&
        wc(s.mem.d) &&
        !s.g.strikes.length &&
        (s.mem.d = zr(s, ["bo", "bo", "khuyen", "coc"], 36, 178, 152, 34));
    },
    tasks: [
      { t: "Bấm Pháo kích", done: (s) => Hm(s, "strike") || s.g.strikes.length > 0 },
      { t: "Bấm vào giữa đàn quái", done: (s) => s.seen.some((t) => t.k === "wipe") },
    ],
    focus: (s, t) =>
      t === 0
        ? [{ ui: "#strike" }, { x: 178, z: 152, r: 40, label: "đàn quái" }]
        : [{ x: 178, z: 152, r: 40, label: "bấm vào đây" }],
  },
  {
    ch: "Đánh trận",
    title: "Giữ thợ và mỏ",
    art: () => ve.hunt(),
    cam: [70, 150, 150, 120],
    text: () =>
      "Căn cứ tự đào rất chậm, <b>phần lớn quặng nằm ở mỏ phụ</b>: một mỏ đủ ba thợ ra gần gấp đôi cả căn cứ. Quái biết vậy nên <b>tìm thợ trước, rồi tới mỏ, sau cùng mới tới căn cứ</b>. Hãy đặt lính <b>giữa mỏ và phía quái tới</b>. Quái đứng ở mỏ 8 giây mà không ai chặn là <b>mất mỏ</b>: thu nhập tụt ngay, số quặng vừa đào ở đó cũng mất. Thợ thấy quái thì tự bỏ chạy, giành lại mỏ thì họ quay ra khoan tiếp.",
    setup: (s) => {
      Zf(s);
      (s.g.mnOn = 1), (s.g.mnQuick = 4);
      s.g.minerList().length < 3 && (s.g.mnGiven = 0); // quân đã dọn sau các bài trước: cấp lại một tổ thợ
    },
    focus: (s) => [...s.g.bases.map((t) => ({ x: t.x, z: t.z, r: kn + 24, label: "thợ khoan quanh đây" })), { x: 96, z: 238, r: 16, label: "mỏ phụ" }],
  },
  {
    ch: "Đánh trận",
    title: "Chuyển cả đội bằng khoang",
    art: () => ve.drop(),
    cam: [84, 150, 130, 90],
    only: "mouse",
    clear: !0,
    text: () =>
      "Muốn dời cả cụm đi xa: bấm <b>Ctrl+A</b> (chọn mọi quân và công trình), ấn <b>phím cách</b> rồi <b>Enter</b>. Quân chui vào khoang trong 5 giây, công trình gập lại. <b>Bấm đúp một khoang</b> để chọn tất cả, rồi bấm nơi muốn tới: quân đáp theo đội hình bộ binh, thiết giáp, pháo. Khoang công trình nằm chờ; xây lại công trình đó ở đâu thì nó bay tới, không tốn thêm.",
    setup: (s) => {
      (s.api.clear(),
        Bs(s.g, 52, 140),
        Mc(s.g, "xe_tang", 62, 162, 8),
        Mc(s.g, "phao", 46, 166, 8));
    },
    tasks: [
      { t: "Ctrl+A, phím cách, rồi Enter", done: (s) => s.notes.has("pack") },
      { t: "Chờ 5 giây rồi bấm đúp vào một khoang", done: (s) => s.notes.has("pods") },
      { t: "Bấm vào vòng vàng để phóng tới", done: (s) => s.notes.has("relaunch") },
    ],
    focus: (s, t) => (t === 2 ? [{ x: 118, z: 150, r: 14, label: "bấm vào đây" }] : []),
  },
  {
    ch: "Đánh trận",
    title: "Đợt quái tấn công",
    art: () => ve.wave(),
    cam: [140, 150, 280, 250],
    text: () =>
      "Trận thật có 5 phút chuẩn bị, sau đó mỗi đợt được <b>báo trước 1 phút</b> và <b>đông gấp 1,5</b> đợt trước. Hạ một <b>Boss</b> thì quái còn lại tan biến và bạn được <b>nghỉ 2 phút</b> trước đợt kế. Sẵn sàng thì bấm <b>Gọi đợt ngay</b>. Cứ xong ba đợt, chỉ huy được chọn <b>một trong ba thẻ</b> cho đợt kế. Đây là đợt tập: đánh tan hết quái, giữ Siêu Căn Cứ và thợ mỏ!",
    setup: (s) => {
      (s.api.clear(), s.api.tab("quan"));
      for (let t of s.g.bases)
        (t.state !== "deployed" &&
          Object.assign(t, {
            ...s.g.points[t.i],
            state: "deployed",
            point: t.i,
            dest: null,
            field: null,
          }),
          0);
      for (let z of [45, 150, 255]) Bs(s.g, 56, z), Mc(s.g, "xe_tang", 78, z, 30);
      ((s.g.wave = 5), (s.g.timeToWave = 60), (s.g.warned = !1), (s.g.queue = []));
    },
    tasks: [
      { t: "Bấm Gọi đợt ngay (hoặc chờ đếm ngược)", done: (s) => s.g.wave > 5 },
      {
        t: "Tiêu diệt cả đợt (cứ dùng pháo kích)",
        done: (s) => s.g.wave > 5 && !s.g.queue.length && !s.g.foes(),
      },
    ],
    keep: !0,
    focus: (s, t) => (t === 0 ? [{ ui: "#call" }, { ui: "#wave" }] : []),
  },
  {
    ch: "Đánh trận",
    title: "Tốt nghiệp!",
    art: () => ve.welcome(),
    cam: [110, 150, 220, 230],
    text: () =>
      "Chỉ huy đã biết chọn và điều quân, thả quân, đọc địa hình, xây công trình, nâng cấp, pháo kích, giữ thợ và giữ mỏ. Trận thật quái <b>đông và khỏe hơn nhiều</b>, hãy dựng phòng thủ sớm. Bấm <b>Vào trận thật</b> để chọn 10, 15 hoặc 20 đợt, hoặc cứ ở lại sân tập mà nghịch.<br><b>Trận thật dùng bố cục RTS:</b> bấm trái để chọn, <b>bấm chuột phải để ra lệnh</b>, phím 1–9 gọi quân đoàn. Quen kiểu ở sân tập này thì vào Cài đặt chọn bố cục Cổ điển.",
    setup: (s) => {
      (s.api.tab("quan"), Zf(s), (s.g.queue = []));
    },
    last: !0,
    extra: {
      label: "Thả đàn quái để tập",
      run: (s) => {
        let t = ["bo", "bo", "bo", "khuyen", "coc", "giap", "no", "doi", "gai"];
        for (let e = 0; e < 30; e++)
          s.g.spawnMon(
            t[e % t.length],
            s.view.cx + 50 + s.g.rnd() * 25,
            s.view.cz + (s.g.rnd() - 0.5) * 40,
            s.g.baseNear(s.view.cz)
          );
        s.g.needSight = !1;
      },
    },
  },
];
var Fy = ["Tốt lắm, chỉ huy!", "Chuẩn rồi!", "Làm đẹp lắm!", "Đúng thế!", "Xuất sắc!"];
var Jf = (s, t) => (typeof s == "function" ? s(t) : s);
var Oy = (s, t) => s.map((e) => (t ? e.t.replace(/ \(phím [A-Z0-9]\)/, "") : e.t));
var td = class {
  constructor(t, e) {
    ((this.data = t),
      (this.api = e),
      (this.touch = matchMedia("(pointer: coarse)").matches),
      (this.steps = nE.filter((n) => !n.only || n.only === (this.touch ? "touch" : "mouse"))),
      (this.coach = e.coach || new _c(e.sfx, {})),
      (this.hl = new Set()),
      (this.i = 0),
      (this.targets = []),
      (this.anim = null));
  }
  createGame() {
    let t = new Ki(this.data, 10, 77, { sight: !0 });
    ((t.timeToWave = 1e12), (t.res = [3e3, 2200, 1500]));
    let e = t.spawnMon.bind(t);
    t.spawnMon = (n, i, r, o, a = 1, c = 1, l, u, h) => {
      let p = e(
        n,
        i,
        r,
        o,
        a * (Nt[n].den ? 0.1 : n === "chua" ? 0.03 : n === "cu" || n === "me" ? 0.1 : 0.3),
        c * 0.12,
        l,
        u,
        h
      );
      return (p && (p.speed *= 0.75), p);
    };
    for (let n of t.mons) n.den && (n.hp = n.max = n.last = Nt.o_quai.hp * 0.1);
    return (
      (t.pods = t.pods.filter((n) => n.type === "base")),
      (t.waveSize = () => 24),
      (this.game = t)
    );
  }
  ctx() {
    let t = this.api;
    return {
      g: this.game,
      data: this.data,
      api: t,
      view: t.view,
      sel: t.sel,
      icons: t.icons,
      touch: this.touch,
      seen: this.seen,
      notes: this.notes,
      mem: this.mem,
      age: this.age,
      n: this.n,
      done: this.n >= (this.step?.tasks?.length || 0),
      base: this.base,
    };
  }
  go(t) {
    t = Math.max(0, Math.min(this.steps.length - 1, t));
    let e = this.game;
    (this.step && ((e.timeToWave = 1e12), (e.queue = [])),
      (e.mons = e.mons.filter((o) => o.den)),
      (e.shells = []),
      (e.fires = []),
      (e.zones = []),
      (e.strikes = []),
      (e.defs = []),
      (e.pods = e.pods.filter((o) => o.type === "base")),
      (e.stored = []),
      (e.rising = []),
      (e.packCd = 0));
    for (let o of e.works) o.type === "nha_linh" && (o.on = !1);
    ((this.i = t),
      (this.step = this.steps[t]),
      (this.n = 0),
      (this.age = 0),
      (this.seen = []),
      (this.notes = new Set()),
      (this.mem = {}),
      (this.base = null),
      (this.doneAt = 0),
      this.api.clear(),
      this.api.quiet());
    let i = this.step;
    (i.builds && (e.works = e.works.filter((o) => o.type !== i.builds)),
      (e.needSight = !i.clear),
      i.tactical !== void 0 && this.api.setTactical(i.tactical),
      i.setup?.(this.ctx()));
    let r = this.ctx();
    (this.coach.show(
      {
        chapter: i.ch,
        title: Jf(i.title, r),
        text: Jf(i.text, r),
        art: Jf(i.art, r),
        tasks: Oy(i.tasks || [], this.touch),
      },
      t,
      this.steps.length
    ),
      i.last && (this.coach.$("cNext").textContent = "Vào trận thật"),
      this.coach.extra(i.extra?.label),
      (this.targets = i.focus?.(r, 0) || []),
      this.look(!0));
  }
  next() {
    this.step.last ? this.api.exit() : this.go(this.i + 1);
  }
  extra() {
    this.step.extra?.run(this.ctx());
  }
  chapters() {
    let t = [];
    return (
      this.steps.forEach((e, n) => {
        let i = t.find((r) => r.name === e.ch);
        (i || t.push((i = { name: e.ch, steps: [] })),
          i.steps.push({ i: n, title: Jf(e.title, { touch: this.touch }) }));
      }),
      t
    );
  }
  tick(t) {
    let e = this.game;
    this.age += t;
    for (let n of e.bases) n.hp < n.max * 0.6 && (n.hp = n.max * 0.6);
    for (let n of e.defs) n.hp < n.max * 0.35 && (n.hp = n.max * 0.35);
    for (let n = 0; n < 3; n++) e.res[n] < Dy[n] && (e.res[n] = Dy[n]);
    if (this.step.hold)
      for (let n of e.mons) n.den || ((n.hp = n.max), (n.speed = 0), (n.cd = 9), (n.leapCd = 9));
    if (this.step.keep && e.wave > 5 && !this.mem.near) {
      this.mem.near = !0;
      for (let n of e.queue) {
        let i = e.bases[n.tb];
        ((n.x = 225 + e.rnd() * 30),
          (n.z = i.z + (e.rnd() - 0.5) * 26),
          (n.den = null),
          (n.t = e.time + 1 + e.rnd() * 9));
      }
      e.queue.sort((n, i) => n.t - i.t);
    }
    if (this.step.keep && e.wave > 5 && (this.mem.since ??= e.time) < e.time - 90)
      for (let n of e.mons) n.den || (n.hp -= n.max * 0.2 * t);
    this.step.tick?.(this.ctx());
  }
  event(t) {
    ZS.has(t.k) && this.seen?.push(t);
  }
  note(t) {
    this.notes?.add(t);
  }
  userCam() {
    this.anim = null;
  }
  frame(t, e) {
    let n = this.step,
      i = n.tasks || [];
    if (this.anim) {
      let r = this.anim;
      r.t = Math.min(1, r.t + t / 0.8);
      let o = r.t * r.t * (3 - 2 * r.t),
        a = this.api.view;
      ((a.zoom = r.from.zoom * Math.pow(r.to.zoom / r.from.zoom, o)),
        (a.cx = r.from.cx + (r.to.cx - r.from.cx) * o),
        (a.cz = r.from.cz + (r.to.cz - r.from.cz) * o),
        r.t >= 1 && (this.anim = null));
    } else
      this.base ||
        (this.base = { cx: this.api.view.cx, cz: this.api.view.cz, zoom: this.api.view.zoom });
    (!e &&
      this.n < i.length &&
      i[this.n].done(this.ctx()) &&
      (this.n++,
      this.coach.tasks(Oy(i, this.touch), this.n),
      this.api.sfx.ui(660, 990, 0.12, 0.09, "triangle"),
      this.api.sfx.ui(990, 1320, 0.2, 0.07, "triangle", 0.11),
      this.n >= i.length && this.coach.praise(Fy[this.i % Fy.length]),
      (this.targets = n.focus?.(this.ctx(), this.n) || [])),
      n.focus && (this.targets = this.n >= i.length && i.length ? [] : n.focus(this.ctx(), this.n)),
      this.autoNext(e ? 0 : t, i.length),
      this.highlightUI(),
      this.layout(),
      this.coach.update(e ? 0 : t, this.targets.length > 0));
  }
  /* làm xong hết việc của bài thì đếm 5 giây rồi tự sang bài kế; bấm Tiếp để sang ngay, mở Mục lục thì dừng đếm. Bài cuối giữ nguyên nút vào trận */
  autoNext(t, k) {
    if (!k || this.n < k || this.step.last) return;
    let toc = this.coach.$("cToc");
    if (toc && !toc.hidden && toc.offsetParent) return;
    this.doneAt += t;
    let s = Math.ceil(5 - this.doneAt);
    if (s <= 0) return this.next();
    let b = this.coach.$("cNext"),
      w = `Tiếp ▶ (${s})`;
    b.textContent !== w && (b.textContent = w);
  }
  highlightUI() {
    let t = new Set();
    for (let e of this.targets)
      if (e.ui) {
        let n = document.querySelector(e.ui);
        n && t.add(n);
      }
    for (let e of this.hl) t.has(e) || e.classList.remove("tut-hl");
    for (let e of t)
      this.hl.has(e) ||
        (e.classList.add("tut-hl"),
        e.closest("#bar") && e.scrollIntoView({ block: "nearest", inline: "nearest" }));
    ((this.hl = t), document.body.classList.toggle("tut-mini", !!this.step.mini));
  }
  layout() {
    let t = document.getElementById("bar").getBoundingClientRect(),
      e = document.getElementById("top").getBoundingClientRect(),
      n = Math.max(8, innerHeight - t.top + 8),
      i = Math.max(160, t.top - e.bottom - 16),
      r = n + ":" + i;
    r !== this.lay &&
      ((this.lay = r),
      (this.coach.el.style.bottom = n + "px"),
      this.coach.el.style.setProperty("--room", i + "px"));
  }
  free() {
    let t = innerWidth,
      e = innerHeight,
      n = this.coach.$("coachBox").getBoundingClientRect(),
      i = document.getElementById("top").getBoundingClientRect().bottom + 6,
      r = document.getElementById("bar").getBoundingClientRect().top - 6,
      o = t <= 760 ? document.getElementById("bases").getBoundingClientRect().right + 4 : 8,
      a = { x0: n.right + 8, x1: t - 8, y0: i, y1: r },
      c = { x0: o, x1: t - 8, y0: i, y1: n.top - 8 },
      l = (u) => Math.max(0, u.x1 - u.x0) * Math.max(0, u.y1 - u.y0);
    return n.width && a.x1 - a.x0 > 300 && l(a) >= l(c)
      ? a
      : c.y1 - c.y0 > 90
        ? c
        : { x0: 0, x1: t, y0: i, y1: r };
  }
  look(t) {
    let e = this.step,
      n = this.api.view;
    if (!e.cam) return;
    this.layout();
    let [i, r, o, a] = e.cam,
      c = this.free(),
      h = Math.max(1.8, Math.min(24, camZoomMax(), (c.x1 - c.x0) / o, (c.y1 - c.y0) / (a * $e)) * (GOC.on ? 0.9 : 1)),
      p = n.heightAt && n.game === this.game ? n.heightAt(i, r) : 0,
      q = camCenter([[i, r, p]], h, c.x0, c.y0, c.x1, c.y1),
      d = { zoom: h, cx: q.x, cz: q.z };
    ((this.base = null),
      t
        ? (this.anim = { t: 0, from: { cx: n.cx, cz: n.cz, zoom: n.zoom }, to: d })
        : (Object.assign(n, d), (this.anim = null)));
  }
  ring(t, e = 0) {
    let n = this.api.view,
      [i, r, q] = n.toScreenK(t.x, n.heightAt(t.x, t.z) + 0.4, t.z);
    return [i, r, t.r * n.zoom * q + e, t.r * n.zoom * q * $e + e * $e];
  }
  drawUnder(t) {
    let e = this.targets.filter((n) => n.r);
    if (e.length) {
      (t.save(), t.beginPath(), t.rect(0, 0, innerWidth, innerHeight));
      for (let n of e) {
        let [i, r, o, a] = this.ring(n, 6);
        (t.moveTo(i + o, r), t.ellipse(i, r, o, a, 0, 0, Om));
      }
      ((t.fillStyle = "rgba(2,3,10,.34)"), t.fill("evenodd"), t.restore());
    }
  }
  drawOver(t) {
    let e = 0.5 + 0.5 * Math.sin(this.age * 5),
      n = innerWidth,
      i = innerHeight;
    for (let r of this.hl) {
      let o = r.getBoundingClientRect();
      if (!o.width) continue;
      let a = o.top > i / 2,
        c = Math.max(14, Math.min(n - 14, o.left + o.width / 2)),
        l = a ? o.top - 9 - e * 7 : o.bottom + 9 + e * 7,
        u = a ? -1 : 1;
      (t.beginPath(),
        t.moveTo(c, l),
        t.lineTo(c - 11, l + u * 13),
        t.lineTo(c - 4, l + u * 13),
        t.lineTo(c - 4, l + u * 26),
        t.lineTo(c + 4, l + u * 26),
        t.lineTo(c + 4, l + u * 13),
        t.lineTo(c + 11, l + u * 13),
        t.closePath(),
        (t.lineWidth = 3),
        (t.strokeStyle = "#05070e"),
        t.stroke(),
        (t.fillStyle = Iy),
        t.fill());
    }
    for (let r of this.targets) {
      if (!r.r) continue;
      let o = r.color || Iy,
        [a, c, l, u] = this.ring(r, e * 4);
      if (
        ((t.lineWidth = 3.5),
        (t.strokeStyle = "rgba(5,7,14,.75)"),
        t.beginPath(),
        t.ellipse(a, c, l, u, 0, 0, Om),
        t.stroke(),
        (t.lineWidth = 2),
        (t.strokeStyle = o),
        t.setLineDash([11, 7]),
        (t.lineDashOffset = -this.age * 22),
        t.beginPath(),
        t.ellipse(a, c, l, u, 0, 0, Om),
        t.stroke(),
        t.setLineDash([]),
        !(a > 8 && a < n - 8 && c > 30 && c < i - 30))
      ) {
        this.edgeArrow(t, a, c, o, r.label);
        continue;
      }
      if (!r.label) continue;
      let p = Math.max(84, c - u - 22 - e * 5);
      ((t.font = "600 13px BV, sans-serif"), (t.textAlign = "center"));
      let d = t.measureText(r.label).width + 18;
      ((t.fillStyle = "rgba(10,13,24,.92)"),
        (t.strokeStyle = o),
        (t.lineWidth = 1.5),
        t.beginPath(),
        t.roundRect(a - d / 2, p - 17, d, 23, 6),
        t.fill(),
        t.stroke(),
        (t.fillStyle = o),
        t.fillText(r.label, a, p - 1),
        t.beginPath(),
        t.moveTo(a - 7, p + 8),
        t.lineTo(a + 7, p + 8),
        t.lineTo(a, p + 18),
        t.closePath(),
        t.fill());
    }
  }
  edgeArrow(t, e, n, i, r) {
    let o = this.free(),
      a = Math.max(o.x0 + 28, Math.min(o.x1 - 28, e)),
      c = Math.max(o.y0 + 40, Math.min(o.y1 - 24, n)),
      l = Math.atan2(n - c, e - a);
    (t.save(),
      t.translate(a, c),
      t.rotate(l),
      (t.fillStyle = i),
      (t.strokeStyle = "#05070e"),
      (t.lineWidth = 3),
      t.beginPath(),
      t.moveTo(20, 0),
      t.lineTo(-6, -13),
      t.lineTo(-6, 13),
      t.closePath(),
      t.stroke(),
      t.fill(),
      t.restore(),
      r &&
        ((t.font = "600 12px BV, sans-serif"),
        (t.textAlign = "center"),
        (t.lineWidth = 3),
        (t.strokeStyle = "#05070e"),
        t.strokeText(r, a, c - 22),
        (t.fillStyle = i),
        t.fillText(r, a, c - 22)));
  }
  stop() {
    for (let t of this.hl) t.classList.remove("tut-hl");
    (this.hl.clear(), this.coach.hide(), document.body.classList.remove("tut-mini"));
  }
};
