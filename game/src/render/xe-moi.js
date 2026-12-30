/**
 * Sáu xe mới (V49): Xe Tăng, Xe Phun Lửa, Pháo Phòng Không, Xe Phóng Tên Lửa, Pháo Binh, Pháo Công Thành dùng mô hình do người dùng giao.
 *  - Lưới đã cắt thành phần cứng (thân, tháp, nòng, bánh, chân) và có sẵn mức chi tiết: tools/xe_moi, dữ liệu data/nhan_vat/xe.js. Vẽ chung lô với lính mới (da hai khớp, xem joint-batch.js).
 *  - Động tác tính lúc nạp: thân nhún, nòng giật, chân Pháo Binh bước bằng IK. Bánh xe và ra đa quay riêng theo từng xe, bánh lăn đúng bằng quãng đường đã đi.
 *  - Xe Phun Lửa không có tháp: khi đứng bắn thì quay cả thân về phía mục tiêu.
 * CHỈ LÀ HÌNH: không đụng tới mô phỏng. Đơn vị của mô hình; +Z trước mặt, +X bên trái, +Y lên.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* một đơn vị mô hình bằng bao nhiêu ô bản đồ: giữ thân xe to bằng mẫu cũ */
const XE_TL = { xe_tang: 14.5, phun_lua: 14, phong_khong: 11.5, ten_lua: 13.5, phao: 16, cong_thanh: 12.5 };
const XE = { mat: null, L: {}, con: new WeakMap() };
async function xeNap() {
  const D = window.__XE;
  if (!D) throw new Error("Thiếu data/nhan_vat/xe.js");
  XE.mat = lmVat(await lmAnh(D.anh));
  for (const k in D.loai) XE.L[k] = lmLuoi(D.loai[k]);
  pbGat(XE.L.phao.geo);
  D.anh = D.loai = null;
  vtLuoi();
}
/* ---------- động tác ---------- */
/* một tư thế: { khớp: [dịch x, y, z, chúi p, nghiêng r, quay w] }, tính trong hệ của khớp cha. Chúi dương là mũi xuống */
const XE_CHA = { turret: "hull", gun: "turret", gunL: "hull", gunR: "hull", radar: "turret", pod: "turret" };
const xeSin = (t, k = 1, p = 0) => Math.sin(LM_2P * (t * k + p));
/* giật khi bắn: bật ra gần như tức thì rồi về từ từ */
const xeGiat = (t) => (t < 0.06 ? t / 0.06 : (1 - lmM((t - 0.06) / 0.94)) ** 1.6);
const xeLac = (t, a = 1) => ({ hull: [0, 0.0045 * a * xeSin(t, 2), 0, 0.009 * a * xeSin(t), 0.006 * a * xeSin(t, 1, 0.3), 0] });
const XE_CLIP = {
  xe_tang: {
    idle: [16, !0, (t) => ({ hull: [0, 0.0012 * xeSin(t, 2), 0, 0, 0, 0] })],
    walk: [32, !0, (t) => xeLac(t)],
    fire: [40, !1, (t) => {
      const g = xeGiat(t),
        n = Math.sin(Math.min(1, t * 1.6) * LM_2P) * (1 - t) ** 2;
      return { hull: [0, 0, -0.022 * g, -0.03 * g + 0.012 * n, 0, 0], gun: [0, 0, -0.13 * g, 0, 0, 0] };
    }],
  },
  phun_lua: {
    idle: [16, !0, (t) => ({ hull: [0, 0.0012 * xeSin(t, 2), 0, 0, 0, 0] })],
    walk: [32, !0, (t) => xeLac(t)],
    fire: [24, !0, (t) => ({ hull: [0, 0.0015 * xeSin(t, 5), -0.008 + 0.002 * xeSin(t, 7), -0.006 + 0.002 * xeSin(t, 5), 0, 0], gunL: [0, 0, -0.014 + 0.01 * xeSin(t, 6), 0.012 * xeSin(t, 4), 0, 0.012 * xeSin(t, 5)], gunR: [0, 0, -0.014 + 0.01 * xeSin(t, 6, 0.5), 0.012 * xeSin(t, 4, 0.3), 0, 0.012 * xeSin(t, 5, 0.6)] })],
  },
  phong_khong: {
    idle: [16, !0, (t) => ({ hull: [0, 0.0012 * xeSin(t, 2), 0, 0, 0, 0] })],
    walk: [32, !0, (t) => xeLac(t, 1.2)],
    fire: [16, !1, (t) => {
      const g = xeGiat(t);
      return { hull: [0, 0, -0.004 * g, -0.006 * g, 0, 0], gun: [0, -0.024 * g, -0.043 * g, 0, 0, 0] };
    }],
  },
  ten_lua: {
    idle: [16, !0, (t) => ({ hull: [0, 0.0012 * xeSin(t, 2), 0, 0, 0, 0] })],
    walk: [32, !0, (t) => ({ ...xeLac(t, 1.2), pod: [0, 0, 0, 0.006 * xeSin(t, 2, 0.2), 0, 0] })],
    /* cả loạt: mỗi quả rời ống là một lần giàn phóng giật */
    fire: [97, !1, (t) => {
      const v = lmM(t / 0.04) * (1 - lmM((t - 0.92) / 0.08)),
        q = (t * 16) % 1,
        g = v * (q < 0.2 ? q / 0.2 : (1 - (q - 0.2) / 0.8) ** 1.5),
        b = Math.floor(t * 16) % 2 ? 1 : -1;
      return { hull: [0, 0.002 * g, -0.012 * v - 0.004 * g, -0.012 * v - 0.004 * g, 0.004 * b * g, 0], pod: [0, 0, -0.016 * g, -0.02 * v - 0.022 * g, 0, 0.004 * b * g] };
    }],
  },
  phao: {
    /* hạ thân, bốn chân dang rộng */
    idle: [24, !0, (t) => ({ hull: [0, -0.05 + 0.002 * xeSin(t), 0, 0, 0, 0] })],
    walk: [48, !0, (t) => xeBuoc(t)],
    pack: [32, !1, (t) => lmTron({ hull: [0, -0.05, 0, 0, 0, 0], chan: XE_DANG }, xeBuoc(0, 0), lmM(t))],
    fire: [40, !1, (t) => {
      const g = xeGiat(t),
        n = Math.sin(Math.min(1, t * 1.5) * LM_2P) * (1 - t) ** 2;
      return { hull: [0, -0.05 - 0.035 * g + 0.01 * n, -0.035 * g, -0.05 * g + 0.02 * n, 0, 0], gun: [0, -0.052 * g, -0.165 * g, 0, 0, 0] };
    }],
  },
  cong_thanh: {
    idle: [16, !0, (t) => ({ hull: [0, 0.0012 * xeSin(t, 2), 0, 0, 0, 0] })],
    walk: [32, !0, (t) => xeLac(t, 1.2)],
    /* tích năng: hạ nòng về gần nằm ngang */
    aim: [16, !1, (t) => ({ gun: [0, 0, 0, 0.32 * lmM(t), 0, 0] })],
    /* sau phát bắn: nòng trượt lùi rồi về chỗ (t: 0 lúc vừa bắn) */
    fire: [32, !1, (t) => {
      const g = (1 - t) ** 1.4;
      return { gun: [0, -0.009 * g, -0.15 * g, 0.32, 0, 0] };
    }],
  },
};
/* Pháo Binh: chỗ đặt chân. chan: { FL: [x, y, z] dịch của bàn chân so với tư thế gốc } */
const XE_CHAN = ["FL", "FR", "BL", "BR"],
  XE_DANG = Object.fromEntries(XE_CHAN.map((s) => [s, [0, 0, 0]])),
  /* bước chậm từng chân, lúc nào cũng có ba chân chạm đất: sau trái, trước trái, sau phải, trước phải */
  XE_PHA = { BL: 0, FL: 0.25, BR: 0.5, FR: 0.75 };
function xeBuoc(t, di = 1) {
  const L = XE.L.phao,
    /* một vòng bước ứng với 5 ô đường (stride 0,2): chân chạm đất lùi đúng bằng quãng thân đi tới */
    D = 1 / ee.phao.stride / XE_TL.phao,
    gay = 0.24,
    chan = {};
  let x = 0,
    y = 0;
  for (const s of XE_CHAN) {
    const A = L.goc[L.ten.indexOf("ft" + s)],
      /* thu chân vào gần thân khi đi */
      o = [-A[0] * 0.3, 0, -A[2] * 0.3],
      u = (t + 1 - XE_PHA[s]) % 1,
      dai = D * (1 - gay);
    if (u < gay) {
      const k = u / gay,
        e = lmM(k);
      chan[s] = [o[0], 0.085 * Math.sin(Math.PI * k) ** 0.8 * di, o[2] + (e - 0.5) * dai * di];
    } else chan[s] = [o[0], 0, o[2] + (0.5 - (u - gay) / (1 - gay)) * dai * di];
    /* thân dồn sang phía ngược với chân đang nhấc */
    const w = u < gay ? Math.sin((Math.PI * u) / gay) : 0;
    x -= Math.sign(A[0]) * w;
    y += w;
  }
  return { hull: [0.012 * x * di, -0.02 - 0.012 * y * di, 0, 0.012 * xeSin(t, 2) * di, -0.012 * x * di, 0], chan };
}
/* ma trận của mọi khớp (12 số theo hàng: phép quay R và chỗ mới p của gốc khớp) */
function xeTuThe(L, T) {
  const J = {},
    V = lmV,
    I = [1, 0, 0, 0, 1, 0, 0, 0, 1],
    g = (n) => L.goc[L.ten.indexOf(n)],
    dat = (n) => {
      if (J[n]) return J[n];
      const q = T[n] || [0, 0, 0, 0, 0, 0],
        R = lmGoc(q[3], q[4], q[5]),
        c = XE_CHA[n];
      if (!c) return (J[n] = { R, p: V.cong(g(n), q) });
      const P = dat(c);
      return (J[n] = { R: lmNhan(P.R, R), p: V.cong(lmXoay(P.R, V.cong(V.tru(g(n), g(c)), q)), P.p) });
    };
  for (const n of L.ten) /^(up|lo|ft)/.test(n) || dat(n);
  if (L.ten.includes("upFL"))
    for (const s of XE_CHAN) {
      const H = g("up" + s),
        K = g("lo" + s),
        A = g("ft" + s),
        d = (T.chan && T.chan[s]) || [0, 0, 0],
        B = J.hull,
        h = V.cong(lmXoay(B.R, V.tru(H, g("hull"))), B.p),
        a = V.cong(A, d),
        /* gối gập lên và ra ngoài */
        ra = [Math.sign(A[0]) * 0.55, 1, Math.sign(A[2]) * 0.55],
        l1 = V.dai(V.tru(K, H)),
        l2 = V.dai(V.tru(A, K));
      let e = V.tru(a, h),
        l = Math.min(V.dai(e), (l1 + l2) * 0.9995);
      L.voi = Math.max(L.voi || 0, V.dai(e) - l);
      e = V.dv(e);
      const k = V.vg(ra, e),
        c = Math.max(-1, Math.min(1, (l1 * l1 + l * l - l2 * l2) / (2 * l1 * l))),
        G = V.cong(V.cong(h, e, l1 * c), k, l1 * Math.sqrt(1 - c * c)),
        he = (u0, u1) => {
          const a0 = V.dv(u0),
            a1 = V.dv(u1),
            k0 = V.vg(ra, a0),
            k1 = V.vg(ra, a1);
          return lmHe(a0, k0, V.huong(a0, k0), a1, k1, V.huong(a1, k1));
        };
      J["up" + s] = { R: he(V.tru(K, H), V.tru(G, h)), p: h };
      J["lo" + s] = { R: he(V.tru(A, K), V.tru(a, G)), p: G };
      J["ft" + s] = { R: I, p: a };
    }
  return J;
}
const XE_XOAY_THAP = new Set(["turret", "gun", "radar", "pod"]);
/* thêm sáu xe vào bảng mô hình đã nướng (renderer.js), cùng dạng với lmThemMau */
function xeThemMau(baked) {
  for (const k in XE.L) {
    const L = XE.L[k],
      N = L.ten,
      J = N.length,
      goc = Float32Array.from(L.goc.flat()),
      clips = {};
    for (const c in XE_CLIP[k]) {
      const [n, loop, f] = XE_CLIP[k][c],
        d = new Float32Array(n * J * 16);
      for (let i = 0; i < n; i++) {
        const T = xeTuThe(L, f(loop ? i / n : i / (n - 1)));
        for (let j = 0; j < J; j++) {
          const { R, p } = T[N[j]],
            o = (i * J + j) * 16;
          for (let r = 0; r < 3; r++) {
            for (let q = 0; q < 3; q++) d[o + q * 4 + r] = R[r * 3 + q];
            d[o + 12 + r] = p[r];
          }
          d[o + 15] = 1;
        }
      }
      clips[c] = { n, loop, data: d };
    }
    L.geo.computeBoundingBox();
    const tt = N.indexOf("turret");
    baked[k] = {
      key: k,
      hai: goc,
      one: { use: Int16Array.from(N, (_, i) => i), solid: L.geo, glass: null },
      geos: null,
      glass: null,
      clips,
      aim: N.map((n) => XE_XOAY_THAP.has(n)),
      pivot: tt < 0 ? new nt() : new nt(...L.goc[tt]),
      scale: XE_TL[k],
      joints: J,
      names: N,
      rest: goc,
      cha: N.map(() => -1),
      got: N.map(() => 0),
      tris: L.geo.userData.total / 3,
      trisV: L.geo.userData.total / 3,
      box: L.geo.boundingBox.clone(),
      art: XE.mat,
    };
    /* bánh, ra đa: quay riêng từng xe (xeSau) */
    L.quay = N.map((n, j) => (L.banh[n] ? { j, r: L.banh[n] * baked[k].scale } : n === "radar" ? { j, r: 0 } : null)).filter(Boolean);
  }
}
/* ---------- từng xe, mỗi khung ---------- */
function xeCon(M) {
  let c = XE.con.get(M);
  c || XE.con.set(M, (c = { x: M.x, z: M.z, lan: M.id * 1.7, w: M.yaw }));
  return c;
}
/* hướng của thân: xe có tháp theo đúng hướng đi; Xe Phun Lửa đứng bắn thì xoay thân về phía mục tiêu */
function xeHuong(M, dt) {
  if (M.type !== "phun_lua") return M.yaw;
  const c = xeCon(M),
    di = M.state === "move" || M.walking > 0,
    ban = M.fire > 0 || M.target?.hp > 0,
    d = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  let w = M.yaw;
  if (ban) w = di ? M.yaw + Math.max(-0.45, Math.min(0.45, d(M.aim - M.yaw))) : M.aim;
  else if (!di) w = c.w; // đứng yên thì giữ hướng cũ, không tự quay về
  const e = d(w - c.w),
    m = dt * (di ? 9 : 5);
  return (c.w = Math.abs(e) > 2.6 && dt > 0.2 ? w : c.w + Math.max(-m, Math.min(m, e)));
}
/* gọi ngay sau R.push: quay bánh theo quãng đường thật, quay ra đa theo thời gian */
function xeSau(R, M, w, time) {
  const L = XE.L[M.type];
  if (!L || !R.n) return;
  const c = xeCon(M),
    dx = M.x - c.x,
    dz = M.z - c.z,
    s = dx * Math.sin(w) + dz * Math.cos(w);
  Math.abs(s) < 6 && (c.lan += s);
  c.x = M.x;
  c.z = M.z;
  const D = R.jt.data,
    g = (R.n - 1) * R.jt.w;
  for (const { j, r } of L.quay) {
    const a = r ? (c.lan / r) % LM_2P : (time * 1.1 + M.id) % LM_2P,
      C = Math.cos(a),
      S = Math.sin(a),
      /* bánh quay quanh trục ngang (y → z), ra đa quay quanh trục đứng (z → x) */
      [u, v] = r ? [1, 2] : [2, 0];
    for (let o = g + j * 12, i = 0; i < 3; i++, o += 4) {
      const p = D[o + u],
        q = D[o + v];
      D[o + u] = p * C + q * S;
      D[o + v] = q * C - p * S;
    }
  }
}
/* điểm n của mô hình (nong: đầu nòng, sau: miệng sau giàn phóng) theo ô bản đồ: [sang trái, cao, tới trước] */
const xeDo = (loai, n = 0, ten = "nong") => XE.L[loai].diem[ten][n].map((v) => v * XE_TL[loai]);
/* điểm ấy trên bản đồ khi xe đứng ở (x, z), nòng quay về aim */
function xeDiem(view, loai, x, z, aim, n = 0, ten = "nong", them = 0) {
  const [s, h, f] = xeDo(loai, n, ten),
    a = Math.sin(aim),
    c = Math.cos(aim);
  return ddDiem(view, loai, x, z, aim, x + a * (f + them) + c * s, z + c * (f + them) - a * s, h);
}
/* đạn: trận đấu tính đạn đi từ điểm cũ, khi vẽ thì cho rời đúng miệng nòng của mô hình mới rồi nhập dần vào đường bay thật. k: 0 lúc rời nòng, 1 lúc tới đích */
function xeDan(d, p, k, f = 0) {
  const y = d.src && d.src.type;
  let dx = 0,
    dy,
    df;
  if (k >= 1) return p;
  if (d.kind === "tank" && y === "xe_tang") {
    const N = xeDo(y);
    (dx = N[0]), (dy = N[1] - d.sy), (df = N[2] - 11.5);
  } else if (d.kind === "arty" && y === "phao") {
    const N = xeDo(y);
    (dy = N[1] - d.sy), (df = N[2] - 14.4);
  } else if (d.kind === "rocket" && y === "ten_lua") {
    /* mỗi quả ra từ một ống trong 15 ống */
    const N = xeDo(y),
      a = Math.abs(d.tx * 7.13) % 1,
      b = Math.abs(d.tz * 5.77) % 1,
      s = XE_TL.ten_lua,
      o = (Math.floor(a * 5) - 2) * 0.092 * s,
      h = Math.floor(b * 3) - 1;
    (dx = o * 0.6), (dy = N[1] + h * 0.075 * s - d.sy), (df = N[2] + 3.5 + h * 0.02 * s);
  } else if (d.tt && d.kind === "tank" && y === "titan") return ttKeo(p, [d.sx, d.sy + f, d.sz], 1 - k, ttMui("gat"));
  else return p;
  const u = Math.atan2(d.tx - d.sx, d.tz - d.sz),
    a = Math.sin(u) * (1 - k),
    c = Math.cos(u) * (1 - k);
  p[0] += a * df + c * dx;
  p[1] += dy * (1 - k);
  p[2] += c * df - a * dx;
  return p;
}
