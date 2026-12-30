/**
 * Kịch bản sáu màn Chương 2 (M07–M12). Cùng quy ước với campaign-script.js, thêm:
 *  grp    nhóm ra quân: [quân, nơi ra, nơi tới (mốc mỏ hoặc nhà máy; bỏ trống = căn cứ), độ trễ giây]. Nơi tới có thể là hàm: chốt một lần lúc đợt bắt đầu.
 *  call   câu bộ đàm báo nơi bầy vừa chọn (khi nơi tới là hàm).
 *  deps   nhà máy phải giữ: [mốc, loại công trình, hệ số máu].
 *  radio  câu bộ đàm riêng của màn (mỗi câu một lần, theo tình huống thật).
 *  gates  đợt "bầy đã học": [cửa, nơi ra, nơi tới] để bầy chọn cửa yếu nhất.
 */
{
  let sum = (...a) => a.reduce((r, o) => (Object.entries(o).forEach(([k, v]) => (r[k] = (r[k] || 0) + v)), r), {}),
    pct = (o) => Math.max(1, Math.ceil((o.hp / o.max) * 100)),
    baseSay = (H) => `Căn cứ còn ${pct(H.base())}% máu`;
  /* ---------- M07: ba mỏ, chọn giữ tập trung hay rải quân ---------- */
  let M7 = ["M22", "M23", "M24"],
    heldSay = (H) => `Đang giữ ${H.held()}/3 mỏ · đã đào ${campNum(H.ore())} quặng`,
    twoMines = { end: 1, check: (H) => H.held() >= 2, say: heldSay },
    lostMine = (H) => {
      let m = H.g.mines.find((m) => H.C.won7?.has(m.id) && !m.held);
      return m && H.held() < 2 ? { x: m.x, z: m.z, name: "Chiếm lại " + m.id } : null;
    };
  CAMP_S.M07 = {
    base: "Q5T",
    res: [620, 380, 220],
    free: { phao: 2, xa_thu: 2 },
    units: [
      ["xa_thu", 12],
      ["ong_phong", 4],
      ["xe_tang", 3],
      ["phao", 1],
    ],
    dens: { active: [] },
    cpAfter: [4, 6],
    prep: 26,
    waves: [
      { learn: 1, move: 1, r: 20, prepT: 40, grp: [[{ "Bọ Mảnh": 12 }, "X21", "M22"]], check: (H) => !!H.mine("M22")?.held, say: (H) => H.mineSay("M22") },
      {
        move: 1,
        r: 20,
        prepT: 45,
        ready: (H) => H.mine("M23").held && H.mine("M24").held,
        grp: [
          [{ "Bọ Mảnh": 7, "Khuyển Thạch": 2 }, "X22", "M23"],
          [{ "Bọ Mảnh": 7, "Khuyển Thạch": 2 }, "X23", "M24"],
        ],
        at: (H) => (H.mine("M23").held && !H.mine("M24").held ? { ...H.mk("M24"), name: "Chiếm M24" } : null),
        check: (H) => H.mine("M23").held && H.mine("M24").held,
        say: (H) => (H.mine("M23").held ? H.mineSay("M24") : H.mineSay("M23")),
      },
      {
        ...twoMines,
        at: lostMine,
        grp: [[{ "Khuyển Thạch": 16 }, "X22", (H) => campWeak(H.g, M7.filter((k) => H.mine(k).held).length ? M7.filter((k) => H.mine(k).held) : M7)]],
        call: (n, k) => ["chon_mo", "B", `Chúng rẽ về ${k}. Ở đó ta ít người nhất. Đội cơ động, chạy.`],
      },
      {
        ...twoMines,
        at: lostMine,
        grp: (H) => [
          [{ "Cự Thạch": 2, "Bọ Mảnh": 8, "Bọ Nổ": 6 }, "X21", "M22"],
          [{ "Khuyển Thạch": 10 }, "X23", () => campWeak(H.g, ["M23", "M24"]), 20],
        ],
        call: (n, k) => ["nghi_binh", "P", `Nhóm ồn ở M22 chỉ là mồi. Nhóm thứ hai đang tới ${k}.`],
      },
      { prepT: 32, grp: [[{ "Boss I": 1, "Cự Thạch": 2 }, "X22", "M23", 4], [{ "Bọ Mảnh": 12 }, "X22", "M23"]], check: (H) => H.bossDead(), say: (H) => H.boss() },
      {
        ...twoMines,
        at: lostMine,
        grp: (H) => {
          let k = M7.filter((q) => H.mine(q).held),
            t = campWeak(H.g, k.length ? k : M7, 80, campAir);
          return [
            [{ "Phun Axit": 5 }, t === "M22" ? "X21" : t === "M23" ? "X22" : "X23", () => t],
            [{ "Khuyển Thạch": 8, "Bọ Nổ": 8 }, "X23", "M24", 6],
          ];
        },
        call: (n, k) => ["tren_dau", "P", `Phun Axit đang bay về ${k}. Quanh đó chưa có khẩu phòng không nào đủ gần.`],
      },
      { ...twoMines, at: lostMine, grp: ["X21", "X22", "X23"].map((x, i) => [{ "Bọ Mảnh": 6, "Khuyển Thạch": 3, "Cóc Phun": 1 }, x, M7[i], i * 2]) },
      {
        prepT: 32,
        at: lostMine,
        grp: [
          [{ "Cự Thạch": 4, "Cóc Phun": 4 }, "X22", "M23"],
          [{ "Khuyển Thạch": 7, "Bọ Mảnh": 7 }, "X21", "M22", 10],
          [{ "Khuyển Thạch": 7, "Bọ Mảnh": 7 }, "X23", "M24", 10],
        ],
        end: 1,
        check: (H) => H.held() >= 2 && H.ore() >= 6000,
        say: (H) => `Đã đào ${campNum(Math.min(6000, H.ore()))}/6.000 quặng · giữ ${H.held()}/3 mỏ`,
      },
    ],
    tick: (H) => {
      let C = H.C;
      C.won7 ||= new Set();
      for (let m of H.g.mines) m.held && C.won7.add(m.id);
      C.noMine = C.wi >= 2 && !H.held() ? (C.noMine || 0) + 0.25 : 0;
      C.noMine > 10 && H.g.campRadio("het_mo", "P", "Không còn mỏ nào của ta. Chiếm lại một mỏ trong ba mươi giây, mỏ nào cũng được.");
    },
    fail: (H) => (H.C.noMine > 45 ? "Cả ba mỏ đều mất và không lấy lại kịp." : ""),
    bonus: (H) => H.C.st.thoN <= 3,
    radio: [
      { key: "doi_ca", who: "P", when: (H) => H.C.wi === 1 && H.C.phase === "wave" && H.held() === 3, text: () => "Cả ba mỏ đã sáng đèn. Trên H31 có vài cái bóng vừa nằm xuống." },
      { key: "co_dong", who: "B", when: (H) => H.C.wi === 2 && H.C.phase === "prep" && H.C.prepT > 5 && !H.near("K28", 45) && !H.near("K29", 45), text: () => "Chưa có ai ở khe tắt. Đặt một tổ ở K28 hoặc K29, từ đó tới mỏ nào cũng gần.", at: (_, H) => ({ ...H.mk("K29"), name: "K29" }) },
    ],
  };
  /* ---------- M08: ba nhà máy khai thác, quái bay vượt vách ---------- */
  let D8 = ["D21", "D22", "D23"],
    depSay = (H) => H.deps().map((d) => `${d.id} ${d.w ? pct(d.w) + "%" : "đã sập"}`).join(" · "),
    twoDeps = { end: 1, check: (H) => H.depN() >= 2, say: depSay },
    openDep = (H) => campWeak(H.g, H.deps().filter((d) => d.w).map((d) => d.id), 80, campAir);
  CAMP_S.M08 = {
    base: "Q6N",
    res0: 1,
    res: [560, 380, 260],
    free: { phong_khong: 2 },
    units: [
      ["zephyr", 1],
      ["xa_thu", 8],
      ["ong_phong", 4],
      ["xe_tang", 2],
    ],
    deps: [
      ["D21", "nha_khai_thac", 0.95],
      ["D22", "nha_khai_thac", 0.95],
      ["D23", "nha_khai_thac", 0.95],
    ],
    dens: { active: [] },
    cpAfter: [3, 6],
    prep: 26,
    waves: [
      {
        learn: 1,
        ui: "d_phong_khong",
        r: 34,
        grp: [[{ "Phun Axit": 5 }, "X24", "D21"]],
        check: (H) => H.units("phong_khong", "D21", 36) >= 1,
        say: (H) => (H.g.pods.some((p) => p.kind === "unit") ? "Khoang đang rơi xuống…" : H.go("D21", 36, (d) => d.type === "phong_khong", "xe phòng không", "Chưa thả xe phòng không: nhấn N")),
      },
      {
        learn: 1,
        r: 40,
        tip: "Đưa T21 tới đây",
        unit: "zephyr",
        grp: [[{ "Vương Dực": 6 }, "X26", "D23"]],
        check: (H) => H.units("zephyr", "D23", 46) >= 1 || (!H.units("zephyr") && H.units("phong_khong", "D23", 40) >= 1),
        say: (H) => (H.units("zephyr") ? H.go("D23", 46, (d) => d.type === "zephyr", "T21") : "Không còn T21: thả một xe phòng không cạnh D23"),
      },
      { ...twoDeps, grp: [[{ "Bọ Mảnh": 14 }, "X27", null], [{ "Dơi Tinh Thể": 8 }, "X25", "D22", 6]] },
      { ...twoDeps, grp: [[{ "Phun Axit": 5 }, "X26", "D23"], [{ "Mẫu Bào Tử": 4 }, "X24", "D21", 5]] },
      { prepT: 34, grp: [[{ "Boss II": 1 }, "X27", null], [{ "Vương Dực": 8 }, "X25", "D22", 8]], check: (H) => H.bossDead() && H.depN() >= 2, say: (H) => H.boss(" · " + depSay(H)) },
      { ...twoDeps, move: 1, r: 26, prepT: 32, ready: (H) => H.near("K31", 40) >= 6, grp: [[{ "Khuyển Thạch": 16 }, "X28", "D23"], [{ "Phun Axit": 4 }, "X24", "D21", 8]] },
      {
        ...twoDeps,
        grp: (H) => {
          let t = openDep(H);
          return [[{ "Vương Dực": 15, "Phi Thạch": 5 }, t === "D21" ? "X24" : t === "D23" ? "X26" : "X25", () => t]];
        },
        call: (n, k) => ["cho_ho", "P", `Đàn bay rẽ về ${k}. Đó là chỗ hở nhất trong lưới của ta. Đưa T21 tới.`],
      },
      { ...twoDeps, prepT: 30, grp: [[{ "Mẫu Bào Tử": 7 }, "X24", "D21"], [{ "Phun Axit": 9 }, "X25", "D22", 4], [{ "Bọ Mảnh": 16 }, "X27", null]] },
      {
        ...twoDeps,
        prepT: 36,
        grp: [
          [{ "Vương Dực": 6, "Mẫu Bào Tử": 2 }, "X24", "D21"],
          [{ "Vương Dực": 6, "Phun Axit": 3 }, "X26", "D23", 4],
          [{ "Mẫu Bào Tử": 2, "Phun Axit": 3 }, "X25", "D22", 8],
          [{ "Cự Thạch": 3, "Khuyển Thạch": 7 }, "X27", null, 2],
          [{ "Khuyển Thạch": 7 }, "X28", "D23", 12],
        ],
      },
    ],
    fail: (H) => (H.depN() < 2 ? "Hai nhà máy đã sập. Không còn chỗ làm ra thợ, mỏ nào cũng đứng." : ""),
    bonus: (H) => H.depN() === 3,
    radio: [
      { key: "xuong_chay", who: "B", when: (H) => H.deps().find((d) => d.w && d.w.hp < d.w.max * 0.55), text: (d) => `Nhà máy ${d.id} đang cháy, còn chừng một nửa. Ai rảnh thì về đó.`, at: (d) => ({ x: d.x, z: d.z, name: d.id }) },
      { key: "mat_xuong", who: "P", when: (H) => H.depN() === 2, text: () => "Mất một nhà máy. Từ giờ không được mất thêm cái nào.", },
      { key: "sua_xuong", who: "B", glow: "d_cong_binh", when: (H) => H.C.phase === "prep" && H.C.wi > 2 && H.deps().some((d) => d.w && d.w.hp < d.w.max * 0.7) && !H.units("cong_binh"), text: () => "Nhà máy thủng nhiều chỗ mà ta chưa có Thợ Sửa Chữa. Gọi một tổ xuống cạnh nó trong lúc yên." },
    ],
  };
  /* ---------- M09: đảo khoan giữa hồ axit ---------- */
  let drillSay = (H) => `Giàn khoan đã chạy ${Math.min(600, Math.floor(H.C.drill || 0))}/600 giây` + (H.mine("M27").held ? (H.mine("M27").on ? "" : H.g.noMiner() ? " · hết thợ, nhấn U xây Nhà Máy Khai Thác" : " · chờ thợ thiết lập") : " · M27 đang mất"),
    drillOn = { end: 1, check: (H) => H.mine("M27").held, at: (H) => (H.C.drill && !H.mine("M27").held ? { ...H.mk("M27"), name: "Chiếm lại M27" } : null), say: drillSay };
  /* đường bùn vòng qua hai đầu hồ axit, tránh hẳn đảo */
  let BUN_BAC = [{ x: 480, z: 58 }],
    BUN_NAM = [{ x: 480, z: 544 }];
  CAMP_S.M09 = {
    base: "Q7T",
    res: [700, 460, 320],
    free: { phun_lua: 2 },
    units: [
      ["xa_thu", 12],
      ["ong_phong", 5],
      ["phao", 2],
      ["xe_tang", 3],
      ["phong_khong", 1],
    ],
    dens: { active: [] },
    cpAfter: [4, 7],
    prep: 26,
    waves: [
      { learn: 1, move: 1, r: 20, grp: [[{ "Bọ Mảnh": 14 }, "X29", "M27"]], check: (H) => !!H.mine("M27").held, say: (H) => H.mineSay("M27") },
      {
        move: 1,
        r: 20,
        prepT: 40,
        ready: (H) => H.near("K33", 26) >= 2 && H.near("K34", 26) >= 2,
        grp: [[{ "Khuyển Thạch": 4, "Bọ Mảnh": 5 }, "X29", "M27"], [{ "Khuyển Thạch": 4, "Bọ Mảnh": 5 }, "X30", "M27"]],
        at: (H) => (H.near("K33", 26) >= 1 && !H.near("K34", 26) ? { ...H.mk("K34"), name: "K34" } : null),
        check: (H) => H.near("K33", 26) >= 1 && H.near("K34", 26) >= 1,
        say: (H) => `K33 có ${H.near("K33", 26)} quân · K34 có ${H.near("K34", 26)} quân`,
      },
      { ...drillOn, grp: [[{ "Cóc Phun": 3 }, "A21", "M27"], [{ "Cóc Phun": 2 }, "A22", "M27", 3], [{ "Bọ Mảnh": 8 }, "X30", "M27", 5]] },
      { end: 1, grp: [[{ "Khuyển Thạch": 10, "Giáp Trùng": 3 }, "X29", null, 0, BUN_BAC]], check: (H) => H.baseOk(), say: (H) => baseSay(H) + " · " + drillSay(H) },
      { prepT: 34, grp: [[{ "Boss II": 1, "Cự Thạch": 2 }, "X30", "M27"], [{ "Phun Axit": 4 }, "X29", "M27", 10]], check: (H) => H.bossDead(), say: (H) => H.boss() },
      { ...drillOn, grp: [[{ "Gai Bắn": 5, "Bọ Mảnh": 7 }, "X29", "M27"], [{ "Gai Bắn": 5, "Bọ Mảnh": 7 }, "X30", "M27", 4]] },
      { end: 1, prepT: 32, grp: [[{ "Khuyển Thạch": 8, "Giáp Trùng": 2 }, "X29", null, 0, BUN_BAC], [{ "Khuyển Thạch": 8, "Giáp Trùng": 2 }, "X30", null, 0, BUN_NAM]], check: (H) => H.baseOk(), say: (H) => baseSay(H) + " · " + drillSay(H) },
      { ...drillOn, grp: [[{ "Cóc Phun": 3 }, "A21", "M27"], [{ "Cóc Phun": 3 }, "A22", "M27"], [{ "Phun Axit": 5 }, "X29", "M27", 5], [{ "Bọ Nổ": 10 }, "X30", "M27", 8]] },
      { ...drillOn, prepT: 32, grp: [[{ "Cự Thạch": 4, "Giáp Trùng": 6 }, "X29", "M27"], [{ "Gai Bắn": 6 }, "X29", "M27", 9]] },
      {
        prepT: 36,
        grp: [[{ "Hỏa Độc Thạch": 1, "Boss I": 1 }, "X30", "M27"], [{ "Khuyển Thạch": 12 }, "X29", "M27", 6], [{ "Bọ Mảnh": 14 }, "X30", "M27", 3]],
        end: 1,
        at: drillOn.at,
        check: (H) => H.cmdDead() && H.bossDead() && (H.C.drill || 0) >= 600,
        say: (H) => drillSay(H) + (H.C.phase !== "wave" ? "" : !H.cmdDead() ? " · Hỏa Độc Thạch còn sống" : !H.bossDead() ? " · " + H.boss() : ""),
      },
    ],
    tick: (H) => {
      let C = H.C,
        m = H.mine("M27");
      m.on && (C.drill = (C.drill || 0) + 0.25);
      m.held && (C.had = 1);
      C.had && !m.held && (C.lost27 = 1);
      C.no27 = C.wi >= 2 && C.had && !m.held ? (C.no27 || 0) + 0.25 : 0;
      C.no27 > 15 && H.g.campRadio("mat_dao", "P", "Giàn khoan tắt rồi. Lấy lại M27 trong bốn mươi giây nữa, nếu không hồ sẽ nuốt nó.", { ...H.mk("M27"), name: "M27" });
    },
    fail: (H) => (H.C.no27 > 60 ? "M27 mất quá lâu. Mặt hồ đã nuốt giàn khoan." : ""),
    bonus: (H) => !H.C.lost27,
    radio: [
      { key: "loi_axit", who: "B", when: (H) => H.g.defs.filter((d) => d.hp > 0 && !ee[d.type].worker && !ee[d.type].aircraft && H.g.map.code[H.g.map.cell(d.x, d.z)] === re.ACID).length >= 3, text: () => "Lính đang lội axit. Kéo họ về đường đất, mỗi giây mất ba phần trăm máu." },
      { key: "nua_duong", who: "P", when: (H) => (H.C.drill || 0) >= 300, text: () => "Mũi khoan xuống được nửa đường. Máy đo rung theo nhịp, mà nhịp đó không phải của máy." },
    ],
  };
  /* ---------- M10: bốn cửa, chỉ huy bầy đàn ---------- */
  let leadSay = (H) => {
    let L = H.wave().filter((m) => CAMP_LD.has(m.type)),
      a = L.filter((m) => m.hp > 0);
    return (L.length ? (a.length ? a.map((m) => `${Nt[m.type].name} còn ${pct(m)}% máu`).join(" · ") : "Đã hạ chỉ huy") : "Chỉ huy chưa tới") + ` · hạ nhanh ${H.C.st.fast}/5`;
  },
    leadAt = (H) => {
      let m = H.wave().find((m) => m.hp > 0 && CAMP_LD.has(m.type) && H.g.canSee(m));
      return m ? { x: m.x, z: m.z, name: Nt[m.type].name } : null;
    },
    gates = [
      ["K35", "X35"],
      ["K36", "X36"],
      ["K37", "X37"],
      ["K38", "X38"],
    ],
    lead = { check: (H) => H.cmdDead(), say: leadSay, at: leadAt };
  CAMP_S.M10 = {
    base: "Q8N",
    res0: 1,
    res: [820, 560, 420],
    free: { xe_tang: 2 },
    units: [
      ["xa_thu", 12],
      ["ong_phong", 6],
      ["xe_tang", 4],
      ["phao", 2],
      ["phong_khong", 2],
    ],
    works: [
      ["tru", 392, 300],
      ["tru", 508, 300],
    ],
    dens: { active: [] },
    cpAfter: [5, 7],
    prep: 26,
    waves: [
      { end: 1, prepT: 40, grp: [[{ "Bọ Mảnh": 8, "Khuyển Thạch": 2 }, "X36", null], [{ "Bọ Mảnh": 8, "Khuyển Thạch": 2 }, "X35", null]], check: (H) => H.baseOk(), say: baseSay },
      { ...lead, learn: 1, fight: 1, prepT: 30, grp: [[{ "Bọ Mảnh": 14, "Khuyển Thạch": 4 }, "X35", null], [{ "Não Vực": 1 }, "X35", null, 5]] },
      { end: 1, grp: [[{ "Khuyển Thạch": 7, "Gai Bắn": 3 }, "X37", null], [{ "Khuyển Thạch": 7, "Gai Bắn": 3 }, "X38", null]], check: (H) => H.baseOk(), say: baseSay },
      { ...lead, grp: [[{ "Cự Thạch": 2, "Bọ Mảnh": 12 }, "X36", null], [{ "Vương Thạch": 1, "Tế Tinh": 3 }, "X36", null, 5]] },
      {
        prepT: 36,
        grp: [[{ "Boss III": 1 }, "X35", null], [{ "Khuyển Thạch": 4, "Bọ Nổ": 3 }, "X36", null], [{ "Khuyển Thạch": 4, "Bọ Nổ": 3 }, "X37", null, 4], [{ "Khuyển Thạch": 4, "Bọ Nổ": 2 }, "X38", null, 8]],
        check: (H) => H.bossDead(),
        say: (H) => H.boss(),
      },
      { ...lead, gates, prepT: 30 },
      { ...lead, grp: [[{ "Não Vực": 1, "Khuyển Thạch": 7, "Cóc Phun": 2 }, "X35", null], [{ "Não Vực": 1, "Khuyển Thạch": 7, "Cóc Phun": 2 }, "X36", null]] },
      { ...lead, grp: [[{ "Bọ Mảnh": 16 }, "X38", null], [{ "Thiên Não Thạch": 1, "Vương Dực": 6 }, "X38", null, 7]] },
      { ...lead, gates, boost: 1.25, prepT: 30 },
      {
        ...lead,
        prepT: 38,
        check: (H) => H.cmdDead() && H.bossDead(),
        say: (H) => (H.cmdDead() && H.C.phase === "wave" ? H.boss(" · đã hạ hai chỉ huy") : leadSay(H)),
        at: (H) => leadAt(H) || H.C.mons.filter((m) => m.hp > 0 && campIsBoss(m.type) && H.g.canSee(m)).map((m) => ({ x: m.x, z: m.z, name: Nt[m.type].name }))[0] || null,
        grp: [
          [{ "Não Vực": 1, "Khuyển Thạch": 4, "Bọ Mảnh": 4 }, "X35", null],
          [{ "Khuyển Thạch": 4, "Bọ Mảnh": 4 }, "X37", null, 3],
          [{ "Vương Thạch": 1, "Cự Thạch": 2, "Khuyển Thạch": 4, "Bọ Mảnh": 4 }, "X36", null, 5],
          [{ "Boss I": 1, "Tế Tinh": 2, "Khuyển Thạch": 4, "Bọ Mảnh": 4 }, "X38", null, 8],
        ],
      },
    ],
    bonus: (H) => H.C.st.fast >= 5,
    radio: [
      { key: "cua_trong", who: "B", when: (H) => H.C.phase === "wave" && H.C.waveT > 6 && ["K35", "K36", "K37", "K38"].find((k) => campForce(H.g, H.mk(k), 46) < 2 && H.C.mons.some((m) => m.hp > 0 && !(m.alt > 5) && At(m.x - H.mk(k).x, m.z - H.mk(k).z) < 80)), text: (k) => `Cửa ${k} không có ai mà quái đã tới nơi. Đội giữa, sang đó.`, at: (k, H) => ({ ...H.mk(k), name: k }) },
      { key: "mo_ngoai", who: "P", when: (H) => H.C.wi >= 1 && H.C.phase === "prep" && H.C.prepT > 6 && !H.held(), text: () => "Ngoài lòng chảo còn M29 phía tây bắc và M30 phía đông nam. Chiếm được một cái là đỡ phải ngồi chờ tiếp tế.", at: (_, H) => ({ ...H.mk("M29"), name: "M29" }) },
      { key: "nghe", who: "P", when: (H) => H.C.wi === 5 && H.C.phase === "prep", text: () => "Chúng vừa rút hết lên gờ đá và đứng nhìn. Chúng đang so lại trận vừa rồi." },
    ],
  };
  /* ---------- M11: tuyến ngoài vỡ, hai hầm sau lưng ---------- */
  let R11 = ["M31", "M32"],
    rear = (H) => R11.filter((k) => H.mine(k).held).length,
    rearSay = (H) => `Mỏ hậu phương: ${R11.map((k) => k + (H.mine(k).held ? " còn giữ" : " đã mất")).join(" · ")}`,
    rearOk = { end: 1, check: (H) => rear(H) >= 1, say: rearSay, at: (H) => (rear(H) ? null : { ...H.mk("M31"), name: "Chiếm lại M31" }) },
    storm = (H, id) => {
      let W = H.g.weather;
      if (!W) return;
      W.k || (W.k = 1);
      W.start(id);
      W.activate();
    },
    line = { end: 1, check: (H) => H.baseOk(), say: baseSay };
  CAMP_S.M11 = {
    base: "Q9T",
    res: [760, 520, 380],
    free: { sua_chua: 1 },
    units: [
      ["xa_thu", 4, 560, 116],
      ["xa_thu", 4, 556, 300],
      ["xa_thu", 4, 560, 486],
      ["ong_phong", 2, 548, 126],
      ["ong_phong", 2, 544, 290],
      ["ong_phong", 2, 548, 476],
      ["xe_tang", 1, 572, 120],
      ["xe_tang", 1, 572, 300],
      ["xe_tang", 1, 572, 484],
      ["xe_tang", 1, 536, 300],
      ["phao", 2, 480, 300],
      ["phong_khong", 2, 470, 280],
      ["xa_thu", 2, 176, 134],
      ["xa_thu", 2, 176, 466],
    ],
    works: [
      ["tru", 584, 132],
      ["tru", 588, 316],
      ["tru", 584, 470],
      ["sua_chua", 500, 320],
    ],
    held: R11,
    dens: { active: [] },
    cpAfter: [5, 8, 10],
    prep: 26,
    waves: [
      { ...line, prepT: 34, grp: ["X39", "X40", "X41"].map((x, i) => [{ "Bọ Mảnh": 6, "Khuyển Thạch": 2 }, x, null, i]) },
      { ...line, grp: [[{ "Cự Thạch": 3, "Gai Bắn": 6 }, "X39", null], [{ "Bọ Mảnh": 10 }, "X41", null, 4]] },
      { ...line, grp: [[{ "Khuyển Thạch": 16 }, "X41", null], [{ "Bọ Nổ": 8 }, "X41", null, 3]] },
      { ...line, start: (H) => (storm(H, "W04"), H.g.campRadio("bao_tro", "P", "Bão tro tới rồi. Pháo của tôi bắn lệch, đừng đợi nó. Đưa xe tăng lên gần.")), grp: [[{ "Giáp Trùng": 3, "Bọ Mảnh": 7 }, "X39", null], [{ "Giáp Trùng": 3, "Bọ Mảnh": 7 }, "X41", null, 2], [{ "Dơi Tinh Thể": 8 }, "X40", null, 5]] },
      { prepT: 34, grp: [[{ "Boss II": 1, "Cự Thạch": 2 }, "X40", null], [{ "Khuyển Thạch": 10 }, "X39", null, 8]], check: (H) => H.bossDead(), say: (H) => H.boss() },
      {
        move: 1,
        r: 30,
        prepT: 32,
        tip: "Lui về sau cửa này",
        prep: (H) => H.g.campRadio("lui", "B", "Tuyến ngoài không giữ được nữa. Mọi người lui về sau K42 và K43. Bỏ lại súng nặng nếu phải bỏ.", { ...H.mk("K42"), name: "K42" }),
        ready: (H) => H.behind(330) >= 14,
        grp: [[{ "Khuyển Thạch": 5, "Cự Thạch": 1, "Bọ Mảnh": 6 }, "X39", null], [{ "Khuyển Thạch": 4, "Cự Thạch": 1, "Bọ Mảnh": 6 }, "X40", null], [{ "Khuyển Thạch": 5, "Cự Thạch": 1, "Bọ Mảnh": 6 }, "X41", null]],
        tick: (H) => H.behind(330) >= 10 && (H.C.saved = 1),
        check: (H) => H.behind(330) >= 10,
        say: (H) => `Đã về sau tuyến trong: ${Math.min(10, H.behind(330))}/10 quân`,
      },
      { ...line, grp: [[{ "Cóc Phun": 3, "Giáp Trùng": 2, "Khuyển Thạch": 5 }, "X39", null], [{ "Cóc Phun": 2, "Giáp Trùng": 2, "Khuyển Thạch": 5 }, "X41", null]] },
      {
        ...rearOk,
        prep: (H) => {
          /* đội dự bị: rơi xuống cạnh căn cứ trước khi hầm mở */
          let b = H.base();
          for (let i = 0; i < 2; i++) H.g.dropPod("xe_tang", b.x + 36 + i * 24, b.z - 22, 1.5 + i * 0.4);
          H.g.dropSquad("xa_thu", b.x + 38, b.z + 6, 8);
          H.g.dropSquad("ong_phong", b.x + 62, b.z + 6, 4);
          H.g.campRadio("du_bi", "B", "Đội dự bị đang xuống Q9T: hai xe tăng, tám Xạ Thủ, một tổ Chống Tăng. Đừng đưa họ lên tuyến.", { x: b.x + 40, z: b.z, name: "Đội dự bị" });
        },
        start: (H) => H.g.campRadio("ham_bac", "P", "Đất sụt ở X42. Chúng đào hầm ra ngay sau lưng ta. Đội dự bị tới M31.", { ...H.mk("X42"), name: "Miệng hầm" }),
        grp: [[{ "Khuyển Thạch": 10, "Bọ Mảnh": 4 }, "X42", "M31"], [{ "Bọ Mảnh": 8, "Bọ Nổ": 6 }, "X39", null, 6]],
      },
      { ...rearOk, start: (H) => H.g.campRadio("ham_nam", "P", "Thêm một hầm ở X43, phía nam. Phòng không về M32.", { ...H.mk("X43"), name: "Miệng hầm" }), grp: [[{ "Khuyển Thạch": 12, "Cự Thạch": 2 }, "X43", "M32"], [{ "Phun Axit": 6 }, "X41", "M32", 6]] },
      { prepT: 36, grp: [[{ "Boss III": 1, "Bọ Mảnh": 16 }, "X39", null], [{ "Não Vực": 1, "Gai Bắn": 6 }, "X39", null, 7]], check: (H) => H.bossDead() && H.cmdDead(), say: (H) => H.boss(H.cmdDead() ? " · đã hạ Não Vực" : " · Não Vực còn sống") },
      { ...rearOk, start: (H) => storm(H, "W06"), grp: [[{ "Địa Long": 1 }, "X42", "M31"], [{ "Khuyển Thạch": 12 }, "X43", "M32", 6], [{ "Bọ Mảnh": 12 }, "X40", null, 3]], check: (H) => H.cmdDead() && rear(H) >= 1, say: (H) => rearSay(H) + (H.C.phase === "wave" ? (H.cmdDead() ? " · đã hạ Địa Long" : " · Địa Long còn sống") : "") },
      {
        ...rearOk,
        prepT: 40,
        grp: [
          [{ "Não Vực": 1, "Cự Thạch": 3, "Bọ Mảnh": 8 }, "X39", null],
          [{ "Cự Thạch": 2, "Bọ Mảnh": 8 }, "X41", null, 3],
          [{ "Khuyển Thạch": 8 }, "X42", "M31", 8],
          [{ "Khuyển Thạch": 8 }, "X43", "M32", 12],
          [{ "Vương Dực": 6 }, "X40", null, 6],
        ],
        check: (H) => H.cmdDead() && rear(H) >= 1 && H.baseOk(),
        say: (H) => rearSay(H) + " · " + baseSay(H),
      },
    ],
    tick: (H) => {
      let C = H.C;
      C.noRear = C.wi >= 0 && !rear(H) ? (C.noRear || 0) + 0.25 : 0;
      C.noRear > 12 && H.g.campRadio("mat_hau", "B", "Cả hai mỏ sau lưng đều mất. Lấy lại một cái trong bốn mươi giây, cái nào cũng được.");
    },
    fail: (H) => (H.C.noRear > 60 ? "Cả hai mỏ hậu phương đã mất, đồn không còn gì để giữ." : ""),
    bonus: (H) => !!H.C.saved,
    radio: [
      { key: "tru_do", who: "B", when: (H) => H.C.st.tru > 0 && H.C.wi < 5, text: () => "Một trụ vừa đổ. Đứng sau tàn tích mà bắn, đừng chạy ra lấp chỗ." },
    ],
  };
  /* ---------- M12: ba giai đoạn ---------- */
  let N12 = ["N22", "N23", "N24"],
    gone = (H) => H.densGone(N12),
    denSay = (n) => (H) => `Ổ đã phá ${gone(H)}/${n}` + (H.den("N22") ? ` · N22 ${pct(H.den("N22"))}%` : "") + (H.den("N24") ? ` · N24 ${pct(H.den("N24"))}%` : "") + (H.den("N23") ? ` · N23 ${pct(H.den("N23"))}%` : ""),
    onWell = (H, n = 1) => H.near("X44", 46) >= n;
  CAMP_S.M12 = {
    base: "Q10N",
    res0: 1,
    res: [1000, 700, 520],
    units: [
      ["xa_thu", 16],
      ["ong_phong", 6],
      ["xe_tang", 5],
      ["phao", 2],
      ["phong_khong", 3],
      ["typhon", 1],
      ["zephyr", 1],
      ["sm", 1],
    ],
    works: [
      ["tru", 168, 268],
      ["tru", 168, 332],
      ["sua_chua", 196, 300],
    ],
    dens: { active: [] },
    denOut: "X45",
    cpAfter: [5, 10, 12, 14],
    prep: 30,
    waves: [
      { ...line, prepT: 36, grp: [[{ "Bọ Mảnh": 20, "Khuyển Thạch": 6 }, "X44", null]] },
      { ...line, grp: [[{ "Khuyển Thạch": 14, "Gai Bắn": 6 }, "X47", null, 0, [{ x: 250, z: 118 }]]] },
      { ...line, grp: [[{ "Giáp Trùng": 5, "Bọ Mảnh": 12 }, "X48", null, 0, [{ x: 250, z: 484 }]], [{ "Bọ Nổ": 8 }, "X48", null, 5, [{ x: 250, z: 484 }]]] },
      { ...line, grp: [[{ "Vương Dực": 6 }, "X47", null], [{ "Mẫu Bào Tử": 3 }, "X48", null, 4], [{ "Bọ Mảnh": 14 }, "X44", null]] },
      { prepT: 34, grp: [[{ "Boss I": 1, "Cự Thạch": 3 }, "X44", null], [{ "Khuyển Thạch": 12 }, "X44", null, 6]], check: (H) => H.bossDead(), say: (H) => H.boss() },
      {
        prep: (H) => {
          for (let m of H.g.mons) m.den && (m.campSleep = !1);
          H.g.campRadio("o_thuc", "B", "Ba ổ thức rồi. Chọn quân, bấm thẳng vào N22 hoặc N24. Nhớ để người lại ở H51.", { ...H.mk("N22"), name: "N22" });
        },
        end: 1,
        grp: [[{ "Khuyển Thạch": 12, "Bọ Mảnh": 14 }, "den", null]],
        check: (H) => H.baseOk(),
        say: (H) => denSay(3)(H),
      },
      { den: N12, grp: [[{ "Cự Thạch": 3, "Bọ Mảnh": 12 }, "den", null], [{ "Cóc Phun": 5 }, "X48", null, 5]], check: (H) => gone(H) >= 1, say: denSay(1), at: (H) => denAim(H) },
      { ...line, grp: [[{ "Khuyển Thạch": 9 }, "X47", null], [{ "Khuyển Thạch": 9, "Bọ Nổ": 8 }, "X48", null, 3]] },
      { den: N12, prepT: 30, grp: [[{ "Giáp Trùng": 6, "Gai Bắn": 6 }, "den", null], [{ "Phun Axit": 6 }, "X46", null, 6]], check: (H) => gone(H) >= 2, say: denSay(2), at: (H) => denAim(H) },
      { prepT: 34, grp: [[{ "Boss III": 1, "Cự Thạch": 3 }, "X44", null], [{ "Não Vực": 1, "Khuyển Thạch": 12 }, "X44", null, 7]], check: (H) => H.bossDead() && H.cmdDead(), say: (H) => H.boss(H.cmdDead() ? " · đã hạ Não Vực" : " · Não Vực còn sống") },
      { ...lead, say: (H) => leadSay(H).replace(/ · hạ nhanh.*/, ""), prepT: 28, boost: 1.4, gates: [["K44", "X44"], ["M33", "X47"], ["M34", "X48"]] },
      { den: N12, prepT: 30, grp: [[{ "Liệp Giáp Thạch": 1, "Cự Thạch": 4, "Bọ Mảnh": 18 }, "den", null]], check: (H) => gone(H) >= 3, say: denSay(3), at: (H) => denAim(H) },
      { ...lead, unit: "typhon", say: (H) => leadSay(H).replace(/ · hạ nhanh.*/, ""), grp: [[{ "Bọ Mảnh": 14 }, "X45", null], [{ "Bào Tử Pháo": 1 }, "X45", null, 6], [{ "Mẫu Bào Tử": 5, "Vương Dực": 8 }, "X46", null, 4]] },
      {
        move: 1,
        r: 44,
        prepT: 36,
        tip: "Đưa sáu quân lên đảo",
        ready: (H) => onWell(H, 6),
        grp: [[{ "Sơn Hoàng Thạch": 1, "Giáp Trùng": 6 }, "X45", "X44"], [{ "Não Vực": 1, "Khuyển Thạch": 16 }, "X46", "X44", 5]],
        check: (H) => H.hold("gieng", onWell(H, 6), 10) && H.cmdDead(),
        say: (H) => (onWell(H, 6) || H.held("gieng") >= 10 ? "Giữ đảo: " + H.sec("gieng", 10) : `Trên đảo có ${H.near("X44", 46)}/6 quân`) + (H.C.phase === "wave" ? (H.cmdDead() ? " · đã hạ hai chỉ huy" : " · chỉ huy còn sống") : ""),
      },
      {
        prepT: 40,
        move: 1,
        r: 44,
        grp: [
          [{ "Boss IV": 1, "Cự Thạch": 4 }, "X45", "X44", 6],
          [{ "Não Vực": 1, "Khuyển Thạch": 16 }, "X46", "X44", 12],
          [{ "Bọ Mảnh": 10 }, "X47", "X44"],
          [{ "Bọ Mảnh": 10 }, "X48", "X44", 3],
        ],
        tick: (H) => onWell(H, 3) && (H.C.well = (H.C.well || 0) + 0.25),
        check: (H) => (H.C.well || 0) >= 60 && H.bossDead(),
        say: (H) => `Giữ miệng giếng ${Math.min(60, Math.floor(H.C.well || 0))}/60 giây · ` + H.boss() + (onWell(H, 3) ? "" : " · cần ít nhất 3 quân trên đảo"),
      },
    ],
    tick: (H) => {
      let C = H.C;
      gone(H) >= 3 && C.wi <= 11 && (C.den3 = 1);
      gone(H) >= 3 && C.wi === 12 && C.phase === "prep" && !C.den3 && (C.den3 = 1);
    },
    bonus: (H) => !!H.C.den3,
    radio: [
      { key: "vang_nha", who: "P", when: (H) => H.C.wi >= 5 && H.C.wi <= 11 && H.C.phase === "wave" && campForce(H.g, H.base(), 130) < 3 && H.C.mons.some((m) => m.hp > 0 && At(m.x - H.base().x, m.z - H.base().z) < 170), text: () => "Chúng đang tới căn cứ mà ở đó gần như không có ai. Thả quân ngay cạnh căn cứ, nhanh hơn kéo từ xa về.", at: (_, H) => ({ x: H.base().x, z: H.base().z, name: "Căn cứ" }) },
      { key: "gieng_im", who: "B", when: (H) => H.C.wi === 13 && H.near("X44", 46) >= 3, text: () => "Tôi đứng trên miệng giếng rồi. Không có gió. Nhưng dây áo cứ đung đưa về phía dưới." },
      { key: "nua_gio", who: "P", when: (H) => (H.C.well || 0) >= 30, text: () => "Nửa thời gian rồi. Giàn khoan có điện. Tôi không hiểu nó lấy điện từ đâu." },
    ],
  };
  function denAim(H) {
    let d = N12.map((k) => H.den(k)).filter(Boolean),
      a = H.g.defs.filter((q) => q.hp > 0 && CAMP_INF.has(q.type));
    if (!d.length) return null;
    let c = a.length ? { x: a.reduce((s, q) => s + q.x, 0) / a.length, z: a.reduce((s, q) => s + q.z, 0) / a.length } : H.base(),
      t = d.sort((p, q) => At(p.x - c.x, p.z - c.z) - At(q.x - c.x, q.z - c.z))[0];
    return { x: t.x, z: t.z, name: t.den, r: 16 };
  }
}
camp2Rosters();
