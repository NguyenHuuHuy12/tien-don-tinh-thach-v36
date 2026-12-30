/**
 * Mặt trận (V39): đếm quân, quái đã thấy, mỏ, máu mục tiêu theo vùng và chấm điểm nguy cơ 0–100.
 *  - Chỉ đọc trận, không đổi gì trong trận. Tính theo giây mô phỏng nên camera, tốc độ khung hình không ảnh hưởng tới điểm.
 *  - Chỉ dùng quái đang nhìn thấy (canSee). Vùng không nhìn thấy thì nói "Chưa rõ" kèm lần thấy cuối, không khẳng định an toàn.
 *  - Mỗi đơn vị thuộc đúng một vùng (vùng đầu tiên chứa nó). Không quét mọi cặp quân và quái: mỗi vùng chọn tối đa 4 con quái tiêu biểu.
 *  - this.fr là dữ liệu trơn, lưu được cùng mốc chiến dịch.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* bảng vùng của trận đang chơi, tọa độ thật. null: bản đồ này không chia mặt trận (sân tập, phòng trình diễn, bản đồ cũ) */
var FR_MAP = new WeakMap();
function frDef(g) {
  let c = FR_MAP.get(g);
  if (c !== void 0) return c;
  /* bản đồ Thử thách: vùng ghi bằng lưới nhãn (src/config/arena-data.js), ranh giới chạy theo vách và cao điểm */
  let T = !g.camp && TT_BY[g.data.tt],
    k = g.camp ? CAMP_DATA[g.camp.mi].id : g.sup && ue.h === 600 && fieldSpan() ? "TT" : "",
    D = T ? T.fr : FR_DEF[k];
  if (!D) return FR_MAP.set(g, null), null;
  let ox = g.camp ? CAMP_DATA[g.camp.mi].ox : 0,
    W = T ? T.co[0] : g.camp ? 900 : 1800,
    p = (q) => q && [q[0] + ox, q[1]];
  c = D.map((f, i) => {
    let F = { ...f, i, r: f.r && f.r.map(([a, b, x, z]) => [a + ox, b, Math.min(x, W) + ox, z]), sec: f.sec && [f.sec[0] + ox, f.sec[1], f.sec[2]], gate: p(f.gate), view: p(f.view), rally: f.rally.map(p) };
    return F;
  }).filter((f) => !f.r || f.r.some((q) => q[2] > q[0]));
  T && (c.lab = T.lab), T && (c.oc = T.oc);
  c.forEach((f, i) => (f.i = i));
  /* điểm nhìn: đất đi được trong vùng, gần mục tiêu và đường tới, để biết vùng này đang thấy được bao nhiêu */
  for (let f of c) {
    let P = [f.gate, f.view].filter(Boolean),
      L = [];
    for (let x = ox + 20; x < ox + W; x += 40)
      for (let z = 20; z < ue.h; z += 40) {
        if (frIn(c, x, z) !== f.i || !g.map.ok(x, z, 0)) continue;
        let d = Math.min(...P.map((q) => At(q[0] - x, q[1] - z)));
        d < 210 && L.push([x, z]);
      }
    f.look = L;
    if (T) {
      f.box = [1e9, 1e9, 0, 0];
      T.lab.forEach((s, z) => [...s].forEach((q, x) => +q === f.i && ((f.box[0] = Math.min(f.box[0], x * T.oc)), (f.box[1] = Math.min(f.box[1], z * T.oc)), (f.box[2] = Math.max(f.box[2], (x + 1) * T.oc)), (f.box[3] = Math.max(f.box[3], (z + 1) * T.oc)))));
      continue;
    }
    let R = f.r || [[f.sec[0] - 300, f.sec[1] - 240, f.sec[0] + 300, f.sec[1] + 240]];
    f.box = [Math.min(...R.map((q) => q[0])), Math.min(...R.map((q) => q[1])), Math.max(...R.map((q) => q[2])), Math.max(...R.map((q) => q[3]))];
  }
  FR_MAP.set(g, c);
  return c;
}
/* vùng đầu tiên chứa điểm này, -1 là ngoài mọi vùng */
/* vẽ vùng của mặt trận i trên bản đồ Thử thách vào đường c: các ô lưới nhãn (vien = !1) hoặc đường biên của chúng */
function frPath(D, i, c, p, d, vien) {
  let L = D.lab,
    o = D.oc,
    q = (z, x) => L[z]?.[x] === "" + i;
  for (let z = 0; z < L.length; z++)
    for (let x = 0, n = L[z].length; x < n; x++) {
      if (!q(z, x)) continue;
      if (vien) {
        q(z - 1, x) || (z && (c.moveTo(p(x * o), d(z * o)), c.lineTo(p(x * o + o), d(z * o))));
        q(z + 1, x) || (z < L.length - 1 && (c.moveTo(p(x * o), d(z * o + o)), c.lineTo(p(x * o + o), d(z * o + o))));
        q(z, x - 1) || (x && (c.moveTo(p(x * o), d(z * o)), c.lineTo(p(x * o), d(z * o + o))));
        q(z, x + 1) || (x < n - 1 && (c.moveTo(p(x * o + o), d(z * o)), c.lineTo(p(x * o + o), d(z * o + o))));
        continue;
      }
      let a = x;
      while (x + 1 < n && q(z, x + 1)) x++;
      c.rect(p(a * o), d(z * o), p(x * o + o) - p(a * o), d(z * o + o) - d(z * o));
    }
}
function frIn(D, x, z) {
  if (D.lab) return x < 0 || z < 0 ? -1 : +(D.lab[(z / D.oc) | 0]?.[(x / D.oc) | 0] ?? -1);
  for (let f of D) {
    if (f.r) {
      for (let q of f.r) if (x >= q[0] && x < q[2] && z >= q[1] && z < q[3]) return f.i;
    } else {
      let dx = x - f.sec[0],
        dz = z - f.sec[1],
        k = Math.abs(dx) >= Math.abs(dz) ? (dx < 0 ? "T" : "D") : dz < 0 ? "B" : "N";
      if (k === f.sec[2]) return f.i;
    }
  }
  return -1;
}
/* tên vùng để ghi vào cảnh báo và lời xác nhận lệnh */
function frName(x, z) {
  let D = mt && frDef(mt),
    i = D ? frIn(D, x, z) : -1;
  return i < 0 ? "" : D[i].n;
}
/* sát thương mỗi giây ước lượng, chỉ để so sức hai bên trên thẻ */
var FR_DPS = {};
function frGun(K, id) {
  let v = FR_DPS[id];
  if (v) return v;
  let c = id === "sm" ? ["praetor", "inferno", "atlas"].reduce((s, k) => s + frGun(ee[k], k), 0) : Math.max(K.dps || 0, (K.dmg || 0) / (K.rof || 1), (K.smash || 0) / (K.rof || 1)) * (K.salvo || 1) * (1 + Math.min(2, (K.splash || 0) / 9));
  return (FR_DPS[id] = c || 1);
}
/* bắn được đất, bắn được trời */
function frCan(d) {
  let K = ee[d.type];
  if (K.worker || K.kind === "heal") return [0, 0];
  if (K.airOnly) return [0, 1];
  if (K.aircraft) return [AC[d.type].gnd ? 1 : 0, AC[d.type].air ? 1 : 0];
  return [1, K.air || d.type === "cong_thanh" || d.team ? 1 : 0];
}
var frVal = (type) => (ee[type] || oe[type] || { hp: 0 }).hp;
/* tổn thất vừa xảy ra ở đâu (gọi khi có sự kiện của trận) */
Ki.prototype.frLoss = function (s) {
  let D = frDef(this),
    v = s.k === "down" ? (ee[s.type].worker ? 2500 : frVal(s.type)) : s.k === "bdown" ? frVal(s.type) : s.k === "minelost" ? 8000 : 0,
    i = v && D ? frIn(D, s.x, s.z) : -1;
  if (i < 0 || !this.fr) return;
  let S = this.fr.S[i];
  S.loss += v;
  s.k === "down" && !ee[s.type].worker && S.dead++;
  this.fr.t = 0;
};
Ki.prototype.frStep = function () {
  let D = frDef(this);
  if (!D || this.state !== "play") return null;
  let F = (this.fr ||= { t: 0, at: this.time, los: {}, S: D.map(() => ({ score: 0, lv: 0, down: 0, loss: 0, dead: 0, lossT: 0, seenT: -1, seenN: 0, unk: 0, why: [] })) });
  if (this.time < F.t && F.t - this.time < 1) return F;
  let T = RTS_THREAT,
    dt = Math.max(0, Math.min(5, this.time - F.at));
  F.at = this.time;
  F.t = this.time + T.every;
  let A = D.map(() => ({ n: 0, own: 0, hp: 0, g: 0, a: 0, aa: 0, no: 0, m: 0, eg: 0, ea: 0, ed: 0, na: 0, boss: "", lead: "", L: [], P: [], M: [], blk: 0 })),
    B = this.bases[0];
  /* 1. điều cần bảo vệ trong từng vùng: mỏ đang giữ hoặc đang giành, căn cứ, khe vào căn cứ */
  for (let m of this.mines) {
    let i = m.relic ? -1 : frIn(D, m.x, m.z);
    i >= 0 && (m.held || m.cap > 0) && (A[i].M.push(m), A[i].P.push([m.x, m.z, "mỏ " + m.id]));
  }
  let WC = {};
  for (let w of this.works) {
    if (!(w.hp > 0)) continue;
    let i = frIn(D, w.x, w.z);
    if (i < 0) continue;
    A[i].hp += w.hp * 0.5;
    /* mỗi ô 60 × 60 chỉ lấy một công trình làm mốc */
    let k = i + ":" + ((w.x / 60) | 0) + ":" + ((w.z / 60) | 0);
    WC[k] || ((WC[k] = 1), A[i].P.push([w.x, w.z, oe[w.type].short]));
  }
  D.forEach((f, i) => {
    f.gate && A[i].P.push([f.gate[0], f.gate[1], f.s, 35]);
    f.base && B && A[i].P.push([B.x, B.z, "căn cứ"]);
  });
  /* 2. quái đang nhìn thấy */
  for (let m of this.mons) {
    if (m.hp <= 0 || m.den || !this.canSee(m) || Nt[m.type].spore) continue;
    let i = frIn(D, m.x, m.z);
    if (i < 0) continue;
    let a = A[i],
      e = m.hp + (m.shield || 0),
      d = 1e9,
      dw = 1e9,
      w = "";
    /* khoảng cách tính cả khe; tên trong nguyên nhân thì ưu tiên mỏ, công trình, căn cứ */
    for (let p of a.P) {
      let q = At(p[0] - m.x, p[1] - m.z);
      q < d && (d = q);
      (q += p[3] || 0) < dw && ((dw = q), (w = p[2]));
    }
    a.m++;
    if (rtsAir(m)) a.na++, (a.ea += e);
    else a.eg += e;
    a.ed += frGun(Nt[m.type], m.type) * (m.dmg || 1);
    campIsBoss(m.type) ? (a.boss = Nt[m.type].name) : CAMP_LD.has(m.type) && (a.lead = Nt[m.type].name);
    a.L.push([d, e, m, w]);
  }
  /* 3. quái tiêu biểu của vùng: gần mục tiêu nhất, cách nhau ít nhất 25 ô */
  for (let a of A) {
    if (!a.m) continue;
    a.L.sort((p, q) => p[0] - q[0]);
    a.R = [];
    for (let q of a.L) {
      if (a.R.every((r) => At(r.x - q[2].x, r.z - q[2].z) > 25)) a.R.push(q[2]);
      if (a.R.length > 3) break;
    }
  }
  /* 4. quân ta: ai ở vùng nào, bắn được bao nhiêu phần hỏa lực vào đám quái đó */
  let budget = 24,
    seeOne = (d, a, R, mn0, eye) => {
      let best = null,
        bd = 1e9;
      for (let m of a.R) {
        let q = At(m.x - d.x, m.z - d.z) - m.r;
        q < bd && ((bd = q), (best = m));
      }
      if (bd + best.r < mn0) return 0.1;
      if (bd > R + 60) return 0.35;
      if (bd > R) return 0.6;
      if (!eye) return 1;
      /* đường đạn: xét lại tối đa 24 người mỗi lượt, kết quả dùng trong 1,5 giây */
      let c = F.los[d.id];
      if ((!c || this.time - c[1] > 1.5) && budget > 0) budget--, (c = F.los[d.id] = [this.shot({ x: d.x, z: d.z, y: this.eyeY(d.type, d.x, d.z) }, best) ? 1 : 0.2, this.time]);
      return c ? c[0] : 1;
    };
  for (let d of this.defs) {
    if (!(d.hp > 0) || d.state === "board") continue;
    let i = frIn(D, d.x, d.z),
      K = ee[d.type];
    if (i < 0) continue;
    let a = A[i];
    if (K.worker) continue;
    a.own++;
    a.hp += d.hp;
    let [g, s] = frCan(d);
    if (!(g || s)) continue;
    let v = frGun(K, d.type) * (d.mute ? 0.3 : 1);
    if (!a.m) continue;
    let far = K.kind === "arty" || K.kind === "rocket" || K.aircraft || K.kind === "titan" || K.kind === "beam" || d.team;
    let u = seeOne(d, a, (d.team ? 60 : this.rangeOf(d) || K.range || 10) + d.r, K.minRange || 0, far ? null : 1);
    u === 0.2 && (a.blk += v * 0.8);
    v *= u;
    a.g += g * v;
    a.a += s * v;
  }
  for (let w of this.works) {
    let K = oe[w.type],
      i = K.dmg && w.prog >= 1 && w.hp > 0 ? frIn(D, w.x, w.z) : -1;
    if (i < 0 || !A[i].m) continue;
    let v = frGun(K, w.type) * (seeOne(w, A[i], this.rangeAt(w.type, w.x, w.z), K.minRange || 0, null) === 1 ? 1 : 0.1);
    A[i].g += v;
    A[i].a += w.type === "tru" ? v : 0;
  }
  this.fr.n = (this.fr.n || 0) + 1;
  this.fr.n % 40 === 0 && (F.los = {});
  /* 5. chấm điểm */
  D.forEach((f, i) => {
    let a = A[i],
      S = F.S[i],
      e = a.eg + a.ea,
      fa = e ? a.ea / e : 0;
    S.loss *= Math.exp(-dt / T.loss);
    S.loss < 40 && ((S.loss = 0), (S.dead = 0));
    let use = a.g * (1 - fa) + a.a * fa,
      EE = e * a.ed,
      OO = (a.hp + 3000) * (use + 12),
      near = (d) => Math.max(0, Math.min(1, 1 - (d - T.near[0]) / (T.near[1] - T.near[0]))),
      p = e ? EE / (EE + OO) : 0,
      p2 = a.blk ? EE / (EE + (a.hp + 3000) * (use + a.blk + 12)) : p,
      n = a.m ? 0.65 * near(a.L[0][0]) + 0.35 * (a.L.reduce((s, q) => s + near(q[0]) * q[1], 0) / e) : 0,
      l = Math.min(1, S.loss / (0.3 * (a.hp + S.loss) + 500)),
      ar = a.na ? Math.min(1, 0.35 + a.ea / 6000) * Math.max(0, 1 - (a.a * 8) / a.ea) : 0,
      b = a.boss && a.lead ? 1 : a.boss ? 0.9 : a.lead ? 0.6 : 0,
      W = T.w,
      X = [
        [p * W.p, !a.own ? "chưa có quân giữ" : p - p2 > 0.12 ? "vách chắn tầm bắn của ta" : p > 0.45 ? "quái mạnh hơn hỏa lực ta" : "quái đang ép tới"],
        [n * W.n, a.m ? (a.L[0][0] < 60 ? "đã tới sát " : "đang tới gần ") + a.L[0][3] : ""],
        [l * W.l, S.dead ? `vừa mất ${S.dead} quân` : "vừa mất công trình hoặc mỏ"],
        [ar * W.a, `thiếu phòng không, ${a.na} quái bay`],
        [b * W.b, a.boss && a.lead ? "có " + a.boss + " và chỉ huy" : a.boss ? "có " + a.boss : "có chỉ huy bầy đàn"],
      ],
      sc = Math.round(X.reduce((s, q) => s + q[0], 0)),
      why = X.filter((q) => q[0] >= 3).sort((q, r) => r[0] - q[0]).map((q) => q[1]),
      hot = a.m ? [a.L[0][2].x, a.L[0][2].z] : null;
    /* biến cố lớn: mỏ sắp mất, căn cứ đang bị đánh */
    for (let m of a.M)
      if (m.held && m.ne > 0 && !m.nf) {
        let s = Math.max(1, Math.round(m.cap * MSK.lose));
        sc = Math.max(sc, s <= T.mine ? 85 : 62);
        why.unshift(`mỏ ${m.id} mất sau ${s} giây`);
        hot = [m.x, m.z];
        break;
      }
    if (f.base && B && B.alarm > 0) {
      sc = Math.max(sc, B.hp / B.max < 0.35 ? 88 : 62);
      why.unshift("căn cứ đang bị đánh");
      hot = [B.x, B.z];
    }
    let c = f.look.length && this.needSight ? f.look.reduce((s, q) => s + (this.frSee(q[0], q[1]) ? 1 : 0), 0) / f.look.length : 1;
    a.m && ((S.seenT = this.time), (S.seenN = a.m));
    S.vis = c;
    S.unk = !a.m && c < T.see ? 1 : 0;
    /* lên cấp ngay; xuống cấp sau một khoảng yên */
    let lv = T.lv.filter((v) => sc >= v).length;
    if (lv >= S.lv) (S.lv = lv), (S.down = 0);
    else if ((S.down += dt) >= T.calm) (S.lv = lv), (S.down = 0);
    S.score = sc;
    S.why = why.slice(0, 2);
    S.own = a.own;
    S.mon = a.m;
    S.air = a.na;
    S.boss = a.boss;
    S.lead = a.lead;
    S.hot = hot;
    S.p = [p, n, l, ar, b].map((v) => +v.toFixed(3));
    /* máu mục tiêu: mỏ là phần quyền giữ còn lại, căn cứ là máu */
    let M = a.M.filter((m) => m.held);
    S.tgt = f.base && B ? ["Căn cứ", B.hp / B.max] : M.length ? [M.length > 1 ? M.length + " mỏ" : "Mỏ " + M[0].id, Math.min(...M.map((m) => m.cap))] : null;
    S.raid = a.M.filter((m) => m.held && m.ne > 0).map((m) => m.id);
    S.show = !f.rear || a.m > 0 || S.lv > 0 || (f.base ? B && B.hp < B.max * 0.98 : M.length > 0) ? 1 : 0;
  });
  return F;
};
/* ô này đang được nhìn thấy (sương mù) */
Ki.prototype.frSee = function (x, z) {
  if (!this.needSight) return !0;
  let e = this.sightW;
  return this.sightGrid[((z / 6) | 0) * e + ((x / 6) | 0)] === this.sightStamp;
};
/* chỗ quân chi viện tới đứng: điểm đã chọn sẵn của vùng, không có quái đang thấy trong 32 ô, đi tới được.
   Hết điểm sẵn thì tìm quanh khe, lùi về phía căn cứ, vẫn trong cùng vùng hoặc hậu phương. Trả về [x, z] hoặc lý do */
Ki.prototype.frRally = function (i, ids) {
  let D = frDef(this);
  if (!D || !D[i]) return "Bản đồ này không chia mặt trận";
  let f = D[i],
    B = this.bases[0],
    U = this.rtsUnits(ids),
    cls = U.reduce((s, d) => (ee[d.type].aircraft ? s : Math.max(s, d.cls || 0)), 0),
    safe = (p) => {
      let bad = !1;
      this.mhash.each(p[0], p[1], 40, (m) => {
        m.hp > 0 && !m.den && this.canSee(m) && At(m.x - p[0], m.z - p[1]) - m.r < 32 && (bad = !0);
      });
      return !bad;
    },
    P = f.rally.slice(),
    g = f.gate || f.view;
  if (B) for (let k of [40, 75, 110, 150]) {
    let d = At(B.x - g[0], B.z - g[1]) || 1;
    k < d - kn && P.push([g[0] + ((B.x - g[0]) / d) * k, g[1] + ((B.z - g[1]) / d) * k]);
  }
  let full = 0;
  for (let p of P) {
    let q = this.map.nearestOk(p[0], p[1], cls, 24);
    if (!q) continue;
    if (!safe(q)) {
      full = 1;
      continue;
    }
    return q;
  }
  return full ? `Mọi chỗ tập kết ở phía ${f.n} đang có quái. Tiến công thẳng tới đó, hoặc chọn điểm khác trên bản đồ` : `Không có chỗ đứng cho nhóm này ở phía ${f.n}`;
};
