/* ---- Hỏa Ngục / Tiêu Dung: dữ liệu, nạp tài nguyên ---- */
let HRQ, HRV, HRM;
const HRA = {};
const HRD = {
  hoa_nguc: { sense: 150, fly: false, pref: 46, reach: 82, cone: .30 },
  tieu_dung: { sense: 170, fly: true, pref: 100, min: 52, max: 128, range: 150, rof: .5, shotDmg: 450 },
};
const HRS = {   // chiêu thức: hồi (giây), thời gian
  hoa_nguc: { flame: { cd: 1.6, dur: 3.4, wind: .35, dps: 2300 }, sweep: { cd: 15, dur: 2.6, wind: .3, dps: 2300, r: 66 }, sea: { cd: 24, dur: 1.7, wind: .8 }, nova: { cd: 70, dur: 2.8, wind: 1.5, r: 105, dmg: 9000 } },
  tieu_dung: { burst: { cd: 10, dur: 1.5, wind: .35, n: 6, dmg: 1200 }, gren: { cd: 11, dur: 1.0, wind: .55, T: .95, r: 30, life: 9, imp: 1500 }, rain: { cd: 55, dur: 2.4, wind: .7, n: 5, T: .9, r: 36, life: 11, imp: 1500 } },
};
const HR_NAMES = { hoa_nguc: 'Hỏa Ngục', tieu_dung: 'Tiêu Dung' };
function hrGrunge() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
  let s = 7; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 2600; i++) { const v = Math.floor(150 + rnd() * 105); x.fillStyle = `rgba(${v},${v},${v},${.25 + rnd() * .4})`; x.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 1 + rnd() * 3); }
  for (let i = 0; i < 60; i++) { x.strokeStyle = `rgba(${rnd() < .5 ? 30 : 240},${rnd() < .5 ? 30 : 240},${rnd() < .5 ? 30 : 240},${.12 + rnd() * .2})`; x.lineWidth = .6 + rnd(); x.beginPath(); const a = rnd() * 256, b = rnd() * 256; x.moveTo(a, b); x.lineTo(a + (rnd() - .5) * 60, b + (rnd() - .5) * 60); x.stroke(); }
  const t = new In(c); t.wrapS = t.wrapT = 1000; t.colorSpace = 'srgb'; t.anisotropy = 4; t.needsUpdate = true; return t;
}
async function hrUnpack(b64) {
  const bin = atob(b64), n = bin.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
  const ab = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return new Uint8Array(ab);
}
let HR_LOADED = false;
async function hrLoadAssets() {
  if (HR_LOADED || !globalThis.__HR) return; HR_LOADED = true;
  HRQ = an; HRV = nt; HRM = Kt;
  const data = globalThis.__HR; globalThis.__HR = null; const GR = hrGrunge();
  for (const ty of Object.keys(data)) {
    try {
      const bytes = await hrUnpack(data[ty]);
      const m = await bsBuild({ Bone: bh, Object3D: Ue, Group: te, Skeleton: Mu, SkinnedMesh: _u, BufferGeometry: se, BufferAttribute: ae, Matrix4: Kt, MeshStandardMaterial: jn, Texture: In, Color: Lt }, bytes, mat => { if ((mat.name || '').endsWith('_g')) mat.map = GR; return Of(mat); });
      hrSetup(m, ty); for (const mt of m.mats) mt.envMapIntensity = .9; HRA[ty] = m;
    } catch (e) { console.error('Siêu chiến binh ' + ty + ': không dựng được mô hình', e); HRA[ty] = false; }
    data[ty] = null;
  }
}
