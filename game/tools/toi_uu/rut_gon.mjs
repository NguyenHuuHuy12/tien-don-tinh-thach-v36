/* Rút gọn lưới cho tao_lod.py. Mỗi khớp rút riêng (toạ độ của khớp nào ở hệ của khớp đó), sai số tính theo ô bản đồ. */
import fs from "node:fs";
import path from "node:path";
const [dir, nm, out] = process.argv.slice(2);
const { MeshoptSimplifier: S, MeshoptEncoder: E } = await import(path.join(nm, "meshoptimizer/index.js"));
await S.ready;
await E.ready;
/* sai số hình học của từng mức, tính bằng ô bản đồ: hợp với các mức phóng 20, 9 (mặc định) và 4,6 điểm ảnh mỗi ô */
const LEVELS = [0.045, 0.1, 0.2];
const meta = JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8"));
const rd = (k, q, T) => { const b = fs.readFileSync(path.join(dir, `${k}.${q}`)); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
/* số nguyên độ dài thay đổi: hiệu so với số trước, dạng ngoằn ngoèo (zigzag) */
const pack = (a) => { const o = []; let p = 0; for (const v of a) { let d = v - p; p = v; d = d >= 0 ? d * 2 : -d * 2 - 1; while (d > 127) { o.push((d & 127) | 128); d = Math.floor(d / 128); } o.push(d); } return Buffer.from(o).toString("base64"); };
const L = {}; let t0 = 0, tl = LEVELS.map(() => 0), rows = [];
for (const [k, m] of Object.entries(meta)) {
  const pos = rd(k, "pos", Float32Array), nor = rd(k, "nor", Float32Array), uv = rd(k, "uv", Float32Array), J = rd(k, "j", Float32Array), idx = rd(k, "idx", Uint32Array), nv = J.length, n = idx.length;
  const first = new Uint32Array(nv).fill(0xffffffff); for (let i = 0; i < n; i++) first[idx[i]] === 0xffffffff && (first[idx[i]] = i);
  const tri = new Map(); for (let i = 0; i < n; i += 3) { const j = J[idx[i]]; tri.has(j) || tri.set(j, []); tri.get(j).push(idx[i], idx[i + 1], idx[i + 2]); }
  /* mật độ ảnh trung bình (đơn vị ảnh trên một đơn vị dài) để cân sai số toạ độ ảnh với sai số vị trí */
  let su = 0, sp = 0; for (let i = 0; i < n; i += 3) { const a = idx[i], b = idx[i + 1]; su += Math.hypot(uv[a * 2] - uv[b * 2], uv[a * 2 + 1] - uv[b * 2 + 1]); sp += Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]); }
  const lv = [], att = new Float32Array(nv * 5);
  let prev = n;
  for (let q = 0; q < LEVELS.length; q++) {
    const e = LEVELS[q] / m.scale, res = [];
    /* thuộc tính: pháp tuyến và toạ độ ảnh, quy về đơn vị dài để cùng thang sai số */
    const wn = e * 0.35, wu = (sp / (su || 1)) * 0.2;
    for (let i = 0; i < nv; i++) { att[i * 5] = nor[i * 3]; att[i * 5 + 1] = nor[i * 3 + 1]; att[i * 5 + 2] = nor[i * 3 + 2]; att[i * 5 + 3] = uv[i * 2]; att[i * 5 + 4] = uv[i * 2 + 1]; }
    for (const T of tri.values()) {
      /* tách đỉnh của riêng khớp này */
      const map = new Map(), I = new Uint32Array(T.length), V = []; T.forEach((v, i) => { let c = map.get(v); c === undefined && (map.set(v, (c = V.length)), V.push(v)); I[i] = c; });
      const P = new Float32Array(V.length * 3), A = new Float32Array(V.length * 5); V.forEach((v, c) => { P.set(pos.subarray(v * 3, v * 3 + 3), c * 3); A.set(att.subarray(v * 5, v * 5 + 5), c * 5); });
      let ext = 0; for (let c = 0; c < 3; c++) { let a = 1e9, b = -1e9; for (let i = c; i < P.length; i += 3) { a = Math.min(a, P[i]); b = Math.max(b, P[i]); } ext = Math.max(ext, b - a); }
      /* trọng số thuộc tính của meshoptimizer tính theo vị trí đã chuẩn hoá về cỡ lưới */
      const w = [wn / ext, wn / ext, wn / ext, wu / ext, wu / ext];
      /* mảnh rời (vạch sơn, đinh ốc): chỉ bỏ khi nhỏ hơn nhiều so với sai số cho phép, để màu và vạch cảnh báo vẫn còn khi nhìn xa */
      const I1 = S.simplifyPrune(I, P, 3, (e * 0.4) / ext);
      const [r] = S.simplifyWithAttributes(I1, P, 3, A, 5, w, null, 0, e, ["Permissive", "ErrorAbsolute"]);
      for (const c of r) res.push(V[c]);
    }
    if (res.length > prev * 0.82) continue; /* giảm chưa tới 18% so với mức trước thì bỏ mức này */
    /* xếp lại tam giác cho hợp bộ nhớ đệm đỉnh của card đồ họa */
    const uq = new Map(), I2 = new Uint32Array(res.length), back = []; res.forEach((v, i) => { let c = uq.get(v); c === undefined && (uq.set(v, (c = back.length)), back.push(v)); I2[i] = c; });
    const [ro, cnt] = [E.reorderMesh(I2, true, true)[0], back.length]; const inv = new Uint32Array(cnt); for (let i = 0; i < cnt; i++) ro[i] !== 0xffffffff && (inv[ro[i]] = i);
    const cor = Array.from(I2, (c) => first[back[inv[c]]]);
    lv.push({ e: +e.toPrecision(5), c: cor.length, i: pack(cor) }); prev = cor.length; tl[q] += cor.length / 3;
  }
  t0 += n / 3; lv.length && (L[k] = { n, h: m.h, lv }); rows.push([k, n / 3, ...lv.map((x) => x.c / 3)]);
}
for (const r of rows.sort((a, b) => b[1] - a[1])) console.log(r.join("  "));
console.log("tổng", t0, tl);
fs.writeFileSync(out, "/* tạo bởi tools/toi_uu/tao_lod.py: bảng chỉ số các mức chi tiết rút gọn, không sửa tay */\nwindow.__LOD=" + JSON.stringify(L) + ";\n");
