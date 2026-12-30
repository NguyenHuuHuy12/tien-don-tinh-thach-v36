// Hoạt ảnh nướng sẵn cho Hỏa Ngục HD: đứng yên, giơ súng (phun lửa), xoay thân, đi bộ, chạy. Góc quay khai báo theo trục thế giới ở tư thế gốc.
import { THREE } from '../kit.mjs';
import { PTS, hoseCurve } from './inferno_hd.mjs';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const E = (x, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const pos = x => Math.max(0, x);
// mỗi hàm trả về {rot:{bone:[x,y,z]}, off:{bone:[x,y,z]}, spin:{bone:a}}
const LEGS = (o, s, th, kn, an = null, roll = 0) => { o.rot['thigh.' + s] = [-th, 0, roll]; o.rot['knee.' + s] = [kn, 0, 0]; o.rot['ankle.' + s] = [an ?? (th - kn) * .9, 0, -roll]; };
const ARMS = (o, s, sx, ua, fa, hd = 0, yaw = 0, roll = 0) => { o.rot['upperarm.' + s] = [ua, yaw, sx * roll]; o.rot['forearm.' + s] = [fa, 0, 0]; o.rot['hand.' + s] = [hd, 0, 0];
  o.rot['lame1.' + s] = [ua * .22, yaw * .2, sx * roll * .25]; o.rot['lame2.' + s] = [ua * .18, 0, sx * roll * .2]; o.rot['lame3.' + s] = [ua * .16, 0, sx * roll * .15]; };
export const CLIPS = {
  dung_yen: { T: 3, f(t, T) { const p = t / T * 2 * Math.PI, o = { rot: {}, off: {} }, b = Math.sin(p);
    o.rot.chest = [-.015 * b, 0, 0]; o.rot.spine = [.01 * b, 0, 0]; o.rot.head = [.02 * Math.sin(p + 1), .06 * Math.sin(p * .5) * 0, 0]; o.off.pelvis = [0, -.006 * (1 - Math.cos(p)), 0];
    for (const [s, sx] of [['L', 1], ['R', -1]]) { ARMS(o, s, sx, .02 * b, .03 * b, 0, 0, .02 * (1 + b) * .5); LEGS(o, s, .02, .05 + .01 * (1 - Math.cos(p))); o.rot['clavicle.' + s] = [0, 0, sx * .01 * b]; }
    return o; } },
  gio_sung: { T: 3.6, fire: [.95, 2.75], f(t) { const o = { rot: {}, off: {}, spin: {} }, u = sm(t / .8) * (1 - sm((t - 2.8) / .8)), hold = t > .8 && t < 2.8;
    const rec = hold ? Math.sin(t * 47) * .012 + Math.sin(t * 23) * .008 : 0;
    o.rot.pelvis = [0, 0, 0]; o.off.pelvis = [0, -.07 * u, -.02 * u]; o.rot.spine = [.05 * u, 0, 0]; o.rot.chest = [-.06 * u + rec, 0, 0]; o.rot.head = [-.05 * u, 0, 0];
    for (const [s, sx] of [['L', 1], ['R', -1]]) { ARMS(o, s, sx, -.78 * u + rec * 2, -.30 * u - rec, .10 * u, -sx * .10 * u, .04 * u); o.rot['clavicle.' + s] = [0, 0, sx * .06 * u];
      o.rot['thigh.' + s] = [.0 + .10 * u * (s === 'L' ? -1 : 1) * -1, 0, sx * .07 * u]; o.rot['knee.' + s] = [.22 * u, 0, 0]; o.rot['ankle.' + s] = [-.14 * u - (s === 'L' ? -.10 : .10) * u, 0, -sx * .07 * u];
      o.spin['vent.' + s] = hold ? (t - .8) * 9 : 0; }
    return o; } },
  xoay_than: { T: 4, fire: [.5, 3.5], f(t, T) { const o = { rot: {}, off: {}, spin: {} }, p = t / T * 2 * Math.PI, w = Math.sin(p) * sm(t / .5) * (1 - sm((t - 3.5) / .5) * 0), u = sm(t / .45) * (1 - sm((t - 3.55) / .45));
    const yaw = .75 * Math.sin(p);
    o.off.pelvis = [0, -.05 * u, 0]; o.rot.pelvis = [0, yaw * .15, 0]; o.rot.spine = [.03 * u, yaw * .40, 0]; o.rot.chest = [-.03 * u, yaw * .45, -yaw * .05]; o.rot.head = [0, yaw * .2, 0];
    for (const [s, sx] of [['L', 1], ['R', -1]]) { ARMS(o, s, sx, -.76 * u, -.30 * u, .12 * u, -sx * .08 * u, .03 * u); o.rot['clavicle.' + s] = [0, 0, sx * .04 * u];
      const lead = sx * Math.sin(p) > 0 ? 1 : 0; o.rot['thigh.' + s] = [0, -yaw * .15, sx * .06 * u]; o.rot['knee.' + s] = [.18 * u + .05 * Math.abs(Math.sin(p)), 0, 0]; o.rot['ankle.' + s] = [-.16 * u, yaw * .15, -sx * .06 * u];
      o.spin['vent.' + s] = t * 8; }
    return o; } },
  di_bo: { T: 1.25, f(t, T) { const p = t / T * 2 * Math.PI, o = { rot: {}, off: {} };
    o.off.pelvis = [0, -.035 + .03 * Math.cos(2 * p), 0]; o.rot.pelvis = [.04, .09 * Math.sin(p), .035 * Math.cos(p)]; o.rot.spine = [.03, -.07 * Math.sin(p), -.02 * Math.cos(p)]; o.rot.chest = [.02, -.04 * Math.sin(p), -.015 * Math.cos(p)]; o.rot.head = [-.04, .06 * Math.sin(p), 0];
    for (const [s, sx, ph] of [['L', 1, 0], ['R', -1, Math.PI]]) { const q = p + ph, th = .50 * Math.sin(q), kn = .10 + .78 * Math.pow(pos(Math.cos(q - .5)), 1.6), an = th - kn + .12 * pos(-Math.cos(q)) - .18 * pos(Math.sin(q - 2.2));
      LEGS(o, s, th, kn, -(-th + kn) + an * 0 - .10 * pos(Math.sin(q + .6)) + .08 * pos(Math.sin(q - 2.4)));
      ARMS(o, s, sx, .16 * Math.sin(q) - .06, -.10 - .06 * pos(-Math.sin(q)), 0, 0, .03); o.rot['clavicle.' + s] = [0, 0, sx * .015 * Math.cos(q)]; }
    return o; } },
  chay: { T: .72, f(t, T) { const p = t / T * 2 * Math.PI, o = { rot: {}, off: {} };
    o.off.pelvis = [0, -.08 + .07 * Math.cos(2 * p - .6), .02]; o.rot.pelvis = [.14, .13 * Math.sin(p), .05 * Math.cos(p)]; o.rot.spine = [.12, -.12 * Math.sin(p), -.03 * Math.cos(p)]; o.rot.chest = [.08, -.08 * Math.sin(p), -.02 * Math.cos(p)]; o.rot.head = [-.22, .08 * Math.sin(p), 0];
    for (const [s, sx, ph] of [['L', 1, 0], ['R', -1, Math.PI]]) { const q = p + ph, th = .72 * Math.sin(q) + .12, kn = .25 + 1.25 * Math.pow(pos(Math.cos(q - .7)), 1.3);
      LEGS(o, s, th, kn, -(-th + kn) * .85 - .25 * pos(Math.sin(q + .5)));
      ARMS(o, s, sx, -.42 + .32 * Math.sin(q), -.55 - .15 * pos(Math.sin(q)), .05, 0, .06); o.rot['clavicle.' + s] = [0, 0, sx * .03 * Math.cos(q)]; }
    return o; } },
};
// nướng thành AnimationClip (tên xương đã đổi '.' -> '_')
export function bake(r, group, fps = 30) {
  const names = r.order, bones = names.map(n => r.bones[n]), rest = new Map(bones.map(b => [b, { p: b.position.clone(), q: b.quaternion.clone(), s: b.scale.clone() }]));
  const parentQ = n => { const b = r.bones[n]; return b.parent && b.parent.isBone ? r.info[b.parent.name].q : new THREE.Quaternion(); };
  const nm = n => n.replace(/\./g, '_');
  const out = [];
  for (const [name, C] of Object.entries(CLIPS)) {
    const N = Math.round(C.T * fps), times = [], tr = {};
    for (let f = 0; f <= N; f++) {
      const t = f / N * C.T; times.push(t); const o = C.f(f === N ? 0 : t, C.T);
      for (const b of bones) { const R0 = rest.get(b); b.position.copy(R0.p); b.quaternion.copy(R0.q); b.scale.copy(R0.s); }
      for (const [bn, e] of Object.entries(o.rot)) { const b = r.bones[bn]; if (!b) continue; const P0 = parentQ(bn); b.quaternion.copy(P0.clone().invert().multiply(E(...e)).multiply(P0).multiply(rest.get(b).q)); }
      for (const [bn, d] of Object.entries(o.off || {})) { const b = r.bones[bn]; b.position.add(V(...d)); }
      for (const [bn, a] of Object.entries(o.spin || {})) { const b = r.bones[bn]; b.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a)); }
      group.updateMatrixWorld(true);
      // ống dẫn bám theo bình và cổng súng
      for (const [s, sx] of [['L', 1], ['R', -1]]) {
        const tk = r.bones['tank.' + s], hp = r.bones['hoseport.' + s], gq = new THREE.Quaternion(), tq = new THREE.Quaternion();
        const P0 = V(sx * .14, .36, .02).applyMatrix4(tk.matrixWorld), P3 = V().setFromMatrixPosition(hp.matrixWorld);
        hp.getWorldQuaternion(gq); tk.getWorldQuaternion(tq); const gd = gq.clone().multiply(r.info['hoseport.' + s].q.clone().invert());
        const cv = hoseCurve(P0, P3, sx, V(sx * .62, .22, .12).applyQuaternion(tq), V(sx * .45, .75, -.45).applyQuaternion(gd)), pts = cv.getSpacedPoints(PTS.NH);
        const rp = PTS.hoseRest[s].map(p => V(...p));
        for (let i = 0; i < PTS.NH; i++) { const b = r.bones[`hose${s}${i + 1}`], d = pts[i + 1].clone().sub(pts[i]), L0 = rp[i + 1].distanceTo(rp[i]);
          b.position.copy(pts[i]); b.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); b.scale.set(1, d.length() / L0, 1); }
      }
      for (const b of bones) { const k = (tr[b.name] ||= { p: [], q: [], s: [] }); k.p.push(...b.position.toArray()); k.q.push(...b.quaternion.toArray()); k.s.push(...b.scale.toArray()); }
    }
    const tracks = [];
    for (const b of bones) { const k = tr[b.name], R0 = rest.get(b), moved = a => a.some((v, i) => Math.abs(v - a[i % (a.length / times.length)]) > 1e-5);
      const n = nm(b.name);
      if (b.name === 'pelvis' || b.name.startsWith('hose')) tracks.push(new THREE.VectorKeyframeTrack(n + '.position', times, k.p));
      if (b.name.startsWith('hose')) tracks.push(new THREE.VectorKeyframeTrack(n + '.scale', times, k.s));
      tracks.push(new THREE.QuaternionKeyframeTrack(n + '.quaternion', times, k.q)); }
    out.push(new THREE.AnimationClip(name, C.T, tracks));
  }
  for (const b of bones) { const R0 = rest.get(b); b.position.copy(R0.p); b.quaternion.copy(R0.q); b.scale.copy(R0.s); }
  for (const b of bones) b.name = nm(b.name);
  group.updateMatrixWorld(true);
  return out;
}
