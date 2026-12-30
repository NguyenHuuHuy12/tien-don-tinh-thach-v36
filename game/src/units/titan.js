/**
 * Titan T-35 (titan): đơn vị cơ giới siêu trọng của nhân loại. 200.000 máu (V56, trước là 120.000), cao bằng Boss 1, tối đa 1 trong trận.
 * Mô hình: data/nhan_vat/titan.js (window.__T35), chuyển từ assets/mo_hinh/T35_PlasmaStrike.glb bằng tools/titan/chuyen_glb.py
 * (giữ nguyên hình, xương, vật liệu, 12 hoạt ảnh, độ phân giải ảnh bề mặt). Gói được nạp nền sau khi vào game.
 * 1 "ô" = 1 đơn vị bản đồ (cùng thước với tầm bắn của các quân khác: xe tăng 66, phòng không 105).
 * Mô hình hướng +Z, tay phải (Gatling) ở phía -X, tay trái (Plasma) ở phía +X. TT_S: hệ số phóng mô hình (1 m mô hình).
 */
const TT_S = 34;
/* điểm trên mô hình (đơn vị mô hình, gốc ở mặt đất giữa hai chân, +Z phía trước, +X bên trái của Titan) dùng cho mô phỏng */
const TT_PT = {
  gat: [-0.6, 0.97, 0.62], // đầu nòng Gatling
  pl: [0.62, 0.86, 0.7], // đầu nòng Plasma
  footR: [-0.333, 0, 0.075],
  footL: [0.333, 0, 0.075],
  samR: [-0.58, 1.76, -0.07],
  samL: [0.58, 1.76, -0.07],
  fist: [0.435, 1.3, 1.056], // điểm va chạm cú đấm F (metadata contactPosition, cộng độ cao chân 0,95)
  crack: [0.623, 0, 1.802], // tâm chấn W: điểm Plasma bắn xuống trong W_Fault_Line (Fracture_976)
};
/* 10 ụ phòng không: vị trí (mô hình) và tầng: 0 thấp, 1 giữa, 2 cao (theo cấu trúc ba tầng trên mô hình) */
const TT_AA = [
  [-0.451, 1.41, -0.14, 0],
  [0.451, 1.41, -0.14, 0],
  [-0.36, 1.41, -0.14, 0],
  [0.36, 1.41, -0.14, 0],
  [-0.29, 1.51, -0.14, 1],
  [0.29, 1.51, -0.14, 1],
  [-0.19, 1.51, -0.14, 1],
  [0.19, 1.51, -0.14, 1],
  [-0.07, 1.6, -0.14, 2],
  [0.07, 1.6, -0.14, 2],
];
const TTK = {
  armor: { phys: 0.3, acid: 0.2, heat: 0.3, fort: 0.5 },
  /* bước chân: pha trong chu kỳ Walk_InPlace (3,6 giây) lúc bàn chân chạm đất (khi khối Shockwave của mô hình bật lên) */
  walk: { dur: 3.6, stride: 0.56, steps: [0.976 / 3.6, 2.776 / 3.6], kill: 3.2, r1: 3, r2: 8, d1: 5000, d2: 2000, slow: 0.4, slowT: 2, push: 3 },
  gat: { rof: 0.1, range: 100, up: 0.8, down: 1, arc: 0.55 },
  pl: { rof: 2, charge: 1.2, range: 140, r: 10, tiers: [[3, 1], [6, 0.7], [10, 0.4]], dmg: 4e4, pierce: 5, ignore: 0.5, speed: 150, arc: 0.4 },
  aa: { rof: 0.2, range: 120, dmg: 800 },
  sam: { n: 8, gap: 0.25, reload: 8, dmg: 3e4, r: 6, range: 160, speed: 95 },
  Q: { cd: 18, wind: 1.05, fire: 6, rec: 1.19, rof: 0.05, range: 50, pct: 1.5, pierce: 12, shred: 0.05, stacks: 10, shredT: 5, half: Math.PI / 2, sweep: 1.2 },
  W: { cd: 35, dur: 5.8, stomp: 1.82, fire: 3.04, crack: 3.31, kill: 6, rings: [[15, 24e4, "push", 8], [25, 14e4, "stun", 3], [40, 6e4, "slow", 4]], inner: 24e4, bossPct: 0.05, bossStun: 1.5, cracks: 8, len: 35, w: 3, dps: 1e4, crackT: 5 },
  E: { cd: 40, dur: 12, range: 130, rof: 0.1, dmg: 1200, waves: [0, 3, 6, 9], n: 8, mdmg: 24e3, mr: 7 },
  F: { cd: 30, dur: 4, impact: 1.5, fire: 1.8, reach: 34, punch: 1.2e5, vuln: 0.6, vulnT: 6, shotPct: 2, maxPct: 0.08, len: 45, rest: 8e4, boomR: 15, boom: 4e4, stun: 2 },
  /* dậm chân cận chiến (Seismic_Stomp, phát nhanh x1,6), thân trên vẫn bắn. V42: 4 giây một nhát thay cho 2,5 giây, sát thương mỗi nhát x1,6
     nên sát thương theo giây giữ nguyên mà chân không còn dậm liên hồi */
  S: { cd: 4, rate: 1.6, dur: 4 / 1.6, hit: 1.8525 / 1.6, near: 18, minN: 2, kill: 7, r1: 8, d1: 24e3, r2: 20, d2: 9600, slow: 0.4, slowT: 2, push: 6 },
  /* tự tiến lên đánh khi quái trong tầm nhìn mà ngoài tầm bắn, không đi xa vị trí đóng quân quá 220 ô */
  hunt: { sight: 230, leash: 220, every: 2, back: 8 },
  R: { cd: 150, deploy: 2, assault: 12, charge: 13.5, beamEnd: 16, end: 24, rof: 0.025, pct: 2, pl: [2, 4, 6, 8, 10], plDmg: 1.2e5, aaRof: 0.1, mWaves: 6, mDmg: 3e4, mR: 8, quake: 2, quakeR: 20, quakeD: 15e3, quakePush: 5, len: 120, w: 16, sweep: Math.PI / 2, ticks: 25, tick: 0.1, tickD: 32e3, burn: 8, burnD: 1e4, noShield: 6, slowK: 0.3 },
};
let TTA = null;
let TT_LOADING = null;
/* nạp gói mô hình (script nền) rồi dựng; trả về TTA (đối tượng mô hình) hoặc false nếu lỗi */
function ttLoadScript() {
  if (TT_LOADING) return TT_LOADING;
  TT_LOADING = new Promise((ok) => {
    if (globalThis.__T35) return ok();
    let s = document.createElement("script");
    s.src = "data/nhan_vat/titan.js";
    s.onload = () => ok();
    s.onerror = () => ok();
    document.head.appendChild(s);
  }).then(() => ttLoadAsset());
  return TT_LOADING;
}
/* nhóm khớp: mỗi nhóm được một hoạt ảnh điều khiển riêng, các nhóm không tranh khớp của nhau */
const TT_GROUPS = ["legs", "torso", "armR", "armL", "aa", "fx"];
function ttGroupOf(o) {
  for (let p = o; p; p = p.parent) {
    let n = p.name;
    if (/^AA_\d\d$/.test(n)) return "aa";
    if (n === "Gatling" || n === "Rotor_7" || n === "Shoulder_R" || n === "Elbow_R") return "armR";
    if (n === "Plasma" || n === "Shoulder_L" || n === "Elbow_L") return "armL";
    if (n === "Reactor") return "torso";
    if (/^(T35|Pelvis|Femur_[LR]|Knee_[LR]|Ankle_[LR])$/.test(n)) return "legs";
  }
  return "fx";
}
/* hiệu ứng dựng sẵn trong GLB: giữ phần trang trí (bụi, sóng, đá vụn, khe nứt, hơi nóng, tích năng lượng),
   bỏ hẳn đạn và tên lửa dựng sẵn để không hiện đạn kép (đạn thật do game tạo) */
const TT_FX_KEEP = /^(Shockwave|Dust|Debris|Fracture|Vent|Steam|Ion|Charge|Core|Pulse|Impact)_/;
const TT_FX_DROP = /^(Tracer|Round|Ignition|SAM_\d|Exhaust|Plasma_Bolt|PlasmaRound|Airburst|Interceptor)/;
async function ttLoadAsset() {
  if (TTA !== null || !globalThis.__T35) return TTA;
  try {
    const bytes = await gzUnpack(globalThis.__T35);
    globalThis.__T35 = null;
    const J = glbRead(bytes).json;
    /* vỏ, súng: giữ màu của mô hình như lính và xe mới; hiệu ứng đất đá, plasma cũng giữ màu gốc (xem Of ở dưới) */
    const m = await glbScene(bytes, (mat) => lmSon(mat), { bitmap: !0 });
    /* vật liệu trong suốt (alpha < 1 hoặc BLEND) */
    J.materials.forEach((jm, i) => {
      let a = (jm.pbrMetallicRoughness?.baseColorFactor || [1, 1, 1, 1])[3],
        mt = m.mats[i];
      if (a < 1 || jm.alphaMode === "BLEND") {
        mt.transparent = !0;
        mt.opacity = a;
        mt.depthWrite = !1;
      }
    });
    m.meta = {};
    for (const a of J.animations || []) m.meta[a.name] = a.extras || {};
    /* bỏ nút hiệu ứng dựng sẵn không dùng; nút Ignition giữ làm mốc đầu nòng (bỏ lưới) */
    const drop = new Set();
    m.fxNodes = [];
    for (const o of m.objs) {
      if (TT_FX_DROP.test(o.name)) {
        drop.add(o.name);
        for (const c of [...o.children]) c.isMesh && o.remove(c);
        o.visible = !1;
      } else if (TT_FX_KEEP.test(o.name)) m.fxNodes.push(o);
    }
    /* nút hiệu ứng mặc định thu về 0 (ẩn); chỉ hiện khi clip đang chạy phóng to chúng */
    for (const o of m.fxNodes) o.scale.set(0, 0, 0);
    /* bụi, đá vụn, hơi nóng văng ra từ đất: giữ màu gốc, không nhuộm màu sơn của quân */
    const fxMat = new Set(),
      than = new Set(),
      fxCon = new Set();
    for (const o of m.fxNodes) o.traverse((q) => q.isMesh && fxCon.add(q));
    for (const q of m.meshes) (fxCon.has(q) ? fxMat : than).add(q.material);
    for (const q of fxMat) than.has(q) || Of(q);
    m.root.rotation.order = "YXZ";
    const bb = new Vn().setFromBufferAttribute(m.meshes[0].geometry.attributes.position);
    m.footY = -bb.min.y;
    m.height = bb.max.y - bb.min.y;
    /* tách mỗi clip thành clip con theo nhóm khớp */
    m.mixer = new yp(m.root);
    m.sub = {};
    m.dur = {};
    const live = new Set(m.fxNodes.map((o) => o.name));
    for (const k in m.clips) {
      const c = m.clips[k],
        by = {};
      m.dur[k] = c.duration;
      for (const tr of c.tracks) {
        const nm = tr.name.split(".")[0];
        if (drop.has(nm)) continue;
        const o = m.by[nm];
        if (!o) continue;
        (by[ttGroupOf(o)] ||= []).push(tr);
        live.add(nm);
      }
      m.sub[k] = {};
      for (const g in by) {
        const a = m.mixer.clipAction(new $o(k + "|" + g, c.duration, by[g]));
        a.play();
        a.setEffectiveWeight(0);
        m.sub[k][g] = a;
      }
    }
    /* tư thế nghỉ của các nút được điều khiển thêm bằng mã (xoay ụ phòng không, quay nòng, vặn thân) */
    m.rest = {};
    for (const nm of ["Reactor", "Rotor_7", "Elbow_R", "Elbow_L", "Pelvis", "Shoulder_R", "Shoulder_L", "Knee_L", "Knee_R", "Femur_L", "Femur_R", "Ankle_L", "Ankle_R", ...TT_AA.map((_, i) => "AA_0" + i), "SAM_-1", "SAM_1"])
      m.by[nm] && ((m.rest[nm] = { q: m.by[nm].quaternion.clone(), p: m.by[nm].position.clone() }), live.add(nm));
    m.restBody = m.by.T35 ? m.by.T35.position.clone() : new nt();
    glbLean(m.root, live);
    /* thời điểm Plasma_Overload phóng đạn: lúc khối Plasma_Bolt dựng sẵn bật lên (dùng để khớp tích năng lượng 1,5 giây) */
    m.plFire = 1.5;
    for (const tr of m.clips.Plasma_Overload?.tracks || [])
      if (/^Plasma_Bolt/.test(tr.name) && tr.name.endsWith(".scale")) {
        for (let k = 0; k < tr.times.length; k++)
          if (tr.values[k * 3] > 1e-3) {
            m.plFire = Math.min(m.plFire === 1.5 ? 99 : m.plFire, tr.times[k]);
            break;
          }
      }
    m.plFire > 4 && (m.plFire = 1.5);
    m.st = {};
    for (const g of TT_GROUPS) m.st[g] = { key: "", on: [], lay: [] };
    m.spin = 0;
    TTA = m;
    /* biên dịch trước shader của Titan để lần đầu xuất hiện không bị khựng */
    try {
      if (typeof vt === "object" && vt && vt.renderer) {
        m.root.visible = !1;
        vt.scene.add(m.root);
        m.added = !0;
        vt.renderer.compile(m.root, vt.camera, vt.scene);
      }
    } catch (e) {}
    typeof Ac === "object" && typeof vt === "object" && vt && ttCardIcon();
  } catch (e) {
    console.error("Titan: không dựng được mô hình", e);
    TTA = !1;
  }
  return TTA;
}
/* cập nhật ảnh thẻ Titan khi mô hình nạp xong */
function ttCardIcon() {
  try {
    let im = vt.icon("titan");
    if (!im) return;
    Ac.titan = im;
    let b = document.querySelector("#d_titan img");
    b && (b.src = im);
  } catch (e) {}
}
