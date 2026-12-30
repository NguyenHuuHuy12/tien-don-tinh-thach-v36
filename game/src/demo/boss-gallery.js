/**
 * Phòng trình diễn Boss và đơn vị đặc biệt: dữ liệu mô tả, lớp trình diễn, cảnh dựng sẵn.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var w6 = Math.PI * 2;
var Bm = 1e9;
var nr = 1e9;
var wn = (s) => document.getElementById(s);
var qf = [
  {
    id: "b01",
    text: "Thú công thành: hai chùy tinh thể nện nát công trình.",
    skills: [
      ["smash", "Phá thành", 8],
      ["atk", "Đòn thường", 6],
    ],
  },
  {
    id: "b02",
    text: "Chúa gương: phản đạn trong 6 giây và tạo 4 ảnh giả.",
    skills: [
      ["reflect", "Phản chiếu", 9],
      ["clones", "Phân thân", 7],
      ["atk", "Đòn thường", 6],
    ],
  },
  {
    id: "b03",
    text: "Bẻ cong trọng lực: hút, nhấc bổng và đè quân xuống.",
    skills: [
      ["hole", "Điểm kỳ dị", 9],
      ["invert", "Nghịch trọng", 7],
      ["field", "Trường trọng lực", 10],
      ["atk", "Đòn thường", 6],
    ],
  },
  {
    id: "b04",
    text: "Đổi địa hình: đánh sập nền, dựng tường, nâng đất.",
    skills: [
      ["pit", "Phá nền", 8],
      ["wall", "Tường tinh thể", 6],
      ["maze", "Mê cung", 8],
      ["raise", "Nâng địa tầng", 8],
      ["atk", "Đòn thường", 6],
    ],
  },
  {
    id: "s04",
    text: "Chỉ huy: quái quanh nó đánh mạnh hơn 30% và chạy nhanh hơn.",
    skills: [
      ["aura", "Mệnh lệnh chiến trường", 6],
      ["atk", "Đòn thường", 6],
    ],
  },
  {
    id: "s05",
    text: "Khống chế: làm choáng bộ binh, ghìm nhịp bắn, khóa xe.",
    skills: [
      ["stun", "Nhiễu loạn thần kinh", 6],
      ["slow", "Áp chế tinh thần", 5],
      ["disarm", "Nhiễu điều khiển", 5],
      ["atk", "Đòn thường", 6],
    ],
  },
  {
    id: "s06",
    text: "Săn xe: quăng xích móc kéo xe tăng, pháo ra khỏi đội hình.",
    skills: [
      ["hook", "Lao móc", 6],
      ["atk", "Vồ", 5],
    ],
  },
  {
    id: "s07",
    text: "Chui ngầm tới hàng sau rồi trồi lên phá trận.",
    skills: [
      ["devour", "Cắn nuốt", 5],
      ["burrow", "Xuyên địa và trồi lên", 10],
    ],
  },
  {
    id: "s08",
    text: "Bay trên đầu: đánh sét dây chuyền, che khiên cho quái.",
    skills: [
      ["atk", "Sét dây chuyền", 7],
      ["dome", "Mái vòm bảo hộ", 7],
    ],
  },
  {
    id: "s09",
    text: "Pháo sinh học: bắn bào tử tự tìm mục tiêu.",
    skills: [["atk", "Loạt bào tử", 8]],
  },
  { id: "s10", text: "Phun lửa độc hình quạt, ăn mòn giáp.", skills: [["spray", "Hỏa độc", 8]] },
  {
    id: "s11",
    text: "Titan: giẫm nát, đẻ bầy, bắn pháo axit và bão bào tử.",
    skills: [
      ["stomp", "Giẫm nát", 6],
      ["acid", "Pháo axit", 6],
      ["storm", "Bão bào tử", 8],
      ["brood", "Đẻ bầy", 5],
    ],
  },
];
var sa = (s) => !!Nt[s].boss;
var Xf = 34;
var $f = class {
  constructor(t, { onGame: e, exit: n }) {
    ((this.data = t),
      (this.onGame = e),
      (this.panel = wn("gal")),
      (this.gallery = !0),
      (this.i = 0),
      (this.k = 0),
      (this.mode = "skill"),
      (this.auto = !0),
      (this.speed = 1),
      (this.frozen = !1),
      (this.manualCam = !1),
      (this.scene = { dur: 1 / 0 }),
      (this.over = !1));
    let i = wn("gList");
    ((i.textContent = ""),
      qf.forEach((r, o) => {
        let a = document.createElement("button");
        ((a.innerHTML = `<b>${Nt[r.id].name}</b><small>${sa(r.id) ? "Boss" : "Đặc biệt"}</small>`),
          (a.className = sa(r.id) ? "boss" : ""),
          (a.onclick = () => {
            (a.blur(), this.show(o, 0, "enter"));
          }),
          i.append(a));
      }),
      (wn("gExit").onclick = n),
      (wn("gAuto").onclick = (r) => {
        ((this.auto = !this.auto), this.buttons(), r.currentTarget.blur());
      }),
      (wn("gWalk").onclick = (r) => {
        ((this.auto = !1), this.show(this.i, this.k, "walk"), r.currentTarget.blur());
      }),
      (wn("gSize").onclick = (r) => {
        ((this.auto = !1), this.show(this.i, this.k, "size"), r.currentTarget.blur());
      }),
      (wn("gDie").onclick = (r) => {
        ((this.auto = !1), this.show(this.i, this.k, "die"), r.currentTarget.blur());
      }),
      (wn("gSpeed").onclick = (r) => {
        ((this.speed = this.speed === 1 ? 0.5 : this.speed === 0.5 ? 0.25 : 1),
          this.buttons(),
          r.currentTarget.blur());
      }),
      (wn("gFreeze").onclick = (r) => {
        ((this.frozen = !this.frozen), this.buttons(), r.currentTarget.blur());
      }));
  }
  get entry() {
    return qf[this.i];
  }
  get dur() {
    return this.mode === "skill"
      ? this.entry.skills[this.k][2]
      : this.mode === "enter"
        ? 4.5
        : this.mode === "die"
          ? 6
          : this.mode === "walk"
            ? 9
            : nr;
  }
  show(t, e = 0, n = "skill") {
    ((this.i = (t + qf.length) % qf.length),
      (this.k = e),
      (this.mode = n),
      (this.manualCam = !1),
      (this.frozen = !1),
      (this.fired = !1));
    let i = this.entry,
      r = sa(i.id),
      o = Nt[i.id],
      a = (this.game = new Ki(this.data, 10, 7e3 + this.i * 13 + e, { sight: !1 }));
    ((a.pods = []), (a.mons = []), (a.timeToWave = 1e12), (a.res = [1e6, 1e6, 1e6]));
    let c = a.spawnDef.bind(a),
      l = a.raise.bind(a);
    ((a.spawnDef = (...u) => {
      let h = c(...u);
      return ((h.max = h.hp = Bm), (h.cd = h.cd2 = nr), h);
    }),
      (a.raise = (...u) => {
        l(...u);
        let h = a.works[a.works.length - 1];
        ((h.max = h.hp = Bm), (h.prog = 1), (h.cd = nr));
      }),
      (this.labels = []),
      (this.extra = []),
      (this.dead = !1),
      (this.home = r ? [228, 200] : [206, 200]),
      n === "size"
        ? this.lineup()
        : (n === "skill" && this.targets(i.id, i.skills[e][0]),
          (this.m = this.monster(
            i.id,
            this.home[0],
            this.home[1],
            n === "skill" ? -Math.PI / 2 + 0.45 : 0.35
          ))),
      (a.events.length = 0),
      n === "enter" &&
        a.events.push({ k: "boss", x: this.home[0], z: this.home[1], type: i.id, name: o.name }),
      this.onGame(a),
      this.buttons());
  }
  monster(t, e, n, i) {
    let r = this.game.spawnMon(t, e, n, 1, 1, 1, !1, 0, !0);
    ((r.max = r.hp = Bm),
      (r.speed = 0),
      (r.yaw = i),
      (r.gap = 0),
      (r.cd = nr),
      r.shield && (r.shield = r.shieldMax = 0));
    for (let o in r.sk) r.sk[o] = nr;
    return (this.extra.push(r), r);
  }
  targets(t, e) {
    let n = this.game,
      i = (r, o, a) => {
        let c = n.spawnDef(r, o, a + Xf);
        return ((c.born = -99), (c.setup = 1), (c.yaw = c.aim = Math.PI / 2), c);
      };
    if (e === "wall" || e === "maze") {
      for (let r = 0; r < 6; r++) i("xa_thu", 176 + (r % 3) * 5, 197 + Math.floor(r / 3) * 6);
      return;
    }
    for (let r = 0; r < 8; r++) i("xa_thu", 176 + (r % 2) * 6, 184 + r * 4.6);
    if (
      (i("xe_tang", 170, 180),
      i("xe_tang", 170, 222),
      i("phao", 144, 192),
      i("ten_lua", 148, 224),
      i("ban_tia", 160, 168),
      i("cong_binh", 162, 206),
      t === "b04" && (n.raise("tru", 166, 168 + Xf), n.raise("sua_chua", 160, 232 + Xf)),
      e === "devour" || e === "stomp" || t === "s10")
    ) {
      let r = this.home[0] - (t === "s10" ? 24 : t === "s11" ? 18 : 10);
      for (let o of [-6, 0, 6, 12]) i("xa_thu", r, this.home[1] + o + (t === "s10" ? 10 : 0) - Xf);
    }
    if (
      (t === "s06" && i("xe_tang", this.home[0] - (e === "hook" ? 46 : 17), 200),
      t === "s04" || (t === "s08" && e === "dome"))
    )
      for (let [r, o] of [
        [-18, -20],
        [-22, 18],
        [16, -22],
        [20, 20],
        [4, -30],
        [0, 28],
      ]) {
        let a = this.monster(
          r % 4 ? "cu" : "giap",
          this.home[0] + r,
          this.home[1] + o,
          -Math.PI / 2 + 0.3
        );
        a.sk = a.sk || {};
      }
  }
  lineup() {
    let t = this.game,
      e = this.entry.id,
      n = sa(e) ? "s04" : e,
      i = sa(e) ? e : "b01",
      r = (o, a, c) => {
        let l = t.spawnDef(o, a, 212);
        ((l.born = -99), (l.yaw = l.aim = 0), this.labels.push({ x: a, z: 212, name: c }));
      };
    (r("xa_thu", 136, "Xạ Thủ"), r("xe_tang", 150, "Xe Tăng"));
    for (let [o, a, c, l] of [
      ["bo", 162, 212, ""],
      ["cu", 182, 210, " · to nhất bầy thường"],
      [n, 216, 204, " · đặc biệt"],
      [i, 290, 188, " · Boss"],
    ]) {
      let u = this.monster(o, a, c, 0.15);
      this.labels.push({ x: a, z: o === i ? 218 : 212, name: Nt[o].name + l, m: u });
    }
    this.m = null;
  }
  tick() {
    let t = this.game,
      e = this.m,
      n = t.time;
    for (let i of t.defs) ((i.hp = i.max), (i.cd = i.cd2 = nr));
    for (let i of t.works) ((i.hp = i.max), (i.cd = nr));
    for (let i of t.bases) i.hp = i.max;
    for (let i of this.extra) !(i === e && this.dead) && i.hp > 0 && (i.hp = i.max);
    for (let i of this.extra) i !== e && this.mode !== "size" && ((i.speed = 0), (i.cd = nr));
    if (e && !this.dead) {
      if (this.mode === "skill") {
        let [i] = this.entry.skills[this.k];
        (i !== "atk" && (e.cd = nr),
          !this.fired &&
            n > 0.8 &&
            ((this.fired = !0),
            (e.gap = 0),
            i === "atk" ? (e.cd = 0) : i !== "aura" && (e.sk[i] = 0)));
      } else e.cd = nr;
      if (this.mode === "walk") {
        let i = sa(e.type) ? 34 : 24,
          r = 0.42,
          o = i * r * Math.cos(n * r);
        ((e.x = this.home[0] - 12 + i * Math.sin(n * r)),
          (e.z = this.home[1]),
          (e.vx = Math.abs(o) + 1),
          (e.vz = 0));
        let a = o > 0 ? Math.PI / 2 : -Math.PI / 2,
          c = Math.atan2(Math.sin(a - e.yaw), Math.cos(a - e.yaw));
        ((e.yaw += Math.max(-0.05, Math.min(0.05, c))), (e.anim += Nt[e.type].speed / 3e3 + 0.012));
      }
      if (e.under && e.dig) {
        let i = e.dig.x - e.x,
          r = e.dig.z - e.z,
          o = Math.hypot(i, r),
          a = Math.min(Math.max(0, o - 1.5), 0.7);
        o > 1.5 && ((e.x += (i / o) * a), (e.z += (r / o) * a));
      }
      this.mode === "die" && n > 1 && ((this.dead = !0), (e.hp = 0));
    }
    this.auto && n > this.dur && this.next();
  }
  next() {
    if (this.mode === "enter") return this.show(this.i, 0, "skill");
    if (this.mode === "skill" && this.k + 1 < this.entry.skills.length)
      return this.show(this.i, this.k + 1, "skill");
    this.show(this.i + 1, 0, "enter");
  }
  event() {}
  camera() {
    if (this.mode === "size") return { x: 232, z: 158, w: 225, d: 196 };
    let t = sa(this.entry.id),
      e = Nt[this.entry.id].h,
      n = 203 - e * 0.5;
    return this.mode === "walk" || this.mode === "die" || this.mode === "enter"
      ? t
        ? { x: this.home[0] - 8, z: n, w: 180, d: 130 + e * 0.7 }
        : { x: this.home[0] - 6, z: n, w: 105, d: 72 + e * 0.7 }
      : t
        ? { x: 200, z: n + 10, w: 170, d: 130 + e * 0.7 }
        : { x: 184, z: n + 10, w: 118, d: 86 + e * 0.7 };
  }
  overlay(t, e) {
    let n = e.w < 600;
    ((t.font = `600 ${n ? 10 : 12}px BV, sans-serif`),
      (t.textAlign = "center"),
      (t.lineWidth = 3),
      (t.strokeStyle = "rgba(4,6,12,.9)"),
      this.labels.forEach((i, r) => {
        let [o, a] = e.toScreen(i.x, e.heightAt(i.x, i.z), i.z + 5),
          c = a + 8 + (r % (n ? 3 : 2)) * (n ? 13 : 16),
          l = n ? i.name.split(" · ")[0] : i.name;
        (t.strokeText(l, o, c),
          (t.fillStyle = i.m && Nt[i.m.type].boss ? "#ff8ad8" : i.m ? "#e2c2ff" : "#9fe8ff"),
          t.fillText(l, o, c));
      }));
  }
  buttons() {
    let t = this.entry,
      e = Nt[t.id],
      /* chỉ huy bầy đàn: thêm lối đánh của nó (swarm/swarm-planner.js) */
      sty = SWD.STY.find((q) => q.id === t.id);
    ((wn("gName").textContent = e.name),
      (wn("gKind").textContent = e.boss
        ? "Boss · to gấp 3 đơn vị đặc biệt"
        : e.titan
          ? "Titan"
          : "Đơn vị đặc biệt · to gấp 2 quái thường lớn nhất"),
      (wn("gText").textContent = `Máu ${e.hp.toLocaleString("vi-VN")}. ${t.text}` + (sty ? ` Phong cách chỉ huy, ${sty.ten}: ${sty.y}` : "")),
      [...wn("gList").children].forEach((i, r) => {
        if ((i.classList.toggle("on", r === this.i), r === this.i)) {
          let o = wn("gList");
          o.scrollLeft = i.offsetLeft - o.clientWidth / 2 + i.offsetWidth / 2;
        }
      }));
    let n = wn("gSkills");
    ((n.textContent = ""),
      t.skills.forEach(([, i], r) => {
        let o = document.createElement("button");
        ((o.textContent = i),
          o.classList.toggle("on", this.mode === "skill" && r === this.k),
          (o.onclick = () => {
            ((this.auto = !1), this.show(this.i, r, "skill"));
          }),
          n.append(o));
      }),
      (wn("gAuto").textContent = this.auto ? "Tự diễn: bật" : "Tự diễn: tắt"),
      wn("gAuto").classList.toggle("on", this.auto),
      wn("gWalk").classList.toggle("on", this.mode === "walk"),
      wn("gSize").classList.toggle("on", this.mode === "size"),
      wn("gDie").classList.toggle("on", this.mode === "die"),
      (wn("gSpeed").textContent =
        "Tốc độ " + (this.speed === 1 ? "1×" : this.speed === 0.5 ? "½×" : "¼×")),
      (wn("gFreeze").textContent = this.frozen ? "Chạy tiếp" : "Dừng hình"),
      wn("gFreeze").classList.toggle("on", this.frozen));
  }
};
var $S = Math.PI * 2;
var Cy = 1e6;
var YS = ["bo", "bo", "bo", "bo", "khuyen", "coc", "giap", "no", "gai"];
var Yf = ["doi", "doi", "doi", "phi"];
function He(s, t, e, n, i, r, o = YS) {
  for (let a = 0; a < n; a++) {
    let c = s.rnd() * $S,
      l = Math.sqrt(s.rnd());
    s.spawnMon(o[(s.rnd() * o.length) | 0], t + Math.cos(c) * l * i, e + Math.sin(c) * l * r, 1);
  }
}
function Ye(s, t, e, n, i = {}) {
  let r = s.spawnDef(t, e, n);
  return (
    (r.cd = i.cd ?? 0.4),
    (r.cd2 = 1.5),
    i.ready && (r.setup = 1),
    i.ammo && (r.ammo = i.ammo),
    r
  );
}
function gc(s, t, e, n) {
  s.raise(t, e, n);
  let i = s.works[s.works.length - 1];
  return ((i.prog = 1), (i.cd = 0.6), i);
}
var Fm = (s) => new Set(s.map((t) => t.id));
var jS = (s) =>
  s.length
    ? [s.reduce((t, e) => t + e.x, 0) / s.length, s.reduce((t, e) => t + e.z, 0) / s.length]
    : null;
function Py(s, t, e, n, i) {
  let r = t.track;
  if (!r) return null;
  let o = Math.min(1, (s.time - r.t0) / r.T);
  return s.time > r.t0 + r.T + e
    ? null
    : {
        x: r.sx + (r.tx - r.sx) * o,
        z: r.sz + (r.tz - r.sz) * o - Math.sin(Math.PI * o) * 14,
        w: n,
        d: i,
      };
}
