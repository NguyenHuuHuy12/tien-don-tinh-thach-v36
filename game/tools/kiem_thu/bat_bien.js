/* Soát bất biến khi chơi ngẫu nhiên. CHỈ dùng để kiểm thử (bat_bien.py tiêm vào kiem_thu.html).
   Một "người chơi" bấm lệnh ngẫu nhiên (thả quân, xây, nâng cấp, nghiên cứu, điều quân, chiêu, dời căn cứ, đóng gói, đánh ổ, titan…),
   sau mỗi bước mô phỏng soát những điều luôn phải đúng. Sai điều nào thì ghi lại điều đó, số lần và vài ví dụ. */
(() => {
  const H = Math.hypot, T = () => __td;
  window.__BB = (seed = 1) => {
    let s = (seed * 7919 + 17) | 0;
    const R = () => ((s = (Math.imul(s, 1664525) + 1013904223) | 0), (s >>> 0) / 4294967296), pick = (a) => a[Math.floor(R() * a.length)];
    const { ee, oe, Nt } = T().bang, loi = {}, cho = new Map(), so = [];
    const g0 = T().game;
    const bao = (k, vd) => { const o = loi[k] || (loi[k] = { n: 0, vd: [] }); o.n++; o.vd.length < 4 && !o.vd.includes(vd) && o.vd.push(vd + " @" + T().game.time.toFixed(1) + "s"); };
    /* điều kiện phải đúng liên tục T giây mới tính là lỗi */
    const lau = (k, id, sai, t, dt, vd) => { const q = k + id; if (!sai) return void cho.delete(q); const v = (cho.get(q) || 0) + dt; cho.set(q, v); v >= t && (bao(k, vd()), cho.set(q, -1e9)); };
    const fin = (o, ks) => ks.every((k) => o[k] === undefined || o[k] === null || Number.isFinite(o[k]));
    /* con đã chết không được đánh: soát đúng lúc sát thương phát ra trong lượt của nó */
    const P = Object.getPrototypeOf(g0);
    window.__bbDem = { no: 0, nong: 0, bay: 0 };
    /* đạn phải rời nòng ngay tại người bắn: có src thì đo tới src, không có thì phải có một con quái (hoặc xác vừa ngã) ở đó.
       Pháo hạm, bom rải thảm, mưa thép từ trời xuống (sy lớn) thì không có người bắn trên bản đồ */
    const nong = (g) => {
      for (const e of g.shells) {
        const ma = e.sx + e.sz * 7 + e.tx * 13 + e.tz * 29 + e.T;
        if (e.__nn === ma) continue;
        e.__nn = ma;
        window.__bbDem.nong++;
        if (![e.sx, e.sz, e.sy, e.tx, e.tz, e.T].every(Number.isFinite)) { bao("đạn có toạ độ không hợp lệ", e.kind); continue; }
        if (e.sy < -4 || e.sy > 140) bao("đạn sai độ cao", e.kind + " " + e.sy.toFixed(1));
        const q = e.src;
        if (q) { const to = q.type === "titan" || q.type === "titan36", d = H(e.sx - q.x, e.sz - q.z), k = to ? 62 : ee[q.type] && ee[q.type].aircraft ? 34 : (q.r || 3) + 19; d > k && bao("đạn rời nòng xa người bắn", (q.type || "?") + " " + e.kind + " cách " + d.toFixed(1)); }
        else if (e.kind === "acid" && e.sy < 60) {
          let ok = 0;
          for (const m of g.mons) if (H(m.x - e.sx, m.z - e.sz) < (m.r || 3) + 16) { ok = 1; break; }
          ok || bao("đạn quái không có con nào ở nòng", e.kind + " " + Math.round(e.sx) + "," + Math.round(e.sz));
        }
      }
    };
    window.__bbNong = nong;
    if (!P.__bb) {
      P.__bb = 1;
      const sm = P.stepMons, hu = P.hurt, da = P.damage, sh = P.stepShells, bl = P.blast, hb = P.hitBase;
      /* mỗi viên chỉ nổ một lần, và trong lần nổ đó mỗi mục tiêu chỉ ăn đòn một lần */
      P.blast = function (e) {
        /* đạn Titan lấy từ bể dùng lại, nên nhận ra một lượt bay bằng điểm đi, điểm tới */
        const ma = e.sx + "," + e.sz + "," + e.tx + "," + e.tz + "," + e.T;
        e.__no === ma && window.__bbBao("một viên đạn nổ hai lần", e.kind);
        e.__no = ma;
        this.__bl = new Map();
        window.__bbDem.no++;
        try { return bl.call(this, e); } finally {
          for (const [q, n] of this.__bl) n > 1 && window.__bbBao("một viên trúng cùng mục tiêu nhiều lần", e.kind + " → " + (q.type || q.name) + " ×" + n);
          this.__bl = null;
        }
      };
      P.hitBase = function (t, e) { this.__bl && this.__bl.set(t, (this.__bl.get(t) || 0) + 1); return hb.call(this, t, e); };
      P.stepMons = function (t) { this.__in = 1; try { return sm.call(this, t); } finally { this.__in = 0; } };
      P.hurt = function (t, e, ...a) {
        this.__bl && this.__bl.set(t, (this.__bl.get(t) || 0) + 1);
        const f = this.atkFrom;
        this.__in && f && f.hp <= 0 && !Nt[f.type].boom && e > 0 && !f.__ex && ((f.__ex = 1), window.__bbBao("quái đã chết vẫn đánh", f.type));
        return hu.call(this, t, e, ...a);
      };
      /* viên đạn đã rời nòng vẫn trúng dù người bắn vừa ngã, nên không soát trong lượt của đạn */
      P.stepShells = function (t) { window.__bbNong(this); this.__dan = 1; try { return sh.call(this, t); } finally { this.__dan = 0; } };
      P.damage = function (t, e, n) {
        this.__bl && this.__bl.set(t, (this.__bl.get(t) || 0) + 1);
        !this.__dan && n && n.direct && n.src && n.src.hp <= 0 && !n.src.build && window.__bbBao("quân đã chết vẫn bắn thẳng", n.src.type);
        return da.call(this, t, e, n);
      };
    }
    window.__bbBao = bao;
    let res0 = null, lastWave = -1;
    const choBoss = [];
    const soat = (dt) => {
      const g = T().game, W = g.map.W, Hh = g.map.H || 600, t = g.time;
      for (const L of [g.defs, g.mons, g.works, g.bases, g.mines])
        for (const d of L) {
          /* tốc độ và độ cao là NaN khi con đó chưa đi, không bay (core/unit-shape.js): chỉ soát độ cao của thứ đang bay */
          if (!fin(d, ["x", "z", "hp", "max", "yaw", "aim", "speed", "dmg", "cd", ...(d.alt === d.alt || (ee[d.type] || Nt[d.type] || {}).aircraft || (Nt[d.type] || {}).fly ? ["alt"] : [])])) bao("số không hợp lệ (NaN)", (d.type || d.name || d.id) + " " + JSON.stringify({ x: d.x, z: d.z, hp: d.hp, yaw: d.yaw, alt: d.alt, vx: d.vx, dmg: d.dmg, cd: d.cd }));
          if (d.x < -6 || d.z < -6 || d.x > W + 6 || d.z > Hh + 6) bao("ra ngoài bản đồ", (d.type || d.name) + " " + Math.round(d.x) + "," + Math.round(d.z));
          if (d.max && d.hp > d.max * 1.002 + 1) bao("máu vượt tối đa", (d.type || d.name) + " " + Math.round(d.hp) + "/" + Math.round(d.max));
        }
      for (const d of g.defs) {
        const k = ee[d.type];
        if (d.hp <= 0 && d.__dead) bao("quân đã chết chưa được dọn", d.type);
        d.hp <= 0 && (d.__dead = 1);
        /* từ trong nhà bước ra: tối đa một phút là phải ra khỏi cửa */
        lau("kẹt trong cửa nhà", d.id, !!d.exit, 60, dt, () => d.type + " " + Math.round(d.x) + "," + Math.round(d.z));
        if (d.exit) continue;
        if (k.aircraft || d.state === "board" || d.type === "titan" || d.type === "titan36") continue;
        lau("quân đứng trong đá", d.id, !g.map.ok(d.x, d.z, 0), 4, dt, () => d.type + " " + Math.round(d.x) + "," + Math.round(d.z) + " " + d.state);
        /* có lệnh đi mà 14 giây không nhích quá 1,5 ô */
        const o = d.__p || (d.__p = [d.x, d.z, t]);
        if (d.state !== "move" || H(d.x - o[0], d.z - o[1]) > 1.5) d.__p = [d.x, d.z, t];
        else if (t - o[2] > 14) (bao("quân kẹt giữa đường", d.type + " " + Math.round(d.x) + "," + Math.round(d.z) + (d.slot ? " tới " + Math.round(d.slot[0]) + "," + Math.round(d.slot[1]) : "")), (d.__p = [d.x, d.z, t + 60]));
      }
      /* nhà máy: thiếu thợ thì phải ra thợ, đang có việc thì việc phải tiến */
      const nTho = g.defs.filter((d) => d.type === "tho_mo" && d.hp > 0).length;
      for (const w of g.works) {
        if (w.hp <= 0 || w.prog < 1 || w.packing !== undefined) continue;
        if (w.type === "nha_khai_thac") lau("nhà máy không ra thợ", w.id, (w.crew || 0) < (w.crewMax || oe[w.type].crew) && nTho < 48 && w.__cr === w.crew, 45, dt, () => (w.crew || 0) + " thợ, chờ " + w.timer), (w.__cr = w.crew);
        if (w.type === "nha_titan" && w.jobs) {
          w.jobs.length > 3 && bao("hàng lắp Titan quá dài", String(w.jobs.length));
          const j = w.jobs[0];
          lau("xưởng Titan đứng im", w.id, !!j && w.__jt === j.t, 40, dt, () => j.type + " " + j.t.toFixed(1) + " giây");
          w.__jt = j ? j.t : -1;
        }
      }
      /* tường và Lô Cốt (V45) */
      if (g.tg) {
        for (const s of g.tg) (!fin(s, ["x", "z", "hp", "max", "L", "prog"]) || s.hp > s.max * 1.002) && bao("đoạn tường có số sai", JSON.stringify(s));
        g.tg.length > oe.tuong.max && bao("quá số đoạn tường", String(g.tg.length));
        lau("đếm đoạn tường sai", "tg", g.tgN !== g.tg.filter((s) => s.prog >= 1 && s.hp > 0).length, 1, dt, () => String(g.tgN));
        for (const w of g.works) w.type === "lo_cot" && g.lcUsed(w) > oe.lo_cot.slots && bao("Lô Cốt quá chỗ", String(g.lcUsed(w)));
        for (const d of g.defs) d.lc && d.hp > 0 && lau("người ở trong Lô Cốt không còn nữa", d.id, !g.lcGet(d.lc), 1, dt, () => d.type);
      }
      nTho > 48 && bao("quá 48 thợ", String(nTho));
      g.defs.filter((d) => d.type === "titan" && d.hp > 0).length > 1 && bao("hai T-35 cùng lúc", "");
      g.defs.filter((d) => d.type === "titan36" && d.hp > 0).length > 3 && bao("quá ba T-36", "");
      /* máy bay ta không được lọt dưới nóc công trình, căn cứ ngay bên dưới (nâng lên từ từ nên cho 3 giây); acHigh với
         độ cách âm vô cùng trả về đúng nóc cao nhất dưới thân cộng 3 ô */
      for (const d of g.defs) {
        if (!ee[d.type].aircraft || d.hp <= 0 || d.acY === undefined) continue;
        window.__bbDem.bay++;
        const top = g.acHigh(d, { clear: -1e9 });
        lau("máy bay xuyên công trình", d.id, top > -1e8 && d.acY < top - 3, 3, dt, () => d.type + " thấp hơn nóc " + (top - 3 - d.acY).toFixed(1) + " ô");
        lau("máy bay chạm đất", d.id, d.alt < 3, 6, dt, () => d.type + " cao " + d.alt.toFixed(1));
      }
      /* chiêu của quái đặc biệt phải hồi: đồng hồ hồi chiêu không được đứng yên khi nó còn sống và không bị choáng */
      for (const m of g.mons) {
        if (!m.sk || m.hp <= 0) continue;
        const v = Object.values(m.sk).filter((a) => a > 0).reduce((a, b) => a + b, 0), o = m.__sk;
        m.__sk = v;
        lau("chiêu quái không hồi", m.id, v > 0 && o === v && !(m.stunU > t) && !(m.ttStunU > t) && !(m.stun > 0) && !m.campSleep, 12, dt, () => m.type + " " + JSON.stringify(m.sk));
      }
      /* đợt chia hết cho 5 phải có Boss, và không bao giờ quá bốn Boss một lúc */
      const nB = g.mons.filter((m) => m.hp > 0 && Nt[m.type].boss && !m.clone).length;
      nB > 4 && bao("quá bốn Boss một lúc", nB + " Boss, đợt " + g.wave);
      if (g.wave !== lastWave && g.wave > 0 && g.wave % 5 === 0) choBoss.push([g.wave, t]);
      for (const m of g.mons) Nt[m.type].boss && !m.clone && !m.__b1 && ((m.__b1 = 1), m.type !== "chua" && choBoss.shift());
      /* Boss vào trận 20 giây sau khi đợt bắt đầu, muộn hơn nếu đang đủ bốn Boss (còn nằm trong hàng chờ bossWait) */
      for (const q of choBoss) if (t - q[1] > 40 && !(g.bossWait || []).length) (bao("đợt Boss không có Boss", "đợt " + q[0]), (q[1] = 1e9));
      for (const m of g.mons) {
        const k = Nt[m.type];
        if (m.hp <= 0 && m.__dead) bao("quái đã chết chưa được dọn", m.type);
        m.hp <= 0 && (m.__dead = 1);
        if (k.den || k.fly || m.under || m.leap || k.static || k.spore) continue;
        lau("quái đứng trong đá", m.id, !g.map.ok(m.x, m.z, 0), 5, dt, () => m.type + " " + Math.round(m.x) + "," + Math.round(m.z));
        /* đứng im: không đánh, không bị choáng, không giữ chỗ mà 45 giây không nhúc nhích quá 3 ô */
        const o = m.__p || (m.__p = [m.x, m.z, t]);
        if (m.attacking || m.hold || m.campSleep || m.cast || m.stunU > t || m.ttStunU > t || m.atk > 0 || H(m.x - o[0], m.z - o[1]) > 3) m.__p = [m.x, m.z, t];
        else if (t - o[2] > 45) (bao("quái đứng im 45 giây", m.type + " " + Math.round(m.x) + "," + Math.round(m.z) + (m.ord ? " có lệnh " + (m.ord.verb || "") : "") + " " + JSON.stringify({ tb: m.tb, cg: m.cg, cls: m.cls, v: m.v, ok: g.map.ok(m.x, m.z, m.cls), ma: g.map.codeAt(m.x, m.z), bang: [0, 1].map((q) => { const f = g.fields.get(m.tb * 100 + m.cls * 10 + q); return f ? g.map.has(f.f, m.x, m.z) : null; }), tu: m.tu ? [m.tu.type || "nhà", Math.round(H(m.tu.x - m.x, m.tu.z - m.z))] : null, nhanh: +(m.speed * m.mult).toFixed(2), slow: g.map.slow(m.x, m.z), quanh: g.mons.filter((q) => q !== m && H(q.x - m.x, q.z - m.z) < 12).length })), (m.__p = [m.x, m.z, t + 60]));
      }
      /* chồng lên nhau: hai quân bộ đứng yên mà tâm cách nhau dưới 40% tổng bán kính */
      for (const a of g.defs) {
        if (a.hp <= 0 || ee[a.type].aircraft || a.state === "board" || a.state === "move" || ee[a.type].worker) continue;
        let q = null;
        g.dhash.each(a.x, a.z, a.r, (b) => { if (!q && b.id > a.id && b.hp > 0 && b.state !== "move" && b.state !== "board" && !ee[b.type].aircraft && !ee[b.type].worker && H(a.x - b.x, a.z - b.z) < 0.4 * (a.r + b.r)) q = b; });
        lau("quân chồng lên nhau", a.id, !!q, 6, dt, () => a.type + "+" + q.type + " " + Math.round(a.x) + "," + Math.round(a.z));
      }
      g.res.forEach((r, i) => { Number.isFinite(r) ? r < -0.01 && bao("tài nguyên âm", i + ": " + r.toFixed(2)) : bao("tài nguyên không hợp lệ", i + ": " + r); });
      if (res0) g.res.forEach((r, i) => { const k = 60 * Math.max(1, dt) + 4e4; r - res0[i] > k && bao("tài nguyên nhảy vọt", i + ": +" + Math.round(r - res0[i])); });
      res0 = g.res.slice();
      for (const [k, v, lim] of [["đạn", g.shells.length, 4000], ["sự kiện", g.events.length, 20000], ["khoang", g.pods.length, 900]]) v > lim && bao("danh sách phình to: " + k, String(v));
      const q = g.strike; q && (q.charges < 0 || q.charges > 9) && bao("số lượt pháo hạm sai", String(q.charges));
      if (g.wave !== lastWave) lastWave = g.wave;
    };
    /* --- người chơi ngẫu nhiên --- */
    const dung = Object.keys(ee).filter((k) => !ee[k].worker && !["titan", "titan36"].includes(k)), xay = Object.keys(oe).filter((k) => !window.__XAY_V44 || (k !== "tuong" && k !== "lo_cot")), dem = {};
    const lenh = {
      tha: () => { const g = T().game, b = pick(g.bases); return g.drop(pick(dung), b.x + 20 + R() * 150, b.z + (R() - 0.5) * 220); },
      dieu: () => { const g = T().game, L = g.defs.filter((d) => d.hp > 0 && !ee[d.type].worker && d.state !== "board"); if (!L.length) return "trống"; const c = pick(L), S = L.filter((d) => H(d.x - c.x, d.z - c.z) < 60 + R() * 80); return g.order(new Set(S.map((d) => d.id)), Math.max(5, Math.min(g.map.W - 5, c.x + (R() - 0.4) * 300)), Math.max(5, Math.min(595, c.z + (R() - 0.5) * 300))); },
      /* nhà to cần chỗ rộng: thử vài chỗ ngẫu nhiên quanh căn cứ */
      xay: () => { const g = T().game, b = pick(g.bases), t = pick(xay); let r = ""; for (let i = 0; i < 14; i++) if (!(r = g.build(t, b.x + (R() - 0.2) * 260, b.z + (R() - 0.5) * 320))) return r; return r; },
      /* V45: vạch tường quanh căn cứ hoặc ngay trước mặt bầy quái, tháo, cho bộ binh vào Lô Cốt, cho ra */
      tuong: () => { const g = T().game, b = pick(g.bases), m = R() < 0.4 ? pick(g.mons.filter((m) => !m.den && m.hp > 0)) : null, x = m ? m.x - 25 : b.x + 50 + R() * 120, z = m ? m.z : b.z + (R() - 0.5) * 200, a = R() * 3.14, l = 15 + R() * 60; return g.tgBuild(x, z, x + Math.cos(a) * l, z + Math.sin(a) * l); },
      thao: () => { const g = T().game, s = pick(g.tg); return s ? g.tgSell(R() < 0.3 ? g.tgChain(s.id) : [s.id]) : "trống"; },
      vao: () => { const g = T().game, w = pick(g.works.filter((w) => w.type === "lo_cot")), L = g.defs.filter((d) => d.hp > 0 && !ee[d.type].worker), k = R(); return !w ? "trống" : k < 0.15 ? g.lcFree(w.id) : k < 0.5 ? g.lcCall(w.id) : g.lcSend(new Set(Array.from({ length: 3 }, () => pick(L)?.id)), w.id); },
      phao: () => { const g = T().game, m = pick(g.mons.filter((m) => !m.den)); g.strike && (g.strike.charges = Math.max(1, g.strike.charges)); return m ? (g.cmd === "infantry" && R() < 0.8 ? g.steelRain(m.x - 20, m.z) : g.strikeAt(m.x, m.z)) : "trống"; },
      tham: () => { const g = T().game; g.carpet && (g.carpet.charges = 1); const x = R() * 1500; return g.carpetAt(x, x + 200); },
      nang: () => T().game.upgrade(pick(T().bang.nang)),
      nghien: () => { return T().game.research(pick(T().bang.nghien)); },
      hau: () => { return T().game.logistics(pick(T().bang.hau)); },
      doi: () => { const g = T().game, p = pick(g.points); return g.orderBase(Math.floor(R() * g.bases.length), p.x, p.z); },
      goi: () => { const g = T().game, L = g.defs.filter((d) => d.hp > 0 && !ee[d.type].worker && d.type.indexOf("titan") < 0), a = new Set(Array.from({ length: 6 }, () => pick(L)?.id)), b = new Set(R() < 0.4 ? [pick(g.works)?.id] : []); return g.pack(a, b); },
      nhakhoang: () => { const g = T().game, S = g.stored.filter((a) => a.sealed && a.u); if (!S.length) return "trống"; const b = pick(g.bases); return g.launchStored(new Set(S.map((a) => a.id)), b.x + 60 + R() * 60, b.z + (R() - 0.5) * 120); },
      o: () => { const g = T().game, m = pick(g.mons.filter((m) => m.den && m.hp > 0)), L = g.defs.filter((d) => d.hp > 0 && !ee[d.type].worker); return m && L.length && g.attackDen ? g.attackDen(new Set(L.slice(0, 30).map((d) => d.id)), m) : "trống"; },
      /* Titan chỉ ra từ Nhà Máy Lắp Ráp: chưa có thì đi tìm chỗ xây, có rồi thì đặt lắp, thỉnh thoảng hủy */
      titan: () => { const g = T().game, b = pick(g.bases); if (!g.tyYard()) { let r = ""; for (let i = 0; i < 60; i++) if (!(r = g.build("nha_titan", b.x + (R() - 0.1) * 320, b.z + (R() - 0.5) * 420))) return r; return r; } return R() < 0.15 ? (g.tyCancel() ? "" : "trống") : g.drop(R() < 0.4 ? "titan" : "titan36", 0, 0); },
      dan: () => T().game.setWarhead(new Set(), pick([null, "ap", "he", "lua"])),
      goidot: () => T().game.callWave(),
    };
    const can = { tha: 34, dieu: 22, xay: 9, phao: 4, tham: 1, nang: 4, nghien: 4, hau: 3, doi: 1, goi: 2, nhakhoang: 3, o: 2, titan: 2.5, dan: 1, goidot: 1.5, ...(T().game.tg && !window.__XAY_V44 ? { tuong: 6, thao: 1, vao: 5 } : {}) }, bangCan = Object.entries(can).flatMap(([k, n]) => Array(Math.max(1, Math.round(n * 3))).fill(k));
    let buoc = 0, giau = !0, lastE = "";
    return {
      loi, dem, so, lenh, soat,
      giau: (v) => (giau = v),
      /* chạy ms mili giây thật; ve > 0: cứ `ve` bước thì dựng một khung như lúc chơi */
      run(ms, ve = 45, lenhMoi = 12) {
        const t0 = performance.now(), g = T().game;
        while (performance.now() - t0 < ms && g.state === "play") {
          buoc++;
          if (giau && buoc % 60 === 0) for (let i = 0; i < 3; i++) g.res[i] < 9e4 && ((g.res[i] = 1e5), (res0 = null));
          if (buoc % lenhMoi === 0) {
            const k = pick(bangCan);
            try { const r = lenh[k](); const o = dem[k] || (dem[k] = { ok: 0, tuchoi: 0 }); r === "" || r === undefined || r === true || r === null || r > 0 ? o.ok++ : o.tuchoi++; }
            catch (e) { bao("lệnh gây lỗi: " + k, e.message + " " + (e.stack || "").split("\n")[1]); }
          }
          try { if (ve && buoc % ve === 0) T().frame(1 / 30); else { T().step ? T().step(1) : g.step(1 / 30); } }
          catch (e) { const q = e.message + " | " + (e.stack || "").split("\n").slice(1, 4).join(" < "); q !== lastE && ((lastE = q), bao("bước mô phỏng gây lỗi", q)); }
          if (!ve) g.events.length = 0;
          if (buoc % 15 === 0) soat(0.5);
        }
        const L = g.mons.filter((m) => !m.den);
        so.push({ t: Math.round(g.time), dot: g.wave, quan: g.defs.length, quai: L.length, dan: g.shells.length, viec: g.works.length, khoang: g.pods.length });
        return { state: g.state, t: Math.round(g.time), dot: g.wave, quan: g.defs.length, quai: L.length };
      },
    };
  };
})();
