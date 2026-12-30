/* ---- Bạt Sơn: siêu chiến binh (gói Bat_Son_3D, 13 chiêu). Lõi thuần, không phụ thuộc game ---- */
/* Tọa độ chiêu tính theo mét, trục Y lên, +Z hướng tiến, 60 Hz. BS_S = số đơn vị bản đồ trên một mét của mô hình. */
const BS_S = 11, BS_FPS = 60, BS_REACH = 3.0;
class BatSon {
  constructor(data, D) { this.data = data; this.D = D || data.D; this.energy = 0; this.cd = {}; this.active = null; }
  key(i) { return i === 10 ? 1 : i; }
  ready(i, now) { return !this.active && now >= (this.cd[this.key(i)] || 0) && (i !== 13 || this.energy >= 100); }
  choose(o, now) {
    const plan = [[13, (o.near >= 6 || o.leader && o.escorts >= 2) && (!o.holdUlt || o.manualUlt)], [12, o.telegraph], [7, o.near >= 4 && o.sectors >= 3], [11, o.recentHeavyHit],
      [o.externalMovement ? 10 : 1, o.clearLane && o.blockers >= 3 && o.leader], [9, o.allyThreat && !o.explosiveRisk], [4, o.pouncing], [5, o.lifted], [8, o.leaderInReach], [3, o.bigInReach], [6, o.bothSides], [2, o.inReach]];
    const hit = plan.find(([i, ok]) => ok && this.ready(i, now));
    return hit ? hit[0] : 0;
  }
  start(i, now) {
    if (!this.ready(i, now)) return null;
    const skill = this.data.skills[i - 1]; if (!skill) return null;
    if (i === 13) this.energy -= 100;
    this.cd[this.key(i)] = now + skill.cd;
    this.active = { i, skill, now, f: -1, seen: new Map(), count: skill.hits.map(() => 0), events: [], awarded: false };
    return skill.clip;
  }
  cancel() { this.active = null; }
  /* targetsAtFrame(f) trả về danh sách bia {id,x,y,z,r,h,armor,big,boss,flying,dead} theo mét, trong hệ lúc bắt đầu chiêu.
     Có h thì bia là cột đứng cao h (va chạm theo mặt phẳng ngang, độ cao dung sai); không có h thì bia là quả cầu như bản tham chiếu. */
  tick(now, targetsAtFrame, emit) {
    const a = this.active; if (!a) return;
    const end = Math.round(a.skill.sec * BS_FPS), stop = Math.min(end, Math.floor((now - a.now) * BS_FPS + 1e-6));
    if (stop <= a.f) return;
    for (let f = a.f + 1; f <= stop; f++) {
      if (this.active !== a) return;
      a.f = f;
      let list = null;
      for (let k = 0; k < a.skill.hits.length; k++) {
        const h = a.skill.hits[k]; if (f < h.w[0] || f > h.w[1]) continue;
        if (!a.seen.has(h.g)) a.seen.set(h.g, new Set());
        const seen = a.seen.get(h.g);
        list = list || targetsAtFrame(f);
        const [x, y, z, ax, ay, az] = h.tr[f - h.w[0]], dx = ax - x, dy = ay - y, dz = az - z, cand = [];
        for (const t of list) {
          if (t.flying || t.dead || seen.has(t.id)) continue;
          let u, p;
          if (t.h === undefined) {
            u = Math.min(1, Math.max(0, ((t.x - x) * dx + (t.y - y) * dy + (t.z - z) * dz) / (dx * dx + dy * dy + dz * dz || 1)));
            p = [x + u * dx, y + u * dy, z + u * dz];
            if (Math.hypot(p[0] - t.x, p[1] - t.y, p[2] - t.z) > h.r + t.r) continue;
          } else {
            const q = dx * dx + dz * dz; u = q > 1e-6 ? Math.min(1, Math.max(0, ((t.x - x) * dx + (t.z - z) * dz) / q)) : 0;
            p = [x + u * dx, y + u * dy, z + u * dz];
            if (Math.hypot(p[0] - t.x, p[2] - t.z) > h.r + t.r || p[1] < -.3 || p[1] > Math.max(t.h, 2.3)) continue;
          }
          cand.push({ t, p, u });
        }
        cand.sort((m, n) => m.u - n.u || m.t.id - n.t.id);
        for (const { t, p } of cand) {
          if (a.count[k] >= h.lim) break;
          const pierce = a.i === 11 && k === 2 && [0, 1].every(i => a.events.some(e => e.k === i && e.id === t.id)) ? .25 : 0;
          const damage = Math.round(this.D * h.m * (1 - (t.armor || 0) * (1 - pierce)));
          const ev = { f, k, id: t.id, p, damage, pierce, canDisplace: !t.big && !t.boss, i: a.i, bone: h.b };
          a.events.push(ev); seen.add(t.id); a.count[k]++;
          if (!a.awarded && a.i !== 13) { this.energy = Math.min(100, this.energy + ([1, 7, 10, 11, 12].includes(a.i) ? 15 : 10)); a.awarded = true; }
          emit(ev);
          if (this.active !== a) return;
        }
      }
    }
    if (stop === end && this.active === a) this.active = null;
  }
}
