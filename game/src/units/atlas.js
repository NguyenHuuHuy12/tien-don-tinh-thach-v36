/**
 * SM-01 ATLAS (atlas): xạ thủ súng plasma của Tổ Hợp SM. 20.000 máu, mỗi 0,3 giây bắn 1 viên 500 sát thương,
 * bắn được cả quái bay. Bốn kỹ năng tự dùng (bảng ATK). Cao 2,7 m như Praetor và Inferno.
 * Mô hình: data/nhan_vat/atlas.js (window.__ATL), chuyển từ Atlas_Skills.glb bằng tools/sieu_chien_binh/chuyen_glb.py.
 * Clip dùng: A_Dot_Kich, S_Bat_Lui, D_Luu_Dan, F_Xuyen_Tuyen, Running, Standing_Reload (khung 0 làm tư thế ngắm).
 * Mốc thời gian lấy từ Atlas_Skills.json (30 khung/giây); số sát thương theo yêu cầu (130%, 80%, 300–460%, 1000%/600%).
 * 1 "ô" = 1 mét mô hình = AT_S đơn vị bản đồ.
 */
const AT_S = 5.84;
const ATK = {
  sense: 170,
  range: 12, // tầm bắn thường và A (ô)
  A: { cd: 8, run: 6, dur: 2, shots: [2, 8, 14, 22, 28, 34, 42, 48, 54], cone: 35, pct: 1.3 },
  S: { cd: 11, back: 4, dur: 0.933, pulse: 4 / 30, jump: 0.6, r: 3, pct: 0.8, slow: 0.35, slowT: 1.5 },
  D: { cd: 6, throwR: 10, r: 4, dur: 5.8, rel: 3.5, fly: 0.97, lo: 3, hi: 4.6, stun: 1 },
  F: { cd: 28, dur: 4.27, charge: 2.6, lock: 3.3, fire: 3.5, len: 22, half: 0.75, first: 10, rest: 6, pierce: 0.6 },
};
let ATLA = null;
async function atLoadAsset() {
  if (ATLA !== null || !globalThis.__ATL) return ATLA;
  try {
    const bytes = await gzUnpack(globalThis.__ATL);
    globalThis.__ATL = null;
    const m = await glbScene(bytes, (mat) => mqMat(mat));
    m.root.scale.setScalar(AT_S);
    m.root.rotation.order = "YXZ";
    /* bỏ hiệu ứng nổ mẫu của lựu đạn trong clip: game tự vẽ vụ nổ tại điểm rơi thật */
    const D = m.clips.D_Luu_Dan;
    D && (D.tracks = D.tracks.filter((k) => !/^(DWave|DSpark|Detonation)/.test(k.name)));
    m.mixer = new yp(m.root);
    m.act = {};
    for (const k in m.clips) {
      const a = m.mixer.clipAction(m.clips[k]);
      a.play();
      a.setEffectiveWeight(0);
      m.act[k] = a;
    }
    m.st = { key: "", from: "", fade: 1, fromT: 0, ph: 0 };
    ATLA = m;
  } catch (e) {
    console.error("ATLAS: không dựng được mô hình", e);
    ATLA = !1;
  }
  return ATLA;
}
