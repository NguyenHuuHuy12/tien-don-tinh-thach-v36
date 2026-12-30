/**
 * Lớp vẽ của bố cục RTS trên chiến trường và trên bản đồ: đường lệnh của quân đang chọn, hàng chờ, vùng thủ, kế hoạch lúc dừng, dấu đích vừa ra lệnh.
 * Chỉ vẽ tuyến của quân mình. Không vẽ và không suy ra đường đi sắp tới của quái.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* các lệnh đang hiệu lực của quân được chọn: [{q, L}] */
function rtsOrdOf(L) {
  let R = mt.rts,
    M = new Map();
  if (!R) return [];
  for (let d of L) {
    if (!d.rt) continue;
    let e = M.get(d.rt);
    if (!e) {
      let q = R.ord.find((o) => o.id === d.rt);
      if (!q) continue;
      M.set(d.rt, (e = { q, L: [] }));
    }
    e.L.push(d);
  }
  return [...M.values()];
}
/* chuỗi điểm của một lệnh và các lệnh nối sau nó */
function rtsChain(q) {
  let P = [],
    add = (o, i) => {
      let K = RTS_ORD[o.k],
        u = o.tgt && mt.rtsTgt(o.tgt),
        x = u ? u.x : o.x,
        z = u ? u.z : o.z;
      if (o.tgt && o.tgt.t === "m" && u && !u.den && !mt.canSee(u)) (x = o.x), (z = o.z);
      if (o.k === "patrol") return P.push({ k: o.k, pts: o.pts, x: o.pts[0][0], z: o.pts[0][1], col: K.col, i });
      x === void 0 || o.k === "mute" || P.push({ k: o.k, x, z, r: o.k === "zone" ? o.r : 0, col: K.col, i });
    };
  add(q, 0);
  (q.next || []).forEach((o, i) => add(o, i + 1));
  return P;
}
var rtsPt = (x, z) => vt.toScreen(x, vt.heightAt(Rc(x, 0, ue.w - 1), Rc(z, 0, ue.h - 1)) + 0.4, z);
function rtsLineTo(a, b, col, dash, w = 1.6) {
  Wt.beginPath();
  Wt.moveTo(a[0], a[1]);
  Wt.lineTo(b[0], b[1]);
  Wt.setLineDash(dash || []);
  Wt.strokeStyle = col;
  Wt.lineWidth = w;
  Wt.stroke();
  Wt.setLineDash([]);
}
function rtsArrow(a, b, col) {
  let l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (l < 26) return;
  let ux = (b[0] - a[0]) / l,
    uy = (b[1] - a[1]) / l,
    x = b[0] - ux * 10,
    y = b[1] - uy * 10;
  Wt.beginPath();
  Wt.moveTo(x, y);
  Wt.lineTo(x - ux * 9 - uy * 5, y - uy * 9 + ux * 5);
  Wt.lineTo(x - ux * 9 + uy * 5, y - uy * 9 - ux * 5);
  Wt.closePath();
  Wt.fillStyle = col;
  Wt.fill();
}
function rtsDot(p, col, txt) {
  Wt.beginPath();
  Wt.arc(p[0], p[1], txt ? 8 : 4, 0, Qh);
  Wt.fillStyle = txt ? "rgba(6,10,20,.88)" : col;
  Wt.fill();
  Wt.strokeStyle = col;
  Wt.lineWidth = 1.6;
  Wt.stroke();
  if (txt) {
    Wt.font = "700 10.5px BV, sans-serif";
    Wt.textAlign = "center";
    Wt.textBaseline = "middle";
    Wt.fillStyle = "#fff";
    Wt.fillText(txt, p[0], p[1] + 0.5);
    Wt.textBaseline = "alphabetic";
  }
}
/* vẽ một chuỗi lệnh từ tâm nhóm */
function rtsDrawChain(from, P, dash) {
  let a = from && rtsPt(from[0], from[1]);
  P.forEach((p) => {
    let b = rtsPt(p.x, p.z),
      d = dash || (p.i ? [6, 6] : null);
    a && (rtsLineTo(a, b, p.col + "aa", d), rtsArrow(a, b, p.col));
    if (p.pts) {
      let q = p.pts.map((v) => rtsPt(v[0], v[1]));
      q.forEach((v, i) => rtsLineTo(v, q[(i + 1) % q.length], p.col + "aa", [3, 5]));
      q.forEach((v, i) => rtsDot(v, p.col, String(i + 1)));
    } else if (p.r) pn(p.x, p.z, p.r, p.col + "cc", 1.6, p.col + "12", [8, 6]);
    p.k === "focus" || p.pts || rtsDot(b, p.col, p.i || p.n ? String(p.n || p.i + 1) : "");
    a = b;
  });
}
function rtsOver() {
  if (!RU.live) return;
  let now = performance.now(),
    L = Ne.size ? rtsSel() : [];
  if (L.length)
    for (let { q, L: A } of rtsOrdOf(L)) {
      if (q.k === "hold") continue;
      let n = 0,
        x = 0,
        z = 0;
      for (let d of A) (x += d.x), (z += d.z), n++;
      let P = rtsChain(q);
      /* ai tới nơi rồi thì không vẽ đường nữa, chỉ còn vòng thủ và các mốc nối sau */
      rtsDrawChain(At(P[0]?.x - x / n, P[0]?.z - z / n) > 12 && q.st !== "stay" ? [x / n, z / n] : null, P);
    }
  /* con đang bị dồn hỏa lực */
  if (mt.rts)
    for (let q of mt.rts.ord) {
      if (q.k !== "focus") continue;
      let m = mt.rtsTgt(q.tgt);
      m && (m.den || mt.canSee(m)) && !m.under && pn(m.x, m.z, m.r * 1.35 + 0.8, "rgba(255,93,122,.9)", 2, null, [10, 5]);
    }
  for (let m of RU.mk) {
    let t = (now - m.t) / 1e3;
    if (t > 2.2) continue;
    pn(m.x, m.z, 1.2 + (t % 0.7) * 5, m.col + (t < 1.5 ? "cc" : "66"), 2.2);
  }
  RU.mk = RU.mk.filter((m) => now - m.t < 6e3);
  /* điểm tập kết của nhà đang chọn */
  if (zn.size === 1) {
    let w = mt.works.find((o) => zn.has(o.id));
    w && w.rp && rtsDrawChain([w.x, w.z], [{ k: "move", x: w.rp[0], z: w.rp[1], col: "#7dffb0", i: 0 }], [5, 5]);
  }
  /* kế hoạch lúc dừng: số thứ tự, mũi tên, bóng nhà và khoang */
  PLAN.forEach((p, i) => {
    let c = p.c,
      n = i + 1;
    if (c.x === void 0 && !c.pts) return;
    if (c.t === "build") return pn(c.x, c.z, oe[c.type].r, "#ffd070", 2, "rgba(255,208,112,.16)", [6, 5]), rtsDot(rtsPt(c.x, c.z), "#ffd070", String(n));
    if (c.fn === "tgBuild") return rtsDot(rtsPt(c.x, c.z), "#ffd070", String(n));
    if (c.t) return pn(c.x, c.z, cmdR(c.t) || 4, "#ffb43a", 2, "rgba(255,180,58,.12)", [6, 5]), rtsDot(rtsPt(c.x, c.z), "#ffb43a", String(n));
    let A = mt.rtsUnits(c.ids);
    if (!A.length) return;
    let P = rtsChain({ ...c, next: [] }),
      /* lệnh nối hàng thì mũi tên bắt đầu từ đích của lệnh trước cùng nhóm */
      pre = c.q && PLAN.slice(0, i).reverse().find((q) => !q.c.t && q.c.x !== void 0 && q.c.ids.some((v) => c.ids.includes(v)));
    P[0] && ((P[0].n = n), rtsDrawChain(pre ? [pre.c.x, pre.c.z] : [A.reduce((s, d) => s + d.x, 0) / A.length, A.reduce((s, d) => s + d.z, 0) / A.length], P, [7, 5]));
  });
  /* đang ngắm */
  if (RU.aim && rd) {
    let [x, z] = vt.toGround(...Fs),
      a = RU.aim,
      K = a.k === "vao" ? { n: "Vào tổ này", col: "#ff9a5c", ic: "⚑" } : RTS_ORD[a.k] || { n: a.k === "line" ? "Tuyến phòng thủ" : "Điểm tập kết", col: "#9fd4ff", ic: "⌂" };
    if (a.k === "zone") pn(x, z, RTS_CFG.zoneR, K.col, 2, K.col + "18", [8, 6]);
    else pn(x, z, 2, K.col, 2);
    if (a.pts.length) {
      let q = a.pts.map((v) => rtsPt(v[0], v[1]));
      q.push([...Fs]);
      for (let i = 1; i < q.length; i++) rtsLineTo(q[i - 1], q[i], K.col, [5, 5]);
      a.pts.forEach((v, i) => rtsDot(q[i], K.col, String(i + 1)));
    }
    Mi(`${K.ic} ${K.n}`, Fs[0], Fs[1] - 18, K.col, 13);
  }
  Te === "tpl" && typeof tplDraw === "function" && tplDraw();
}
/* trên bản đồ nhỏ và bản đồ chiến thuật: đích của nhóm đang chọn, dấu đích vừa ra lệnh, kế hoạch */
function rtsMini(a, p, d, big, k) {
  if (!RU.live) return;
  let now = performance.now(),
    S = Ne;
  a.save();
  if (S.size) {
    a.fillStyle = "#fff";
    for (let u of mt.defs) if (S.has(u.id)) a.fillRect(p(u.x) - 1.5, d(u.z) - 1.5, 3, 3);
    for (let { q, L } of rtsOrdOf(rtsSel())) {
      if (q.k === "hold") continue;
      let P = rtsChain(q),
        x = L.reduce((s, u) => s + u.x, 0) / L.length,
        z = L.reduce((s, u) => s + u.z, 0) / L.length;
      a.lineWidth = big ? 1.8 : 1.2;
      let X = p(x),
        Y = d(z);
      for (let c of P) {
        a.strokeStyle = c.col;
        a.setLineDash(c.i ? [4, 4] : []);
        a.beginPath();
        a.moveTo(X, Y);
        X = p(c.x);
        Y = d(c.z);
        a.lineTo(X, Y);
        a.stroke();
        a.setLineDash([]);
        a.beginPath();
        a.arc(X, Y, c.r ? c.r * k : big ? 4 : 2.5, 0, Qh);
        a.stroke();
        if (c.pts) {
          a.beginPath();
          c.pts.forEach((v, i) => (i ? a.lineTo(p(v[0]), d(v[1])) : a.moveTo(p(v[0]), d(v[1]))));
          a.closePath();
          a.stroke();
        }
      }
    }
  }
  for (let m of RU.mk) {
    let t = (now - m.t) / 1e3;
    if (t > 6) continue;
    a.strokeStyle = m.col;
    a.lineWidth = 2;
    a.beginPath();
    a.arc(p(m.x), d(m.z), 3 + ((t * 9) % 9), 0, Qh);
    a.stroke();
    a.fillStyle = m.col;
    a.fillRect(p(m.x) - 1.5, d(m.z) - 1.5, 3, 3);
  }
  PLAN.forEach((q, i) => {
    let c = q.c;
    if (c.x === void 0) return;
    a.fillStyle = "#ffd070";
    a.font = "700 10px BV, sans-serif";
    a.textAlign = "center";
    a.fillText(String(i + 1), p(c.x), d(c.z) + 3);
  });
  if (RU.aim?.pts.length) {
    a.strokeStyle = "#9fd4ff";
    a.lineWidth = 1.8;
    a.beginPath();
    RU.aim.pts.forEach((v, i) => (i ? a.lineTo(p(v[0]), d(v[1])) : a.moveTo(p(v[0]), d(v[1]))));
    a.stroke();
    for (let v of RU.aim.pts) a.fillRect(p(v[0]) - 2.5, d(v[1]) - 2.5, 5, 5);
  }
  a.restore();
}
