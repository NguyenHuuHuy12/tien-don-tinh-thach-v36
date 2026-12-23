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
    ((od = M5()), Zy(la, od, !1), Lr.hidden || Zy($m, atlas30.range(), !0));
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
    for (let v of mt.mines) x(v.x, v.z, 4, v.held ? "#35f0d0" : "#c9a040");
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
    for (let v of mt.defs) x(v.x, v.z, v.r > 5 ? 3 : 2.2, "#5fe8ff");
    for (let v of mt.stored) v.sealed && g(v.x, v.z, 2.6, Oe.has(v.id) ? "#fff" : "#7dffb0");
    for (let v of mt.zones)
        ((a.fillStyle = "rgba(130,255,70,.35)"),
            a.beginPath(),
            a.ellipse(p(v.x), d(v.z), v.r * c, v.r * l, 0, 0, Qh),
            a.fill());
    for (let v of mt.works) x(v.x, v.z, 3.2, "#ffd070");
    for (let v of mt.bases) x(v.x, v.z, v.alarm > 0 ? 7 : 5, v.alarm > 0 && h ? "#ff2a4a" : v.color);
    (a.save(), a.translate(-t * c, 0), hn.drawMini(a, c, h, l), a.restore());
    for (let v of o1()) {
        let R = p(v.p.x),
            S = Rc(d(v.p.z), 11, r - 11);
        if (R < -8 || R > i + 8) continue;
        let E = v.low || v.picked,
            V = (n ? 10 : 7) + (E && h ? 2 : 0);
        (a.beginPath(),
            a.arc(R, S, V, 0, Qh),
            (a.fillStyle = "rgba(5,7,14,.82)"),
            a.fill(),
            (a.lineWidth = E ? 2.5 : 1.8),
            (a.strokeStyle = E && h ? "#fff" : v.b.color),
            a.stroke(),
        E &&
        (a.beginPath(),
            a.arc(R, S, V + 3.5, 0, Qh),
            (a.lineWidth = 1),
            (a.strokeStyle = v.b.color),
            a.stroke()),
            (a.fillStyle = v.b.color),
            (a.font = `700 ${n ? 12 : 9}px BV, sans-serif`),
            (a.textAlign = "center"),
            (a.textBaseline = "middle"),
            a.fillText(v.b.name[0], R, S + 0.5),
            (a.textBaseline = "alphabetic"),
        n &&
        Mi(v.going ? `${v.b.name} đang tới` : `Đáp ${v.b.name}`, R, S - V - 5, v.b.color, 11, a));
    }
    if (n) for (let v of mt.bases) Mi(v.name, p(v.x) + 22, d(v.z) + 4, v.color, 11, a);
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
    let c = o1().find((h) => (h.low || h.picked) && h.p.x >= e);
    c && el(s, n - 3, i / 2 + 15, "chỗ đáp ▶", c.b.color, "right");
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
            let l = mt.sectors?.[o],
                u = l && l.left.every((f) => f <= 0),
                h = `${o ? o + " · " : ""}${r.name}${u ? " (cạn)" : ""}`;
            s.measureText(h).width > c - a - 6 && (h = o ? String(o) : "Nhà");
            let p = (a + c) / 2,
                d = i ? 16 : 10;
            if (
                (s.strokeText(h, p, d),
                    (s.fillStyle = u ? "#ff8095" : "#e6edff"),
                    s.fillText(h, p, d),
                i && e > 700 && l && !u && c - a > 130)
            ) {
                let f = l.left.map((x) => Math.ceil(Math.max(0, x))).join(" · ");
                ((s.font = "600 10px BV, sans-serif"),
                    s.strokeText("mỏ còn " + f, p, n - 6),
                    (s.fillStyle = "#aebbe0"),
                    s.fillText("mỏ còn " + f, p, n - 6),
                    (s.font = "700 13px BV, sans-serif"));
            }
        }));
}
function pn(s, t, e, n, i = 2, r = null, o = null) {
    let [a, c] = vt.toScreen(s, vt.heightAt(s, t) + 0.3, t);
    (Wt.beginPath(),
        Wt.ellipse(a, c, e * vt.zoom, e * vt.zoom * $e, 0, 0, Qh),
    r && ((Wt.fillStyle = r), Wt.fill()),
        Wt.setLineDash(o || []),
        (Wt.strokeStyle = n),
        (Wt.lineWidth = i),
        Wt.stroke(),
        Wt.setLineDash([]));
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
        let [f, x] = vt.toScreen(h, vt.heightAt(h, p) + 0.2, p);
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
function o1() {
    if (!mt.sectors) return [];
    let s = [];
    return (
        mt.bases.forEach((t, e) => {
            let n = t.state !== "deployed" && t.state !== "idle" && !!t.dest && t.dest.point >= 0,
                i = n ? t.dest.point : mt.landSpot(t);
            if (i < 0) return;
            let r = mt.points[i],
                o = t.point >= 0 ? mt.points[t.point].res : t.res,
                a = !n && (t.state === "idle" || mt.stock(t.x, o) <= mt.stockFull[o] * 0.2);
            s.push({ b: t, i: e, p: r, going: n, low: a, picked: mn === e });
        }),
            s
    );
}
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
function UE() {
    let s = performance.now() / 1e3,
        t = [];
    for (let e of o1()) {
        let { b: n, p: i, going: r, low: o, picked: a } = e,
            c = o || a,
            l = vt.heightAt(i.x, i.z),
            [u, h] = vt.toScreen(i.x, l, i.z);
        if (u < -60 || u > Ge + 60 || h < -40 || h > pi + 60) {
            c && t.push([u, h, n]);
            continue;
        }
        let p = (s * (c ? 1.3 : 0.6)) % 1;
        if (
            (pn(i.x, i.z, kn + 1, n.color, c ? 3.5 : 2, n.color + (c ? "3a" : "22"), r ? [8, 6] : null),
                (Wt.globalAlpha = 1 - p),
                pn(i.x, i.z, kn + 1 + p * 18, n.color, 2.5),
                (Wt.globalAlpha = 1),
                r)
        ) {
            jm(`Căn cứ ${n.name} đang tới đây`, u, h + kn * vt.zoom * $e + 16, n.color, 12);
            continue;
        }
        let d = Math.max(120, h - (c ? 36 : 26) * vt.zoom * 0.65),
            f = Wt.createLinearGradient(0, d, 0, h);
        (f.addColorStop(0, n.color + "00"),
            f.addColorStop(1, n.color + (c ? "d0" : "80")),
            (Wt.fillStyle = f),
            Wt.fillRect(u - (c ? 11 : 7), d, c ? 22 : 14, h - d));
        let x = d + Math.sin(s * (c ? 6 : 3)) * 6,
            g = c ? 17 : 12;
        (Wt.beginPath(),
            Wt.moveTo(u - g, x - g),
            Wt.lineTo(u + g, x - g),
            Wt.lineTo(u, x + g * 0.5),
            Wt.closePath(),
            (Wt.fillStyle = n.color),
            Wt.fill(),
            (Wt.lineWidth = 2.5),
            (Wt.strokeStyle = "#05070e"),
            Wt.stroke());
        let m = n.name.toUpperCase();
        jm(
            a
                ? `BẤM VÀO ĐÂY: phóng căn cứ ${m}`
                : o
                    ? `PHÓNG CĂN CỨ ${m} TỚI ĐÂY`
                    : `Chỗ đáp của căn cứ ${n.name}`,
            u,
            x - g - 16,
            n.color,
            c ? 14 : 12,
            c
        );
    }
    t.length && NE(t);
}
function NE(s) {
    let t = Ge > 760 ? 110 : 70,
        e = Ge - (Ge > 760 ? 200 : 30),
        n = 150,
        i = xt("bar").offsetHeight || 90,
        r = Ge - (xt("mm").offsetWidth || 360) - 40,
        o = (c) => Math.max(n + 80, pi - i - (c > r ? 215 : 55)),
        a = s
            .map(([c, l, u]) => {
                let h = Rc(c, t, e);
                return { b: u, sx: c, sy: l, x: h, y: Rc(l, n, o(h)) };
            })
            .sort((c, l) => c.y - l.y);
    for (let c = 1; c < a.length; c++)
        Math.abs(a[c].x - a[c - 1].x) < 170 && a[c].y - a[c - 1].y < 30 && (a[c].y = a[c - 1].y + 30);
    for (let { b: c, sx: l, sy: u, x: h, y: p } of a) {
        let d = Math.atan2(u - p, l - h);
        (Wt.save(),
            Wt.translate(h, p),
            Wt.rotate(d),
            Wt.beginPath(),
            Wt.moveTo(20, 0),
            Wt.lineTo(-2, -12),
            Wt.lineTo(-2, 12),
            Wt.closePath(),
            (Wt.fillStyle = c.color),
            Wt.fill(),
            (Wt.lineWidth = 2),
            (Wt.strokeStyle = "#05070e"),
            Wt.stroke(),
            Wt.restore(),
            jm(`Chỗ đáp ${c.name}`, h - Math.cos(d) * 62, p - Math.sin(d) * 26, c.color, 12, !0));
    }
}
function BE() {
    let s = vt.zoom;
    for (let t of mt.works) zn.has(t.id) && pn(t.x, t.z, t.r * 1.2, "#7dffb0", 2.5);
    for (let t of mt.stored) {
        let e = ki(t.type).size * Rs,
            n = vt.heightAt(t.x, t.z),
            [i, r] = vt.toScreen(t.x, n + e + 1, t.z);
        i < -80 ||
        i > Ge + 80 ||
        r < -80 ||
        r > pi + 80 ||
        (Oe.has(t.id) && pn(t.x, t.z, e * 0.3, "#7dffb0", 2.5, "rgba(125,255,176,.16)"),
            t.w && !t.sealed
                ? Rr(i, r, Math.max(46, t.w.r * s * 1.3), t.t / wr, "#7dffb0")
                : t.w && s > 4.5 && Mi(`Khoang: ${oe[t.type].short}`, i, r - 4, "#bfffd8", 11));
    }
}
function FE(s) {
    (Wt.setTransform(po, 0, 0, po, 0, 0), Wt.clearRect(0, 0, Ge, pi));
    let t = vt.zoom,
        e = (n, i) => n > -80 && n < Ge + 80 && i > -80 && i < pi + 80;
    pe?.drawUnder(Wt);
    for (let n of mt.points) {
        let [i, r] = vt.toScreen(n.x + CDx * 17, vt.heightAt(n.x, n.z), n.z + CDz * 17);
        if (!e(i, r) || t <= 5) continue;
        let o = mt.stock(n.x, n.res);
        Mi(
            "Mỏ " + co[n.res] + (mt.sectors ? (o <= 0 ? " · đã cạn" : ` · khu còn ${Math.ceil(o)}`) : ""),
            i,
            r + 8,
            o <= 0 ? "#ff8095" : ["#cfe0ff", "#ff86b4", "#6affb0"][n.res]
        );
    }
    for (let n of mt.mines) {
        let [i, r] = vt.toScreen(n.x, vt.heightAt(n.x, n.z) + 15, n.z);
        e(i, r) &&
        t > 3.2 &&
        Mi(
            `Mỏ phụ ${n.id} · ${n.held ? "đang giữ" : "đưa quân tới để chiếm"}`,
            i,
            r,
            n.held ? "#8ff5e0" : "#ffcf7a",
            11
        );
    }
    for (let n of mt.caches) {
        if (mt.needSight && !mt.explored(n.x, n.z)) continue;
        let [i, r] = vt.toScreen(n.x, vt.heightAt(n.x, n.z) + 8, n.z);
        e(i, r) && t > 5.5 && Mi("Kho tiếp tế", i, r, "#9fe8ff", 11);
    }
    for (let n of mt.mons) {
        if (!n.den || (mt.needSight && !n.known)) continue;
        let [i, r] = vt.toScreen(n.x, vt.heightAt(n.x, n.z) + 20, n.z);
        e(i, r) &&
        (Mi(`Ổ quái ${n.den}`, i, r - 6, "#ff8ab8", 12),
            Rr(i, r, Math.max(50, n.r * t * 1.6), n.hp / n.max, "#ff5d9a"));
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
        let i = vt.heightAt(n.x, n.z),
            [r, o] = vt.toScreen(n.x, i, n.z);
        if (!e(r, o)) continue;
        let a = Ne.has(n.id);
        if (
            (a &&
            (pn(n.x, n.z, n.r * 1.25, "#7dffb0", 2),
                ee[n.type].minRange
                    ? (pn(n.x, n.z, mt.rangeOf(n), "rgba(95,216,255,.45)", 1.5, null, [8, 8]),
                        pn(n.x, n.z, ee[n.type].minRange, "rgba(255,110,130,.5)", 1.5, null, [5, 6]))
                    : Ne.size < 4 &&
                    ee[n.type].range &&
                    pn(n.x, n.z, mt.rangeOf(n) + n.r, "rgba(125,255,176,.22)", 1, null, [4, 7]),
            n.state === "move" &&
            n.slot &&
            pn(n.slot[0], n.slot[1], 0.25, "rgba(125,255,176,.6)", 1.5)),
            a || n.hp < n.max)
        ) {
            let [c, l] = vt.toScreen(n.x, i + ee[n.type].h + 1, n.z);
            Rr(c, l, Math.max(18, n.r * t * 1.3), n.hp / n.max, n.rad ? "#b6ff3a" : "#6fe3a0");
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
        let [r, o] = vt.toScreen(n.x, vt.heightAt(n.x, n.z) + i.h + 1, n.z);
        e(r, o) && Rr(r, o, Math.min(190, n.r * t * (i.big ? 1.5 : 1)), n.hp / n.max, "#ff5d7d");
    }
    mt.bases.forEach((n, i) => {
        let [r, o] = vt.toScreen(n.x, 17, n.z);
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
        let a = Math.max(60, t * 4) / 5;
        (Rr(r, o, a, n.hp / n.max, n.alarm > 0 ? "#ff5d7d" : n.color, 2),
        (n.state === "packing" || n.state === "deploying") &&
        Rr(r, o + 6, a, n.t / (n.state === "packing" ? 5 : 3), "#ffb43a", 2));
    });
    for (let n of mt.works) {
        let i = oe[n.type],
            [r, o] = vt.toScreen(n.x, vt.heightAt(n.x, n.z) + i.h + 1, n.z);
        if (!e(r, o)) continue;
        let a = n.type === "nha_linh" && !n.on,
            c = n.prog < 1 ? "đang xây" : a ? "tạm dừng" : n.wait;
        (t > 4.5 &&
        Mi(i.short + (c ? " · " + c : ""), r, o - 6, a || n.wait ? "#ffcf7a" : "#cfe0ff", 11),
            Rr(r, o, Math.max(40, n.r * t * 1.3), n.hp / n.max, "#ffd070"),
            n.prog < 1
                ? Rr(r, o + 7, Math.max(40, n.r * t * 1.3), n.prog, "#60d8ff")
                : n.type === "nha_linh" &&
                n.on &&
                !n.wait &&
                Rr(r, o + 7, Math.max(40, n.r * t * 1.3), 1 - n.timer / i.every, "#60d8ff"));
    }
    for (let n of mt.zones) {
        let [i, r] = vt.toScreen(n.x, vt.heightAt(n.x, n.z) + 1, n.z);
        e(i, r) && t > 3.6 && Mi(`Nhiễm xạ · ${Math.ceil(n.dur - n.t)}s`, i, r, "#c8ff6a", 12);
    }
    (BE(), $t || UE());
    for (let n of mt.strikes) pn(n.x, n.z, Zo, "#ffb43a", 2, "rgba(255,150,40,.12)");
    for (let n of go)
        ((n.t += s),
            pn(n.x, n.z, 0.4 + n.t * 2.2, `rgba(125,255,176,${Math.max(0, 1 - n.t / 0.6)})`, 2));
    if (((go = go.filter((n) => n.t < 0.6)), Te)) {
        let [n, i] = vt.toGround(...Fs);
        if (Te === "rain") {
            let w = mt.rainWhy(n, i),
                R = CMD_RAIN.radius;
            (pn(n, i, R, w ? "#ff4d6d" : "#5fb4ff", 2, w ? "rgba(255,77,109,.14)" : "rgba(95,180,255,.14)"),
                Mi(w || "Mưa Thép Đổ Bộ: 26 khoang đổ bộ trong vòng này", Fs[0], Fs[1] - 16, w ? "#ff8a9e" : "#9fd4ff"));
        } else if (Te === "strike")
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
                o = ki(Te),
                a = ee[Te].squad > 1 ? o.size * 0.36 + ee[Te].r : ee[Te].r + 0.6;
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
                o.blast + (ee[Te].squad > 1 ? o.size * 0.36 : 0),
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
                Mi(r || "Thả " + ee[Te].short, Fs[0], Fs[1] - 34, r ? "#ffb0bd" : "#bfffd8"),
                Qy(Te, n, i, ee[Te]));
        }
    }
    if ((hn.overlay(Wt, vt, Mi, Ge, pi), pe?.drawOver(Wt), ds)) {
        ((Wt.fillStyle = "rgba(125,255,176,.1)"), (Wt.strokeStyle = "#7dffb0"), (Wt.lineWidth = 1));
        let [n, i, r, o] = ds;
        (Wt.fillRect(n, i, r - n, o - i), Wt.strokeRect(n + 0.5, i + 0.5, r - n, o - i));
    }
}
function OE(s) {
    if ((vt.event(s), yn.event(s), hn.event(s), s.k === "warn"))
        (Pe(`Đợt ${s.n} sẽ tới sau 60 giây!`, !0, 5e3),
            yn.ui(330, 330, 0.5, 0.16),
            yn.ui(440, 440, 0.5, 0.14, "square", 0.3));
    else if (s.k === "noway")
        Pe(`${s.n} quân không có đường tới chỗ đó (quá hẹp cho cỡ của chúng).`, !0, 2800);
    else if (s.k === "wave")
        (Pe(
            `Đợt ${s.n}: ${s.count} quái đang kéo tới căn cứ ${s.bases.join(", ")}${s.extra > 0 ? ` (${s.extra} con do ổ tiền tiêu tiếp thêm)` : ""}`,
            !0,
            6e3
        ),
            yn.horn(),
        s.boss && Pe("Chúa Tinh Thạch đang tới! Dồn hỏa lực vào nó.", !0, 9e3));
    else if (s.k === "den")
        Pe(`Đã phá ổ quái ${s.id}! Nhận thưởng tài nguyên, quái không còn chui ra từ đây.`, !1, 5e3);
    else if (s.k === "mine") Pe(`Đã chiếm mỏ phụ ${s.id}: cả ba tài nguyên về nhanh hơn.`, !1, 3500);
    else if (s.k === "minelost") Pe(`Mất mỏ phụ ${s.id}! Quái đã tràn tới.`, !0, 3500);
    else if (s.k === "cache") Pe("Nhặt được kho tiếp tế.", !1, 2500);
    else if (s.k === "attack")
        (Pe(`Căn cứ ${s.name} đang bị tấn công! Bấm ${s.i + 1} để tới đó.`, !0, 3500), yn.siren());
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
    else if (s.k === "deployed") Pe(`Căn cứ ${mt.bases[s.i].name} đã dựng lại, khai thác tiếp.`);
    else if (s.k === "launch")
        (Pe(
            `Căn cứ ${mt.bases[s.i].name} rời bệ${s.n ? `, chở theo ${s.n} quân đứng gần` : ""}.`,
            !1,
            3500
        ),
            yn.horn());
    else if (s.k === "low")
        Pe(
            `${co[s.res]} ở ${s.name} sắp cạn (còn dưới 20%). Chuẩn bị phóng căn cứ lên khu trước.`,
            !0,
            6e3
        );
    else if (s.k === "dry")
        (Pe(
            `${co[s.res]} ở ${s.name} đã cạn! Chọn căn cứ rồi bấm vào mỏ cùng loại ở khu kế tiếp để phóng.`,
            !0,
            9e3
        ),
            yn.ui(520, 200, 0.7, 0.16, "square"));
    else if (s.k === "won" || s.k === "lost") {
        let t = mt.time | 0;
        ((xt("endT").textContent = s.k === "won" ? "Chiến thắng" : "Thất bại"),
            (xt("endP").textContent =
                (mt.diff > 1 ? "Chế độ Châu Á. " : "") +
                (s.k === "won"
                    ? `Bạn đã trụ qua ${mt.total} đợt. `
                    : `Căn cứ ${s.name} đã bị phá ở đợt ${Math.max(1, mt.wave)}. `) +
                `Hạ ${mt.kills} quái, mất ${mt.lost} quân, ${(t / 60) | 0} phút ${t % 60} giây.`),
            (xt("end").hidden = !1),
            (Rn = !1),
            (Lr.hidden = !0));
    }
}
