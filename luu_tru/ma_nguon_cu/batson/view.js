/* ---- Bạt Sơn: phần dựng hình. Hàm nạp tài nguyên (dùng chung) ---- */
let BSA = null;
async function bsLoadAsset() {
  if (BSA !== null || !globalThis.__BS) return BSA;
  let s = globalThis.__BS, bin = atob(s), n = bin.length, u = new Uint8Array(n);
  for (let i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
  bin = null;
  try {
    BSA = await bsBuild({ Bone: bh, Object3D: Ue, Group: te, Skeleton: Mu, SkinnedMesh: _u, BufferGeometry: se, BufferAttribute: ae, Matrix4: Kt, MeshStandardMaterial: jn, Texture: In, Color: Lt }, u, Of);
    BSA.stand = new Float32Array(BSA.nb * 10); bsSample(BSA.clips['02_Chem_Ngang'], 0, BSA.stand, false);
    for (const m of BSA.mats) { m.envMapIntensity = .85 }
  } catch (e) { console.error('Bạt Sơn: không dựng được mô hình', e); BSA = false; }
  globalThis.__BS = null;
  return BSA;
}
/* vòng chạy tại chỗ (clip 10): 36 khung bắt đầu từ khung 18, hòa 8 khung cuối với đoạn trước để khép kín */
const BS_RUN_LO = 18, BS_RUN_L = 36, BS_RUN_K = 8, BS_RUN_V = 2.67;
function bsSampleRun(clip, pos, out, tmp) {
  pos = ((pos % BS_RUN_L) + BS_RUN_L) % BS_RUN_L;
  bsSample(clip, (BS_RUN_LO + pos) / 60, out, false);
  if (pos > BS_RUN_L - BS_RUN_K) { bsSample(clip, (BS_RUN_LO + pos - BS_RUN_L) / 60, tmp, false); bsMix(out, out, tmp, (pos - (BS_RUN_L - BS_RUN_K)) / BS_RUN_K, clip.nb); }
}
