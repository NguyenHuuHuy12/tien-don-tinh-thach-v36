/**
 * Các cảnh của Phòng thử hiệu ứng (cháy nổ, di chuyển, pháo bắn).
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var xc = [
  {
    name: "Titan T-35: Cỗ Máy Hủy Diệt",
    dur: 96,
    text: "Titan đi bộ (bước chân địa chấn), vừa đi vừa bắn cả bốn hệ vũ khí, rồi lần lượt dùng Q Bão Thép, W Đại Địa Sụp Đổ, E Bầu Trời Tử Thần, F Cú Đấm Plasma vào Boss và R Giao Thức Tận Diệt.",
    setup(s, t) {
      ttLoadScript();
      let T = (t.T = Ye(s, "titan", 120, 198));
      s.ttInit(T);
      T.yaw = T.aim = Math.PI / 2;
      T.tt.cd = { Q: 999, W: 999, E: 999, F: 999, R: 999 };
      T.tt.sam.cd = 4;
      t.cap = (k) => {
        T.tt.cd[k] = 0;
        let w = s.ttCast(T, k);
        w && (T.tt.cd[k] = 0.5, (t.retry = k));
      };
    },
    at: [
      [0.5, (s, t) => s.order(new Set([t.T.id]), 150, 198)],
      [1, (s) => He(s, 250, 198, 90, 30, 40)],
      [3, (s) => He(s, 230, 180, 14, 20, 20, Yf)],
      [9, (s) => He(s, 215, 198, 70, 18, 30)],
      [11, (s, t) => t.cap("Q")],
      [21, (s, t) => He(s, t.T.x + 8, t.T.z, 40, 14, 14, ["bo", "bo", "khuyen"])],
      [22.5, (s, t) => t.cap("W")],
      [31, (s) => (He(s, 215, 200, 28, 30, 30, Yf), He(s, 240, 198, 10, 20, 30, ["coc", "coc", "gai"]))],
      [32.5, (s, t) => t.cap("E")],
      [46, (s, t) => s.spawnMon("b01", t.T.x + t.T.r + 48, t.T.z, 1)],
      [49, (s, t) => t.cap("F")],
      [56, (s, t) => (He(s, 225, 198, 180, 40, 55), He(s, 230, 190, 16, 25, 25, Yf), s.spawnMon("b02", 270, 198, 1))],
      [60, (s, t) => t.cap("R")],
      [88, (s) => He(s, 220, 198, 60, 30, 40)],
    ],
    until(s, t) {
      if (t.retry && t.T.tt.cd[t.retry] <= 0 && !t.T.tt.act) {
        let k = t.retry;
        t.retry = null;
        t.cap(k);
      }
    },
    cam(s, t) {
      let T = t.T;
      return { x: T.x + 34, z: T.z, w: 190, d: 140 };
    },
  },
  {
    name: "Khoang đổ bộ đáp xuống đàn quái",
    dur: 15,
    text: "Lính, xe tăng, pháo, công trình lần lượt rơi từ quỹ đạo. Chỗ khoang chạm đất nổ lớn, chỉ làm hại quái.",
    view: { x: 185, z: 197, w: 125, d: 95 },
    setup: (s) => He(s, 215, 198, 90, 45, 30),
    at: [
      [0.4, (s) => s.dropSquad("xa_thu", 172, 198, 4)],
      [2.8, (s) => s.dropPod("xe_tang", 206, 184, 2)],
      [4, (s) => s.dropPod("phao", 148, 218, 2)],
      [
        5.4,
        (s) => {
          (He(s, 232, 208, 45, 30, 25), s.dropPod("phao_thu", 204, 214, 1.8));
        },
      ],
      [7, (s) => s.dropPod("nha_linh", 168, 170, 2)],
      [8.6, (s) => He(s, 228, 188, 70, 30, 30)],
      [9.2, (s) => s.dropPod("ten_lua", 152, 190, 1.8)],
      [10.4, (s) => s.dropSquad("xa_thu", 214, 196, 4)],
    ],
  },
  {
    name: "Di chuyển: cả đội hành quân lên cao điểm",
    dur: 34,
    text: "Đủ 10 loại đơn vị cùng đi, leo dốc lên đỉnh Cao điểm 1 rồi quay xuống. Xem bánh xích, bánh xe và bước chân.",
    setup(s, t) {
      let e = (n, i, r, o) => o.map((a, c) => Ye(s, a, n, i + c * r));
      t.all = [
        Ye(s, "phao", 154, 140),
        Ye(s, "phao_thu", 172, 176),
        ...e(146, 172, 22, ["xe_tang", "phong_khong"]),
        ...e(122, 160, 30, ["ten_lua", "phun_lua"]),
        ...e(106, 154, 7, [
          "xa_thu",
          "xa_thu",
          "xa_thu",
          "xa_thu",
          "ban_tia",
          "ong_phong",
          "cong_binh",
        ]),
      ];
    },
    at: [
      [0.6, (s, t) => s.order(Fm(t.all), 232, 122)],
      [21, (s, t) => s.order(Fm(t.all), 150, 196)],
    ],
    cam(s, t) {
      let e = jS(s.defs);
      return { x: e[0] + 6, z: e[1], w: 105, d: 80 };
    },
  },
  {
    name: "Pháo binh: hành quân, hạ càng, khai hỏa",
    dur: 27,
    text: "Càng hạ xuống trước, nòng nâng lên sau, tháp pháo xoay ngắm rồi bắn. Máy quay bám theo quả đạn thứ hai.",
    setup(s, t) {
      ((t.gun = Ye(s, "phao", 82, 198)),
        s.order(Fm([t.gun]), 110, 198),
        Ye(s, "phao", 80, 232, { ready: !0, cd: 7 }),
        (t.shots = 0));
    },
    at: [
      [2.5, (s) => He(s, 228, 196, 80, 28, 30)],
      [10, (s) => He(s, 240, 202, 70, 30, 30)],
      [18, (s) => He(s, 240, 196, 70, 30, 30)],
    ],
    event(s, t, e) {
      s.k !== "cannon" ||
        Math.hypot(s.x - e.gun.x, s.z - e.gun.z) > 2 ||
        (++e.shots === 2 &&
          (e.track = { sx: s.x, sz: s.z, tx: s.tx, tz: s.tz, t0: t.time, T: s.T }));
    },
    cam(s, t) {
      return Py(s, t, 2, 95, 65) || { x: t.gun.x + 13, z: t.gun.z - 6, w: 66, d: 46 };
    },
  },
  {
    name: "Cận cảnh khai hỏa (quay chậm)",
    dur: 9.2,
    speed: 0.25,
    text: "Nòng giật lùi, thân pháo khuỵu xuống, cầu lửa và sóng ép ở đầu nòng, vỏ đạn văng, khói đùn lên.",
    view: { x: 120, z: 191, w: 60, d: 40 },
    setup(s) {
      (Ye(s, "phao", 108, 198, { ready: !0, cd: 0.8 }), He(s, 228, 196, 70, 30, 28));
    },
  },
  {
    name: "Xe tên lửa bắn loạt 16 quả",
    dur: 17,
    text: "Bệ phóng nâng lên, lửa phụt ra phía sau, tên lửa rơi rải thảm và để lại vùng cháy.",
    view: { x: 150, z: 199, w: 130, d: 90 },
    setup(s) {
      (Ye(s, "ten_lua", 100, 184, { cd: 0.8 }),
        Ye(s, "ten_lua", 102, 216, { cd: 2.6 }),
        He(s, 196, 200, 130, 30, 32));
    },
    at: [[8, (s) => He(s, 226, 198, 90, 30, 30)]],
  },
  {
    name: "Pháo Siêu Trọng và Trụ Súng",
    dur: 19,
    text: "Siêu pháo nã đạn lớn vào chỗ quái đông nhất, hai trụ súng chặn hai bên.",
    view: { x: 160, z: 197, w: 140, d: 95 },
    setup(s) {
      (gc(s, "sieu_phao", 96, 196),
        gc(s, "tru", 152, 170),
        gc(s, "tru", 152, 224),
        He(s, 232, 196, 110, 35, 32));
    },
    at: [
      [7, (s) => He(s, 250, 196, 90, 30, 32)],
      [13, (s) => He(s, 250, 196, 80, 30, 32)],
    ],
  },
  {
    name: "Đầu đạn cháy",
    dur: 16,
    text: "Ba khẩu pháo nạp đạn cháy: biển lửa và quái bốc cháy.",
    view: { x: 148, z: 198, w: 160, d: 105 },
    setup(s) {
      ((s.tech.chay = !0),
        [168, 198, 228].forEach((t, e) =>
          Ye(s, "phao", 82, t, { ready: !0, ammo: "chay", cd: 0.5 + e * 0.45 })
        ),
        He(s, 205, 198, 160, 40, 40));
    },
    at: [[7, (s) => He(s, 232, 198, 100, 30, 40)]],
  },
  {
    name: "Đầu đạn hạt nhân",
    dur: 14,
    text: "Một phát duy nhất: chớp trắng, quả cầu lửa, mây nấm, đất nhiễm xạ.",
    setup(s, t) {
      ((s.tech.hat_nhan = !0),
        (t.gun = Ye(s, "phao", 78, 198, { ready: !0, ammo: "hat_nhan", cd: 1.2 })),
        He(s, 214, 198, 220, 42, 42));
    },
    event(s, t, e) {
      s.k === "cannon" &&
        !e.track &&
        (e.track = { sx: s.x, sz: s.z, tx: s.tx, tz: s.tz, t0: t.time, T: s.T });
    },
    cam(s, t) {
      return t.track
        ? Py(s, t, 0, 120, 80) || { x: t.track.tx, z: t.track.tz - 34, w: 165, d: 120 }
        : { x: 98, z: 194, w: 80, d: 55 };
    },
  },
  {
    name: "Pháo kích: mưa đạn từ quỹ đạo",
    dur: 11,
    text: "Kỹ năng pháo kích: 30 quả đạn từ quỹ đạo rơi khắp vòng, mỗi quả nổ mạnh; đánh được cả Boss.",
    view: { x: 228, z: 196, w: 175, d: 125 },
    setup: (s) => He(s, 240, 196, 280, 62, 52),
    at: [[1, (s) => s.strikeAt(226, 196)]],
  },
  {
    name: "Xe tăng, xe phun lửa, phòng không",
    dur: 18,
    text: "Đánh tầm gần: pháo tăng, lưỡi lửa, súng máy của Pháo Thủ và đạn phòng không bắn quái bay.",
    view: { x: 163, z: 195, w: 105, d: 75 },
    setup(s) {
      (Ye(s, "xe_tang", 140, 176),
        Ye(s, "xe_tang", 138, 218),
        Ye(s, "phun_lua", 158, 196),
        Ye(s, "phong_khong", 124, 180),
        Ye(s, "phao_thu", 144, 202),
        He(s, 196, 196, 70, 20, 30),
        He(s, 212, 190, 24, 25, 25, Yf));
    },
    at: [
      [5, (s) => He(s, 208, 196, 60, 20, 30)],
      [8, (s) => He(s, 215, 200, 20, 20, 20, Yf)],
      [11, (s) => He(s, 205, 196, 60, 20, 30)],
      [13, (s) => He(s, 212, 192, 18, 20, 20, Yf)],
    ],
  },
  {
    name: "Bắn từ cao điểm xuống",
    dur: 21,
    text: "Quân trên đỉnh nhìn xa hơn, bắn xa hơn và nã thẳng xuống đàn quái dưới chân đồi.",
    view: { x: 258, z: 138, w: 118, d: 96 },
    setup(s) {
      (Ye(s, "phao", 220, 116, { ready: !0, cd: 1 }),
        Ye(s, "xe_tang", 244, 130),
        Ye(s, "ban_tia", 250, 116),
        Ye(s, "ong_phong", 240, 104));
      for (let [t, e] of [
        [236, 142],
        [228, 144],
        [246, 140],
        [252, 130],
      ])
        Ye(s, "xa_thu", t, e);
      He(s, 292, 150, 80, 24, 28);
    },
    at: [
      [4, (s) => He(s, 310, 160, 80, 28, 30)],
      [9, (s) => He(s, 312, 150, 90, 28, 30)],
      [15, (s) => He(s, 308, 155, 80, 28, 30)],
    ],
  },
  {
    name: "Tổng lực",
    dur: 34,
    text: "Tất cả cùng khai hỏa trước một đàn lớn có Cự Thạch và Chúa Tinh Thạch.",
    view: { x: 168, z: 197, w: 170, d: 120 },
    setup(s) {
      ((s.tech.chay = !0),
        (s.tech.hat_nhan = !0),
        gc(s, "sieu_phao", 72, 198),
        gc(s, "tru", 134, 162),
        gc(s, "tru", 134, 236),
        Ye(s, "phao", 96, 172, { ready: !0, cd: 1 }),
        Ye(s, "phao", 96, 224, { ready: !0, ammo: "chay", cd: 2 }),
        Ye(s, "ten_lua", 112, 156, { cd: 1.5 }),
        Ye(s, "ten_lua", 112, 242, { ammo: "chay", cd: 3 }),
        Ye(s, "xe_tang", 146, 180),
        Ye(s, "xe_tang", 146, 216),
        Ye(s, "phun_lua", 156, 198),
        Ye(s, "phong_khong", 120, 198),
        Ye(s, "phao_thu", 144, 196));
      for (let t = 0; t < 4; t++) Ye(s, "xa_thu", 134, 188 + t * 7);
      He(s, 240, 198, 180, 48, 55);
    },
    at: [
      [5, (s) => He(s, 268, 198, 130, 40, 55)],
      [6, (s) => He(s, 262, 198, 26, 30, 40, Yf)],
      [8, (s) => s.strikeAt(232, 198)],
      [
        10,
        (s) => {
          (He(s, 242, 198, 5, 12, 36, ["cu"]), He(s, 285, 198, 140, 40, 55));
        },
      ],
      [
        13,
        (s) => {
          (s.dropPod("phao_thu", 172, 176, 1.8),
            s.dropPod("phao_thu", 172, 222, 1.8),
            s.dropPod("xe_tang", 190, 198, 2));
        },
      ],
      [
        15,
        (s) => {
          (He(s, 244, 194, 1, 2, 2, ["chua"]), He(s, 275, 198, 120, 40, 50));
        },
      ],
      [21, (s) => s.strikeAt(228, 198)],
      [26, (s) => He(s, 270, 198, 120, 40, 55)],
    ],
  },
];
var jf = class {
  constructor(t) {
    ((this.data = t),
      (this.i = 0),
      (this.auto = !0),
      (this.userSpeed = 1),
      (this.speed = 1),
      (this.frozen = !1),
      (this.manualCam = !1),
      (this.game = null));
  }
  load(t) {
    this.i = (t + xc.length) % xc.length;
    let e = (this.scene = xc[this.i]),
      n = new Ki(this.data, 10, 4242 + this.i, { sight: !1 });
    ((n.pods = []),
      (n.mons = []),
      (n.events.length = 0),
      (n.timeToWave = 1e12),
      (n.res = [1e6, 1e6, 1e6]));
    let i = n.spawnDef.bind(n),
      r = n.raise.bind(n);
    return (
      (n.spawnDef = (...o) => {
        let a = i(...o);
        return (
          (a.max = a.hp = Cy),
          a
        );
      }),
      (n.raise = (...o) => {
        r(...o);
        let a = n.works[n.works.length - 1];
        a.max = a.hp = Cy;
      }),
      (this.game = n),
      (this.state = { next: 0 }),
      (this.manualCam = !1),
      (this.frozen = !1),
      (this.speed = e.speed || this.userSpeed),
      e.setup?.(n, this.state),
      this.tick(),
      n
    );
  }
  tick() {
    let t = this.game,
      e = this.scene.at,
      n = this.state;
    this.scene.until && n.end == null && this.scene.until(t, n);
    for (; e && n.next < e.length && t.time >= e[n.next][0];) e[n.next++][1](t, n);
    for (let i of t.defs) i.hp = i.max;
    for (let i of t.works) i.hp = i.max;
    for (let i of t.bases) i.hp = i.max;
  }
  event(t) {
    this.scene.event?.(t, this.game, this.state);
  }
  camera() {
    return this.scene.cam ? this.scene.cam(this.game, this.state) : this.scene.view;
  }
  get over() {
    let t = this.game.time;
    return t >= this.scene.dur || (this.state.end != null && t >= this.state.end);
  }
};
