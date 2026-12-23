/**
 * Hai chỉ huy (chọn trong sảnh trước trận, khóa đến hết trận): Tướng Pháo binh và Tướng Bộ binh.
 * Hệ số: CMD_CFG (assets/chi_huy/commanders.json). Trận không có chỉ huy (hướng dẫn, trình diễn, chế độ cũ): mt.cmd = null,
 * mọi thứ chạy như trước (Pháo kích ở ô F).
 *  Pháo binh: chỉ phao và ten_lua: tầm tối đa x1,2 (giữ tầm tối thiểu), chu kỳ bắn x0,8 (loạt tên lửa giữ khoảng cách từng quả).
 *             Chiêu F: Pháo kích hiện có, không nhân nội tại.
 *  Bộ binh:   bộ binh +25% máu, +20% sát thương (Thợ Sửa không tăng sát thương); Praetor/Inferno/Atlas +15% máu, +15% sát thương.
 *             Chiêu F: Mưa Thép Đổ Bộ: 26 khoang đơn (20 bộ binh + 2 tổ SM đủ), hồi 300 giây mô phỏng, miễn phí, không tính vào giới hạn quân.
 * Titan và mọi loại ngoài danh sách cho phép không nhận gì.
 */
var CmdSel = "artillery";
try {
    let v = localStorage.getItem("tdtt_cmd");
    (v === "artillery" || v === "infantry") && (CmdSel = v);
} catch {}
const CMD_RAIN = CMD_CFG.infantry.active;
/* hệ số cho một loại quân dưới chỉ huy hiện tại (giống reference.cjs) */
function cmdK(g, type) {
    let c = g && g.cmd,
        A = CMD_CFG.artillery,
        B = CMD_CFG.infantry;
    if (!c || CMD_CFG.selection.excluded.includes(type)) return null;
    if (c === "artillery") return A.targets.includes(type) ? { range: A.passives[0].maxRangeMultiplier, cycle: A.passives[1].cycleMultiplier, hp: 1, dmg: 1 } : null;
    let reg = B.regular.includes(type),
        sm = B.sm.includes(type);
    if (!reg && !sm) return null;
    let [H, D] = B.passives;
    return { range: 1, cycle: 1, hp: sm ? H.smMaxHp : H.regularMaxHp, dmg: sm ? D.smDamage : D.excluded.includes(type) ? 1 : D.regularDamage };
}
/* quân chính quy (không tính viện quân Mưa Thép): quân trên bản đồ, khoang quân chưa đáp, hàng trong căn cứ, khoang đã khóa */
Ki.prototype.armyCount = function () {
    let rain = (u) => u && u.source === "steelRain",
        n = 0;
    for (let d of this.defs) rain(d) || n++;
    for (let p of this.pods) !p.done && p.kind === "unit" && !rain(p.carry || p) && n++;
    for (let b of this.bases) for (let c of b.cargo || []) rain(c.u) || n++;
    for (let s of this.stored) s.u && s.sealed && !rain(s.u) && n++;
    return n;
};
Ki.prototype.rainCount = function () {
    let n = 0;
    for (let d of this.defs) d.source === "steelRain" && n++;
    for (let p of this.pods) !p.done && p.kind === "unit" && (p.carry || p).source === "steelRain" && n++;
    for (let b of this.bases) for (let c of b.cargo || []) c.u && c.u.source === "steelRain" && n++;
    for (let s of this.stored) s.u && s.sealed && s.u.source === "steelRain" && n++;
    return n;
};
/* SM chính quy (mua), kể cả đang trong khoang */
Ki.prototype.regularSM = function () {
    let n = 0;
    for (let u of this.everyUnit()) SM_TYPES.includes(u.type) && u.hp > 0 && u.source !== "steelRain" && n++;
    for (let p of this.pods) !p.done && p.kind === "unit" && !p.carry && SM_TYPES.includes(p.type) && p.source !== "steelRain" && n++;
    return n;
};
/* ---------------- Mưa Thép Đổ Bộ ---------------- */
var RAIN_ROLE = {
    praetor: [16, 0, 12],
    khien: [14, 0, 26],
    inferno: [2, 1, 18],
    xa_thu: [0, 0, 18],
    phao_thu: [0, 0, 10],
    ong_phong: [-12, 0, 16],
    ban_tia: [-12, 0, 8],
    atlas: [-22, 0, 14],
    cong_binh: [-22, 0, 0],
};
/* hướng địch đông nhất quanh tâm, hoặc hướng từ căn cứ gần nhất tới tâm */
Ki.prototype.rainDir = function (x, z) {
    let sx = 0,
        sz = 0,
        c = 0;
    this.mhash.each(x, z, 170, (m) => {
        if (m.hp <= 0 || m.under || m.den) return;
        let d = At(m.x - x, m.z - z);
        if (d < 1 || d > 160 || !this.canSee(m)) return;
        sx += (m.x - x) / d;
        sz += (m.z - z) / d;
        c++;
    });
    if (c && Math.hypot(sx, sz) > 0.2) return Math.atan2(sx, sz);
    let b = this.bases.filter((q) => q.hp > 0).sort((p, q) => At(p.x - x, p.z - z) - At(q.x - x, q.z - z))[0];
    return b ? Math.atan2(x - b.x, z - b.z) : Math.PI / 2;
};
/* 26 điểm đáp hợp lệ (cỡ, lớp di chuyển, khoảng cách giữa khoang, địa hình, vùng cấm gần ổ quái), trong 30 ô quanh tâm */
Ki.prototype.rainPlan = function (x, z) {
    let R = CMD_RAIN.radius;
    if (this.nearDen(x, z)) return { err: "Tâm quá gần ổ quái" };
    if (!this.map.ok(x, z)) return { err: "Tâm không đặt quân được" };
    let a = this.rainDir(x, z),
        fx = Math.sin(a),
        fz = Math.cos(a),
        rx = fz,
        rz = -fx,
        out = [],
        castWaves = CMD_RAIN.wavesFromConfirmSec;
    for (let w of castWaves) {
        let n = Object.values(w.units).reduce((p, q) => p + q, 0),
            j = 0;
        for (let [type, cnt] of Object.entries(w.units))
            for (let i = 0; i < cnt; i++) {
                let role = RAIN_ROLE[type] || [0, 0, 12],
                    lat = role[1] ? (i % 2 ? -role[2] : role[2]) : cnt > 1 ? ((i / (cnt - 1)) * 2 - 1) * role[2] : 0,
                    fwd = role[0] + (type === "xa_thu" ? (i % 2 ? -4 : 4) : 0),
                    px = x + fx * fwd + rx * lat,
                    pz = z + fz * fwd + rz * lat,
                    cls = ee[type].cls,
                    gap = Math.max(4, ee[type].r * 1.6 + 2),
                    ok = (qx, qz) =>
                        At(qx - x, qz - z) <= R &&
                        this.map.ok(qx, qz, cls) &&
                        !this.nearDen(qx, qz) &&
                        out.every((o) => At(o.x - qx, o.z - qz) >= Math.max(gap, o.gap)),
                    spot = ok(px, pz) ? [px, pz] : null;
                for (let r = 3; !spot && r <= R; r += 3)
                    for (let k = 0; k < 12 && !spot; k++) {
                        let ang = (k / 12) * Math.PI * 2,
                            qx = px + Math.cos(ang) * r,
                            qz = pz + Math.sin(ang) * r;
                        ok(qx, qz) && (spot = [qx, qz]);
                    }
                /* hết chỗ quanh ô đội hình: lấy chỗ trống bất kỳ trong vòng, từ tâm ra ngoài */
                for (let r = 0; !spot && r <= R; r += 2)
                    for (let k = 0, K = Math.max(1, Math.round(r * 1.2)); k < K && !spot; k++) {
                        let ang = (k / K) * Math.PI * 2 + r,
                            qx = x + Math.cos(ang) * r,
                            qz = z + Math.sin(ang) * r;
                        ok(qx, qz) && (spot = [qx, qz]);
                    }
                if (!spot) return { err: "Không đủ chỗ đáp cho 26 quân trong vòng 30 ô: hãy chọn tâm khác" };
                out.push({ type, x: spot[0], z: spot[1], gap, t: w.start + ((w.end - w.start) * j++) / n, wing: SM_TYPES.includes(type) ? i : -1 });
            }
    }
    return { slots: out, dir: a };
};
/* lý do không dùng được tại (x, z), cho vòng xem trước; tính lại tối đa 6 lần mỗi giây */
Ki.prototype.rainWhy = function (x, z) {
    if (this.cmd !== "infantry") return "Chỉ Tướng Bộ binh dùng được Mưa Thép Đổ Bộ";
    if (this.state !== "play") return "Trận đã kết thúc";
    if (this.rainCd > 0) return `Mưa Thép Đổ Bộ còn hồi ${Math.ceil(this.rainCd)} giây`;
    let now = performance.now(),
        C = this.rainWC;
    if (C && now - C.t < 160 && At(C.x - x, C.z - z) < 2) return C.w;
    let w = this.rainPlan(x, z).err || "";
    this.rainWC = { t: now, x, z, w };
    return w;
};
/* xác nhận: thả 26 khoang đơn ngay, thời gian rơi = mốc chạm đất (dropPod tự cộng weather.dropDelay đúng một lần) */
Ki.prototype.steelRain = function (x, z) {
    if (this.cmd !== "infantry") return "Chỉ Tướng Bộ binh dùng được Mưa Thép Đổ Bộ";
    if (this.state !== "play") return "Trận đã kết thúc";
    if (this.rainCd > 0) return `Mưa Thép Đổ Bộ còn hồi ${Math.ceil(this.rainCd)} giây`;
    let P = this.rainPlan(x, z);
    if (P.err) return P.err;
    let cast = (this.rainN = (this.rainN || 0) + 1);
    for (let s of P.slots)
        this.dropPod(s.type, s.x, s.z, s.t, {
            source: "steelRain",
            castId: cast,
            teamId: s.wing >= 0 ? `rain/${cast}/${s.wing}` : null,
            first: 1,
        });
    this.rainCd = CMD_RAIN.cooldownSec;
    this.events.push({ k: "rain", x, z, r: CMD_RAIN.radius, cast });
    return "";
};
/* gắn nguồn quân khi khoang đáp (gọi trong stepPods) */
function cmdLanded(g, pod, n) {
    if (!n) return;
    if (pod.first) {
        n.rainProtU = g.time + CMD_RAIN.protectionSec;
        n.rainSpdU = g.time + CMD_RAIN.moveSec;
    }
}
/* ---------------- Giao diện: chọn chỉ huy trong sảnh ---------------- */
function cmdLobby() {
    if (xt("cmdPick")) return;
    let box = document.createElement("section");
    box.id = "cmdPick";
    let card = (k, cls) =>
        `<button class="cmd-card ${cls}" data-k="${k}" role="radio" aria-checked="false"><img src="${CMD_CFG[k].portrait}" alt="" draggable="false"><i class="cmd-tick" aria-hidden="true">✓</i><span class="cmd-name">${CMD_CFG[k].name}</span></button>`;
    box.innerHTML = `<p class="st-label">CHỈ HUY</p><div class="cmd-row" role="radiogroup" aria-label="Chọn chỉ huy">${card("artillery", "arty")}${card("infantry", "inf")}</div><div class="cmd-info" aria-live="polite"></div>`;
    document.querySelector("#start .st-main").insertBefore(box, xt("play"));
    let info = box.querySelector(".cmd-info"),
        pick = (k) => {
            CmdSel = k;
            for (let b of box.querySelectorAll(".cmd-card")) b.setAttribute("aria-checked", b.dataset.k === k);
            let C = CMD_CFG[k];
            info.className = "cmd-info " + (k === "artillery" ? "arty" : "inf");
            info.innerHTML =
                `<b>${C.name}</b><ul>` +
                C.passives.map((p) => `<li><em>Nội tại · ${p.name}</em>${cmdPasText(k, p)}</li>`).join("") +
                `<li class="cmd-f"><em><kbd>F</kbd> ${C.active.name}</em>${
                    k === "artillery"
                        ? "Pháo kích như cũ: 30 quả đạn rơi khắp vòng ngắm. Nội tại không áp vào chiêu này."
                        : "Chọn tâm rồi xác nhận: 26 khoang đổ bộ (20 bộ binh và 2 tổ Praetor, Inferno, ATLAS) rơi trong 30 ô, dàn theo hướng quái đông nhất. Quân vừa đáp chịu 60% sát thương trong 5 giây, chạy nhanh 30% trong 10 giây. Hồi 300 giây, miễn phí, không tính vào giới hạn 200 quân."
                }</li></ul><small>Titan không nhận hiệu ứng của chỉ huy. Chọn xong sẽ khóa đến hết trận.</small>`;
            try {
                localStorage.setItem("tdtt_cmd", k);
            } catch {}
        };
    for (let b of box.querySelectorAll(".cmd-card")) b.onclick = () => pick(b.dataset.k);
    pick(CmdSel);
}
function cmdPasText(k, p) {
    if (k === "artillery") return p.maxRangeMultiplier ? `Pháo Binh, Xe Phóng Tên Lửa tầm tối đa x${String(p.maxRangeMultiplier).replace(".", ",")}` : `Pháo Binh, Xe Phóng Tên Lửa chu kỳ bắn x${String(p.cycleMultiplier).replace(".", ",")}`;
    return p.regularMaxHp
        ? `bộ binh +${Math.round((p.regularMaxHp - 1) * 100)}% máu tối đa, Praetor / Inferno / Atlas +${Math.round((p.smMaxHp - 1) * 100)}%`
        : `bộ binh +${Math.round((p.regularDamage - 1) * 100)}% sát thương (trừ Thợ Sửa Chữa), Praetor / Inferno / Atlas +${Math.round((p.smDamage - 1) * 100)}%`;
}
/* ô F trong trận: ảnh chỉ huy nhỏ + chiêu của chỉ huy đã chọn */
function cmdHudInit() {
    let b = xt("strike");
    if (!b || !mt) return;
    let c = mt.cmd;
    b.dataset.cmd = String(c);
    b.classList.toggle("cmd-inf", c === "infantry");
    b.classList.toggle("cmd-arty", c === "artillery");
    b.innerHTML = c
        ? `<img class="cmd-mini" src="${CMD_CFG[c].portrait}" alt=""><kbd>F</kbd>${c === "infantry" ? "Mưa Thép" : "Pháo kích"}<small id="stk"></small>`
        : '<kbd>F</kbd>Pháo kích<small id="stk"></small>';
    b.title = c ? CMD_CFG[c].name + " · " + CMD_CFG[c].active.name : "Pháo kích";
}
function cmdKey() {
    return mt && mt.cmd === "infantry" ? "rain" : "strike";
}
/* bảng hệ số theo loại, tính một lần mỗi trận */
var CMD_ONE = { range: 1, cycle: 1, hp: 1, dmg: 1 };
function cmdOf(g, type) {
    let c = g.cmdC || (g.cmdC = {});
    return c[type] || (c[type] = cmdK(g, type) || CMD_ONE);
}
{
    let sd = Ki.prototype.stepDefs;
    Ki.prototype.stepDefs = function (t) {
        try {
            return sd.call(this, t);
        } finally {
            this.atk = null;
        }
    };
}
