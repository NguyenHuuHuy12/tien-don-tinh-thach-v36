// Thân người giáp nặng dùng chung: khung xương (toạ độ thế giới, tư thế sẵn sàng) + giáp. Hai biến thể gắn thêm ở inferno.mjs / marine.mjs.
import { THREE, Rig, block, box, prism, hex, ngon, cyl, sph, dome, torus, ext, tube, PI, frameOf } from './kit.mjs';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const qOf = e => new THREE.Quaternion().setFromEuler(new THREE.Euler(e[0], e[1], e[2], 'YXZ'));
export const dirOf = (e, d = [0, -1, 0]) => V(...d).applyQuaternion(qOf(e));
// Euler YXZ (z=0) sao cho dirOf(e) = d
export function eulerFor(d) { d = d.clone().normalize(); return [-Math.acos(Math.max(-1, Math.min(1, -d.y))), Math.atan2(d.x, d.z), 0]; }
// IK hai đốt: vai S → cổ tay W, khuỷu quay về phía pole
export function solveArm(S, W, pole, A = .56, B = .55) {
  const d = W.clone().sub(S), L = Math.min(d.length(), A + B - .004), dh = d.normalize(), x = (A * A - B * B + L * L) / (2 * L), h = Math.sqrt(Math.max(A * A - x * x, 0));
  const p = pole.clone().addScaledVector(dh, -pole.dot(dh)).normalize(), E = S.clone().addScaledVector(dh, x).addScaledVector(p, h), Wn = S.clone().addScaledVector(dh, L);
  return { eU: eulerFor(E.clone().sub(S)), eF: eulerFor(Wn.clone().sub(E)) };
}
// toạ độ thế giới của điểm cục bộ (lx,ly,lz) của xương
export const at = (r, bone, l) => { const i = r.info[bone]; return V(...l).applyQuaternion(i.q).add(i.p).toArray(); };

/* tư thế sẵn sàng: tay trái/phải bind riêng (arm = {eU,eF,eH?}) để mỗi nhân vật cầm vũ khí khác nhau */
export function makeBody(opt) {
  const r = new Rig(), J = (n, p, pos, e) => r.joint(n, p, pos, e), JL = (n, p, pos, e, pr = true) => r.jointLR(n, p, pos, e, pr);
  const ST = opt.stance || {};
  J('root', null, [0, 0, 0]); J('pelvis', 'root', [0, 1.46, 0]); J('spine', 'pelvis', [0, 1.60, 0]); J('chest', 'spine', [0, 1.82, 0]);
  J('neck', 'chest', [0, 2.30, .03]); J('head', 'neck', [0, 2.38, .03]);
  const sz = opt.shoulderZ || 0;
  JL('clavicle', 'chest', [.30, 2.14, sz], [0, 0, 0], false); JL('shoulder', 'clavicle', [.68, 2.16, sz]);
  // ba tấm giáp vai trượt (mỗi tấm một xương, quay theo cánh tay)
  JL('lame1', 'shoulder', [.93, 2.02, sz], [0, 0, -.55]); JL('lame2', 'shoulder', [.99, 1.90, sz], [0, 0, -.65]); JL('lame3', 'shoulder', [1.04, 1.78, sz], [0, 0, -.75]);
  // cánh tay: mỗi bên khai báo riêng
  for (const [sd, sx] of [['L', 1], ['R', -1]]) {
    const a = { ...opt.arm[sd] }, up = [sx * .72, 2.12, sz];
    if (a.hold) {   // đặt điểm nắm (p, toạ độ thế giới) của bàn tay vào vị trí cho trước; l = điểm nắm trong hệ bàn tay
      const S = V(...up), l = V(...(a.hold.l || [0, -.12, -.03])), P = V(...a.hold.p), pole = V(...(a.hold.pole || [sx * .5, -1, -.3]));
      let W = P.clone().addScaledVector(dirOf(solveArm(S, P, pole).eF), .12);
      for (let it = 0; it < 8; it++) { const s = solveArm(S, W, pole), hp = W.clone().add(l.clone().applyQuaternion(qOf(s.eF))); W.add(P.clone().sub(hp)); }
      Object.assign(a, solveArm(S, W, pole));
    }
    const eU = a.eU, dU = dirOf(eU), el = V(...up).addScaledVector(dU, .56), eF = a.eF, dF = dirOf(eF), wr = el.clone().addScaledVector(dF, .55);
    J('upperarm.' + sd, 'shoulder.' + sd, up, eU); J('elbowpad.' + sd, 'upperarm.' + sd, el.toArray(), eU);
    J('forearm.' + sd, 'upperarm.' + sd, el.toArray(), eF); J('bracer.' + sd, 'forearm.' + sd, el.clone().addScaledVector(dF, .22).toArray(), eF);
    J('hand.' + sd, 'forearm.' + sd, wr.toArray(), a.eH || eF);
    J('fingerA.' + sd, 'hand.' + sd, at(r, 'hand.' + sd, [0, -.05, -.07]), a.eH || eF); J('fingerB.' + sd, 'fingerA.' + sd, at(r, 'hand.' + sd, [0, -.11, -.10]), a.eH || eF);
    J('thumbA.' + sd, 'hand.' + sd, at(r, 'hand.' + sd, [sx * .08, -.04, .05]), a.eH || eF); J('thumbB.' + sd, 'thumbA.' + sd, at(r, 'hand.' + sd, [sx * .08, -.09, .06]), a.eH || eF);
  }
  // chân
  JL('thigh', 'pelvis', [.33, 1.36, 0], [0, 0, 0], false); JL('knee', 'thigh', [.33, .86, 0]); JL('kneecap', 'thigh', [.33, .86, .02]); JL('shinplate', 'knee', [.33, .80, .19]);
  JL('ankle', 'knee', [.33, .30, 0]); JL('toe', 'ankle', [.33, .20, .24]);
  // váy giáp treo ở thắt lưng
  JL('fskirt', 'pelvis', [.20, 1.42, .40], [0, 0, 0], false); JL('bskirt', 'pelvis', [.20, 1.42, -.38], [0, 0, 0], false); JL('sskirt', 'pelvis', [.50, 1.42, 0], [0, 0, 0], false);
  J('loin', 'pelvis', [0, 1.38, .38]);
  J('pack', 'chest', [0, 2.06, -.46]);
  return r;
}

/* giáp thân người (mọi chi tiết vẽ theo trục thế giới quanh xương) */
const rivet = cyl(.016, .016, .014, 6);
export function rivets(r, bone, pts, mat = 'steel', opt = {}) { for (const p of pts) r.part(bone, rivet, mat, p, opt.r || [PI / 2, 0, 0], opt.o || {}); }
export function armorBody(r, o) {
  const orange = 'orange', D = 'dark', M = 'mid', L = 'light', B = 'black', S = 'steel';
  // ---- đầu: mũ tròn có vành, kính chữ V, đèn tai ----
  r.part('head', dome(.30, .26, .31, 24, 8), D, [0, .08, .02]);
  r.part('head', block(.56, .46, .58, .50, .20, { c: .10, b: .03 }), D, [0, .02, .02]);
  r.part('head', block(.30, .22, .44, .34, .09, { c: .07, b: .02 }), M, [0, .35, .01]);
  r.part('head', block(.09, .56, .12, .50, .06, { c: .02, b: .01 }), o.crest || orange, [0, .38, -.02]);
  r.part('head', block(.40, .13, .44, .16, .22, { c: .07, b: .02, zt: .02 }), D, [0, -.08, .22]);
  r.part('head', block(.30, .1, .34, .12, .12, { c: .05 }), M, [0, -.02, .27]);
  for (let i = 0; i < 4; i++) r.part('head', box(.22, .016, .02), B, [0, -.10 + i * .03, .345]);
  r.part('head', ext([[-.21, .06], [0, -.04], [.21, .06], [.21, .125], [0, .03], [-.21, .125]], .035), o.visor || 'flame', [0, .12, .285]);
  r.pair('head', cyl(.095, .095, .07, 18, 'x'), 'cyan', [.30, .09, .04]); r.pair('head', torus(.105, .02, 20, 8, 'x'), S, [.296, .09, .04]);
  r.pair('head', block(.08, .20, .08, .18, .26, { c: .03 }), M, [.285, .17, -.1]);
  r.part('neck', block(.40, .36, .46, .44, .22, { c: .06 }), B, [0, -.03, 0]); r.part('neck', cyl(.25, .30, .12, 16), D, [0, .06, 0]);
  // ---- ngực ----
  r.part('chest', block(1.18, .70, .86, .56, .84, { c: .10, b: .035 }), D, [0, .10, 0]);
  r.part('chest', block(.84, .18, .64, .18, .60, { c: .07, b: .02 }), M, [0, .14, .31]);
  r.part('chest', block(.46, .14, .50, .14, .20, { c: .05 }), L, [0, -.12, .35]);
  r.part('chest', ext([[-.14, .09], [.14, .09], [0, -.11]], .035), 'cyan', [0, .31, .41]);
  r.part('chest', block(.13, .02, .09, .02, .32, { c: .01 }), 'cyan', [-.29, .01, .36], [0, .16, 0]); r.part('chest', block(.13, .02, .09, .02, .32, { c: .01 }), 'cyan', [.29, .01, .36], [0, -.16, 0]);
  r.part('chest', block(.34, .14, .28, .14, .36, { c: .05 }), L, [-.34, .33, .33], [.1, .3, 0]); r.part('chest', block(.34, .14, .28, .14, .36, { c: .05 }), L, [.34, .33, .33], [.1, -.3, 0]);
  r.part('chest', block(.98, .26, .84, .26, .74, { c: .09, b: .025 }), D, [0, .10, -.36]);
  r.part('chest', block(.66, .34, .74, .38, .24, { c: .07 }), M, [0, .55, .02]);                                      // yoke cổ vai
  r.part('chest', block(.30, .10, .22, .10, .30, { c: .04 }), M, [-.42, .50, .12], [0, 0, .4]); r.part('chest', block(.30, .10, .22, .10, .30, { c: .04 }), M, [.42, .50, .12], [0, 0, -.4]);
  rivets(r, 'chest', [[-.34, .42, .41], [.34, .42, .41], [-.40, -.10, .38], [.40, -.10, .38], [-.22, .06, .39], [.22, .06, .39]]);
  r.part('spine', block(.74, .54, .80, .58, .34, { c: .08 }), B, [0, .02, 0]);
  for (const y of [-.14, .03, .20]) r.part('spine', block(.66, .08, .60, .08, .10, { c: .03 }), D, [0, y, .26], [0, 0, 0]);
  for (const y of [-.12, .04, .18]) r.part('spine', torus(.37, .035, 20, 6, 'y'), D, [0, y, 0], [0, 0, 0], { s: [1, 1, .80] });
  // ---- hông và thắt lưng ----
  r.part('pelvis', block(1.00, .62, .92, .60, .22, { c: .07, b: .02 }), D, [0, .10, 0]);
  r.part('pelvis', block(.88, .54, .78, .50, .32, { c: .08 }), B, [0, -.12, 0]);
  r.part('pelvis', box(.20, .16, .06), L, [0, .09, .33]); r.part('pelvis', box(.12, .09, .02), 'cyan', [0, .09, .37]);
  for (const [x, w] of [[-.38, .19], [-.22, .16], [.22, .16], [.38, .19], [-.10, .13], [.10, .13]]) r.part('pelvis', block(w, .17, w * .9, .15, .18, { c: .035, b: .01 }), M, [x, .09, .33 - Math.abs(x) * .10]);
  r.part('pelvis', box(.06, .06, .02), 'cyan', [-.38, .17, .41]); r.part('pelvis', box(.06, .06, .02), 'cyan', [.22, .16, .38]);
  rivets(r, 'pelvis', [[-.46, .19, .30], [.46, .19, .30], [-.30, .19, .34], [.30, .19, .34]]);
  r.part('pelvis', block(.56, .26, .44, .22, .20, { c: .05 }), M, [0, .09, -.37]);
  r.part('loin', block(.30, .18, .24, .14, .34, { c: .05 }), D, [0, -.15, .08]); r.part('loin', box(.12, .14, .02), orange, [0, -.17, .21]);
  // ---- váy giáp ----
  r.pair('fskirt.L', block(.34, .07, .26, .05, .34, { c: .05 }), M, [0, -.18, .02]); r.pair('bskirt.L', block(.34, .09, .28, .06, .36, { c: .05 }), D, [0, -.18, -.02]);
  r.pair('sskirt.L', block(.07, .28, .05, .24, .32, { c: .04 }), M, [.02, -.18, 0]);
  // ---- vai: cầu vai + vòm to + ba tấm trượt ----
  r.pair('clavicle.L', sph(.22, 1.0, .85, 1.1), S, [.30, 0, 0]);
  r.pair('shoulder.L', cyl(.21, .21, .52, 18, 'x'), S, [.02, 0, 0]);
  { const fr = frameOf([.11, -.04, 0], [0, 0, -.62]), PF = { frame: fr };
    r.pair('shoulder.L', dome(.50, .46, .57, 30, 12), o.pauld || D, [0, 0, 0], [0, 0, 0], PF);
    r.pair('shoulder.L', torus(.50, .045, 30, 8, 'y'), S, [0, 0, 0], [0, 0, 0], { frame: fr, s: [1, 1, 1.14] });
    r.pair('shoulder.L', torus(.38, .024, 26, 6, 'y'), L, [0, .21, 0], [0, 0, 0], { frame: fr, s: [1, 1, 1.14] });
    r.pair('shoulder.L', torus(.22, .02, 20, 6, 'y'), S, [0, .37, 0], [0, 0, 0], { frame: fr, s: [1, 1, 1.14] });
    r.pair('shoulder.L', cyl(.05, .05, .07, 12), 'cyan', [0, .465, 0], [0, 0, 0], PF);
    for (const y of (o.bands || [])) r.pair('shoulder.L', torus(.50 * Math.sqrt(1 - (y / .46) ** 2) + .006, .02, 30, 6, 'y'), 'orange', [0, y, 0], [0, 0, 0], { frame: fr, s: [1, 1, 1.14] });
    if (o.emblem) { const n = V(.72, .70, 0).normalize(); r.pair('shoulder.L', o.emblem, 'white', [.38 + .004, .286 + .004, 0], [0, 0, 0], { frame: fr, q: new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n) }); } }
  r.pair('lame1.L', block(.66, .07, .66, .09, .22, { c: .09 }), o.pauld || D, [0, -.09, 0], [0, 0, 0], { local: true });
  r.pair('lame2.L', block(.62, .07, .62, .09, .19, { c: .08 }), o.lame || M, [0, -.08, 0], [0, 0, 0], { local: true });
  r.pair('lame3.L', block(.58, .07, .58, .08, .17, { c: .07 }), o.lame || D, [0, -.07, 0], [0, 0, 0], { local: true });
  // ---- tay (to, khớp rõ) ----
  for (const sd of ['L', 'R']) {
    const sx = sd === 'L' ? 1 : -1, ua = 'upperarm.' + sd, fa = 'forearm.' + sd, hd = 'hand.' + sd, bc = 'bracer.' + sd, ep = 'elbowpad.' + sd, lc = { local: true };
    r.part(ua, sph(.20), S, [0, 0, 0]);
    r.part(ua, block(.44, .42, .38, .36, .54, { c: .08 }), D, [0, -.28, 0], [0, 0, 0], lc);
    r.part(ua, block(.14, .40, .12, .34, .44, { c: .05 }), M, [sx * .22, -.28, 0], [0, 0, 0], lc);
    r.part(ua, block(.24, .22, .12, .14, .32, { c: .03 }), L, [-sx * .18, -.26, .12], [0, 0, 0], lc);
    r.part(ua, cyl(.035, .035, .42, 8), S, [-sx * .17, -.28, -.18], [0, 0, 0], lc);
    r.part(ep, cyl(.18, .18, .46, 16, 'x'), S, [0, 0, 0], [0, 0, 0], lc); r.part(ep, block(.32, .28, .36, .24, .22, { c: .08 }), M, [0, .08, -.17], [0, 0, 0], lc);
    r.part(ep, cyl(.07, .07, .05, 14, 'x'), 'cyan', [sx * .245, 0, 0], [0, 0, 0], lc);
    r.part(fa, block(.52, .48, .42, .40, .50, { c: .08 }), D, [0, -.30, -.02], [0, 0, 0], lc);
    r.part(fa, block(.42, .07, .36, .07, .34, { c: .05 }), o.forearmAccent || orange, [0, -.28, .22], [0, 0, 0], lc);
    r.part(fa, block(.12, .34, .10, .30, .40, { c: .04 }), M, [sx * .26, -.28, 0], [0, 0, 0], lc);
    r.part(bc, block(.58, .56, .52, .50, .16, { c: .07, b: .02 }), M, [0, -.05, 0], [0, 0, 0], lc);
    r.part(bc, box(.07, .02, .02), 'cyan', [sx * .20, -.05, .27], [0, 0, 0], lc);
    r.part(hd, cyl(.15, .17, .12, 16), S, [0, .02, 0], [0, 0, 0], lc);
    r.part(hd, block(.30, .26, .24, .22, .20, { c: .05 }), B, [0, -.11, -.03], [0, 0, 0], lc);
    r.part(hd, block(.28, .24, .16, .13, .14, { c: .04 }), M, [0, -.09, .12], [0, 0, 0], lc);
    r.part('fingerA.' + sd, block(.27, .10, .26, .10, .11, { c: .03 }), B, [0, -.02, -.08], [0, 0, 0], lc);
    r.part('fingerB.' + sd, block(.25, .09, .24, .08, .10, { c: .03 }), M, [0, -.02, -.06], [0, 0, 0], lc);
    r.part('thumbA.' + sd, block(.09, .09, .09, .09, .11, { c: .03 }), B, [0, -.03, .02], [0, 0, 0], lc);
    r.part('thumbB.' + sd, block(.08, .08, .08, .08, .09, { c: .02 }), M, [0, -.03, .0], [0, 0, 0], lc);
  }
  // ---- chân (dày, đầu gối to) ----
  r.pair('thigh.L', sph(.20), S, [0, 0, 0]);
  r.pair('thigh.L', block(.58, .52, .50, .46, .52, { c: .09 }), D, [0, -.27, 0]);
  r.pair('thigh.L', block(.42, .10, .36, .10, .46, { c: .07 }), M, [0, -.25, .28]);
  r.pair('thigh.L', block(.12, .44, .10, .38, .46, { c: .05 }), M, [.29, -.25, 0]);
  r.pair('thigh.L', cyl(.085, .085, .045, 16, 'x'), 'cyan', [.34, -.20, 0]);
  r.pair('thigh.L', block(.26, .02, .12, .02, .28, { c: .02 }), o.thighAccent || orange, [0, -.22, .345], [-.05, 0, 0]);
  rivets(r, 'thigh.L', [[.12, -.08, .34], [-.12, -.08, .34], [.12, -.40, .30], [-.12, -.40, .30]]);
  r.pair('knee.L', cyl(.19, .19, .48, 16, 'x'), S, [0, 0, 0]);
  r.pair('kneecap.L', hex(.25, .17, { b: .035 }), M, [0, 0, .22], [PI / 2, 0, 0]);
  r.pair('kneecap.L', hex(.17, .05, { b: .01 }), L, [0, 0, .32], [PI / 2, 0, 0]);
  r.pair('kneecap.L', cyl(.085, .085, .045, 16, 'x'), 'cyan', [.30, 0, .03]);
  r.pair('kneecap.L', block(.40, .07, .34, .07, .14, { c: .05 }), D, [0, .18, .18], [-.4, 0, 0]);
  r.pair('knee.L', block(.54, .46, .44, .40, .58, { c: .09 }), D, [0, -.30, -.01]);
  r.pair('knee.L', block(.46, .30, .38, .30, .22, { c: .06 }), D, [0, -.28, -.23]);
  r.pair('shinplate.L', block(.50, .16, .44, .16, .56, { c: .08 }), o.shin || orange, [0, -.22, .02]);
  r.pair('shinplate.L', block(.16, .07, .14, .07, .28, { c: .03 }), L, [0, -.20, .14], [-.1, 0, 0]);
  r.pair('ankle.L', cyl(.16, .16, .52, 14, 'x'), S, [0, 0, 0]);
  r.pair('ankle.L', block(.52, .60, .50, .58, .20, { c: .08 }), D, [0, -.10, .02]);
  r.pair('ankle.L', block(.54, .26, .54, .30, .18, { c: .07 }), M, [0, -.18, -.16]);
  r.pair('ankle.L', block(.58, .62, .60, .66, .08, { c: .07 }), B, [0, -.275, .05]);
  r.pair('toe.L', block(.52, .22, .52, .28, .13, { c: .09 }), M, [0, -.04, .06]);
  r.pair('toe.L', block(.56, .12, .52, .12, .09, { c: .06 }), D, [0, -.075, .20]);
  rivets(r, 'toe.L', [[-.16, .02, .22], [.16, .02, .22]], 'steel', { r: [0, 0, 0] });
}
