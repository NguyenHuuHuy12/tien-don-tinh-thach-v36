/**
 * Tổ Hợp SM: một thẻ (phím 9) thả cùng lúc Praetor (SM-03), Inferno (SM-02) và ATLAS (SM-01). Mỗi trận một tổ hợp.
 * Ba chiến binh luôn đi chung theo một đội hình; Praetor là người dẫn đầu.
 *  - Lệnh di chuyển của người chơi cho bất kỳ ai trong đội được chuyển thành lệnh cho cả đội: Praetor đi tới đó,
 *    hai người kia giữ ô của mình trong đội hình. Praetor đi chậm lại chờ khi có người tụt khỏi ô.
 *  - Ô đứng tính theo khung đội hình (gốc + hướng tiến) do bộ não đội (sm-brain.js) chọn theo tình huống:
 *      hành quân  : Praetor mũi nhọn, Inferno sau-phải, ATLAS phía sau.
 *      giao chiến : Praetor tuyến đầu hướng về quái, Inferno ở cánh bên đông quái, ATLAS sau lưng lệch về cánh ít quái.
 *      vòng tròn  : bị vây nhiều phía, ba người đứng tam giác quay lưng vào nhau.
 *      rút lui    : đội yếu máu, lui về căn cứ; Praetor đi sau cùng chắn quái, hai người kia đi trước.
 */
const SM_TYPES = ["praetor", "inferno", "atlas"];
/* ô trong khung đội hình: [tiến, ngang] theo đơn vị bản đồ; ngang dương = phía T.side */
const SM_OFF = {
    hanh_quan: { praetor: [0, 0], inferno: [-10, 13], atlas: [-30, -5] },
    giao_chien: { praetor: [0, 0], inferno: [1, 16], atlas: [-30, -9] },
    vong: { praetor: [11, 0], inferno: [-5.5, 9.5], atlas: [-5.5, -9.5] },
    rut: { praetor: [0, 0], inferno: [16, 9], atlas: [30, -6] },
};
/* mỗi tổ một khóa: tổ mua "buy/<n>", tổ Mưa Thép "rain/<lần dùng>/<0|1>"; quyền dẫn đầu chỉ chuyển trong tổ */
Ki.prototype.smTeam = function (id) {
    let M = this.smTeams || (this.smTeams = new Map()),
        pend = this.pods.some((p) => !p.done && p.kind === "unit" && !p.carry && SM_TYPES.includes(p.type) && !p.teamId),
        live = (t) => t.mem.some((m) => m.hp > 0 && this.defs.includes(m)) || (t.mem.length < 3 && pend);
    if (!id) {
        let k = "buy/" + (this.smBuyN || 0),
            t = M.get(k);
        if (t && !live(t)) this.smBuyN = (this.smBuyN || 0) + 1;
        id = "buy/" + (this.smBuyN || 0);
    }
    let t = M.get(id);
    if (!t) M.set(id, (t = { id, mem: [], focus: null, focusT: 0, mode: "hanh_quan", modeT: 0, side: 1, fx: 1, fz: 0, lag: 0 }));
    for (let [k, q] of M) q !== t && !q.mem.some((m) => m.hp > 0 && this.defs.includes(m)) && !(k.startsWith("rain/") && q.mem.length < 3) && M.delete(k);
    return t;
};
Ki.prototype.smJoin = function (n, id) {
    let t = this.smTeam(id);
    t.mem.length >= 3 && !id && (this.smBuyN = (this.smBuyN || 0) + 1, (t = this.smTeam()));
    t.mem.push(n);
    n.team = t;
};
Ki.prototype.smMate = function (n, ty) {
    let t = n.team;
    return t ? t.mem.find((m) => m.type === ty && m.hp > 0 && this.defs.includes(m)) || null : null;
};
/* người dẫn đầu: Praetor, nếu đã ngã thì Inferno, rồi ATLAS */
Ki.prototype.smLead = function (t) {
    for (let ty of SM_TYPES) {
        let m = t.mem.find((q) => q.type === ty && q.hp > 0 && this.defs.includes(q));
        if (m) return m;
    }
    return null;
};
/* ô đứng hiện tại của n trong đội hình (đã dời ra chỗ đi được); null nếu n là người dẫn đầu */
Ki.prototype.smSlot = function (n) {
    let T = n.team,
        L = T && this.smLead(T);
    if (!L || L === n) return null;
    let mode = T.mode || "hanh_quan",
        o = (SM_OFF[mode] || SM_OFF.hanh_quan)[n.type] || [-15, 0];
    /* Praetor đã ngã: người còn lại đứng sau người dẫn */
    if (L.type !== "praetor") o = [-22, 6];
    let fx, fz;
    if (mode === "hanh_quan") (fx = Math.sin(L.yaw)), (fz = Math.cos(L.yaw));
    else (fx = T.fx), (fz = T.fz);
    let s = mode === "giao_chien" ? T.side || 1 : 1,
        rx = fz * s,
        rz = -fx * s,
        ax = mode === "vong" && T.ringC ? T.ringC[0] : L.x,
        az = mode === "vong" && T.ringC ? T.ringC[1] : L.z,
        x = ax + fx * o[0] + rx * o[1],
        z = az + fz * o[0] + rz * o[1];
    /* ô bị đá chắn so với người dẫn: kéo ô lại gần người dẫn */
    for (let k = 0; k < 3 && !this.map.line(L.x, L.z, x, z, 0); k++) (x = (x + L.x) / 2), (z = (z + L.z) / 2);
    return this.map.nearestOk(x, z, 0, 20) || [L.x, L.z];
};
/* đi về ô đội hình; face = quái cần nhìn (null: nhìn theo hướng đi). Trả về khoảng cách còn lại tới ô */
Ki.prototype.smKeep = function (n, i, dt, face = null, near = 3) {
    let s = this.smSlot(n);
    if (!s) return 0;
    let d = At(s[0] - n.x, s[1] - n.z),
        p = n.pr || n.inf || n.at;
    if (d > near) {
        let T = n.team,
            sp = i.speed * this.mul(n.type, "spd") * (d > 20 ? 1.3 : d < 8 ? 0.6 : 1);
        T && T.mode === "hanh_quan" && d > 25 && this.smCalm(n) && (sp *= Kw);
        let L = T && this.smLead(T);
        L && L.state === "move" && L.march && this.smCalm(n) && (sp = Math.max(sp, i.speed * this.mul(n.type, "spd") * Kw * 1.05));
        let dir = this.smGo(n, s[0], s[1], Math.min(d, sp * dt), dt);
        p && (p.vm = sp);
        if (!face && dir) n.yaw = n.aim = Zn(n.yaw, Math.atan2(dir[0], dir[1]), dt * 10);
    } else if (!face) {
        let L = this.smLead(n.team);
        L && (n.yaw = n.aim = Zn(n.yaw, L.yaw, dt * 4));
    }
    face && (n.yaw = n.aim = Zn(n.yaw, Math.atan2(face.x - n.x, face.z - n.z), dt * 10));
    n.post = [n.x, n.z];
    return d;
};
/* giữ tên cũ: đi theo đội hình khi rảnh; trả true nếu đang di chuyển */
Ki.prototype.smFollow = function (n, i, dt) {
    return this.smKeep(n, i, dt) > 3;
};
/* Inferno/ATLAS nhận lệnh di chuyển: chuyển thành lệnh cho người dẫn, bản thân về ô đội hình.
   Trả true nếu đã chuyển (khi đó n không còn ở trạng thái move). */
Ki.prototype.smRedirect = function (n) {
    let T = n.team,
        L = T && this.smLead(T);
    if (!L || L === n) return !1;
    if (L.state !== "move" && n.slot) this.order(new Set([L.id]), n.slot[0], n.slot[1]);
    n.state = "idle";
    n.field = n.slot = n.target = null;
    n.post = [n.x, n.z];
    return !0;
};
/* hệ số tốc độ của người dẫn khi đi theo lệnh: chậm lại chờ đồng đội tụt khỏi ô */
Ki.prototype.smPace = function (n) {
    let T = n.team;
    if (!T || this.smLead(T) !== n) return 1;
    let lag = 0;
    for (let m of T.mem) {
        if (m === n || m.hp <= 0 || !this.defs.includes(m)) continue;
        let s = this.smSlot(m);
        s && (lag = Math.max(lag, At(s[0] - m.x, s[1] - m.z)));
    }
    T.lag = lag;
    return lag > 45 ? 0.35 : lag > 28 ? 0.65 : 1;
};
/* đồng đội đang bị vây (từ k quái trong bán kính R) */
Ki.prototype.smSurrounded = function (n, R = 30, k = 6) {
    let t = n.team;
    if (!t) return null;
    for (let m of t.mem) {
        if (m === n || m.hp <= 0 || !this.defs.includes(m)) continue;
        let c = 0;
        this.mhash.each(m.x, m.z, R + 10, (q) => q.hp > 0 && !q.under && At(q.x - m.x, q.z - m.z) < R && c++);
        if (c >= k) return m;
    }
    return null;
};
