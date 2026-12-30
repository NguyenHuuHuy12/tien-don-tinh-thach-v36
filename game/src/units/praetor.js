/**
 * SM-03 Praetor (praetor): Hộ Vệ Tiên Phong cầm khiên năng lượng và kiếm. Tối đa 1, thả từ quỹ đạo, tự chiến đấu.
 * Phần này: hằng số kỹ năng và nạp mô hình từ data/nhan_vat/praetor.js (window.__PR, GLB nén gzip + base64,
 * công cụ chuyển: tools/sieu_chien_binh/chuyen_glb.py). Mô hình cao 2,7 m, hướng +Z, 6 hoạt ảnh:
 * Combat_Stance, Walking, Running, Standard_Forward_Charge, Left_Slash, Thrust_Slash.
 * Đơn vị "ô" trong bản thiết kế được hiểu là 1 mét của mô hình (lính thường cao 1,8 m ~ 10,5 đơn vị bản đồ).
 * Thuộc bundle game: không có import/export, dùng chung phạm vi theo thứ tự trong src/manifest.json.
 */
const PR_S = 5.84; // đơn vị bản đồ trên 1 mét mô hình (lính 1,8 m cao ~10,5)
const PRK = {
  sense: 170, // tầm tự tìm địch
  reach: 2.6 * PR_S, // tầm kiếm đòn thường (tính từ tâm, cộng bán kính quái)
  arc: 1.2, // nửa góc quét đòn thường (rad)
  A: { cd: 12, dist: 12 * PR_S, pct: 2.5, wind: 0.3, dash: 1.2, stop: 0.3, slash: 0.7, w: 1.4 * PR_S, push: 3 * PR_S, stun: 1.5, front: 0.8 },
  S: { cd: 6, r: 5 * PR_S, pct: 3.2, dur: 1.1, hit: 0.4, shred: 0.25, shredT: 4, perKill: 0.3, maxCut: 3 },
  D: { cd: 15, r: 4 * PR_S, dur: 2.4, hits: [[0.55, 2.5], [0.95, 1.5], [1.35, 2.5]], pierce: 0.7, shieldCut: 0.5, mute: 3 },
  F: { cd: 35, dur: 10, half: (75 * Math.PI) / 180, width: 7 * PR_S, red: 0.9, hpK: 1.5, slow: 0.4 },
};
let PRA = null;

async function prLoadAsset() {
  if (PRA !== null || !globalThis.__PR) return PRA;
  try {
    const bytes = await gzUnpack(globalThis.__PR);
    globalThis.__PR = null;
    const m = await glbScene(bytes, (mat) => mqMat(mat));
    m.root.scale.setScalar(PR_S);
    m.root.rotation.order = "YXZ";
    m.mixer = new yp(m.root);
    m.act = {};
    for (const k in m.clips) {
      const a = m.mixer.clipAction(m.clips[k]);
      a.play();
      a.setEffectiveWeight(0);
      m.act[k] = a;
    }
    m.aegis = m.mats.find((x) => x.name === "Aegis") || null;
    m.edge = m.mats.find((x) => x.name === "Edge") || null;
    m.st = { key: "", from: "", fade: 1, fromT: 0, ph: 0 };
    PRA = m;
  } catch (e) {
    console.error("Praetor: không dựng được mô hình", e);
    PRA = !1;
  }
  return PRA;
}
