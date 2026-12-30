// Bộ khối chi tiết cao: khối bo tròn cạnh, tiện tròn (lathe), đinh tán, ống gân, lưới, đế giày. Pháp tuyến gãy theo góc để mặt phẳng sắc, cạnh bo mượt.
import { THREE } from '../kit.mjs';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE, mergeGeometries };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const PI = Math.PI;
export let Q = 1;                       // hệ số độ mịn chung
export const setQ = q => { Q = q; };
const crease = (g, a = 38) => { const n = toCreasedNormals(g.index ? g : g, a * PI / 180); n.deleteAttribute('uv'); return n; };
const clean = g => { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); return g; };

/* khối vát/bo: đáy (wb,db) đỉnh (wt,dt) cao h; r = bán kính bo góc ngang, b = bán kính bo cạnh trên/dưới */
export function rblock(wt, dt, wb, db, h, { r = .03, b = .015, zt = 0, zb = 0, xt = 0, xb = 0, seg, bseg } = {}) {
  seg = seg || Math.max(3, Math.round(5 * Q)); bseg = bseg || Math.max(2, Math.round(3 * Q));
  const pts = [];
  const ring = (y, w, d, z, x, inset) => {
    const hx = Math.max(.003, w / 2 - inset), hz = Math.max(.003, d / 2 - inset), rr = Math.max(.001, Math.min(r, hx * .9, hz * .9));
    for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
      const cx = x + sx * (hx - rr), cz = z + sz * (hz - rr), a0 = Math.atan2(sz, sx) - PI / 4;
      for (let i = 0; i <= seg; i++) { const a = a0 + i / seg * PI / 2; pts.push(V(cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr)); }
    }
  };
  const bb = Math.min(b, h * .45);
  for (let i = 0; i <= bseg; i++) {             // cung bo cạnh dưới và trên
    const a = i / bseg * PI / 2, ins = bb * (1 - Math.sin(a)), dy = bb * (1 - Math.cos(a));
    const tb = (dy) / h;
    ring(-h / 2 + dy, wb + (wt - wb) * tb, db + (dt - db) * tb, zb + (zt - zb) * tb, xb + (xt - xb) * tb, ins);
    ring(h / 2 - dy, wt + (wb - wt) * tb, dt + (db - dt) * tb, zt + (zb - zt) * tb, xt + (xb - xt) * tb, ins);
  }
  return crease(new ConvexGeometry(pts), 33);
}
export const rbox = (w, h, d, o = {}) => rblock(w, d, w, d, h, o);
/* lăng trụ đa giác lồi (mặt XZ), bo cạnh */
export function rprism(poly, h, { b = .012, bseg, top = 1 } = {}) {
  bseg = bseg || Math.max(2, Math.round(3 * Q));
  const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cz = poly.reduce((s, p) => s + p[1], 0) / poly.length, pts = [];
  // làm tròn góc đa giác
  const at = (y, ins, sc) => {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], dx = p[0] - cx, dz = p[1] - cz, l = Math.hypot(dx, dz) || 1;
      pts.push(V(cx + dx * sc - dx / l * ins, y, cz + dz * sc - dz / l * ins));
    }
  };
  for (let i = 0; i <= bseg; i++) { const a = i / bseg * PI / 2, ins = b * (1 - Math.sin(a)), dy = b * (1 - Math.cos(a)); at(-h / 2 + dy, ins, 1); at(h / 2 - dy, ins, top); }
  return crease(new ConvexGeometry(pts), 33);
}
export const ngon = (n, r, rot = 0, sx = 1, sz = 1) => Array.from({ length: n }, (_, i) => [Math.cos(rot + i / n * 2 * PI) * r * sx, Math.sin(rot + i / n * 2 * PI) * r * sz]);
/* tiện tròn quanh trục Y: profile [[r,y],...] */
export function lathe(profile, seg, { a0 = 0, a1 = 2 * PI, cr = 40 } = {}) {
  seg = Math.max(6, Math.round((seg || 32) * Q));
  const g = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(Math.max(0, p[0]), p[1])), seg, a0, a1 - a0);
  return crease(clean(g), cr);
}
export const axisTo = (g, axis) => { if (axis === 'x') g.rotateZ(-PI / 2); else if (axis === 'z') g.rotateX(PI / 2); return g; };
/* trụ có bo hai đầu */
export function rcyl(r, h, { b = .01, seg = 32, axis = 'y', r2 } = {}) {
  r2 = r2 ?? r; const n = Math.max(2, Math.round(3 * Q)), p = [[0, -h / 2]];
  for (let i = 0; i <= n; i++) { const a = i / n * PI / 2; p.push([r2 - b + Math.sin(a) * b, -h / 2 + b - Math.cos(a) * b]); }
  for (let i = 0; i <= n; i++) { const a = i / n * PI / 2; p.push([r - b + Math.cos(a) * b, h / 2 - b + Math.sin(a) * b]); }
  p.push([0, h / 2]); return axisTo(lathe(p, seg), axis);
}
export function ring(R, r, { seg = 48, tube = 12, axis = 'y', sy = 1 } = {}) {
  const g = new THREE.TorusGeometry(R, r, Math.max(4, Math.round(tube * Q)), Math.max(8, Math.round(seg * Q)));
  g.rotateX(PI / 2); g.scale(1, sy, 1); clean(g); return axisTo(g, axis);
}
export function sphere(r, { sx = 1, sy = 1, sz = 1, ws = 40, hs = 24, p0 = 0, p1 = PI } = {}) {
  const g = new THREE.SphereGeometry(r, Math.round(ws * Q), Math.round(hs * Q), 0, 2 * PI, p0, p1 - p0); g.scale(sx, sy, sz); return clean(g);
}
/* đinh tán vòm */
export function rivet(r = .016, h = .012, seg = 14) {
  const p = [[0, 0], [r, 0]], n = 4;
  for (let i = 1; i <= n; i++) { const a = i / n * PI / 2; p.push([Math.cos(a) * r, Math.sin(a) * h]); }
  return lathe(p, seg, { cr: 60 });
}
/* bu lông lục giác (đầu hướng +Y) */
export function bolt(r = .018, h = .014) {
  return mergeGeometries([rprism(ngon(6, r, PI / 6), h, { b: .002, bseg: 2 }), (() => { const g = rcyl(r * .45, h * .8, { b: .001, seg: 10 }); g.translate(0, h * .6, 0); return g; })()]);
}
/* ống gân dọc trục Y, dài len, gân sóng */
export function ribTube(len, r, { ribs = 10, amp = .12, seg = 20, steps } = {}) {
  steps = steps || ribs * 6; const p = [[0, 0]];
  for (let i = 0; i <= steps; i++) { const t = i / steps; p.push([r * (1 + amp * .5 * (1 - Math.cos(t * ribs * 2 * PI))), t * len]); }
  p.push([0, len]); return lathe(p, seg, { cr: 70 });
}
/* hình ép từ đường viền (mặt XY, dày theo Z) có bo */
export function shape(poly, depth, { bevel = .004, bseg = 2, curve = 8 } = {}) {
  const s = new THREE.Shape(poly.map(p => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: Math.max(1, Math.round(bseg * Q)), curveSegments: curve });
  g.translate(0, 0, -depth / 2); return crease(clean(g), 35);
}
/* ống uốn theo đường cong (không xương) */
export function pipe(pts, r, { seg = 40, rad = 14 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)));
  return clean(new THREE.TubeGeometry(c, Math.round(seg * Q), r, Math.round(rad * Q), false));
}
/* biến đổi hình: vị trí, góc YXZ, tỉ lệ */
export function xf(g, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
  g = g.clone(); g.applyMatrix4(new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], 'YXZ')), V(...s))); return g;
}
export const merge = list => mergeGeometries(list.map(g => g.index ? g.toNonIndexed() : g));
