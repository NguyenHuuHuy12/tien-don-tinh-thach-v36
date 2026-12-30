/**
 * Kịch bản từng màn của chiến dịch 02: căn cứ, tài nguyên, quân và suất miễn phí ban đầu, ổ quái được kích hoạt,
 * và cho từng đợt: nơi ra quân, độ trễ, chỉ huy bầy đàn nhắm gì, việc khi bắt đầu, và hàm kiểm tra mục tiêu (H = campH).
 *  learn  bài hướng dẫn. Làm được ngay khi chuẩn bị thì game chờ người chơi làm xong rồi TỰ vào đợt sau 3 giây.
 *  fight  bài chỉ làm được khi có quái (đánh Boss, chặn quái): đếm ngược prepT giây; ready(H) đúng thì rút còn 3 giây.
 *  end    mục tiêu chỉ kiểm tra khi quân đợt đã bị hạ hết.
 *  say    dòng tiến trình dưới mục tiêu (còn thiếu gì, còn cách bao xa, đã giữ mấy giây).
 *  ui     nút cần bấm (viền vàng nhấp nháy trên thanh công cụ).   move  bài phải đưa quân tới mốc: camera lấy cả quân lẫn mốc.
 *  r, tip bán kính vòng vàng và lời nhắc ghi ngay tại chỗ.
 *  at     nơi đang phải nhìn nếu bài có nhiều bước (camera và vòng vàng đi theo).
 * Toạ độ trong kịch bản là toạ độ trong màn (cộng ox của màn khi dùng); mốc lấy từ CAMP_DATA (toạ độ thế giới).
 */
const CAMP_S = {
  M01: {
    miners: 3,
    base: [40, 177],
    res: [160, 80, 0],
    free: { xa_thu: 2 },
    first: ["xa_thu", 8],
    cpAfter: [4],
    waves: [
      {
        learn: 1,
        ui: "d_xa_thu",
        r: 18,
        dist: 200,
        check: (H) => H.near("D1", 18, H.inf) >= 1,
        say: (H) => (H.g.pods.some((p) => p.kind === "unit") ? "Khoang đang rơi xuống…" : H.go("D1", 18, H.inf, "lính", "Chưa thả quân")),
      },
      {
        learn: 1,
        move: 1,
        r: 18,
        from: "K1",
        check: (H) => H.mine("M1")?.held && H.hold("m1", (H.mine("M1").drill || 0) > 0, 5),
        say: (H) => {
          let m = H.mine("M1");
          if (!m?.held) return m?.nf ? (m.ne ? "Có quái cạnh mỏ: dọn hết mới chiếm được" : `Đang chiếm mỏ M1: ${Math.floor(m.cap * 100)}%`) : H.go("M1", 18, H.inf, "lính") || "Đưa lính lại gần mỏ";
          if (m.drill) return "Thợ đang khai thác: " + H.sec("m1", 5);
          if (m.nw || (m.set > 0 && m.set < 1)) return `Thợ đang thiết lập mỏ: ${Math.floor(m.set * 100)}%`;
          let d = H.g.defs.filter((d) => d.type === "tho_mo" && d.hp > 0).reduce((r, d) => Math.min(r, At(d.x - m.x, d.z - m.z)), 1 / 0);
          return d === 1 / 0 ? "Không còn thợ nào: xây Nhà Máy Khai Thác (phím U) để có người mới" : `Đã chiếm mỏ, thợ đang tới: còn ${Math.max(1, Math.ceil(d - 10))} ô`;
        },
      },
      {
        learn: 1,
        from: "K1",
        end: 1,
        ui: "d_xa_thu",
        tip: "Gọi thêm quân xuống đây",
        prepT: 35,
        ready: (H) => H.near("M1", 40, H.inf) >= 7,
        check: (H) => !!H.mine("M1")?.held,
        say: (H) => (H.mine("M1")?.held ? "Mỏ M1 đang trong tay ta" : "Đã mất mỏ M1: đưa lính lại gần để chiếm lại"),
      },
      {
        learn: 1,
        move: 1,
        r: 26,
        from: "K1",
        prep: (H) => (H.C.scope = 1),
        check: (H) => H.hold("h1", H.near("H1", H.mk("H1").r, H.inf) >= 2, 5),
        say: (H) => {
          let n = H.near("H1", H.mk("H1").r, H.inf);
          return n >= 2 ? "Giữ đỉnh: " + H.sec("h1", 5) : n ? "Trên đỉnh có 1/2 lính" : H.go("H1", H.mk("H1").r, H.inf, "lính");
        },
      },
      {
        learn: 1,
        fight: 1,
        prepT: 25,
        ready: (H) => H.near("H1", 40, H.inf) >= 2 && !H.g.pods.some((p) => p.kind === "unit"),
        delay: { b01: 15 },
        bossEast: 1,
        dist: 230,
        prep: (H) => {
          /* trước đợt 5: thêm hai lính chống tăng, chung một khoang */
          H.g.dropSquad("ong_phong", H.base().x + 44, H.base().z + 14, 2);
          H.g.events.push({ k: "camptoast", text: "Hạm đội gửi thêm hai Lính Chống Tăng và pháo yểm trợ tự động." });
        },
        /* pháo hạm đội yểm trợ (không tiêu lượt F): mỗi 9 giây một chùm 5 quả vào Boss */
        tick: (H, t) => {
          let g = H.g,
            b = H.wave("b01").find((m) => m.hp > 0);
          if (!b || ((H.C.supT = (H.C.supT || 0) - 0.25), H.C.supT > 0)) return;
          H.C.supT = 9;
          for (let i = 0; i < 5; i++) {
            let a = i * 1.26,
              r = i ? 7 : 0;
            g.shells.push(mkShell({ kind: "arty", sx: b.x - 40, sz: b.z, sy: 70, tx: b.x + Math.cos(a) * r, tz: b.z + Math.sin(a) * r, t: -i * 0.15, T: 1.1, dmg: 2600, splash: 9, arc: 0 }));
          }
          g.events.push({ k: "camptoast", text: "Pháo hạm đội: một chùm đạn đang rơi vào Boss." });
        },
        check: (H) => H.bossDead() && !!H.mine("M1")?.held,
        at: (H) => (H.bossDead() && !H.mine("M1")?.held ? { ...H.mk("M1"), name: "Chiếm lại mỏ M1" } : null),
        say: (H) => H.boss(H.mine("M1")?.held ? " · đang giữ M1" : " · cần chiếm lại M1"),
      },
    ],
    bonus: (H) => H.C.firstIds.length >= 8 && H.C.firstIds.every((id) => H.g.defs.some((d) => d.id === id && d.hp > 0)),
  },
  M02: {
    base: [45, 520],
    res: [320, 160, 60],
    free: { xe_tang: 1 },
    units: [
      ["xa_thu", 8],
      ["ong_phong", 2],
    ],
    dens: { active: ["N3"] },
    first: ["ong_phong", 2],
    cpAfter: [5],
    cpDen: "N3",
    waves: [
      {
        learn: 1,
        move: 1,
        r: 9,
        tip: "Đứng ở đây 3 giây",
        dist: 170,
        check: (H) => H.hold("bb", H.near(H.xy(61, 455), 9, H.inf) >= 1, 3),
        say: (H) => H.go(H.xy(61, 455), 9, H.inf, "lính") || "Đang lấy hộp đen: " + H.sec("bb", 3),
      },
      {
        learn: 1,
        fight: 1,
        ui: "d_xe_tang",
        prepT: 40,
        ready: (H) => H.units("xe_tang") >= 1,
        from: "den",
        check: (H) =>
          /* chặn được địch, hoặc dọn sạch đợt mà Xe Tăng và Xạ Thủ còn sống (cách chơi tương đương) */
          H.units("xa_thu") > 0 &&
          H.units("xe_tang") > 0 &&
          (H.clear() || H.g.defs.some((d) => d.type === "xe_tang" && d.hp > 0 && H.wave().some((m) => m.hp > 0 && At(m.x - d.x, m.z - d.z) < 18))),
        say: (H) => (!H.units("xe_tang") ? "Chưa có Xe Tăng: nhấn Y" : !H.units("xa_thu") ? "Cần ít nhất một Xạ Thủ còn sống: nhấn Z" : "Đưa Xe Tăng lên đứng chắn trước Xạ Thủ"),
      },
      {
        learn: 1,
        fight: 1,
        ui: "d_ong_phong",
        prepT: 35,
        ready: (H) => H.units("ong_phong") >= 3,
        from: "den",
        check: (H) => H.killed("cu") >= 1,
        say: (H) => {
          let h = H.hpOf("cu");
          return h < 0 ? `Đang có ${H.units("ong_phong")} Lính Chống Tăng` : h ? `Cự Thạch còn ${h}% máu` : "";
        },
      },
      { from: "den", den: ["N3"], check: (H) => !H.den("N3"), say: (H) => H.denHp("N3") },
      { bossEast: 1, dist: 220, check: (H) => H.bossDead(), say: (H) => H.boss() },
      {
        move: 1,
        r: 14,
        tip: "Đưa bộ binh qua lối đất này",
        dist: 160,
        check: (H) => H.near({ x: H.mk("L7").x + 14, z: 0 }, 1e9, (d) => H.inf(d) && d.x > H.mk("L7").x + 12) >= 1,
        say: (H) => {
          let x = Math.max(-1 / 0, ...H.g.defs.filter((d) => d.hp > 0 && H.inf(d)).map((d) => d.x));
          return x === -1 / 0 ? "Chưa có bộ binh" : `Còn ${Math.max(1, Math.ceil(H.mk("L7").x + 12 - x))} ô nữa là qua lối đất`;
        },
      },
      {
        move: 1,
        r: 12,
        tip: "Giữ 2 lính ở đây",
        dist: 170,
        split: 12,
        check: (H) => H.hold("e7", H.near(H.xy(153, 402), 12, H.inf) >= 2, 8),
        say: (H) => {
          let n = H.near(H.xy(153, 402), 12, H.inf);
          return n >= 2 ? "Đang truyền dữ liệu: " + H.sec("e7", 8) : `Trong vòng vàng có ${n}/2 lính`;
        },
      },
    ],
    bonus: (H) => H.C.firstIds.length >= 2 && H.C.firstIds.every((id) => H.g.defs.some((d) => d.id === id && d.hp > 0)),
  },
  M03: {
    base: [60, 205],
    res: [220, 140, 60],
    free: { quan_sat: 2 },
    units: [
      ["ban_tia", 1],
      ["xa_thu", 8],
      ["ong_phong", 2],
    ],
    cpAfter: [4, 7],
    waves: [
      { learn: 1, move: 1, r: 16, from: "K13", check: (H) => H.near("K13", 16) >= 1, say: (H) => H.go("K13", 16, null, "lính") },
      {
        learn: 1,
        move: 1,
        r: 30,
        ui: "w_quan_sat",
        check: (H) => H.works("quan_sat", "H15", 30) >= 1,
        say: (H) => {
          let w = H.g.works.filter((w) => w.type === "quan_sat" && w.hp > 0),
            b = w.find((w) => w.prog < 1);
          return b ? `Trạm đang dựng: ${Math.floor(b.prog * 100)}%` : w.length ? "Trạm đặt quá xa H15 (cần trong 30 ô)" : "Chưa đặt trạm: nhấn 4 rồi bấm vào vòng vàng";
        },
      },
      {
        need: ["quan_sat"],
        check: (H) => H.killed("coc") >= 3 && H.works("quan_sat") >= 1,
        say: (H) => `Cóc Phun đã hạ ${Math.min(3, H.killed("coc"))}/3 · ${H.works("quan_sat") ? "trạm còn hoạt động" : "cần dựng lại trạm"}`,
      },
      {
        /* mỏ đầu tiên của màn: chiếm, chờ thợ thiết lập rồi khoan đủ 5 giây */
        learn: 1,
        move: 1,
        r: 18,
        aim: "M10",
        check: (H) => H.mine("M10")?.held && H.hold("m10", (H.mine("M10").drill || 0) > 0, 5),
        say: (H) => (H.mine("M10")?.drill ? "Thợ đang khai thác: " + H.sec("m10", 5) : H.mineSay("M10")),
      },
      { bossEast: 1, aim: "M10", check: (H) => H.bossDead() && H.baseOk(), say: (H) => H.boss() },
      { aim: "M10", end: 1, check: (H) => !!H.mine("M10")?.held, say: (H) => H.mineSay("M10") },
      { end: 1, need: ["quan_sat"], check: (H) => H.works("quan_sat", "H15", 40) >= 1, say: (H) => (H.works("quan_sat", "H15", 40) ? "Trạm H15 đang hoạt động" : "Mất trạm H15: nhấn 4 dựng lại") },
      { delay: { khuyen: 12 }, aim: (t) => (t === "khuyen" ? "M10" : null), end: 1, check: (H) => H.baseOk() && !!H.mine("M10")?.held, say: (H) => H.mineSay("M10") },
      {
        split: 10,
        end: 1,
        need: ["quan_sat"],
        aim: (t, i) => (i % 2 ? "M10" : null),
        check: (H) => H.works("quan_sat", "H15", 40) >= 1 && !!H.mine("M10")?.held,
        at: (H) => (!H.works("quan_sat", "H15", 40) ? { ...H.mk("H15"), name: "Dựng lại trạm ở H15" } : H.mine("M10")?.held ? null : { ...H.mk("M10"), name: "Giành lại mỏ M10" }),
        say: (H) => (H.works("quan_sat", "H15", 40) ? "Trạm H15 đang hoạt động" : "Mất trạm H15: nhấn 4 dựng lại") + " · " + H.mineSay("M10"),
      },
    ],
    /* nhớ trạm đầu tiên cho mục tiêu phụ */
    tick: (H) => {
      let C = H.C;
      C.firstTower ||= H.g.works.find((w) => w.type === "quan_sat" && w.prog >= 1);
      C.firstTower && C.firstTower.hp <= 0 && (C.towerLost = 1);
    },
    bonus: (H) => !H.C.towerLost,
  },
  M04: {
    base: "Q2T",
    res: [320, 220, 140],
    free: { phao: 2 },
    units: [
      ["xe_tang", 1],
      ["xa_thu", 8],
      ["ong_phong", 4],
    ],
    dens: { active: ["N13"] },
    rescue: [
      [700, 222],
      [706, 230],
      [698, 238],
    ],
    safeX: 520,
    cpAfter: [5, 6, 9],
    waves: [
      {
        learn: 1,
        ui: "d_phao",
        r: 26,
        dist: 120,
        check: (H) => H.g.defs.some((d) => d.type === "phao" && d.hp > 0 && d.setup >= 0.999 && At(d.x - H.mk("H21").x, d.z - H.mk("H21").z) < 30),
        say: (H) => {
          if (H.g.pods.some((p) => p.kind === "unit")) return "Khoang đang rơi xuống…";
          let f = (d) => d.type === "phao";
          return H.go("H21", 30, f, "pháo", "Chưa thả pháo") || "Pháo đang dựng chân, đừng ra lệnh di chuyển";
        },
      },
      {
        learn: 1,
        end: 1,
        prepT: 30,
        ready: (H) => H.units("xe_tang", "H21", 45) >= 1,
        need: ["phao"],
        check: (H) => H.units("phao") >= 1,
        say: (H) => `Còn ${H.units("phao")} khẩu pháo` + (H.C.phase === "prep" && !H.units("xe_tang", "H21", 45) ? " · đưa Xe Tăng tới H21" : ""),
      },
      {
        move: 1,
        from: "east",
        check: (H) => H.near("L16", 40, (d) => H.inf(d) && d.x < H.mk("L16").x) >= 1 || H.killed("coc") >= 3,
        say: (H) => H.go("L16", 40, (d) => H.inf(d) && d.x < H.mk("L16").x, "lính") || "",
      },
      {
        learn: 1,
        move: 1,
        r: 26,
        tip: "Đưa một khẩu pháo tới đây",
        need: ["phao"],
        check: (H) => !H.den("N13") || H.hold("mv", H.units("phao", H.xy(608, 192), 26, H.still) >= 1, 2),
        say: (H) => H.go(H.xy(608, 192), 26, (d) => d.type === "phao", "pháo", "Chưa có pháo: nhấn G") || "Pháo đã tới bãi, giữ yên: " + H.sec("mv", 2),
      },
      { bossEast: 1, check: (H) => H.bossDead(), say: (H) => H.boss() },
      { from: "den", den: ["N13"], check: (H) => !H.den("N13"), say: (H) => H.denHp("N13") },
      {
        move: 1,
        from: "east",
        at: (H) => {
          let d = H.g.defs.find((d) => d.rescue && d.hp > 0);
          return d ? { x: d.x, z: d.z, name: "Ba thợ cứu hộ" } : null;
        },
        prep: (H) => (H.C.rescueOn = 1),
        check: (H) => H.g.defs.some((d) => d.rescue && d.mj === "follow") || H.C.rescued > 0,
        say: (H) => {
          let d = H.g.defs.find((d) => d.rescue && d.hp > 0);
          return d ? H.go(d, 16, H.inf, "bộ binh").replace("vòng vàng", "nhóm thợ") : "";
        },
      },
      {
        from: "east",
        check: (H) => H.g.defs.some((d) => d.rescue && d.hp > 0 && d.x < H.mk("L16").x - 6) || H.C.rescued > 0,
        say: (H) => {
          let x = Math.min(1 / 0, ...H.g.defs.filter((d) => d.rescue && d.hp > 0).map((d) => d.x));
          return x === 1 / 0 ? "" : `Thợ còn ${Math.max(1, Math.ceil(x - H.mk("L16").x + 6))} ô nữa là qua lối đất`;
        },
      },
      {
        dist: 150,
        check: (H) => H.C.rescued >= 1,
        say: (H) => {
          let x = Math.min(1 / 0, ...H.g.defs.filter((d) => d.rescue && d.hp > 0).map((d) => d.x));
          return `Đã đưa về ${H.C.rescued}/3 thợ` + (H.C.rescued || x === 1 / 0 ? "" : ` · dẫn họ đi về phía tây ${Math.max(1, Math.ceil(x - H.M.ox - 520))} ô nữa`);
        },
      },
      { lead: "arty", bossEast: 1, check: (H) => H.bossDead() && H.cmdDead(), say: (H) => H.boss(H.cmdDead() ? " · đã hạ chỉ huy" : " · chỉ huy bầy còn sống") },
    ],
    fail: (H) => {
      let r = H.g.defs.filter((d) => d.rescue);
      return H.C.rescued === 0 && !r.some((d) => d.hp > 0) ? "Cả ba thợ cứu hộ đã chết trước khi bàn giao." : "";
    },
    bonus: (H) => H.C.rescued >= 3,
  },
  M05: {
    base: "Q3N",
    res0: 1,
    res: [380, 300, 200],
    free: { phong_khong: 2 },
    units: [
      ["phao", 2],
      ["xe_tang", 1],
      ["ong_phong", 4],
      ["xa_thu", 8],
    ],
    works: [["sua_chua", 380, 300]],
    cpAfter: [5, 10],
    waves: [
      {
        learn: 1,
        ui: "d_phong_khong",
        r: 34,
        from: "east",
        dist: 120,
        check: (H) => H.units("phong_khong", "H23", 34) >= 1,
        say: (H) => (H.g.pods.some((p) => p.kind === "unit") ? "Khoang đang rơi xuống…" : H.go("H23", 34, (d) => d.type === "phong_khong", "xe phòng không", "Chưa thả xe phòng không: nhấn N")),
      },
      {
        learn: 1,
        ui: "d_phong_khong",
        r: 18,
        tip: "Đặt khẩu thứ hai ở đây",
        from: "east",
        check: (H) => H.hold("aa2", H.units("phong_khong", H.xy(377, 250), 18, H.still) >= 1, 1),
        say: (H) => (H.g.pods.some((p) => p.kind === "unit") ? "Khoang đang rơi xuống…" : H.go(H.xy(377, 250), 18, (d) => d.type === "phong_khong", "xe phòng không") || "Giữ xe đứng yên"),
      },
      { from: "east", check: (H) => H.killed("vuong_duc") >= 6, say: (H) => `Vương Dực đã hạ ${Math.min(6, H.killed("vuong_duc"))}/6` },
      { from: "east", check: () => !0 },
      { bossEast: 1, check: (H) => H.bossDead(), say: (H) => H.boss() },
      {
        end: 1,
        need: ["sua_chua"],
        check: (H) => H.baseOk() && H.works("sua_chua") >= 1,
        say: (H) => {
          let w = H.g.works.find((w) => w.type === "sua_chua" && w.hp > 0);
          return w ? (w.prog < 1 ? "Trạm Sửa Chữa đang dựng" : `Trạm Sửa Chữa còn ${Math.ceil((w.hp / w.max) * 100)}% máu`) : "Mất Trạm Sửa Chữa: xây lại một trạm";
        },
      },
      { end: 1, move: 1, check: (H) => H.near("H23", H.mk("H23").r + 6) >= 1, say: (H) => H.go("H23", H.mk("H23").r + 6, null, "lính") || `Trên H23 có ${H.near("H23", H.mk("H23").r + 6)} quân` },
      { from: "east", split: 10, check: (H) => H.C.spawnedAll && !H.flyLeft(), say: (H) => `Quái bay còn ${H.wave().filter((m) => m.hp > 0 && (m.alt || 0) > 5).length + H.C.pend.filter((p) => Nt[p.type].fly).length}` },
      { lead: "arty", end: 1, need: ["phong_khong"], check: (H) => H.units("phong_khong", "Q3N", 105) >= 1, say: (H) => `Phòng không che Q3N: ${H.units("phong_khong", "Q3N", 105)} xe` },
      { delay: { b03: 20 }, bossEast: 1, check: (H) => H.bossDead() && H.cmdDead(), say: (H) => H.boss(H.cmdDead() ? " · đã hạ chỉ huy" : " · chỉ huy bầy còn sống") },
      { lead: "lone", check: (H) => H.cmdDead(), say: (H) => (H.cmdDead() ? "Đã hạ chỉ huy" : "Chỉ huy bầy còn sống") },
      { end: 1, check: (H) => H.baseOk(), say: (H) => `Căn cứ còn ${Math.ceil((H.base().hp / H.base().max) * 100)}% máu` },
    ],
    first: ["phong_khong", 2],
    bonus: (H) => H.C.firstIds.length >= 2 && H.C.firstIds.every((id) => H.g.defs.some((d) => d.id === id && d.hp > 0)),
  },
  M06: {
    base: "Q4N",
    res0: 1,
    res: [900, 650, 500],
    units: [
      ["xa_thu", 8],
      ["phao", 1],
      ["phong_khong", 1],
      ["ong_phong", 4],
      ["xe_tang", 1],
      ["sm", 1],
    ],
    dens: { active: [] },
    cpAfter: [5, 10, 12, 14],
    prep: 20,
    waves: [
      {
        learn: 1,
        move: 1,
        r: 14,
        tip: "Đưa bộ binh qua lối đất này",
        check: (H) => H.g.defs.some((d) => H.inf(d) && d.hp > 0 && d.x > H.mk("L22").x + 12),
        say: (H) => {
          let x = Math.max(-1 / 0, ...H.g.defs.filter((d) => d.hp > 0 && H.inf(d)).map((d) => d.x));
          return x === -1 / 0 ? "Chưa có bộ binh" : `Còn ${Math.max(1, Math.ceil(H.mk("L22").x + 12 - x))} ô nữa là qua lối L22`;
        },
      },
      { move: 1, r: 26, check: (H) => H.hold("h29", H.near("H29", H.mk("H29").r, H.inf) >= 1, 10), say: (H) => H.go("H29", H.mk("H29").r, H.inf, "lính") || "Giữ đỉnh: " + H.sec("h29", 10) },
      { learn: 1, fight: 1, ui: "strike", check: (H) => H.C.used.skill > 0 || H.clear(), say: (H) => (H.C.used.skill ? "Đã dùng chiêu F" : "Nhấn F rồi bấm vào chỗ quái đông") },
      { check: (H) => H.baseOk(), say: (H) => `Căn cứ còn ${Math.ceil((H.base().hp / H.base().max) * 100)}% máu` },
      { bossEast: 1, check: (H) => H.bossDead(), say: (H) => H.boss() },
      {
        from: "den",
        prep: (H) => {
          for (let m of H.g.mons) m.den && (m.campSleep = !1);
          H.g.events.push({ k: "camptoast", text: "Ba cửa hang N19, N20, N21 đã mở: có thể phá theo bất kỳ thứ tự nào." });
        },
        check: () => !0,
      },
      { from: "den", den: ["N19", "N20", "N21"], check: (H) => H.densGone(["N19", "N20", "N21"]) >= 1, say: (H) => `Ổ đã phá: ${H.densGone(["N19", "N20", "N21"])}/1` },
      { from: "den", check: (H) => H.C.spawnedAll && !H.flyLeft(), say: (H) => `Quái bay còn ${H.wave().filter((m) => m.hp > 0 && (m.alt || 0) > 5).length + H.C.pend.filter((p) => Nt[p.type].fly).length}` },
      { from: "den", den: ["N19", "N20", "N21"], check: (H) => H.densGone(["N19", "N20", "N21"]) >= 2, say: (H) => `Ổ đã phá: ${H.densGone(["N19", "N20", "N21"])}/2` },
      { bossEast: 1, check: (H) => H.bossDead() && H.cmdDead(), say: (H) => H.boss(H.cmdDead() ? " · đã hạ chỉ huy" : " · chỉ huy bầy còn sống") },
      { from: "den", check: () => !0 },
      { from: "den", den: ["N19", "N20", "N21"], check: (H) => H.densGone(["N19", "N20", "N21"]) >= 3, say: (H) => `Ổ đã phá: ${H.densGone(["N19", "N20", "N21"])}/3` },
      { from: "den", check: () => !0 },
      { check: (H) => H.cmdDead() && H.baseOk(), say: (H) => `Chỉ huy bầy đã hạ ${H.killed("s05")}/2` },
      {
        from: "east",
        bossEast: 1,
        check: (H) => H.C.bossAt != null && H.g.time - H.C.bossAt >= 60 && H.bossDead(),
        say: (H) => H.boss(H.C.bossAt != null ? ` · trụ ${Math.min(60, Math.floor(H.g.time - H.C.bossAt))}/60 giây` : ""),
      },
    ],
    bonus: (H) => H.g.defs.some((d) => d.campStart && SM_TYPES.includes(d.type) && d.hp > 0),
  },
};
/* Bỏ công trình chống môi trường (Mái Che, mưa axit) khỏi kịch bản gốc: màn 5 dùng Trạm Sửa Chữa dựng sẵn, đợt 6 đổi thành giữ trạm. */
{
  let M5 = CAMP_DATA.find((m) => m.id === "M05"),
    W = M5.waves[5];
  M5.setup = M5.setup.replace("Mái Che Tổng Hợp đã xây", "Trạm Sửa Chữa đã dựng cạnh mỏ");
  Object.assign(W, {
    title: "Trạm tiếp tế",
    behavior: "Phun Axit nhắm vào Trạm Sửa Chữa dựng sẵn cạnh mỏ, bọ ép từ hai bên.",
    prompt: "Giữ Trạm Sửa Chữa cạnh Q3N. Đưa lính bị thương vào vòng sửa để hồi máu rồi quay lại tuyến.",
    check: "Dọn đợt, Trạm Sửa Chữa và căn cứ mỏ còn sống.",
    retry: "Đặt Xe Tăng chắn trước trạm. Cho phòng không bắn Phun Axit trước khi chúng tới gần.",
  });
  /* màn 3: căn cứ không bay nữa. Lối chơi giờ xoay quanh giữ thợ và mỏ, nên phần "mỏ cạn, phóng căn cứ tới Q1T" đổi thành chiếm và giữ mỏ M10 */
  {
    let M3 = CAMP_DATA.find((m) => m.id === "M03"),
      m = M3.marks.M10,
      at = { key: "M10", x: m.x, z: m.z },
      V = M3.waves,
      line = (L, i, text) => (L[i].text = text);
    Object.assign(M3, {
      goal: "Chiếm và giữ mỏ M10, duy trì trạm H15, hạ Boss I.",
      setup: "Trinh sát, tám Xạ Thủ, hai Lính Chống Tăng, sáu thợ mỏ, hai suất xây Trạm Quan Sát. Căn cứ tự đào rất chậm, thép phải lấy từ mỏ M10.",
      fail: "Căn cứ bị phá.",
      opening: "Đội khảo sát tiến vào rừng. Tín hiệu của họ biến mất sau các cụm tinh thể. Chỗ căn cứ đáp xuống gần như không có thép.",
    });
    line(M3.brief, 2, "Còn thép? Đèn dự trữ đã đỏ.");
    line(M3.brief, 3, "Khi trạm hoạt động, tôi chiếm M10 cho thợ ra khoan. Tôi muốn lính tới mỏ trước cả thợ.");
    M3.reports.F.text = "Đoàn khảo sát mất liên lạc, còn máy khoan ở M10 thì im tiếng.";
    M3.reports.R.text = "Hãy giữ quân ở cả H15 và mỏ M10. Trạm phải thấy được địch thì pháo mới giúp được họ.";
    Object.assign(V[3], at, {
      title: "Nguồn thép duy nhất",
      behavior: "Địch kéo tới mỏ, tìm thợ trước rồi mới tới lính.",
      prompt: "Đưa lính tới đứng cạnh M10 cho tới khi vòng vàng đầy, rồi canh cho thợ ra thiết lập và khoan. Để lính ở phía đông mỏ.",
      check: "M10 thuộc phe mình và có thợ khoan đủ 5 giây.",
      retry: "Dọn hết quái quanh mỏ mới chiếm được. Thợ đang chạy trốn sẽ quay lại khi yên.",
    });
    Object.assign(V[4], at, {
      title: "Boss nhắm vào mỏ",
      behavior: "Boss I đi giữa, Cự Thạch ép hai bên. Cả ba đi thẳng tới M10.",
      prompt: "Đón Boss ở phía đông M10, dồn hỏa lực chống tăng. Giữ một đội ở sườn trạm.",
      check: "Boss I bị hạ và căn cứ an toàn.",
    });
    Object.assign(V[5], at, {
      title: "Giữ ca khoan",
      behavior: "Khuyển Thạch chạy trước để vồ thợ, Bọ Mảnh theo sau chiếm mỏ.",
      prompt: "Mất mỏ là mất quặng: thu nhập tụt và số thép vừa đào ở đó cũng mất. Giữ lính giữa mỏ và phía đông.",
      check: "Dọn đợt, M10 vẫn trong tay ta.",
      retry: "Mất mỏ thì đưa lính tới giành lại, thợ sẽ quay ra khoan tiếp.",
    });
    Object.assign(V[7], at, {
      behavior: "Cự Thạch xuất hiện gần trạm, khuyển tới mỏ sau 12 giây.",
      prompt: "Giữ Lính Chống Tăng bên trạm, điều dự bị về M10 đón Khuyển Thạch.",
      check: "Căn cứ sống sót, M10 vẫn trong tay ta.",
    });
    Object.assign(V[8], at, {
      behavior: "Nửa bầy đánh mỏ M10, nửa còn lại đánh trạm và căn cứ.",
      prompt: "Tự bố trí hai tuyến. Giữ trạm H15 và mỏ M10 tới cuối trận.",
      check: "Trạm H15 hoạt động và M10 trong tay ta.",
      retry: "Chỉ cần giữ cả hai điểm ở cuối đợt. Trạm xây lại được, mỏ giành lại được.",
    });
  }
  /* màn 1 đợt 2: chiếm mỏ mất thời gian, thợ mỏ tới thiết lập rồi mới khai thác */
  Object.assign(CAMP_DATA[0].waves[1], {
    prompt: "Giữ chuột trái kéo khung chọn lính, bấm trái xuống đất cạnh M1. Đứng yên tới khi vòng vàng quanh mỏ đầy, rồi canh cho thợ mỏ tới thiết lập.",
    check: "M1 thuộc phe mình, thợ thiết lập xong và khai thác đủ 5 giây.",
    retry: "Đưa lính vào trong vòng quanh M1, dọn quái mặt đất gần mỏ. Càng đông lính càng chiếm nhanh. Không phải mua thợ.",
  });
  /* màn 1 đợt 3: một tổ không đủ giữ mỏ, nên nhắc dùng suất miễn phí còn lại */
  let W3 = CAMP_DATA[0].waves[2];
  W3.prompt = "Nhấn Z gọi thêm một tổ xuống cạnh M1 (còn một suất miễn phí). " + W3.prompt;
  /* đánh ổ: chọn quân rồi bấm thẳng vào ổ */
  Object.assign(CAMP_DATA[1].waves[3], {
    behavior: "N3 có quân giữ ổ. Những ổ khác tạm ngủ: không cho quái ra, nhưng vẫn phá được để lấy thưởng.",
    prompt: "Chọn quân rồi bấm thẳng vào ổ N3: cả đội tới đúng tầm bắn và dồn hỏa lực vào ổ. Giữ lối về xác tàu.",
  });
  CAMP_DATA.find((m) => m.id === "M04").waves[5].prompt = "Giữ trinh sát sống để pháo thấy N13. Chọn pháo và lính rồi bấm thẳng vào ổ để dồn hỏa lực. Nếu đã hạ ổ, dọn quân hộ vệ.";
  for (let k of [6, 8, 11]) CAMP_DATA.find((m) => m.id === "M06").waves[k].prompt += " Chọn quân rồi bấm thẳng vào ổ để dồn hỏa lực.";
  let W4 = CAMP_DATA.find((m) => m.id === "M04").waves[3];
  W4.check = "Một khẩu pháo đứng yên ở bãi vòng vàng, hoặc N13 đã bị hạ từ xa.";
}
