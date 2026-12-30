/**
 * Ba quái bay thường (Nt.phun_axit, Nt.mau_bao_tu, Nt.vuong_duc; cấu hình đòn ở Nt[loai].fa):
 *  - Phun Axit: ưu tiên bộ binh ngoài rìa đội hình. Đòn 1,6 giây; ở giây 0,6 chốt điểm ngắm, phóng một phát (bay 0,45 giây),
 *    nổ bán kính 4 ô: 145 sát thương rồi ăn mòn 15 mỗi giây trong 3 giây (trúng lại chỉ làm mới, không chồng). Bắn xong bay ngang đổi góc.
 *  - Mẫu Bào Tử: ưu tiên cụm bộ binh đông nhất. Đòn 2,4 giây, vừa lướt vừa thả 3 quả ở 0,7 / 0,95 / 1,2 giây, mỗi quả rơi 0,55 giây,
 *    nổ 75 trong bán kính 5 ô; ba tâm dọc hướng bay cách nhau 4 ô quanh điểm ngắm, vùng nổ được đánh dấu ngay khi bắt đầu đòn.
 *  - Vương Dực: ưu tiên lính đứng tách đội. Đòn 1,6 giây; ở giây 0,7 kiểm tra lại tầm ngang 6 ô, trúng thì 180 cho đúng một mục tiêu,
 *    hụt vẫn kéo lên hết động tác.
 * Con nào dưới quyền chỉ huy bầy thì nghe lệnh trước (swNav, swarm/swarm-runtime.js), hết lệnh mới tự chọn theo sở thích.
 * Mốc đòn chạy theo điều kiện thời gian trước < mốc ≤ thời gian mới; chết hoặc bị choáng giữa đòn thì hủy các mốc còn lại
 * (đạn đã rời thân vẫn bay). Không gây sát thương tiếp xúc theo khung hình.
 */
const FLY_INF = new Set(["xa_thu", "ban_tia", "ong_phong", "cong_binh", "phao_thu", "chinh_uy"]);
/* đợt bắt đầu xuất hiện và tỷ lệ thêm vào mỗi đợt (cộng thêm, không thay quái cũ) */
const FLY_WAVE = [
  ["phun_axit", 3, 0.035],
  ["vuong_duc", 4, 0.03],
  ["mau_bao_tu", 5, 0.018],
];
/* chọn mục tiêu theo sở thích từng loài */
Ki.prototype.faPick = function (r, o) {
  let F = o.fa,
    R = F.see,
    inf = [],
    any = null,
    anyD = 1e9,
    /* thợ mỏ là mục tiêu ưu tiên của cả bầy (swarm/hunt.js) */
    prey = this.huntPick(r, o, null, 99);
  if (prey && At(prey.x - r.x, prey.z - r.z) <= R) return prey;
  this.dhash.each(r.x, r.z, R + 10, (v) => {
    if (v.hp <= 0 || v.state === "board") return;
    let d = At(v.x - r.x, v.z - r.z);
    if (d > R) return;
    /* đạn axit và bào tử rơi xuống đất, không chạm được máy bay */
    if (ee[v.type].aircraft && F.kind !== "claw") return;
    d < anyD && ((anyD = d), (any = v));
    FLY_INF.has(v.type) && inf.push([v, d]);
  });
  if (!inf.length) {
    for (let w of this.works) {
      let d = At(w.x - r.x, w.z - r.z) - w.r;
      w.hp > 0 && d < R && d < anyD && ((anyD = d), (any = w));
    }
    return any;
  }
  inf.sort((a, b) => a[1] - b[1]);
  inf.length > 24 && (inf.length = 24);
  let best = null,
    bs = 1e9;
  for (let [v, d] of inf) {
    let nb = 0;
    this.dhash.each(v.x, v.z, 12, (q) => q !== v && q.hp > 0 && FLY_INF.has(q.type) && At(q.x - v.x, q.z - v.z) < (F.pref === "dense" ? 8 : 12) && nb++);
    let s = F.pref === "dense" ? d * 0.3 - nb * 12 : F.pref === "lone" ? d * 0.4 + nb * 25 : d * 0.6 + Math.abs(nb - 2) * 6;
    s < bs && ((bs = s), (best = v));
  }
  return best;
};
/* một bước của quái bay; a = căn cứ đích */
Ki.prototype.faStep = function (r, o, t, a) {
  let F = o.fa,
    l = r.x,
    u = r.z;
  r.cd > 0 && (r.cd -= t);
  let Z = r.fz,
    dive = Z && F.dive ? F.dive * Math.sin(Math.PI * Math.min(1, Z.t / F.dur)) : 0;
  r.alt += (o.fly - dive - r.alt) * Math.min(1, t * 3);
  if (Z) {
    let t0 = Z.t;
    Z.t += t;
    F.ev.forEach((m, i) => t0 < m && Z.t >= m && this.faEvent(r, o, Z, i));
    /* Mẫu Bào Tử lướt chậm theo hướng bay trong lúc thả */
    if (F.kind === "spore") (r.x += Math.sin(Z.dir) * r.speed * 0.45 * t), (r.z += Math.cos(Z.dir) * r.speed * 0.45 * t);
    r.attacking = !0;
    Z.t >= F.dur && ((r.fz = null), (r.side = this.rnd() < 0.5 ? -1 : 1), (r.sideT = 1.4));
  } else {
    if (((r.think -= t), r.think <= 0)) (r.think = 0.35 + this.rnd() * 0.2), (r.tu = this.faPick(r, o));
    let c = r.tu;
    c && (c.hp <= 0 || (!c.build && !this.defs.includes(c))) && (c = r.tu = null);
    let nv = r.ord ? swNav(this, r, o, c) : null;
    nv && nv.u && (c = nv.u);
    let wp = nv && nv.wp,
      f = c ? c.x : a.x,
      x = c ? c.z : a.z,
      g = c ? c.r : kn,
      m = f - r.x,
      y = x - r.z,
      b = At(m, y) || 1,
      w = b - g - r.r,
      d = r.speed * r.mult * (r.ttSlowU > this.time ? r.ttSlowK : 1) * (r.auraEnd > this.time ? 1.2 : 1) * t;
    r.yaw = Zn(r.yaw, wp ? Math.atan2(wp[0] - r.x, wp[1] - r.z) : Math.atan2(m, y), t * 6);
    r.attacking = !1;
    if (wp) {
      let p = wp[0] - r.x,
        e = wp[1] - r.z,
        k = At(p, e);
      k > 3 && ((r.x += (p / k) * Math.min(k, d)), (r.z += (e / k) * Math.min(k, d)));
    } else if (w <= F.range && r.cd <= 0) {
      r.fz = { t: 0, u: c, tx: f, tz: x, dir: Math.atan2(m, y) };
      r.cd = o.rof;
      r.attacking = !0;
      F.kind === "spore" && this.faMark(r, o, r.fz);
    } else if (w > F.range * 0.75) {
      let k = Math.min(d, w - F.range * 0.6);
      (r.x += (m / b) * k), (r.z += (y / b) * k);
    } else if (r.sideT > 0 && F.kind === "acid") {
      /* bắn xong bay ngang đổi góc */
      r.sideT -= t;
      (r.x += (y / b) * r.side * d * 0.6), (r.z -= (m / b) * r.side * d * 0.6);
    }
  }
  r.vx = (r.x - l) / t;
  r.vz = (r.z - u) / t;
  r.anim += t / 1.6;
};
/* vùng nổ của Mẫu Bào Tử: 3 tâm dọc hướng bay quanh điểm ngắm, đánh dấu tới lúc nổ */
Ki.prototype.faMark = function (r, o, Z) {
  let F = o.fa;
  Z.pts = F.ev.map((m, i) => {
    let k = (i - (F.ev.length - 1) / 2) * F.gap;
    return [Z.tx + Math.sin(Z.dir) * k, Z.tz + Math.cos(Z.dir) * k, this.time + (m - Z.t) + F.travel];
  });
  this.faWarn || (this.faWarn = []);
  Z.warn = Z.pts.map((p) => ({ x: p[0], z: p[1], r: F.splash, end: p[2], m: r, rel: !1 }));
  this.faWarn.push(...Z.warn);
};
Ki.prototype.faEvent = function (r, o, Z, i) {
  let F = o.fa;
  if (F.kind === "acid") {
    let c = Z.u;
    c && c.hp > 0 && ((Z.tx = c.x), (Z.tz = c.z));
    this.shells.push(mkShell({
      kind: "acid",
      sx: r.x + Math.sin(r.yaw) * 2,
      sz: r.z + Math.cos(r.yaw) * 2,
      sy: r.alt,
      tx: Z.tx,
      tz: Z.tz,
      t: 0,
      T: F.travel,
      dmg: F.dmg * r.dmg,
      splash: F.splash,
      arc: 2,
      dot: { d: F.dot.d * r.dmg, n: F.dot.n, iv: F.dot.iv },
    }));
    this.events.push({ k: "spit", x: r.x, z: r.z });
  } else if (F.kind === "spore") {
    let p = Z.pts[i];
    Z.warn && Z.warn[i] && (Z.warn[i].rel = !0);
    this.shells.push(mkShell({ kind: "acid", sx: r.x, sz: r.z, sy: r.alt - 2, tx: p[0], tz: p[1], t: 0, T: F.travel, dmg: F.dmg * r.dmg, splash: F.splash, arc: 0 }));
    this.events.push({ k: "bomb", x: r.x, z: r.z });
  } else {
    let c = Z.u;
    if (c) c.hp > 0 && At(c.x - r.x, c.z - r.z) - c.r - r.r <= F.range && this.hurt(c, F.dmg * r.dmg);
    else {
      let a = this.bases[r.tb];
      a && At(a.x - r.x, a.z - r.z) - kn <= F.range && this.hitBase(a, F.dmg * r.dmg);
    }
    this.events.push({ k: "pounce", x: r.x, z: r.z });
  }
};
/* ăn mòn axit và dọn vùng cảnh báo; gọi mỗi bước mô phỏng */
Ki.prototype.faTick = function () {
  for (let d of this.defs)
    if (d.faDot && d.hp > 0 && this.time >= d.faDot.nx) {
      this.hurt(d, d.faDot.d);
      d.faDot.n--;
      d.faDot.nx += d.faDot.iv;
      d.faDot.n <= 0 && (d.faDot = null);
    }
  /* quả chưa thả mà quái đã chết hoặc bị ngắt đòn: bỏ vùng cảnh báo */
  this.faWarn && this.faWarn.length && (this.faWarn = this.faWarn.filter((w) => w.end > this.time && (w.rel || (w.m.hp > 0 && w.m.fz))));
};
