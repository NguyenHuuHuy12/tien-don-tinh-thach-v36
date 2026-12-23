/**
 * Titan T-35: phần mô phỏng (gắn thêm vào lớp trận đấu Ki).
 * Bốn hệ vũ khí chạy song song, mỗi hệ tự chọn mục tiêu:
 *  Gatling (tay phải): mỗi 0,1 giây một viên đạn pháo xe tăng thật (đạn bay, nổ lan như xe tăng), nòng quay tăng tốc 0,8 giây.
 *  Plasma (tay trái): tích 1,5 giây, mỗi 4 giây một viên 40.000, xuyên 5 mục tiêu, nổ 10 ô theo 3 mức, bỏ qua 50% giáp.
 *  10 ụ phòng không: mỗi ụ 0,2 giây một viên 800, chọn mục tiêu riêng, bắn hạ đạn axit đang bay.
 *  Tên lửa: loạt 8 quả cách 0,25 giây, nạp 12 giây, 8.000, nổ 6 ô, tự dẫn, đổi mục tiêu khi mục tiêu chết.
 * Nội tại Bước chân địa chấn: tính sát thương đúng lúc bàn chân chạm đất trong chu kỳ Walk_InPlace.
 * Kỹ năng Q W E F R theo bảng TTK. Lịch bắn đếm bằng thời gian tích lũy nên không phụ thuộc FPS.
 */
var TT_POOL = [];
function ttProj() {
    let p = TT_POOL.pop() || {};
    for (let k in p) delete p[k];
    return p;
}
var ttFree = (p) => TT_POOL.length < 600 && TT_POOL.push(p);
Ki.prototype.ttInit = function (n) {
    n.tt = {
        gat: { spin: 0, acc: 0, tg: null, cell: null, rt: 0, on: 0, recoil: 0 },
        pl: { cd: 1, ch: -1, tg: null },
        aa: TT_AA.map((a, i) => ({ cd: (i % 5) * 0.04, tg: null, b: 0, aim: null, fire: 0 })),
        sam: { cd: 3, left: 0, gap: 0, side: 0 },
        walkPh: 0,
        lx: n.x,
        lz: n.z,
        act: null,
        cd: { Q: 4, W: 6, E: 5, F: 3, R: 20, S: 0 },
        home: [n.x, n.z],
        huntT: 0,
        idleT: 0,
        eU: 0,
        heatU: 0,
        proj: [],
        burn: null,
        slow: new Map(),
        shells: [],
        stat: { gat: 0, q: 0, r: 0, pl: 0, aa: 0, sam: 0, steps: 0, icpt: 0, log: [] },
        autoR: !1,
        sugR: "",
        twist: 0,
        moved: 0,
    };
    n.spdK = 1;
    return n.tt;
};
/* điểm trên mô hình -> thế giới: [x, độ cao so với mặt đất, z]; yaw: hướng thân (mặc định hướng chân) */
Ki.prototype.ttPt = function (n, p, yaw = n.yaw) {
    let c = Math.cos(yaw),
        s = Math.sin(yaw),
        lx = p[0] * TT_S,
        lz = p[2] * TT_S;
    return [n.x + lx * c + lz * s, p[1] * TT_S, n.z - lx * s + lz * c];
};
var ttN = (m) => Nt[m.type];
var ttNormal = (m) => {
    let N = Nt[m.type];
    return !(N.big || N.special || N.boss || N.titan || N.static);
};
var ttAir = (m) => m.alt > 5;
/* gây sát thương có bỏ qua một phần giáp (resist); trả về sát thương thực */
Ki.prototype.ttHit = function (n, m, dmg, ign = 0, o = {}) {
    if (!(m.hp > 0)) return 0;
    let res = m.resist ?? Nt[m.type].resist ?? 0,
        k = res && ign ? (1 - res * (1 - ign)) / Math.max(0.05, 1 - res) : 1;
    return this.damage(m, dmg * k, { src: n, ...o });
};
Ki.prototype.ttKill = function (n, m) {
    m.hp > 0 && this.damage(m, m.hp + 1, { src: n });
};
Ki.prototype.ttSlow = function (n, m, k, T) {
    m.ttSlowK = Math.min(m.ttSlowU > this.time ? m.ttSlowK : 1, 1 - k);
    m.ttSlowU = Math.max(m.ttSlowU || 0, this.time + T);
};
Ki.prototype.ttPush = function (n, m, cx, cz, d) {
    if (!ttNormal(m) || ttAir(m)) return;
    let dx = m.x - cx,
        dz = m.z - cz,
        l = At(dx, dz) || 1;
    for (let k = 0; k < Math.ceil(d); k++) this.move(m, dx / l, dz / l, Math.min(1, d - k));
};
/* quái quanh Titan, gom một lần mỗi bước mô phỏng */
Ki.prototype.ttScan = function (n, R) {
    let out = [];
    this.mhash.each(n.x, n.z, R + 30, (m) => {
        m.hp > 0 && !m.under && this.canSee(m) && At(m.x - n.x, m.z - n.z) - m.r <= R && out.push(m);
    });
    return out;
};
/* mật độ: chia ô 12x12, đếm quái mặt đất; trả về {cells: Map key->[quái], key(m)} */
function ttCells(list) {
    let cells = new Map();
    for (let m of list) {
        if (ttAir(m)) continue;
        let k = ((m.x / 12) | 0) * 4096 + ((m.z / 12) | 0);
        let c = cells.get(k);
        c ? c.push(m) : cells.set(k, [m]);
    }
    return cells;
}
var ttKey = (m) => ((m.x / 12) | 0) * 4096 + ((m.z / 12) | 0);
var ttDist = (n, m) => At(m.x - n.x, m.z - n.z) - m.r;
var ttAng = (n, m) => Math.atan2(m.x - n.x, m.z - n.z);
Ki.prototype.ttShell = function (n, kind, o) {
    let T = n.tt,
        s = T.shells.find((q) => q.done) || null;
    if (s) for (let k in s) delete s[k];
    else T.shells.length < 160 && T.shells.push((s = {}));
    s = s || {};
    Object.assign(s, { kind, t: 0, arc: 0, src: n, tt: 1 }, o);
    this.shells.push(s);
    return s;
};
/* Gatling: một viên đạn pháo xe tăng thật tới một quái trong cụm mục tiêu */
Ki.prototype.ttGatShot = function (n, pct, cellList, aimOverride) {
    let T = n.tt,
        list = cellList && cellList.length ? cellList : T.gat.tg ? [T.gat.tg] : null;
    if (!list) return !1;
    let m = list[(this.rnd() * list.length) | 0];
    if (!m || m.hp <= 0) return !1;
    let mz = this.ttPt(n, TT_PT.gat, n.aim),
        d = At(m.x - mz[0], m.z - mz[2]),
        a = d / 110 + 0.06;
    this.ttShell(n, "tank", {
        sx: mz[0],
        sz: mz[2],
        sy: mz[1],
        tx: m.x + (m.vx || 0) * a + (this.rnd() - 0.5) * 3,
        tz: m.z + (m.vz || 0) * a + (this.rnd() - 0.5) * 3,
        T: a,
        dmg: ee.xe_tang.dmg * this.mul("xe_tang", "dmg") * pct,
        splash: ee.xe_tang.splash,
    });
    T.gat.recoil = 1;
    n.fire = 0.12;
    this.events.push({ k: "tt_gat", x: mz[0], z: mz[2], y: mz[1], aim: aimOverride ?? n.aim, id: n.id });
    return !0;
};
/* chọn cụm cho Gatling: 1 cụm đông nhất, 2 quái áp sát, 3 quái đặc biệt, 4 Boss khi không còn gì khác */
Ki.prototype.ttGatPick = function (n, foes, cells, R) {
    let best = null,
        bs = -1e9,
        bossOnly = null;
    for (let m of foes) {
        if (ttAir(m)) continue;
        let d = ttDist(n, m);
        if (d > R) continue;
        let N = Nt[m.type];
        if (N.boss) {
            bossOnly = bossOnly && ttDist(n, bossOnly) < d ? bossOnly : m;
            continue;
        }
        let c = cells.get(ttKey(m)),
            s = (c ? c.length : 1) * 10 + (d < 30 ? 45 : 0) + (N.special ? 30 : 0) - Math.abs(uc(ttAng(n, m) - n.aim)) * 25 - d * 0.1;
        s > bs && ((bs = s), (best = m));
    }
    return best || bossOnly;
};
/* Plasma: 1 Boss, 2 chỉ huy bầy, 3 quái đặc biệt cấp cao, 4 quái máu lớn nhất, 5 cụm quái thường đông nhất */
Ki.prototype.ttPlPick = function (n, foes, cells, R) {
    let best = null,
        bs = -1e9;
    for (let m of foes) {
        let d = ttDist(n, m);
        if (d > R) continue;
        let N = Nt[m.type],
            c = cells.get(ttKey(m)),
            s = N.boss ? 1e7 : N.command ? 1e6 : N.special ? 1e5 + (N.dk || 0) * 1e4 : m.hp + (c ? c.length : 1) * 400;
        s -= Math.abs(uc(ttAng(n, m) - n.aim)) * 50;
        s > bs && ((bs = s), (best = m));
    }
    return best;
};
Ki.prototype.ttPlFire = function (n, m, dmg, big = 0) {
    let T = n.tt,
        mz = this.ttPt(n, TT_PT.pl, n.aim),
        p = ttProj(),
        tx = m.x,
        tz = m.z,
        d = At(tx - mz[0], tz - mz[2]),
        lead = d / TTK.pl.speed;
    tx += (m.vx || 0) * lead;
    tz += (m.vz || 0) * lead;
    d = At(tx - mz[0], tz - mz[2]) || 1;
    Object.assign(p, {
        k: "pb",
        x: mz[0],
        z: mz[2],
        y: mz[1],
        sy: mz[1],
        dx: (tx - mz[0]) / d,
        dz: (tz - mz[2]) / d,
        len: Math.min(d, TTK.pl.range + 10),
        ty: ttAir(m) ? m.alt + Nt[m.type].h * 0.5 : Nt[m.type].h * 0.4,
        go: 0,
        dmg,
        hits: new Map(),
        pierce: 0,
        big,
        t: 0,
    });
    T.proj.push(p);
    T.stat.pl++;
    n.fire = 0.4;
    n.ttPlT = this.time;
    this.events.push({ k: "tt_pl", x: mz[0], z: mz[2], y: mz[1], tx, tz, id: n.id, big });
};
/* bước một viên plasma: xuyên tối đa 5 mục tiêu trên đường bay, tới điểm đích thì nổ 3 mức; mỗi mục tiêu chỉ nhận mức cao nhất */
Ki.prototype.ttPlStep = function (n, p, dt) {
    let K = TTK.pl,
        st = Math.min(K.speed * dt, p.len - p.go),
        x0 = p.x,
        z0 = p.z;
    p.go += st;
    p.x += p.dx * st;
    p.z += p.dz * st;
    p.y = p.sy + (p.ty - p.sy) * Math.min(1, p.go / Math.max(1, p.len));
    let cx = (x0 + p.x) / 2,
        cz = (z0 + p.z) / 2;
    this.mhash.each(cx, cz, st / 2 + 16, (m) => {
        if (p.pierce >= K.pierce || m.hp <= 0 || m.under || p.hits.has(m)) return;
        let rx = m.x - x0,
            rz = m.z - z0,
            al = rx * p.dx + rz * p.dz;
        if (al < -m.r || al > st + m.r || Math.abs(rx * p.dz - rz * p.dx) > m.r + 2.5) return;
        if (ttAir(m) !== p.ty > 12) return;
        let g = this.ttHit(n, m, p.dmg, K.ignore);
        p.hits.set(m, p.dmg);
        p.pierce++;
        n.tt.stat.log.push(["pl_pierce", m.type, Math.round(g)]);
    });
    if (p.go >= p.len - 0.01) {
        for (let m of this.ttScan({ x: p.x, z: p.z }, K.r)) {
            if (Math.abs((ttAir(m) ? m.alt : 0) - (p.ty > 12 ? p.ty : 0)) > 18) continue;
            let d = At(m.x - p.x, m.z - p.z) - m.r * 0.5,
                tier = K.tiers.find((q) => d <= q[0]);
            if (!tier) continue;
            let want = p.dmg * tier[1],
                had = p.hits.get(m) || 0;
            if (want > had) {
                let g = this.ttHit(n, m, want - had, K.ignore);
                p.hits.set(m, want);
                n.tt.stat.log.push(["pl_boom", m.type, Math.round(g), tier[0]]);
            }
        }
        this.events.push({ k: "tt_plboom", x: p.x, z: p.z, y: p.y, r: K.r, big: p.big });
        return !0;
    }
    return !1;
};
/* tên lửa tự dẫn */
Ki.prototype.ttMissile = function (n, side, tg, dmg, r) {
    let p = ttProj(),
        a = this.ttPt(n, side ? TT_PT.samL : TT_PT.samR, n.aim),
        fx = Math.sin(n.aim),
        fz = Math.cos(n.aim),
        sp = (this.rnd() - 0.5) * 0.9,
        lx = Math.cos(n.aim) * (side ? 1 : -1);
    Object.assign(p, {
        k: "ms",
        x: a[0],
        z: a[2],
        y: this.terrain.at(n.x, n.z) + a[1],
        vx: fx * 14 + lx * 18 * (1 + sp),
        vz: fz * 14 - Math.sin(n.aim) * (side ? 1 : -1) * 18 * (1 + sp),
        vy: 55 + this.rnd() * 10,
        t: 0,
        tg,
        lx: tg ? tg.x : n.x + fx * 60,
        lz: tg ? tg.z : n.z + fz * 60,
        ly: 0,
        dmg,
        r,
    });
    n.tt.proj.push(p);
    n.tt.stat.sam++;
    return p;
};
/* mục tiêu tên lửa: quái bay, pháo binh sinh học, quái phun axit, chỉ huy bầy; không có thì mặt đất (cụm đông) */
Ki.prototype.ttMsPick = function (n, foes, cells, x, z, R, used, dense) {
    let best = null,
        bs = -1e9;
    for (let m of foes) {
        let d = At(m.x - x, m.z - z) - m.r;
        if (d > R) continue;
        let N = Nt[m.type],
            c = cells.get(ttKey(m)),
            s = dense
                ? (c ? c.length : 0) * 100 + (N.boss ? 50 : 0)
                : (ttAir(m) ? 4e3 : 0) + (m.type === "s09" ? 3e3 : 0) + (N.spit || m.type === "coc" ? 2e3 : 0) + (N.command ? 1500 : 0) + (c ? c.length : 0) * 30;
        s -= (used.get(m) || 0) * (m.hp > 8e3 * 2 ? 200 : 5e3);
        s -= d * 2;
        s > bs && ((bs = s), (best = m));
    }
    best && used.set(best, (used.get(best) || 0) + 1);
    return best;
};
Ki.prototype.ttMsStep = function (n, p, dt, foes, cells) {
    p.t += dt;
    if (p.tg && !(p.tg.hp > 0)) p.tg = this.ttMsPick(n, foes, cells, p.x, p.z, 40, new Map(), !1);
    if (p.tg) {
        p.lx = p.tg.x;
        p.lz = p.tg.z;
        p.ly = this.terrain.at(p.tg.x, p.tg.z) + (ttAir(p.tg) ? p.tg.alt : 0) + Nt[p.tg.type].h * 0.4;
    } else p.ly || (p.ly = this.terrain.at(p.lx, p.lz));
    let dx = p.lx - p.x,
        dy = p.ly - p.y,
        dz = p.lz - p.z,
        d = Math.hypot(dx, dy, dz) || 1,
        sp = Math.min(TTK.sam.speed * 1.6, TTK.sam.speed * (0.6 + p.t)),
        k = p.t < 0.35 ? 0 : Math.min(1, dt * (2 + p.t * 5));
    p.vx += ((dx / d) * sp - p.vx) * k;
    p.vy += ((dy / d) * sp - p.vy) * k;
    p.vz += ((dz / d) * sp - p.vz) * k;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    let g = this.terrain.at(p.x, p.z);
    if ((p.t > 0.3 && d < (p.tg ? p.tg.r + 2 : 3)) || p.y <= g + 0.5 || p.t > 7) {
        let air = p.tg && ttAir(p.tg),
            hy = air ? p.y - g : 0;
        this.mhash.each(p.x, p.z, p.r + 16, (m) => {
            if (m.hp <= 0 || m.under) return;
            if (At(m.x - p.x, m.z - p.z) - m.r * 0.5 > p.r) return;
            if (Math.abs((ttAir(m) ? m.alt : 0) - hy) > 14) return;
            this.damage(m, p.dmg, { src: n });
        });
        this.events.push({ k: "tt_mboom", x: p.x, z: p.z, y: air ? p.y : g, r: p.r });
        return !0;
    }
    return !1;
};
/* đạn Q: bay thẳng theo hướng lúc rời nòng, xuyên 12 mục tiêu, mỗi lần trúng giảm 5% giáp (tối đa 10 lần, 5 giây) */
Ki.prototype.ttQStep = function (n, p, dt) {
    let K = TTK.Q,
        st = Math.min(220 * dt, p.len - p.go),
        x0 = p.x,
        z0 = p.z;
    p.go += st;
    p.x += p.dx * st;
    p.z += p.dz * st;
    this.mhash.each((x0 + p.x) / 2, (z0 + p.z) / 2, st / 2 + 16, (m) => {
        if (p.n >= K.pierce || m.hp <= 0 || m.under || ttAir(m) || p.hits.has(m)) return;
        let rx = m.x - x0,
            rz = m.z - z0,
            al = rx * p.dx + rz * p.dz;
        if (al < -m.r || al > st + m.r || Math.abs(rx * p.dz - rz * p.dx) > m.r + 1.2) return;
        p.hits.add(m);
        p.n++;
        this.damage(m, p.dmg, { src: n });
        m.ttShN = Math.min(K.stacks, (m.ttShT > this.time ? m.ttShN || 0 : 0) + 1);
        m.ttSh = m.ttShN * K.shred;
        m.ttShT = this.time + K.shredT;
    });
    if (p.go >= p.len - 0.01 || p.n >= K.pierce) {
        this.events.push({ k: "tt_qend", x: p.x, z: p.z });
        return !0;
    }
    return !1;
};
/* ụ phòng không: mỗi ụ chọn mục tiêu riêng; không dồn cả 10 ụ vào một con nhỏ */
Ki.prototype.ttAAStep = function (n, dt, foes, mode) {
    let T = n.tt,
        E = mode === "E",
        Rm = mode === "R",
        R = E ? TTK.E.range : TTK.aa.range,
        rof = E || Rm ? TTK.E.rof : TTK.aa.rof,
        dmg = E ? TTK.E.dmg : TTK.aa.dmg,
        used = new Map(),
        air = foes.filter((m) => ttAir(m) && ttDist(n, m) <= R),
        projs = [];
    for (let s of this.shells) {
        if (s.kind !== "acid" || s.done || s.tt) continue;
        let k = Math.min(1, s.t / s.T),
            x = s.sx + (s.tx - s.sx) * k,
            z = s.sz + (s.tz - s.sz) * k;
        if (At(x - n.x, z - n.z) > R) continue;
        let home = this.bases.some((b) => At(b.x - s.tx, b.z - s.tz) < 40) || At(s.tx - n.x, s.tz - n.z) < 40;
        projs.push({ s, x, z, y: s.sy * (1 - k) + (s.arc || 0) * 4 * k * (1 - k) + 4, home });
    }
    let ground = Rm ? foes.filter((m) => !ttAir(m) && m.type === "s09" && ttDist(n, m) <= R) : E ? foes.filter((m) => m.type === "s09" && ttDist(n, m) <= R) : [];
    for (let i = 0; i < T.aa.length; i++) {
        let u = T.aa[i],
            tier = TT_AA[i][3];
        u.cd -= dt;
        u.fire > 0 && (u.fire -= dt);
        if (u.cd > 0) continue;
        /* đạn sinh học đang bay về căn cứ / quân trước; tầng cao và chế độ E ưu tiên đánh chặn */
        let pj = (E || Rm || tier === 2) && projs.find((q) => !q.s.done && (q.home || E || Rm) && !used.has(q.s));
        if (!pj && tier === 2) pj = projs.find((q) => !q.s.done && !used.has(q.s));
        if (pj) {
            used.set(pj.s, 1);
            let mz = this.ttPt(n, TT_AA[i], n.aim);
            pj.s.done = !0;
            pj.s.T = 1e9;
            u.aim = [pj.x, pj.y, pj.z];
            u.cd += rof;
            u.b ^= 1;
            u.fire = 0.12;
            T.stat.icpt++;
            T.stat.aa++;
            this.events.push({ k: "tt_aa", x: mz[0], y: mz[1], z: mz[2], tx: pj.x, ty: pj.y, tz: pj.z, b: u.b, icpt: 1, i });
            continue;
        }
        let best = null,
            bs = -1e9;
        for (let m of air.length ? air : ground) {
            let N = Nt[m.type],
                d = ttDist(n, m),
                need = Math.ceil(m.hp / (dmg * 6)),
                s =
                    (m.type === "spore" ? 600 : 0) +
                    (N.special ? 500 : 0) +
                    (N.bomber ? 350 : 0) +
                    (tier === 0 ? (d < 40 ? 300 : 0) - d : tier === 1 ? (d >= 40 ? 250 : 0) - Math.abs(d - 60) : (N.special || N.bomber || m.type === "spore" ? 400 : 0) - d * 0.5) -
                    ((used.get(m) || 0) >= need ? 2000 : (used.get(m) || 0) * 60) +
                    (u.tg === m ? 40 : 0);
            s > bs && ((bs = s), (best = m));
        }
        if (!best) {
            u.tg = null;
            u.cd = Math.max(u.cd, 0);
            continue;
        }
        used.set(best, (used.get(best) || 0) + 1);
        u.tg = best;
        let mz = this.ttPt(n, TT_AA[i], n.aim),
            ty = (ttAir(best) ? best.alt : 0) + Nt[best.type].h * 0.5;
        u.aim = [best.x, ty, best.z];
        u.cd += rof;
        u.b ^= 1;
        u.fire = 0.12;
        T.stat.aa++;
        this.damage(best, dmg, { src: n });
        this.events.push({ k: "tt_aa", x: mz[0], y: mz[1], z: mz[2], tx: best.x, ty, tz: best.z, b: u.b, i });
    }
};
/* bước chân: sát thương đúng khi bàn chân chạm đất */
Ki.prototype.ttStep = function (n, foot) {
    let K = TTK.walk,
        p = this.ttPt(n, foot ? TT_PT.footL : TT_PT.footR);
    n.tt.stat.steps++;
    for (let m of this.ttScan({ x: p[0], z: p[2] }, K.r2)) {
        if (ttAir(m)) continue;
        let d = At(m.x - p[0], m.z - p[2]) - m.r * 0.5;
        if (d > K.r2) continue;
        if (d <= K.kill && ttNormal(m) && m.r < 3.6) this.ttKill(n, m);
        else this.damage(m, d <= K.r1 ? K.d1 : K.d2, { src: n });
        if (m.hp > 0) {
            this.ttSlow(n, m, K.slow, K.slowT);
            this.ttPush(n, m, p[0], p[2], K.push);
        }
    }
    this.events.push({ k: "tt_step", x: p[0], z: p[2], foot, id: n.id });
};
/* nội tại vùng thiêu đốt của R: nhiều điểm, mỗi quái chỉ nhận một lần mỗi nhịp */
Ki.prototype.ttBurnStep = function (n, dt) {
    let B = n.tt.burn;
    if (!B) return;
    if (this.time > B.until) return void (n.tt.burn = null);
    B.acc += dt;
    if (B.acc < 0.25) return;
    let e = B.acc,
        seen = new Set();
    B.acc = 0;
    for (let q of B.pts)
        this.mhash.each(q[0], q[1], q[2] + 16, (m) => {
            if (seen.has(m) || m.hp <= 0 || m.under || ttAir(m) || At(m.x - q[0], m.z - q[1]) - m.r * 0.5 > q[2]) return;
            seen.add(m);
            this.damage(m, TTK.R.burnD * e, { src: n });
        });
};
Ki.prototype.ttCrackStep = function (n, dt) {
    let C = n.tt.crack;
    if (!C) return;
    if (this.time > C.until) return void (n.tt.crack = null);
    C.acc += dt;
    if (C.acc < 0.25) return;
    let e = C.acc,
        K = TTK.W,
        seen = new Set();
    C.acc = 0;
    this.mhash.each(C.x, C.z, K.len + 16, (m) => {
        if (seen.has(m) || m.hp <= 0 || m.under || ttAir(m)) return;
        let rx = m.x - C.x,
            rz = m.z - C.z;
        for (let j = 0; j < K.cracks; j++) {
            let a = C.a0 + (j / K.cracks) * Math.PI * 2,
                dx = Math.sin(a),
                dz = Math.cos(a),
                al = rx * dx + rz * dz;
            if (al < -m.r || al > K.len + m.r || Math.abs(rx * dz - rz * dx) > K.w / 2 + m.r * 0.6) continue;
            seen.add(m);
            this.damage(m, K.dps * e, { src: n });
            break;
        }
    });
};
/* kỹ năng do người chơi bấm: trả về lý do nếu không dùng được */
Ki.prototype.ttWhy = function (n, k) {
    let T = n.tt || this.ttInit(n);
    if (!(n.hp > 0)) return "Titan đã bị phá hủy";
    if (T.act) return "Titan đang thi triển " + T.act.k;
    if (T.cd[k] > 0) return `${k} còn hồi ${Math.ceil(T.cd[k])} giây`;
    if (this.time < T.heatU && (k === "Q" || k === "W" || k === "F")) return "Titan đang quá nhiệt";
    if (k === "F" && !this.ttFTarget(n)) return "F chỉ dùng khi có Boss (hoặc chỉ huy bầy) trong tầm cận chiến";
    return "";
};
Ki.prototype.ttCast = function (n, k) {
    let w = this.ttWhy(n, k);
    if (w) return w;
    this.ttStart(n, k);
    return "";
};
Ki.prototype.ttFTarget = function (n) {
    let best = null,
        cmd = null;
    for (let m of this.ttScan(n, TTK.F.reach + 30)) {
        let N = Nt[m.type],
            d = ttDist(n, m);
        if (d > TTK.F.reach || ttAir(m)) continue;
        N.boss && (!best || m.hp > best.hp) && (best = m);
        N.command && !N.boss && (!cmd || d < ttDist(n, cmd)) && (cmd = m);
    }
    return best || cmd;
};
Ki.prototype.ttStart = function (n, k, o = {}) {
    let T = n.tt;
    T.cd[k] = TTK[k].cd;
    T.act = { k, t: 0, n: 0, acc: 0, ...o };
    if (k === "F") T.act.tg = this.ttFTarget(n);
    if (k === "E") T.eU = this.time + TTK.E.dur;
    if (k === "R") {
        T.act.aim = n.aim;
    }
    this.events.push({ k: "tt_cast", s: k, x: n.x, z: n.z, id: n.id });
};
/* lịch các kỹ năng; trả về true khi kỹ năng đã xong */
Ki.prototype.ttAct = function (n, dt, foes, cells) {
    let T = n.tt,
        A = T.act,
        t0 = A.t;
    A.t += dt;
    let t = A.t,
        at = (x) => t0 < x && t >= x;
    if (A.k === "Q") {
        let K = TTK.Q;
        if (t < K.wind) {
            let tg = this.ttGatPick(n, foes, cells, K.range);
            tg && (n.aim = Zn(n.aim, ttAng(n, tg), dt * 2));
            A.c = n.aim;
            return !1;
        }
        let f0 = Math.max(0, t0 - K.wind),
            f1 = Math.min(K.fire, t - K.wind);
        A.acc += Math.max(0, f1 - f0);
        while (A.acc >= K.rof - 1e-9 && A.n < K.fire / K.rof - 1e-6) {
            A.acc -= K.rof;
            A.n++;
            let f = A.n * K.rof,
                ph = (f / K.sweep) % 2,
                tri = ph < 1 ? ph * 2 - 1 : 3 - ph * 2,
                a = A.c + tri * K.half,
                mz = this.ttPt(n, TT_PT.gat, a),
                p = ttProj();
            Object.assign(p, { k: "qb", x: mz[0], z: mz[2], y: mz[1], dx: Math.sin(a), dz: Math.cos(a), go: 0, len: K.range, n: 0, hits: new Set(), dmg: ee.xe_tang.dmg * this.mul("xe_tang", "dmg") * K.pct });
            T.proj.push(p);
            T.stat.q++;
            n.aim = a;
            T.gat.recoil = 1;
            this.events.push({ k: "tt_gat", x: mz[0], z: mz[2], y: mz[1], aim: a, id: n.id, q: 1 });
        }
        T.gat.spin = 1.6;
        return t >= K.wind + K.fire + K.rec;
    }
    if (A.k === "S") {
        let K = TTK.S;
        if (at(K.hit)) {
            let p = this.ttPt(n, TT_PT.footR);
            for (let m of this.ttScan({ x: p[0], z: p[2] }, K.r2)) {
                if (ttAir(m)) continue;
                let d = At(m.x - p[0], m.z - p[2]) - m.r * 0.5;
                if (d > K.r2) continue;
                if (d <= K.kill && ttNormal(m) && m.r < 3.6) this.ttKill(n, m);
                else this.damage(m, d <= K.r1 ? K.d1 : K.d2, { src: n });
                if (m.hp > 0) (this.ttSlow(n, m, K.slow, K.slowT), this.ttPush(n, m, p[0], p[2], K.push));
            }
            T.stat.stomps = (T.stat.stomps || 0) + 1;
            this.events.push({ k: "tt_stomp", x: p[0], z: p[2], id: n.id });
        }
        return t >= K.dur;
    }
    if (A.k === "W") {
        let K = TTK.W;
        if (at(K.stomp)) {
            let p = this.ttPt(n, TT_PT.footR);
            for (let m of this.ttScan({ x: p[0], z: p[2] }, K.rings[2][0])) {
                if (ttAir(m)) continue;
                let d = At(m.x - p[0], m.z - p[2]) - m.r * 0.5,
                    N = Nt[m.type];
                if (d <= K.kill) {
                    if (ttNormal(m)) this.ttKill(n, m);
                    else {
                        this.damage(m, K.inner, { src: n });
                        N.boss && (this.damage(m, m.max * K.bossPct, { src: n }), (m.ttStunU = this.time + K.bossStun));
                    }
                    continue;
                }
                let ring = K.rings.find((q) => d <= q[0]);
                if (!ring) continue;
                this.damage(m, ring[1], { src: n });
                if (m.hp <= 0) continue;
                if (ring[2] === "push") this.ttPush(n, m, p[0], p[2], ring[3]);
                else if (ring[2] === "stun") N.boss || (ttNormal(m) ? (m.stunU = Math.max(m.stunU || 0, this.time + ring[3])) : (m.ttStunU = Math.max(m.ttStunU || 0, this.time + ring[3])));
                else this.ttSlow(n, m, 0.6, ring[3]);
            }
            this.events.push({ k: "tt_wstomp", x: p[0], z: p[2], id: n.id });
        }
        if (at(K.fire)) {
            let c = this.ttPt(n, TT_PT.crack);
            this.events.push({ k: "tt_wfire", x: c[0], z: c[2], id: n.id });
        }
        if (at(K.crack)) {
            let c = this.ttPt(n, TT_PT.crack);
            T.crack = { x: c[0], z: c[2], a0: n.yaw, until: this.time + K.crackT, acc: 0.25 };
            this.events.push({ k: "tt_wcrack", x: c[0], z: c[2], a0: n.yaw, n: K.cracks, len: K.len, w: K.w, T: K.crackT });
        }
        return t >= K.dur;
    }
    if (A.k === "E") {
        let K = TTK.E;
        for (let w of K.waves)
            if (at(w)) {
                let used = new Map();
                for (let j = 0; j < K.n; j++) {
                    let tg = this.ttEPick(n, foes, used);
                    let p = this.ttMissile(n, j & 1, tg, K.mdmg, K.mr);
                    p.t = -j * 0.06;
                }
                this.events.push({ k: "tt_sam", x: n.x, z: n.z, id: n.id, n: K.n });
            }
        return t >= K.dur;
    }
    if (A.k === "F") {
        let K = TTK.F,
            m = A.tg,
            meta = (TTA && TTA.meta && TTA.meta.F_Plasma_Punch && TTA.meta.F_Plasma_Punch.damage) || {},
            ref = TTK.pl.dmg,
            punch = ref * (meta.impactMultiplier ?? 3),
            shot = ref * (meta.projectileMultiplier ?? K.shotPct);
        if (m && m.hp > 0 && t < K.impact) n.yaw = n.aim = Zn(n.yaw, ttAng(n, m), dt * 3);
        if (at(K.impact) && m && m.hp > 0) {
            let g = this.damage(m, punch, { src: n });
            m.cast = null;
            A.vulnOn = 1;
            T.stat.log.push(["f_impact", m.type, Math.round(g), Math.round(this.time * 100) / 100]);
            let f = this.ttPt(n, TT_PT.fist, n.aim);
            this.events.push({ k: "tt_fimp", x: f[0], y: f[1], z: f[2], id: n.id });
        }
        if (at(K.fire)) {
            let f = this.ttPt(n, TT_PT.fist, n.aim),
                dx = Math.sin(n.aim),
                dz = Math.cos(n.aim),
                hit = new Map();
            if (m && m.hp > 0) {
                let g = this.damage(m, shot + m.max * K.maxPct, { src: n });
                T.stat.log.push(["f_fire", m.type, Math.round(g), Math.round(this.time * 100) / 100]);
                Nt[m.type].boss && (m.ttStunU = Math.max(m.ttStunU || 0, this.time + K.stun));
                hit.set(m, 1e12);
            }
            /* phá 60% giáp trong 6 giây: áp sau phát bắn sát mặt để tổng F đúng 200.000 + 8% máu tối đa */
            if (m && m.hp > 0 && A.vulnOn) {
                m.vulnK = Math.max(m.vulnT > this.time ? m.vulnK || 0 : 0, K.vuln);
                m.vulnT = this.time + K.vulnT;
            }
            let sx = m ? m.x : f[0],
                sz = m ? m.z : f[2],
                L = K.len + (m ? m.r : 0),
                ex = sx + dx * L,
                ez = sz + dz * L;
            this.mhash.each(sx + dx * L * 0.5, sz + dz * L * 0.5, L / 2 + 20, (q) => {
                if (hit.has(q) || q.hp <= 0 || q.under || ttAir(q)) return;
                let rx = q.x - sx,
                    rz = q.z - sz,
                    al = rx * dx + rz * dz;
                if (al < 0 || al > L + q.r || Math.abs(rx * dz - rz * dx) > 4 + q.r) return;
                this.damage(q, K.rest, { src: n });
                hit.set(q, K.rest);
            });
            for (let q of this.ttScan({ x: ex, z: ez }, K.boomR)) {
                if (q === m || ttAir(q) || At(q.x - ex, q.z - ez) - q.r * 0.5 > K.boomR) continue;
                let had = hit.get(q) || 0;
                had < K.boom && this.damage(q, K.boom - had, { src: n });
                q.hp > 0 && this.ttPush(n, q, ex, ez, 8);
            }
            this.events.push({ k: "tt_fbeam", x: f[0], y: f[1], z: f[2], ex, ez, id: n.id }, { k: "tt_fboom", x: ex, z: ez, r: K.boomR });
        }
        return t >= K.dur;
    }
    if (A.k === "R") {
        let K = TTK.R;
        n.spdK = t < K.beamEnd ? 0 : K.slowK;
        if (t < K.deploy) {
            let tg = this.ttPlPick(n, foes, cells, 120);
            tg && (n.aim = Zn(n.aim, ttAng(n, tg), dt * 1.5));
            A.aim = n.aim;
            return !1;
        }
        if (t < K.assault) {
            /* Gatling 0,025 giây, 400 viên, 200%; quét ngang theo các cụm đông */
            let f0 = Math.max(0, t0 - K.deploy),
                f1 = t - K.deploy;
            A.acc += f1 - f0;
            let top = [...cells.values()].filter((c) => c.some((m) => ttDist(n, m) <= TTK.gat.range)).sort((a, b) => b.length - a.length).slice(0, 6);
            while (A.acc >= K.rof - 1e-9 && A.n < 400) {
                A.acc -= K.rof;
                A.n++;
                let c = top.length ? top[A.n % top.length] : null,
                    sweep = A.aim + Math.sin(A.n * 0.05) * 0.9;
                /* thân trên quay dần về cụm (không giật qua lại giữa các cụm) */
                n.aim = Zn(n.aim, c ? Math.atan2(c[0].x - n.x, c[0].z - n.z) : sweep, 0.05);
                if (c && this.ttGatShot(n, K.pct, c)) T.stat.r++;
                else {
                    /* không có mục tiêu: vẫn khai hỏa quét ngang tới tầm 60 */
                    let mz = this.ttPt(n, TT_PT.gat, sweep);
                    this.ttShell(n, "tank", { sx: mz[0], sz: mz[2], sy: mz[1], tx: n.x + Math.sin(sweep) * 60, tz: n.z + Math.cos(sweep) * 60, T: 60 / 110 + 0.06, dmg: ee.xe_tang.dmg * this.mul("xe_tang", "dmg") * K.pct, splash: ee.xe_tang.splash });
                    this.events.push({ k: "tt_gat", x: mz[0], z: mz[2], y: mz[1], aim: sweep, id: n.id });
                    T.stat.r++;
                }
            }
            T.gat.spin = 1.8;
            for (let x of K.pl)
                if (at(x)) {
                    let tg = this.ttPlPick(n, foes, cells, TTK.pl.range);
                    tg && this.ttPlFire(n, tg, K.plDmg, 1);
                }
            for (let j = 0; j < K.mWaves; j++)
                if (at(K.deploy + (j * (K.assault - K.deploy)) / K.mWaves)) {
                    let used = new Map();
                    for (let q = 0; q < 8; q++) {
                        let tg = this.ttMsPick(n, foes, cells, n.x, n.z, TTK.sam.range, used, !0),
                            p = this.ttMissile(n, q & 1, tg, K.mDmg, K.mR);
                        p.t = -q * 0.06;
                    }
                    this.events.push({ k: "tt_sam", x: n.x, z: n.z, id: n.id, n: 8 });
                }
            for (let x = K.deploy; x <= K.assault; x += K.quake)
                if (at(x)) {
                    for (let m of this.ttScan(n, K.quakeR + 10)) {
                        if (ttAir(m) || ttDist(n, m) > K.quakeR) continue;
                        this.damage(m, K.quakeD, { src: n });
                        m.hp > 0 && this.ttPush(n, m, n.x, n.z, K.quakePush);
                    }
                    this.events.push({ k: "tt_quake", x: n.x, z: n.z, r: K.quakeR });
                }
            return !1;
        }
        if (t < K.charge) {
            at(K.assault) && this.events.push({ k: "tt_rcharge", id: n.id, x: n.x, z: n.z, T: K.charge - K.assault });
            let tg = this.ttPlPick(n, foes, cells, K.len);
            tg && (A.beamC = Zn(A.beamC ?? n.aim, ttAng(n, tg), dt * 1.2));
            n.aim = A.beamC ?? n.aim;
            return !1;
        }
        if (t < K.beamEnd) {
            let c = A.beamC ?? n.aim;
            A.ticks = A.ticks ?? 0;
            while (A.ticks < K.ticks && t - K.charge >= A.ticks * K.tick - 1e-9) {
                let f = A.ticks / (K.ticks - 1),
                    a = c - K.sweep / 2 + K.sweep * f,
                    o = this.ttPt(n, TT_PT.pl, a),
                    dx = Math.sin(a),
                    dz = Math.cos(a);
                n.aim = a;
                A.beamA = a;
                this.mhash.each(o[0] + dx * K.len * 0.5, o[2] + dz * K.len * 0.5, K.len / 2 + 20, (m) => {
                    if (m.hp <= 0 || m.under) return;
                    let rx = m.x - o[0],
                        rz = m.z - o[2],
                        al = rx * dx + rz * dz;
                    if (al < 0 || al > K.len + m.r || Math.abs(rx * dz - rz * dx) > K.w / 2 + m.r * 0.6) return;
                    this.damage(m, K.tickD, { src: n });
                    m.shield > 0 && (m.shield = 0);
                    m.ttNoShieldU = m.ttNoHealU = this.time + K.noShield;
                });
                let B = (T.burn ||= { pts: [], until: 0, acc: 0 });
                B.until = this.time + K.burn;
                for (let s = 14; s < K.len; s += 16) B.pts.length < 260 && B.pts.push([o[0] + dx * s, o[2] + dz * s, K.w / 2]);
                A.ticks++;
                T.stat.rTicks = A.ticks;
            }
            return !1;
        }
        if (at(K.beamEnd)) {
            T.heatU = this.time + (K.end - K.beamEnd);
            this.events.push({ k: "tt_heat", id: n.id, x: n.x, z: n.z, T: K.end - K.beamEnd });
        }
        return t >= K.end;
    }
    return !0;
};
/* mục tiêu tên lửa của E: 1 đạn sinh học bay về căn cứ (đạn do phòng không lo, tên lửa nhắm kẻ bắn),
   2 mìn bào tử, 3 quái bay đặc biệt, 4 quái bay thường, 5 pháo binh sinh học */
Ki.prototype.ttEPick = function (n, foes, used) {
    let best = null,
        bs = -1e9;
    for (let m of foes) {
        let d = ttDist(n, m);
        if (d > TTK.E.range + 10) continue;
        let N = Nt[m.type],
            s = m.type === "spore" ? 5e3 : ttAir(m) && N.special ? 4e3 : ttAir(m) ? 3e3 : m.type === "s09" ? 2e3 : N.spit ? 500 : 0;
        if (!s) continue;
        s -= (used.get(m) || 0) * (m.hp > 24e3 ? 300 : 4e3) + d;
        s > bs && ((bs = s), (best = m));
    }
    best && used.set(best, (used.get(best) || 0) + 1);
    return best;
};
/* trí tuệ chiến đấu: tự dùng kỹ năng theo tình huống */
Ki.prototype.ttBrain = function (n, foes, cells) {
    let T = n.tt,
        heat = this.time < T.heatU,
        ready = (k) => T.cd[k] <= 0 && !(heat && (k === "Q" || k === "W" || k === "F"));
    let fwd = 0,
        near15 = 0,
        air = 0,
        projs = 0,
        in90 = 0,
        boss = !1;
    for (let m of foes) {
        let d = ttDist(n, m);
        d <= 90 && in90++;
        Nt[m.type].boss && d <= 120 && (boss = !0);
        if (ttAir(m)) {
            d <= 90 && air++;
            continue;
        }
        d <= 15 && near15++;
        d <= TTK.Q.range && Math.abs(uc(ttAng(n, m) - n.yaw)) < Math.PI / 2 && fwd++;
    }
    for (let s of this.shells)
        s.kind === "acid" && !s.done && !s.tt && At(s.tx - n.x, s.tz - n.z) < 100 && this.bases.some((b) => At(b.x - s.tx, b.z - s.tz) < 60) && projs++;
    T.sugR = in90 > 150 ? "Hơn 150 quái trong 90 ô" : boss && foes.length > 50 ? "Boss cùng hơn 50 quái" : "";
    if (ready("F") && this.ttFTarget(n)) return this.ttStart(n, "F");
    if (ready("W") && (near15 > 20 || (n.hp < n.max * 0.3 && near15 > 6))) return this.ttStart(n, "W");
    if (ready("E") && (air > 10 || projs >= 3)) return this.ttStart(n, "E");
    if (T.sugR && ready("R")) return this.ttStart(n, "R");
    if (ready("Q") && fwd > 30) return this.ttStart(n, "Q");
};
Ki.prototype.stepTitan = function (n, i, dt, o) {
    let T = n.tt || this.ttInit(n),
        K = TTK;
    for (let k in T.cd) T.cd[k] > 0 && (T.cd[k] -= dt);
    T.gat.recoil = Math.max(0, T.gat.recoil - dt * 8);
    /* bước chân theo quãng đường đã đi (cả khi quay tại chỗ) */
    let mv = At(n.x - T.lx, n.z - T.lz);
    T.lx = n.x;
    T.lz = n.z;
    T.moved = mv / Math.max(dt, 1e-4);
    if (mv > 0.001 || T.turn) {
        let ph0 = T.walkPh,
            dph = Math.max(mv, T.turn ? dt * 1.2 : 0) / (K.walk.stride * TT_S);
        T.walkPh += dph;
        K.walk.steps.forEach((s, f) => {
            let a = ph0 - s,
                b = T.walkPh - s;
            Math.floor(a) !== Math.floor(b) && this.ttStep(n, f);
        });
        T.walkPh %= 1;
    }
    T.turn = 0;
    for (let [m, u] of T.slow) (this.time >= u || m.hp <= 0) && T.slow.delete(m);
    let foes = this.ttScan(n, K.hunt.sight),
        cells = ttCells(foes),
        heat = this.time < T.heatU,
        A = T.act,
        Rk = A && A.k === "R",
        lockMove = A && (A.k === "Q" || A.k === "W" || A.k === "F" || A.k === "S" || (Rk && A.t < K.R.beamEnd));
    n.spdK = heat ? K.R.slowK : Rk ? n.spdK : 1;
    /* đạn và hiệu ứng thuộc Titan */
    for (let j = T.proj.length - 1; j >= 0; j--) {
        let p = T.proj[j],
            done = p.k === "pb" ? this.ttPlStep(n, p, dt) : p.k === "ms" ? (p.t < 0 ? ((p.t += dt), !1) : this.ttMsStep(n, p, dt, foes, cells)) : p.k === "qb" ? this.ttQStep(n, p, dt) : !0;
        if (done) {
            T.proj[j] = T.proj[T.proj.length - 1];
            T.proj.pop();
            ttFree(p);
        }
    }
    this.ttBurnStep(n, dt);
    this.ttCrackStep(n, dt);
    /* phòng không luôn chạy (kể cả khi quá nhiệt), chế độ E / R bắn nhanh hơn */
    !o && this.ttAAStep(n, dt, foes, this.time < T.eU ? "E" : Rk && A.t >= K.R.deploy && A.t < K.R.charge ? "R" : "");
    if (A) {
        if (this.ttAct(n, dt, foes, cells)) {
            T.act = null;
            n.spdK = this.time < T.heatU ? K.R.slowK : 1;
        }
        if (T.act && T.act.k !== "E" && lockMove) return !0;
    } else if (!o) this.ttBrain(n, foes, cells);
    /* quái mặt đất áp sát: thôi bắn, chuyển sang dậm chân */
    if (!T.act && !o && T.cd.S <= 0 && !(n.state === "move" && !(T.hunting && n.slot === T.huntSlot))) {
        let c = 0,
            big = !1;
        let boss = !1;
        for (let m of foes) {
            if (ttAir(m) || ttDist(n, m) > n.r + K.S.near) continue;
            Nt[m.type].boss ? (boss = !0) : (c++, ttNormal(m) || (big = !0));
        }
        /* Boss áp sát: giữ hỏa lực chính (và F), không đổi sang dậm chân */
        if (!boss && (c >= K.S.minN || big)) {
            this.ttStart(n, "S");
            return !0;
        }
    }
    let busy = T.act && T.act.k === "R" && T.act.t < K.R.beamEnd;
    /* Gatling: nòng tăng tốc 0,8 giây rồi mới bắn, ngừng thì giảm tốc 1 giây */
    T.gat.rt -= dt;
    if (T.gat.rt <= 0 || !(T.gat.tg && T.gat.tg.hp > 0)) {
        T.gat.rt = 0.3;
        T.gat.tg = this.ttGatPick(n, foes, cells, K.gat.range);
        T.gat.cell = T.gat.tg ? cells.get(ttKey(T.gat.tg)) || [T.gat.tg] : null;
        T.gat.cell && (T.gat.cell = T.gat.cell.filter((m) => ttDist(n, m) <= K.gat.range + 6));
    }
    let gt = !o && !heat && !busy && T.gat.tg,
        pt = T.pl.tg && T.pl.tg.hp > 0 && ttDist(n, T.pl.tg) <= K.pl.range ? T.pl.tg : null;
    /* thân trên quay về Plasma khi đang tích, nếu không về mục tiêu Gatling */
    let want = T.pl.ch >= 0 && pt ? ttAng(n, pt) : gt ? ttAng(n, gt) : n.yaw;
    if (!busy) n.aim = Zn(n.aim, want, dt * 1.1);
    if (gt) {
        T.gat.spin = Math.min(1, T.gat.spin + dt / K.gat.up);
        if (T.gat.spin >= 1 && Math.abs(uc(ttAng(n, gt) - n.aim)) < K.gat.arc) {
            T.gat.acc += dt;
            while (T.gat.acc >= K.gat.rof) {
                T.gat.acc -= K.gat.rof;
                this.ttGatShot(n, 1, T.gat.cell) && T.stat.gat++;
            }
        } else T.gat.acc = Math.min(T.gat.acc, K.gat.rof);
    } else if (!busy) {
        T.gat.spin = Math.max(0, T.gat.spin - dt / K.gat.down);
        T.gat.acc = 0;
    }
    /* Plasma: hồi 4 giây, tích 1,5 giây rồi phóng */
    if (!o && !heat && !busy) {
        T.pl.cd -= dt;
        if (T.pl.ch < 0 && T.pl.cd <= 0) {
            let tg = this.ttPlPick(n, foes, cells, K.pl.range);
            if (tg) {
                T.pl.tg = tg;
                T.pl.ch = 0;
                this.events.push({ k: "tt_charge", id: n.id, x: n.x, z: n.z, T: K.pl.charge });
            }
        } else if (T.pl.ch >= 0) {
            T.pl.ch += dt;
            if (!(T.pl.tg && T.pl.tg.hp > 0) || ttDist(n, T.pl.tg) > K.pl.range + 8) T.pl.tg = this.ttPlPick(n, foes, cells, K.pl.range);
            if (!T.pl.tg) T.pl.ch = -1;
            else if (T.pl.ch >= K.pl.charge && Math.abs(uc(ttAng(n, T.pl.tg) - n.aim)) < K.pl.arc) {
                this.ttPlFire(n, T.pl.tg, K.pl.dmg);
                T.pl.ch = -1;
                T.pl.cd = K.pl.rof - K.pl.charge;
            }
        }
    } else if (heat || o) T.pl.ch = -1;
    /* tên lửa thường (dừng khi E/R đang phóng loạt riêng) */
    if (!o && !(this.time < T.eU) && !busy) {
        let S = T.sam;
        S.cd -= dt;
        if (S.left <= 0 && S.cd <= 0) {
            let any = foes.some((m) => ttDist(n, m) <= K.sam.range);
            if (any) {
                S.left = K.sam.n;
                S.gap = 0;
                S.used = new Map();
                this.events.push({ k: "tt_sam", x: n.x, z: n.z, id: n.id, n: K.sam.n });
            } else S.cd = 0.5;
        }
        if (S.left > 0) {
            S.gap -= dt;
            while (S.left > 0 && S.gap <= 0) {
                let tg = this.ttMsPick(n, foes, cells, n.x, n.z, K.sam.range, S.used, !1);
                this.ttMissile(n, S.side ^= 1, tg, K.sam.dmg, K.sam.r);
                S.left--;
                S.gap += K.sam.gap;
                S.left || (S.cd = K.sam.reload);
            }
        }
    }
    /* máu dưới 30%: giải vây và về chỗ sửa chữa (khi người chơi không ra lệnh) */
    if (n.hp < n.max * 0.3 && n.state !== "move" && !T.retreat) {
        T.retreat = 1;
        let rep = this.works.filter((w) => w.type === "sua_chua" && w.prog >= 1).sort((a, b) => At(a.x - n.x, a.z - n.z) - At(b.x - n.x, b.z - n.z))[0],
            b = rep || this.bases.filter((q) => q.hp > 0).sort((a, c) => At(a.x - n.x, a.z - n.z) - At(c.x - n.x, c.z - n.z))[0];
        b && At(b.x - n.x, b.z - n.z) > 40 && this.order(new Set([n.id]), b.x + (rep ? 0 : 60), b.z) && ((T.hunting = 1), (T.huntSlot = n.slot));
    }
    n.hp > n.max * 0.6 && (T.retreat = 0);
    /* vị trí đóng quân: chỗ người chơi cho Titan dừng lại lần cuối */
    if (n.state === "move") {
        T.hunting && n.slot === T.huntSlot ? 0 : ((T.userMove = 1), (T.hunting = 0));
        return !1;
    }
    if (T.userMove) ((T.userMove = 0), (T.home = [n.x, n.z]));
    T.hunting = 0;
    /* tự tiến lên: quái trong tầm nhìn nhưng ngoài tầm bắn thì đi tới, hết quái thì về chỗ đóng quân */
    T.huntT -= dt;
    if (!o && !T.act && !T.retreat && T.huntT <= 0) {
        T.huntT = K.hunt.every;
        let H = K.hunt,
            inR = foes.some((m) => ttDist(n, m) <= K.gat.range - 10),
            best = null,
            bd = 1e9;
        if (!inR)
            for (let m of foes) {
                let d = ttDist(n, m);
                d < bd && At(m.x - T.home[0], m.z - T.home[1]) < H.leash && ((bd = d), (best = m));
            }
        if (best) {
            let a = Math.atan2(best.x - n.x, best.z - n.z),
                go = Math.max(0, bd - (K.gat.range - 30));
            T.idleT = 0;
            if (go > 6 && this.order(new Set([n.id]), n.x + Math.sin(a) * go, n.z + Math.cos(a) * go)) ((T.hunting = 1), (T.huntSlot = n.slot));
        } else if (!foes.length && (T.idleT += K.hunt.every) >= H.back && At(n.x - T.home[0], n.z - T.home[1]) > 30) {
            T.idleT = 0;
            this.order(new Set([n.id]), T.home[0], T.home[1]) && ((T.hunting = 1), (T.huntSlot = n.slot));
        }
    }
    if (n.state === "move") return !1;
    /* đứng yên: chân xoay theo thân trên khi lệch quá 75° */
    let dy = uc(n.aim - n.yaw);
    if (Math.abs(dy) > 1.3) {
        n.yaw = Zn(n.yaw, n.aim, dt * 0.45);
        T.turn = 1;
    }
    return !0;
};
/* hệ số sát thương Titan nhận: vật lý 65%, axit 50%, nhiệt 70%; Giao thức tận diệt 0–16 giây: 75% (thay vật lý nếu cao hơn) */
function ttTake(g, t) {
    if (t.type === "titan36") {
        let S = T6C.stats,
            A = t.t6 && t.t6.act,
            phys = A && A.k === "W" ? T6K.W.physicalReduction : A && A.k === "R" ? T6K.R.physicalReduction : S.physicalReduction,
            k = g.dmgKind;
        return k === "acid" ? 1 - S.acidReduction : k === "heat" ? 1 - S.heatReduction : 1 - phys;
    }
    let K = TTK.armor,
        k = g.dmgKind,
        A = t.tt && t.tt.act,
        fort = A && A.k === "R" && A.t < TTK.R.beamEnd ? K.fort : 0;
    return k === "acid" ? 1 - Math.max(K.acid, fort) : k === "heat" ? 1 - Math.max(K.heat, fort) : 1 - Math.max(K.phys, fort);
}
