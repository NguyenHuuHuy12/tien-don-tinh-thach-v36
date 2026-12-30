// Hỏa Ngục (Inferno SM-02): hai súng phun lửa, hai bình nhiên liệu cam sau lưng, vai tròn cam có biểu tượng lửa.
import { THREE, Rig, block, box, prism, hex, ngon, cyl, sph, dome, torus, ext, tube, shell, PI } from './kit.mjs';
import { makeBody, armorBody, dirOf, at } from './body.mjs';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const TILT = .26;
export function buildInferno() {
  const r = makeBody({ arm: { L: { eU: [0, 0, .12], eF: [-.95, -.12, 0] }, R: { eU: [0, 0, -.12], eF: [-.95, .12, 0] } } });
  const flame = [[0, .17], [.06, .08], [.09, 0], [.09, -.07], [.04, -.13], [-.03, -.16], [-.08, -.10], [-.09, -.02], [-.05, .05], [-.01, .09]];
  armorBody(r, { emblem: ext(flame, .014), pauld: 'orange', lame: 'dark', crest: 'orange', shin: 'orange', thighAccent: 'orange', forearmAccent: 'orange' });
  // ---- súng phun lửa (xương gun/vent/muzzle, trục cục bộ: nòng +Z) ----
  const hand = at(r, 'hand.L', [0, -.12, -.03]);
  r.jointLR('gun', 'hand', hand, [TILT, 0, 0]);
  r.jointLR('vent', 'gun', at(r, 'gun.L', [0, .12, .96]), [TILT, 0, 0]);
  r.jointLR('muzzle', 'gun', at(r, 'gun.L', [0, .12, 1.16]), [TILT, 0, 0]);
  r.jointLR('hoseport', 'gun', at(r, 'gun.L', [.17, .12, .04]), [TILT, 0, 0]);
  const LC = { local: true };
  r.pair('gun.L', block(.075, .075, .09, .09, .26, { c: .02 }), 'black', [0, -.11, -.01], [0, 0, 0], LC);
  r.pair('gun.L', box(.03, .03, .10), 'black', [0, -.01, .09], [0, 0, 0], LC);
  r.pair('gun.L', box(.25, .21, .52), 'dark', [0, .115, .20], [0, 0, 0], LC);
  r.pair('gun.L', box(.20, .04, .48), 'mid', [0, .235, .20], [0, 0, 0], LC);
  for (const sx of [-1, 1]) r.pair('gun.L', box(.03, .15, .34), 'mid', [sx * .135, .12, .17], [0, 0, 0], LC);
  for (const z of [.02, .40]) r.pair('gun.L', box(.03, .10, .03), 'steel', [0, .31, z], [0, 0, 0], LC);
  r.pair('gun.L', box(.04, .035, .46), 'steel', [0, .355, .21], [0, 0, 0], LC);
  for (const sx of [-1, 1]) r.pair('gun.L', box(.014, .055, .26), 'cyan', [sx * .152, .13, .20], [0, 0, 0], LC);
  r.pair('gun.L', cyl(.05, .05, .13, 12, 'x'), 'brass', [.18, .12, .04], [0, 0, 0], LC);
  r.pair('gun.L', cyl(.115, .115, .46, 20, 'z'), 'dark', [0, .12, .70], [0, 0, 0], LC);
  for (const z of [.50, .86]) r.pair('gun.L', torus(.12, .022, 22, 8, 'z'), 'steel', [0, .12, z], [0, 0, 0], LC);
  r.pair('gun.L', cyl(.08, .08, .18, 14, 'z'), 'black', [0, .12, .50], [0, 0, 0], LC);
  // đoạn tản nhiệt xoay (xương vent) có khe lửa phát sáng
  r.pair('vent.L', cyl(.14, .14, .30, 20, 'z'), 'mid', [0, 0, 0], [0, 0, 0], LC);
  for (const z of [-.07, .07]) for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI + (z > 0 ? PI / 8 : 0); r.pair('vent.L', box(.05, .045, .065), 'flame', [Math.cos(a) * .14, Math.sin(a) * .14, z], [0, 0, 0], { local: true, frame: new THREE.Matrix4().makeRotationZ(a - PI / 2).setPosition(0, 0, 0) });
    }
  r.pair('muzzle.L', torus(.118, .026, 22, 8, 'z'), 'steel', [0, 0, -.03], [0, 0, 0], LC);
  r.pair('muzzle.L', cyl(.088, .088, .02, 18, 'z'), 'flame', [0, 0, -.02], [0, 0, 0], LC);
  for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; r.pair('muzzle.L', box(.03, .03, .09), 'dark', [Math.cos(a) * .13, Math.sin(a) * .13, -.08], [0, 0, 0], LC); }
  // ---- ba lô: khung + 2 bình nhiên liệu ----
  r.part('pack', block(.78, .18, .78, .18, .86, { c: .06 }), 'dark', [0, .02, -.04]);
  r.part('pack', block(.12, .06, .10, .06, .60, { c: .03 }), 'cyan', [0, .06, -.15], [0, 0, 0]);
  for (const sx of [-1, 1]) { r.part('pack', box(.05, .70, .07), 'steel', [sx * .40, .0, -.04]); }
  r.jointLR('tank', 'pack', [.23, 2.20, -.72], [0, 0, 0], false);
  r.pair('tank.L', cyl(.20, .20, .98, 26), 'orange', [0, 0, 0]);
  r.pair('tank.L', sph(.20, 1, .5, 1, 22, 8), 'orange', [0, .49, 0]); r.pair('tank.L', sph(.20, 1, .5, 1, 22, 8), 'orange', [0, -.49, 0]);
  for (const y of [-.30, .30]) r.pair('tank.L', torus(.205, .022, 26, 8, 'y'), 'steel', [0, y, 0]);
  r.pair('tank.L', cyl(.055, .06, .09, 12), 'brass', [0, .57, 0]); r.pair('tank.L', cyl(.085, .085, .035, 14), 'steel', [0, .62, 0]);
  for (let k = 0; k < 6; k++) { const c = PI + (k - 2.5) * .20; r.pair('tank.L', shell(.207, .13, c - .42, c + .42, 8), 'white', [0, .27 - k * .11, 0]); }   // sọc trắng chéo
  r.pair('tank.L', block(.07, .22, .07, .22, .06, { c: .02 }), 'cyan', [.20, .0, -.04]);
  // ---- biểu tượng lửa trên vai ----
  // ---- ống dẫn nhiên liệu: chuỗi 8 đốt (xương hose) ----
  const N = 8;
  for (const [sd, sx] of [['L', 1], ['R', -1]]) {
    const P0 = V(sx * .23, 2.78, -.72), P3 = V(...at(r, 'hoseport.' + sd, [0, 0, 0]));
    const cv = new THREE.CubicBezierCurve3(P0, P0.clone().add(V(sx * .30, .34, 0)), P3.clone().add(V(sx * .30, .55, -.35)), P3);
    const pts = Array.from({ length: N + 1 }, (_, i) => cv.getPoint(i / N));
    for (let i = 0; i < N; i++) {
      const d = pts[i + 1].clone().sub(pts[i]), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
      r.joint(`hose${sd}${i + 1}`, 'root', pts[i].toArray(), q);
      r.part(`hose${sd}${i + 1}`, cyl(.05, .05, len * 1.04, 10), 'black', [0, len / 2, 0], [0, 0, 0], { local: true });
      r.part(`hose${sd}${i + 1}`, cyl(.063, .063, .035, 12), 'brass', [0, .0, 0], [0, 0, 0], { local: true });
      r.part(`hose${sd}${i + 1}`, torus(.054, .009, 12, 5, 'y'), 'steel', [0, len * .5, 0], [0, 0, 0], { local: true });
    }
  }
  return r;
}
