// Ghép ảnh của sáu xe, tạo mức chi tiết, đóng gói thành data/nhan_vat/xe.js (cùng dạng lưới với linh.js, đọc bằng lmLuoi)
// Chạy: node dem_xe.mjs <thư mục kết quả của dung_xe.py> <thư mục ảnh gốc: ten_{mau,phap,mr}.png> <tệp ra> <node_modules có sharp và meshoptimizer>
import fs from "fs";
import { createRequire } from "module";
const [, , VAO, ANH, RA, NM] = process.argv;
const rq = createRequire(NM + "/x.js"),
  sharp = rq("sharp"),
  { MeshoptSimplifier: S, MeshoptEncoder: EN } = await import(NM + "/meshoptimizer/index.mjs").catch(() => import(NM + "/meshoptimizer/index.js"));
await S.ready;
await EN.ready;
const LOAI = ["xe_tang", "phun_lua", "phong_khong", "ten_lua", "phao", "cong_thanh"],
  /* ảnh ghép: ba cột hai hàng; ảnh màu đủ cỡ, ảnh gờ nổi 3/4, ảnh nhám và kim loại 3/8 */
  W = 4080, H = 3072, w = W / 3, h = H / 2, LE = 8,
  o = Object.fromEntries(LOAI.map((k, i) => [k, [(i % 3) * w, Math.floor(i / 3) * h, w, h]]));
async function ghep(loai, ti, ra) {
  const cat = `${VAO}/ghep_${loai}.webp`; // giữ lại để lần sau khỏi ghép, xóa tệp này để ghép lại
  if (fs.existsSync(cat)) return fs.readFileSync(cat);
  const L = [];
  for (const k in o) {
    const [x, y, a, b] = o[k].map((q) => Math.round(q * ti)), le = Math.round(LE * ti);
    L.push({ input: await sharp(`${ANH}/${k}_${loai}.png`).removeAlpha().resize(a - 2 * le, b - 2 * le, { fit: "fill", kernel: "lanczos3" }).extend({ top: le, bottom: le, left: le, right: le, extendWith: "copy" }).png().toBuffer(), left: x, top: y });
  }
  const b = await ra(sharp({ create: { width: W * ti, height: H * ti, channels: 3, background: "#000" } }).composite(L)).toBuffer();
  fs.writeFileSync(cat, b);
  return b;
}
const mau = await ghep("mau", 1, (s) => s.webp({ quality: 92, effort: 5, smartSubsample: true })),
  phap = await ghep("phap", 0.75, (s) => s.webp({ quality: 90, effort: 5, smartSubsample: true })),
  mr = await ghep("mr", 0.375, (s) => s.webp({ quality: 85, effort: 5 }));
console.log("ảnh", mau.length, phap.length, mr.length);
const D = (s, T) => { const b = Buffer.from(s, "base64"); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); },
  b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString("base64");
/* hiệu so với số trước, zigzag, độ dài thay đổi: đọc bằng lodRead trong joint-batch.js */
function vint(a) {
  const r = []; let p = 0;
  for (const v of a) { let d = v - p, z = d < 0 ? -d * 2 - 1 : d * 2; p = v; while (z > 127) (r.push((z & 127) | 128), (z = Math.floor(z / 128))); r.push(z); }
  return Uint8Array.from(r);
}
/* sai số từng mức (đơn vị mô hình; một đơn vị khoảng 14 ô bản đồ) */
const SAI = [0.0012, 0.0022, 0.0035, 0.0055, 0.008, 0.0115, 0.017, 0.026, 0.04];
const ra = {};
for (const t of LOAI) {
  const j = JSON.parse(fs.readFileSync(`${VAO}/${t}.json`)), P = D(j.P, Float32Array), N = D(j.N, Float32Array), U = D(j.U, Float32Array), F = D(j.F, Uint32Array), j1 = D(j.j1, Uint8Array), j2 = D(j.j2, Uint8Array), w1 = D(j.t, Float32Array), n = P.length / 3, [x, y, a, b] = o[t];
  for (let i = 0; i < n; i++) (U[i * 2] = (x + LE + Math.min(1, Math.max(0, U[i * 2])) * (a - 2 * LE)) / W), (U[i * 2 + 1] = (y + LE + Math.min(1, Math.max(0, U[i * 2 + 1])) * (b - 2 * LE)) / H);
  const lv = [[F.slice(), 0]], AT = new Float32Array(n * 5), NA = 0.0014, UA = 0.0733;
  for (let i = 0; i < n; i++) (AT.set(N.subarray(i * 3, i * 3 + 3), i * 5), AT.set(U.subarray(i * 2, i * 2 + 2), i * 5 + 3));
  for (const e of SAI) {
    /* cho gộp qua đường nối ảnh, có tính độ lệch ảnh và pháp tuyến để không nhòe màu */
    const [I] = S.simplifyWithAttributes(F, P, 3, AT, 5, [NA, NA, NA, UA, UA], null, 0, e, ["ErrorAbsolute", "Permissive", "Prune"]);
    if (I.length < lv[lv.length - 1][0].length * 0.93) lv.push([I, e]);
  }
  const map = new Int32Array(n).fill(-1); let m = 0;
  for (let k = lv.length - 1; k >= 0; k--) { const I = lv[k][0], q = I.slice(), [r] = EN.reorderMesh(q, true, false), ng = new Uint32Array(r.length); r.forEach((d, c) => d < 4294967295 && (ng[d] = c)); q.forEach((v, i) => (I[i] = ng[v])); for (const v of I) map[v] < 0 && (map[v] = m++); }
  const lay = (A, s, T, f) => { const r = new T(m * s); for (let i = 0; i < n; i++) if (map[i] >= 0) for (let c = 0; c < s; c++) r[map[i] * s + c] = f(A[i * s + c]); return r; },
    q = P.reduce((v, z) => Math.max(v, Math.abs(z)), 0) / 32767;
  ra[t] = {
    n: m, q,
    p: b64(lay(P, 3, Int16Array, (v) => Math.round(v / q))), nr: b64(lay(N, 3, Int8Array, (v) => Math.round(v * 127))), uv: b64(lay(U, 2, Uint16Array, (v) => Math.round(v * 65535))),
    j1: b64(lay(j1, 1, Uint8Array, (v) => v)), j2: b64(lay(j2, 1, Uint8Array, (v) => v)), w: b64(lay(w1, 1, Uint8Array, (v) => Math.round(v * 255))),
    lv: lv.map(([I, e]) => ({ c: I.length, e, i: b64(vint(I.map((v) => map[v]))) })),
    ten: j.ten, goc: j.goc, banh: j.banh, diem: j.diem,
  };
  console.log(t, "đỉnh", m, "tam giác", lv.map(([I, e]) => I.length / 3 + "@" + e).join(" "));
}
const tron = (v) => JSON.parse(JSON.stringify(v, (k, z) => (typeof z === "number" ? +z.toFixed(k === "q" ? 9 : 5) : z)));
fs.writeFileSync(RA, `/* Sáu xe của V49: lưới, khớp, mức chi tiết, ảnh ghép. Sinh bằng tools/xe_moi, không sửa tay. */\nwindow.__XE = ${JSON.stringify({ anh: { mau: "data:image/webp;base64," + mau.toString("base64"), phap: "data:image/webp;base64," + phap.toString("base64"), mr: "data:image/webp;base64," + mr.toString("base64") }, loai: tron(ra) })};\n`);
console.log("tệp", fs.statSync(RA).size);
