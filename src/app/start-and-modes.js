/**
 * Chọn độ khó, vào trận, thoát trận, mở phòng trình diễn, điều khiển cảnh demo, camera và đổi cỡ màn hình.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Cc = 1;
try {
    localStorage.getItem("tdtt_diff") === "2" && (Cc = 2);
} catch {}
var i5 = () => {
    for (let s of document.querySelectorAll("#diff button"))
        s.setAttribute("aria-pressed", +s.dataset.k === Cc);
};
for (let s of document.querySelectorAll("#diff button"))
    s.onclick = () => {
        ((Cc = +s.dataset.k), i5());
        try {
            localStorage.setItem("tdtt_diff", Cc);
        } catch {}
    };
i5();
function qy(s) {
    (($t = null), (xt("demo").hidden = !0));
    let t = xt("wxLevel").value,
        e = xt("stockLevel").value;
    try {
        (localStorage.setItem("tdtt_wx", t), localStorage.setItem("tdtt_stock", e));
    } catch {}
    (hn.reset(),
        (mt = new Ki(ue, s, (Date.now() % 1e6) + 1, {
            sight: xt("fog").checked,
            weather: t,
            stock: e,
            diff: Cc,
            clearOnBoss: !0,
            cmd: CmdSel,
        })),
        (Ci = null),
        Ne.clear(),
        zn.clear(),
        Oe.clear(),
        (xt("packBox").hidden = !0),
        (mn = -1),
        (Te = null),
        (Rn = !0),
        (oi = !1),
        (Lr.hidden = !0),
        (xt("start").hidden = xt("end").hidden = xt("paused").hidden = !0),
        (xt("hud").hidden = !1),
        (xt("toast").textContent = ""));
    try {
        yn.start();
    } catch {}
    (a5(),
        c5(),
        (vt.zoom = Math.max(6, Math.min(12, Ge / 150))),
        sl(70, ue.h / 2),
        xt("tac").classList.toggle("on", Pr),
        Pe(
            (Cc > 1 ? "Chế độ Châu Á: quái khó gấp đôi. " : "") +
            "Bạn có 5 phút chuẩn bị. Chọn một loại quân ở thanh dưới rồi bấm lên bản đồ để thả xuống.",
            !1,
            9e3
        ));
}
function Zm() {
    atlas30.reset();
    ((aa = null), (Ym = 0), (Lr.hidden = !0), document.body.classList.toggle("longmap", !!ue.zones));
}
async function Xy() {
    if (pe) return;
    try {
        (yn.start(), window.speechSynthesis?.speak(new SpeechSynthesisUtterance("")));
    } catch {}
    let s = xt("tutBtn");
    ((s.disabled = !0), (xt("load").textContent = "Đang mở sân tập…"));
    try {
        Wy ||= await Promise.all([Promise.resolve(window.__A.tut), uE(window.__A.miniTut)]);
    } catch (t) {
        (console.error(t),
            (xt("load").textContent = "Không tải được sân tập. Hãy tải lại trang rồi thử lại."),
            (s.disabled = !1));
        return;
    }
    if (((s.disabled = !1), (xt("load").textContent = "Chọn chế độ để bắt đầu."), !(Rn || $t))) {
        (hn.reset(),
            (n5 = [ue, ha, Pr]),
            ([ue, ha] = Wy),
            vt.setData(ue),
            Zm(),
            document.body.classList.add("tut"));
        for (let t of Object.keys(Nt)) t !== "o_quai" && !Ac[t] && (Ac[t] = vt.icon(t));
        ((Jh ||= new _c(yn, {
            prev: () => pe.go(pe.i - 1),
            next: () => pe.next(),
            look: () => pe.look(!0),
            extra: () => pe.extra(),
            exit: ed,
        })),
            (pe = new td(ue, {
                view: vt,
                sel: Ne,
                icons: Ac,
                sfx: yn,
                coach: Jh,
                exit: ed,
                getMode: () => Te,
                setMode: (t) => {
                    Te = t;
                },
                clear: xo,
                tab: ua,
                setTactical: Pc,
                tactical: () => Pr,
                select: (t) => {
                    xo();
                    for (let e of t) Ne.add(e.id);
                },
                quiet: () => {
                    xt("toast").textContent = "";
                },
            })),
            (mt = pe.createGame()),
            xo(),
            (go = []),
            (Ci = null),
            (ds = null),
            (Os = 0),
            (Rn = !0),
            (oi = !1),
            (xt("start").hidden = xt("end").hidden = xt("paused").hidden = !0),
            (xt("hud").hidden = !1),
            (xt("toast").textContent = ""),
            Pc(!1),
            a5(),
            c5(),
            (vt.zoom = 8),
            (vt.cx = 75),
            (vt.cz = ue.h / 2),
            vt.reset(mt),
            n1(),
            hd(),
            Jh.toc(pe.chapters(), (t) => pe.go(t)),
            pe.go(0),
            pe.look(!1));
    }
}
function ed() {
    if (!pe) return;
    (hn.reset(),
        pe.stop(),
        (pe = null),
        (Rn = !1),
        (oi = !1),
        di.clear(),
        xo(),
        (go = []),
        (Ci = null),
        (ds = null));
    let [s, t, e] = n5;
    ((ue = s),
        (ha = t),
        vt.setData(ue),
        Zm(),
        document.body.classList.remove("tut"),
        Pc(e),
        (mt = new Ki(ue, 10)),
        (vt.zoom = 9),
        sl(70, ue.h / 2),
        (xt("paused").hidden = xt("end").hidden = xt("hud").hidden = xt("tip").hidden = !0),
        (xt("start").hidden = !1),
        (xt("toast").textContent = ""));
}
var Qm = null;
var Jm = null;
async function s5(s) {
    s.disabled = !0;
    try {
        Qm ||= await Promise.resolve(window.__A.demo);
    } catch (t) {
        return (
            console.error(t),
                (xt("load").textContent = "Không tải được phòng trình diễn. Hãy tải lại trang rồi thử lại."),
                (s.disabled = !1),
                !1
        );
    }
    return ((s.disabled = !1), !Rn);
}
async function $y(s = 0, t = 0, e = "enter") {
    if (!($t || pe || !(await s5(xt("galBtn"))))) {
        (hn.reset(),
            (Jm = ue),
            (ue = Qm),
            vt.setData(ue),
            Ne.clear(),
            zn.clear(),
            Oe.clear(),
            (xt("packBox").hidden = !0),
            (mn = -1),
            (Te = null),
            (Ci = null),
            (ds = null),
            (Rn = !0),
            (oi = !1),
            (xt("start").hidden =
                xt("end").hidden =
                    xt("paused").hidden =
                        xt("hud").hidden =
                            xt("tip").hidden =
                                !0),
            (xt("toast").textContent = ""),
            (xt("gal").hidden = !1),
            (Km = vt.fog ? vt.fog.level : 1));
        try {
            yn.start();
        } catch {}
        (($t = new $f(ue, {
            exit: t1,
            onGame: (n) => {
                ((mt = n), (Os = 0), vt.reset(n), vt.fog && (vt.fog.level = 0), $t && nd(0));
            },
        })),
            $t.show(s, t, e),
            nd(0));
    }
}
async function Yy(s = 0) {
    if (!($t || pe) && (await s5(xt("demoBtn")))) {
        (hn.reset(),
            (Jm = ue),
            (ue = Qm),
            vt.setData(ue),
            ($t = new jf(ue)),
            Ne.clear(),
            zn.clear(),
            Oe.clear(),
            (xt("packBox").hidden = !0),
            (mn = -1),
            (Te = null),
            (Ci = null),
            (ds = null),
            (Rn = !0),
            (oi = !1),
            (xt("start").hidden =
                xt("end").hidden =
                    xt("paused").hidden =
                        xt("hud").hidden =
                            xt("tip").hidden =
                                !0),
            (xt("toast").textContent = ""),
            (xt("demo").hidden = !1),
            (xt("dScenes").hidden = !0),
            (Km = vt.fog ? vt.fog.level : 1));
        try {
            yn.start();
        } catch {}
        (xt("dScenes").childElementCount ||
        xc.forEach((t, e) => {
            let n = document.createElement("button");
            ((n.textContent = `${e + 1}. ${t.name}`),
                (n.onclick = () => {
                    ((xt("dScenes").hidden = !0), bo(e));
                }),
                xt("dScenes").append(n));
        }),
            bo(s));
    }
}
function bo(s) {
    ((mt = $t.load(s)), (Os = 0), vt.reset(mt), vt.fog && (vt.fog.level = 0));
    let t = $t.scene;
    ((xt("dName").textContent = t.name),
        (xt("dNum").textContent = `Cảnh ${$t.i + 1}/${xc.length}`),
        (xt("dText").textContent = t.text),
        [...xt("dScenes").children].forEach((e, n) => e.classList.toggle("on", n === $t.i)),
        il(),
        nd(0));
}
function il() {
    ((xt("dSpeed").textContent =
        "Tốc độ " + ($t.speed === 1 ? "1×" : $t.speed === 0.5 ? "½×" : "¼×")),
        (xt("dFreeze").textContent = $t.frozen ? "Chạy tiếp" : "Dừng hình"),
        xt("dFreeze").classList.toggle("on", $t.frozen),
        (xt("dAuto").textContent = $t.auto ? "Tự chuyển: bật" : "Lặp lại cảnh này"));
}
function nd(s) {
    if ($t.manualCam) return;
    let t = $t.camera(),
        e = ($t.panel || xt("demo")).offsetHeight + 12,
        n = Ge < pi ? 0.9 : 1,
        i = Math.max(Math.max(1.9, Ge / 700), Math.min(36, Ge / (t.w * n), (pi - e) / (t.d * $e))),
        r = s ? 1 - Math.exp(-s * 3.2) : 1;
    ((vt.zoom *= Math.pow(i / vt.zoom, r)),
        (vt.cx += (t.x - vt.cx) * r),
        (vt.cz += (t.z - vt.cz) * r),
        camPan(0, (e / 2 / (vt.zoom * $e)) * r));
}
function dE(s) {
    let t = $t.frozen || document.hidden ? 0 : $t.speed;
    if (t) {
        Os += s * t;
        let n = 0;
        for (; Os >= ca && n < 4;) (mt.step(ca), $t.tick(), (Os -= ca), n++);
        n === 4 && (Os = 0);
    }
    let e = (900 * s) / vt.zoom;
    for (let [n, i, r] of [
        ["KeyA", -1, 0],
        ["ArrowLeft", -1, 0],
        ["KeyD", 1, 0],
        ["ArrowRight", 1, 0],
        ["KeyW", 0, -1],
        ["ArrowUp", 0, -1],
        ["KeyS", 0, 1],
        ["ArrowDown", 0, 1],
    ])
        di.has(n) && (($t.manualCam = !0), camPan(i * e, (r * e) / $e), rl());
    for (let n of mt.events) (vt.event(n), yn.event(n), $t.event(n));
    if (
        ((mt.events.length = 0),
            nd(s),
            yn.listen(vt.cx, vt.cz, Ge / 2 / vt.zoom),
            vt.draw(mt, s * t),
            Wt.setTransform(po, 0, 0, po, 0, 0),
            Wt.clearRect(0, 0, Ge, pi),
            $t.gallery)
    )
        return $t.overlay(Wt, vt);
    ((xt("dProg").style.width = Math.min(100, (mt.time / $t.scene.dur) * 100) + "%"),
    t && $t.over && bo($t.auto ? $t.i + 1 : $t.i));
}
function t1() {
    (($t = null),
        (Rn = !1),
        di.clear(),
        (ue = Jm),
        vt.setData(ue),
        (mt = new Ki(ue, 10)),
        vt.reset(mt),
        (vt.zoom = 9),
        sl(70, ue.h / 2),
        (xt("demo").hidden = !0),
        (xt("gal").hidden = !0),
        (xt("start").hidden = !1),
    vt.fog && (vt.fog.level = Km));
}
xt("dPrev").onclick = () => bo($t.i - 1);
xt("dNext").onclick = () => bo($t.i + 1);
xt("dReplay").onclick = () => bo($t.i);
xt("dFreeze").onclick = (s) => {
    (($t.frozen = !$t.frozen), il(), s.target.blur());
};
xt("dSpeed").onclick = (s) => {
    (($t.speed = $t.speed === 1 ? 0.5 : $t.speed === 0.5 ? 0.25 : 1),
        ($t.userSpeed = $t.speed),
        il(),
        s.target.blur());
};
xt("dAuto").onclick = (s) => {
    (($t.auto = !$t.auto), il(), s.target.blur());
};
xt("dList").onclick = (s) => {
    ((xt("dScenes").hidden = !xt("dScenes").hidden), s.target.blur());
};
xt("dExit").onclick = t1;
function sl(s, t) {
    ((vt.cx = s), (vt.cz = t), rl());
}
function rl() {
    let s = Ge / 2 / vt.zoom,
        t = pi / 2 / (vt.zoom * $e),
        e = (n, i, r) => (i > r ? (i + r) / 2 : Math.max(i, Math.min(r, n)));
    /* hướng nhìn chéo: giữ tâm camera trong bản đồ (nới thêm một chút), không còn khớp theo mép màn hình */
    if (pe) {
        ((vt.cx = e(vt.cx, -s * 0.5, ue.w + s * 0.5)), (vt.cz = e(vt.cz, -t * 0.5, ue.h + t * 0.5)));
        return;
    }
    ((vt.cx = e(vt.cx, -20, ue.w + 20)), (vt.cz = e(vt.cz, -20, ue.h + 20)));
}
function e1() {
    ((Ge = innerWidth),
        (pi = innerHeight),
        (po = Math.min(devicePixelRatio || 1, vt.useGlow ? 1.35 : 1.5) * ResK),
        vt.resize(Ge, pi, po),
        (Pi.width = Ge * po),
        (Pi.height = pi * po));
}
addEventListener("resize", () => {
    if (!vt) return;
    let s = Ge;
    (e1(), pe && s !== Ge && pe.look(!1));
});
