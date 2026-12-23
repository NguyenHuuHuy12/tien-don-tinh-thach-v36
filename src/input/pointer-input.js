/**
 * Chuột và cảm ứng: chọn quân, kéo chọn, bấm đúp, camera.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
function x5(s, t, e) {
    ((Te || Ne.size || mn >= 0) && (Ci = null), hn.closeMod());
    let [n, i] = vt.toGround(s, t);
    if (SB && SB.sel && mt.sandbox) return void sbPlace(n, i);
    if (Te) {
        if (Te === "rain") {
            let w = mt.steelRain(n, i);
            w ? Pe(w, !0, 2500) : (yn.horn(), Pe("Mưa Thép Đổ Bộ: 26 khoang đang rơi", !1, 2500), (Te = null));
            return;
        }
        if (Te === "strike") {
            mt.strikeAt(n, i) && (yn.horn(), (Te = null));
            return;
        }
        if (Te.startsWith("b:")) {
            let u = Te.slice(2),
                h = mt.build(u, n, i);
            h ? Pe(h, !0, 2e3) : (!e || mt.canBuild(u)) && (Te = null);
            return;
        }
        let l = mt.drop(Te, n, i);
        l
            ? Pe(l, !0, 2e3)
            : (yn.ui(900, 260, 0.5, 0.12, "sine"), (!e || mt.canDrop(Te)) && (Te = null));
        return;
    }
    let r = g5(s, t);
    if (r) {
        ((mn = -1),
            zn.clear(),
            Oe.clear(),
            yo(),
            e ? (Ne.has(r.id) ? Ne.delete(r.id) : Ne.add(r.id)) : (Ne.clear(), Ne.add(r.id)));
        return;
    }
    let o = p5(s, t);
    if (o) {
        ((mn = -1),
            yo(),
        e || (Ne.clear(), zn.clear(), Oe.clear()),
            e && Oe.has(o.id) ? Oe.delete(o.id) : Oe.add(o.id),
            Pe(
                `${Oe.size} khoang đang chọn. Bấm đúp để chọn tất cả; bấm chỗ đất trống để phóng tới đó.`,
                !1,
                3500
            ));
        return;
    }
    let a = TE(s, t);
    if (a) {
        AE(a);
        return;
    }
    let c = EE(s, t);
    if (c >= 0 && c !== mn) {
        (Ne.clear(),
            zn.clear(),
            Oe.clear(),
            yo(),
            (mn = c),
            Pe(
                mt.sectors
                    ? `Đã chọn căn cứ ${mt.bases[c].name}. Bấm vào cột sáng CHỖ ĐÁP ở khu sau (cuộn bằng bản đồ nhỏ hoặc phím M): đáp xong tự khai thác. Bấm chỗ khác trong khu để rút lui.`
                    : `Đã chọn căn cứ ${mt.bases[c].name}. Bấm nơi muốn rút tới, chuột phải để hủy.`,
                !1,
                5e3
            ));
        return;
    }
    if (mn >= 0) {
        let l = mt.bases[mn],
            u = mt.orderBase(mn, n, i);
        if (u) Pe(u, !0, 2500);
        else {
            let h = l.dest && l.dest.point >= 0 ? mt.points[l.dest.point] : null;
            (go.push({ x: h ? h.x : n, z: h ? h.z : i, t: 0 }),
                (mn = -1),
            h &&
            mt.sectors &&
            Pe(
                `Căn cứ ${l.name} ${l.launch ? "đang phóng" : "đang đi"} tới mỏ ${co[h.res]}: đáp xong tự khai thác.`,
                !1,
                4e3
            ));
        }
        return;
    }
    if (Oe.size) return SE(n, i);
    if (Ne.size) {
        mt.order(Ne, n, i) && go.push({ x: n, z: i, t: 0 });
        return;
    }
    Ci =
        Ci && performance.now() < Ci.until && Math.hypot(Ci.x - s, Ci.y - t) < 24
            ? null
            : { x: s, y: t, until: performance.now() + 4500 };
}
function kE(s, t, e, n, i) {
    let r = Math.min(s, e),
        o = Math.max(s, e),
        a = Math.min(t, n),
        c = Math.max(t, n);
    (i || (Ne.clear(), Oe.clear()), zn.clear(), (mn = -1), (Te = null), yo());
    let l = (u, h) => u >= r && u <= o && h >= a && h <= c;
    for (let u of mt.defs)
        (l(...vt.toScreen(u.x, m5(u), u.z)) || l(...vt.toScreen(u.x, vt.heightAt(u.x, u.z), u.z))) &&
        Ne.add(u.id);
    if (!Ne.size)
        for (let u of mt.stored)
            u.sealed &&
            l(...vt.toScreen(u.x, vt.heightAt(u.x, u.z) + ki(u.type).size * Rs * 0.4, u.z)) &&
            Oe.add(u.id);
}
function i1(s, t, e) {
    ($t && ($t.manualCam = !0), pe?.userCam());
    let [n, i] = vt.toGround(s, t);
    ((vt.zoom = Math.max(Math.max(2.6, Ge / 560), Math.min(36, vt.zoom * e))),
        camYawSet(camYawFor(vt.zoom)),
        (vt.cx = n - ((s - Ge / 2) / vt.zoom) * CRx - ((t - pi / 2) / (vt.zoom * $e)) * CDx),
        (vt.cz = i - ((s - Ge / 2) / vt.zoom) * CRz - ((t - pi / 2) / (vt.zoom * $e)) * CDz),
        rl());
}
var mo = new Map();
var tn = null;
var tl = 0;
var rd = 0;
Pi.addEventListener("pointerdown", (s) => {
    if (!(!Rn || oi)) {
        if (
            (Pi.setPointerCapture(s.pointerId),
                mo.set(s.pointerId, [s.clientX, s.clientY]),
            mo.size === 2)
        ) {
            let [t, e] = [...mo.values()];
            ((tl = Math.hypot(t[0] - e[0], t[1] - e[1])), (tn = null), (ds = null));
            return;
        }
        tn = {
            x: s.clientX,
            y: s.clientY,
            lx: s.clientX,
            ly: s.clientY,
            b: s.button,
            touch: s.pointerType === "touch",
            moved: !1,
        };
    }
});
Pi.addEventListener("pointerleave", () => (rd = 0));
Pi.addEventListener("pointermove", (s) => {
    if (
        ((Fs = [s.clientX, s.clientY]),
            (rd = s.pointerType === "mouse" ? performance.now() : 0),
        mo.has(s.pointerId) && mo.set(s.pointerId, [s.clientX, s.clientY]),
        mo.size === 2)
    ) {
        let [t, e] = [...mo.values()],
            n = Math.hypot(t[0] - e[0], t[1] - e[1]);
        (tl > 0 && i1((t[0] + e[0]) / 2, (t[1] + e[1]) / 2, n / tl), (tl = n));
        return;
    }
    if (tn) {
        if (
            (Math.hypot(s.clientX - tn.x, s.clientY - tn.y) > (tn.touch ? 10 : tn.b === 2 ? 8 : 6) &&
            (tn.moved = !0),
                tn.moved)
        ) {
            $t && ($t.manualCam = !0);
            let t = tn.touch || tn.b === 1 || tn.b === 2;
            (t && (pe?.userCam(), (Pi.style.cursor = "grabbing")),
                t || $t
                    ? (camPan(-(s.clientX - tn.lx) / vt.zoom, -(s.clientY - tn.ly) / (vt.zoom * $e)),
                        rl())
                    : tn.b === 0 && (ds = [tn.x, tn.y, s.clientX, s.clientY]));
        }
        ((tn.lx = s.clientX), (tn.ly = s.clientY));
    }
});
function y5(s) {
    if (
        (mo.delete(s.pointerId), (tl = 0), (Pi.style.cursor = ""), !tn || s.type === "pointercancel")
    ) {
        ((tn = null), (ds = null));
        return;
    }
    (tn.b === 2 && !tn.moved && !$t && xo(),
    tn.b === 0 &&
    !$t &&
    (ds ? kE(...ds, s.shiftKey) : tn.moved || x5(s.clientX, s.clientY, s.shiftKey)),
        (tn = null),
        (ds = null));
}
Pi.addEventListener("pointerup", y5);
Pi.addEventListener("pointercancel", y5);
Pi.addEventListener("dblclick", (s) => {
    if (!Rn || $t || oi) return;
    let t = g5(s.clientX, s.clientY);
    if (!t) {
        if (!p5(s.clientX, s.clientY)) return;
        (Ne.clear(), zn.clear(), Oe.clear());
        for (let n of mt.stored) n.sealed && Oe.add(n.id);
        let e = mt.stored.filter((n) => n.sealed && n.w).length;
        (Pe(
            `Đã chọn ${Oe.size} khoang. Bấm chỗ đất trống để phóng${e ? ` (${e} khoang công trình ở lại)` : ""}.`,
            !1,
            4e3
        ),
            pe?.note("pods"));
        return;
    }
    (Ne.clear(), Oe.clear());
    for (let e of mt.defs) {
        let [n, i] = vt.toScreen(e.x, 1, e.z);
        e.type === t.type && n > 0 && n < Ge && i > 0 && i < pi && Ne.add(e.id);
    }
    pe?.note("dbl");
});
addEventListener("contextmenu", (s) => s.preventDefault());
var zE = 28;
var Cr = null;
var Ky = 0;
var zc = !0;
try {
    zc = localStorage.getItem("tdtt_edge") !== "0";
} catch {}
addEventListener("pointermove", (s) => {
    Cr =
        s.pointerType === "mouse" && !s.buttons
            ? { x: s.clientX, y: s.clientY, field: s.target === Pi }
            : null;
});
