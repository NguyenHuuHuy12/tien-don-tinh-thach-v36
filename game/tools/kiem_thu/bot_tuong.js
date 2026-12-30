/* V58, từ bot_thu_thach.js: người chơi giả biết đánh theo từng tướng (đội hình riêng, chiêu F riêng, sĩ quan vào tổ, công sự, nghiên cứu, thẻ giữa đợt).
 * Dùng qua sau_tran.py. Người chơi giả cho chế độ Thử thách. Chỉ dùng lệnh thật của trò chơi: thả quân, xây, điều quân, pháo kích, nâng cấp, dời căn cứ.
 * Không sửa máu, tài nguyên hay đợt quái. Chạy được trên cả luật ba căn cứ cũ và luật Siêu Căn Cứ để so độ khó.
 * window.__TUONG = true (V45): thêm hàng tường chắn trước quân giữ nhà, hai Lô Cốt sau tường, mỗi lần nghỉ giữa đợt thì vá lại chỗ thủng.
 * window.__BON_LINH = true (V54): chỉ mua bốn loại lính đầu bảng, để đo riêng sức của chúng.
 * k = 0: người chơi bình thường (2 giây xét một lần); k = 1: người mới (5 giây, mua chậm, ít giữ mỏ, không dùng pháo kích, không nâng cấp). */
/* đội hình mong muốn của từng tướng: [trước đợt 1, đợt 1 tới 3, từ đợt 4] */
const MIX = {
  artillery: [
    { xa_thu: 24, ong_phong: 5, ban_tia: 4, xe_tang: 1 },
    { xa_thu: 36, ong_phong: 10, ban_tia: 8, xe_tang: 3, phong_khong: 2, phao: 4, cong_binh: 3, chinh_uy: 1 },
    { xa_thu: 48, ong_phong: 10, ban_tia: 8, xe_tang: 6, phong_khong: 4, phao: 9, ten_lua: 5, cong_binh: 3, phao_thu: 3, praetor: 4, atlas: 4, chinh_uy: 3, cong_thanh: 1 },
  ],
  infantry: [
    { xa_thu: 36, ong_phong: 5, ban_tia: 4 },
    { xa_thu: 48, ong_phong: 10, ban_tia: 8, xe_tang: 2, phong_khong: 2, phao: 1, cong_binh: 3, chinh_uy: 2 },
    { xa_thu: 60, ong_phong: 15, ban_tia: 12, phao_thu: 6, xe_tang: 4, phong_khong: 4, phao: 3, cong_binh: 6, praetor: 8, inferno: 4, atlas: 4, chinh_uy: 4, si_quan: 2 },
  ],
  construction: [
    { xa_thu: 24, ong_phong: 5, ban_tia: 4, xe_tang: 1 },
    { xa_thu: 36, ong_phong: 10, ban_tia: 8, xe_tang: 3, phong_khong: 2, phao: 2, cong_binh: 3, chinh_uy: 1 },
    { xa_thu: 48, ong_phong: 10, ban_tia: 8, xe_tang: 7, phong_khong: 4, phao: 4, ten_lua: 2, cong_binh: 6, phao_thu: 3, praetor: 4, inferno: 4, chinh_uy: 3, phun_lua: 2 },
  ],
};
window.__BTT = (g, k = 0, p = -1) => {
  const CT = g.cmd === "construction",
    /* hết chỗ cho loại này: đủ tổ SM, đủ sĩ quan */
    day = (t) => (t === "chinh_uy" ? g.defs.filter((d) => d.type === t && d.hp > 0 && !d.rainK).length >= 6 : t === "si_quan" ? g.defs.filter((d) => d.type === t && d.hp > 0 && !d.rainK).length >= 2 : g.smFull(t));
  /* p: chỗ ngồi trong trận chung (V52), chỉ tính và chỉ ra lệnh cho quân của người đó; -1 là trận một mình */
  const H = Math.hypot,
    old = g.bases.length > 1,
    INF = new Set(["xa_thu", "ban_tia", "ong_phong", "cong_binh", "phao_thu"]),
    /* từ V43 bộ binh đi theo tổ đội: cả tổ chung một chỗ, một lệnh */
    key = (d) => (d.sq ? "t" + d.sq : d.id),
    BIG = new Set(["xe_tang", "phun_lua", "praetor", "inferno", "atlas"]),
    ART = new Set(["phao", "ten_lua", "cong_thanh"]),
    S = { grp: new Map(), row: [], mined: 0, lostMine: 0, aimT: {}, buy: 0, w: 0, moved: 0, tho: [], chet: 0 },
    live = () => g.defs.filter((d) => d.hp > 0 && d.type !== "tho_mo" && d.type !== "xe_cho" && d.state !== "board" && (p < 0 || d.pl === p)),
    foes = () => g.mons.filter((m) => m.hp > 0 && !m.den && !m.under),
    near = (L, p, r) => L.filter((d) => H(d.x - p.x, d.z - p.z) <= r),
    ord = (us, p, jit = 12) => {
      us = us.filter((d) => !d.lc && !d.lcGo && H(d.x - p.x, d.z - p.z) > jit);
      us.length && g.order(new Set(us.map((d) => d.id)), p.x, p.z);
    },
    base = () => g.bases[0],
    kr = () => g.baseR || 12,
    drop = (t, p) => {
      let r = "";
      for (const [dx, dz] of [[0, 0], [12, 0], [0, 14], [0, -14], [-14, 0], [20, 16], [20, -16], [-20, 18], [-20, -18], [32, 0], [0, 34], [0, -34]]) if (!(r = g.drop(t, p.x + dx, p.z + dz))) return "";
      return r;
    },
    build = (t, p) => {
      let r = "";
      for (let R = 0; R <= 170; R += 9)
        for (let a = 0; a < 6.28; a += R ? 9 / R : 9) if (!(r = g.build(t, p.x + Math.cos(a) * R, p.z + Math.sin(a) * R))) return "";
      return r;
    };
  /* nơi phải giữ: căn cứ (ba nơi nếu luật cũ) và các mỏ đang giữ hoặc định chiếm */
  const posts = () => {
    /* bản đồ Thử thách mới: quân giữ nhà đứng về phía cửa đông quái nhất mà game vừa báo */
    /* bản đồ ghép (V53): quái luôn đến từ hai đầu, người ghế 0 giữ đầu tây, ghế 1 đầu đông, ghế 2 đứng về phía đông quái hơn */
      CS = p >= 0 && p < 2 && g.data.khu && g.ttC && g.ttC.chs,
      C = g.data.tt && g.data.cua[CS ? CS[p] : g.ttC ? g.ttC.chinh : 0],
      ug = C ? [(C.x - g.bases[0].x) / H(C.x - g.bases[0].x, C.z - g.bases[0].z), (C.z - g.bases[0].z) / H(C.x - g.bases[0].x, C.z - g.bases[0].z)] : [1, 0],
      P = g.bases.filter((b) => b.hp > 0).map((b) => { const q = g.map.nearestOk(b.x + ug[0] * (kr() + 52), b.z + ug[1] * (kr() + 52), 2, 40); return { id: "b" + b.i, x: q[0], z: q[1], q: old ? 1 : 2.2, b: 1 }; }),
      B = base(),
      T = g.time,
      ms = g.mines
        .filter((m) => !g.data.khu || p < 0 || !m.held || m.pl === p)
        .map((m) => [m, H(m.x - B.x, m.z - B.z)])
        .filter(([m, d]) => d < (k ? 330 : 620) && Math.abs(m.x - B.x) < 560)
        .sort((a, b) => a[1] - b[1])
        .slice(0, k ? 2 : T < 150 ? 2 : 4)
        .map((q) => q[0]);
    for (const m of ms) P.push({ id: "m" + m.id, x: m.x + (m.held ? 14 : 0), z: m.z, q: m.held ? 0.8 : 0.9, m });
    return P;
  };
  const act = () => {
    const T = g.time,
      B = base(),
      L = live(),
      F = foes(),
      n = g.wave,
      P = posts(),
      R = g.res,
      inc = [0, 1, 2].map((q) => g.income(q));
    /* ---------- kinh tế ---------- */
    let save = !1; // còn thiếu tiền cho công trình đã định: tạm ngưng mua quân (chỉ khi chưa bị ép)
    const calm = F.length < 6 + L.length * 0.25,
      eco = (t, max, p) => {
        if (g.count(t) >= max) return !1;
        if (g.canBuild(t)) return !k && calm && (save = !0), !1;
        return !build(t, p);
      };
    if (B.state === "deployed") {
      if (old) {
        for (const [t, i] of [["xuong_thep", 0], ["xuong_tinh", 1], ["xuong_plasma", 2]]) eco(t, k ? 1 : T < 280 ? 1 : n < 4 ? 2 : 4, { x: g.bases[i].x + 30, z: g.bases[i].z + 28 });
      } else {
        const need = k ? (n < 3 ? 1 : 2) : T < 120 ? 1 : T < 280 ? 2 : n < 4 ? 3 : 5;
        eco("nha_khai_thac", need, { x: B.x + 20, z: B.z + (g.count("nha_khai_thac") % 2 ? 1 : -1) * (kr() + 44) });
      }
      n >= 1 && !k && eco("nha_may", 1, { x: B.x - 4, z: B.z - kr() - 50 });
      n >= 2 && eco("sua_chua", k ? 1 : 2, { x: B.x + kr() + 34, z: B.z + 26 });
      if (T > 200) {
        const q = P.filter((p) => p.b)[g.count("tru") % P.filter((p) => p.b).length];
        eco("tru", CT ? (n < 3 ? 5 : 12) : k ? 3 : n < 3 ? 3 : 7, { x: q.x + 4, z: q.z + ((g.count("tru") % 3) - 1) * 30 });
      }
      n >= 4 && !k && eco("sieu_phao", CT ? 4 : 2, { x: B.x + kr() + 30, z: B.z - 20 });
      /* Titan: luật mới phải có nhà máy lắp ráp */
      if (n >= 3 && !k && g.tyMake) {
        eco("nha_titan", 1, { x: B.x + 40, z: B.z + 130 });
        g.tyYard() && g.tyYard().prog >= 1 && R[0] > 1500 && (g.tyMake("titan36") === "" ? (S.titan = (S.titan || 0) + 1) : 0);
      }
    }
    /* ---------- tường và Lô Cốt (V45), chỉ khi được bật ---------- */
    n >= 2 && !k && eco("nghien_cuu", 1, { x: B.x - 30, z: B.z + kr() + 50 });
    if ((CT || window.__TUONG) && T > 110 && B.state === "deployed") {
      const p = P[0],
        l = H(p.x - B.x, p.z - B.z) || 1,
        ux = (p.x - B.x) / l,
        uz = (p.z - B.z) / l,
        at = (a, b) => [p.x + ux * a - uz * b, p.z + uz * a + ux * b];
      if (calm && R[0] > 700 && T - (S.tuT || -99) > 8) {
        S.tuT = T;
        S.tu ||= { doan: 0, vach: 0 };
        /* hàng tường thẳng cách quân 26 ô về phía quái, dài 90 ô, chừa hai đầu */
        const n0 = g.tg.length,
          e = g.tgBuild(...at(26, -45), ...at(26, 45));
        e || ((S.tu.doan += g.tg.length - n0), S.tu.vach++);
      }
      if (n >= 1 && calm && R[0] > 900 && g.count("lo_cot") < (CT ? Math.min(6, 2 + n) : 2) && !g.canBuild("lo_cot")) {
        const c0 = g.count("lo_cot"),
          s = (c0 % 2 ? 1 : -1) * (1 + (c0 >> 1) * 0.9);
        for (let r = 0, ok = !1; r < 40 && !ok; r += 6) for (let a = 0; a < 6.28 && !ok; a += 0.7) { const q = at(8 + Math.cos(a) * r, s * 22 + Math.sin(a) * r); ok = !g.build("lo_cot", q[0], q[1]); }
      }
      for (const w of g.works) if (w.type === "lo_cot" && w.hp > 0 && w.prog >= 1 && g.lcUsed(w, !0) < 5 && T - (w.__goi || -9) > 6) (w.__goi = T), g.lcCall(w.id);
    }
    /* ---------- mua quân: chọn thứ thiếu nhất so với tỷ lệ mong muốn, để dành khi chưa đủ tiền ---------- */
    const cnt = {};
    for (const d of L) cnt[d.type] = (cnt[d.type] || 0) + 1;
    for (const d of g.pods) d.done || (p >= 0 && d.pl !== p) || (cnt[d.type] = (cnt[d.type] || 0) + 1);
    const moi = !0,
      mix = MIX[g.cmd] || MIX.artillery,
      MX = mix[n < 1 ? 0 : n < 4 ? 1 : 2];
    const mixD = MX;
    /* không dồn hết quặng vào lính: mỗi đợt nuôi chừng này chỗ quân, phần còn lại để xây và nâng cấp */
    if (calm && g.armyCount() > 100 + n * 45) save = !0;
    for (let j = 0; j < (save ? 0 : k ? 1 : 4); j++) {
      if (k && g.rnd2 === undefined) g.rnd2 = 1;
      let best = null,
        bs = 1e9;
      for (const [t, q] of Object.entries(mixD)) {
        if (day(t)) continue;
        const s = (cnt[t] || 0) / q;
        s < bs && ((bs = s), (best = t));
      }
      if (R[0] + R[1] > 1500) {
        /* người chơi thật không ngồi chờ một loại quặng khi kho hai loại kia đầy */
        const V = Object.entries(mixD).filter(([t]) => !day(t)).map(([t, q]) => [(cnt[t] || 0) / q, t]).sort((a, b) => a[0] - b[0]);
        for (const [, t] of V) if (!g.canDrop(t === "praetor" && !moi ? "sm" : t)) { best = t; break; }
      }
      if (g.cmd === "infantry" && n >= 3 && g.smCount() < 4) {
        /* ưu tiên giữ đủ bốn tổ SM: để dành tới khi đủ tiền */
        best = ["praetor", "inferno", "atlas", "praetor"][g.smCount()];
        for (const t of ["praetor", "inferno", "atlas"]) if (!(cnt[t] > 0)) { best = t; break; }
        /* chưa đủ Plasma thì để dành Plasma, vẫn mua lính chỉ tốn Thép và Tinh */
        if (g.canDrop(best)) {
          const V = Object.entries(mixD).filter(([t]) => !__td.bang.ee[t].cost[2] && !day(t)).map(([t, q]) => [(cnt[t] || 0) / q, t]).sort((a, b) => a[0] - b[0]);
          for (const [, t] of V) if (!g.canDrop(t) && R[0] > 500) { best = t; break; }
        }
      }
      const type = best === "praetor" && !moi ? "sm" : best,
        post = P.map((p) => [p, L.filter((d) => S.grp.get(key(d)) === p.id).length / p.q]).sort((a, b) => a[1] - b[1])[0][0];
      { const y_ = g.canDrop(type); if (y_) { const c_ = __td.bang.ee[type].cost, h_ = [0,1,2].filter((q) => R[q] < c_[q]), W_ = g.wave; const o_ = ((S.cho ||= {})[W_] ||= [0,0,0,0,0]); h_.forEach((q) => o_[q]++); h_.length || o_[3]++; o_[4]++; break; } }
      if (drop(type, post)) break;
      const add = type === "sm" ? 1 : __td.bang.ee[type].squad || 1; // số người của một lần thả, đúng cho cả bản cũ lẫn V46
      cnt[best] = (cnt[best] || 0) + add;
      S.buy++;
    }
    /* tổ SM bật Săn chỉ huy; KHONG_SAN để so */
    if (moi && !window.__KHONG_SAN) { const u = L.filter((d) => d.team && d.team.one && !d.san); u.length && g.smSan(u.map((d) => d.id), 1); }
    /* ---------- chia quân ---------- */
    const mob = L.filter((d) => !ART.has(d.type) && !d.sanG),
      tot = P.reduce((a, p) => a + p.q, 0),
      c = Object.fromEntries(P.map((p) => [p.id, 0]));
    for (const d of mob) {
      const i = S.grp.get(key(d));
      i !== undefined && c[i] === undefined ? S.grp.delete(key(d)) : i !== undefined && c[i]++;
    }
    for (const d of mob)
      if (!S.grp.has(key(d))) {
        let b = P[0],
          s0 = 1e9;
        for (const p of P) {
          const s = (c[p.id] / ((mob.length * p.q) / tot + 0.01)) * 90 + H(d.x - p.x, d.z - p.z) * 0.3 + (p.m && BIG.has(d.type) ? 60 : 0);
          s < s0 && ((s0 = s), (b = p));
        }
        S.grp.set(key(d), b.id);
        c[b.id]++;
      }
    /* nơi bị ép nhất: kéo xe và nhóm rảnh gần đó sang */
    const thr = P.map((p) => near(F, p, 110).reduce((a, m) => a + (m.r > 5 ? 6 : 1), 0)),
      me = P.map((p) => near(mob, p, 60).reduce((a, d) => a + (BIG.has(d.type) ? 5 : 1), 0));
    let hot = -1,
      hs = k ? 12 : 4;
    thr.forEach((t, i) => t - me[i] > hs && ((hs = t - me[i]), (hot = i)));
    const aimed = !k && S.aim && T - S.aim.t < 75 ? P.findIndex((p) => p.m && S.aim.m.includes(p.m.id)) : -1;
    P.forEach((p, i) => {
      let us = mob.filter((d) => S.grp.get(key(d)) === p.id && d.state !== "pack" && !d.fall);
      const go = { x: p.x, z: p.z },
        f = near(F, p, 90).sort((a, b) => H(a.x - p.x, a.z - p.z) - H(b.x - p.x, b.z - p.z))[0],
        fast = us.filter((d) => BIG.has(d.type) || d.type === "ban_tia");
      if (thr[i] < 2 && hot >= 0 && hot !== i) return ord(fast, P[hot], 24), ord(us.filter((d) => !fast.includes(d)), go, 24);
      if (thr[i] < 2 && aimed >= 0 && aimed !== i && p.b) return ord(fast, P[aimed], 26), ord(us.filter((d) => !fast.includes(d)), go, 24);
      if (f && H(f.x - p.x, f.z - p.z) > 34) ord(us.filter((d) => d.state !== "move"), { x: p.x + (f.x - p.x) * 0.25, z: p.z + (f.z - p.z) * 0.25 }, 26);
      else ord(us.filter((d) => d.state !== "move"), go, 24);
    });
    /* pháo đứng sau tuyến căn cứ */
    if (T - (S.phaoT || -99) > 20) (S.phaoT = T), ord(L.filter((d) => ART.has(d.type) && !d.fall), { x: B.x + kr() + 26, z: B.z + 6 }, 40);
    /* ---------- sĩ quan vào tổ, nghiên cứu, thẻ giữa đợt ---------- */
    for (const o of L) {
      if ((o.type !== "chinh_uy" && o.type !== "si_quan") || o.sq || T - (o.__vao || -99) < 8) continue;
      const hop = L.filter((d) => d.sq && (o.type === "chinh_uy" ? d.type === "xa_thu" || d.type === "ong_phong" : ["praetor", "inferno", "atlas"].includes(d.type)) && !g.sqVaoWhy(o, d)).sort((a, b) => H(a.x - o.x, a.z - o.z) - H(b.x - o.x, b.z - o.z))[0];
      o.__vao = T;
      hop && g.sqVao([o.id], hop.id);
    }
    if (n >= 3 && calm && g.ready("nghien_cuu") && T - (S.ncT || -99) > 20) {
      S.ncT = T;
      for (const r of __td.bang.nghien) if (!g.researchInfo(r).why && R.every((v, q) => v > (g.researchInfo(r).cost[q] || 0) + 500)) { S.nc = (S.nc || 0) + 1; g.research(r); break; }
    }
    if (g.card && g.card.ask) { const id = (B.hp / B.max < 0.6 ? ["vien", "khai", "huan"] : n < 7 ? ["khai", "huan", "vien"] : ["huan", "khai", "vien"]).find((c) => !g.cardWhy(c)); id && (g.cardPick(id), (S.the = (S.the || 0) + 1)); }
    /* ---------- chiêu riêng của tướng, rải thảm, nâng cấp ---------- */
    /* chiêu đã sẵn sàng càng lâu thì càng dễ dùng: từ cụm 40 điểm xuống còn 12 sau hai phút */
    if (g.rainCd > 0 || g.tiaCd > 0) S.sanT = T;
    const can = Math.max(12, 40 - (T - (S.sanT || 200)) / 4);
    const cum = (r) => F.filter((m) => g.canSee(m)).map((m) => [near(F, m, r).reduce((a, x) => a + (__td.bang.Nt[x.type].special ? 14 : x.r > 5 ? 5 : 1), 0), m]).sort((a, b) => b[0] - a[0])[0];
    if (g.cmd === "infantry" && !(g.rainCd > 0) && T - (S.f || -9) > 6) {
      /* thả tổ Mưa Thép vào chỗ đông nhất đang ép quân nhà */
      const q = cum(40);
      if (q && q[0] >= can) { S.f = T; for (const a of [0, 0.7, 1.4, 2.1]) { const x = q[1].x + (B.x - q[1].x) * 0.12 + Math.cos(a) * a * 14, z = q[1].z + (B.z - q[1].z) * 0.12 + Math.sin(a) * a * 14; if (!g.rainWhy(x, z)) { g.steelRain(x, z); S.F = (S.F || 0) + 1; break; } } }
    }
    if (CT && !(g.tiaCd > 0) && T - (S.f || -9) > 6) {
      const q = cum(46);
      q && q[0] >= can && ((S.f = T), (S.F = (S.F || 0) + 1), g.tiaBan(q[1].x, q[1].z));
    }
    if (!k) {
      if ((g.cmd === "artillery" || !g.cmd) && g.strike.charges > 0 && T - (S.f || -9) > 6) {
        const q = F.filter((m) => g.canSee(m)).map((m) => [near(F, m, 24).reduce((a, x) => a + (x.r > 5 ? 5 : 1), 0), m]).sort((a, b) => b[0] - a[0])[0];
        q && q[0] >= 9 && ((S.f = T), (S.F = (S.F || 0) + 1), g.strikeAt(q[1].x, q[1].z));
      }
      g.carpet.charges > 0 && F.length > 90 && near(F, B, 420).length > 50 && g.carpetAt(B.x, B.x + 500);
      if (n >= 2 && g.ready("nha_may")) for (const u of ["dmg", "hp"]) g.upgradeInfo(u).why || (R[0] > 900 && (g.upgrade(u), (S.nang = (S.nang || 0) + 1)));
    }
    /* ---------- dời căn cứ khi quặng cạn (chỉ có ở bản trước 24/12 19:08; từ đó căn cứ đứng yên, quặng không cạn) ---------- */
    if (g.sectors && g.stockFull)
      for (const b of g.bases) {
        if (b.state !== "deployed" || b.point < 0) continue;
        const pt = g.points[b.point],
          rs = pt.res === 3 ? [0, 1, 2] : [pt.res],
          left = Math.max(...rs.map((r) => g.stock(b.x, r) / g.stockFull[r]));
        if (left < 0.04 || (pt.res === 3 && rs.filter((r) => g.stock(b.x, r) <= 0).length >= 2)) {
          const i = g.landSpot(b);
          if (i >= 0 && !F.length) g.orderBase(b.i, g.points[i].x, g.points[i].z) || S.moved++;
        }
      }
    return inc;
  };
  return {
    S,
    act,
    run(sec) {
      const dt = 1 / 30,
        n = Math.round(sec / dt);
      for (let i = 0; i < n && g.state === "play"; i++) {
        g.step(dt);
        for (const e of g.events) {
          if (e.k === "wave") {
            S.aim = { t: g.time, m: e.aim || [] };
            S.row.push({ w: e.n, t: Math.round(g.time), q: e.count, aim: (e.aim || []).join(), quan: live().length, tho: g.minerList ? g.minerList().length : g.defs.filter((d) => d.hp > 0 && d.type === "tho_mo").length, mo: g.mines.filter((m) => m.held).length, thu: [0, 1, 2].map((r) => +g.income(r).toFixed(1)), tien: g.res.map(Math.round), cc: g.bases.map((b) => Math.round((b.hp / b.max) * 100)) });
          }
          e.k === "mine" && S.mined++;
          e.k === "tgdown" && S.tu && (S.tu.sap = (S.tu.sap || 0) + 1);
          e.k === "lcfall" && S.tu && (S.tu.lcSap = (S.tu.lcSap || 0) + 1);
          e.k === "minelost" && S.lostMine++;
          e.k === "down" && e.type === "tho_mo" && S.chet++;
        }
        g.events.length = 0;
        i % (k ? 150 : 60) === 0 && act();
      }
      return { t: Math.round(g.time), wave: g.wave, st: g.state, quai: g.mons.filter((m) => m.hp > 0 && !m.den).length, quan: live().length, tho: g.defs.filter((d) => d.hp > 0 && d.type === "tho_mo").length, mo: g.mines.filter((m) => m.held).length, cc: g.bases.map((b) => Math.round((b.hp / b.max) * 100)), kill: g.kills, lost: g.lost, tien: g.res.map(Math.round), thu: [0, 1, 2].map((r) => +g.income(r).toFixed(1)) };
    },
  };
};
