/* Kịch bản đo hiệu năng và thử tải. CHỈ dùng để kiểm thử: được tiêm vào trang bằng Playwright (hieu_nang.py),
   không nằm trong js/game.js nên người chơi không gọi được.
   Cách đo:
   - "khung hình" = đúng hàm một khung của game (bước mô phỏng + hiệu ứng + vẽ + giao diện chồng), gọi đều 1/60 giây.
   - Lệnh vẽ WebGL được thay bằng lệnh rỗng khi đo thời gian CPU, vì máy đo không có card đồ họa: phần chờ kết xuất phần mềm không lẫn vào.
   - Số lần vẽ và số tam giác lấy từ bộ đếm của Three.js (cộng mọi lượt vẽ trong khung). */
(() => {
  const K = (window.__KT = {});
  /* số ngẫu nhiên cố định để hai bản được đo cùng một trận */
  let seed = 20261223;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0), (seed >>> 0) / 4294967296);
  K.reseed = (s) => (seed = s);
  Math.random = rnd;
  const T = () => __td, H = Math.hypot;
  const MONS = ["bo", "bo", "bo", "bo", "bo", "bo", "khuyen", "khuyen", "khuyen", "giap", "gai", "no", "no", "doi", "coc", "te", "bo", "bo", "khuyen", "bo"];
  const UNITS = ["xa_thu", "xa_thu", "xa_thu", "ban_tia", "ong_phong", "xe_tang", "xa_thu", "xe_tang", "phun_lua", "phao_thu", "xa_thu", "xe_tang", "phao", "phong_khong", "xa_thu", "ong_phong", "ten_lua", "xe_tang", "ban_tia", "xa_thu"];
  K.C = [260, 300];
  /* căn cứ mà đàn quái nhắm tới: bản cũ là căn cứ giữa trong ba cái, bản mới chỉ có một Siêu Căn Cứ */
  K.nha = (g) => (g.bases.length > 1 ? 1 : 0);
  /* mở trận trống: căn cứ đã đáp, không có đợt tự ra. Bản mới có sẵn 9 thợ mỏ như trận Thử thách thật */
  K.fresh = (opt = {}) => {
    seed = 20261223;
    T().start(10);
    const g = T().game, v = T().view;
    g.seed !== undefined && (g.seed = 4242);
    g.timeToWave = 1e12;
    g.sup && (g.mnOn = !0);
    g.sandbox = { god: !0 };
    v.draw = () => {};
    for (let i = 0; i < 30 * 13; i++) g.step(1 / 30);
    delete v.draw;
    g.events.length = 0;
    g.mons = opt.den ? g.mons : g.mons.filter((m) => m.den && H(m.x - K.C[0], m.z - K.C[1]) > 900);
    v.cx = K.C[0]; v.cz = K.C[1]; v.zoom = opt.zoom || 4.6;
    v.lodMode = "auto";
    /* bản cũ tự đổi số quái 3D theo FPS (16–140): đo ở mức cao nhất của nó cho công bằng về hình */
    v.budget === 60 && (v.budget = 140);
    return g;
  };
  /* đội hình quân: các hàng cách nhau 7 ô, mặt về phía đông */
  K.army = (g, n, types = UNITS, x0 = K.C[0] - 55, z0 = K.C[1], rows = 20) => {
    const L = [];
    for (let i = 0; i < n; i++) {
      const d = g.spawnDef(types[i % types.length], x0 - Math.floor(i / rows) * 8 + rnd() * 2, z0 + ((i % rows) - (rows - 1) / 2) * 9 + rnd() * 2);
      d && ((d.born = -9), L.push(d));
    }
    return L;
  };
  K.swarm = (g, n, types = MONS, x0 = K.C[0] + 70, z0 = K.C[1], w = 130, h = 300) => {
    const L = [];
    for (let i = 0; i < n; i++) {
      const m = g.spawnMon(types[i % types.length], x0 + rnd() * w, z0 + (rnd() - 0.5) * h, K.nha(g), 1, 1);
      m && ((m.see = 160), L.push(m));
    }
    return L;
  };
  /* giữ quân số: chết bao nhiêu bù bấy nhiêu mỗi nửa giây, để tải không giảm dần trong lúc đo */
  K.keep = (g, nd, nm, o = {}) => {
    const d = nd - g.defs.length, m = nm - g.mons.filter((q) => !q.den).length;
    d > 0 && K.army(g, d, o.units);
    m > 0 && K.swarm(g, m, o.mons, o.x0, o.z0, o.w, o.h);
  };
  /* bọc hàm để cộng dồn thời gian */
  K.tm = {};
  const wrap = (obj, name, key) => {
    const f = obj[name];
    if (!f || f.__kt) return;
    const w = function (...a) {
      const s = K.tm[key] || (K.tm[key] = { t: 0, n: 0, d: 0 });
      if (s.d) return f.apply(this, a);
      s.d = 1;
      const t0 = performance.now();
      try { return f.apply(this, a); } finally { s.t += performance.now() - t0; s.n++; s.d = 0; }
    };
    w.__kt = 1;
    obj[name] = w;
  };
  K.hook = () => {
    const g = T().game, P = Object.getPrototypeOf(g), M = Object.getPrototypeOf(g.map), V = Object.getPrototypeOf(T().view);
    for (const k of ["step", "stepMons", "stepDefs", "separate", "stepShells", "cull", "stepFields", "stepSight", "pickPrey", "stepLegionWorld", "stepWorks"]) wrap(P, k, k);
    wrap(M, "flow", "tim_duong");
    wrap(V, "draw", "draw");
  };
  /* thay các lệnh đẩy việc sang card đồ họa bằng lệnh rỗng: chỉ còn chi phí CPU của game. Vẫn đếm số byte game định gửi mỗi khung */
  K.up = { buf: 0, nbuf: 0, tex: 0 };
  const bytes = (a, off, len) => (!a ? 0 : len ? len * (a.BYTES_PER_ELEMENT || 1) : (a.byteLength || 0) - (off || 0) * (a.BYTES_PER_ELEMENT || 1));
  K.nullGL = (on) => {
    const gl = T().view.renderer.getContext(), no = () => {};
    for (const k of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced", "drawRangeElements", "clear", "clearBufferfv", "clearBufferfi", "blitFramebuffer", "generateMipmap", "invalidateFramebuffer"]) on ? (gl[k] = no) : delete gl[k];
    if (on) {
      gl.bufferSubData = (t, o, a, so, len) => { K.up.buf += bytes(a, so, len); K.up.nbuf++; };
      gl.texSubImage2D = (...q) => { const b = q.find((z) => ArrayBuffer.isView(z)); K.up.tex += b ? Math.min(b.byteLength, q[4] * q[5] * (q[7] === 0x1406 ? 16 : q[7] === 0x140b ? 8 : 4)) : 0; };
    } else { delete gl.bufferSubData; delete gl.texSubImage2D; }
  };
  const pct = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];
  /* chạy n khung, trả về số liệu. each(f, g) gọi trước mỗi khung */
  K.measure = (n, each, warm = 40) => {
    const g = T().game, v = T().view, inf = v.renderer.info;
    for (let i = 0; i < warm; i++) { each && each(-1, g); T().frame(1 / 60); }
    K.tm = {};
    K.up = { buf: 0, nbuf: 0, tex: 0 };
    inf.autoReset = !1;
    const fr = [], st = [], dr = [], calls = [], tris = [], slow = [];
    const cal0 = K.calib();
    let ps = 0, pd = 0;
    const r2 = (x) => Math.round(x * 100) / 100;
    for (let f = 0; f < n; f++) {
      each && each(f, g);
      inf.reset();
      const p0 = inf.programs ? inf.programs.length : 0, g0 = inf.memory.geometries, x0 = inf.memory.textures;
      const t0 = performance.now();
      T().frame(1 / 60);
      fr.push(performance.now() - t0);
      const s = K.tm.step ? K.tm.step.t : 0, d = K.tm.draw ? K.tm.draw.t : 0;
      s > ps && st.push(s - ps);
      dr.push(d - pd);
      fr[f] > 80 && slow.length < 12 && slow.push({ khung: f, ms: r2(fr[f]), buoc: r2(s - ps), ve: r2(d - pd), shader_moi: (inf.programs ? inf.programs.length : 0) - p0, geo_moi: inf.memory.geometries - g0, tex_moi: inf.memory.textures - x0 });
      ps = s; pd = d;
      calls.push(inf.render.calls); tris.push(inf.render.triangles);
    }
    inf.autoReset = !0;
    const so = [...fr].sort((a, b) => a - b), av = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1), ss = [...st].sort((a, b) => a - b), sd = [...dr].sort((a, b) => a - b), w1 = so.slice(-Math.max(1, Math.round(so.length * 0.01)));
    const nst = K.tm.step ? K.tm.step.n : 1, by = {};
    for (const k in K.tm) k !== "step" && k !== "draw" && (by[k] = r2(K.tm[k].t / nst));
    return {
      khung: n, chuan_ms: r2((cal0 + K.calib()) / 2), tb: r2(av(fr)), p95: r2(pct(so, 0.95)), max: r2(so[so.length - 1]), fps_tb: r2(1000 / av(fr)), fps_thap: r2(1000 / so[so.length - 1]), fps_1: r2(1000 / av(w1)),
      buoc_tb: r2(av(st)), buoc_p95: r2(pct(ss, 0.95)), buoc_max: r2(ss[ss.length - 1] || 0), ve_tb: r2(av(dr)), ve_p95: r2(pct(sd, 0.95)), theo_ham_moi_buoc: by,
      gui_dem_MB: r2(K.up.buf / n / 1048576), so_lan_gui: Math.round(K.up.nbuf / n), gui_anh_MB: r2(K.up.tex / n / 1048576),
      lan_ve: Math.round(av(calls)), tam_giac: Math.round(av(tris)), quan: g.defs.length, quai: g.mons.filter((m) => !m.den).length, dan: g.shells.length,
      heap_MB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, geo: inf.memory.geometries, tex: inf.memory.textures, khung_cham: slow,
    };
  };
  const base = (g) => { for (const b of g.bases) b.hp = b.max; };
  const fight = (nd, nm, o = {}) => () => {
    const g = K.fresh(o);
    g.sandbox = { god: !0 };
    K.army(g, nd, o.units); K.swarm(g, nm, o.mons, o.x0, o.z0, o.w, o.h);
    return (f, g) => { base(g); f % 30 === 0 && K.keep(g, nd, nm, o); };
  };
  const big = (g, t, x, z) => { const d = g.spawnDef(t, x, z); d && ((d.born = -9), (d.hp = d.max = d.max * 40)); return d; };
  const boss = (g, t, x, z) => { const m = g.spawnMon(t, x, z, K.nha(g), 40, 1); m && (m.see = 300); return m; };
  K.tests = {
    T01: ["50 quân và 100 quái", fight(50, 100)],
    T02: ["100 quân và 300 quái", fight(100, 300)],
    T03: ["200 quân và 500 quái", fight(200, 500)],
    T04: ["200 quân và 1.000 quái", fight(200, 1000)],
    T17: ["320 quân và 1.000 quái", fight(320, 1000)],
    T05: ["200 quân và 2.000 quái", fight(200, 2000, { w: 220, h: 420 })],
    T06: ["4 Boss cùng lúc", () => {
      const g = K.fresh(); K.army(g, 150); K.swarm(g, 200);
      ["b01", "b02", "b03", "b04"].forEach((t, i) => boss(g, t, K.C[0] + 60 + i * 12, K.C[1] - 90 + i * 60));
      return (f, g) => { base(g); f % 30 === 0 && K.keep(g, 150, 204); };
    }],
    T07: ["Titan T35 và T36 cùng chiến đấu", () => {
      const g = K.fresh(); big(g, "titan", K.C[0] - 25, K.C[1] - 35); big(g, "titan36", K.C[0] - 25, K.C[1] + 35); K.army(g, 60); K.swarm(g, 400);
      return (f, g) => { base(g); f % 30 === 0 && K.keep(g, 62, 400); };
    }],
    T08: ["60 pháo đồng loạt khai hỏa", () => {
      const g = K.fresh({ zoom: 4 }); K.army(g, 60, ["phao"], K.C[0] - 70, K.C[1], 15); K.army(g, 40, ["xa_thu", "xe_tang"]); K.swarm(g, 400);
      for (const d of g.defs) d.type === "phao" && ((d.setup = 1), (d.cd = 0));
      return (f, g) => { base(g); f % 30 === 0 && K.keep(g, 100, 400, { units: ["phao", "xa_thu"] }); };
    }],
    T09: ["60 xe tên lửa và hiệu ứng nổ", () => {
      const g = K.fresh({ zoom: 4 }); K.army(g, 60, ["ten_lua"], K.C[0] - 70, K.C[1], 15); K.army(g, 40, ["xa_thu", "ong_phong"]); K.swarm(g, 500);
      for (const d of g.defs) d.type === "ten_lua" && (d.cd = 0);
      return (f, g) => { base(g); f % 30 === 0 && K.keep(g, 100, 500, { units: ["ten_lua", "xa_thu"] }); };
    }],
    T10: ["Không quân đánh quái bay", () => {
      const g = K.fresh({ zoom: 4 }); K.army(g, 14, ["typhon", "zephyr"], K.C[0] - 40, K.C[1], 5); K.army(g, 30, ["phong_khong", "xa_thu"]); const F = ["phun_axit", "vuong_duc", "mau_bao_tu", "doi", "doi"]; K.swarm(g, 120, F);
      return (f, g) => { base(g); f % 30 === 0 && K.keep(g, 44, 120, { mons: F, units: ["typhon", "phong_khong", "zephyr", "xa_thu"] }); };
    }],
    T11: ["600 quái dồn qua khe hẹp rồi tỏa ra", () => {
      const o = { x0: 560, z0: 300, w: 120, h: 420 }; const g = K.fresh({ zoom: 3 }); T().view.cx = 470; K.army(g, 60); K.swarm(g, 600, MONS, o.x0, o.z0, o.w, o.h); for (const m of g.mons) m.see = 60;
      return (f, g) => { base(g); f % 30 === 0 && K.keep(g, 60, 600, o); };
    }],
    T12: ["8 chỉ huy bầy đàn và 600 quái", () => {
      const g = K.fresh(); K.army(g, 150); K.swarm(g, 600);
      for (let i = 0; i < 8; i++) boss(g, ["s04", "s05", "s06", "s07"][i % 4], K.C[0] + 80 + (i % 2) * 20, K.C[1] - 120 + i * 34);
      return (f, g) => { base(g); f % 30 === 0 && K.keep(g, 150, 608); };
    }],
    T13: ["Thiên tai kết hợp giao tranh lớn", () => {
      const g = K.fresh(); K.army(g, 200); K.swarm(g, 800);
      let i = 1;
      return (f, g) => { base(g); f % 30 === 0 && K.keep(g, 200, 800); f % 60 === 0 && K.wx(g, i++); };
    }],
    T14: ["Phóng to thu nhỏ và kéo camera liên tục", () => {
      const g = K.fresh(); K.army(g, 100); K.swarm(g, 300);
      return (f, g) => { base(g); const v = T().view, a = f / 40; v.zoom = 3 + 9 * (0.5 + 0.5 * Math.sin(a * 2.1)); v.cx = K.C[0] + Math.sin(a) * 160; v.cz = K.C[1] + Math.cos(a * 1.3) * 90; f % 30 === 0 && K.keep(g, 100, 300); };
    }],
    T16: ["Toàn bộ cơ chế cùng lúc", () => {
      const g = K.fresh(); big(g, "titan", K.C[0] - 25, K.C[1] - 35); big(g, "titan36", K.C[0] - 25, K.C[1] + 35); K.army(g, 10, ["typhon", "zephyr"], K.C[0] - 40, K.C[1], 5); K.army(g, 180);
      K.swarm(g, 1200); K.swarm(g, 60, ["phun_axit", "vuong_duc", "mau_bao_tu"]); ["b01", "b02", "b03", "b04"].forEach((t, i) => boss(g, t, K.C[0] + 60 + i * 12, K.C[1] - 90 + i * 60));
      for (let i = 0; i < 4; i++) boss(g, ["s04", "s05", "s06", "s07"][i], K.C[0] + 90, K.C[1] - 90 + i * 55);
      let i = 0;
      return (f, g) => { base(g); f % 30 === 0 && K.keep(g, 192, 1270); if (f % 120 === 0) { K.wx(g, i++); g.strike.charges = 3; g.strikeAt(K.C[0] + 130, K.C[1] + ((i % 3) - 1) * 70); } };
    }],
  };
  /* thước đo tốc độ máy lúc đang đo (máy ảo có lúc nhanh lúc chậm): thời gian làm một khối việc cố định, lấy trung vị 7 lần */
  K.calib = () => {
    const A = K._ca || (K._ca = new Float64Array(262144)), r = [];
    for (let k = 0; k < 7; k++) {
      const t = performance.now(); let s = 1, q = 7;
      for (let i = 0; i < 700000; i++) { q = (Math.imul(q, 1103515245) + 12345) & 262143; s = Math.sqrt(A[q] * A[q] + s * 0.5 + (i & 7)); A[q] = s; }
      r.push(performance.now() - t);
    }
    return r.sort((a, b) => a - b)[3];
  };
  /* TEST 15: chơi lại nhiều trận, ghi bộ nhớ sau mỗi trận (đã ép dọn rác) */
  K.leak = (rounds, n) => {
    const out = [];
    for (let k = 0; k < rounds; k++) {
      const each = K.tests.T02[1](), r = K.measure(n, each, 20), v = T().view, inf = v.renderer.info;
      window.gc && gc();
      out.push({ tran: k + 1, khung_tb: r.tb, heap_MB: Math.round(performance.memory.usedJSHeapSize / 1048576), geo: inf.memory.geometries, tex: inf.memory.textures, shader: inf.programs.length, gpu_MB: K.gpu().tong, xac: v.corpses ? v.corpses.length : 0 });
    }
    return out;
  };
  /* bộ nhớ card đồ họa: cộng theo lệnh cấp phát (window.__GM do hieu_nang.py cài trước khi trang chạy) */
  K.gpu = () => {
    const G = window.__GM, sum = (m) => { let t = 0; for (const v of m.values()) t += typeof v === "number" ? v : Object.values(v).reduce((a, b) => a + b, 0); return t; };
    if (!G) return { tong: 0 };
    const a = sum(G.tex), b = sum(G.buf), c = sum(G.rb), M = (x) => Math.round(x / 1048576);
    return { anh: M(a), dem: M(b), dich_ve_MSAA: M(c), tong: M(a + b + c) };
  };
  /* bật lần lượt 8 loại thời tiết có trong game (bỏ qua thời gian báo trước) */
  K.wx = (g, i) => {
    const W = g.weather;
    if (!W) return;
    W.k || (W.k = 1);
    W.start("W0" + ((i % 8) + 1));
    W.activate();
  };
})();
