/**
 * Chiến dịch 02 "Ba nhịp gõ" (6 màn, assets/chien_dich/YEU_CAU_CHIEN_DICH_V2.md): phần mô phỏng.
 * Mỗi màn là một lát 900 × 600 ô của bản đồ thế giới (lát x từ ox tới ox + 900). Trận chiến dịch tạo bằng campMake():
 *  - một căn cứ (điểm mỏ riêng của màn), quân và suất miễn phí theo campaign-script.js, chỉ các ổ quái trong lát;
 *  - tắt bộ đếm đợt gốc (không Boss tự sinh, không tự thắng); đợt do campTick điều khiển, luôn tự chạy tiếp:
 *    prep (chuẩn bị): bài làm được ngay thì chờ người chơi làm xong, xong là đếm 3 giây rồi TỰ vào đợt; bài phải có quái
 *      mới làm được thì đếm ngược; nút Sẵn sàng / Gọi sớm luôn cho vào đợt ngay;
 *    wave (đang đánh): ra quân theo danh sách; đủ hai điều "mục tiêu đạt" và "hạ hết quái" thì sang done;
 *    done (2,5 giây báo hoàn thành) -> TỰ sang prep của đợt kế, hoặc thắng màn.
 *    Mục tiêu đạt sớm được giữ (chốt) trừ loại "kiểm tra cuối đợt"; chưa đạt thì tiếp tục cho thao tác, không tự báo thua.
 *  - thợ mỏ M-01, chỉ huy bầy đàn (tê liệt 2 giây khi chỉ huy chết), đợt thích nghi (AUTO) của M06, mốc lưu (chụp toàn bộ trạng thái).
 */
var CAMP_INF = new Set(["xa_thu", "ban_tia", "ong_phong", "cong_binh", "phao_thu", "praetor", "inferno", "atlas", "chinh_uy", "si_quan"]);
const CAMP_MON = {
  "Bọ Mảnh": "bo",
  "Khuyển Thạch": "khuyen",
  "Cự Thạch": "cu",
  "Cóc Phun": "coc",
  "Phun Axit": "phun_axit",
  "Mẫu Bào Tử": "mau_bao_tu",
  "Vương Dực": "vuong_duc",
  "Boss I": "b01",
  "Boss II": "b02",
  "Boss III": "b03",
  "Boss IV": "b04",
  "Chỉ huy bầy đàn": "s05",
};
/* Boss gốc 700k / 1,4tr / 2,8tr / 5,6tr (hệ số 1/2/4/8): trong chiến dịch Boss I = 40.000 máu, giữ tỷ lệ 1/2/4/8 */
const CAMP_BOSS_K = 40000 / 7e5;
const CAMP_CMD_K = 0.4;
/* độ khó từng màn: hệ số máu và sát thương của quái (màn 1 để làm quen: 4 Xạ Thủ dọn được 6 Bọ Mảnh mà không mất ai);
   mỗi đợt sau trong màn cộng thêm 3% máu */
const CAMP_HP_K = [0.36, 0.55, 0.72, 0.9, 1.05, 1.2];
/* máu Boss theo màn (nhân với mức gốc 40.000 / 80.000 / 160.000 / 320.000 của Boss I–IV): vẫn giữ tỷ lệ 1/2/4/8 trong cùng màn */
const CAMP_BIG_K = [0.7, 0.9, 1, 1, 0.65, 0.5];
/* sát thương Boss theo màn. Lõi game đặt sẵn hệ số 10 cho Boss ngay khi sinh ra (dành cho trận thường), nên phải gán lại sau khi sinh */
const CAMP_BIG_D = [0.35, 0.45, 0.5, 0.5, 0.45, 0.42];
const CAMP_DMG_K = [0.34, 0.5, 0.68, 0.85, 0.95, 1.05];
/* thưởng tài nguyên khi dọn xong một đợt (thép, nguyên tinh, plasma) theo màn */
/* tiếp tế của hạm đội mỗi giây (thép, nguyên tinh, plasma) cho loại tài nguyên mà căn cứ không khai thác:
   màn chỉ có một căn cứ nên thiếu phần này là hết đường mua quân */
const CAMP_DRIP = [
  [4, 1.6, 1],
  [4, 1.6, 1],
  [4, 1.6, 1],
  [4, 1.8, 1.2],
  [8, 2, 2],
  [8, 2, 2],
];
const CAMP_DEN_K = [0.3, 0.3, 0.4, 0.6, 0.7, 0.8]; /* máu ổ quái so với bản gốc (30.000) */
const CAMP_PAY = [[90, 70, 20], [150, 110, 50], [180, 130, 70], [240, 170, 110], [480, 240, 150], [640, 400, 240]];
var CAMP_HOLD = !1;
var campIsBoss = (t) => /^b0[1-4]$/.test(t);
/* ---------- tạo trận ---------- */
function campMake(mi, cmd, seed) {
  let M = CAMP_DATA[mi],
    S = CAMP_S[M.id],
    ox = M.ox,
    W = (x, z) => [x + ox, z],
    D = ue,
    inS = (o) => o.x >= ox && o.x < ox + 900,
    bp = typeof S.base === "string" ? M.marks[S.base] : { x: S.base[0] + ox, z: S.base[1] },
    /* căn cứ đứng yên cả màn (24/12, 19:08), nên chỉ có một bệ là chỗ nó đáp xuống */
    pts = [{ x: bp.x, z: bp.z, res: S.res0 ?? 0, zone: 0 }];
  let data = Object.assign({}, D, {
    bases: [{ name: "Căn cứ", x: bp.x, z: bp.z, color: "#22d3ee" }],
    points: pts,
    dens: D.dens.filter(inS),
    mines: D.mines.filter(inS),
    caches: (D.caches || []).filter(inS),
  });
  seed ||= (Date.now() % 1e6) + 7;
  let g = new Ki(data, 999, seed, { sight: !0, weather: "normal", stock: "vua", diff: 1, cmd: mi === 5 || M.pick ? cmd : null });
  g.total = 1e9;
  g.timeToWave = 1e12;
  g.pods = g.pods.filter((p) => p.kind !== "unit");
  g.res = (S.res || [300, 150, 60]).slice();
  g.points[0].campHome = !0;
  /* căn cứ ở điểm tự chọn: dời tới chỗ đặt được gần nhất */
  {
    let b = g.bases[0],
      q = g.map.nearestOk(b.x, b.z, hm(kn), 90) || [b.x, b.z];
    b.x = g.points[0].x = q[0];
    b.z = g.points[0].z = q[1];
    for (let p of g.pods) p.kind === "base" && ((p.x = q[0]), (p.z = q[1]));
    g.fields.set(0, g.makeField(0, 0, 0));
  }
  g.camp = {
    mi,
    id: M.id,
    wi: -1,
    phase: "intro",
    mons: [],
    pend: [],
    hold: {},
    flag: {},
    latch: !1,
    prepT: 0,
    waveT: 0,
    free: Object.assign({}, S.free || {}),
    lost: new Set(),
    seenDown: new Set(),
    killsAt: 0,
    rescued: 0,
    firstIds: [],
    dmgLog: [],
    hintT: 0,
    miners: 0,
    used: { skill: 0 },
    cps: [],
    cmd: mi === 5 || M.pick ? cmd : null,
    goals: [], // đích riêng của quái (Chương 2)
    st: campStat(), // số liệu trận cho lời báo cáo
    rd: {}, // câu bộ đàm đã nói
  };
  /* ổ quái: ngủ (bất tử, không đẻ) trừ ổ được kích hoạt */
  for (let m of g.mons)
    if (m.den) {
      m.campSleep = !(S.dens && S.dens.active && S.dens.active.includes(m.den));
      m.hp = m.max = m.last = Nt.o_quai.hp * CAMP_DEN_K[mi];
    }
  /* quân ban đầu */
  let b = g.bases[0],
    put = (t, lx, lz) => {
      let x = lx === "b" ? b.x + 30 + g.rnd() * 20 : lx + ox + (g.rnd() - 0.5) * 10,
        z = lx === "b" ? b.z + (g.rnd() - 0.5) * 40 : lz + (g.rnd() - 0.5) * 12;
      let d = t === "sm" ? null : g.spawnDef(t, x, z);
      if (t === "sm") for (let y of SM_TYPES) g.spawnDef(y, x + (g.rnd() - 0.5) * 16, z + (g.rnd() - 0.5) * 16, { teamId: "buy/camp" }).campStart = 1;
      d && (d.campStart = 1);
      return d;
    };
  for (let [t, n, lx, lz] of S.units || []) for (let i = 0; i < n; i++) put(t, lx ?? "b", lz);
  /* công trình dựng sẵn */
  for (let [t, lx, lz] of S.works || []) {
    let w = (g.raise(t, lx + ox, lz), g.works[g.works.length - 1]);
    w && ((w.prog = 1), (w.hp = w.max), (w.campPre = 1));
  }
  /* nhà máy khai thác phải giữ (M08): mỗi cái nuôi hai thợ thay vì năm, để thu nhập của màn không đổi nhiều */
  for (let [k, t, f] of S.deps || []) {
    let p = M.marks[k],
      w = (g.raise(t, p.x, p.z), g.works[g.works.length - 1]);
    w && ((w.prog = 1), (w.max *= f), (w.hp = w.max), (w.campPre = 1), (w.dep = k), (w.crewMax = 2));
    g.campGoal(k).dep = 1;
  }
  /* mỏ đã trong tay ta từ đầu (M11) */
  for (let k of S.held || []) {
    let m = g.mines.find((q) => q.id === k);
    m && ((m.held = !0), (m.cap = m.set = 1));
  }
  /* thợ cứu hộ (M04) */
  for (let [lx, lz] of S.rescue || []) {
    let d = g.spawnDef("tho_mo", lx + ox, lz);
    Object.assign(d, { rescue: 1, untarget: !0, mj: "wait" });
  }
  S.init && S.init(g, campH(g));
  cpBase(g, seed);
  return g;
}
/* ---------- công cụ kiểm tra cho kịch bản ---------- */
function campH(g) {
  let C = g.camp,
    M = CAMP_DATA[C.mi],
    mk = (k) => (typeof k === "string" ? M.marks[k] : k),
    alive = (d) => d.hp > 0 && d.state !== "board",
    H = {
      g,
      C,
      M,
      mk,
      xy: (lx, lz) => ({ x: lx + M.ox, z: lz }),
      near: (k, r, f) => {
        let p = mk(k),
          n = 0;
        for (let d of g.defs) alive(d) && !ee[d.type].worker && (!f || f(d)) && At(d.x - p.x, d.z - p.z) <= r && n++;
        return n;
      },
      inf: (d) => CAMP_INF.has(d.type),
      hold: (key, cond, secs) => ((C.hold[key] = cond ? (C.hold[key] || 0) + 0.25 : 0), C.hold[key] >= secs),
      wave: (t) => C.mons.filter((m) => !t || m.type === t),
      killed: (t) => C.mons.filter((m) => m.type === t && m.hp <= 0).length,
      bossDead: () => C.spawnedAll && !C.mons.some((m) => campIsBoss(m.type) && m.hp > 0) && C.mons.some((m) => campIsBoss(m.type)),
      cmdDead: () => C.spawnedAll && !C.mons.some((m) => CAMP_LD.has(m.type) && m.hp > 0),
      flyLeft: () => C.mons.some((m) => m.hp > 0 && (m.alt || 0) > 5) || C.pend.some((p) => Nt[p.type].fly),
      clear: () => C.spawnedAll && !C.mons.some((m) => m.hp > 0),
      den: (id) => g.mons.find((m) => m.den === id && m.hp > 0) || null,
      densGone: (ids) => ids.filter((id) => !g.mons.some((m) => m.den === id && m.hp > 0)).length,
      base: () => g.bases[0],
      baseOk: () => g.bases[0].hp > 0,
      works: (t, k, r) => {
        let p = k && mk(k);
        return g.works.filter((w) => w.type === t && w.hp > 0 && w.prog >= 1 && (!p || At(w.x - p.x, w.z - p.z) <= r)).length;
      },
      units: (t, k, r, f) => {
        let p = k && mk(k);
        return g.defs.filter((d) => alive(d) && d.type === t && (!p || At(d.x - p.x, d.z - p.z) <= r) && (!f || f(d))).length;
      },
      still: (d) => !(Math.abs(d.vx || 0) + Math.abs(d.vz || 0) > 0.2) && d.state !== "move",
      mine: (id) => g.mines.find((m) => m.id === id),
      /* khoảng cách từ quân hợp lệ gần nhất tới mốc (Infinity nếu không có quân) */
      dist: (k, f) => {
        let p = mk(k),
          r = 1 / 0;
        for (let d of g.defs) alive(d) && !ee[d.type].worker && (!f || f(d)) && (r = Math.min(r, At(d.x - p.x, d.z - p.z)));
        return r;
      },
      /* câu tiến trình "còn cách mốc bao xa": rỗng khi đã trong tầm r */
      go: (k, r, f, who, none) => {
        let d = H.dist(k, f),
          n = typeof k === "string" ? k : "vòng vàng";
        return d === 1 / 0 ? none || `Chưa có ${who}` : d > r ? `${who[0].toUpperCase() + who.slice(1)} còn cách ${n} ${Math.ceil(d - r)} ô` : "";
      },
      sec: (key, need) => `${Math.min(need, Math.floor(C.hold[key] || 0))}/${need} giây`,
      boss: (extra = "") => {
        let h = H.hpOf("boss");
        return (h < 0 ? "Boss chưa tới" : h ? `Boss còn ${h}% máu` : "Đã hạ Boss") + extra;
      },
      denHp: (id) => {
        let d = H.den(id);
        return d ? `Ổ ${id} còn ${Math.max(1, Math.ceil((d.hp / d.max) * 100))}% máu` : `Đã phá ổ ${id}`;
      },
      /* Chương 2: mỏ, nhà máy, quân sau tuyến */
      held: (k) => (k === void 0 ? g.mines.filter((m) => m.held).length : C.hold[k] || 0),
      ore: () => C.st.mined.reduce((a, b) => a + b, 0),
      mineSay: (id) => {
        let m = H.mine(id);
        if (m.held) return m.on ? `Mỏ ${id} đang khai thác` : g.noMiner() ? `Đã chiếm ${id} nhưng hết thợ: nhấn U xây Nhà Máy Khai Thác` : `Đã chiếm ${id}, chờ thợ tới`;
        return m.nf ? (m.ne ? `Có quái cạnh ${id}: dọn hết mới chiếm được` : `Đang chiếm ${id}: ${Math.floor(m.cap * 100)}%`) : H.go(id, 18, H.inf, "lính") || `Đưa lính lại gần ${id}`;
      },
      deps: () => C.goals.filter((q) => q.dep).map((q) => ((q.w = g.works.find((w) => w.dep === q.id && w.hp > 0) || null), q)),
      depN: () => H.deps().filter((q) => q.w).length,
      behind: (x) => g.defs.filter((d) => alive(d) && !ee[d.type].worker && !ee[d.type].aircraft && d.x < M.ox + x).length,
      hpOf: (t) => {
        let m = C.mons.filter((m) => m.type === t || (t === "boss" && campIsBoss(m.type))),
          a = m.find((x) => x.hp > 0);
        return a ? Math.max(1, Math.ceil((a.hp / a.max) * 100)) : m.length ? 0 : -1;
      },
    };
  return H;
}
/* ---------- vòng điều khiển đợt (gọi cuối mỗi bước mô phỏng) ---------- */
Ki.prototype.campTick = function (dt) {
  let C = this.camp;
  if (!C || this.state !== "play") return;
  let S = CAMP_S[C.id],
    M = CAMP_DATA[C.mi],
    H = campH(this);
  /* thương vong phe mình, mỗi ID một lần; thợ đã bàn giao không tính */
  for (let e of this.events) e.k === "down" && !e.campC && ((e.campC = 1), (C.lostN = (C.lostN || 0) + 1));
  this.campCount();
  this.mnSupply(dt);
  this.campLeads(dt);
  for (let i = 0; i < 3; i++) this.res[i] += this.campDrip(i) * dt;
  /* ra quân đang chờ */
  for (let p of C.pend) if (!p.done && this.time >= p.t) ((p.done = !0), this.campSpawn(p));
  C.pend = C.pend.filter((p) => !p.done);
  C.spawnedAll = C.phase === "wave" && !C.pend.length;
  C.tick = (C.tick || 0) + dt;
  if (C.tick < 0.25) return;
  C.tick = 0;
  /* quân "đầu tiên" cho mục tiêu phụ: theo thứ tự xuất hiện */
  if (S.first && C.firstIds.length < S.first[1])
    for (let d of this.defs) d.type === S.first[0] && !C.firstIds.includes(d.id) && C.firstIds.length < S.first[1] && C.firstIds.push(d.id);
  S.tick && S.tick(H);
  this.campGoals(0.25);
  M.ch === 2 && C.wi >= 0 && this.campTalk(H);
  /* mốc lưu khi phá ổ (M02) */
  S.cpDen && !C.cpDenDone && C.phase !== "intro" && !H.den(S.cpDen) && ((C.cpDenDone = 1), (C.wantCp = "den"));
  S.safeX !== void 0 && this.campRescue(H, S.safeX + M.ox);
  let W = M.waves[C.wi],
    X = W && S.waves[C.wi];
  /* điều kiện thua riêng */
  if (S.fail) {
    let why = S.fail(H);
    if (why) {
      C.failWhy = why;
      this.state = "lost";
      this.events.push({ k: "lost", name: "", camp: why });
      return;
    }
  }
  this.campRelief(X, H);
  let ready = !1;
  if (C.phase === "prep") {
    C.prepT += 0.25;
    let task = campTask(X);
    X && X.check && !X.end && X.check(H) && (C.latch = !0);
    ready = task ? C.latch : !!(X && X.ready && X.ready(H));
    /* bài làm được ngay: không giới hạn thời gian, xong thì 3 giây sau vào đợt; bài phải có quái: đếm ngược, đứng đúng chỗ thì rút ngắn */
    let left = task ? null : Math.max(0, (X?.prepT ?? S.prep ?? 20) - C.prepT);
    if (ready && C.prepT >= (task ? 1.5 : 9)) {
      C.readyT += 0.25;
      let q = Math.max(0, 3 - C.readyT);
      left = left == null ? q : Math.min(left, q);
    }
    C.left = left;
    C.hintOn = task && !C.latch && C.prepT > 12;
    if (left != null && left <= 0) this.campGo();
  } else if (C.phase === "wave") {
    C.waveT += 0.25;
    X && X.tick && X.tick(H, C.waveT);
    let ok = X && X.check ? (X.end ? !1 : X.check(H)) : !0;
    ok && (C.latch = !0);
    let cleared = H.clear();
    if (cleared && !C.latch && X && X.end && X.check(H)) C.latch = !0;
    /* gợi ý khi 12 giây chưa tiến triển, hoặc quái đã hết mà mục tiêu còn dở */
    C.hintOn = !C.latch && (C.waveT > 12 || cleared);
    this.campStray(H);
    if (cleared && C.latch) {
      C.phase = "done";
      C.doneT = 2.5;
      let pay = CAMP_PAY[C.mi];
      pay.forEach((v, i) => (this.res[i] += v));
      this.events.push({ k: "campdone", n: C.wi + 1, title: W.title, pay });
    }
  } else if (C.phase === "done") {
    C.doneT -= 0.25;
    if (C.doneT <= 0) this.campNext();
  }
};
/* cứu trợ: hết sạch loại quân bài đang cần mà không đủ tài nguyên mua lại thì hạm đội cấp một suất miễn phí
   (không để người chơi rơi vào thế không thể làm tiếp) */
Ki.prototype.campRelief = function (X, H) {
  let C = this.camp;
  if (C.phase === "intro" || (C.reliefT = (C.reliefT ?? 6) - 0.25) > 0) return;
  C.reliefT = 3;
  let ui = (X && X.ui) || "",
    want = ["xa_thu"];
  /^d_/.test(ui) && ee[ui.slice(2)] && want.unshift(ui.slice(2));
  /quan_sat/.test(ui) && want.unshift("quan_sat");
  X && X.need && want.unshift(...X.need);
  /* hết thợ và chưa có nhà máy làm ra thợ: mỏ đứng, nhiều màn không thể đạt mục tiêu */
  this.noMiner() && want.unshift("nha_khai_thac");
  for (let k of want) {
    let u = ee[k],
      n = u ? (k === "xa_thu" ? this.defs.filter((d) => d.hp > 0 && CAMP_INF.has(d.type)).length : this.defs.filter((d) => d.hp > 0 && d.type === k).length) : H.g.works.filter((w) => w.type === k && w.hp > 0).length;
    if (n || C.free[k] > 0 || this.pods.some((p) => p.kind === "unit" || p.kind === "build")) continue;
    if ((u ? u.cost : giaCT(k, this)).every((v, i) => this.res[i] >= v)) continue;
    C.free[k] = 1;
    C.reliefT = 25;
    this.events.push({ k: "camptoast", text: `Hạm đội cấp thêm một suất miễn phí: ${(u || oe[k]).name}.` });
    return;
  }
};
/* lời nhắc gọi quân: hết bộ binh, hoặc đang dư nhiều tài nguyên mà quân còn ít. Trả về [mức, câu] hoặc null */
function campNeed(g) {
  let C = g.camp,
    L = g.defs.filter((d) => d.hp > 0 && d.type !== "tho_mo"),
    inf = L.filter((d) => CAMP_INF.has(d.type)).length,
    way = g.pods.some((p) => p.kind === "unit"),
    [a, b] = g.res;
  if (C.phase !== "prep" && C.phase !== "wave") return null;
  if (!inf && !way && (C.wi > 0 || C.phase === "wave")) return [2, g.canDrop("xa_thu") ? "Hết bộ binh. Chờ tiếp tế rồi gọi thêm quân" : "Hết bộ binh: nhấn Z gọi Xạ Thủ ngay"];
  if (g.noMiner()) return [2, g.canBuild("nha_khai_thac") ? "Hết thợ mỏ. Chờ đủ tài nguyên rồi xây Nhà Máy Khai Thác (phím U)" : "Hết thợ mỏ, mỏ phụ đứng hết: nhấn U đặt Nhà Máy Khai Thác gần căn cứ"];
  if (C.wi > 0 && a >= 260 && b >= 130 && L.length < 12 + C.mi * 6 + C.wi * 3) return [1, a >= 330 && b >= 190 && g.res[2] >= 160 ? "Đang dư tài nguyên: gọi thêm quân (Z Xạ Thủ, C Chống Tăng, Y Xe Tăng)" : "Đang dư tài nguyên: gọi thêm quân (Z Xạ Thủ, C Chống Tăng)"];
  return null;
}
/* bài hướng dẫn làm được ngay khi chưa có quái (chờ người chơi làm xong rồi tự vào đợt) */
function campTask(X) {
  return !!(X && X.learn && X.check && !X.end && !X.fight);
}
/* bắt đầu một đợt (sau chuẩn bị) */
Ki.prototype.campGo = function () {
  let C = this.camp;
  if (!C || C.phase !== "prep") return;
  let S = CAMP_S[C.id],
    M = CAMP_DATA[C.mi],
    W = M.waves[C.wi],
    X = S.waves[C.wi] || {};
  C.phase = "wave";
  C.waveT = 0;
  C.left = null;
  C.mons = [];
  C.wStartT = this.time;
  C.lostAtStart = C.lostN || 0;
  if (M.ch === 2) {
    this.camp2Go(X, W);
    C.spawnedAll = !1;
    X.start && X.start(campH(this));
    return void this.events.push({ k: "campwave", n: C.wi + 1, title: W.title });
  }
  let roster = W.auto ? this.campAuto(C.wi) : W.roster,
    list = [];
  for (let [name, n] of Object.entries(roster)) for (let i = 0; i < n; i++) list.push(CAMP_MON[name] || "bo");
  let t0 = this.time,
    k = 0;
  for (let type of list) {
    let dl = (X.delay && X.delay[type]) || 0,
      half = X.split && k % 2 ? X.split : 0;
    C.pend.push({ type, t: t0 + dl + half + k * 0.18, i: k });
    k++;
  }
  C.spawnedAll = !1;
  X.start && X.start(campH(this));
  this.events.push({ k: "campwave", n: C.wi + 1, title: W.title });
};
/* vị trí ra quân: ổ đang hoạt động gần điểm đợt, nếu không thì phía đông điểm đợt (trong lát bản đồ) */
Ki.prototype.campSpawn = function (p) {
  if (p.from) return this.camp2Spawn(p);
  let C = this.camp,
    S = CAMP_S[C.id],
    M = CAMP_DATA[C.mi],
    W = M.waves[C.wi],
    X = S.waves[C.wi] || {},
    ox = M.ox,
    from = X.from,
    x,
    z;
  let dens = this.mons.filter((m) => m.den && m.hp > 0 && !m.campSleep);
  if (from === "den" && dens.length) {
    /* cạnh ổ, phía quay về căn cứ (ổ sát mép bản đồ thì vẫn ra trong màn) */
    let d = dens[p.i % dens.length],
      b = this.bases[0],
      a = Math.atan2(b.z - d.z, b.x - d.x) + (this.rnd() - 0.5) * 1.4,
      r = 15 + this.rnd() * 9;
    ((x = Math.max(ox + 8, Math.min(ox + 890, d.x + Math.cos(a) * r))), (z = d.z + Math.sin(a) * r));
  } else if (from && M.marks[from]) {
    let m = M.marks[from];
    ((x = m.x + (this.rnd() - 0.5) * 30), (z = m.z + (this.rnd() - 0.5) * 30));
  } else if (from === "east" || campIsBoss(p.type) && X.bossEast) {
    ((x = ox + 880), (z = W.z + (this.rnd() - 0.5) * 120));
  } else {
    let off = X.dist ?? 190;
    ((x = Math.min(ox + 885, W.x + off + this.rnd() * 40)), (z = W.z + (this.rnd() - 0.5) * 90));
  }
  z = Math.max(12, Math.min(588, z));
  let mi = C.mi,
    hpK = CAMP_HP_K[mi] * (1 + C.wi * 0.03),
    dmgK = CAMP_DMG_K[mi],
    boss = campIsBoss(p.type),
    hp = boss ? CAMP_BOSS_K * CAMP_BIG_K[mi] : p.type === "s05" ? CAMP_CMD_K * hpK : hpK,
    dmg = dmgK;
  let m = this.spawnMon(p.type, x, z, 0, hp, dmg);
  /* bản đồ đang quá đông: xếp hàng ra lại sau, không để thiếu quái (nhất là Boss) làm đợt không thể hoàn thành */
  if (!m) return void C.pend.push({ ...p, done: !1, t: this.time + 1 });
  m.campW = C.wi;
  /* Chương 1: đợt có mũi nhắm mỏ (aim = tên mỏ, hoặc hàm chọn theo loại quái và thứ tự) */
  let aim = typeof X.aim === "function" ? X.aim(p.type, p.i) : X.aim;
  aim && (m.cg = this.campGoal(aim).i);
  Nt[p.type].legion && (m.dmg = boss ? CAMP_BIG_D[mi] : dmgK);
  m.see = 400;
  C.mons.push(m);
  if (boss) (C.bossAt = C.bossAt ?? this.time), this.events.push({ k: "boss", x: m.x, z: m.z, type: p.type, name: Nt[p.type].name });
};
/* chốt an toàn: quái của đợt đứng yên một chỗ quá lâu mà không gần ai (kẹt địa hình) thì được đưa lại gần căn cứ,
   để đợt luôn có thể dọn xong và hướng dẫn chạy tiếp */
Ki.prototype.campStray = function (H) {
  let C = this.camp;
  C.strayT = (C.strayT || 0) - 0.25;
  if (C.strayT > 0) return;
  C.strayT = 3;
  let goal = [...this.defs.filter((d) => d.hp > 0 && !d.untarget), ...this.bases.filter((b) => b.hp > 0), ...this.works.filter((w) => w.hp > 0)],
    gap = (x, z) => goal.reduce((r, o) => Math.min(r, At(o.x - x, o.z - z)), 1 / 0);
  for (let m of C.mons) {
    if (m.hp <= 0 || m.cg) continue;
    let p = m.csP;
    if (!p || At(m.x - p[0], m.z - p[1]) > 8 || m.hp < p[2] || gap(m.x, m.z) < 34) {
      m.csP = [m.x, m.z, m.hp];
      m.csT = 0;
      continue;
    }
    if ((m.csT += 3) < 15) continue;
    m.csT = 0;
    let b = goal.sort((u, v) => At(u.x - m.x, u.z - m.z) - At(v.x - m.x, v.z - m.z))[0];
    if (!b) return;
    let d = At(b.x - m.x, b.z - m.z),
      k = Math.max(0.25, 1 - 60 / d),
      q = this.map.nearestOk(m.x + (b.x - m.x) * k, m.z + (b.z - m.z) * k, m.cls || 0, 60);
    q && ((m.x = q[0]), (m.z = q[1]), (m.path = null), (m.csP = null), (C.strayN = (C.strayN || 0) + 1));
  }
};
/* sang đợt kế (hoặc thắng màn) */
Ki.prototype.campNext = function () {
  let C = this.camp,
    S = CAMP_S[C.id],
    M = CAMP_DATA[C.mi];
  C.phase = "after";
  C.lastWaveEnd = this.time;
  let n = C.wi + 1;
  (S.cpAfter || []).includes(n) && (C.wantCp = n);
  if (n >= M.waves.length) {
    C.bonus = S.bonus ? !!S.bonus(campH(this)) : !1;
    this.state = "won";
    this.events.push({ k: "won", camp: 1 });
    return;
  }
  this.campPrep(n);
};
Ki.prototype.campPrep = function (wi) {
  let C = this.camp,
    S = CAMP_S[C.id],
    X = S.waves[wi] || {};
  C.wi = wi;
  C.phase = "prep";
  C.prepT = 0;
  C.readyT = 0;
  C.left = campTask(X) ? null : (X.prepT ?? S.prep ?? 20);
  C.latch = !1;
  C.hold = {};
  C.mons = [];
  C.pend = [];
  C.hintOn = !1;
  C.bossAt = null;
  X.prep && X.prep(campH(this));
  this.events.push({ k: "campprep", n: wi + 1 });
};
/* gọi đợt sớm = Sẵn sàng */
Ki.prototype.campReady = function () {
  this.camp && this.camp.phase === "prep" && this.campGo();
};
/* ---------- chỉ huy bầy đàn ---------- */
Ki.prototype.campLeads = function (dt) {
  let C = this.camp,
    cm = C.mons.filter((m) => CAMP_LD.has(m.type));
  if (!cm.length) return;
  C.leadT = (C.leadT || 0) - dt;
  let X = CAMP_S[C.id].waves[C.wi] || {};
  if (C.leadT <= 0) {
    C.leadT = 1;
    let live = cm.filter((m) => m.hp > 0),
      subs = C.mons.filter((m) => m.hp > 0 && !CAMP_LD.has(m.type) && !campIsBoss(m.type));
    subs.forEach((s, i) => !s.campLeadDone && live.length && !s.campLead && (s.campLead = live[i % live.length]));
    for (let L of live) {
      let t = L.forceT;
      if (!(t && t.hp > 0)) {
        let pool = this.defs.filter((d) => d.hp > 0 && !d.untarget && d.state !== "board");
        X.lead === "arty" && (pool = pool.filter((d) => ["phao", "ten_lua", "phong_khong"].includes(d.type)).concat(pool.length ? [] : []));
        X.lead === "lone" &&
          (pool = pool.filter((d) => !this.defs.some((q) => q !== d && q.hp > 0 && At(q.x - d.x, q.z - d.z) < 25)));
        L.forceT = pool.sort((a, b) => At(a.x - L.x, a.z - L.z) - At(b.x - L.x, b.z - L.z))[0] || null;
      }
    }
  }
  /* chỉ huy chết: nhóm dưới quyền tê liệt 2 giây rồi tự hành động */
  for (let L of cm)
    if (L.hp <= 0 && !L.campDead) {
      L.campDead = 1;
      for (let s of C.mons)
        s.campLead === L && s.hp > 0 && ((s.stunU = Math.max(s.stunU || 0, this.time + 2)), (s.campLead = null), (s.campLeadDone = 1));
      this.events.push({ k: "campcmd", x: L.x, z: L.z });
    }
};
/* ---------- đợt thích nghi (M06 đợt 11, 13) ---------- */
Ki.prototype.campAuto = function () {
  let C = this.camp,
    t1 = C.lastWaveEnd ?? this.time,
    log = C.dmgLog.filter((e) => e.t >= t1 - 30 && e.t <= t1),
    tot = log.reduce((a, e) => a + e.d, 0) || 0,
    by = (cat) => log.filter((e) => e.c === cat).reduce((a, e) => a + e.d, 0) / (tot || 1),
    inf = this.defs.filter((d) => d.hp > 0 && CAMP_INF.has(d.type)),
    clump = inf.length >= 8 && inf.some((d) => inf.filter((q) => At(q.x - d.x, q.z - d.z) <= 35).length >= inf.length * 0.6),
    R;
  if (tot && by("aa") >= 0.35) ((R = { "Chỉ huy bầy đàn": 1, "Cự Thạch": 4, "Khuyển Thạch": 28 }), (C.autoWhy = "Phòng không gánh trên 35% sát thương: bầy đưa Cự Thạch và khuyển đánh vòng."));
  else if (tot && by("arty") >= 0.45) ((R = { "Chỉ huy bầy đàn": 1, "Vương Dực": 10, "Khuyển Thạch": 22 }), (C.autoWhy = "Pháo và tên lửa gánh trên 45% sát thương: bầy đưa Vương Dực và khuyển ép pháo."));
  else if (clump) ((R = { "Chỉ huy bầy đàn": 1, "Mẫu Bào Tử": 4, "Phun Axit": 5, "Bọ Mảnh": 18 }), (C.autoWhy = "Bộ binh đứng dồn một cụm: bầy đưa Mẫu Bào Tử và Phun Axit đánh cụm."));
  else ((R = { "Chỉ huy bầy đàn": 1, "Cự Thạch": 2, "Bọ Mảnh": 20, "Vương Dực": 4, "Cóc Phun": 2 }), (C.autoWhy = "Bầy đánh vào cánh yếu."));
  C.autoRoster = R;
  return R;
};
/* ---------- thợ cứu hộ (M04): chờ ở bờ đông, gặp bộ binh thì đi theo, qua tây H21 là đã cứu ---------- */
Ki.prototype.campRescue = function (H, safeX) {
  let C = this.camp;
  for (let d of this.defs) {
    if (!d.rescue || d.hp <= 0) continue;
    let near = this.defs.filter((q) => q.hp > 0 && CAMP_INF.has(q.type) && At(q.x - d.x, q.z - d.z) < 16);
    if (d.mj === "wait") {
      if (near.length && C.rescueOn) ((d.mj = "follow"), (d.untarget = !1), this.events.push({ k: "camprescue", x: d.x, z: d.z }));
      continue;
    }
    if (d.x < safeX) {
      /* bàn giao: rời chiến trường (không tính tử trận) */
      d.delivered = 1;
      C.rescued++;
      this.defs = this.defs.filter((q) => q !== d);
      this.events.push({ k: "campsaved", x: d.x, z: d.z });
      continue;
    }
    d.fT = (d.fT || 0) - 0.25;
    if (d.fT <= 0) {
      d.fT = 2;
      let lead = this.defs
        .filter((q) => q.hp > 0 && CAMP_INF.has(q.type))
        .sort((a, b) => At(a.x - d.x, a.z - d.z) - At(b.x - d.x, b.z - d.z))[0];
      lead && At(lead.x - d.x, lead.z - d.z) > 8 && ((this.campSys = 1), this.order(new Set([d.id]), lead.x - 4, lead.z + ((d.id % 3) - 1) * 4), (this.campSys = 0));
    }
  }
};
/* ---------- nhật ký sát thương (cho đợt thích nghi) ---------- */
function campLogDmg(g, src, d) {
  let t = src.type,
    c = t === "phong_khong" ? "aa" : t === "phao" || t === "ten_lua" || t === "sieu_phao" ? "arty" : CAMP_INF.has(t) ? "inf" : "other";
  let L = g.camp.dmgLog;
  L.push({ t: g.time, c, d });
  L.length > 4000 && L.splice(0, 2000);
}
/* ---------- suất miễn phí (lượt Z, G, N, B, suất xây) ---------- */
{
  let wrap = (name, costOf) => {
    let f = Ki.prototype[name];
    Ki.prototype[name] = function (t, ...a) {
      let C = this.camp,
        k = t && t.startsWith && t.startsWith("b:") ? t.slice(2) : t;
      if (!C || !(C.free[k] > 0)) return f.call(this, t, ...a);
      /* ứng trước giá để qua bước kiểm tra tiền; dùng được suất thì tiền ứng vừa đủ trả, không dùng thì thu lại */
      let c = costOf(k, this);
      c.forEach((v, i) => (this.res[i] += v));
      let r = f.call(this, t, ...a);
      if ((name === "drop" || name === "build") && r === "") (C.free[k]--, this.events.push({ k: "campfree", t: k }));
      else c.forEach((v, i) => (this.res[i] -= v));
      return r;
    };
  };
  wrap("canDrop", (k) => ee[k].cost);
  wrap("drop", (k) => ee[k].cost);
  wrap("canBuild", giaCT);
  wrap("build", giaCT);
  let cw = Ki.prototype.callWave;
  Ki.prototype.callWave = function () {
    this.camp ? this.campReady() : cw.call(this);
  };
  /* thu nhập hiển thị và cộng thêm: tiếp tế của hạm đội */
  Ki.prototype.campDrip = function (t) {
    return this.bases.some((b) => b.hp > 0 && b.state === "deployed" && b.point >= 0 && this.points[b.point].res === t) ? 0 : CAMP_DRIP[this.camp.mi][t];
  };
  let inc = Ki.prototype.incomeOf;
  Ki.prototype.incomeOf = function (t) {
    if (!this.camp) return inc.call(this, t);
    let b = this.campDrip(t),
      m = 0;
    for (let n of this.bases) n.state === "deployed" && n.point >= 0 && this.points[n.point].res === t && (b += Zw[t] * this.digK(n) * this.mineK(n.x, n.z, t));
    for (let n of this.mines) n.on && (m += zx[t] * this.mineOut(n) * this.mineK(n.x, n.z, t));
    return [b, m];
  };
  let od = Ki.prototype.order;
  Ki.prototype.order = function (t, e, n) {
    /* người chơi chỉ định thợ: thợ nghe lệnh 20 giây rồi mới tự tìm mỏ */
    if ((this.camp || this.mnOn) && !this.campSys) for (let d of this.defs) t.has(d.id) && d.type === "tho_mo" && !d.rescue && (d.userT = this.time);
    return od.call(this, t, e, n);
  };
  let sr = Ki.prototype.strikeAt;
  Ki.prototype.strikeAt = function (x, z) {
    let r = sr.call(this, x, z);
    r && this.camp && this.camp.used.skill++;
    return r;
  };
  let tb = Ki.prototype.tiaBan;
  Ki.prototype.tiaBan = function (x, z) {
    let r = tb.call(this, x, z);
    !r && this.camp && this.camp.used.skill++;
    return r;
  };
  let rn = Ki.prototype.steelRain;
  Ki.prototype.steelRain = function (x, z) {
    let r = rn.call(this, x, z);
    !r && this.camp && this.camp.used.skill++;
    return r;
  };
}
