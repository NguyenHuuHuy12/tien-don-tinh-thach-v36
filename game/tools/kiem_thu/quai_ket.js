/* Đo quái kẹt trên đường. CHỈ dùng để kiểm thử (quai_ket.py tiêm vào kiem_thu.html).
   Thả quái ra từ các ổ như lúc ra đợt, không có quân cản, căn cứ bất tử, rồi cho đi. Con nào còn muốn đi mà `cho` giây không
   nhích quá 3 ô thì tính là kẹt. Ghi loại, cỡ thân, chỗ kẹt, quanh nó có đông không, và nó có thoát ra được không. */
(() => {
  const H = Math.hypot;
  window.__KETDO = (seed, so, giay, cho = 8, loai = ["bo", "bo", "bo", "bo", "khuyen", "gai", "giap", "coc", "no", "cu"], theo = null, oDau = 0) => {
    let s = (seed * 7919 + 17) | 0;
    const R = () => ((s = (Math.imul(s, 1664525) + 1013904223) | 0), (s >>> 0) / 4294967296);
    Math.random = R;
    __td.setManual(true);
    __td.start(30);
    const g = __td.game, M = g.map;
    const dt = 1 / 30;
    g.seed = seed;
    for (let i = 0; i < 30; i++) g.step(1 / 30);
    g.events.length = 0;
    /* oDau > 0: dời căn cứ tới điểm đóng quân gần hoành độ đó nhất, để đo các đoạn sau của bản đồ; [x, z]: đúng chỗ đó */
    if (oDau) {
      const b = g.bases[0], q = Array.isArray(oDau) ? { x: oDau[0], z: oDau[1] } : (g.points.length > 2 ? g.points.slice() : [[54,300],[2208,328],[3092,292],[4024,300],[4920,304]].map(([x,z])=>({x,z}))).sort((a, c) => Math.abs(a.x - oDau) - Math.abs(c.x - oDau))[0];
      g.bases.length = 1;
      Object.assign(b, { x: q.x, z: q.z, state: "deployed", point: -1 });
      g.fields.clear();
      g.want.clear();
      g.fjob = null;
      for (let i = 0; i < 30; i++) g.step(dt);
    }
    const B = g.bases[0], N = g.data.nests.filter((n) => !n.boss && n.x < B.x + 1900 && n.x > B.x + 120), con = [];
    const lan = [];
    let thaLan = 0, ra = [];
    for (let k = 0, n = giay * 30; k < n; k++) {
      g.timeToWave = 1e6;
      g.bases.forEach((b) => (b.hp = b.max));
      g.defs.forEach((d) => (d.hp = 0));
      /* thả đều trong nửa đầu, mỗi lần vài con để không thành đám kẹt nhau */
      if (k < n * 0.5 && thaLan < so && k % 3 === 0) {
        const o = N[(R() * N.length) | 0], t = loai[(R() * loai.length) | 0], ht = R() < 0.5;
        const m = g.spawnMon(t, o.x - (ht ? 12 : 1) - R() * 18, o.z + (R() - 0.5) * (ht ? 24 : 14), 0);
        m && m.id && (con.push(m), (m.__s = [m.x, m.z]), thaLan++);
      }
      g.step(dt);
      g.events.length = 0;
      const t = g.time;
      for (const m of con) {
        if (m.hp <= 0 || m.__xong) continue;
        /* tới nơi thì bỏ ra ngoài: căn cứ bất tử, để chúng dồn lại thành đám đông thì con tới sau phải đứng chờ, không phải kẹt đường */
        if (H(m.x - B.x, m.z - B.z) < 80) { m.__xong = 1; m.hp = 0; continue; }
        const q = m.__q || (m.__q = [m.x, m.z, t]);
        if (theo && theo.x !== undefined && m.__s[0] === theo.x && m.__s[1] === theo.z && t > theo.tu && t < theo.den) lan.push([+t.toFixed(2), +m.x.toFixed(3), +m.z.toFixed(3), +(m.hx ?? 0).toFixed(2), +(m.hz ?? 0).toFixed(2), m.v, +(m.squeeze || 0).toFixed(2), +(m.jit || 0).toFixed(2), m.lnV ? 1 : 0, m.skX ? +m.skX.toFixed(1) : 0, m.skZ ? +m.skZ.toFixed(1) : 0, m.tu ? 1 : 0]);
        if (m.attacking || m.hold || m.cast || m.atk > 0 || m.leap || H(m.x - q[0], m.z - q[1]) > 3) { m.__k && (m.__k.ra = +(t - m.__k.t).toFixed(1), (m.__k = null)); m.__q = [m.x, m.z, t]; continue; }
        if (t - q[2] > cho && !m.__k) {
          let dong = 0;
          for (const o of g.mons) o !== m && o.hp > 0 && H(o.x - m.x, o.z - m.z) < 7 && dong++;
          const co = (c) => [0, 1].map((v) => { const f = g.fields.get(m.tb * 100 + c * 10 + v); return f ? (M.has(f.f, m.x, m.z) ? 1 : 0) : "-"; }).join("");
          m.__k = { t: +t.toFixed(1), loai: m.type, cls: m.cls, x: +m.x.toFixed(2), z: +m.z.toFixed(2), sinh: m.__s, ok: [0, 1, 2, 3, 4].map((c) => (M.ok(m.x, m.z, c) ? 1 : 0)).join(""), bang: co(m.cls), bang0: co(0), dong, ord: m.ord ? m.ord.verb || 1 : 0, v: m.v, sq: +(m.squeeze || 0).toFixed(1), ra: null };
          ra.push(m.__k);
        }
      }
    }
    const song = con.filter((m) => m.hp > 0), toi = con.filter((m) => m.__xong).length;
    return { can: [Math.round(B.x), Math.round(B.z)], tha: con.length, toi, chet: con.length - song.length - toi, conLai: song.length, ra, lan,
      luoi: ra.slice(0, 40).map((q) => { const L = []; for (let z = -7; z <= 7; z++) { let r = ""; for (let x = -16; x <= 16; x++) r += x || z ? (M.ok(q.x + x, q.z + z, q.cls) ? "." : M.ok(q.x + x, q.z + z, 0) ? "," : "#") : "@"; L.push(r); } return L; }) };
  };
})();
