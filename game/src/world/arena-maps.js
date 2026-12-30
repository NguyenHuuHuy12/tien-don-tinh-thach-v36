/**
 * Hai mươi bản đồ của Thử thách và Phòng thử (V44): tải, giải mã, dựng thành một thế giới riêng, chọn ngẫu nhiên.
 *  - Số liệu nhẹ (cửa quái, mỏ, ổ, mặt trận, lời giới thiệu) ở src/config/arena-data.js. Mặt đất và ảnh nặng ở data/ban_do/tt/<ID>.js và
 *    assets/ban_do/<ID>.webp: chỉ tải khi vào bản đồ đó, giữ lại AMK.max bản đồ gần nhất trong bộ nhớ.
 *  - Mỗi bản đồ là một "thế giới" như dải Chương 1, Chương 2: nằm trong bảng CW, đổi bằng campWorld(id) (src/app/campaign-2.js).
 *  - Dữ liệu trả về đã là bản một Siêu Căn Cứ (sup: 1) nên supData giữ nguyên. ue.tt = ID bản đồ.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const TT_BY = Object.fromEntries(TT_MAPS.map((m) => [m.id, m]));
const AMK = { job: new Map(), use: [], max: 3 };
/* cỡ bản đồ, viết cho người chơi đọc */
var amCo = (m) => `${m.co[0]} × ${m.co[1]}`;
var amTen = (m) => (m.ghep ? m.ten : `${m.ten} (${m.co[0] > 1000 ? "cỡ lớn" : "cỡ vừa"})`);
/* bản đồ theo mã, kể cả mã ghép "L01+L04"; mã lạ thì undefined */
var amMap = (id) => (typeof id !== "string" ? void 0 : Object.hasOwn(TT_BY, id) ? TT_BY[id] : bgMap(id) || void 0);
/* đọc một tệp dữ liệu dạng script (chạy được cả khi mở trang từ ổ đĩa) */
function amScript(src) {
  return new Promise((ok, no) => {
    let s = document.createElement("script");
    s.src = src;
    s.onload = () => (s.remove(), ok());
    s.onerror = () => (s.remove(), no(new Error("Không tải được " + src)));
    document.head.append(s);
  });
}
async function amInflate(b64) {
  let ds = new DecompressionStream("deflate"),
    w = ds.writable.getWriter();
  w.write(new Uint8Array(Fh(b64)));
  w.close();
  return new Uint8Array(await new Response(ds.readable).arrayBuffer());
}
/* ba lớp của tệp: B độ cao (byte * 0,25 - 3), G loại đất + độ rung của mặt đá, A bóng nắng. B và A ghi bằng độ chênh với ô bên trái */
function amPlanes(pl, W, H) {
  let N = W * H,
    B = pl.slice(0, N),
    G = pl.subarray(N, 2 * N),
    A = pl.subarray(2 * N, 3 * N),
    rgba = new Uint8Array(N * 4),
    code = new Uint8Array(N);
  for (let z = 0, k = 0; z < H; z++)
    for (let x = 0, b = 0, a = 0; x < W; x++, k++) {
      b = (b + B[k]) & 255;
      a = (a + A[k]) & 255;
      B[k] = b;
      rgba[k * 4 + 1] = G[k];
      rgba[k * 4 + 2] = b;
      rgba[k * 4 + 3] = a;
      code[k] = (G[k] & 15) + 48;
    }
  /* độ cao dùng cho mô phỏng: lưới 2 ô, cùng cách ghi với bản đồ gốc */
  let nx = W / 2 + 1,
    nz = H / 2 + 1,
    hb = new Uint8Array(nx * nz);
  for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) hb[z * nx + x] = Math.round((B[Math.min(H - 1, z * 2) * W + Math.min(W - 1, x * 2)] * 0.25 + 1) * 6);
  return { B, rgba, hb, grid: new TextDecoder("latin1").decode(code) };
}
/* cửa quái: các chỗ ra quân trải ngang miệng cửa, và một chỗ ở giữa cho Boss. (ux, uz) là hướng đi vào trong bản đồ */
function amNests(m) {
  let L = [];
  m.cua.forEach((c, g) => {
    let ux = Math.cos((c.g * Math.PI) / 180),
      uz = Math.sin((c.g * Math.PI) / 180),
      put = (d, boss) => L.push({ x: c.x - uz * d, z: c.z + ux * d, boss, tier: 3, line: 0, g, ux, uz });
    for (let d of c.ham ? [-8, 0, 8] : [-22, -11, 0, 11, 22]) put(d, !1);
    put(0, !0);
  });
  return L;
}
/* loại chỗ khuất */
var AM_NAP = { hoc: "Hốc vách", rung: "Rừng tinh thể", ham: "Hầm bỏ hoang", tan: "Phố đổ nát", xac: "Khoang xác tàu", bun: "Bãi bùn" };
/* chỗ khuất dùng được: bỏ hồ axit (quái thường ngâm ở đó là mất máu) và miệng hầm đang là cửa ra quân */
var amAn = (m) => m.an.filter((p) => AM_NAP[p.k] && !m.cua.some((c) => c.ham && At(c.x - p.x, c.z - p.z) < 40));
function amData(m, P) {
  let [w, h] = m.co,
    [x, z] = m.nha;
  return {
    version: 8,
    tt: m.id,
    ...(m.ghep && { ghep: m.ghep, khu: m.khu }),
    ten: m.ten,
    sup: 1,
    supK: SUP.k,
    w,
    h,
    grid: P.grid,
    hb: P.hb,
    bases: [{ name: "Siêu Căn Cứ", x, z, color: "#5fe0ff" }],
    points: [{ x, z, res: 3, zone: 0, id: "S0" }],
    pads: [[x, z]],
    cua: m.cua,
    nests: amNests(m),
    dens: m.o.map((q) => ({ ...q, zone: 0 })),
    mines: m.mo,
    caches: m.thung.map(([a, b]) => ({ x: a, z: b })),
    linh: m.linh,
    an: amAn(m),
    props: [],
    marks: [...m.marks, ...amAn(m).map((p) => ({ id: p.id, kind: "U", x: p.x, z: p.z, r: p.r, name: AM_NAP[p.k], note: "Quái có thể nằm phục ở đây chờ quân của bạn đi qua. Cho quân tới gần để soát trước." })), ...m.o.map((q) => ({ id: q.id, kind: "N", x: q.x, z: q.z, r: 16, name: "Ổ quái tiền tiêu", note: q.dong ? "Phá ổ này là bịt luôn miệng hầm." : "Phá được. Phá xong quái không sinh ra ở đây nữa, được thưởng tài nguyên." }))],
    zones: [{ x0: 0, x1: w, name: m.ten }],
    lines: [w],
    art: (CW[1] ? CW[1].ue : ue).art,
  };
}
/* tải và giải mã một bản đồ (gọi lại nhiều lần không sao). Xong thì campWorld(id) đổi sang được ngay */
function amLoad(id) {
  if (CW[id]) return Promise.resolve();
  let m = amMap(id);
  if (!m) return Promise.reject(new Error("Không có bản đồ " + id));
  let job = AMK.job.get(id);
  if (job) return job;
  job = (async () => {
    /* bản đồ ghép của chế độ Chơi chung (world/ban-do-ghep.js) */
    if (m.ghep) return (CW[id] = await bgLoad(m)), amGiu(id);
    let img = new Image();
    img.src = `assets/ban_do/${id}.webp`;
    let anh = img.decode().catch(() => console.warn("Thiếu ảnh bản đồ nhỏ " + id));
    window.__TT?.[id] || (await amScript(`data/ban_do/tt/${id}.js`));
    let raw = window.__TT[id];
    window.__TT[id] = null;
    let P = amPlanes(await amInflate(raw.z), raw.co[0], raw.co[1]);
    await anh;
    CW[id] = { ue: amData(m, P), ha: img, D: { B: P.B, rgba: P.rgba, objs: new Float32Array(Fh(raw.objs)), nspr: raw.n, sets: raw.bo, co: [raw.co[0], raw.co[1], raw.co[0]] } };
    amGiu(id);
  })().finally(() => AMK.job.delete(id));
  AMK.job.set(id, job);
  return job;
}
/* bản đồ id vừa dùng: bỏ bớt những bản đồ lâu không đụng tới (bản đồ đang chơi luôn được giữ) */
function amGiu(id) {
  AMK.use = [id, ...AMK.use.filter((q) => q !== id)];
  for (let q of AMK.use.splice(AMK.max)) q === CW.at ? AMK.use.push(q) : delete CW[q];
}

/* ---------- chọn bản đồ trước trận ---------- */
/* "" = ngẫu nhiên */
var AmSel = "";
try {
  let v = localStorage.getItem("tdtt_map");
  v && TT_BY[v] && (AmSel = v);
} catch {}
function amChon(id) {
  AmSel = TT_BY[id] ? id : "";
  AMK.boc = null;
  try {
    localStorage.setItem("tdtt_map", AmSel);
  } catch {}
}
/* bốc ngẫu nhiên, tránh ba bản đồ vừa chơi. Bốc trước để tải sẵn trong lúc người chơi còn ở sảnh; vào trận thì dùng đúng bản đồ đã bốc */
function amBoc() {
  if (AMK.boc) return AMK.boc;
  let cu = [];
  try {
    cu = JSON.parse(localStorage.getItem("tdtt_maps_cu") || "[]");
  } catch {}
  let L = TT_MAPS.filter((m) => !cu.includes(m.id));
  return (AMK.boc = L[(Math.random() * L.length) | 0].id);
}
/* bản đồ của trận sắp mở */
var amKe = () => AmSel || amBoc();
/* đã vào trận trên bản đồ id */
function amVao(id) {
  AMK.boc = null;
  amGiu(id);
  try {
    let cu = JSON.parse(localStorage.getItem("tdtt_maps_cu") || "[]").filter((q) => q !== id);
    TT_BY[id].ghep || localStorage.setItem("tdtt_maps_cu", JSON.stringify([id, ...cu].slice(0, 3)));
  } catch {}
}
