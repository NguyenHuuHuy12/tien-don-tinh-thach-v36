// Giáp vai nhiều khớp cho Bạt Sơn: vòm lớn + 4 tấm trượt mỗi bên. Hình học dựng theo hệ toạ độ gắn với xương 05_Shoulder.L/R
// của GLB gốc (trục xương: x=ngang, y=-z thế giới (về sau), z=lên). Xuất JSON (nén gzip) cho game.
import { THREE, block, dome, torus, cyl, hex, ngon } from './kit.mjs';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const S0 = V(.451, 2.286, 0);                 // gốc xương 05_Shoulder.L (toạ độ thế giới, tư thế bind)
const J = V(.488, 2.218, 0);                  // khớp vai thật (xương 06_UpperArm.L)
const AX = V(.179, -.395, 0).normalize();     // trục cánh tay trên (từ khớp xuống khuỷu)
const ARM_ANG = Math.atan2(AX.x, -AX.y);      // góc nghiêng ra ngoài so với phương thẳng đứng
const frameOf = (p, ez) => new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, ez)), V(1, 1, 1));
// hệ thế giới (x ngang, y lên, z ra trước) -> hệ xương (x, -z, y), xoay đúng +90° quanh X
const toBone = new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1);
function prep(g, M, pivotW) {                 // g trong khung cục bộ của bộ phận; M đặt vào thế giới; pivotW là điểm xoay
  g = g.index ? g.toNonIndexed() : g.clone(); g.deleteAttribute('uv'); g.deleteAttribute('color');
  g.applyMatrix4(M); g.translate(-pivotW.x, -pivotW.y, -pivotW.z); g.applyMatrix4(toBone); return g;
}
function uvOf(g) {
  const P = g.attributes.position, N = g.attributes.normal, n = P.count, uv = new Float32Array(n * 2), k = 1.4;
  for (let i = 0; i < n; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), nz = Math.abs(N.getZ(i)), x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    if (nz >= nx && nz >= ny) { uv[i * 2] = x * k; uv[i * 2 + 1] = y * k; } else if (nx >= ny) { uv[i * 2] = y * k; uv[i * 2 + 1] = z * k; } else { uv[i * 2] = x * k; uv[i * 2 + 1] = z * k; } }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
function pack(parts) {                        // parts: {mat: [geo...]} -> mảng {m, p, n, u, i}
  const out = [];
  for (const [m, list] of Object.entries(parts)) {
    if (!list.length) continue; const g = uvOf(mergeGeometries(list.map(x => { x.computeVertexNormals && 0; return x; })));
    const b = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
    out.push({ m, p: b(g.attributes.position.array), n: b(g.attributes.normal.array), u: b(g.attributes.uv.array), nv: g.attributes.position.count });
  }
  return out;
}
const add = (o, m, g) => ((o[m] ||= []).push(g));
// ---- vòm ----
function buildDome() {
  const C = V(.56, 2.30, 0), TILT = -.60, F = frameOf(C, TILT), parts = {};
  const sc = (R, y, ry = .34) => R * Math.sqrt(Math.max(.01, 1 - (y / ry) ** 2));
  add(parts, 'Titanium carbide', prep(dome(.38, .34, .44, 30, 12), F, J));
  const FS = (g, M) => { const m = new THREE.Matrix4().multiplyMatrices(F, M); return [g, m]; };
  const ringM = (y, sy = 1.16) => new THREE.Matrix4().compose(V(0, y, 0), new THREE.Quaternion(), V(1, 1, sy));
  { const [g, m] = FS(torus(.385, .034, 32, 8, 'y'), ringM(0)); add(parts, 'Tungsten', prep(g, m, J)); }
  for (const y of [.10, .20]) { const [g, m] = FS(torus(sc(.38, y) + .004, .011, 32, 6, 'y'), ringM(y)); add(parts, 'Signal orange', prep(g, m, J)); }
  for (const y of [.16, .26]) { const [g, m] = FS(torus(sc(.38, y) + .002, .018, 28, 6, 'y'), ringM(y)); add(parts, 'Basalt alloy', prep(g, m, J)); }
  { const [g, m] = FS(cyl(.045, .05, .05, 14), new THREE.Matrix4().makeTranslation(0, .34, 0)); add(parts, 'Ion cell', prep(g, m, J)); }
  { const [g, m] = FS(torus(.062, .014, 16, 6, 'y'), new THREE.Matrix4().makeTranslation(0, .322, 0)); add(parts, 'Tungsten', prep(g, m, J)); }
  // sống nổi dọc đỉnh vòm (trước-sau) và 6 đinh tán quanh vành
  { const g = block(.06, .50, .08, .62, .045, { c: .015, b: .006 }); g.rotateX(PI / 2); g.rotateY(PI / 2); g.rotateX(0);
    const m = new THREE.Matrix4().multiplyMatrices(F, new THREE.Matrix4().compose(V(0, .322, 0), new THREE.Quaternion(), V(1, 1, 1))); add(parts, 'Basalt alloy', prep(new THREE.BoxGeometry(.05, .045, .62), m, J)); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + .2, r = .385 * 1.0; const m = new THREE.Matrix4().multiplyMatrices(F, new THREE.Matrix4().compose(V(Math.cos(a) * r, .02, Math.sin(a) * r * 1.16), new THREE.Quaternion(), V(1, 1, 1))); add(parts, 'Machined edges', prep(hex(.028, .05, { b: .006 }), m, J)); }
  return { pivot: pivotBone(), f: .22, parts: pack(parts) };
}
const pivotBone = () => { const p = J.clone().sub(S0); return [p.x, -p.z, p.y]; };
// ---- 4 tấm trượt dọc cánh tay trên ----
function buildLames() {
  const T = [-.02, .06, .14, .22], W = [[.52, .56], [.49, .53], [.46, .50], [.43, .47]], mats = ['Tungsten', 'Basalt alloy', 'Tungsten', 'Titanium carbide'], F = [.34, .5, .66, .8], out = [];
  for (let i = 0; i < 4; i++) {
    const P = J.clone().add(AX.clone().multiplyScalar(T[i])), parts = {}, M = new THREE.Matrix4().compose(P, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, ARM_ANG)), V(1, 1, 1));
    const [w, d] = W[i];
    add(parts, mats[i], prep(block(w - .04, d - .04, w, d, .085, { c: .10, b: .014 }), M, J));
    const strip = new THREE.Matrix4().multiplyMatrices(M, new THREE.Matrix4().makeTranslation(0, -.034, d / 2 - .004));
    add(parts, 'Signal orange', prep(block(w * .62, .014, w * .66, .014, .018, { c: .004, b: .002 }), strip, J));
    for (const sx of [-1, 1]) { const pin = new THREE.Matrix4().multiplyMatrices(M, new THREE.Matrix4().compose(V(sx * (w / 2 + .004), 0, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, 0)), V(1, 1, 1))); add(parts, 'Old bronze', prep(cyl(.026, .026, d * .55, 10), pin, J)); }
    out.push({ pivot: pivotBone(), f: F[i], parts: pack(parts) });
  }
  return out;
}
const L = { dome: buildDome(), lames: buildLames() };
mkdirSync('out', { recursive: true });
const json = JSON.stringify({ L, rest: [AX.x, 0, AX.y] });
writeFileSync('out/bs_pauld.json', json); writeFileSync('out/bs_pauld.json.gz', gzipSync(Buffer.from(json), { level: 9 }));
let nv = 0; for (const p of L.dome.parts) nv += p.nv; for (const l of L.lames) for (const p of l.parts) nv += p.nv;
console.log('bs_pauld: tam giác mỗi bên ≈', nv / 3, 'JSON', json.length, 'gz', gzipSync(Buffer.from(json), { level: 9 }).length);
