/**
 * Thợ mỏ M-01 (tho_mo): nạp mô hình và luật làm việc.
 * Mô hình: data/nhan_vat/thoMo.js (window.__M01), chuyển từ M01_Miner.glb bằng tools/tho_mo/chuyen_tho_mo.py
 * (cao 1,9 m, hướng +Z, 16 khớp, node Ore, 5 clip Idle / Walk / Drill / Harvest / Death).
 * Chu kỳ: nhận chỗ ở mỏ -> đi tới -> quay mặt vào vỉa -> Drill 3,2 giây -> Harvest 3,6 giây -> lặp lại.
 *  - mỗi chỗ làm có nơi đứng, hướng mặt và vỉa quặng nằm đúng dưới mũi khoan, sau lưng chừa đủ chỗ cho cú ngã ngửa;
 *  - ưu tiên mỏ phụ đã chiếm, tối đa 3 thợ một mỏ: tới nơi thì thiết lập mỏ trước (m.set, units/mine-site.js), xong mới khai thác;
 *    mỏ ra bao nhiêu quặng là do số thợ đang khoan ở đó (mineOut trong core/super-base.js);
 *  - còn lại khoan vỉa quanh căn cứ: mỗi người góp thêm vào thu nhập của căn cứ (digK);
 *  - quái tới gần 25 ô hoặc mất mỏ: bỏ việc, trả chỗ, chạy về căn cứ, yên 10 giây mới quay lại; không còn chỗ làm: đứng chờ ở căn cứ.
 * Nguồn thợ (đổi ngày 24/12): cấp sẵn một lần lúc căn cứ chạm đất (Thử thách 9 người, chiến dịch 6, riêng M01 là 3). Căn cứ không tự gửi
 * thêm nữa: muốn có người mới hoặc người thay phải xây Nhà Máy Khai Thác (mnSupply). Thợ nằm ngoài hạn mức quân. Có ở chiến dịch, thử thách
 * và phòng thử (g.mnOn), không có ở bài hướng dẫn tân thủ và cảnh trình diễn.
 * Đồng hồ khoan và gắp nằm trong phần mô phỏng (d.wk.t) nên dừng khi tạm dừng và được chụp trong mốc lưu.
 * Thuộc bundle game: không có import/export, dùng chung phạm vi theo thứ tự trong src/manifest.json.
 */
const MN_S = 5.84; // đơn vị bản đồ trên 1 mét mô hình (thợ cao khoảng 11)
const MNK = {
  dur: { Idle: 2.4, Walk: 1.2, Drill: 3.2, Harvest: 3.6, Death: 2.6 },
  fade: 0.12,
  tip: [-0.309, 0.271], // chỗ mũi khoan chạm đất (mét, trục x z của mô hình)
  pick: [0.132, 0.127], // chỗ càng kẹp quặng
  contact: [0.8, 2.45], // mũi khoan chạm đá (giây của Drill)
  cyc: 1.56 * MN_S, // quãng đường một vòng bước (không trượt chân)
  perMine: 3,
  all: 48, // nhiều nhất trên sân
  start: 9, // có sẵn trong Thử thách, vừa đủ cho ba mỏ phụ
  camp: 6, // có sẵn trong chiến dịch (CAMP_S[màn].miners đổi được)
  auto: 0.25, // phần thu nhập Siêu Căn Cứ tự làm được khi không còn thợ nào
  vein: 0.25, // `start` thợ khoan vỉa nghèo quanh căn cứ thêm được từng này; cũng chừng ấy thợ ở mỏ phụ được gần gấp sáu lần
  site: 0.8, // mỗi thợ khoan ở mỏ phụ (Thử thách) đem về từng này phần mức gốc zx mỗi giây
  campK: 0.06, // chiến dịch: mỗi thợ khoan quanh căn cứ cộng thêm 6%
  near: 25,
  mineSafe: 35,
  calm: 10,
};
let MNA = null;
async function mnLoadAsset() {
  if (MNA !== null || !globalThis.__M01) return MNA;
  try {
    const D = globalThis.__M01;
    globalThis.__M01 = null;
    const img = async (u, srgb) => {
      const i = new Image();
      i.src = u;
      await i.decode();
      const t = new In(i);
      t.flipY = !1;
      t.colorSpace = srgb ? "srgb" : "";
      t.anisotropy = 4;
      t.needsUpdate = !0;
      return t;
    };
    const G = D.geo,
      f32 = (b, k) => Float32Array.from(b, (v) => v * k),
      clips = {};
    for (const [k, c] of Object.entries(D.clips))
      clips[k] = { n: c.n, dur: c.dur, rot: new Int16Array(Fh(c.rot)), hip: new Float32Array(Fh(c.hip)), ore: new Uint16Array(Fh(c.ore)) };
    const [map, nrm, orm] = await Promise.all([img(D.tex.map, !0), img(D.tex.nrm), img(D.tex.orm)]);
    MNA = {
      nj: D.joints.length,
      par: D.joints.map((j) => j.p),
      t: D.joints.map((j) => j.t),
      b: D.joints.map((j) => j.b),
      orePar: D.orePar,
      oreT: D.oreT,
      fps: D.fps,
      clips,
      map,
      nrm,
      orm,
      pos: f32(new Int16Array(Fh(G.pos)), G.q),
      nor: f32(new Int8Array(Fh(G.nrm)), 1 / 127),
      uv: f32(new Uint16Array(Fh(G.uv)), 1 / 65535),
      jnt: f32(new Uint8Array(Fh(G.jnt)), 1),
      wgt: f32(new Uint8Array(Fh(G.wgt)), 1 / 255),
      idx: new Uint16Array(Fh(G.idx)),
      ore: { pos: new Float32Array(Fh(D.ore.pos)), idx: new Uint16Array(Fh(D.ore.idx)), col: D.ore.col, em: D.ore.em },
    };
  } catch (e) {
    console.error("Thợ mỏ M-01: không dựng được mô hình", e);
    MNA = !1;
  }
  return MNA;
}
/* ---------- chỗ làm ---------- */
/* điểm (mét, trục mô hình) sang toạ độ bản đồ khi đứng ở x, z và quay mặt theo yaw */
function mnAt(x, z, yaw, p) {
  let c = Math.cos(yaw),
    s = Math.sin(yaw);
  return [x + (p[0] * c + p[1] * s) * MN_S, z + (p[1] * c - p[0] * s) * MN_S];
}
/* chỗ đứng hợp lệ: nền đủ phẳng, tới được, sau lưng trống 11 ô (loose = bỏ điều kiện phẳng khi địa hình quá chật) */
Ki.prototype.mnSpot = function (x, z, yaw, loose) {
  let M = this.map,
    T = this.terrain,
    [vx, vz] = mnAt(x, z, yaw, MNK.tip),
    h = T.at(x, z);
  if (!M.ok(x, z, 0) || !M.ok(vx, vz, 0)) return null;
  if (!loose) {
    if (Math.abs(T.at(vx, vz) - h) > 0.9) return null;
    for (let d of [4, 8, 11]) {
      let bx = x - Math.sin(yaw) * d,
        bz = z - Math.cos(yaw) * d;
      if (!M.ok(bx, bz, 0) || Math.abs(T.at(bx, bz) - h) > 1.8) return null;
    }
  }
  return { x, z, yaw, vx, vz };
};
/* hai thợ đứng ở hai chỗ này có che nhau trên màn hình không (camera nhìn chéo 45 độ: cần xa nhau theo chiều dọc hơn chiều ngang) */
function mnHide(a, b) {
  let x = (a.x - b.x + a.z - b.z) * 0.707,
    y = (b.x - a.x + a.z - b.z) * 0.707;
  return (x / 11) ** 2 + (y / 17) ** 2 < 1;
}
/* ba chỗ quanh mỏ phụ do msInit chọn sẵn khi tạo trận */
Ki.prototype.mnMineSlots = (m) => m.slots || [];
/* vỉa quanh căn cứ: tối đa 10 chỗ (Siêu Căn Cứ 30), ưu tiên phía người xem, tránh bãi đáp D, mỏ phụ và công trình */
Ki.prototype.mnBaseSlots = function (b) {
  let key = Math.round(b.x) + "," + Math.round(b.z);
  if (b.mnKey === key) return b.mnSlots;
  let out = [],
    F = -Math.PI / 4,
    marks = this.camp ? Object.entries(CAMP_DATA[this.camp.mi].marks).filter(([k]) => /^[DHLKX]/.test(k)).map(([, m]) => m) : [],
    clear = (s) =>
      out.every((o) => !mnHide(o, s)) &&
      marks.every((m) => At(m.x - s.x, m.z - s.z) > (m.r || 14) + 9) &&
      this.mines.every((m) => At(m.x - s.x, m.z - s.z) > 26) &&
      this.works.every((w) => At(w.x - s.x, w.z - s.z) > w.r + 5);
  let max = this.sup ? 30 : 10,
    da = 1.44 / kn, // bước góc: cung khoảng 4–5 ô dù căn cứ lớn hay nhỏ
    n = Math.floor(us / da);
  for (let R of [19, 24, 30, 37, 45])
    for (let k = 0; k < Math.min(n, this.sup ? 150 : 44) && out.length < max; k++) {
      let a = F + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * da,
        s = this.mnSpot(b.x + Math.sin(a) * (kn + R), b.z + Math.cos(a) * (kn + R), F + ((out.length % 3) - 1) * 0.95);
      s && clear(s) && out.push(s);
    }
  b.mnKey = key;
  return (b.mnSlots = out);
};
Ki.prototype.mnBaseWork = function (b) {
  return b && b.hp > 0 && b.state === "deployed" && this.padLive(b);
};
/* mọi vỉa quanh căn cứ (để vẽ); mỏ phụ có tinh thể riêng trong mô hình */
Ki.prototype.mnVeins = function (see) {
  let out = [];
  /* Siêu Căn Cứ: vỉa quanh bệ xếp xen kẽ thép / nguyên tinh / plasma; see(x, z) = bệ đang ở gần khung nhìn */
  if (this.sup) {
    let b = this.bases[0];
    for (let p of this.points) {
      if (see && !see(p.x, p.z)) continue;
      let here = b.hp > 0 && b.state === "deployed" && At(b.x - p.x, b.z - p.z) < 1;
      this.mnBaseSlots(here ? b : p).forEach((s, i) => this.map.ok(s.vx, s.vz, 0) && out.push({ x: s.vx, z: s.vz, yaw: s.yaw, res: i % 3, on: !0 }));
    }
    return out;
  }
  for (let b of this.bases) if (b.hp > 0 && b.state === "deployed" && b.point >= 0) for (let s of this.mnBaseSlots(b)) this.map.ok(s.vx, s.vz, 0) && out.push({ x: s.vx, z: s.vz, yaw: s.yaw, on: !!this.mnBaseWork(b) });
  return out;
};
/* ---------- từng thợ ---------- */
/* đi tới đúng một điểm; không có đường thì trả về false (không báo lỗi cho người chơi) */
Ki.prototype.mnGo = function (d, x, z) {
  let p = this.map.nearestOk(x, z, d.cls, 10);
  if (!p) return !1;
  /* bản đồ ghép rộng gấp đôi: chỉ dò quanh hai đầu đường, kẻo gặp chỗ không tới được thì phải dò hết cả bản đồ trong một bước (khựng gần 50 ms) */
  let l = At(p[0] - d.x, p[1] - d.z),
    vung = this.data.khu ? { x0: Math.min(p[0], d.x) - 180, x1: Math.max(p[0], d.x) + 180, maxDist: l * 2 + 260 } : {},
    f = this.map.flow(p[0], p[1], { cls: d.cls, stop: [[d.x, d.z]], ...vung });
  if (!this.reaches(f, d)) return !1;
  Object.assign(d, { slot: [p[0], p[1]], field: f, state: "move", target: null, dm: !1, atO: !1, ad: null, adD: 0, stuck: 0, lx: d.x, lz: d.z });
  d.rally = void 0;
  return !0;
};
/* bỏ việc và trả chỗ (gọi bao nhiêu lần cũng chỉ trả một lần) */
Ki.prototype.mnDrop = function (d, mj) {
  d.mine = null;
  d.job = null;
  d.wk = null;
  mj && (d.mj = mj);
};
Ki.prototype.mnSend = function (d, s, i, mine, b) {
  if (!this.mnGo(d, s.x, s.z)) return !1;
  d.mine = mine;
  d.job = { s: i, b, x: s.x, z: s.z, yaw: s.yaw, n: 0, again: 0 };
  d.wk = null;
  d.mj = mine ? "go" : "base";
  return !0;
};
/* mỗi bước mô phỏng: chỉnh vào đúng chỗ, quay mặt, chạy đồng hồ khoan và gắp */
Ki.prototype.mnWork = function (d, dt) {
  let j = d.job;
  if (d.state === "move") return void (d.wk = null);
  let dx = j.x - d.x,
    dz = j.z - d.z,
    l = At(dx, dz);
  if (d.wk) {
    if (l > 3) return void ((d.wk = null), (j.n = 0));
    /* mỏ vừa chiếm: chỉ khoan bắt máy (không có quặng) cho tới khi thiết lập xong, rồi mới vào chu kỳ khoan và thu */
    let b = d.mine && d.mine.set < 1 ? 1 : 0;
    d.wk.b !== b && ((d.wk.b = b), (d.wk.t = b ? 0 : -((d.id * 0.7) % 2.4)));
    d.wk.t += dt;
    let T = b ? MNK.dur.Drill : MNK.dur.Drill + MNK.dur.Harvest;
    d.wk.t >= T && ((d.wk.t -= T), d.wk.n++);
    return;
  }
  j.n += dt;
  if (l > 5) {
    /* dừng giữa đường (bị chặn): đi lại vài lần rồi bỏ chỗ này */
    if (j.n < 1.2) return;
    j.n = 0;
    if (++j.again > 3 || !this.mnGo(d, j.x, j.z)) {
      (d.no ||= {})[d.mine ? "m" + d.mine.id : "b" + j.b + "." + j.s] = this.time + 25;
      this.mnDrop(d, "home");
    }
    return;
  }
  /* vài bước cuối: trượt vào đúng chỗ để mũi khoan rơi trúng vỉa; có người đứng chắn thì chấp nhận lệch một chút */
  if (l > Math.min(2.4, 0.2 + j.n * 0.5)) {
    this.move(d, dx / l, dz / l, Math.min(l, 4 * dt));
    d.yaw = d.aim = Zn(d.yaw, Math.atan2(dx, dz), dt * 7);
    d.walking = 0.15;
    return;
  }
  d.post = [d.x, d.z];
  d.yaw = d.aim = Zn(d.yaw, j.yaw, dt * 4.5);
  if (Math.abs(uc(d.yaw - j.yaw)) > 0.05) return;
  /* lệch pha: chọn độ trễ sao cho nhịp cách xa mọi thợ đang làm quanh đó */
  let T = MNK.dur.Drill + MNK.dur.Harvest,
    near = this.defs.filter((q) => q !== d && q.type === "tho_mo" && q.wk && At(q.x - d.x, q.z - d.z) < 70),
    best = 0,
    gap = -1;
  for (let w = 0; w <= 3; w += 0.5) {
    let g = near.reduce((m, q) => {
      let u = (((q.wk.t + w) % T) + T) % T;
      return Math.min(m, u, T - u);
    }, T);
    g > gap + 0.01 && ((gap = g), (best = w));
    if (g >= 1.2) break;
  }
  d.wk = { t: -best, n: 0, b: d.mine && d.mine.set < 1 ? 1 : 0 };
  d.wk.b && (d.wk.t = -((d.id * 0.31) % 0.8));
  d.mine && (d.mj = "dig");
};
/* phân việc mỗi nửa giây; trả về danh sách thợ còn sống */
Ki.prototype.mnStep = function (dt) {
  let all = this.defs.filter((d) => d.type === "tho_mo" && d.hp > 0 && !d.rescue),
    now = this.time;
  for (let d of all) d.job && d.state !== "board" && this.mnWork(d, dt);
  this.mnT = (this.mnT || 0) - dt;
  if (this.mnT > 0) return all;
  this.mnT = 0.5;
  for (let m of this.mines) m.drill = m.nw = 0;
  for (let b of this.bases) b.nw = 0;
  /* danh sách cho bầy săn thợ (swarm/hunt.js), đếm lại số con đang đuổi mỗi người */
  this.minerL = this.dd ? all.concat(vtHang(this)) : all;
  for (let d of this.minerL) d.hunt = 0;
  let danger = (x, z, r) => {
      let f = !1;
      this.mhash.each(x, z, r + 4, (q) => !f && q.hp > 0 && !q.den && !(q.alt > 5) && At(q.x - x, q.z - z) < r && (f = !0));
      return f;
    },
    nhaP = [],
    home = (d) => {
      /* chơi chung: về nhà máy của chủ, trừ khi ở đó cũng có quái */
      if (this.dd && d.pl >= 0) {
        let w = kmNha(this, d.pl, d.x, d.z);
        if (w && (nhaP[w.id] ??= danger(w.x, w.z, 48) ? 1 : 2) === 2) return w;
      }
      let b = this.bases[d.home];
      if (b && b.hp > 0) return b;
      return this.bases.filter((q) => q.hp > 0).sort((p, q) => At(p.x - d.x, p.z - d.z) - At(q.x - d.x, q.z - d.z))[0] || this.bases[0];
    },
    run = new Map(),
    back = (d) => {
      let b = home(d);
      run.has(b) || run.set(b, []);
      run.get(b).push(d.id);
    },
    budget = 3,
    avail = [];
  for (let d of all) {
    if (d.state === "board" || d.exit) {
      d.job && this.mnDrop(d, "home");
      continue;
    }
    /* người chơi chỉ định: trả chỗ ngay, nghe lệnh 20 giây */
    if (d.userT && now - d.userT < 20) {
      d.job && this.mnDrop(d, "user");
      continue;
    }
    let M = d.mine,
      scare = danger(d.x, d.z, MNK.near);
    if (scare || (M && !M.held)) {
      /* quái tới gần hoặc mất mỏ: ngắt việc, chạy về căn cứ */
      let was = !!d.job;
      this.mnDrop(d, "flee");
      d.safeT = now + MNK.calm;
      let b = home(d);
      (was || (d.state !== "move" && At(d.x - b.x, d.z - b.z) > (b.type ? 40 : kn + 36))) && back(d);
      continue;
    }
    if (d.mj === "flee" && now < d.safeT) continue;
    if (d.job) {
      if (!M && !this.mnBaseWork(this.bases[d.job.b])) this.mnDrop(d, "home");
      else d.wk && (M ? (M.set < 1 ? M.nw++ : M.drill++) : this.bases[d.job.b].nw++);
    }
    d.mine || avail.push(d);
  }
  /* mỏ phụ trước: gần căn cứ nhất trước, mỗi chỗ trống gọi thợ gần nhất */
  let b0 = this.bases[0],
    no = (d, k) => d.no && d.no[k] > now;
  /* chơi chung: thợ chỉ vào mỏ của chủ mình, mỏ trong khu của chủ trước */
  let xaM = (m) => At(m.x - b0.x, m.z - b0.z) + (this.dd && m.khu !== m.pl ? 1e4 : 0),
    cho = [];
  for (let m of this.mines.filter((m) => m.held).sort((p, q) => xaM(p) - xaM(q))) {
    let S = this.mnMineSlots(m),
      used = new Set(all.filter((q) => q.mine === m && q.job).map((q) => q.job.s));
    this.dd && m.pl >= 0 && used.size < S.length && (cho[m.pl] = 1);
    if (!avail.length || budget <= 0) break;
    if (used.size >= S.length || danger(m.x, m.z, MNK.mineSafe)) continue;
    for (let i = 0; i < S.length; i++) {
      if (used.has(i) || budget <= 0) continue;
      let can = avail.filter((d) => !no(d, "m" + m.id) && (!this.dd || d.pl === m.pl)).sort((p, q) => At(p.x - S[i].x, p.z - S[i].z) - At(q.x - S[i].x, q.z - S[i].z)),
        d = can[0];
      if (!d) break;
      budget--;
      if (this.mnSend(d, S[i], i, m, -1)) avail.splice(avail.indexOf(d), 1);
      else (d.no ||= {})["m" + m.id] = now + 25;
    }
  }
  /* còn rảnh: khoan vỉa quanh căn cứ; căn cứ không còn mỏ thì về đứng chờ */
  for (let d of avail) {
    if (d.job) continue;
    if (budget <= 0) break;
    let b = cho[d.pl] ? null : [home(d), ...this.bases].find((q) => this.mnBaseWork(q)),
      ok = !1;
    if (b) {
      let S = this.mnBaseSlots(b),
        used = new Set(all.filter((q) => !q.mine && q.job && q.job.b === b.i).map((q) => q.job.s)),
        L = S.map((s, i) => [At(s.x - d.x, s.z - d.z), i]).sort((p, q) => p[0] - q[0]);
      for (let [, i] of L) {
        if (used.has(i) || no(d, "b" + b.i + "." + i) || !this.map.ok(S[i].x, S[i].z, d.cls) || danger(S[i].x, S[i].z, MNK.near)) continue;
        budget--;
        if ((ok = this.mnSend(d, S[i], i, null, b.i))) break;
        (d.no ||= {})["b" + b.i + "." + i] = now + 25;
        if (budget <= 0) break;
      }
    }
    if (ok) continue;
    let h = home(d);
    d.mj !== "home" && (d.mj = "home");
    d.state !== "move" && (h.type || h.state === "deployed") && At(d.x - h.x, d.z - h.z) > (h.type ? 46 : kn + 43) && !(d.backT > now) && ((d.backT = now + 8), back(d));
  }
  for (let [b, ids] of run) {
    let [x, z] = this.mnSafe(b);
    ((this.campSys = 1), this.order(new Set(ids), x, z), (this.campSys = 0));
  }
  return all;
};
/* chỗ rút quanh căn cứ: hướng xa quái mặt đất nhất, ưu tiên phía sau lưng căn cứ */
Ki.prototype.mnSafe = function (b) {
  let near = this.mons.filter((m) => m.hp > 0 && !Nt[m.type].den && At(m.x - b.x, m.z - b.z) < 150),
    best = null,
    R = b.type ? b.r + 14 : kn + 15;
  for (let k = 0; k < 12; k++) {
    let a = (k * us) / 12,
      x = b.x + Math.sin(a) * R,
      z = b.z + Math.cos(a) * R;
    if (!this.map.ok(x, z, 0)) continue;
    let s = near.reduce((r, m) => Math.min(r, At(m.x - x, m.z - z)), 160) - (near.length ? 0 : Math.abs(x - b.x - R + 3)) * 0.5;
    (!best || s > best[0]) && (best = [s, x, z]);
  }
  return best ? [best[1], best[2]] : [b.x + R + 3, b.z + 2];
};
/* thợ có sẵn đầu trận */
Ki.prototype.mnFirst = function () {
  return this.camp ? CAMP_S[this.camp.id].miners ?? MNK.camp : this.mnQuick || MNK.start;
};
Ki.prototype.minerList = function () {
  return this.defs.filter((d) => d.type === "tho_mo" && d.hp > 0 && !d.rescue && kmTho(this, d));
};
/* hết sạch thợ mà cũng chưa có nơi làm ra thợ (kể cả nhà máy đang xây, khoang đang rơi): mọi mỏ phụ đứng, giao diện phải nhắc xây nhà máy */
Ki.prototype.noMiner = function () {
  return (
    !!(this.mnOn || this.camp) &&
    !!this.mnGiven &&
    !this.defs.some((d) => d.type === "tho_mo" && d.hp > 0 && !d.rescue && kmTho(this, d)) &&
    !this.works.some((w) => w.type === "nha_khai_thac" && w.hp > 0 && kmTho(this, w)) &&
    !this.pods.some((p) => !p.done && (p.type === "tho_mo" || (p.type === "nha_khai_thac" && kmTho(this, p))))
  );
};
/* cấp thợ: một lần khi căn cứ chạm đất; sau đó chỉ Nhà Máy Khai Thác làm ra thợ. Mỗi nhà máy giữ đủ tổ của mình: thiếu người (vừa xây xong
   hoặc có người chết) thì cứ `make` giây làm thêm một. Thợ của nhà máy đã sập vẫn làm việc bình thường, chỉ là không có người thay */
Ki.prototype.mnSupply = function (dt) {
  let all = this.minerList(),
    b = this.bases.find((q) => q.hp > 0 && q.state === "deployed");
  if (b && !this.mnGiven && !this.pods.some((p) => !p.done && p.kind === "base")) {
    this.mnGiven = 1;
    let n = this.mnFirst();
    for (let i = 0; i < n; i++)
      this.sup
        ? all.push(this.mnBorn(b, null, i))
        : this.dropPod("tho_mo", b.x + kn + 10 + (i % 3) * 7, b.z + (i - (n - 1) / 2) * 6.5, 1.8 + i * 0.22, { miner: b.i });
  }
  let K = oe.nha_khai_thac,
    make = this.mnQuick || K.make; // sân tập làm nhanh cho khỏi phải chờ
  for (let w of this.works) {
    if (w.type !== "nha_khai_thac" || !(w.prog >= 1) || w.packing !== void 0 || !(w.hp > 0)) continue;
    w.crew = all.reduce((n, d) => n + (d.fac === w.id ? 1 : 0), 0) + this.pods.reduce((n, p) => n + (!p.done && p.fac === w.id ? 1 : 0), 0);
    if (w.crew >= (w.crewMax || K.crew) || all.length >= MNK.all) {
      w.timer = make;
      continue;
    }
    w.timer = (w.timer > 0 && w.timer <= make ? w.timer : make) - dt;
    if (w.timer > 0) continue;
    w.timer = make;
    let B = b || this.bases[0];
    w.crew++;
    w.spawned = this.time;
    let d = this.mnBorn(B, w);
    d.fac = w.id;
    all.push(d);
    this.events.push({ k: "minerup", x: d.x, z: d.z, id: w.id });
  }
  this.mnStep(dt);
};
/* thợ mới: từ trong Nhà Máy Khai Thác w bước ra cửa; đầu trận thì từ cổng Siêu Căn Cứ bước ra lần lượt.
   Căn cứ chiến dịch nhỏ, cửa thấp hơn đầu người, nên thợ ở đó xuống bằng khoang đổ bộ như lính (xem mnSupply) */
Ki.prototype.mnBorn = function (b, w, i = 0) {
  let d;
  if (w) {
    d = this.spawnDef("tho_mo", w.x, w.z + w.r + 6, this.dd ? { pl: w.pl } : void 0);
    this.doorOut(d, w, (w.made = (w.made || 0) + 1));
  } else {
    d = this.spawnDef("tho_mo", b.x, b.z + kn + 10);
    this.sup && this.baseOut(d, b, i);
  }
  return this.mnInit(d, b);
};
Ki.prototype.mnInit = function (d, b) {
  d.home = b.i;
  d.mj = "home";
  return d;
};
/* ra cổng trước của Siêu Căn Cứ (mặt +z), hai hàng, mỗi hàng cách nhau 1,1 giây */
Ki.prototype.baseOut = function (d, b, i) {
  let k = kn / 36,
    x = b.x + (i % 2 ? 4.2 : -4.2) * k,
    z = b.z + 22 * k;
  Object.assign(d, { x, z, lx: x, lz: z, yaw: 0, aim: 0, thru: 1e9, floor: SUP.gate.lift * k, state: "idle", field: null, slot: null, post: [x, b.z + kn + 16] });
  let to = b.z + kn + 4;
  for (let q = b.z + kn + 14 + (i % 3) * 3; to < q && this.map.ok(x, to + 1.5, 0); ) to++;
  d.exit = { w: -1, k: 0, x, z: to, y1: b.z + SUP.gate.z1 * k, L: SUP.gate.lift * k, wait: 0.6 + (i >> 1) * 1.1, go: null };
};
/* đang làm gì (cho bảng thông tin) */
Ki.prototype.mnSay = function (d) {
  if (d.rescue) return d.mj === "wait" ? "chờ được cứu" : "đi theo bộ binh";
  let where = d.mine ? "mỏ " + d.mine.id : "vỉa quanh căn cứ";
  if (d.wk && d.wk.b) return `đang thiết lập ${where} (${Math.floor(d.mine.set * 100)}%)`;
  if (d.wk) return (d.wk.t < MNK.dur.Drill ? "đang khoan" : "đang thu quặng") + " ở " + where;
  if (d.job) return "đang tới " + where;
  return d.mj === "flee" ? "rút về căn cứ vì có quái gần" : d.mj === "user" ? "nghe lệnh của bạn 20 giây rồi tự tìm mỏ" : "chờ việc: không còn mỏ trống";
};
/* bật, tắt việc tạo lính của Nhà Lính w (id) */
Ki.prototype.barrOn = function (id) {
  let w = this.works.find((q) => q.id === id && q.type === "nha_linh");
  w && (w.on = !w.on);
};
/* điểm tập kết của lính mới ra từ Nhà Lính id */
Ki.prototype.rpSet = function (id, x, z) {
  let w = this.works.find((q) => q.id === id);
  w && Number.isFinite(x) && Number.isFinite(z) && (w.rp = [x, z]);
};
