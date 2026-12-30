// Bộ dựng nhân vật giáp nặng: khối vát cạnh (ConvexGeometry), khung xương nhiều khớp, xuất GLB có skin (mỗi đỉnh gắn 1 xương).
import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
export { THREE };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const PI = Math.PI;
export const frameOf = (p, e) => new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(e[0], e[1], e[2], 'YXZ')), V(1, 1, 1));
// đoạn trụ rỗng một phần (dải sơn, vỏ bình): bán kính r, cao h, góc a0..a1
export function shell(r, h, a0, a1, seg = 10) { const g = new THREE.CylinderGeometry(r, r, h, seg, 1, false, a0, a1 - a0); return g; }

/* ---------- khối hình ---------- */
// khối vát cạnh, đáy và đỉnh có kích thước riêng; h theo trục Y; zt/zb, xt/xb là độ lệch của đỉnh/đáy
export function block(wt, dt, wb, db, h, { c = .03, b = .012, zt = 0, zb = 0, xt = 0, xb = 0 } = {}) {
  const pts = [];
  const ring = (y, w, d, z, x, i) => {
    const hx = Math.max(.002, w / 2 - i), hz = Math.max(.002, d / 2 - i), k = Math.max(.001, Math.min(c, hx * .7, hz * .7));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) pts.push(V(x + sx * hx, y, z + sz * (hz - k)), V(x + sx * (hx - k), y, z + sz * hz));
  };
  ring(-h / 2, wb, db, zb, xb, b); ring(-h / 2 + b, wb, db, zb, xb, 0); ring(h / 2 - b, wt, dt, zt, xt, 0); ring(h / 2, wt, dt, zt, xt, b);
  return new ConvexGeometry(pts);
}
export const box = (w, h, d, o) => block(w, d, w, d, h, o);
// lăng trụ đa giác lồi trong mặt XZ, cao h (trục Y), vát mép b
export function prism(poly, h, { b = .01, top = 1 } = {}) {
  const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cz = poly.reduce((s, p) => s + p[1], 0) / poly.length, pts = [];
  const at = (y, k, sc = 1) => { for (const [x, z] of poly) { const dx = (x - cx), dz = (z - cz), l = Math.hypot(dx, dz) || 1; pts.push(V(cx + dx * sc - dx / l * k, y, cz + dz * sc - dz / l * k)); } };
  at(-h / 2, b); at(-h / 2 + b, 0); at(h / 2 - b, 0, top); at(h / 2, b, top);
  return new ConvexGeometry(pts);
}
export const ngon = (n, r, rot = 0) => Array.from({ length: n }, (_, i) => [Math.cos(rot + i / n * 2 * PI) * r, Math.sin(rot + i / n * 2 * PI) * r]);
export const hex = (r, h, o) => prism(ngon(6, r, PI / 6), h, o);
export function cyl(rt, rb, h, seg = 14, axis = 'y') {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1);
  if (axis === 'x') g.rotateZ(PI / 2); else if (axis === 'z') g.rotateX(PI / 2);
  return g;
}
export function sph(r, sx = 1, sy = 1, sz = 1, ws = 18, hs = 12) { const g = new THREE.SphereGeometry(r, ws, hs); g.scale(sx, sy, sz); return g; }
// vòm bán cầu (đáy phẳng, có nắp đáy): bán kính rx,rz, cao ry
export function dome(rx, ry, rz, ws = 28, hs = 10) {
  const top = new THREE.SphereGeometry(1, ws, hs, 0, 2 * PI, 0, PI / 2), cap = new THREE.CircleGeometry(1, ws); cap.rotateX(PI / 2);
  const g = mergeGeometries([top.toNonIndexed(), cap.toNonIndexed()]); g.scale(rx, ry, rz); return g;
}
export function torus(R, r, seg = 24, tube = 8, axis = 'y') { const g = new THREE.TorusGeometry(R, r, tube, seg); if (axis === 'y') g.rotateX(PI / 2); else if (axis === 'x') g.rotateY(PI / 2); return g; }
// hình ép từ đường viền 2D bất kỳ (nằm mặt XY, dày theo Z)
export function ext(poly, depth, bevel = 0) {
  const s = new THREE.Shape(poly.map(p => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 6 });
  g.translate(0, 0, -depth / 2); return g;
}
export function tube(pts, r, seg = 8, rad = 6, closed = false) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), closed); return new THREE.TubeGeometry(curve, seg, r, rad, closed);
}

/* ---------- vật liệu ---------- */
export function makeMats() {
  const std = (name, color, rough, metal, extra = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra }); m.name = name; return m; };
  return {
    dark: std('giap_xam_toi_g', 0x464950, .52, .62),
    mid: std('giap_xam_g', 0x6a6e78, .48, .66),
    light: std('giap_xam_sang_g', 0x969aa5, .42, .72),
    orange: std('son_cam_g', 0xe0661a, .5, .3),
    black: std('cao_su_den', 0x1a1c21, .78, .1),
    steel: std('thep_g', 0x8b9099, .34, .9),
    brass: std('dong_g', 0x7d5d33, .42, .85),
    cyan: std('den_xanh', 0x0a3b44, .35, 0, { emissive: 0x38e8ff, emissiveIntensity: 1.8 }),
    flame: std('den_cam', 0x4a1a05, .4, 0, { emissive: 0xff6a10, emissiveIntensity: 2.0 }),
    green: std('den_luc', 0x0b3a14, .4, 0, { emissive: 0x6dff3a, emissiveIntensity: 1.9 }),
    white: std('son_trang_g', 0xcfcfc8, .55, .2),
  };
}

/* ---------- bộ dựng khung xương ---------- */
// Mọi xương khai báo bằng toạ độ THẾ GIỚI ở tư thế gốc (bind) + góc quay gốc; bộ phận có thể vẽ theo trục thế giới (mặc định)
// hoặc theo trục xương (local:true). pair:true tạo thêm bản đối xứng qua mặt YZ gắn vào xương '.R'.
export class Rig {
  constructor() { this.bones = {}; this.info = {}; this.order = []; this.parts = []; this.root = null; this.mats = makeMats(); }
  joint(name, parent, pos, euler = [0, 0, 0]) {
    const wq = euler.isQuaternion ? euler.clone() : new THREE.Quaternion().setFromEuler(new THREE.Euler(euler[0], euler[1], euler[2], 'YXZ')), b = new THREE.Bone(); b.name = name;
    if (parent) {
      const pi = this.info[parent]; if (!pi) throw new Error('chưa có xương cha ' + parent);
      const iq = pi.q.clone().invert(); b.position.copy(V(...pos).sub(pi.p).applyQuaternion(iq)); b.quaternion.copy(iq.multiply(wq)); this.bones[parent].add(b);
    } else { b.position.set(...pos); b.quaternion.copy(wq); this.root = b; }
    this.bones[name] = b; this.info[name] = { p: V(...pos), q: wq }; this.order.push(name); return b;
  }
  // xương trái + phải đối xứng; paired=true nghĩa là cha cũng có cặp .L/.R
  jointLR(base, parent, pos, euler = [0, 0, 0], paired = true) {
    this.joint(base + '.L', paired ? parent + '.L' : parent, pos, euler);
    this.joint(base + '.R', paired ? parent + '.R' : parent, [-pos[0], pos[1], pos[2]], [euler[0], -euler[1], -euler[2]]);
  }
  part(bone, geo, mat, p = [0, 0, 0], r = [0, 0, 0], o = {}) { this.parts.push({ bone, geo, mat, p, r, s: o.s || [1, 1, 1], local: !!o.local, pair: false, frame: o.frame, q: o.q }); return this; }
  pair(bone, geo, mat, p = [0, 0, 0], r = [0, 0, 0], o = {}) { this.parts.push({ bone, geo, mat, p, r, s: o.s || [1, 1, 1], local: !!o.local, pair: true, frame: o.frame, q: o.q }); return this; }
  build() {
    const names = this.order, idx = Object.fromEntries(names.map((n, i) => [n, i])), bones = names.map(n => this.bones[n]);
    this.root.updateMatrixWorld(true);
    const buckets = {}, add = (g, boneName, mat) => {
      g.deleteAttribute('uv'); g.deleteAttribute('color');
      const cnt = g.attributes.position.count, si = new Uint16Array(cnt * 4), sw = new Float32Array(cnt * 4);
      for (let i = 0; i < cnt; i++) { si[i * 4] = idx[boneName]; sw[i * 4] = 1; }
      g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
      const uv = new Float32Array(cnt * 2), P = g.attributes.position, N = g.attributes.normal, k = 1.4;
      for (let i = 0; i < cnt; i++) {
        const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), nz = Math.abs(N.getZ(i)), x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        if (ny >= nx && ny >= nz) { uv[i * 2] = x * k; uv[i * 2 + 1] = z * k; } else if (nx >= nz) { uv[i * 2] = z * k; uv[i * 2 + 1] = y * k; } else { uv[i * 2] = x * k; uv[i * 2 + 1] = y * k; }
      }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      (buckets[mat] ||= []).push(g);
    };
    for (const pt of this.parts) {
      const inf = this.info[pt.bone]; if (!inf) throw new Error('thiếu xương ' + pt.bone); if (!this.mats[pt.mat]) throw new Error('thiếu vật liệu ' + pt.mat);
      let g = pt.geo.index ? pt.geo.toNonIndexed() : pt.geo.clone();
      const base = new THREE.Matrix4().compose(inf.p, pt.local ? inf.q : new THREE.Quaternion(), V(1, 1, 1));
      const loc = new THREE.Matrix4().compose(V(...pt.p), pt.q || new THREE.Quaternion().setFromEuler(new THREE.Euler(pt.r[0], pt.r[1], pt.r[2], 'YXZ')), V(...pt.s));
      base.multiply(pt.frame || new THREE.Matrix4()); g.applyMatrix4(base.multiply(loc));
      add(g, pt.bone, pt.mat);
      if (pt.pair) {
        const m = g.clone(); m.applyMatrix4(new THREE.Matrix4().makeScale(-1, 1, 1));
        const p = m.attributes.position, n = m.attributes.normal;
        for (let i = 0; i < p.count; i += 3) for (const a of [p, n]) { const x = a.getX(i + 1), y = a.getY(i + 1), z = a.getZ(i + 1); a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2)); a.setXYZ(i + 2, x, y, z); }
        const rb = pt.bone.replace(/\.L(?=\.|$)/, '.R'); if (!this.info[rb]) throw new Error('thiếu xương đối xứng ' + rb);
        add(m, rb, pt.mat);
      }
    }
    const skeleton = new THREE.Skeleton(bones), group = new THREE.Group(); group.name = 'nhan_vat'; group.add(this.root);
    let tris = 0;
    for (const [mat, list] of Object.entries(buckets)) {
      const geo = mergeGeometries(list); tris += geo.attributes.position.count / 3;
      const sm = new THREE.SkinnedMesh(geo, this.mats[mat]); sm.name = this.mats[mat].name; sm.frustumCulled = false; group.add(sm); sm.bind(skeleton, new THREE.Matrix4());
    }
    group.updateMatrixWorld(true);
    return { group, skeleton, tris, bones: names.length };
  }
}
export async function exportGLB(group, path) {
  group.traverse(o => { const g = o.geometry; if (g && !g.index) { const n = g.attributes.position.count; g.setIndex(new THREE.BufferAttribute(n > 65535 ? Uint32Array.from({ length: n }, (_, i) => i) : Uint16Array.from({ length: n }, (_, i) => i), 1)); } });
  const { writeFileSync } = await import('node:fs');
  globalThis.FileReader ||= class { readAsArrayBuffer(b) { b.arrayBuffer().then(r => { this.result = r; this.onloadend?.(); }); } readAsDataURL(b) { b.arrayBuffer().then(r => { this.result = 'data:application/octet-stream;base64,' + Buffer.from(r).toString('base64'); this.onloadend?.(); }); } };
  group.traverse(o => { o.userData = {}; });
  const glb = await new GLTFExporter().parseAsync(group, { binary: true, trs: true });
  writeFileSync(path, Buffer.from(glb)); return glb.byteLength;
}
