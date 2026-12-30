/**
 * Bản đồ nhỏ, bản đồ toàn cảnh, lớp vẽ chồng (overlay), xử lý sự kiện trận.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var aa = null;
var Ym = 0;
function PE(s, t, e, n) {
  if (!mt.needSight || !mt.sightStamp) return;
  let i = mt.sightW,
    r = mt.sightGrid.length / i,
    o = performance.now();
  if (
    (aa || ((aa = document.createElement("canvas")), (aa.width = i), (aa.height = r)), o - Ym > 450)
  ) {
    Ym = o;
    let a = aa.getContext("2d"),
      c = a.createImageData(i, r),
      l = c.data;
    for (let u = 0; u < i * r; u++)
      ((l[u * 4] = 5),
        (l[u * 4 + 1] = 7),
        (l[u * 4 + 2] = 14),
        (l[u * 4 + 3] = mt.sightGrid[u] === mt.sightStamp ? 0 : mt.seenEver[u] ? 70 : 165));
    a.putImageData(c, 0, 0);
  }
  s.drawImage(aa, t, 0, i * 6 * e, r * 6 * n);
}
function hd() {
  atlas30.locate();
  rtsSize();
  ((od = M5()), Zy(la, od, !1), Lr.hidden || (RU.live ? (tmBar(), tmDraw()) : Zy($m, atlas30.range(), !0)));
}
function Zy(s, [t, e], n) {
  let i = s.clientWidth,
    r = s.clientHeight;
  if (!i || !r) return;
  let o = Math.min(2, devicePixelRatio || 1),
    a = s.getContext("2d");
  ((s.width !== Math.round(i * o) || s.height !== Math.round(r * o)) &&
    ((s.width = Math.round(i * o)), (s.height = Math.round(r * o))),
    a.setTransform(o, 0, 0, o, 0, 0));
  let c = i / (e - t),
    l = r / ue.h,
    u = n && i > 700 ? 1.5 : 1,
    h = ((performance.now() / 250) | 0) % 2,
    p = (v) => (v - t) * c,
    d = (v) => v * l,
    f = ha.width / ue.w;
  (a.drawImage(ha, t * f, 0, (e - t) * f, ha.height, 0, 0, i, r),
    PE(a, p(0), c, l),
    ue.zones && (atlas30.paint(a, t, e, i, r, n), IE(a, p, i, r, n)));
  let x = (v, R, S, E) => {
      ((a.fillStyle = E), a.fillRect(p(v) - (S * u) / 2, d(R) - (S * u) / 2, S * u, S * u));
    },
    g = (v, R, S, E) => {
      let V = p(v),
        M = d(R),
        et = S * u;
      ((a.fillStyle = E),
        a.beginPath(),
        a.moveTo(V, M - et),
        a.lineTo(V + et, M),
        a.lineTo(V, M + et),
        a.lineTo(V - et, M),
        a.closePath(),
        a.fill());
    };
  let aimed = new Set(mt.camp ? [] : mt.goals.filter((g) => g.m > 0).map((g) => g.mine));
  for (let v of mt.caches) (!mt.needSight || mt.explored(v.x, v.z)) && x(v.x, v.z, 2.5, "#8fe8ff");
  if (Pr && !ue.zones) {
    ((a.font = `700 ${n ? 11 : 8}px BV, sans-serif`),
      (a.textAlign = "center"),
      (a.lineWidth = 2.5),
      (a.strokeStyle = "#05070e"));
    for (let v of ue.marks)
      v.kind === "R" ||
        v.kind === "B" ||
        (a.strokeText(v.id, p(v.x), d(v.z) + 3),
        (a.fillStyle = sd[v.kind]),
        a.fillText(v.id, p(v.x), d(v.z) + 3));
  }
  if (mt.queue.length) {
    a.fillStyle = `rgba(255,60,120,${0.45 + 0.4 * Math.sin(performance.now() / 160)})`;
    for (let v of ue.nests)
      (a.beginPath(),
        a.arc(p(Math.min(ue.w - 3, v.x)), d(v.z), (v.boss ? 2.8 : 1.5) * u, 0, Qh),
        a.fill());
  }
  for (let v of mt.mons)
    v.den || (mt.needSight && !v.seen) || x(v.x, v.z, Nt[v.type].big ? 3.5 : 2, "#ff3d7a");
  for (let v of mt.mons)
    v.den &&
      (!mt.needSight || v.known) &&
      (g(v.x, v.z, 4.2, "#fff"), g(v.x, v.z, 3, h ? "#ff2a7a" : "#b040ff"));
  for (let v of mt.defs) x(v.x, v.z, v.r > 5 ? 3 : 2.2, mt.dd && v.pl >= 0 && v.pl !== DD_ME ? DD_CFG.mau[v.pl] : "#5fe8ff");
  for (let v of mt.stored) v.sealed && g(v.x, v.z, 2.6, Oe.has(v.id) ? "#fff" : "#7dffb0");
  for (let v of mt.zones)
    ((a.fillStyle = "rgba(130,255,70,.35)"),
      a.beginPath(),
      a.ellipse(p(v.x), d(v.z), v.r * c, v.r * l, 0, 0, Qh),
      a.fill());
  for (let v of mt.works) x(v.x, v.z, 3.2, "#ffd070");
  tgMini(a, p, d, n);
  /* mỏ vẽ sau quân và quái để không bị che */
  if (!n || atlas30.shows("M")) for (let v of mt.mines) v.relic || mineMark(a, p(v.x), d(v.z), v, n && i > 700, aimed.has(v));
  for (let v of mt.bases) x(v.x, v.z, v.alarm > 0 ? 7 : 5, v.alarm > 0 && h ? "#ff2a4a" : v.color);
  (a.save(), a.translate(-t * c, 0), hn.drawMini(a, c, h, l), a.restore());
  if (n) for (let v of mt.bases) Mi(v.name, p(v.x) + 22, d(v.z) + 4, v.color, 11, a);
  mt.camp && campMini(a, p, d, n);
  rtsMini(a, p, d, n, c);
  RU.live && frMini(a, p, d, n);
  KB.on && puVeNho(a, p, d);
  let [m, y, b, w] = vt.bounds(0),
    k = Math.max(8, (y - m) * c),
    _ = p((m + y) / 2) - k / 2;
  (_ + k < 2
    ? el(a, 3, r - 9, "◀ đang xem", "#ffd60a", "left")
    : _ > i - 2
      ? el(a, i - 3, r - 9, "đang xem ▶", "#ffd60a", "right")
      : ((a.strokeStyle = "rgba(255,214,10,.95)"),
        (a.lineWidth = 1.5),
        a.beginPath(),
        vt.viewQuad().forEach(([qx, qz], qi) => (qi ? a.lineTo(p(qx), Math.max(1, Math.min(r - 1, d(qz)))) : a.moveTo(p(qx), Math.max(1, Math.min(r - 1, d(qz)))))),
        a.closePath(),
        a.stroke()),
    !n && e - t < ue.w && LE(a, t, e, i, r, h));
}
function LE(s, t, e, n, i, r) {
  let o = 0,
    a = 0;
  for (let h of mt.mons) h.den || (mt.needSight && !h.seen) || (h.x < t ? o++ : h.x >= e && a++);
  (o && el(s, 3, i / 2, `◀ ${o} quái`, "#ff5c8d", "left"),
    a && el(s, n - 3, i / 2, `${a} quái ▶`, "#ff5c8d", "right"));
  let l = 0,
    u = 0;
  for (let h of mt.bases) {
    if (h.x >= t && h.x < e) continue;
    let p = h.x < t,
      d = p ? l++ : u++;
    ((s.fillStyle = h.alarm > 0 && r ? "#ff2a4a" : h.color),
      s.fillRect(p ? 3 + d * 9 : n - 10 - d * 9, 15, 7, 7));
  }
}
function el(s, t, e, n, i, r) {
  ((s.font = "700 9px BV, sans-serif"), (s.textAlign = r));
  let o = s.measureText(n).width;
  ((s.fillStyle = "rgba(5,7,14,.82)"),
    s.fillRect(r === "left" ? t - 2 : t - o - 2, e - 7, o + 4, 13),
    (s.fillStyle = i),
    (s.textBaseline = "middle"),
    s.fillText(n, t, e),
    (s.textBaseline = "alphabetic"));
}
function IE(s, t, e, n, i) {
  /* chiến trường chỉ có một khu: tên khu đã ghi ở tiêu đề bản đồ nhỏ */
  if ((mt.camp || fieldSpan()) && !i) return;
  ((s.font = `700 ${i ? 13 : 9.5}px BV, sans-serif`),
    (s.textAlign = "center"),
    (s.lineWidth = 3),
    (s.strokeStyle = "#05070e"),
    ue.zones.forEach((r, o) => {
      let a = Math.max(0, t(r.x0)),
        c = Math.min(e, t(r.x1));
      if (c - a < 14) return;
      o &&
        t(r.x0) > 1 &&
        ((s.fillStyle = "rgba(220,230,255,.45)"), s.fillRect(t(r.x0) - 0.5, 0, 1, n));
      let h = `${o ? o + " · " : ""}${r.name}`;
      s.measureText(h).width > c - a - 6 && (h = o ? String(o) : "Nhà");
      let p = (a + c) / 2,
        d = i ? 16 : 10;
      (s.strokeText(h, p, d), (s.fillStyle = "#e6edff"), s.fillText(h, p, d));
    }));
}
/* đường tròn bán kính e nằm trên mặt đất quanh (s, t). Phối cảnh: vòng lớn chiếu từng điểm (phần xa nhỏ lại), bỏ phần ở sau camera */
function ringPath(s, t, e, g = Wt) {
  let y = vt.heightAt(s, t) + 0.3,
    [a, c, q] = vt.toScreenK(s, y, t),
    R = e * vt.zoom * q;
  /* vòng dưới chân quân (nhỏ) nằm theo mặt dốc; vòng tầm bắn, vùng lệnh (lớn) giữ phẳng để đọc đúng bán kính */
  if (e <= 40) {
    let k = Math.min(e, 7),
      h = (x, z) => vt.heightAt(x, z),
      dx = (h(s + k, t) - h(s - k, t)) / (2 * k),
      dz = (h(s, t + k) - h(s, t - k)) / (2 * k),
      m = Math.hypot(dx, dz);
    if (m > 0.06) {
      m > 0.8 && ((dx *= 0.8 / m), (dz *= 0.8 / m));
      let A = vt.toScreen(s + e, y + dx * e, t),
        B = vt.toScreen(s, y + dz * e, t + e);
      for (let i = 0; i <= 28; i++) {
        let f = (i / 28) * Qh,
          C = Math.cos(f),
          S = Math.sin(f),
          X = a + (A[0] - a) * C + (B[0] - a) * S,
          Y = c + (A[1] - c) * C + (B[1] - c) * S;
        i ? g.lineTo(X, Y) : g.moveTo(X, Y);
      }
      return;
    }
  }
  if (!GOC.on || R < 26) return g.ellipse(a, c, R, R * $e, 0, 0, Qh);
  let n = Math.min(96, Math.max(28, (R / 5) | 0)),
    on = !1;
  for (let i = 0; i <= n; i++) {
    let f = (i / n) * Qh,
      p = vt.toScreen(s + Math.sin(f) * e, y, t + Math.cos(f) * e);
    p[2] > 6 ? (on = !1) : on ? g.lineTo(p[0], p[1]) : (g.moveTo(p[0], p[1]), (on = !0));
  }
}
function pn(s, t, e, n, i = 2, r = null, o = null) {
  (Wt.beginPath(),
    ringPath(s, t, e),
    r && ((Wt.fillStyle = r), Wt.fill()),
    Wt.setLineDash(o || []),
    (Wt.strokeStyle = n),
    (Wt.lineWidth = i),
    Wt.stroke(),
    Wt.setLineDash([]));
}
/* máy bay: vòng chọn ôm theo thân (dài theo chiều thân) và thanh máu nằm ở đúng độ cao của nó, có dây chỉ xuống chỗ nó đang ở trên mặt đất */
function acMark(n, g, sel, zoom) {
  let B = acBody(n.type),
    R = Math.max(B.hx, B.hz),
    y = g + (n.alt || 0);
  if (sel) {
    let c = Math.cos(n.yaw),
      s = Math.sin(n.yaw),
      a = B.hx * 1.1 + 3,
      b = B.hz * 1.1 + 3,
      [cx, cy] = vt.toScreen(n.x, y, n.z),
      [gx, gy] = vt.toScreen(n.x, g + 0.3, n.z);
    Wt.beginPath();
    for (let k = 0; k <= 36; k++) {
      let u = Math.cos((k / 36) * Qh) * a,
        v = Math.sin((k / 36) * Qh) * b,
        [px, py] = vt.toScreen(n.x + u * c + v * s, y, n.z + v * c - u * s);
      k ? Wt.lineTo(px, py) : Wt.moveTo(px, py);
    }
    Wt.strokeStyle = "#7dffb0";
    Wt.lineWidth = 2;
    Wt.stroke();
    Wt.beginPath();
    Wt.setLineDash([3, 5]);
    Wt.moveTo(cx, cy);
    Wt.lineTo(gx, gy);
    Wt.strokeStyle = "rgba(125,255,176,.45)";
    Wt.lineWidth = 1.2;
    Wt.stroke();
    Wt.setLineDash([]);
    pn(n.x, n.z, 2.2, "rgba(125,255,176,.7)", 1.5);
    Ne.size < 4 && pn(n.x, n.z, mt.rangeOf(n) + n.r, "rgba(125,255,176,.22)", 1, null, [4, 7]);
    n.acDest && pn(n.acDest[0], n.acDest[1], 3, "rgba(125,255,176,.6)", 1.5);
  }
  if (sel || n.hp < n.max || n.fall) {
    let [bx, by, q] = vt.toScreenK(n.x, y + B.hy + 1.5, n.z);
    Rr(bx, by, Math.max(26, R * zoom * q * 1.1), n.hp / n.max, "#6fe3a0", 5);
    lvMark(n, bx, by, Math.max(26, R * zoom * q * 1.1));
  }
}
function Rr(s, t, e, n, i, r = 4) {
  ((Wt.fillStyle = "rgba(4,6,12,.8)"),
    Wt.fillRect(s - e / 2 - 1, t - 1, e + 2, r + 2),
    (Wt.fillStyle = i),
    Wt.fillRect(s - e / 2, t, e * Math.max(0, n), r));
}
function Mi(s, t, e, n = "#dfe8ff", i = 12, r = Wt) {
  ((r.font = `600 ${i}px BV, sans-serif`),
    (r.textAlign = "center"),
    (r.lineWidth = 3),
    (r.strokeStyle = "rgba(4,6,12,.9)"),
    r.strokeText(s, t, e),
    (r.fillStyle = n),
    r.fillText(s, t, e));
}
function DE(s, t, e) {
  let n = mt.map,
    i = mt.terrain,
    r = 1e9,
    o = -1e9,
    a = [];
  for (let h = -Math.ceil(e); h <= e; h++)
    for (let p = -Math.ceil(e); p <= e; p++)
      if (p * p + h * h <= e * e) {
        let d = s + p,
          f = t + h,
          x = i.baseAt(d, f);
        (a.push([d, f, ui[n.codeAt(d, f)].build]), x < r && (r = x), x > o && (o = x));
      }
  let c = o - r > 2.2,
    l = vt.zoom,
    u = vt.zoom * $e;
  for (let [h, p, d] of a) {
    let [f, x, q] = vt.toScreenK(h, vt.heightAt(h, p) + 0.2, p);
    l = vt.zoom * q;
    u = l * $e;
    ((Wt.fillStyle = d
      ? c
        ? "rgba(255,170,60,.45)"
        : "rgba(110,255,170,.25)"
      : "rgba(255,60,90,.55)"),
      Wt.fillRect(f - l / 2 + 0.5, x - u / 2 + 0.5, l - 1, u - 1));
  }
}
function Qy(s, t, e, n) {
  let i = mt.level(t, e);
  if (!i) return;
  let r = rc[i];
  Mi(
    `Cao cấp ${i}: nhìn ${nl(r.vision)}${n.range ? `, bắn ${nl(r.range)}` : ""}`,
    Fs[0],
    Fs[1] - 18,
    "#ffe066"
  );
}
/* nhãn trong khung bo góc (s = chữ, t e = chỗ, n = màu, i = cỡ chữ, r = nền đặc) */
function jm(s, t, e, n, i, r) {
  Wt.font = `700 ${i}px BV, sans-serif`;
  let o = Wt.measureText(s).width + 16,
    a = i + 9;
  ((t = Rc(t, o / 2 + 4, Ge - o / 2 - 4)),
    (Wt.fillStyle = r ? n : "rgba(8,11,22,.86)"),
    Wt.beginPath(),
    Wt.roundRect(t - o / 2, e - a / 2, o, a, 6),
    Wt.fill(),
    (Wt.lineWidth = 1.5),
    (Wt.strokeStyle = n),
    Wt.stroke(),
    (Wt.fillStyle = r ? "#05070e" : n),
    (Wt.textAlign = "center"),
    (Wt.textBaseline = "middle"),
    Wt.fillText(s, t, e + 1),
    (Wt.textBaseline = "alphabetic"));
}
function BE() {
  let s = vt.zoom;
  for (let t of mt.works) zn.has(t.id) && pn(t.x, t.z, t.r * 1.2, "#7dffb0", 2.5);
  for (let t of mt.stored) {
    let e = kiP(t).size * Rs,
      n = vt.heightAt(t.x, t.z),
      [i, r, q] = vt.toScreenK(t.x, n + e + 1, t.z);
    i < -80 ||
      i > Ge + 80 ||
      r < -80 ||
      r > pi + 80 ||
      (Oe.has(t.id) && pn(t.x, t.z, e * 0.3, "#7dffb0", 2.5, "rgba(125,255,176,.16)"),
      t.w && !t.sealed
        ? Rr(i, r, Math.max(46, t.w.r * s * q * 1.3), t.t / wr, "#7dffb0")
        : t.w && s > 4.5 && Mi(`Khoang: ${oe[t.type].short}`, i, r - 4, "#bfffd8", 11));
  }
}
function FE(s) {
  (Wt.setTransform(po, 0, 0, po, 0, 0), Wt.clearRect(0, 0, Ge, pi));
  let t = vt.zoom,
    e = (n, i) => n > -80 && n < Ge + 80 && i > -80 && i < pi + 80;
  pe?.drawUnder(Wt);
  for (let n of mt.points) {
    let far = mt.sup ? kn + 9 : 17,
      [i, r] = vt.toScreen(n.x + CDx * far, vt.heightAt(n.x, n.z), n.z + CDz * far);
    if (!e(i, r) || t <= (mt.sup ? 2.6 : 5)) continue;
    if (mt.sup) continue;
    Mi("Mỏ " + co[n.res], i, r + 8, ["#cfe0ff", "#ff86b4", "#6affb0"][n.res]);
  }
  msMarks(e, t);
  focMarks();
  for (let n of mt.caches) {
    if (mt.needSight && !mt.explored(n.x, n.z)) continue;
    let [i, r] = vt.toScreen(n.x, vt.heightAt(n.x, n.z) + 8, n.z);
    e(i, r) && t > 5.5 && Mi("Kho tiếp tế", i, r, "#9fe8ff", 11);
  }
  for (let n of mt.mons) {
    if (!n.den || (mt.needSight && !n.known)) continue;
    let [i, r, q] = vt.toScreenK(n.x, vt.heightAt(n.x, n.z) + 20, n.z);
    e(i, r) &&
      denLabel(n, i, r, Math.max(50, n.r * t * q * 1.6));
  }
  if (Pr) {
    for (let n of ue.marks) {
      if (n.kind === "M" || n.kind === "N") continue;
      let [i, r] = vt.toScreen(n.x, vt.heightAt(n.x, n.z) + 2, n.z);
      e(i, r) &&
        (pn(n.x, n.z, n.r, sd[n.kind] + "99", 1.5, null, [3, 7]),
        Mi(`${l5[n.kind]} ${n.id} ${n.name}`, i, r, sd[n.kind], 12));
    }
    for (let n of mt.defs)
      ee[n.type].minRange &&
        !Ne.has(n.id) &&
        pn(n.x, n.z, mt.rangeOf(n), "rgba(95,216,255,.25)", 1, null, [8, 10]);
    for (let n of mt.works)
      oe[n.type].range &&
        n.prog >= 1 &&
        pn(
          n.x,
          n.z,
          mt.rangeAt(n.type, n.x, n.z),
          n.type === "sua_chua" ? "rgba(90,255,170,.45)" : "rgba(255,208,112,.35)",
          1.2,
          null,
          [8, 8]
        );
  }
  for (let n of mt.defs) {
    if (n.lc) continue;
    let i = vt.heightAt(n.x, n.z),
      [r, o] = vt.toScreen(n.x, i, n.z);
    if (!e(r, o)) continue;
    let a = Ne.has(n.id);
    if (ee[n.type].aircraft) {
      acMark(n, i, a, t);
      continue;
    }
    if (
      (a &&
        (pn(n.x, n.z, n.r * 1.25, "#7dffb0", 2),
        ee[n.type].minRange
          ? (pn(n.x, n.z, mt.rangeOf(n), "rgba(95,216,255,.45)", 1.5, null, [8, 8]),
            pn(n.x, n.z, ee[n.type].minRange, "rgba(255,110,130,.5)", 1.5, null, [5, 6]))
          : SQU.sel < 4 &&
            ee[n.type].range &&
            sqLead(n) &&
            pn(n.x, n.z, mt.rangeOf(n) + n.r, "rgba(125,255,176,.22)", 1, null, [4, 7]),
        n.state === "move" &&
          n.slot &&
          pn(n.slot[0], n.slot[1], 0.25, "rgba(125,255,176,.6)", 1.5)),
      /* bộ binh đã có thanh máu chung của tổ: máu từng người chỉ hiện khi nhìn gần */
      n.sq ? t >= 7 && n.hp < n.max : a || n.hp < n.max || n.fall || (t >= 5 && (n.lv > 0 || mt.time - n.lvT < 3)))
    ) {
      let [c, l, q] = vt.toScreenK(n.x, i + ee[n.type].h + 1, n.z),
        w = Math.max(18, n.r * t * q * 1.3);
      Rr(c, l, w, n.hp / n.max, n.rad ? "#b6ff3a" : "#6fe3a0");
      lvMark(n, c, l, w);
    }
  }
  for (let n of mt.mons) {
    let i = Nt[n.type];
    if (
      i.den ||
      n.under ||
      i.spore ||
      (mt.needSight && !n.seen) ||
      n.hp >= n.max ||
      (!i.big && (t < 7 || n.type === "bo" || n.type === "doi"))
    )
      continue;
    let [r, o, q] = vt.toScreenK(n.x, vt.heightAt(n.x, n.z) + i.h + 1, n.z);
    e(r, o) && Rr(r, o, Math.min(190, n.r * t * q * (i.big ? 1.5 : 1)), n.hp / n.max, "#ff5d7d");
  }
  mt.bases.forEach((n, i) => {
    let [r, o, q] = vt.toScreenK(n.x, 17, n.z);
    if (!e(r, o)) return;
    (mn === i && pn(n.x, n.z, kn + 0.8, "#7dffb0", 2.5),
      n.dest && n.state !== "deployed" && pn(n.dest.x, n.dest.z, kn, n.color, 1.5, null, [6, 6]),
      Mi(
        `${n.name}${n.state === "deployed" ? "" : " · " + h5[n.state]}`,
        r,
        o - 6,
        n.alarm > 0 ? "#ff6a80" : n.color,
        13
      ));
    let a = Math.max(60, t * q * 4) / 5;
    (Rr(r, o, a, n.hp / n.max, n.alarm > 0 ? "#ff5d7d" : n.color, 2),
      (n.state === "packing" || n.state === "deploying") &&
        Rr(r, o + 6, a, n.t / (n.state === "packing" ? 5 : 3), "#ffb43a", 2));
  });
  for (let n of mt.works) {
    let i = oe[n.type],
      [r, o, q] = vt.toScreenK(n.x, vt.heightAt(n.x, n.z) + i.h + 1, n.z);
    if (!e(r, o)) continue;
    let a = n.type === "nha_linh" && !n.on,
      j = n.type === "nha_titan" && n.prog >= 1 ? (n.jobs && n.jobs[0]) || 0 : null,
      c = n.prog < 1 ? "đang xây" : j ? `lắp ${ee[j.type].short} ${Math.floor((j.t / j.T) * 100)}% · còn ${Math.ceil(j.T - j.t)} giây` : j === 0 ? "bấm để chọn Titan" : a ? "tạm dừng" : n.type === "nha_khai_thac" ? `${n.crew || 0}/${n.crewMax || i.crew} thợ` : n.wait;
    ((t > 4.5 || j) &&
      Mi(i.short + (c ? " · " + c : ""), r, o - 6, a || n.wait ? "#ffcf7a" : "#cfe0ff", 11),
      Rr(r, o, Math.max(40, n.r * t * q * 1.3), n.hp / n.max, "#ffd070"),
      n.prog < 1
        ? Rr(r, o + 7, Math.max(40, n.r * t * q * 1.3), n.prog, "#60d8ff")
        : j
          ? Rr(r, o + 7, Math.max(40, n.r * t * q * 1.3), j.t / j.T, "#7dffb0")
        : n.type === "nha_khai_thac"
          ? (n.crew || 0) < (n.crewMax || i.crew) && Rr(r, o + 7, Math.max(40, n.r * t * q * 1.3), 1 - Math.min(1, (n.timer || i.make) / i.make), "#ffb43a")
          : n.type === "nha_linh" &&
          n.on &&
          !n.wait &&
          Rr(r, o + 7, Math.max(40, n.r * t * q * 1.3), 1 - n.timer / i.every, "#60d8ff"));
  }
  for (let n of mt.zones) {
    let [i, r] = vt.toScreen(n.x, vt.heightAt(n.x, n.z) + 1, n.z);
    e(i, r) && t > 3.6 && Mi(`Nhiễm xạ · ${Math.ceil(n.dur - n.t)}s`, i, r, "#c8ff6a", 12);
  }
  BE();
  coVong();
  sqOver(t);
  tgOver(t, e);
  for (let n of mt.strikes) pn(n.x, n.z, Zo, "#ffb43a", 2, "rgba(255,150,40,.12)");
  for (let n of mt.tias) n.no || pn(n.x, n.z, CT_F.radius, "#3fe0c0", 2, "rgba(63,224,192,.12)");
  /* vùng nổ sắp tới của Mẫu Bào Tử */
  for (let w of mt.faWarn || []) pn(w.x, w.z, w.r, "rgba(214,140,255,.95)", 2, "rgba(190,110,255,.2)");
  /* chiến dịch: vòng vàng, cột sáng và mũi tên chỉ nơi cần làm; đàn bọ trong cảnh ống nhòm */
  mt.camp && (CAMP_SC ? campScopeDraw() : campMarks());
  for (let n of go)
    ((n.t += s),
      pn(n.x, n.z, 0.4 + n.t * 2.2, `rgba(125,255,176,${Math.max(0, 1 - n.t / 0.6)})`, 2));
  if (((go = go.filter((n) => n.t < 0.6)), Te)) {
    let [n, i] = vt.toGround(...Fs);
    if (Te === "tia") {
      let w = mt.tiaWhy(n, i);
      (pn(n, i, CT_F.radius, w ? "#ff4d6d" : "#3fe0c0", 2, w ? "rgba(255,77,109,.14)" : "rgba(63,224,192,.14)"), Mi(w || tiaSay(), Fs[0], Fs[1] - 16, w ? "#ff8a9e" : "#a6fff0"));
    } else if (Te === "rain") {
      let w = mt.rainWhy(n, i),
        R = CMD_RAIN.radius;
      (pn(n, i, R, w ? "#ff4d6d" : "#5fb4ff", 2, w ? "rgba(255,77,109,.14)" : "rgba(95,180,255,.14)"),
        Mi(w || `Mưa Thép Đổ Bộ: ${rainTo()}`, Fs[0], Fs[1] - 16, w ? "#ff8a9e" : "#9fd4ff"));
    } else if (tgOn()); /* tường tự vẽ ở tgOver */
    else if (Te === "tpl"); /* mẫu xây tự vẽ trong ui/rts-logistics.js (tplDraw) */
    else if (Te === "strike")
      (pn(n, i, Zo, "#ffb43a", 2, "rgba(255,150,40,.16)"),
        Mi("Pháo kích: 30 quả đạn rơi khắp vòng này", Fs[0], Fs[1] - 16, "#ffcf7a"));
    else if (Te.startsWith("b:")) {
      let r = Te.slice(2),
        o = mt.spot(r, n, i),
        a = oe[r].r;
      (DE(n, i, a),
        pn(n, i, a, o ? "#ff4d6d" : "#7dffb0", 2),
        o || pn(n, i, ki(r).blast, "rgba(255,150,60,.75)", 1.5, null, [4, 6]),
        oe[r].range &&
          (pn(n, i, mt.rangeAt(r, n, i), "rgba(95,216,255,.55)", 1.5, null, [8, 8]),
          oe[r].minRange && pn(n, i, oe[r].minRange, "rgba(255,110,130,.5)", 1.5, null, [5, 6])),
        r === "quan_sat" &&
          pn(n, i, mt.sightAt(r, n, i), "rgba(255,230,120,.55)", 1.5, null, [10, 8]),
        Mi(o || "Xây " + oe[r].short, Fs[0], Fs[1] - 34, o ? "#ffb0bd" : "#bfffd8"),
        Qy(r, n, i, oe[r]));
    } else {
      let r = mt.dropWhy(Te, n, i),
        u = Te === "sm" ? "praetor" : Te,
        o = kiP({ type: u, n: ee[Te].squad }),
        a = ee[Te].squad > 1 ? o.size * KHG.ban + ee[u].r + 0.5 : ee[Te].r + 0.6;
      (pn(
        n,
        i,
        a,
        r ? "#ff4d6d" : "#7dffb0",
        2,
        r ? "rgba(255,77,109,.18)" : "rgba(125,255,176,.12)"
      ),
        r ||
          pn(
            n,
            i,
            o.blast,
            "rgba(255,150,60,.75)",
            1.5,
            null,
            [4, 6]
          ),
        ee[Te].range &&
          pn(
            n,
            i,
            mt.rangeAt(Te, n, i) + (ee[Te].minRange ? 0 : ee[Te].r),
            "rgba(95,216,255,.45)",
            1.5,
            null,
            [8, 8]
          ),
        Mi(r || "Thả " + dropName(Te), Fs[0], Fs[1] - 34, r ? "#ffb0bd" : "#bfffd8"),
        Qy(Te, n, i, ee[Te]));
    }
  }
  rtsOver();
  if ((hn.overlay(Wt, vt, Mi, Ge, pi), pe?.drawOver(Wt), ds)) {
    ((Wt.fillStyle = "rgba(125,255,176,.1)"), (Wt.strokeStyle = "#7dffb0"), (Wt.lineWidth = 1));
    let [n, i, r, o] = ds;
    (Wt.fillRect(n, i, r - n, o - i), Wt.strokeRect(n + 0.5, i + 0.5, r - n, o - i));
  }
}
/* thợ ngã: báo tối đa mỗi 7 giây một lần, kèm chỗ xảy ra và cách có người thay */
/* quái phục kích vừa xông ra */
var phucSay = (s) => `Phục kích! ${s.n} quái nấp sẵn ${s.mo ? "gần mỏ " + s.mo : "ở chỗ khuất"} vừa xông ra.`;
/* tên miệng hầm bị bịt khi phá ổ id ("" nếu ổ đó không giữ cửa nào) */
var denCua = (id) => {
  let q = mt.data.tt && mt.data.dens.find((d) => d.id === id && d.dong);
  return q ? mt.data.cua[q.g].ten : "";
};
var minerDownT = -1e9;
function minerDown(s) {
  if (!mt.mnOn && !mt.camp) return;
  let t = performance.now();
  if (t - minerDownT < 7e3) return;
  minerDownT = t;
  let n = mt.minerList().length,
    m = mt.mines.find((q) => At(q.x - s.x, q.z - s.z) < 45),
    has = mt.works.some((w) => w.type === "nha_khai_thac" && w.prog >= 1);
  Pe(`Quái vừa giết một thợ mỏ${m ? " ở mỏ " + m.id : ""}, còn ${n} người. ${has ? "Nhà máy sẽ làm người thay." : "Muốn có người thay phải xây Nhà Máy Khai Thác (phím U)."}`, !0, 4500);
}
/* mất mỏ: báo rõ mất bao nhiêu quặng và thu nhập còn bao nhiêu */
function mineGone(s) {
  let mat = oreSay(s.mat),
    con = [0, 1, 2].map((r) => `+${Gm(+mt.income(r).toFixed(1))}`).join(" · ");
  Pe(`Mất mỏ ${s.id}${kmAi(s.pl)}! ${mat ? `Quái phá kho: mất ${mat}. ` : ""}Thu nhập còn ${con} mỗi giây. Đưa quân tới giành lại.`, !0, 6500);
  yn.siren();
}
function OE(s) {
  if (mt && mt.camp && campEvent(s)) return void vt.event(s);
  let rt = vtEv(s) || tgSay(s) || sqEv(s, RU.live) || cardEv(s) || (RU.live && rtsEv(s));
  if ((vt.event(s), yn.event(s), hn.event(s), rt)) return;
  if (s.k === "warn")
    (Pe(`Đợt ${s.n} sẽ tới sau 60 giây!`, !0, 5e3),
      yn.ui(330, 330, 0.5, 0.16),
      yn.ui(440, 440, 0.5, 0.14, "square", 0.3));
  else if (s.k === "noway")
    Pe(`${s.n} quân không có đường tới chỗ đó (quá hẹp cho cỡ của chúng).`, !0, 2800);
  else if (s.k === "wave")
    (Pe(
      `Đợt ${s.n}: ${s.count} quái${s.cua && s.cua.length ? ` từ ${s.cua.length > 1 ? s.cua[0] + " (đông nhất), " + s.cua.slice(1).join(", ") : s.cua[0]}` : ""}. ${mt.sup ? (s.aim && s.aim.length ? `Một mũi nhắm ${s.aim.length > 1 ? "các mỏ" : "mỏ"} ${s.aim.join(", ")} và thợ ở đó, phần còn lại đánh Siêu Căn Cứ` : "Chúng kéo tới Siêu Căn Cứ và săn thợ quanh đó") : `Đang kéo tới căn cứ ${s.bases.join(", ")}`}${s.extra > 0 ? ` (${s.extra} con do ổ tiền tiêu tiếp thêm)` : ""}`,
      !0,
      6e3
    ),
      yn.horn(),
      s.boss && Pe("Chúa Tinh Thạch đang tới! Dồn hỏa lực vào nó.", !0, 9e3));
  else if (s.k === "phuc")
    (Pe(phucSay(s), !0, 5e3), yn.siren());
  else if (s.k === "den")
    Pe(`Đã phá ổ quái ${s.id}! Thưởng ${s.pay.map((v, i) => `+${v} ${co[i]}`).join(", ")}. ${denCua(s.id) ? denCua(s.id) + " đã bị bịt" : "Quái không còn chui ra từ đây"}.`, !1, 5e3);
  else if (s.k === "mine") Pe(`Đã chiếm mỏ phụ ${s.id}${kmAi(s.pl)}. ${s.auto ? "Mỏ đang khởi động." : mt.noMiner() ? "Nhưng không còn thợ nào để thiết lập: xây Nhà Máy Khai Thác (phím U)." : "Thợ mỏ sẽ tới thiết lập, xong mới có tài nguyên."}`, !1, 4500);
  else if (s.k === "mineset") Pe(`Mỏ phụ ${s.id} bắt đầu ra quặng. Giữ lính ở đó: mất mỏ là mất quặng.`, !1, 3500);
  else if (s.k === "mineraid") (Pe(`Quái đang chiếm mỏ ${s.id}${kmAi(mt.mines.find((q) => q.id === s.id)?.pl)}, ở đó không còn quân giữ! Còn ${s.s} giây.${mt.sup ? (matchMedia("(pointer: coarse)").matches ? " Chạm thẻ Mỏ phụ để tới đó." : " Bấm 2 để tới đó.") : ""}`, !0, 4e3), yn.siren());
  else if (s.k === "minelost") mineGone(s);
  else if (s.k === "cache") Pe("Nhặt được kho tiếp tế.", !1, 2500);
  else if (s.k === "attack")
    (Pe(`${mt.sup ? "" : "Căn cứ "}${s.name} đang bị tấn công! Bấm ${s.i + 1} để tới đó.`, !0, 3500), yn.siren());
  else if (s.k === "down" && s.type === "tho_mo") minerDown(s);
  else if (s.k === "tjob") Pe(`${s.n > 1 ? "Đã xếp hàng" : "Bắt đầu lắp"} ${ee[s.type].short}: ${s.T} giây. Giữ nhà máy cho tới khi xong!`, !1, 4e3);
  else if (s.k === "tdone") Pe(`${ee[s.type].name} đã lắp xong, đang bước ra cổng!`, !1, 5e3);
  else if (s.k === "tcancel") Pe(`Đã hủy lắp ${ee[s.type].short}, trả lại đủ tài nguyên.`, !1, 3e3);
  else if (s.k === "tlost") Pe("Nhà Máy Lắp Ráp Titan đã sập khi đang lắp! Chỉ thu lại được một nửa tài nguyên.", !0, 5e3);
  else if (s.k === "built")
    Pe(
      s.type === "nha_linh"
        ? "Nhà lính đã sẵn sàng. Bấm vào nó để tạm dừng hoặc chạy lại."
        : `${oe[s.type].name} đã xây xong.`,
      !1,
      3500
    );
  else if (s.k === "bdown") Pe(`${oe[s.type].name} đã bị phá hủy!`, !0, 4e3);
  else if (s.k === "irradiated" && performance.now() - Jy > 5e3)
    ((Jy = performance.now()),
      Pe("Quân ta dính phóng xạ: mất 5% máu mỗi giây cho đến chết.", !0, 3500));
  else if (s.k === "won" || s.k === "lost") {
    mt.free && !mt.dd && cpDrop("thu_thach");
    let t = mt.time | 0;
    ((xt("endT").textContent = s.k === "won" ? "Chiến thắng" : "Thất bại"),
      (xt("endP").textContent =
        ((mt.dd ? mt.dd.diff0 : mt.diff) > 1 ? "Chế độ Châu Á. " : "") + (mt.dd ? `Trận chung ${mt.dd.n} người. ` : "") +
        (s.k === "won"
          ? `Bạn đã trụ qua ${mt.total} đợt. `
          : `${mt.sup ? "" : "Căn cứ "}${s.name} đã bị phá ở đợt ${Math.max(1, mt.wave)}. `) +
        `Hạ ${mt.kills} quái, mất ${mt.lost} quân, ${(t / 60) | 0} phút ${t % 60} giây.` +
        (mt.sup && mt.mnOn ? ` ${mt.dd ? "Cả đội đang giữ" : "Đang giữ"} ${mt.mines.filter((m) => m.held).length}/${mineTotal()} mỏ, ${mt.dd ? "bạn còn" : "còn"} ${mt.minerList().length} thợ` + (mt.lostMines ? `; mất mỏ ${mt.lostMines} lần, mất theo ${oreSay(mt.lostOre) || "0 quặng"}.` : ", chưa mất mỏ lần nào.") : "")),
      (xt("end").hidden = !1),
      (Rn = !1),
      (Lr.hidden = !0));
  }
}
