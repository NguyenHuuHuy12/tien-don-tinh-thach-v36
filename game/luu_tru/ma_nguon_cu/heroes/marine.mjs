// Tiêu Dung (Space Marine SM-01): súng trường có ống ngắm + bệ phóng lựu sinh học dưới nòng, ba lô hai tháp lỗ thông xanh, ăng-ten roi.
import { THREE, Rig, block, box, prism, hex, ngon, cyl, sph, dome, torus, ext, tube, shell, PI } from './kit.mjs';
import { makeBody, armorBody, dirOf, at } from './body.mjs';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const RIFLE_PITCH = -.04;
export const RIFLE_POS = [-.20, 1.58, .72];            // điểm nắm báng súng (thế giới, tư thế mặc định)
export const FORE_LOCAL = [0, -.10, .27];              // báng cầm trước (toạ độ súng)

export function buildMarine() {
  const Rr = new THREE.Quaternion().setFromEuler(new THREE.Euler(RIFLE_PITCH, 0, 0, 'YXZ'));
  const foreW = V(...FORE_LOCAL).applyQuaternion(Rr).add(V(...RIFLE_POS));
  const r = makeBody({
    shoulderZ: .22,
    arm: {
      R: { hold: { p: RIFLE_POS, l: [0, -.12, -.03], pole: [-.5, -1, -.4] } },
      L: { hold: { p: foreW.toArray(), l: [0, -.12, -.03], pole: [.5, -1, -.4] } },
    },
  });
  armorBody(r, { pauld: 'dark', lame: 'mid', bands: [.17, .31], crest: 'light', visor: 'cyan', shin: 'mid', thighAccent: 'orange', forearmAccent: 'orange' });
  const LC = { local: true };

  // ---- súng trường ----
  const hp = at(r, 'hand.R', [0, -.12, -.03]);
  r.joint('rifle', 'hand.R', hp, [RIFLE_PITCH, 0, 0]);
  r.joint('muzzle', 'rifle', at(r, 'rifle', [0, .14, 1.58]), [RIFLE_PITCH, 0, 0]);
  r.joint('glmuz', 'rifle', at(r, 'rifle', [0, 0, 1.09]), [RIFLE_PITCH, 0, 0]);
  r.joint('fore', 'rifle', at(r, 'rifle', FORE_LOCAL), [RIFLE_PITCH, 0, 0]);
  r.joint('mag', 'rifle', at(r, 'rifle', [0, -.05, .10]), [RIFLE_PITCH, 0, 0]);
  r.joint('scopecap', 'rifle', at(r, 'rifle', [0, .39, .56]), [RIFLE_PITCH, 0, 0]);
  const R = 'rifle';
  r.part(R, block(.075, .09, .095, .11, .24, { c: .02 }), 'black', [0, -.02, -.04], [.25, 0, 0], LC);                // báng cầm
  r.part(R, box(.15, .24, .04), 'dark', [0, .16, -.14], [0, 0, 0], LC);
  r.part(R, box(.16, .21, .60), 'dark', [0, .17, .17], [0, 0, 0], LC);                                              // thân súng
  r.part(R, box(.17, .05, .40), 'mid', [0, .245, .18], [0, 0, 0], LC);
  r.part(R, box(.05, .04, .10), 'steel', [0, .30, -.02], [0, 0, 0], LC);
  r.part(R, box(.08, .03, .56), 'steel', [0, .29, .20], [0, 0, 0], LC);                                             // ray gắn
  for (const sx of [-1, 1]) { r.part(R, box(.012, .06, .26), 'cyan', [sx * .084, .18, .12], [0, 0, 0], LC); r.part(R, box(.012, .04, .12), 'black', [sx * .084, .10, .36], [0, 0, 0], LC); }
  // ống ngắm
  r.part(R, cyl(.062, .062, .50, 16, 'z'), 'black', [0, .39, .14], [0, 0, 0], LC);
  r.part(R, cyl(.086, .064, .14, 16, 'z'), 'dark', [0, .39, .45], [0, 0, 0], LC);
  r.part(R, cyl(.072, .072, .012, 16, 'z'), 'cyan', [0, .39, .525], [0, 0, 0], LC);
  r.part(R, cyl(.07, .07, .08, 16, 'z'), 'mid', [0, .39, -.14], [0, 0, 0], LC);
  for (const z of [.0, .30]) { r.part(R, torus(.068, .018, 18, 6, 'z'), 'steel', [0, .39, z], [0, 0, 0], LC); r.part(R, box(.06, .08, .06), 'steel', [0, .335, z], [0, 0, 0], LC); }
  r.part(R, cyl(.028, .028, .06, 10), 'steel', [0, .465, .13], [0, 0, 0], LC);
  r.part(R, cyl(.028, .028, .06, 10, 'x'), 'steel', [.07, .39, .13], [0, 0, 0], LC);
  // ốp tay + nòng + đầu giảm giật
  r.part(R, box(.17, .17, .62), 'mid', [0, .135, .76], [0, 0, 0], LC);
  r.part(R, box(.12, .03, .56), 'dark', [0, .225, .76], [0, 0, 0], LC);
  for (let k = 0; k < 4; k++) for (const sx of [-1, 1]) r.part(R, box(.012, .075, .08), 'black', [sx * .088, .14, .55 + k * .14], [0, 0, 0], LC);
  for (const sx of [-1, 1]) r.part(R, box(.012, .02, .40), 'cyan', [sx * .088, .19, .78], [0, 0, 0], LC);
  r.part(R, cyl(.03, .03, .46, 12, 'z'), 'steel', [0, .14, 1.30], [0, 0, 0], LC);
  r.part(R, cyl(.052, .052, .15, 14, 'z'), 'dark', [0, .14, 1.49], [0, 0, 0], LC);
  r.part(R, torus(.054, .014, 16, 6, 'z'), 'steel', [0, .14, 1.565], [0, 0, 0], LC);
  for (const sx of [-1, 1]) r.part(R, box(.012, .05, .07), 'black', [sx * .052, .14, 1.49], [0, 0, 0], LC);
  r.part(R, box(.06, .04, .05), 'orange', [0, .20, 1.49], [0, 0, 0], LC);
  // bệ phóng lựu sinh học dưới nòng
  r.part(R, box(.10, .06, .40), 'mid', [0, .08, .78], [0, 0, 0], LC);
  r.part(R, box(.14, .12, .16), 'mid', [0, .0, .54], [0, 0, 0], LC);
  r.part(R, cyl(.075, .075, .52, 18, 'z'), 'dark', [0, -.01, .80], [0, 0, 0], LC);
  r.part(R, cyl(.082, .082, .06, 18, 'z'), 'green', [0, -.01, .88], [0, 0, 0], LC);
  r.part(R, torus(.082, .022, 20, 8, 'z'), 'steel', [0, -.01, 1.07], [0, 0, 0], LC);
  r.part(R, cyl(.058, .058, .016, 16, 'z'), 'green', [0, -.01, 1.055], [0, 0, 0], LC);
  r.part(R, box(.05, .05, .09), 'orange', [0, .06, .64], [0, 0, 0], LC);
  // báng cầm trước (tay trái nắm)
  r.part(R, block(.07, .09, .09, .11, .23, { c: .02 }), 'black', [0, -.115, .27], [0, 0, 0], LC);
  r.part(R, box(.10, .04, .13), 'mid', [0, -.015, .27], [0, 0, 0], LC);
  // hộp tiếp đạn (xương mag để thay đạn)
  r.part('mag', block(.10, .09, .09, .15, .30, { c: .02 }), 'dark', [0, -.15, 0], [0, 0, 0], LC);
  r.part('mag', box(.05, .20, .012), 'green', [0, -.15, .083], [0, 0, 0], LC);
  r.part('mag', box(.11, .03, .10), 'steel', [0, -.31, .0], [0, 0, 0], LC);

  // ---- ba lô: hai tháp lỗ thông xanh + khung ----
  r.part('pack', block(.86, .20, .76, .22, .74, { c: .06 }), 'dark', [0, .0, -.02]);
  r.part('pack', box(.14, .74, .14), 'steel', [0, .30, -.14]);
  for (const sx of [-1, 1]) {
    const X = sx * .30;
    r.part('pack', block(.34, .30, .36, .34, 1.18, { c: .05, b: .015 }), 'dark', [X, .30, -.22]);
    r.part('pack', block(.30, .26, .34, .30, .10, { c: .04 }), 'mid', [X, .92, -.22]);
    r.part('pack', cyl(.10, .12, .06, 14), 'steel', [X, 1.0, -.22]);
    r.part('pack', box(.20, .04, .05), 'cyan', [X, .98, -.33]);
    for (let k = 0; k < 8; k++) { r.part('pack', box(.22, .028, .02), 'cyan', [X, -.14 + k * .095, -.405]); r.part('pack', box(.012, .028, .20), 'cyan', [X + sx * .178, -.14 + k * .095, -.22]); }
    r.part('pack', box(.26, .70, .02), 'black', [X, .22, -.392]);
    r.part('pack', block(.09, .16, .09, .16, .06, { c: .01 }), 'orange', [X, -.30, -.22]);
  }
  r.part('pack', box(.60, .05, .08), 'steel', [0, .76, -.22]);
  r.part('pack', box(.60, .05, .08), 'steel', [0, .10, -.22]);
  // ---- ăng-ten roi (5 đốt, xương antA1..5) ----
  { const base = V(...at(r, 'pack', [-.30, 1.04, -.22])), dirs = [[-.03, 1, -.04], [-.08, 1, -.12], [-.12, 1, -.20], [-.16, 1, -.30], [-.20, 1, -.42]];
    let P = base.clone(), parent = 'pack';
    dirs.forEach((d, i) => {
      const dir = V(...d).normalize(), len = .10, q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir), nm = 'antA' + (i + 1);
      r.joint(nm, parent, P.toArray(), q);
      r.part(nm, cyl(.012 + (4 - i) * .004, .016 + (4 - i) * .004, len * 1.03, 8), i % 2 ? 'steel' : 'black', [0, len / 2, 0], [0, 0, 0], LC);
      if (i === 0) r.part(nm, cyl(.034, .034, .05, 10), 'brass', [0, .01, 0], [0, 0, 0], LC);
      if (i === 4) r.part(nm, sph(.03), 'orange', [0, len, 0], [0, 0, 0], LC);
      P = P.clone().addScaledVector(dir, len); parent = nm;
    });
  }

  // ---- dây đeo lựu đạn sinh học chéo ngực ----
  { const A = [-.40, .50], B = [.30, -.20], dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
    r.part('chest', box(len + .10, .10, .035), 'black', [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + .10, .445], [0, 0, ang]);
    for (let k = 0; k < 5; k++) { const t = (k + .5) / 5, x = A[0] + dx * t, y = A[1] + dy * t + .10;
      r.part('chest', cyl(.054, .054, .17, 12), 'dark', [x, y, .485], [0, 0, 0]);
      r.part('chest', cyl(.058, .058, .045, 12), 'green', [x, y + .01, .485], [0, 0, 0]);
      r.part('chest', cyl(.04, .04, .03, 10), 'steel', [x, y + .10, .485], [0, 0, 0]);
      r.part('chest', box(.02, .05, .02), 'orange', [x + .05, y + .10, .485], [0, 0, 0]); }
  }
  // ---- lựu đạn treo thắt lưng trái ----
  for (let k = 0; k < 3; k++) { const x = .26 + k * .13;
    r.part('pelvis', cyl(.05, .05, .15, 12), 'dark', [x, -.05, .405], [0, 0, 0]);
    r.part('pelvis', cyl(.054, .054, .04, 12), 'green', [x, -.04, .405], [0, 0, 0]);
    r.part('pelvis', cyl(.038, .038, .03, 10), 'steel', [x, .04, .405], [0, 0, 0]); }
  return r;
}
