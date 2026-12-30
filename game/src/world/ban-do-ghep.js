/**
 * Bản đồ của chế độ Chơi chung (V53): hai bản đồ lớn khác nhau ghép lưng vào nhau thành một chiến trường 2400 × 800 ô.
 *  - Mã bản đồ "L01+L04": nửa tây là L01 lật gương theo chiều ngang, nửa đông là L04 giữ nguyên. Chín bản đồ lớn đều có nhà ở mép tây và cửa quái ở phía kia,
 *    nên ghép xong hai nhà cũ giáp nhau ở giữa, quái tới từ cả hai đầu. (L08 có nhà ở giữa bản đồ nên không ghép được.)
 *  - Đường nối: vách đá hai mép được phá thành một lòng chảo rộng, Siêu Căn Cứ đứng ở giữa.
 *  - Bốn khu mỏ quanh nhà (tây bắc, đông nam, tây nam, đông bắc), mỗi khu san phẳng một vòng, có chỗ cho một Nhà Máy Khai Thác và ba mỏ giàu. Mỗi người chơi nhận một khu (core/dong-doi.js);
 *    khu không ai nhận là mỏ thường, ai chiếm thì của người đó.
 *  - Mỏ, cửa, ổ, mốc của nửa tây thêm chữ T, nửa đông thêm chữ Đ. Tên có chữ Đông, Tây ở nửa tây được đổi chỗ cho đúng hướng mới.
 * Mọi phép tính ở đây chỉ dựa vào dữ liệu hai bản đồ, nên các máy trong một trận dựng ra đúng một mặt đất như nhau.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* hai khu mỏ của mỗi bản đồ: [tâm x, tâm z, mỏ gốc được thay] ở phía bắc và phía nam nhà. Chọn bằng tools/ban_do_tt/khu_mo.mjs: chỗ thoáng nhất quanh mỏ gần nhà */
const BG_KHU = {
  L01: [[150, 186, "M1"], [170, 644, "M2"]],
  L02: [[194, 210, "M1"], [186, 598, "M2"]],
  L03: [[246, 166, "M2"], [282, 604, "M3"]],
  L04: [[144, 146, "M1"], [140, 650, "M2"]],
  L05: [[212, 196, "M1"], [212, 608, "M2"]],
  L06: [[110, 334, "M1"], [270, 712, "M2"]],
  L07: [[154, 224, "M1"], [154, 634, "M2"]],
  L09: [[224, 158, "M2"], [200, 600, "M1"]],
  L10: [[126, 170, "M4"], [284, 704, "M2"]],
};
const BGK = {
  r: 60, // bán kính phần phẳng của khu mỏ
  /* màu đất trung bình của mười bản đồ lớn trên ảnh toàn cảnh (đo từ ảnh, các bản đồ lệch nhau dưới 2 mức) */
  dat: [80, 77, 73],
  nua: 84, // nửa bề ngang lòng chảo giữa hai bản đồ
  doc: 215, // lòng chảo ăn thêm chừng này ô ra phía bắc và phía nam của hai nhà cũ
  nhaMay: [0, -24], // Nhà Máy Khai Thác so với tâm khu
  mo: [[-35, 15], [35, 15], [0, 38]], // ba mỏ giàu so với tâm khu
  thuTu: [[0, 0], [1, 1], [0, 1], [1, 0]], // khu của người 1, 2, 3 và khu dư: [nửa tây 0 / đông 1, bắc 0 / nam 1]
  tenKhu: ["tây bắc", "đông nam", "tây nam", "đông bắc"],
};
const BG_ID = Object.keys(BG_KHU);
/* số ngẫu nhiên cố định theo ô, và nhiễu mượt */
var bgHs = (x, z) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
var bgNh = (x, z) => {
  let X = Math.floor(x),
    Z = Math.floor(z),
    u = x - X,
    v = z - Z;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  return (bgHs(X, Z) * (1 - u) + bgHs(X + 1, Z) * u) * (1 - v) + (bgHs(X, Z + 1) * (1 - u) + bgHs(X + 1, Z + 1) * u) * v;
};
/* "L01+L04" -> hai bản đồ gốc; null: không phải mã bản đồ ghép */
function bgTach(id) {
  let [a, b, c] = String(id || "").split("+");
  return a !== b && c === void 0 && Object.hasOwn(BG_KHU, a) && Object.hasOwn(BG_KHU, b || "") ? [TT_BY[a], TT_BY[b]] : null;
}
/* tâm nhà mới theo chiều dọc: giữa hai nhà cũ */
var bgZ = (a, b) => Math.max(320, Math.min(480, Math.round((a.nha[1] + b.nha[1]) / 2)));
/* bốn khu mỏ trên bản đồ ghép, theo thứ tự người chơi */
function bgKhu(a, b) {
  let W = a.co[0];
  return BGK.thuTu.map(([dong, nam], i) => {
    let [x, z, thay] = BG_KHU[(dong ? b : a).id][nam];
    return { i, x: dong ? W + x : W - x, z, thay, dong, ten: BGK.tenKhu[i] };
  });
}
/* ---------- phần chữ và mốc ---------- */
/* đổi chỗ Đông và Tây trong tên của nửa bị lật gương */
var bgLat = (s) => (s || "").replace(/Đông|đông(?= |,|\.|$)|Tây|tây/g, (t) => ({ Đông: "Tây", đông: "tây", Tây: "Đông", tây: "đông" })[t]);
function bgMap(id) {
  let P = bgTach(id);
  if (!P) return null;
  if (TT_BY[id]) return TT_BY[id];
  let [a, b] = P,
    [W0, H] = a.co,
    W = 2 * W0,
    zc = bgZ(a, b),
    K = bgKhu(a, b),
    oc = a.oc,
    out = { id, ghep: [a.id, b.id], co: [W, H], ten: `${a.ten} và ${b.ten}`, nha: [W0, zc], khu: K, cua: [], mo: [], o: [], thung: [], linh: [], an: [], fr: [], oc, lab: [], marks: [], cao: a.cao + b.cao };
  out.y = `Hai chiến trường ghép lưng vào nhau: ${a.ten} ở phía tây, ${b.ten} ở phía đông. Siêu Căn Cứ đứng giữa, quái tới từ cả hai đầu.`;
  out.hop = "Chơi chung hai đến ba người, mỗi người một khu mỏ";
  /* mỏ của bốn khu đứng đầu danh sách: người 1 giữ 1A 1B 1C … khu dư là 4A 4B 4C */
  for (let k of K) BGK.mo.forEach(([x, z], j) => out.mo.push({ id: `${k.i + 1}${"ABC"[j]}`, x: k.x + x, z: k.z + z, khu: k.i }));
  let gop = [a, b].map((m, s) => {
    let X = (x) => (s ? W0 + x : W0 - x),
      c = s ? "Đ" : "T",
      phia = s ? "đông" : "tây",
      Q = K.filter((k) => k.dong === s),
      /* tên mỏ trong chữ: mỏ bị khu mỏ thay thì gọi theo khu, còn lại thêm chữ T hoặc Đ */
      M = (id) => {
        let k = Q.find((k) => k.thay === id);
        return k ? `${k.i + 1}A` : c + id.slice(1);
      },
      chu = (t) => (s ? t || "" : bgLat(t)).replace(/M(\d+)/g, (q) => M(q)),
      ten = (t) => ((t = chu(t)), /Đông|Tây|đông|tây/.test(t) ? t : `${t} phía ${phia}`),
      tren = (x, z, r) => Q.some((k) => At(k.x - x, k.z - z) < r) || At(W0 - x, zc - z) < kn + 26;
    return { m, s, X, c, Q, M, chu, ten, tren, g0: s ? a.cua.length : 0 };
  });
  /* quãng đường tới nhà mới: đi hết đường tới nhà cũ rồi thêm đoạn cuối */
  let them = gop.map(({ m }) => At(m.nha[0], m.nha[1] - zc) - 10),
    xa0 = (s, g) => (gop[s].m.cua[g].xa[0] ?? 1e4) + them[s];
  for (let { m, s, X, c, Q, M, chu, ten, tren, g0 } of gop) {
    m.mo.forEach((q) => Q.some((k) => k.thay === q.id) || out.mo.push({ id: M(q.id), x: X(q.x), z: q.z, s, cu: q.id }));
    m.cua.forEach((q) => out.cua.push({ ...q, id: c + q.id, x: X(q.x), g: s ? q.g : (((180 - q.g) % 360) + 360) % 360, ten: ten(q.ten), s }));
    m.o.forEach((q) => out.o.push({ ...q, id: c + q.id, x: X(q.x), g: q.g + g0 }));
    m.thung.forEach(([x, z]) => tren(X(x), z, 76) || out.thung.push([X(x), z]));
    m.fr.forEach((f) => {
      if (f.base) return;
      let p = (q) => q && [X(q[0]), q[1]];
      out.fr.push({ ...f, id: (s ? "d" : "t") + f.id, n: { Bắc: s ? "Đông Bắc" : "Tây Bắc", Giữa: s ? "Đông" : "Tây", Nam: s ? "Đông Nam" : "Tây Nam" }[f.n] || f.n, s: chu(f.s), gate: p(f.gate), view: p(f.view), rally: f.rally.map(p) });
    });
    m.marks.forEach((q) => q.kind === "M" && Q.some((k) => k.thay === q.id) || out.marks.push({ ...q, id: q.kind === "M" ? M(q.id) : c + q.id, x: X(q.x), name: q.kind === "M" ? "Mỏ " + M(q.id) : q.kind === "G" ? ten(q.name) : chu(q.name), note: chu(q.note) }));
  }
  /* quãng đường từ từng cửa tới nhà rồi tới từng mỏ */
  out.cua.forEach((q, g) => {
    let s = q.s,
      m = gop[s].m,
      e = m.cua[g - gop[s].g0],
      d0 = xa0(s, g - gop[s].g0);
    q.xa = [
      d0,
      ...out.mo.map((o) => {
        let k = o.khu !== void 0 ? K[o.khu] : null,
          so = k ? k.dong : o.s,
          cu = k ? k.thay : o.cu;
        return so === s ? (e.xa[m.mo.findIndex((p) => p.id === cu) + 1] ?? 1e4) : d0 + At(o.x - W0, o.z - zc) * 1.2;
      }),
    ];
    delete q.s;
  });
  for (let { m, s, X, c, tren, g0, M } of gop)
    m.an.forEach((p) => {
      if (tren(X(p.x), p.z, 92)) return;
      out.an.push({ ...p, id: c + p.id, x: X(p.x), nha: Math.round(p.nha + them[s]), cua: out.cua.map((_, g) => (g >= g0 && g < g0 + m.cua.length ? p.cua[g - g0] : Math.round(p.nha + them[s] + out.cua[g].xa[0]))), mo: M(p.mo) });
    });
  /* lưới nhãn vùng: 0–2 nửa tây, 3–5 nửa đông, 6 quanh nhà */
  let nha = String(out.fr.length);
  for (let z = 0; z < H / oc; z++) {
    let t = "";
    for (let x = 0; x < W / oc; x++) {
      let s = x >= W0 / oc ? 1 : 0,
        q = +gop[s].m.lab[z][s ? x - W0 / oc : W0 / oc - 1 - x];
      t += At((x + 0.5) * oc - W0, (z + 0.5) * oc - zc) < 150 ? nha : q === 3 ? (z * oc < zc - 90 ? s * 3 : z * oc > zc + 90 ? s * 3 + 2 : s * 3 + 1) : q + s * 3;
    }
    out.lab.push(t);
  }
  out.fr.push({ id: "can", n: "Căn cứ", s: "hậu phương", rear: 1, base: 1, view: [W0, zc], rally: [[W0 - 74, zc + 30], [W0 + 74, zc + 30], [W0, zc + 82]] });
  for (let k of K) out.marks.push({ id: "KM" + (k.i + 1), kind: "M", x: k.x, z: k.z, name: `Khu mỏ ${k.i + 1} (${k.ten})`, note: "Ba mỏ giàu quanh một Nhà Máy Khai Thác. Quái đứng một mình cạnh mỏ 8 giây thì mỏ rơi vào tay chúng.", r: BGK.r });
  return (TT_BY[id] = out);
}
/* ---------- mặt đất ---------- */
/* P: {B, G, O, n, bo} của nửa tây (chưa lật) và nửa đông; m: bản đồ ghép. Trả về {B, G, A, objs, nspr, sets} cỡ W × H, và mặt nạ những ô đã phá để vẽ ảnh */
function bgDat(PA, PB, m) {
  let [W, H] = m.co,
    W0 = W / 2,
    N = W * H,
    B = new Uint8Array(N),
    G = new Uint8Array(N),
    A = new Uint8Array(N),
    pha = new Uint8Array(N),
    [, zc] = m.nha,
    [a, b] = m.ghep.map((q) => TT_BY[q]);
  for (let z = 0; z < H; z++) {
    let r = z * W0,
      d = z * W;
    for (let x = 0; x < W0; x++) {
      B[d + x] = PA.B[r + W0 - 1 - x];
      G[d + x] = PA.G[r + W0 - 1 - x];
    }
    B.set(PB.B.subarray(r, r + W0), d + W0);
    G.set(PB.G.subarray(r, r + W0), d + W0);
    A.set(PB.A.subarray(r, r + W0), d + W0);
  }
  /* phá các ô nằm trong hình D (D(x, z): âm là bên trong), hạ xuống nền hn; hai: phá mọi loại đất, không thì chỉ phá vách và đá */
  let dao = (x0, x1, z0, z1, D, hn, hai) => {
    x0 = Math.max(0, x0 | 0);
    x1 = Math.min(W - 1, x1 | 0);
    z0 = Math.max(0, z0 | 0);
    z1 = Math.min(H - 1, z1 | 0);
    for (let z = z0; z <= z1; z++)
      for (let x = x0; x <= x1; x++) {
        let d = D(x, z) + (bgNh(x / 24, z / 24) - 0.5) * (hai ? 14 : 30) + (bgNh(x / 7 + 40, z / 7) - 0.5) * (hai ? 5 : 9);
        if (d >= 9) continue;
        let i = z * W + x,
          c = G[i] & 15,
          h = B[i] * 0.25 - 3;
        /* đất đang đi được thì giữ nguyên (lòng chảo), hoặc chỉ dàn cho phẳng (khu mỏ) */
        if (!hai && c !== 2 && c !== 1 && c !== 11 && c !== 12) continue;
        let u = Math.max(0, Math.min(1, (d + 7) / 15));
        u = u * u * (3 - 2 * u);
        let nen = hn(x, z) + bgNh(x / 11, z / 11) * 0.7 - 0.2,
          v = nen + (h - nen) * u;
        if (v > nen + 1.7 && (c === 2 || c === 8 || c === 9)) {
          B[i] = Math.round((v + 3) * 4);
          G[i] = (G[i] & 240) | 2;
          continue;
        }
        if (d >= 1.5 && c !== 2) continue;
        B[i] = Math.round((Math.min(v, nen + 1.7) + 3) * 4);
        G[i] = 0;
        pha[i] = 1;
      }
  };
  /* lòng chảo giữa hai bản đồ: hộp bo góc */
  let z0 = Math.max(64, Math.min(a.nha[1], b.nha[1], zc) - BGK.doc),
    z1 = Math.min(H - 64, Math.max(a.nha[1], b.nha[1], zc) + BGK.doc),
    zm = (z0 + z1) / 2,
    zh = (z1 - z0) / 2;
  dao(
    W0 - BGK.nua - 20,
    W0 + BGK.nua + 20,
    z0 - 20,
    z1 + 20,
    (x, z) => {
      let p = Math.abs(x + 0.5 - W0) - (BGK.nua - 40),
        q = Math.abs(z - zm) - (zh - 40);
      return Math.hypot(Math.max(p, 0), Math.max(q, 0)) + Math.min(Math.max(p, q), 0) - 40;
    },
    () => 0.3,
    !1
  );
  /* bốn khu mỏ: nền lấy theo độ cao hay gặp nhất của phần đất đi được trong vòng */
  for (let k of m.khu) {
    let s = 0,
      n = 0;
    for (let z = Math.max(0, k.z - BGK.r); z <= Math.min(H - 1, k.z + BGK.r); z += 3)
      for (let x = Math.max(0, k.x - BGK.r); x <= Math.min(W - 1, k.x + BGK.r); x += 3) {
        let i = z * W + x,
          h = B[i] * 0.25 - 3;
        At(x - k.x, z - k.z) < BGK.r && (G[i] & 15) === 0 && h < 6 && ((s += h), n++);
      }
    let nen = n ? s / n : 0.3;
    dao(k.x - BGK.r - 20, k.x + BGK.r + 20, k.z - BGK.r - 20, k.z + BGK.r + 20, (x, z) => At(x - k.x, z - k.z) - BGK.r, () => nen, !0);
  }
  /* hình dán và khối đá: nửa tây lật gương; bỏ những khối đứng trên chỗ đã phá */
  let lay = (P, dau, n, s, L) => {
      for (let i = 0; i < n; i++) {
        let o = (dau + i) * 6,
          x = s ? P.O[o] + W0 : W0 - P.O[o],
          z = P.O[o + 1],
          j = Math.min(H - 1, Math.max(0, z | 0)) * W + Math.min(W - 1, Math.max(0, x | 0));
        if (pha[j] || Math.abs(x - W0) < 14 && Math.abs(z - zm) < zh) continue;
        L.push([x, z, P.O[o + 2], P.O[o + 3], P.O[o + 4], s ? P.O[o + 5] : -P.O[o + 5]]);
      }
      return L;
    },
    nhom = [lay(PB, 0, PB.n, 1, lay(PA, 0, PA.n, 0, [])), ...PA.bo.map(([o, n], i) => lay(PB, PB.bo[i][0], PB.bo[i][1], 1, lay(PA, o, n, 0, [])))],
    objs = new Float32Array(nhom.reduce((t, L) => t + L.length, 0) * 6),
    sets = [],
    o = 0;
  nhom.forEach((L, i) => {
    L.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    i && sets.push([o, L.length]);
    for (let q of L) objs.set(q, o++ * 6);
  });
  /* bóng nắng: mặt trời phía tây bắc, cao 24 độ, thêm phần tối ở chân vách (như tools/ban_do_tt). Nửa đông có sẵn, chỉ tính lại nửa tây và quanh chỗ đã phá */
  bgBong(B, G, A, W, H, pha, nhom, W0);
  return { B, G, A, objs, nspr: nhom[0].length, sets, pha };
}
function bgBong(B, G, A, W, H, pha, nhom, W0) {
  let n = Math.hypot(1, 0.61),
    dx = -1 / n,
    dz = -0.61 / n,
    k = 0.53 / n,
    T = [1, 2, 3, 4, 5, 7, 9, 12, 15, 19, 24, 30, 38, 48, 60],
    /* ô cần tính: nửa tây, và quanh các ô đã phá ở nửa đông */
    can = new Uint8Array(W * H);
  for (let z = 0; z < H; z++) can.fill(1, z * W, z * W + W0 + 6);
  for (let z = 0; z < H; z += 4)
    for (let x = W0; x < W; x += 4) {
      if (!pha[z * W + x]) continue;
      for (let q = Math.max(0, z - 8); q < Math.min(H, z + 40); q++) can.fill(1, q * W + Math.max(0, x - 8), q * W + Math.min(W, x + 62));
    }
  /* độ cao trung bình quanh mỗi ô (hai lượt trượt), để tìm chân vách */
  let R = 6,
    tb = new Float32Array(W * H),
    t2 = new Float32Array(W * H);
  for (let z = 0; z < H; z++) {
    let s = 0,
      r = z * W;
    for (let x = -R; x <= R; x++) s += B[r + Math.max(0, x)];
    for (let x = 0; x < W; x++) {
      tb[r + x] = s / (2 * R + 1);
      s += B[r + Math.min(W - 1, x + R + 1)] - B[r + Math.max(0, x - R)];
    }
  }
  for (let x = 0; x < W; x++) {
    let s = 0;
    for (let z = -R; z <= R; z++) s += tb[Math.max(0, z) * W + x];
    for (let z = 0; z < H; z++) {
      t2[z * W + x] = s / (2 * R + 1);
      s += tb[Math.min(H - 1, z + R + 1) * W + x] - tb[Math.max(0, z - R) * W + x];
    }
  }
  let D = T.map((t) => [Math.round(dx * t), Math.round(dz * t), (k * t + 0.15) * 4, 1 / ((0.35 + t * 0.02) * 4)]);
  for (let z = 0, i = 0; z < H; z++)
    for (let x = 0; x < W; x++, i++) {
      if (!can[i]) continue;
      let h = B[i],
        s = 1;
      for (let [p, q, e, f] of D) {
        let X = x + p < 0 ? 0 : x + p,
          Z = z + q < 0 ? 0 : z + q,
          v = 1 - (B[Z * W + X] - h - e) * f;
        v < s && (s = v);
        if (s <= 0) break;
      }
      s < 0 && (s = 0);
      let ao = Math.max(0, Math.min(9, (t2[i] - h) * 0.25 - 0.8)) / 9;
      A[i] = Math.max(30, Math.min(255, (0.275 + 0.725 * s) * (1 - 0.42 * ao) * 255));
    }
  /* chỗ tối dưới chân từng khối đá, hình dán của nửa tây */
  nhom.forEach((L, i) => {
    for (let q of L) {
      if (q[0] >= W0) continue;
      let r = i ? (i < 4 ? 5 : 4) : q[2] * 0.4,
        m = i ? (i < 4 ? 0.5 : 0.3) : 0.35,
        e = Math.ceil(r * 1.8);
      for (let z = Math.max(0, (q[1] | 0) - e); z <= Math.min(H - 1, (q[1] | 0) + e); z++)
        for (let x = Math.max(0, (q[0] | 0) - e); x <= Math.min(W0 - 1, (q[0] | 0) + e); x++) A[z * W + x] *= 1 - m * Math.exp(-((x - q[0]) ** 2 + (z - q[1]) ** 2) / (r * r));
    }
  });
}
/* ---------- tải và dựng ---------- */
/* đọc lại tệp gốc của một bản đồ: không lấy từ CW vì mặt đất ở đó đã bị san và khoét khi chơi */
async function bgRaw(id) {
  let img = new Image();
  img.src = `assets/ban_do/${id}.webp`;
  let anh = img.decode().catch(() => console.warn("Thiếu ảnh bản đồ nhỏ " + id));
  window.__TT?.[id] || (await amScript(`data/ban_do/tt/${id}.js`));
  let raw = window.__TT[id];
  window.__TT[id] = null;
  let pl = await amInflate(raw.z),
    [W, H] = raw.co,
    N = W * H,
    B = pl.slice(0, N),
    A = pl.slice(2 * N, 3 * N);
  for (let z = 0, k = 0; z < H; z++)
    for (let x = 0, b = 0, a = 0; x < W; x++, k++) {
      B[k] = b = (b + B[k]) & 255;
      A[k] = a = (a + A[k]) & 255;
    }
  await anh;
  return { img, B, G: pl.slice(N, 2 * N), A, O: new Float32Array(Fh(raw.objs)), n: raw.n, bo: raw.bo };
}
async function bgLoad(m) {
  let P = [];
  /* tải lần lượt: hai bản đồ có thể đang được tải dở cho trận khác */
  for (let id of m.ghep) AMK.job.get(id) && (await AMK.job.get(id).catch(() => {})), P.push(await bgRaw(id));
  let D = bgDat(P[0], P[1], m),
    [W, H] = m.co,
    N = W * H,
    rgba = new Uint8Array(N * 4),
    code = new Uint8Array(N),
    nx = W / 2 + 1,
    nz = H / 2 + 1,
    hb = new Uint8Array(nx * nz);
  for (let k = 0; k < N; k++) {
    rgba[k * 4 + 1] = D.G[k];
    rgba[k * 4 + 2] = D.B[k];
    rgba[k * 4 + 3] = D.A[k];
    code[k] = (D.G[k] & 15) + 48;
  }
  for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) hb[z * nx + x] = Math.round((D.B[Math.min(H - 1, z * 2) * W + Math.min(W - 1, x * 2)] * 0.25 + 1) * 6);
  return {
    ue: amData(m, { grid: new TextDecoder("latin1").decode(code), hb }),
    ha: bgAnh(P, m, D),
    D: { B: D.B, rgba, objs: D.objs, nspr: D.nspr, sets: D.sets, co: [W, H, W] },
  };
}
/* ảnh toàn cảnh cho bản đồ nhỏ: ảnh nửa tây lật gương, chỗ đã phá tô lại bằng màu đất quanh đó */
function bgAnh(P, m, D) {
  let [W, H] = m.co,
    [a, b] = P.map((p) => p.img),
    f = (b.naturalWidth || W / 2) / (W / 2),
    tam = (w, h) => {
      let c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return [c, c.getContext("2d")];
    },
    [c, x] = tam(Math.round(W * f), Math.round(H * f)),
    [c2, y] = tam(W, H),
    w = c.width / 2;
  x.save();
  x.translate(w, 0);
  x.scale(-1, 1);
  a.naturalWidth && x.drawImage(a, 0, 0, w, c.height);
  x.restore();
  b.naturalWidth && x.drawImage(b, w, 0, w, c.height);
  /* chỉ vẽ thêm, không đọc điểm ảnh: mở thẳng từ tệp trên máy thì trình duyệt cấm đọc */
  let I = y.createImageData(W, H),
    o = I.data,
    s = BGK.dat;
  for (let z = 3; z < H - 3; z++)
    for (let u = 3; u < W - 3; u++) {
      let i = z * W + u;
      /* cả ô sát mép chỗ phá: ở đó ảnh cũ còn bóng của vách đã mất */
      if (D.G[i] & 15 || !(D.pha[i] || D.pha[i - 3] || D.pha[i + 3] || D.pha[i - 3 * W] || D.pha[i + 3 * W])) continue;
      let v = (0.35 + 0.65 * (D.A[i] / 235)) * (0.88 + 0.24 * bgNh(u / 5, z / 5));
      for (let k = 0; k < 3; k++) o[i * 4 + k] = s[k] * v;
      o[i * 4 + 3] = 255;
    }
  y.putImageData(I, 0, 0);
  x.drawImage(c2, 0, 0, c.width, c.height);
  return c;
}
