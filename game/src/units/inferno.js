/**
 * SM-02 Inferno (inferno): siêu chiến binh cầm hai súng phun lửa. Tối đa 1, thả từ quỹ đạo, tự chiến đấu.
 * Phần này: thông số 4 tuyệt chiêu (theo Skills.json của gói Inferno_Skills) và nạp mô hình từ
 * data/nhan_vat/inferno.js (window.__INF). Mô hình cao 2,7 m, hướng +Z. Lửa là lưới 3D JetL0..3, JetR0..3
 * do chính các clip A_/S_/D_/F_ phóng to thu nhỏ. Khi nạp, ghi sẵn vị trí và hướng hai đầu nòng (Muzzle_L, Muzzle_R)
 * theo từng khung của các clip để phần mô phỏng xét hình nón lửa đúng theo tư thế.
 * 1 "ô" = 1 mét của mô hình = INF_S đơn vị bản đồ.
 */
const INF_S = 5.84;
const INFK = {
  sense: 170,
  basic: { clip: "A_Song_Diem", f0: 4, f1: 33, pct: 0.12, range: 4, cone: 24 }, // phun thường giữa các chiêu
  A: { clip: "A_Song_Diem", cd: 8, win: [[4, 18, "L"], [19, 33, "R"], [34, 48, "L"], [49, 63, "R"], [64, 78, "L"], [79, 90, "R"]], range: 4, cone: 24, pct: 0.24, ov: 1, burn: 0.25, burnT: 2, walk: 0.35 },
  S: { clip: "S_Hoa_Toc", cd: 12, win: [[7, 69, "LR"]], range: 3, cone: 35, pct: 0.16, ov: 1.25, slow: 0.25, slowT: 1, run: 1.3 },
  D: { clip: "D_Loc_Lua", cd: 16, win: [[10, 44, "LR"]], range: 5, cone: 38, pct: 0.32, ov: 1, stagger: 0.6 },
  F: { clip: "F_Phan_Thanh", cd: 32, win: [[16, 40, "LR"], [58, 119, "LR"], [135, 151, "LR"]], range: 7, cone: 22, pct: 0.34, ov: 1.5, armor: 0.2, armorT: 3 },
};
let INFA = null;

async function infLoadAsset() {
  if (INFA !== null || !globalThis.__INF) return INFA;
  try {
    const bytes = await gzUnpack(globalThis.__INF);
    globalThis.__INF = null;
    const m = await glbScene(bytes, (mat) => mqMat(mat));
    m.root.rotation.order = "YXZ";
    m.mixer = new yp(m.root);
    m.act = {};
    for (const k in m.clips) {
      const a = m.mixer.clipAction(m.clips[k]);
      a.play();
      a.setEffectiveWeight(0);
      m.act[k] = a;
    }
    /* bảng đầu nòng theo khung (30 khung/giây): [xL, yL, zL, dxL, dzL, xR, yR, zR, dxR, dzR] theo mét, hướng +Z */
    m.muz = {};
    const L = m.by.Muzzle_L,
      R = m.by.Muzzle_R,
      p = new nt(),
      q = new an(),
      d = new nt();
    for (const k of ["A_Song_Diem", "S_Hoa_Toc", "D_Loc_Lua", "F_Phan_Thanh"]) {
      const a = m.act[k];
      if (!a) continue;
      const n = Math.floor(a.getClip().duration * 30) + 1,
        T = new Float32Array(n * 10);
      for (const o in m.act) m.act[o].setEffectiveWeight(0);
      a.setEffectiveWeight(1);
      for (let f = 0; f < n; f++) {
        a.time = f / 30;
        m.mixer.update(0);
        m.root.updateMatrixWorld(!0);
        [L, R].forEach((M, s) => {
          M.getWorldPosition(p);
          M.getWorldQuaternion(q);
          d.set(0, 0, 1).applyQuaternion(q);
          const l = Math.hypot(d.x, d.z) || 1;
          T.set([p.x, p.y, p.z, d.x / l, d.z / l], f * 10 + s * 5);
        });
      }
      a.setEffectiveWeight(0);
      m.muz[k] = T;
    }
    m.root.scale.setScalar(INF_S);
    m.st = { key: "", from: "", fade: 1, fromT: 0, ph: 0 };
    INFA = m;
  } catch (e) {
    console.error("Inferno: không dựng được mô hình", e);
    INFA = !1;
  }
  return INFA;
}
