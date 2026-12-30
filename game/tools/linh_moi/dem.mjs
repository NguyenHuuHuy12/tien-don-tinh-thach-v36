// Gộp người và súng, tạo mức chi tiết, ghép ảnh, đóng gói thành data/nhan_vat/linh.js
// Chạy: node dem.mjs <thư mục kết quả của dung.py> <thư mục ảnh gốc: ten_n|v_{mau,phap,mr}.png> <tệp ra> <node_modules có sharp và meshoptimizer>
import fs from "fs";
import { createRequire } from "module";
const [, , VAO, ANH, RA, NM] = process.argv;
const rq = createRequire(NM + "/x.js"),
  sharp = rq("sharp"),
  { MeshoptSimplifier: S, MeshoptEncoder: EN } = await import(NM + "/meshoptimizer/index.mjs").catch(() => import(NM + "/meshoptimizer/index.js"));
await S.ready;
await EN.ready;
const LOAI = ["xa_thu", "ban_tia", "ong_phong", "cong_binh", "phao_thu"],
  NG = { xa_thu: "xa_thu", ban_tia: "xa_thu", ong_phong: "ong_phong", cong_binh: "cong_binh", phao_thu: "phao_thu" };
/* bố cục ảnh ghép: bốn thân 1024 × 1024, hàng dưới năm vũ khí */
const W = 2048, H = 2560, LE = 6,
  O_THAN = { xa_thu: [0, 0], ong_phong: [1024, 0], cong_binh: [0, 1024], phao_thu: [1024, 1024] },
  o = {};
for (const k in O_THAN) o[k + "_n"] = [...O_THAN[k], 1024, 1024];
LOAI.forEach((k, i) => (o[k + "_v"] = [Math.round((i * W) / 5), 2048, Math.round(((i + 1) * W) / 5) - Math.round((i * W) / 5), 512]));
async function ghep(loai, chia, ra) {
  const cat = `${VAO}/ghep_${loai}.webp`; // ảnh ghép giữ lại, xóa tệp này để ghép lại
  if (fs.existsSync(cat)) return fs.readFileSync(cat);
  const L = [];
  for (const k in o) {
    const [x, y, w, h] = o[k].map((q) => Math.round(q / chia)), le = Math.round(LE / chia);
    L.push({ input: await sharp(`${ANH}/${k}_${loai}.png`).removeAlpha().resize(w - 2 * le, h - 2 * le, { fit: "fill", kernel: "lanczos3" }).extend({ top: le, bottom: le, left: le, right: le, extendWith: "copy" }).png().toBuffer(), left: x, top: y });
  }
  const b = await ra(sharp({ create: { width: W / chia, height: H / chia, channels: 3, background: "#000" } }).composite(L)).toBuffer();
  fs.writeFileSync(cat, b);
  return b;
}
const mau = await ghep("mau", 1, (s) => s.webp({ quality: 90, effort: 6, smartSubsample: true })),
  phap = await ghep("phap", 1, (s) => s.webp({ quality: 88, effort: 6, smartSubsample: true })),
  mr = await ghep("mr", 2, (s) => s.webp({ quality: 85, effort: 6 }));
console.log("ảnh", mau.length, phap.length, mr.length);
const D = (s, T) => { const b = Buffer.from(s, "base64"); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); },
  b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString("base64");
/* hiệu so với số trước, zigzag, độ dài thay đổi: đọc bằng lodRead trong joint-batch.js */
function vint(a) {
  const r = []; let p = 0;
  for (const v of a) { let d = v - p, z = d < 0 ? -d * 2 - 1 : d * 2; p = v; while (z > 127) (r.push((z & 127) | 128), (z = Math.floor(z / 128))); r.push(z); }
  return Uint8Array.from(r);
}
const SAI = { nho: [0.0025, 0.0045, 0.007, 0.0105, 0.015, 0.022, 0.032, 0.05], to: [0.0035, 0.006, 0.009, 0.013, 0.019, 0.028, 0.042, 0.065] };
const ra = {};
for (const t of LOAI) {
  const j = JSON.parse(fs.readFileSync(`${VAO}/${t}.json`)), phan = [];
  for (const [c, ten] of [["nguoi", NG[t] + "_n"], ["sung", t + "_v"]]) {
    const z = j[c], P = D(z.P, Float32Array), U = D(z.U, Float32Array), F = D(z.F, Uint32Array), n = P.length / 3, [x, y, w, h] = o[ten];
    for (let i = 0; i < n; i++) (U[i * 2] = (x + LE + Math.min(1, Math.max(0, U[i * 2])) * (w - 2 * LE)) / W), (U[i * 2 + 1] = (y + LE + Math.min(1, Math.max(0, U[i * 2 + 1])) * (h - 2 * LE)) / H);
    const N = D(z.N, Float32Array), j1 = D(z.j1, Uint8Array), j2 = D(z.j2, Uint8Array), w1 = D(z.t, Float32Array);
    /* mỗi mức: rút gọn từ lưới gốc tới sai số e (mét) */
    const muc = [[F, 0]], AT = new Float32Array(n * 5), NA = 0.004, UA = +(process.env.UA || 0.6);
    for (let i = 0; i < n; i++) (AT.set(N.subarray(i * 3, i * 3 + 3), i * 5), AT.set(U.subarray(i * 2, i * 2 + 2), i * 5 + 3));
    for (const e of SAI[t === "phao_thu" ? "to" : "nho"]) {
      /* từ mức thứ ba: cho gộp qua đường nối ảnh, có tính độ lệch của ảnh và pháp tuyến để không nhòe màu */
      const mem = muc.length > 2, [I] = mem ? S.simplifyWithAttributes(F, P, 3, AT, 5, [NA, NA, NA, UA, UA], null, 0, e, ["ErrorAbsolute", "Permissive", "Prune"]) : S.simplify(F, P, 3, 0, e, ["ErrorAbsolute"]);
      muc.push([I, e]);
    }
    phan.push({ P, N, U, j1, j2, w1, n, muc });
  }
  const [A, B] = phan, n = A.n + B.n, lv = A.muc.map(([I, e], k) => { const q = new Uint32Array(I.length + B.muc[k][0].length); q.set(I); B.muc[k][0].forEach((v, i) => (q[I.length + i] = v + A.n)); return [q, e]; });
  /* xếp tam giác cho bộ nhớ đệm đỉnh, xếp đỉnh theo thứ tự xuất hiện từ mức thô tới mức mịn: nhìn xa thì chỉ đọc một đoạn đầu của bộ đệm */
  const map = new Int32Array(n).fill(-1); let m = 0;
  for (let k = lv.length - 1; k >= 0; k--) { const I = lv[k][0], q = I.slice(), [r] = EN.reorderMesh(q, true, false), ng = new Uint32Array(r.length); r.forEach((b, a) => b < 4294967295 && (ng[b] = a)); q.forEach((v, i) => (I[i] = ng[v])); for (const v of I) map[v] < 0 && (map[v] = m++); }
  const lay = (a, b, s, T, f) => { const r = new T(m * s); for (let i = 0; i < n; i++) if (map[i] >= 0) for (let c = 0; c < s; c++) r[map[i] * s + c] = f(i < A.n ? a[i * s + c] : b[(i - A.n) * s + c]); return r; };
  const mx = Math.max(...[A.P, B.P].map((p) => p.reduce((q, v) => Math.max(q, Math.abs(v)), 0))), q = mx / 32767;
  ra[t] = {
    n: m, q,
    p: b64(lay(A.P, B.P, 3, Int16Array, (v) => Math.round(v / q))), nr: b64(lay(A.N, B.N, 3, Int8Array, (v) => Math.round(v * 127))), uv: b64(lay(A.U, B.U, 2, Uint16Array, (v) => Math.round(v * 65535))),
    j1: b64(lay(A.j1, B.j1, 1, Uint8Array, (v) => v)), j2: b64(lay(A.j2, B.j2, 1, Uint8Array, (v) => v)), w: b64(lay(A.w1, B.w1, 1, Uint8Array, (v) => Math.round(v * 255))),
    lv: lv.map(([I, e]) => ({ c: I.length, e, i: b64(vint(I.map((v) => map[v]))) })),
    k: j.k, goc0: j.goc0, khop: j.khop, co_chan: j.co_chan, tayL: j.tayL, tayR: j.tayR, cam: j.cam, nong: j.nong, truc_quay: j.truc_quay,
  };
  console.log(t, "đỉnh", m, "tam giác", lv.map(([I]) => I.length / 3).join(" "));
}
const tron = (x) => JSON.parse(JSON.stringify(x, (k, v) => (typeof v === "number" ? +v.toFixed(k === "q" ? 9 : 5) : v)));
fs.writeFileSync(RA, `/* Năm lính của V48: lưới, trọng số khớp, mức chi tiết, ảnh ghép. Sinh bằng tools/linh_moi, không sửa tay. */\nwindow.__LINH = ${JSON.stringify({ anh: { mau: "data:image/webp;base64," + mau.toString("base64"), phap: "data:image/webp;base64," + phap.toString("base64"), mr: "data:image/webp;base64," + mr.toString("base64") }, loai: tron(ra) })};\n`);
console.log("tệp", fs.statSync(RA).size);
