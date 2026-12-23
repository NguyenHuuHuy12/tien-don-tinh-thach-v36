
var pE = ["#cdd8f5", "#ff86b4", "#6affb0"];
var id = (s) =>
    s
        .map((t, e) => (t ? `<span style="color:${pE[e]}">${t}</span>` : ""))
        .filter(Boolean)
        .join("·");
var jy = (s) => s.replace(/^(Key|Digit)/, "").replace("Minus", "-").replace("Equal", "=");
var r5 = [
    ["", "Đạn thường"],
    ["chay", "Đạn cháy"],
    ["hat_nhan", "Đạn hạt nhân"],
];
var mE = "quan";
var o5 = (s) => (oe[s].shield || s === "vien_cong_nghe" ? "che" : "xay");
function ua(s) {
    mE = s;
    for (let t of xt("bar").querySelectorAll("[data-tab]")) t.hidden = t.dataset.tab !== s;
    for (let t of xt("tabs").children) t.classList.toggle("on", t.dataset.v === s);
    xt("bar").scrollLeft = 0;
}
/* nhóm binh chủng ở ô chọn quân */
var UGRP = [
    ["Bộ binh", ["xa_thu", "ban_tia", "ong_phong", "cong_binh", "khien", "phao_thu"]],
    ["Siêu chiến binh", ["sm"]],
    ["Thiết giáp", ["xe_tang", "phun_lua", "phong_khong"]],
    ["Không quân", []],
    ["Pháo binh", ["phao", "ten_lua", "cong_thanh"]],
    ["Titan", ["titan", "titan36"]],
];
function a5() {
    let s = xt("bar");
    s.textContent = "";
    let t = document.createElement("div");
    ((t.id = "tabs"), s.append(t));
    let e = document.createElement("div");
    e.id = "acts";
    for (let [r, o] of [
        ["quan", "Quân"],
        ["xay", "Công trình"],
        ["che", "Bảo hộ"],
        ["cap", "Nâng cấp"],
    ]) {
        let a = document.createElement("button");
        ((a.textContent = o),
            (a.dataset.v = r),
            (a.onclick = () => {
                (ua(r), a.blur());
            }),
            t.append(a));
    }
    let n = (r, o, a, c, l) => {
        let u = document.createElement("button");
        ((u.id = r),
            (u.innerHTML = o),
        c && (u.dataset.tab = c),
        l && (u.className = l),
            (u.onclick = () => {
                (a(), u.blur());
            }),
            (c ? s : e).append(u));
    };
    /* thẻ quân chia theo binh chủng; nhãn nhóm cùng tab "quan" nên ẩn/hiện theo tab */
    let seen = new Set();
    for (let [label, keys] of UGRP) {
        let lb = document.createElement("div");
        ((lb.className = "ugrp"), (lb.dataset.tab = "quan"), (lb.textContent = label), s.append(lb));
        let any = !1;
        for (let r of keys) {
            let o = ee[r];
            if (!o || o.hide) continue;
            any = !0;
            seen.add(r);
            n("d_" + r, `<kbd>${jy(o.code)}</kbd><img src="${Ac[r]}" alt=""><b>${o.short}</b><small>${id(o.cost)}</small>`, () => kc(r), "quan", "unit");
        }
        if (!any) {
            let e0 = document.createElement("div");
            ((e0.className = "ugrp-empty"), (e0.dataset.tab = "quan"), (e0.textContent = "Chưa có đơn vị"), s.append(e0));
        }
    }
    let rest = Object.keys(ee).filter((r) => !ee[r].hide && !seen.has(r));
    if (rest.length) {
        let lb = document.createElement("div");
        ((lb.className = "ugrp"), (lb.dataset.tab = "quan"), (lb.textContent = "Khác"), s.append(lb));
        for (let r of rest) {
            let o = ee[r];
            n("d_" + r, `<kbd>${jy(o.code)}</kbd><img src="${Ac[r]}" alt=""><b>${o.short}</b><small>${id(o.cost)}</small>`, () => kc(r), "quan", "unit");
        }
    }
    for (let [r, o] of Object.entries(oe))
        n(
            "w_" + r,
            `<kbd>${jy(o.code)}</kbd><img src="${Ac[r]}" alt=""><b>${o.short}</b><small>${id(o.cost)}</small><i></i>`,
            () => kc("b:" + r),
            o5(r),
            "unit"
        );
    n(
        "labBtn",
        "<kbd>T</kbd><b>Bảng nghiên cứu</b><small>30 đề tài, hậu cần</small>",
        () => hn.openLab(),
        "cap",
        "up"
    );
    let i = `<span class="for">${["phao", "ten_lua"].map((r) => `<span><img src="${e5(r)}" alt="">${ee[r].short}</span>`).join("")}</span>`;
    for (let r of [...Object.keys(zs), ...Object.keys(Mr)])
        n("u_" + r, (Mr[r] ? i : "") + "<b></b><small></small>", () => gE(r), "cap", "up");
    for (let [r, o] of r5)
        n("a_" + r, `${i}<b>Nạp ${o.toLowerCase()}</b><small></small>`, () => xE(r, o), "cap", "up");
    (n("strike", '<kbd>F</kbd>Pháo kích<small id="stk"></small>', () => kc(cmdKey()), "", "act"),
        n("carpet", '<kbd>8</kbd>Rải thảm<small id="crp"></small>', () => carpetGo(), "", "act"),
        n("clear", '<kbd>Esc</kbd>Bỏ chọn<small id="seln">0 quân</small>', xo, "", "act"),
        s.append(e),
        (s.onwheel = (r) => {
            Math.abs(r.deltaY) > Math.abs(r.deltaX) && (s.scrollLeft += r.deltaY);
        }),
        ua("quan"));
}
function gE(s) {
    let t = mt.upgrade(s);
    t && Pe(t, !0, 2500);
}
function xE(s, t) {
    let e = mt.defs.filter((i) => Ne.has(i.id) && (i.type === "phao" || i.type === "ten_lua")).length,
        n = mt.setWarhead(Ne, s);
    Pe(
        n ||
        (e
            ? `${e} khẩu đang chọn chuyển sang ${t.toLowerCase()}`
            : `Toàn bộ pháo và xe tên lửa chuyển sang ${t.toLowerCase()}`),
        !!n,
        2500
    );
}
function ad(s, t) {
    (pe?.userCam(), pe?.note("jump"), sl(s, t));
}
function c5() {
    let s = xt("bases");
    ((s.textContent = ""),
        mt.bases.forEach((t, e) => {
            let n = document.createElement("button");
            ((n.id = "b" + e),
                (n.innerHTML = `<span style="color:${t.color}">${t.name}</span><b></b>`),
                (n.onclick = () => {
                    (ad(t.x + (Ge / 4 / vt.zoom) * CRx, t.z + (Ge / 4 / vt.zoom) * CRz), n.blur());
                }),
                s.append(n));
        }));
}
var h5 = {
    deployed: "đang khai thác",
    packing: "đang gập",
    moving: "đang di chuyển",
    flying: "đang bay",
    deploying: "đang dựng",
    idle: "đứng chờ, không khai thác",
};
function yE(s) {
    return s.state === "packing" && s.launch
        ? "đang nạp động cơ phóng"
        : s.state === "deployed" && s.point >= 0 && mt.stock(s.x, mt.points[s.point].res) <= 0
            ? "mỏ đã cạn: phóng lên khu trước"
            : h5[s.state] +
            (s.state === "deployed" && s.launchCd > 0
                ? ` · phóng lại sau ${Math.ceil(s.launchCd)}s`
                : "");
}
function n1() {
    ttHud();
    for (let h = 0; h < 3; h++) {
        xt("r" + h).textContent = Math.floor(mt.res[h]);
        let p = mt.bases.find(
                (y) => y.state === "deployed" && y.point >= 0 && mt.points[y.point].res === h
            ),
            d = mt.income(h);
        ((xt("m" + h).textContent = d > 0 ? `+${+d.toFixed(2)}/s` : "ngừng"),
            (xt("m" + h).style.color =
                p && mt.stock(p.x, h) > 0 ? "#6fe3a0" : d > 0 ? "#ffb43a" : "#ff6a80"));
        let f = xt("s" + h);
        if (!mt.sectors) {
            f.hidden = !0;
            continue;
        }
        let x = p || mt.bases[h],
            g = mt.sectorOf(x.x),
            m = mt.sectors[g].left[h];
        ((f.hidden = !1),
            (f.textContent =
                m <= 0 ? `khu ${g || "nhà"} đã cạn` : `khu ${g || "nhà"} còn ${Math.ceil(m)}`),
            (f.style.color = m <= 0 ? "#ff6a80" : m <= mt.stockFull[h] * 0.2 ? "#ffb43a" : "#93a3c8"));
    }
    let s = Math.max(0, Math.ceil(mt.timeToWave)),
        t = `${(s / 60) | 0}:${String(s % 60).padStart(2, "0")}`,
        e = mt.wave >= mt.total;
    xt("wt").textContent = pe
        ? pe.step?.keep
            ? mt.wave > 5
                ? "Đợt tập"
                : `Đợt tập · ${t}`
            : "Sân tập"
        : e
            ? `Đợt cuối ${mt.wave}/${mt.total}`
            : `Đợt ${mt.wave + 1}/${mt.total} · ${t}`;
    let n = !pe && mt.diff > 1;
    (xt("wt").classList.toggle("asia", n),
    n && (xt("wt").textContent = "Châu Á · " + xt("wt").textContent),
        (xt("wi").textContent =
            `quái: ${mt.foes() + mt.queue.length} · ổ còn: ${mt.mons.filter((h) => h.den).length}/${ue.dens.length} · mỏ phụ: ${mt.mines.filter((h) => h.held).length}`));
    sbHud();
    let i = pe ? !!pe.step?.keep && mt.wave <= 5 : !e;
    (xt("wave").classList.toggle("warn", i && s <= 60), (xt("call").disabled = !i));
    for (let h of Object.keys(ee)) {
        let p = xt("d_" + h);
        if (!p) continue;
        ((p.disabled = !!mt.canDrop(h)), p.classList.toggle("on", Te === h), (p.title = mt.canDrop(h)));
    }
    for (let [h, p] of Object.entries(oe)) {
        let d = xt("w_" + h),
            f = mt.canBuild(h),
            x = mt.waiting(h);
        ((d.disabled = !!f),
            d.classList.toggle("on", Te === "b:" + h),
            (d.title =
                f ||
                (x
                    ? `${p.name}: ${x} khoang đang chờ, đặt xuống là bay tới, không tốn tài nguyên`
                    : p.name)),
            (d.querySelector("i").textContent = `${mt.count(h)}/${p.max}`));
        let g = x ? `<span style="color:#7dffb0">${x} khoang · 0</span>` : id(p.cost),
            m = d.querySelector("small");
        m.dataset.v !== g && ((m.dataset.v = g), (m.innerHTML = g));
    }
    for (let h of [...Object.keys(zs), ...Object.keys(Mr)]) {
        let p = xt("u_" + h),
            d = mt.upgradeInfo(h),
            f = d.level >= d.max;
        ((p.disabled = !!d.why),
            (p.title = d.why || d.name),
            (p.querySelector("b").textContent = zs[h] ? `${d.name} ${d.level}/${d.max}` : d.name),
            (p.querySelector("small").innerHTML = f
                ? zs[h]
                    ? "đã tối đa"
                    : "đã mở khóa"
                : d.why.startsWith("Cần")
                    ? `cần ${zs[h] ? "NM Quân Sự" : "NC Tên Lửa"}`
                    : id(d.cost)));
    }
    let r = mt.defs.filter((h) => Ne.has(h.id) && (h.type === "phao" || h.type === "ten_lua"));
    for (let [h] of r5) {
        let p = xt("a_" + h);
        ((p.disabled = !!h && !mt.tech[h]),
            p.classList.toggle("on", r.length ? r.every((d) => d.ammo === h) : mt.warhead === h),
            (p.querySelector("small").textContent =
                h && !mt.tech[h]
                    ? "chưa nghiên cứu"
                    : r.length
                        ? `${r.length} khẩu đang chọn`
                        : "mọi pháo, tên lửa"));
    }
    let o = mt.strike;
    xt("strike").dataset.cmd !== String(mt.cmd) && cmdHudInit();
    mt.cmd === "infantry"
        ? ((xt("stk").textContent = mt.rainCd > 0 ? `hồi ${Math.ceil(mt.rainCd)}s` : "sẵn sàng"),
            (xt("strike").disabled = mt.rainCd > 0),
            xt("strike").classList.toggle("on", Te === "rain"))
        : ((xt("stk").textContent =
            `${o.charges}/${ao}` + (o.charges < ao ? ` · hồi ${Math.ceil(Mm - o.t)}s` : " · sẵn sàng")),
            (xt("strike").disabled = o.charges < 1),
            xt("strike").classList.toggle("on", Te === "strike"));
    {
        let q = mt.carpet;
        ((xt("crp").textContent = q.run
            ? "đang rải bom"
            : q.charges
                ? "1/1 · sẵn sàng"
                : `0/1 · hồi ${Math.ceil(180 - q.t)}s`),
            (xt("carpet").disabled = !q.charges || !!q.run));
    }
    for (let h of zn) mt.works.some((p) => p.id === h) || zn.delete(h);
    for (let h of Oe) mt.stored.some((p) => p.id === h) || Oe.delete(h);
    let a = mt.defs.filter((h) => Ne.has(h.id)).length;
    xt("seln").textContent =
        mn >= 0
            ? `căn cứ ${mt.bases[mn].name}`
            : Oe.size
                ? `${Oe.size} khoang`
                : zn.size
                    ? `${a} quân · ${zn.size} nhà`
                    : `${a} quân`;
    let c = (a >= 2 || zn.size) && xt("packBox").hidden,
        l = xt("packHint");
    if (((l.hidden = !(c || Oe.size)), !l.hidden)) {
        ((l.textContent = Oe.size
            ? `${Oe.size} khoang đã chọn: bấm chỗ đất trống để phóng tới`
            : mt.packCd > 0
                ? `Khoang đang nạp lại: ${Math.ceil(mt.packCd)}s`
                : "Vào khoang đổ bộ (phím cách)"),
            (l.disabled = !Oe.size && mt.packCd > 0),
            l.classList.toggle("info", !!Oe.size));
        let h = Math.round(innerHeight - xt("bar").getBoundingClientRect().top) + 8 + "px";
        l.style.bottom !== h && (l.style.bottom = h);
    }
    xt("packBox").hidden || f5();
    let u = Math.round(xt("top").getBoundingClientRect().bottom) + 3 + "px";
    (xt("bases").style.top !== u && (xt("bases").style.top = u),
        mt.bases.forEach((h, p) => {
            let d = xt("b" + p),
                f = d.querySelector("b"),
                x = h.hp > 0 ? Math.max(1, Math.floor((h.hp / h.max) * 100)) : 0;
            ((f.textContent = x + "%"),
                (f.className = x <= 30 ? "low" : x <= 60 ? "mid" : ""),
                (d.title = `${p + 1} · ${h.name}: ${yE(h)}`),
                d.classList.toggle("hit", h.alarm > 0),
                d.classList.toggle("on", mn === p));
        }),
        ME(),
        hn.update(),
        (xt("nd").textContent = mt.cmd ? `${mt.armyCount()}/${dc}` + ((q_) => (q_ ? ` · +${q_} viện quân` : ""))(mt.rainCount()) : `${mt.defs.length}/${dc}`),
        (xt("nhi").textContent = vt.stats.hi),
        (xt("nlo").textContent = vt.stats.lo));
}
var Pr = !1;
var Ci = null;
var nl = (s) => (s > 1 ? `+${Math.round((s - 1) * 100)}%` : "như thường");
var l5 = { P: "⚒", H: "▲", K: "◎", L: "═", A: "☣", B: "≋", D: "▭", R: "▦", X: "✦", N: "✸", M: "⛏" };
var sd = {
    P: "#ffd070",
    H: "#ffe066",
    K: "#5fb8ff",
    L: "#ffb45a",
    A: "#7dff5a",
    B: "#d0a070",
    D: "#cfd8f5",
    R: "#e6e6f5",
    X: "#9fe8ff",
    N: "#ff5d9a",
    M: "#60f0d0",
};
function bE(s, t) {
    return ue.marks.find((e) => Math.hypot(e.x - s, e.z - t) < e.r);
}
function vE(s, t) {
    let e = mt.map,
        n = e.codeAt(s, t),
        i = ui[n],
        r = mt.level(s, t),
        o = rc[r],
        a = [`<b>${i.name}</b>${r ? ` · cao cấp ${r}` : ""}`];
    r && a.push(`Tầm nhìn ${nl(o.vision)}, tầm bắn ${nl(o.range)}`);
    let c = mt.defs.filter((u) => Ne.has(u.id));
    if (
        (i.walk &&
        a.push(
            `Tốc độ đi ${Math.round(e.slow(s, t) * 100)}%${mt.terrain.dent(s, t) < -1 ? " (hố đạn)" : ""}`
        ),
            c.length)
    ) {
        let u = c.filter((h) => !e.ok(s, t, h.cls));
        a.push(
            u.length
                ? `<span class="no">${u.length}/${c.length} quân đang chọn không đứng được ở đây</span>`
                : '<span class="ok">Quân đang chọn đi được</span>'
        );
    }
    (a.push(i.build ? "Xây được (nếu nền đủ rộng, phẳng)" : "Không xây được"),
    i.acid && a.push(`<span class="no">Nguy hiểm: −${i.acid * 100}% máu tối đa mỗi giây</span>`),
        a.push(`<i>${i.note}</i>`));
    let l = bE(s, t);
    return (
        l &&
        a.push(
            `<span style="color:${sd[l.kind]}">${l5[l.kind]} ${l.id} ${l.name}</span><br><i>${l.note}</i>`
        ),
            a.join("<br>")
    );
}
function _E() {
    let s = xt("tip"),
        t = null,
        e = null;
    if (
        (Rn &&
        !oi &&
        (Ci && performance.now() < Ci.until
            ? ([t, e] = [Ci.x, Ci.y])
            : rd && !Te && !tn && (Pr || performance.now() - rd > 450) && ([t, e] = Fs)),
        t === null)
    ) {
        s.hidden = !0;
        return;
    }
    let [n, i] = vt.toGround(t, e);
    if (n < 0 || i < 0 || n >= ue.w || i >= ue.h) {
        s.hidden = !0;
        return;
    }
    ((s.innerHTML = vE(n, i)), (s.hidden = !1));
    let r = s.offsetWidth,
        o = s.offsetHeight,
        a = xt("bar").getBoundingClientRect().top || pi,
        c = xt("mini").getBoundingClientRect(),
        l = Math.max(4, Math.min(a - o - 4, e + 16)),
        u = t + 18 + r > Ge ? t - r - 14 : t + 18;
    (u + r > c.left && l + o > c.top && (u = Math.min(t - r - 14, c.left - r - 4)),
        (s.style.left = Math.max(4, u) + "px"),
        (s.style.top = l + "px"));
}
function ME() {
    let s = xt("info"),
        t = mt.defs.filter((x) => Ne.has(x.id));
    if (!t.length) {
        s.hidden = !0;
        return;
    }
    let e = t[0],
        n = ee[e.type],
        i = mt.map,
        r = i.codeAt(e.x, e.z),
        o = mt.level(e.x, e.z),
        a = i.slow(e.x, e.z),
        c = n.speed * mt.mul(e.type, "spd"),
        l = mt.rangeOf(e),
        u = n.range,
        h = [];
    (e.march && h.push('<span class="ok">hành quân: đi nhanh gấp 2,2 khi không có quái gần</span>'),
    o && h.push(`cao điểm cấp ${o}`),
    r === 3 && h.push("lội bùn"),
    r === 6 && h.push('<span class="no">đang dính axit</span>'),
    r === 4 && h.push("trong rừng tinh thể (nhìn −30%)"),
    r === 10 && n.inf && h.push("nấp tường đổ (−20% đạn thẳng)"),
    mt.terrain.dent(e.x, e.z) < -1 && h.push("dưới hố đạn"),
    e.rad && h.push('<span class="no">nhiễm xạ</span>'),
        (s.innerHTML =
            `<b>${n.name || n.short}</b>${t.length > 1 ? ` <small>+${t.length - 1} quân khác</small>` : ""}<br>Máu ${Math.ceil(e.hp)}/${Math.round(e.max)}<br>Tốc độ ${(c * a).toFixed(1)}${a < 1 ? ` <small>(gốc ${c.toFixed(1)} × ${Math.round(a * 100)}%)</small>` : ""}<br>` +
            (u
                ? `Tầm bắn ${Math.round(l)}${l > u ? ` <small>(gốc ${u} ${nl(l / u)})</small>` : ""}${n.minRange ? ` · mù gần ${n.minRange}` : ""}<br>`
                : "") +
            `Tầm nhìn ${Math.round(mt.sightAt(e.type, e.x, e.z))}<br><i>${h.join(" · ") || "đất bằng, không có hiệu ứng"}</i>`),
        (s.hidden = !1));
    let p = xt("bar").getBoundingClientRect().top,
        d = xt("bases").getBoundingClientRect(),
        f = !pe && d.bottom + 8 + s.offsetHeight < p - 4;
    ((s.style.left = (f ? d.left : d.right + 6) + "px"),
        (s.style.top = (f ? d.bottom + 8 : d.top) + "px"),
    pe &&
    Ge > 760 &&
    ((s.style.left = Ge - s.offsetWidth - 8 + "px"), (s.style.top = d.top + "px")));
}
function carpetGo() {
    let q = mt.carpet;
    if (q.run) {
        Pe("Đang rải thảm bom.", !1, 2e3);
        return;
    }
    if (q.charges < 1) {
        Pe(`Rải thảm đang hồi ${Math.ceil(180 - q.t)}s`, !0, 2e3);
        return;
    }
    let [a, b] = M5(),
        Z = ue.zones,
        nm = "";
    if (Z && Z.length) {
        let i0 = Z.findIndex((z) => z.x1 > a + 1),
            i1 = Z.length - 1 - [...Z].reverse().findIndex((z) => z.x0 < b - 1);
        i0 < 0 && (i0 = 0);
        let c = Z.findIndex((z) => vt.cx < z.x1);
        c < 0 && (c = Z.length - 1);
        c = Math.max(i0, Math.min(i1, c));
        let p = c < i1 ? c : Math.max(i0, c - 1),
            r = Math.min(i1, p + 1);
        ((a = Z[p].x0), (b = Z[r].x1), (nm = p === r ? Z[p].name : Z[p].name + " và " + Z[r].name));
    } else b = Math.min(b, a + 1800);
    mt.carpetAt(a, b) &&
    (yn.horn(),
        Pe(
            `Rải thảm: 300 quả bom, vòng nổ ${Math.round(oe.sieu_phao.splash * 1.5)}, phủ 2 khu${nm ? " " + nm : ""} (X ${Math.round(a)} đến ${Math.round(b)}).`,
            !1,
            5e3
        ));
}
function kc(s) {
    if (Te === s) {
        Te = null;
        return;
    }
    let t =
        s === "rain"
            ? mt.cmd !== "infantry"
                ? "Chỉ Tướng Bộ binh dùng được Mưa Thép Đổ Bộ"
                : mt.rainCd > 0
                    ? `Mưa Thép Đổ Bộ còn hồi ${Math.ceil(mt.rainCd)} giây`
                    : ""
            : s === "strike"
                ? mt.cmd === "infantry"
                    ? "Tướng Bộ binh dùng Mưa Thép Đổ Bộ thay cho Pháo kích"
                    : mt.strike.charges < 1
                        ? "Pháo kích đang hồi"
                        : ""
                : s.startsWith("b:")
                    ? mt.canBuild(s.slice(2))
                    : mt.canDrop(s);
    if (t) {
        Pe(t, !0, 2e3);
        return;
    }
    Te = s;
}
function xo() {
    if (SB && SB.sel) return void ((SB.sel = null), sbBuild());
    (Ne.clear(), zn.clear(), Oe.clear(), (mn = -1), (Te = null), yo());
}
function wE() {
    xo();
    for (let s of mt.defs) s.state !== "board" && Ne.add(s.id);
    for (let s of mt.works) s.packing === void 0 && zn.add(s.id);
    if (!Ne.size && !zn.size) for (let s of mt.stored) s.sealed && Oe.add(s.id);
    if (!Ne.size && !zn.size && !Oe.size)
        return Pe("Chưa có quân hay công trình nào để chọn", !0, 2e3);
    Pe(
        Oe.size
            ? `Đã chọn ${Oe.size} khoang. Bấm nơi muốn phóng tới.`
            : `Đã chọn toàn bộ ${Ne.size} quân, ${zn.size} công trình. Ấn phím cách để vào khoang đổ bộ.`,
        !1,
        3500
    );
}
function u5() {
    let s = mt.defs.filter((e) => Ne.has(e.id)).length,
        t = mt.works.filter((e) => zn.has(e.id)).length;
    if (!s && !t) return Pe("Chọn quân trước (Ctrl+A chọn tất cả) rồi ấn phím cách", !0, 2600);
    ((xt("packP").textContent = `Đang chọn ${s} quân và ${t} công trình.`),
        (xt("packBox").hidden = !1),
        f5());
}
function f5() {
    let s = mt.packCd;
    ((xt("packGo").disabled = s > 0),
        (xt("packGo").textContent =
            s > 0 ? `Khoang đang nạp lại: ${Math.ceil(s)}s` : "Vào khoang đổ bộ (Enter)"));
}
function d5() {
    let s = mt.pack(Ne, zn);
    if ((yo(), s)) return Pe(s, !0, 2500);
    (Ne.clear(),
        zn.clear(),
        (Te = null),
        pe?.note("pack"),
        Pe(
            `Đang vào khoang (${wr} giây). Xong thì bấm đúp một khoang để chọn tất cả, rồi bấm nơi muốn phóng tới.`,
            !1,
            6e3
        ));
}
function yo() {
    xt("packBox").hidden = !0;
}
function SE(s, t) {
    let e = mt.launchStored(Oe, s, t);
    if (e) return Pe(e, !0, 2800);
    (go.push({ x: s, z: t, t: 0 }), Oe.clear(), pe?.note("relaunch"));
    let n = mt.stored.filter((i) => i.w).length;
    Pe(
        "Khoang quân đang phóng: đáp theo đội hình bộ binh, thiết giáp, pháo." +
        (n
            ? ` ${n} khoang công trình ở lại: chọn xây công trình đó ở nơi mới thì nó bay tới, không tốn gì.`
            : ""),
        !1,
        6e3
    );
}
function p5(s, t) {
    let e = null,
        n = 1e9;
    for (let i of mt.stored) {
        if (!i.sealed) continue;
        let r = ki(i.type).size * Rs,
            [o, a] = vt.toScreen(i.x, vt.heightAt(i.x, i.z) + r * 0.45, i.z),
            c = Math.hypot(o - s, a - t);
        c < Math.max(18, r * 0.34 * vt.zoom) && c < n && ((n = c), (e = i));
    }
    return e;
}
var m5 = (s) => vt.heightAt(s.x, s.z) + ee[s.type].h * 0.4;
function g5(s, t) {
    let e = null,
        n = 1e9;
    for (let i of mt.defs) {
        let [r, o] = vt.toScreen(i.x, m5(i), i.z),
            a = Math.hypot(r - s, o - t);
        a < Math.max(16, i.r * vt.zoom * 1.25) && a < n && ((n = a), (e = i));
    }
    return e;
}
function EE(s, t) {
    return mt.bases.findIndex((e) => {
        let [n, i] = vt.toScreen(e.x, 4, e.z);
        return Math.hypot(n - s, (i - t) / 0.9) < kn * vt.zoom * 0.85;
    });
}
function TE(s, t) {
    return mt.works.find((e) => {
        let [n, i] = vt.toScreen(e.x, vt.heightAt(e.x, e.z) + 3, e.z);
        return Math.hypot(n - s, (i - t) / 0.9) < e.r * vt.zoom * 0.85;
    });
}
function AE(s) {
    let t = oe[s.type];
    if (s.type === "quan_sat" || s.type === "sua_chua") return;
    if (s.type === "vien_cong_nghe") return hn.openLab("boss");
    if (!pe && s.type === "nha_may") return (ua("cap"), hn.openLab("army"));
    if (oe[s.type].shield) return Pe(`${t.name}: che chở quanh nó khỏi thời tiết.`, !1, 2500);
    if (s.type === "nha_linh") {
        ((s.on = !s.on),
            Pe(
                s.on ? "Nhà lính tiếp tục tạo lính." : "Nhà lính tạm dừng. Bấm vào lần nữa để chạy lại.",
                !1,
                3e3
            ));
        return;
    }
    t.res !== void 0
        ? Pe(`${t.name}: ${co[t.res]} +50% mỗi xưởng.`, !1, 2500)
        : (ua("cap"), Pe(`${t.name}: mua nâng cấp ở thẻ "Nâng cấp" bên dưới.`, !1, 3e3));
}

var pE = ["#cdd8f5", "#ff86b4", "#6affb0"];
var id = (s) =>
  s
    .map((t, e) => (t ? `<span style="color:${pE[e]}">${t}</span>` : ""))
    .filter(Boolean)
    .join("·");
var jy = (s) => s.replace(/^(Key|Digit)/, "").replace("Minus", "-");
var r5 = [
  ["", "Đạn thường"],
  ["chay", "Đạn cháy"],
  ["hat_nhan", "Đạn hạt nhân"],
];
var mE = "quan";
var o5 = (s) => (oe[s].shield || s === "vien_cong_nghe" ? "che" : "xay");
function ua(s) {
  mE = s;
  for (let t of xt("bar").querySelectorAll("[data-tab]")) t.hidden = t.dataset.tab !== s;
  for (let t of xt("tabs").children) t.classList.toggle("on", t.dataset.v === s);
  xt("bar").scrollLeft = 0;
}
function a5() {
  let s = xt("bar");
  s.textContent = "";
  let t = document.createElement("div");
  ((t.id = "tabs"), s.append(t));
  let e = document.createElement("div");
  e.id = "acts";
  for (let [r, o] of [
    ["quan", "Quân"],
    ["xay", "Công trình"],
    ["che", "Bảo hộ"],
    ["cap", "Nâng cấp"],
  ]) {
    let a = document.createElement("button");
    ((a.textContent = o),
      (a.dataset.v = r),
      (a.onclick = () => {
        (ua(r), a.blur());
      }),
      t.append(a));
  }
  let n = (r, o, a, c, l) => {
    let u = document.createElement("button");
    ((u.id = r),
      (u.innerHTML = o),
      c && (u.dataset.tab = c),
      l && (u.className = l),
      (u.onclick = () => {
        (a(), u.blur());
      }),
      (c ? s : e).append(u));
  };
  for (let [r, o] of Object.entries(ee))
    n(
      "d_" + r,
      `<kbd>${jy(o.code)}</kbd><img src="${Ac[r]}" alt=""><b>${o.short}</b><small>${id(o.cost)}</small>`,
      () => kc(r),
      "quan",
      "unit"
    );
  for (let [r, o] of Object.entries(oe))
    n(
      "w_" + r,
      `<kbd>${jy(o.code)}</kbd><img src="${Ac[r]}" alt=""><b>${o.short}</b><small>${id(o.cost)}</small><i></i>`,
      () => kc("b:" + r),
      o5(r),
      "unit"
    );
  n(
    "labBtn",
    "<kbd>T</kbd><b>Bảng nghiên cứu</b><small>30 đề tài, hậu cần</small>",
    () => hn.openLab(),
    "cap",
    "up"
  );
  let i = `<span class="for">${["phao", "ten_lua"].map((r) => `<span><img src="${e5(r)}" alt="">${ee[r].short}</span>`).join("")}</span>`;
  for (let r of [...Object.keys(zs), ...Object.keys(Mr)])
    n("u_" + r, (Mr[r] ? i : "") + "<b></b><small></small>", () => gE(r), "cap", "up");
  for (let [r, o] of r5)
    n("a_" + r, `${i}<b>Nạp ${o.toLowerCase()}</b><small></small>`, () => xE(r, o), "cap", "up");
  (n("strike", '<kbd>F</kbd>Pháo kích<small id="stk"></small>', () => kc("strike"), "", "act"),
    n("carpet", '<kbd>8</kbd>Rải thảm<small id="crp"></small>', () => carpetGo(), "", "act"),
    n("clear", '<kbd>Esc</kbd>Bỏ chọn<small id="seln">0 quân</small>', xo, "", "act"),
    s.append(e),
    (s.onwheel = (r) => {
      Math.abs(r.deltaY) > Math.abs(r.deltaX) && (s.scrollLeft += r.deltaY);
    }),
    ua("quan"));
}
function gE(s) {
  let t = mt.upgrade(s);
  t && Pe(t, !0, 2500);
}
function xE(s, t) {
  let e = mt.defs.filter((i) => Ne.has(i.id) && (i.type === "phao" || i.type === "ten_lua")).length,
    n = mt.setWarhead(Ne, s);
  Pe(
    n ||
      (e
        ? `${e} khẩu đang chọn chuyển sang ${t.toLowerCase()}`
        : `Toàn bộ pháo và xe tên lửa chuyển sang ${t.toLowerCase()}`),
    !!n,
    2500
  );
}
function ad(s, t) {
  (pe?.userCam(), pe?.note("jump"), sl(s, t));
}
function c5() {
  let s = xt("bases");
  ((s.textContent = ""),
    mt.bases.forEach((t, e) => {
      let n = document.createElement("button");
      ((n.id = "b" + e),
        (n.innerHTML = `<span style="color:${t.color}">${t.name}</span><b></b>`),
        (n.onclick = () => {
          (ad(t.x + Ge / 2 / vt.zoom - 20, t.z), n.blur());
        }),
        s.append(n));
    }));
}
var h5 = {
  deployed: "đang khai thác",
  packing: "đang gập",
  moving: "đang di chuyển",
  flying: "đang bay",
  deploying: "đang dựng",
  idle: "đứng chờ, không khai thác",
};
function yE(s) {
  return s.state === "packing" && s.launch
    ? "đang nạp động cơ phóng"
    : s.state === "deployed" && s.point >= 0 && mt.stock(s.x, mt.points[s.point].res) <= 0
      ? "mỏ đã cạn: phóng lên khu trước"
      : h5[s.state] +
        (s.state === "deployed" && s.launchCd > 0
          ? ` · phóng lại sau ${Math.ceil(s.launchCd)}s`
          : "");
}
function n1() {
  for (let h = 0; h < 3; h++) {
    xt("r" + h).textContent = Math.floor(mt.res[h]);
    let p = mt.bases.find(
        (y) => y.state === "deployed" && y.point >= 0 && mt.points[y.point].res === h
      ),
      d = mt.income(h);
    ((xt("m" + h).textContent = d > 0 ? `+${+d.toFixed(2)}/s` : "ngừng"),
      (xt("m" + h).style.color =
        p && mt.stock(p.x, h) > 0 ? "#6fe3a0" : d > 0 ? "#ffb43a" : "#ff6a80"));
    let f = xt("s" + h);
    if (!mt.sectors) {
      f.hidden = !0;
      continue;
    }
    let x = p || mt.bases[h],
      g = mt.sectorOf(x.x),
      m = mt.sectors[g].left[h];
    ((f.hidden = !1),
      (f.textContent =
        m <= 0 ? `khu ${g || "nhà"} đã cạn` : `khu ${g || "nhà"} còn ${Math.ceil(m)}`),
      (f.style.color = m <= 0 ? "#ff6a80" : m <= mt.stockFull[h] * 0.2 ? "#ffb43a" : "#93a3c8"));
  }
  let s = Math.max(0, Math.ceil(mt.timeToWave)),
    t = `${(s / 60) | 0}:${String(s % 60).padStart(2, "0")}`,
    e = mt.wave >= mt.total;
  xt("wt").textContent = pe
    ? pe.step?.keep
      ? mt.wave > 5
        ? "Đợt tập"
        : `Đợt tập · ${t}`
      : "Sân tập"
    : e
      ? `Đợt cuối ${mt.wave}/${mt.total}`
      : `Đợt ${mt.wave + 1}/${mt.total} · ${t}`;
  let n = !pe && mt.diff > 1;
  (xt("wt").classList.toggle("asia", n),
    n && (xt("wt").textContent = "Châu Á · " + xt("wt").textContent),
    (xt("wi").textContent =
      `quái: ${mt.foes() + mt.queue.length} · ổ còn: ${mt.mons.filter((h) => h.den).length}/${ue.dens.length} · mỏ phụ: ${mt.mines.filter((h) => h.held).length}`));
  let i = pe ? !!pe.step?.keep && mt.wave <= 5 : !e;
  (xt("wave").classList.toggle("warn", i && s <= 60), (xt("call").disabled = !i));
  for (let h of Object.keys(ee)) {
    let p = xt("d_" + h);
    ((p.disabled = !!mt.canDrop(h)), p.classList.toggle("on", Te === h), (p.title = mt.canDrop(h)));
  }
  for (let [h, p] of Object.entries(oe)) {
    let d = xt("w_" + h),
      f = mt.canBuild(h),
      x = mt.waiting(h);
    ((d.disabled = !!f),
      d.classList.toggle("on", Te === "b:" + h),
      (d.title =
        f ||
        (x
          ? `${p.name}: ${x} khoang đang chờ, đặt xuống là bay tới, không tốn tài nguyên`
          : p.name)),
      (d.querySelector("i").textContent = `${mt.count(h)}/${p.max}`));
    let g = x ? `<span style="color:#7dffb0">${x} khoang · 0</span>` : id(p.cost),
      m = d.querySelector("small");
    m.dataset.v !== g && ((m.dataset.v = g), (m.innerHTML = g));
  }
  for (let h of [...Object.keys(zs), ...Object.keys(Mr)]) {
    let p = xt("u_" + h),
      d = mt.upgradeInfo(h),
      f = d.level >= d.max;
    ((p.disabled = !!d.why),
      (p.title = d.why || d.name),
      (p.querySelector("b").textContent = zs[h] ? `${d.name} ${d.level}/${d.max}` : d.name),
      (p.querySelector("small").innerHTML = f
        ? zs[h]
          ? "đã tối đa"
          : "đã mở khóa"
        : d.why.startsWith("Cần")
          ? `cần ${zs[h] ? "NM Quân Sự" : "NC Tên Lửa"}`
          : id(d.cost)));
  }
  let r = mt.defs.filter((h) => Ne.has(h.id) && (h.type === "phao" || h.type === "ten_lua"));
  for (let [h] of r5) {
    let p = xt("a_" + h);
    ((p.disabled = !!h && !mt.tech[h]),
      p.classList.toggle("on", r.length ? r.every((d) => d.ammo === h) : mt.warhead === h),
      (p.querySelector("small").textContent =
        h && !mt.tech[h]
          ? "chưa nghiên cứu"
          : r.length
            ? `${r.length} khẩu đang chọn`
            : "mọi pháo, tên lửa"));
  }
  let o = mt.strike;
  ((xt("stk").textContent =
    `${o.charges}/${ao}` + (o.charges < ao ? ` · hồi ${Math.ceil(Mm - o.t)}s` : " · sẵn sàng")),
    (xt("strike").disabled = o.charges < 1),
    xt("strike").classList.toggle("on", Te === "strike"));
  {
    let q = mt.carpet;
    ((xt("crp").textContent = q.run
      ? "đang rải bom"
      : q.charges
        ? "1/1 · sẵn sàng"
        : `0/1 · hồi ${Math.ceil(180 - q.t)}s`),
      (xt("carpet").disabled = !q.charges || !!q.run));
  }
  for (let h of zn) mt.works.some((p) => p.id === h) || zn.delete(h);
  for (let h of Oe) mt.stored.some((p) => p.id === h) || Oe.delete(h);
  let a = mt.defs.filter((h) => Ne.has(h.id)).length;
  xt("seln").textContent =
    mn >= 0
      ? `căn cứ ${mt.bases[mn].name}`
      : Oe.size
        ? `${Oe.size} khoang`
        : zn.size
          ? `${a} quân · ${zn.size} nhà`
          : `${a} quân`;
  let c = (a >= 2 || zn.size) && xt("packBox").hidden,
    l = xt("packHint");
  if (((l.hidden = !(c || Oe.size)), !l.hidden)) {
    ((l.textContent = Oe.size
      ? `${Oe.size} khoang đã chọn: bấm chỗ đất trống để phóng tới`
      : mt.packCd > 0
        ? `Khoang đang nạp lại: ${Math.ceil(mt.packCd)}s`
        : "Vào khoang đổ bộ (phím cách)"),
      (l.disabled = !Oe.size && mt.packCd > 0),
      l.classList.toggle("info", !!Oe.size));
    let h = Math.round(innerHeight - xt("bar").getBoundingClientRect().top) + 8 + "px";
    l.style.bottom !== h && (l.style.bottom = h);
  }
  xt("packBox").hidden || f5();
  let u = Math.round(xt("top").getBoundingClientRect().bottom) + 3 + "px";
  (xt("bases").style.top !== u && (xt("bases").style.top = u),
    mt.bases.forEach((h, p) => {
      let d = xt("b" + p),
        f = d.querySelector("b"),
        x = h.hp > 0 ? Math.max(1, Math.floor((h.hp / h.max) * 100)) : 0;
      ((f.textContent = x + "%"),
        (f.className = x <= 30 ? "low" : x <= 60 ? "mid" : ""),
        (d.title = `${p + 1} · ${h.name}: ${yE(h)}`),
        d.classList.toggle("hit", h.alarm > 0),
        d.classList.toggle("on", mn === p));
    }),
    ME(),
    hn.update(),
    (xt("nd").textContent = `${mt.defs.length}/${dc}`),
    (xt("nhi").textContent = vt.stats.hi),
    (xt("nlo").textContent = vt.stats.lo));
}
var Pr = !1;
var Ci = null;
var nl = (s) => (s > 1 ? `+${Math.round((s - 1) * 100)}%` : "như thường");
var l5 = { P: "⚒", H: "▲", K: "◎", L: "═", A: "☣", B: "≋", D: "▭", R: "▦", X: "✦", N: "✸", M: "⛏" };
var sd = {
  P: "#ffd070",
  H: "#ffe066",
  K: "#5fb8ff",
  L: "#ffb45a",
  A: "#7dff5a",
  B: "#d0a070",
  D: "#cfd8f5",
  R: "#e6e6f5",
  X: "#9fe8ff",
  N: "#ff5d9a",
  M: "#60f0d0",
};
function bE(s, t) {
  return ue.marks.find((e) => Math.hypot(e.x - s, e.z - t) < e.r);
}
function vE(s, t) {
  let e = mt.map,
    n = e.codeAt(s, t),
    i = ui[n],
    r = mt.level(s, t),
    o = rc[r],
    a = [`<b>${i.name}</b>${r ? ` · cao cấp ${r}` : ""}`];
  r && a.push(`Tầm nhìn ${nl(o.vision)}, tầm bắn ${nl(o.range)}`);
  let c = mt.defs.filter((u) => Ne.has(u.id));
  if (
    (i.walk &&
      a.push(
        `Tốc độ đi ${Math.round(e.slow(s, t) * 100)}%${mt.terrain.dent(s, t) < -1 ? " (hố đạn)" : ""}`
      ),
    c.length)
  ) {
    let u = c.filter((h) => !e.ok(s, t, h.cls));
    a.push(
      u.length
        ? `<span class="no">${u.length}/${c.length} quân đang chọn không đứng được ở đây</span>`
        : '<span class="ok">Quân đang chọn đi được</span>'
    );
  }
  (a.push(i.build ? "Xây được (nếu nền đủ rộng, phẳng)" : "Không xây được"),
    i.acid && a.push(`<span class="no">Nguy hiểm: −${i.acid * 100}% máu tối đa mỗi giây</span>`),
    a.push(`<i>${i.note}</i>`));
  let l = bE(s, t);
  return (
    l &&
      a.push(
        `<span style="color:${sd[l.kind]}">${l5[l.kind]} ${l.id} ${l.name}</span><br><i>${l.note}</i>`
      ),
    a.join("<br>")
  );
}
function _E() {
  let s = xt("tip"),
    t = null,
    e = null;
  if (
    (Rn &&
      !oi &&
      (Ci && performance.now() < Ci.until
        ? ([t, e] = [Ci.x, Ci.y])
        : rd && !Te && !tn && (Pr || performance.now() - rd > 450) && ([t, e] = Fs)),
    t === null)
  ) {
    s.hidden = !0;
    return;
  }
  let [n, i] = vt.toGround(t, e);
  if (n < 0 || i < 0 || n >= ue.w || i >= ue.h) {
    s.hidden = !0;
    return;
  }
  ((s.innerHTML = vE(n, i)), (s.hidden = !1));
  let r = s.offsetWidth,
    o = s.offsetHeight,
    a = xt("bar").getBoundingClientRect().top || pi,
    c = xt("mini").getBoundingClientRect(),
    l = Math.max(4, Math.min(a - o - 4, e + 16)),
    u = t + 18 + r > Ge ? t - r - 14 : t + 18;
  (u + r > c.left && l + o > c.top && (u = Math.min(t - r - 14, c.left - r - 4)),
    (s.style.left = Math.max(4, u) + "px"),
    (s.style.top = l + "px"));
}
function ME() {
  let s = xt("info"),
    t = mt.defs.filter((x) => Ne.has(x.id));
  if (!t.length) {
    s.hidden = !0;
    return;
  }
  let e = t[0],
    n = ee[e.type],
    i = mt.map,
    r = i.codeAt(e.x, e.z),
    o = mt.level(e.x, e.z),
    a = i.slow(e.x, e.z),
    c = n.speed * mt.mul(e.type, "spd"),
    l = mt.rangeOf(e),
    u = n.range,
    h = [];
  (e.march && h.push('<span class="ok">hành quân: đi nhanh gấp 2,2 khi không có quái gần</span>'),
    o && h.push(`cao điểm cấp ${o}`),
    r === 3 && h.push("lội bùn"),
    r === 6 && h.push('<span class="no">đang dính axit</span>'),
    r === 4 && h.push("trong rừng tinh thể (nhìn −30%)"),
    r === 10 && n.inf && h.push("nấp tường đổ (−20% đạn thẳng)"),
    mt.terrain.dent(e.x, e.z) < -1 && h.push("dưới hố đạn"),
    e.rad && h.push('<span class="no">nhiễm xạ</span>'),
    (s.innerHTML =
      `<b>${n.name || n.short}</b>${t.length > 1 ? ` <small>+${t.length - 1} quân khác</small>` : ""}<br>Máu ${Math.ceil(e.hp)}/${Math.round(e.max)}<br>Tốc độ ${(c * a).toFixed(1)}${a < 1 ? ` <small>(gốc ${c.toFixed(1)} × ${Math.round(a * 100)}%)</small>` : ""}<br>` +
      (u
        ? `Tầm bắn ${Math.round(l)}${l > u ? ` <small>(gốc ${u} ${nl(l / u)})</small>` : ""}${n.minRange ? ` · mù gần ${n.minRange}` : ""}<br>`
        : "") +
      `Tầm nhìn ${Math.round(mt.sightAt(e.type, e.x, e.z))}<br><i>${h.join(" · ") || "đất bằng, không có hiệu ứng"}</i>`),
    (s.hidden = !1));
  let p = xt("bar").getBoundingClientRect().top,
    d = xt("bases").getBoundingClientRect(),
    f = !pe && d.bottom + 8 + s.offsetHeight < p - 4;
  ((s.style.left = (f ? d.left : d.right + 6) + "px"),
    (s.style.top = (f ? d.bottom + 8 : d.top) + "px"),
    pe &&
      Ge > 760 &&
      ((s.style.left = Ge - s.offsetWidth - 8 + "px"), (s.style.top = d.top + "px")));
}
function carpetGo() {
  let q = mt.carpet;
  if (q.run) {
    Pe("Đang rải thảm bom.", !1, 2e3);
    return;
  }
  if (q.charges < 1) {
    Pe(`Rải thảm đang hồi ${Math.ceil(180 - q.t)}s`, !0, 2e3);
    return;
  }
  let [a, b] = M5(),
    Z = ue.zones,
    nm = "";
  if (Z && Z.length) {
    let i0 = Z.findIndex((z) => z.x1 > a + 1),
      i1 = Z.length - 1 - [...Z].reverse().findIndex((z) => z.x0 < b - 1);
    i0 < 0 && (i0 = 0);
    let c = Z.findIndex((z) => vt.cx < z.x1);
    c < 0 && (c = Z.length - 1);
    c = Math.max(i0, Math.min(i1, c));
    let p = c < i1 ? c : Math.max(i0, c - 1),
      r = Math.min(i1, p + 1);
    ((a = Z[p].x0), (b = Z[r].x1), (nm = p === r ? Z[p].name : Z[p].name + " và " + Z[r].name));
  } else b = Math.min(b, a + 1800);
  mt.carpetAt(a, b) &&
    (yn.horn(),
    Pe(
      `Rải thảm: 300 quả bom, vòng nổ ${Math.round(oe.sieu_phao.splash * 1.5)}, phủ 2 khu${nm ? " " + nm : ""} (X ${Math.round(a)} đến ${Math.round(b)}).`,
      !1,
      5e3
    ));
}
function kc(s) {
  if (Te === s) {
    Te = null;
    return;
  }
  let t =
    s === "strike"
      ? mt.strike.charges < 1
        ? "Pháo kích đang hồi"
        : ""
      : s.startsWith("b:")
        ? mt.canBuild(s.slice(2))
        : mt.canDrop(s);
  if (t) {
    Pe(t, !0, 2e3);
    return;
  }
  Te = s;
}
function xo() {
  (Ne.clear(), zn.clear(), Oe.clear(), (mn = -1), (Te = null), yo());
}
function wE() {
  xo();
  for (let s of mt.defs) s.state !== "board" && Ne.add(s.id);
  for (let s of mt.works) s.packing === void 0 && zn.add(s.id);
  if (!Ne.size && !zn.size) for (let s of mt.stored) s.sealed && Oe.add(s.id);
  if (!Ne.size && !zn.size && !Oe.size)
    return Pe("Chưa có quân hay công trình nào để chọn", !0, 2e3);
  Pe(
    Oe.size
      ? `Đã chọn ${Oe.size} khoang. Bấm nơi muốn phóng tới.`
      : `Đã chọn toàn bộ ${Ne.size} quân, ${zn.size} công trình. Ấn phím cách để vào khoang đổ bộ.`,
    !1,
    3500
  );
}
function u5() {
  let s = mt.defs.filter((e) => Ne.has(e.id)).length,
    t = mt.works.filter((e) => zn.has(e.id)).length;
  if (!s && !t) return Pe("Chọn quân trước (Ctrl+A chọn tất cả) rồi ấn phím cách", !0, 2600);
  ((xt("packP").textContent = `Đang chọn ${s} quân và ${t} công trình.`),
    (xt("packBox").hidden = !1),
    f5());
}
function f5() {
  let s = mt.packCd;
  ((xt("packGo").disabled = s > 0),
    (xt("packGo").textContent =
      s > 0 ? `Khoang đang nạp lại: ${Math.ceil(s)}s` : "Vào khoang đổ bộ (Enter)"));
}
function d5() {
  let s = mt.pack(Ne, zn);
  if ((yo(), s)) return Pe(s, !0, 2500);
  (Ne.clear(),
    zn.clear(),
    (Te = null),
    pe?.note("pack"),
    Pe(
      `Đang vào khoang (${wr} giây). Xong thì bấm đúp một khoang để chọn tất cả, rồi bấm nơi muốn phóng tới.`,
      !1,
      6e3
    ));
}
function yo() {
  xt("packBox").hidden = !0;
}
function SE(s, t) {
  let e = mt.launchStored(Oe, s, t);
  if (e) return Pe(e, !0, 2800);
  (go.push({ x: s, z: t, t: 0 }), Oe.clear(), pe?.note("relaunch"));
  let n = mt.stored.filter((i) => i.w).length;
  Pe(
    "Khoang quân đang phóng: đáp theo đội hình bộ binh, thiết giáp, pháo." +
      (n
        ? ` ${n} khoang công trình ở lại: chọn xây công trình đó ở nơi mới thì nó bay tới, không tốn gì.`
        : ""),
    !1,
    6e3
  );
}
function p5(s, t) {
  let e = null,
    n = 1e9;
  for (let i of mt.stored) {
    if (!i.sealed) continue;
    let r = ki(i.type).size * Rs,
      [o, a] = vt.toScreen(i.x, vt.heightAt(i.x, i.z) + r * 0.45, i.z),
      c = Math.hypot(o - s, a - t);
    c < Math.max(18, r * 0.34 * vt.zoom) && c < n && ((n = c), (e = i));
  }
  return e;
}
var m5 = (s) => vt.heightAt(s.x, s.z) + ee[s.type].h * 0.4;
function g5(s, t) {
  let e = null,
    n = 1e9;
  for (let i of mt.defs) {
    let [r, o] = vt.toScreen(i.x, m5(i), i.z),
      a = Math.hypot(r - s, o - t);
    a < Math.max(16, i.r * vt.zoom * 1.25) && a < n && ((n = a), (e = i));
  }
  return e;
}
function EE(s, t) {
  return mt.bases.findIndex((e) => {
    let [n, i] = vt.toScreen(e.x, 4, e.z);
    return Math.hypot(n - s, (i - t) / 0.9) < kn * vt.zoom * 0.85;
  });
}
function TE(s, t) {
  return mt.works.find((e) => {
    let [n, i] = vt.toScreen(e.x, vt.heightAt(e.x, e.z) + 3, e.z);
    return Math.hypot(n - s, (i - t) / 0.9) < e.r * vt.zoom * 0.85;
  });
}
function AE(s) {
  let t = oe[s.type];
  if (s.type === "quan_sat" || s.type === "sua_chua") return;
  if (s.type === "vien_cong_nghe") return hn.openLab("boss");
  if (!pe && s.type === "nha_may") return (ua("cap"), hn.openLab("army"));
  if (oe[s.type].shield) return Pe(`${t.name}: che chở quanh nó khỏi thời tiết.`, !1, 2500);
  if (s.type === "nha_linh") {
    ((s.on = !s.on),
      Pe(
        s.on ? "Nhà lính tiếp tục tạo lính." : "Nhà lính tạm dừng. Bấm vào lần nữa để chạy lại.",
        !1,
        3e3
      ));
    return;
  }
  t.res !== void 0
    ? Pe(`${t.name}: ${co[t.res]} +50% mỗi xưởng.`, !1, 2500)
    : (ua("cap"), Pe(`${t.name}: mua nâng cấp ở thẻ "Nâng cấp" bên dưới.`, !1, 3e3));
}
