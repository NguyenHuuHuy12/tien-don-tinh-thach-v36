// Hỏa Ngục SM-02 INFERNO bản chi tiết cao (bám bản 6 hình chiếu). +Z là phía trước, +X là bên trái nhân vật, mét.
import { Rig } from '../kit.mjs';
import { THREE, PI, rblock, rbox, rprism, ngon, lathe, rcyl, ring, sphere, rivet, bolt, ribTube, shape, pipe, xf, merge, axisTo } from './hdkit.mjs';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const qDown = d => new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), d.clone().normalize());
// khung có trục Z theo d, trục Y gần với 'up'
export function qBasis(d, up = V(0, 1, 0)) {
  const z = d.clone().normalize(), y = up.clone().addScaledVector(z, -up.dot(z)).normalize(), x = y.clone().cross(z);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}
export const PTS = {};   // điểm mốc dùng cho hoạt ảnh (ống dẫn)
export function buildInfernoHD() {
  const r = new Rig(), J = (n, p, pos, e = [0, 0, 0]) => r.joint(n, p, pos, e);
  const LR = (fn) => { fn('L', 1); fn('R', -1); };
  const M = { D: 'dark', Md: 'mid', Lt: 'light', O: 'orange', B: 'black', S: 'steel', C: 'cyan', F: 'flame', W: 'white', Br: 'brass' };
  // ================= KHUNG XƯƠNG =================
  J('root', null, [0, 0, 0]); J('pelvis', 'root', [0, 1.50, 0]); J('spine', 'pelvis', [0, 1.74, 0]); J('chest', 'spine', [0, 1.98, 0]);
  J('neck', 'chest', [0, 2.34, .05]); J('head', 'neck', [0, 2.44, .07]);
  J('pack', 'chest', [0, 2.12, -.40]);
  const P = {};
  LR((s, sx) => {
    J('clavicle.' + s, 'chest', [sx * .24, 2.28, 0]);
    J('shoulder.' + s, 'clavicle.' + s, [sx * .62, 2.30, 0]);
    J('lame1.' + s, 'shoulder.' + s, [sx * .74, 2.06, 0]); J('lame2.' + s, 'lame1.' + s, [sx * .77, 1.98, 0]); J('lame3.' + s, 'lame2.' + s, [sx * .79, 1.90, 0]);
    const S = V(sx * .68, 2.14, 0), E = V(sx * .73, 1.70, .05), W = V(sx * .75, 1.36, .15), G = V(sx * .77, 1.22, .20);
    const dU = E.clone().sub(S), dF = W.clone().sub(E);
    J('upperarm.' + s, 'shoulder.' + s, S.toArray(), qDown(dU)); J('elbowpad.' + s, 'upperarm.' + s, E.toArray(), qDown(dU));
    J('forearm.' + s, 'upperarm.' + s, E.toArray(), qDown(dF)); J('hand.' + s, 'forearm.' + s, W.toArray(), qDown(dF));
    J('fingers.' + s, 'hand.' + s, W.clone().addScaledVector(dF.clone().normalize(), .12).add(V(0, 0, .06)).toArray(), qDown(dF));
    J('thumb.' + s, 'hand.' + s, W.clone().add(V(-sx * .09, -.05, .04)).toArray(), qDown(dF));
    const gd = V(sx * .05, -.80, .56).normalize();
    J('gun.' + s, 'hand.' + s, G.toArray(), qBasis(gd));
    P[s] = { S, E, W, G, gd, dU, dF };
    const H = V(sx * .31, 1.40, 0), K = V(sx * .39, .97, .05), A = V(sx * .45, .40, 0);
    J('thigh.' + s, 'pelvis', H.toArray(), qDown(K.clone().sub(H))); J('knee.' + s, 'thigh.' + s, K.toArray(), qDown(A.clone().sub(K)));
    J('kneecap.' + s, 'thigh.' + s, K.toArray(), qDown(K.clone().sub(H)));
    J('ankle.' + s, 'knee.' + s, A.toArray()); J('toe.' + s, 'ankle.' + s, [sx * .45, .10, .24]);
    J('tank.' + s, 'pack', [sx * .235, 2.19, -.64]);
    J('fskirt.' + s, 'pelvis', [sx * .21, 1.46, .36]); J('sskirt.' + s, 'pelvis', [sx * .46, 1.52, 0]);
  });
  LR((s, sx) => { const g = r.info['gun.' + s]; J('vent.' + s, 'gun.' + s, V(0, -.06, .66).applyQuaternion(g.q).add(g.p).toArray(), g.q); J('hoseport.' + s, 'gun.' + s, V(sx * .13, -.02, .02).applyQuaternion(g.q).add(g.p).toArray(), g.q); });
  // ống dẫn: 14 đốt mỗi bên, gắn root (hoạt ảnh đặt lại mỗi khung)
  const NH = 14; PTS.NH = NH; PTS.hoseRest = {};
  LR((s, sx) => {
    const T = r.info['tank.' + s].p, P0 = V(T.x + sx * .14, T.y + .36, T.z + .02), hp = r.info['hoseport.' + s].p.clone();
    const cv = hoseCurve(P0, hp, sx), pts = Array.from({ length: NH + 1 }, (_, i) => cv.getPoint(i / NH)); PTS.hoseRest[s] = pts.map(p => p.toArray());
    for (let i = 0; i < NH; i++) { const d = pts[i + 1].clone().sub(pts[i]); J(`hose${s}${i + 1}`, 'root', pts[i].toArray(), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); }
  });
  // ================= GIÁP =================
  const part = (b, g, m, p = [0, 0, 0], rr = [0, 0, 0], o = {}) => r.part(b, g, m, p, rr, o);
  const pair = (b, g, m, p = [0, 0, 0], rr = [0, 0, 0], o = {}) => r.pair(b, g, m, p, rr, o);
  const L = { local: true };
  const rv = rivet(.014, .010, 12), rvB = rivet(.02, .014, 14), bl = bolt(.017, .012);
  const rivetsOn = (b, list, m = M.S, g = rv, loc = false) => { for (const [p, n] of list) { const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(...n).normalize()); part(b, g, m, p, [0, 0, 0], { q, local: loc }); } };
  const rowRivets = (a, bpt, n, nrm) => Array.from({ length: n }, (_, i) => [[0, 1, 2].map(k => a[k] + (bpt[k] - a[k]) * (n === 1 ? .5 : i / (n - 1))), nrm]);

  /* ---------- HÔNG / THẮT LƯNG ---------- */
  part('pelvis', rblock(.80, .54, .62, .46, .30, { r: .08, b: .04 }), M.B, [0, -.02, 0]);
  part('pelvis', rblock(1.00, .64, .96, .62, .17, { r: .1, b: .03 }), M.D, [0, .15, 0]);             // đai
  part('pelvis', rblock(1.03, .66, 1.03, .66, .035, { r: .1, b: .012 }), M.S, [0, .245, 0]);
  part('pelvis', rblock(1.03, .66, 1.03, .66, .035, { r: .1, b: .012 }), M.S, [0, .06, 0]);
  [-.285, -.095, .095, .285].forEach((x, i) => {                                                      // 4 túi đạn vuông
    const z = .335 - Math.abs(x) * .12;
    part('pelvis', rbox(.175, .175, .11, { r: .02, b: .012 }), M.D, [x, .15, z], [0, -x * .35, 0]);
    part('pelvis', rbox(.11, .11, .03, { r: .012, b: .006 }), M.Md, [x, .145, z + .065], [0, -x * .35, 0]);
    part('pelvis', rbox(.06, .06, .02, { r: .006, b: .004 }), M.D, [x, .145, z + .085], [0, -x * .35, 0]);
    part('pelvis', rbox(.18, .045, .12, { r: .012, b: .008 }), M.Md, [x, .245, z + .005], [0, -x * .35, 0]);
    rivetsOn('pelvis', [[[x - .065, .21, z + .058], [0, 0, 1]], [[x + .065, .21, z + .058], [0, 0, 1]]]);
  });
  part('pelvis', rbox(.08, .05, .02, { r: .01 }), M.C, [-.41, .20, .26], [0, .9, 0]); part('pelvis', rbox(.08, .05, .02, { r: .01 }), M.C, [.41, .20, .26], [0, -.9, 0]);
  for (const x of [-.44, .44]) part('pelvis', rbox(.10, .15, .30, { r: .02 }), M.Md, [x, .15, -.05]);
  part('pelvis', rblock(.62, .22, .50, .18, .22, { r: .05 }), M.Md, [0, .12, -.33]);
  for (const x of [-.18, 0, .18]) part('pelvis', rbox(.12, .16, .05, { r: .015 }), M.D, [x, .12, -.44]);
  // khố (che háng) nhiều lớp
  part('pelvis', rblock(.30, .10, .20, .08, .30, { r: .03, b: .02, zt: 0, zb: .03 }), M.D, [0, -.16, .25]);
  part('pelvis', rblock(.22, .05, .14, .05, .22, { r: .02, b: .01, zb: .03 }), M.Md, [0, -.16, .31]);
  part('pelvis', rbox(.08, .08, .02, { r: .01 }), M.O, [0, -.10, .345]);
  // váy giáp trước (tấm lớn có cam) và bên
  LR((s, sx) => {
    part('fskirt.' + s, rblock(.24, .06, .20, .05, .28, { r: .03, b: .015, zb: .04 }), M.D, [sx * .02, -.14, .02]);
    part('fskirt.' + s, shape([[-.07, .07], [.07, .07], [0, -.08]], .015, { bevel: .004 }), M.O, [sx * .02, -.12, .062], [-.12, 0, 0]);
    part('sskirt.' + s, rblock(.06, .30, .05, .28, .30, { r: .02, b: .012, xb: sx * .03 }), M.Md, [sx * .03, -.13, 0]);
    part('sskirt.' + s, rblock(.03, .22, .03, .20, .22, { r: .01 }), M.D, [sx * .065, -.12, 0]);
    rivetsOn('sskirt.' + s, [[[sx * .062, -.02, .10], [sx, 0, 0]], [[sx * .062, -.02, -.10], [sx, 0, 0]], [[sx * .075, -.22, .08], [sx, 0, 0]], [[sx * .075, -.22, -.08], [sx, 0, 0]]]);
  });

  /* ---------- BỤNG (khoang lò xo + đốt ngang) ---------- */
  part('spine', ribTube(.30, .30, { ribs: 6, amp: .06, seg: 40 }), M.B, [0, -.14, 0], [0, 0, 0], { s: [1.25, 1, .9] });
  [-.10, -.01, .08].forEach((y, i) => {
    const w = .44 - i * -.03;
    part('spine', rblock(w, .12, w - .04, .10, .085, { r: .03, b: .02, zt: .01 }), M.D, [0, y, .27]);
    part('spine', rblock(w * .55, .03, w * .5, .03, .05, { r: .01, b: .008 }), M.Md, [0, y + .005, .335]);
    LR((s, sx) => part('spine', rblock(.20, .11, .18, .10, .08, { r: .03, b: .015 }), M.D, [sx * .30, y, .20], [0, -sx * .55, 0]));
  });
  LR((s, sx) => { part('spine', rblock(.12, .30, .14, .30, .30, { r: .03 }), M.Md, [sx * .40, -.01, 0]); part('spine', rbox(.10, .02, .02), M.C, [sx * .23, .12, .31], [0, 0, sx * .5]); });
  part('spine', rblock(.62, .18, .58, .18, .30, { r: .05 }), M.D, [0, -.01, -.28]);

  /* ---------- NGỰC ---------- */
  part('chest', rblock(.98, .66, .78, .58, .56, { r: .12, b: .05 }), M.D, [0, .20, 0]);
  part('chest', rblock(.70, .22, .52, .18, .42, { r: .06, b: .03, zt: .02 }), M.Md, [0, .15, .27]);
  // tấm ngực lục giác trái/phải (nhiều lớp)
  const hexP = [[.0, .15], [.17, .10], [.19, -.06], [.08, -.15], [-.10, -.13], [-.16, .02]];
  LR((s, sx) => {
    const hp = hexP.map(([x, y]) => [x * sx, y]);
    const g1 = rprism(hp.map(([x, y]) => [x, y]), .09, { b: .02 }); g1.rotateX(PI / 2);
    part('chest', g1, M.D, [sx * .22, .28, .33], [-.18, sx * .25, 0]);
    const g2 = rprism(hp.map(([x, y]) => [x * .78, y * .78]), .05, { b: .012 }); g2.rotateX(PI / 2);
    part('chest', g2, M.Md, [sx * .225, .285, .385], [-.18, sx * .25, 0]);
    const g3 = rprism(hp.map(([x, y]) => [x * .45, y * .45]), .03, { b: .008 }); g3.rotateX(PI / 2);
    part('chest', g3, M.D, [sx * .23, .29, .41], [-.18, sx * .25, 0]);
    rivetsOn('chest', [[[sx * .08, .41, .36], [0, .3, 1]], [[sx * .37, .36, .30], [sx * .5, .3, 1]], [[sx * .36, .17, .31], [sx * .5, 0, 1]], [[sx * .12, .14, .38], [0, 0, 1]]]);
    // sườn dưới 3 lớp + khe xanh chéo
    for (let k = 0; k < 3; k++) part('chest', rblock(.24, .07, .22, .06, .075, { r: .025, b: .012 }), k % 2 ? M.Md : M.D, [sx * (.17 + k * .05), .02 - k * .08, .32 - k * .03], [-.1, sx * (.3 + k * .1), sx * (-.35)]);
    part('chest', rbox(.16, .022, .02, { r: .008, b: .006 }), M.C, [sx * .12, .085, .375], [0, sx * .1, sx * -.55]);
    part('chest', rbox(.10, .018, .02, { r: .007, b: .005 }), M.C, [sx * .30, .10, .33], [0, sx * .4, sx * -.55]);
    // cầu vai trên (yoke) và tấm sườn
    part('chest', rblock(.30, .30, .34, .36, .14, { r: .06, b: .03 }), M.Md, [sx * .30, .47, 0], [0, 0, sx * -.28]);
    part('chest', rblock(.14, .44, .16, .50, .40, { r: .04, b: .02 }), M.D, [sx * .48, .17, 0]);
    for (let k = 0; k < 4; k++) part('chest', rbox(.02, .03, .26, { r: .006, b: .004 }), M.B, [sx * .565, .30 - k * .07, 0]);
  });
  // lõi tam giác xanh
  part('chest', shape([[-.13, .08], [.13, .08], [0, -.10]], .05, { bevel: .01 }), M.D, [0, .25, .40]);
  part('chest', shape([[-.095, .058], [.095, .058], [0, -.072]], .04, { bevel: .006 }), M.C, [0, .25, .43]);
  part('chest', rblock(.34, .04, .30, .04, .05, { r: .012 }), M.S, [0, .36, .40]);
  part('chest', rblock(.08, .14, .10, .16, .20, { r: .02 }), M.D, [0, .04, .38]);
  // cổ áo cao quanh mũ
  part('chest', lathe([[.20, 0], [.32, 0], [.35, .04], [.33, .12], [.27, .14], [.24, .10]], 48), M.D, [0, .42, .03], [0, 0, 0], { s: [1.15, 1, 1] });
  rivetsOn('chest', Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 2 * PI; return [[Math.cos(a) * .40, .49, .03 + Math.sin(a) * .34], [Math.cos(a), .6, Math.sin(a)]]; }));
  // lưng
  part('chest', rblock(.86, .22, .80, .20, .52, { r: .08, b: .03 }), M.Md, [0, .18, -.30]);

  /* ---------- MŨ ---------- */
  part('head', rblock(.36, .36, .40, .42, .26, { r: .12, b: .07 }), M.D, [0, .04, .02]);
  part('head', sphere(.19, { sx: 1, sy: .62, sz: 1.08, p1: PI / 2 }), M.D, [0, .16, .01]);
  part('head', rblock(.07, .34, .08, .36, .07, { r: .02, b: .015 }), M.O, [0, .26, -.01]);
  part('head', rblock(.30, .06, .32, .08, .07, { r: .02, b: .015 }), M.Md, [0, .21, .18], [-.3, 0, 0]);
  // kính chữ V phát sáng cam
  part('head', shape([[-.15, .03], [0, -.03], [.15, .03], [.15, .065], [0, .008], [-.15, .065]], .03, { bevel: .004 }), M.F, [0, .085, .215], [-.1, 0, 0]);
  part('head', shape([[-.17, .02], [0, -.05], [.17, .02], [.17, .09], [0, .025], [-.17, .09]], .02, { bevel: .004 }), M.B, [0, .082, .205], [-.1, 0, 0]);
  // hàm "đầu lâu" có răng
  part('head', rblock(.22, .10, .26, .12, .14, { r: .04, b: .02, zt: .01 }), M.D, [0, -.06, .17]);
  for (let i = 0; i < 5; i++) part('head', rbox(.024, .07, .03, { r: .008, b: .006 }), M.Lt, [(i - 2) * .036, -.07, .232]);
  for (let i = 0; i < 3; i++) part('head', rbox(.18, .012, .02, { r: .005 }), M.B, [0, -.115 - i * .022, .22 - i * .01]);
  LR((s, sx) => {
    part('head', rblock(.06, .18, .06, .20, .16, { r: .03 }), M.Md, [sx * .19, .0, .10], [0, sx * .25, 0]);
    part('head', rcyl(.055, .04, { seg: 32, axis: 'x', b: .006 }), M.C, [sx * .215, .06, .0]);
    part('head', ring(.06, .013, { axis: 'x', seg: 40 }), M.S, [sx * .22, .06, .0]);
  });
  part('head', rcyl(.008, .22, { seg: 10, b: .002 }), M.S, [.17, .28, -.08], [0, 0, -.1]);
  part('head', rcyl(.018, .04, { seg: 14, b: .004 }), M.D, [.165, .18, -.08]);
  part('neck', ribTube(.12, .16, { ribs: 4, amp: .08, seg: 32 }), M.B, [0, -.08, 0]);

  /* ---------- VAI: vòm cam lớn + đai thép đinh tán + biểu tượng lửa + 3 tấm trượt ---------- */
  const domeP = []; const DR = .39, DH = .32;
  for (let i = 0; i <= 24; i++) { const a = i / 24 * PI / 2; domeP.push([Math.cos(a) * DR, Math.sin(a) * DH]); }
  const flameP = [[0, .17], [.05, .09], [.085, .03], [.10, -.04], [.07, -.11], [.0, -.15], [-.07, -.11], [-.10, -.04], [-.08, .04], [-.04, .06], [-.03, .12]];
  LR((s, sx) => {
    const b = 'shoulder.' + s, fr = new THREE.Matrix4().makeRotationZ(sx * -.16).setPosition(sx * .04, -.13, 0), F = { frame: fr };
    part('clavicle.' + s, sphere(.17, { sx: 1.2, sy: .9, sz: 1.1 }), M.S, [sx * .20, 0, 0]);
    part(b, rcyl(.17, .40, { axis: 'x', b: .02, seg: 40 }), M.S, [sx * .04, -.16, 0]);
    part(b, lathe([...domeP.map(([x, y]) => [x, y + .02])], 64), M.O, [0, 0, 0], [0, 0, 0], F);
    part(b, lathe([[.30, -.06], [.43, -.06], [.445, -.03], [.445, .025], [.43, .04], [.38, .04]], 64), M.S, [0, 0, 0], [0, 0, 0], F);   // đai thép
    part(b, lathe([[.25, -.10], [.40, -.10], [.41, -.06], [.30, -.05]], 56), M.D, [0, 0, 0], [0, 0, 0], F);
    for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * PI, n = V(Math.cos(a), 0, Math.sin(a)); part(b, rvB, M.Lt, [Math.cos(a) * .445, -.008, Math.sin(a) * .445], [0, 0, 0], { frame: fr, q: new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), n) }); }
    part(b, lathe([[0, .33], [.09, .33], [.11, .31], [.11, .28]], 40), M.S, [0, .02, 0], [0, 0, 0], F);
    part(b, ring(.10, .012, { seg: 40 }), M.D, [0, .315, 0], [0, 0, 0], F);
    // biểu tượng lửa: đặt tiếp tuyến mặt vòm phía trước-ngoài
    const az = PI / 2 - sx * .55, el = .62, nn = V(Math.cos(el) * Math.sin(az) * 1, Math.sin(el), Math.cos(el) * Math.cos(az));
    const pos = V(nn.x * DR, nn.y * DH + .02, nn.z * DR); const nrm = V(nn.x / DR, nn.y / DH, nn.z / DR).normalize();
    const qf = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), nrm);
    const up = V(0, 1, 0).applyQuaternion(qf), wantUp = V(0, 1, 0).addScaledVector(nrm, -nrm.y).normalize(), rollA = Math.atan2(up.clone().cross(wantUp).dot(nrm), up.dot(wantUp));
    qf.premultiply(new THREE.Quaternion().setFromAxisAngle(nrm, rollA));
    part(b, shape(flameP.map(([x, y]) => [x * sx, y]), .012, { bevel: .003 }), M.W, pos.clone().addScaledVector(nrm, .004).toArray(), [0, 0, 0], { frame: fr, q: qf });
    part(b, shape(flameP.map(([x, y]) => [x * sx * .5, y * .5 - .04]), .012, { bevel: .002 }), M.O, pos.clone().addScaledVector(nrm, .011).toArray(), [0, 0, 0], { frame: fr, q: qf });
    // tấm trượt dưới vòm (cong)
    [['lame1.', .30, .10, M.D], ['lame2.', .28, .09, M.Md], ['lame3.', .26, .085, M.D]].forEach(([n, rr, h, m], k) => {
      const prof = [[rr - .03, -h / 2], [rr + .02, -h / 2], [rr + .03, -h / 2 + .015], [rr + .03, h / 2 - .01], [rr + .015, h / 2], [rr - .03, h / 2]];
      const g = lathe(prof, 48, { a0: sx > 0 ? -PI * .08 : PI * .92, a1: sx > 0 ? PI * 1.08 : PI * 2.08 });
      part(n + s, g, m, [sx * (.62 - Math.abs(r.info[n + s].p.x)), 0, 0], [0, 0, sx * -.22]);
      rivetsOn(n + s, [[[sx * .17, .0, .16], [sx, 0, .3]], [[sx * .17, .0, -.16], [sx, 0, -.3]], [[sx * .20, 0, 0], [sx, 0, 0]]]);
    });
  });

  /* ---------- TAY ---------- */
  LR((s, sx) => {
    const ua = 'upperarm.' + s, fa = 'forearm.' + s, hd = 'hand.' + s, ep = 'elbowpad.' + s;
    const lu = P[s].dU.length(), lf = P[s].dF.length();
    part(ua, sphere(.16), M.S, [0, 0, 0]);
    part(ua, rblock(.34, .32, .30, .28, lu * .86, { r: .07, b: .03 }), M.D, [0, -lu * .5, 0], [0, 0, 0], L);
    part(ua, rblock(.08, .26, .07, .22, lu * .7, { r: .025, b: .015 }), M.Md, [sx * .17, -lu * .5, 0], [0, 0, 0], L);
    part(ua, rblock(.26, .06, .22, .05, lu * .6, { r: .025, b: .015 }), M.Md, [0, -lu * .48, .155], [0, 0, 0], L);
    part(ua, shape([[0, .11], [.09, -.10], [-.09, -.10]], .014, { bevel: .003 }), M.O, [sx * .04, -lu * .48, .185], [0, 0, 0], L);
    for (let k = 0; k < 4; k++) part(ua, rbox(.24, .018, .02, { r: .006 }), M.B, [0, -lu * .25 - k * .05, -.155], [0, 0, 0], L);
    rivetsOn(ua, [[[sx * .21, -lu * .25, .05], [sx, 0, 0]], [[sx * .21, -lu * .25, -.05], [sx, 0, 0]], [[sx * .21, -lu * .72, .05], [sx, 0, 0]], [[sx * .21, -lu * .72, -.05], [sx, 0, 0]]].map(([p, n]) => [p, n]), M.S, rv, true);
    part(ua, pipe([[-sx * .12, -.05, -.15], [-sx * .13, -lu * .5, -.17], [-sx * .10, -lu * .95, -.12]], .018, { seg: 24, rad: 10 }), M.B, [0, 0, 0], [0, 0, 0], L);
    // khuỷu
    part(ep, rcyl(.15, .38, { axis: 'x', b: .03, seg: 40 }), M.S, [0, 0, 0], [0, 0, 0], L);
    for (const xx of [-.12, .12]) part(ep, ring(.152, .014, { axis: 'x', seg: 40 }), M.D, [xx, 0, 0], [0, 0, 0], L);
    part(ep, rcyl(.06, .03, { axis: 'x', seg: 28, b: .005 }), M.C, [sx * .20, 0, 0], [0, 0, 0], L);
    part(ep, rblock(.30, .20, .26, .16, .22, { r: .05, b: .025 }), M.Md, [0, .04, -.15], [0, 0, 0], L);
    // cẳng tay to
    part(fa, rblock(.42, .40, .36, .34, lf * .95, { r: .08, b: .035 }), M.D, [0, -lf * .52, 0], [0, 0, 0], L);
    part(fa, rblock(.30, .07, .26, .06, lf * .7, { r: .025, b: .015 }), M.Md, [0, -lf * .5, .20], [0, 0, 0], L);
    part(fa, shape([[-.09, .09], [.11, .09], [.11, -.02], [-.03, -.11], [-.09, -.11]].map(([x, y]) => [x * sx, y]), .016, { bevel: .004 }), M.O, [sx * .01, -lf * .48, .235], [0, 0, 0], L);
    part(fa, rblock(.08, .30, .07, .26, lf * .8, { r: .025 }), M.Md, [sx * .21, -lf * .5, 0], [0, 0, 0], L);
    for (let k = 0; k < 5; k++) part(fa, rbox(.03, .016, .22, { r: .005 }), M.B, [sx * .25, -lf * .3 - k * .035, 0], [0, 0, 0], L);
    part(fa, rblock(.46, .44, .46, .44, .07, { r: .09, b: .02 }), M.S, [0, -lf * .97, 0], [0, 0, 0], L);
    rivetsOn(fa, [[-sx * .20, -lf * .2, .14], [-sx * .20, -lf * .75, .14], [sx * .08, -lf * .15, .21], [sx * .08, -lf * .82, .21]].map(p => [p, [0, 0, 1]]), M.S, rv, true);
    // nắm tay: bàn tay + khớp đốt bọc giáp (lưới 4×2) + ngón cái
    part(hd, rcyl(.13, .08, { seg: 32, b: .01 }), M.S, [0, .0, 0], [0, 0, 0], L);
    part(hd, rblock(.26, .22, .24, .20, .16, { r: .04, b: .02 }), M.B, [0, -.09, .0], [0, 0, 0], L);
    part(hd, rblock(.26, .10, .24, .08, .14, { r: .03, b: .015 }), M.D, [0, -.08, .12], [0, 0, 0], L);
    part('fingers.' + s, rblock(.27, .14, .26, .13, .12, { r: .03, b: .015 }), M.B, [0, -.02, .0], [0, 0, 0], L);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) part('fingers.' + s, rbox(.055, .05, .05, { r: .012, b: .008 }), j ? M.Md : M.D, [(i - 1.5) * .063, -.0 - j * .055, .075], [0, 0, 0], L);
    part('thumb.' + s, rblock(.08, .08, .07, .07, .13, { r: .02 }), M.D, [0, -.05, 0], [0, 0, 0], L);
    part('thumb.' + s, rbox(.06, .05, .06, { r: .015 }), M.Md, [0, -.12, .01], [0, 0, 0], L);
  });

  /* ---------- SÚNG PHUN LỬA (trục cục bộ +Z là nòng, +Y là mặt trên) ---------- */
  LR((s, sx) => {
    const g = 'gun.' + s, v = 'vent.' + s;
    part(g, rcyl(.032, .26, { axis: 'z', b: .008, seg: 20 }), M.S, [0, .0, .02], [0, 0, 0], L);              // tay cầm trên (nắm tay giữ)
    for (const z of [-.10, .14]) part(g, rblock(.05, .05, .05, .05, .10, { r: .015 }), M.D, [0, -.05, z], [0, 0, 0], L);
    part(g, rblock(.22, .44, .24, .46, .22, { r: .05, b: .025 }), M.D, [0, -.15, .05], [0, 0, 0], L);
    part(g, rblock(.18, .40, .20, .42, .04, { r: .03, b: .01 }), M.Md, [0, -.03, .05], [0, 0, 0], L);
    for (let i = 0; i < 5; i++) part(g, rbox(.022, .02, .085, { r: .007, b: .005 }), M.C, [(i - 2) * .034, -.005, .05], [0, 0, 0], L);
    LR((t, tx) => { part(g, rblock(.03, .36, .03, .38, .17, { r: .01 }), M.Md, [tx * .125, -.15, .05], [0, 0, 0], L); for (let k = 0; k < 4; k++) part(g, rbox(.012, .14, .03, { r: .004 }), M.B, [tx * .142, -.15, -.08 + k * .07], [0, 0, 0], L); });
    part(g, rblock(.10, .10, .12, .12, .16, { r: .03 }), M.D, [0, -.28, -.10], [0, 0, 0], L);                   // báng dưới
    part(g, rcyl(.05, .09, { axis: 'x', b: .01, seg: 28 }), M.Br, [sx * .14, -.06, .00], [0, 0, 0], L);      // cổng ống
    part(g, ring(.052, .01, { axis: 'x', seg: 28 }), M.S, [sx * .17, -.06, 0], [0, 0, 0], L);
    // nòng: đoạn tối có vòng -> ống bọc đục lỗ phát sáng (xương vent) -> miệng
    part(g, rcyl(.10, .20, { axis: 'z', b: .02, seg: 48 }), M.D, [0, -.08, .37], [0, 0, 0], L);
    for (const z of [.29, .45]) part(g, ring(.104, .016, { axis: 'z', seg: 48 }), M.S, [0, -.08, z], [0, 0, 0], L);
    rivetsOn(g, Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 2 * PI; return [[Math.cos(a) * .104, -.08 + Math.sin(a) * .104, .37], [Math.cos(a), Math.sin(a), 0]]; }), M.S, rv, true);
    part(v, rcyl(.088, .34, { axis: 'z', seg: 48, b: .005 }), M.F, [0, 0, 0], [0, 0, 0], L);                 // lõi phát sáng
    const NB = 12;
    for (let i = 0; i < NB; i++) { const a = i / NB * 2 * PI, qb = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a - PI / 2).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), PI / 2)); part(v, rblock(.032, .030, .032, .030, .30, { r: .01, b: .006 }), M.D, [Math.cos(a) * .108, Math.sin(a) * .108, 0], [0, 0, 0], { local: true, q: qb }); }
    for (const z of [-.16, -.05, .06, .165]) part(v, lathe([[.098, -.018], [.128, -.018], [.132, -.01], [.132, .01], [.128, .018], [.098, .018]], 48), M.D, [0, 0, z], [PI / 2, 0, 0], L);
    part(v, lathe([[.05, -.05], [.125, -.05], [.14, -.03], [.145, .02], [.13, .05], [.09, .05], [.088, .035]], 56), M.S, [0, 0, .22], [PI / 2, 0, 0], L);  // miệng
    part(v, ring(.112, .022, { axis: 'z', seg: 56, tube: 14 }), M.F, [0, 0, .272], [0, 0, 0], L);
    part(v, rcyl(.06, .02, { axis: 'z', seg: 40 }), M.F, [0, 0, .26], [0, 0, 0], L);
    part(v, ring(.075, .012, { axis: 'z', seg: 40 }), M.B, [0, 0, .268], [0, 0, 0], L);
  });

  /* ---------- CHÂN ---------- */
  LR((s, sx) => {
    const th = 'thigh.' + s, kn = 'knee.' + s, kc = 'kneecap.' + s, an = 'ankle.' + s, to = 'toe.' + s;
    const lt = r.info[kn].p.distanceTo(r.info[th].p), ls = r.info[an].p.distanceTo(r.info[kn].p);
    part(th, sphere(.17), M.S, [0, 0, 0]);
    part(th, rblock(.39, .41, .33, .36, lt * .9, { r: .09, b: .04 }), M.D, [0, -lt * .5, 0], [0, 0, 0], L);
    part(th, rblock(.29, .08, .24, .07, lt * .75, { r: .03, b: .02 }), M.Md, [0, -lt * .5, .205], [0, 0, 0], L);
    part(th, shape([[-.10, .12], [.10, .12], [0, -.12]], .016, { bevel: .004 }), M.O, [0, -lt * .48, .247], [0, 0, 0], L);
    part(th, rblock(.08, .36, .07, .30, lt * .8, { r: .025 }), M.Md, [sx * .205, -lt * .5, 0], [0, 0, 0], L);
    part(th, rcyl(.06, .035, { axis: 'x', seg: 32, b: .006 }), M.C, [sx * .25, -lt * .35, 0], [0, 0, 0], L);
    part(th, ring(.065, .012, { axis: 'x', seg: 36 }), M.S, [sx * .255, -lt * .35, 0], [0, 0, 0], L);
    for (let k = 0; k < 5; k++) part(th, rbox(.30, .018, .02, { r: .006 }), M.B, [0, -lt * .3 - k * .045, -.20], [0, 0, 0], L);
    rivetsOn(th, [[.12, -lt * .22, .262], [-.12, -lt * .22, .262], [.10, -lt * .78, .25], [-.10, -lt * .78, .25]].map(p => [p, [0, 0, 1]]), M.S, rv, true);
    // gối: trục + chụp lục giác 3 lớp + đèn xanh hai bên
    part(kn, rcyl(.16, .42, { axis: 'x', b: .025, seg: 40 }), M.S, [0, 0, 0], [0, 0, 0], L);
    for (const xx of [-.15, .15]) part(kn, rcyl(.07, .03, { axis: 'x', seg: 32, b: .006 }), M.C, [xx * 1.4, 0, 0], [0, 0, 0], L);
    { const g1 = rprism(ngon(6, .19, PI / 6, 1, 1.15), .12, { b: .03 }); g1.rotateX(PI / 2); part(kc, g1, M.D, [0, -.02, .19], [0, 0, 0], L);
      const g2 = rprism(ngon(6, .14, PI / 6, 1, 1.15), .06, { b: .015 }); g2.rotateX(PI / 2); part(kc, g2, M.Md, [0, -.02, .255], [0, 0, 0], L);
      const g3 = rprism(ngon(6, .07, PI / 6, 1, 1.15), .04, { b: .01 }); g3.rotateX(PI / 2); part(kc, g3, M.D, [0, -.02, .29], [0, 0, 0], L);
      rivetsOn(kc, ngon(6, .155, PI / 6, 1, 1.15).map(([x, y]) => [[x, -.02 + y, .25], [0, 0, 1]]), M.S, rv, true); }
    // ống chân
    part(kn, rblock(.41, .42, .36, .40, ls * .82, { r: .09, b: .04 }), M.D, [0, -ls * .52, -.01], [0, 0, 0], L);
    part(kn, rblock(.36, .10, .31, .10, ls * .66, { r: .04, b: .025, zt: .02 }), M.Md, [0, -ls * .46, .21], [0, 0, 0], L);
    part(kn, shape([[-.15, .10], [-.07, .10], [0, .03], [.07, .10], [.15, .10], [0, -.06]], .018, { bevel: .004 }), M.O, [0, -ls * .28, .28], [0, 0, 0], L);
    part(kn, rblock(.36, .24, .30, .20, ls * .5, { r: .05 }), M.Md, [0, -ls * .45, -.22], [0, 0, 0], L);
    for (let k = 0; k < 5; k++) part(kn, rbox(.03, .016, .26, { r: .005 }), M.B, [sx * .21, -ls * .35 - k * .04, 0], [0, 0, 0], L);
    rivetsOn(kn, [[.15, -ls * .65, .27], [-.15, -ls * .65, .27], [.15, -ls * .85, .26], [-.15, -ls * .85, .26]].map(p => [p, [0, 0, 1]]), M.S, rv, true);
    // mắt cá + giày lớn
    part(an, rcyl(.14, .44, { axis: 'x', b: .02, seg: 40 }), M.S, [0, 0, 0]);
    part(an, rcyl(.045, .03, { axis: 'x', seg: 28 }), M.C, [sx * .23, 0, .02]);
    part(an, rblock(.44, .48, .46, .54, .24, { r: .07, b: .03 }), M.D, [0, -.08, .0]);
    part(an, rblock(.46, .30, .48, .32, .24, { r: .06 }), M.Md, [0, -.12, -.17]);
    part(an, rblock(.48, .66, .50, .70, .14, { r: .07, b: .03 }), M.D, [0, -.26, .06]);
    part(an, rblock(.50, .70, .52, .72, .05, { r: .07, b: .015 }), M.B, [0, -.335, .06]);
    part(to, rblock(.46, .22, .48, .28, .16, { r: .07, b: .04, zt: -.02 }), M.Md, [0, .0, .08]);
    for (let k = 0; k < 4; k++) part(to, rbox(.36, .018, .02, { r: .006 }), M.B, [0, -.03 + k * .03, .225 - k * .012]);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) part(an, rbox(.09, .035, .08, { r: .012, b: .008 }), M.B, [(j - .5) * .26, -.37, -.25 + i * .1]);   // gai đế
    rivetsOn(an, [[.20, -.20, .38], [-.20, -.20, .38]].map(p => [p, [0, 0, 1]]));
  });

  /* ---------- BA LÔ + 2 BÌNH NHIÊN LIỆU CAM (sọc trắng chéo) ---------- */
  part('pack', rblock(.66, .20, .66, .20, .80, { r: .06, b: .03 }), M.D, [0, .02, -.02]);
  part('pack', rblock(.14, .10, .14, .10, .80, { r: .03 }), M.Md, [0, .06, -.16]);
  for (let i = 0; i < 9; i++) part('pack', rbox(.06, .03, .02, { r: .006 }), M.C, [0, .32 - i * .075, -.215]);
  for (const y of [.30, -.22]) part('pack', rblock(.80, .06, .80, .06, .06, { r: .02 }), M.S, [0, y, -.22]);
  LR((s, sx) => {
    const t = 'tank.' + s, R = .19, H = .76, n = 12, prof = [[0, -H / 2 - .07]];
    for (let i = 0; i <= n; i++) { const a = -PI / 2 + i / n * PI / 2; prof.push([Math.cos(a) * R, -H / 2 + Math.sin(a) * .07 + .0]); }
    for (let i = 0; i <= n; i++) { const a = i / n * PI / 2; prof.push([Math.cos(a) * R, H / 2 + Math.sin(a) * .07]); }
    prof.push([0, H / 2 + .07]);
    part(t, lathe(prof, 72), M.O, [0, 0, 0]);
    for (const y of [-.24, .24]) { part(t, lathe([[R - .01, -.03], [R + .016, -.03], [R + .02, -.02], [R + .02, .02], [R + .016, .03], [R - .01, .03]], 72), M.S, [0, y, 0]);
      for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; part(t, rv, M.Lt, [Math.cos(a) * (R + .02), y, Math.sin(a) * (R + .02)], [0, 0, 0], { q: new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(Math.cos(a), 0, Math.sin(a))) }); } }
    // sọc trắng chéo: các dải ngắn xếp chéo quanh mặt sau
    for (let k = 0; k < 18; k++) { const c = PI + sx * (k - 8.5) * .075, y = .19 - k * .022; part(t, lathe([[R + .001, -.012], [R + .006, -.012], [R + .006, .012], [R + .001, .012]], 64, { a0: c - .26, a1: c + .26, cr: 80 }), M.W, [0, y, 0]); }
    part(t, lathe([[0, 0], [.07, 0], [.075, .02], [.06, .05], [.035, .06], [.035, .10], [.06, .11], [.06, .13], [0, .13]], 40), M.S, [0, H / 2 + .05, 0]);  // van đỉnh
    part(t, ring(.07, .012, { seg: 30, sy: 1 }), M.Br, [0, H / 2 + .12, 0]);
    part(t, pipe([[-.09, H / 2 + .03, 0], [-.09, H / 2 + .14, 0], [.09, H / 2 + .14, 0], [.09, H / 2 + .03, 0]], .012, { seg: 24, rad: 8 }), M.S, [0, 0, 0], [0, PI / 2, 0]);
    part(t, rcyl(.05, .10, { seg: 28, b: .01 }), M.Br, [sx * .14, H / 2 + .02, .02], [0, 0, sx * -.6]);           // khớp ống ra
    part(t, rbox(.05, .20, .02, { r: .01 }), M.C, [-sx * .19, 0, -.02], [0, sx * .3, 0]);
    part(t, lathe([[0, 0], [.06, 0], [.07, -.05], [.04, -.08], [0, -.08]], 32), M.S, [0, -H / 2 - .06, 0]);
    part(t, rblock(.06, .30, .06, .30, .06, { r: .015 }), M.S, [-sx * .0, -.0, .19]);
  });

  /* ---------- ỐNG DẪN NHIÊN LIỆU (gân, cổ đồng mỗi đốt) ---------- */
  LR((s, sx) => {
    const pts = PTS.hoseRest[s].map(p => V(...p));
    for (let i = 0; i < NH; i++) {
      const len = pts[i + 1].distanceTo(pts[i]), b = `hose${s}${i + 1}`;
      part(b, ribTube(len * 1.02, .042, { ribs: Math.max(3, Math.round(len / .03)), amp: .14, seg: 20 }), M.B, [0, 0, 0], [0, 0, 0], L);
      part(b, rcyl(.052, .03, { seg: 20, b: .006 }), i === 0 || i === NH - 1 ? M.Br : M.S, [0, .0, 0], [0, 0, 0], L);
    }
  });
  return r;
}
// đường cong ống: đỉnh bình -> vòng ra ngoài vai -> dọc mặt ngoài cánh tay -> cổng súng
export function hoseCurve(P0, P3, sx, t0 = V(sx * .62, .22, .12), t3 = V(sx * .45, .75, -.45)) {
  return new THREE.CubicBezierCurve3(P0, P0.clone().addScaledVector(t0, .9), P3.clone().addScaledVector(t3, .9), P3);
}
