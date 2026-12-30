/**
 * Hai máy bay phe người dựng từ GLB khối cứng (data/mo_hinh/mohinh12.js, tools/khong_quan/chuyen_khong_quan.py):
 * T07 Typhon (typhon) và T21 Zephyr (zephyr). Mỗi nút là một khớp của khung vẽ hàng loạt; clip gốc lấy mẫu 30 khung/giây:
 * idle = Hover, walk = Fly, attack = TripleBurst / MissileSalvo, hurt = Hit, die = Crash, bankL / bankR = BankLeft / BankRight.
 * Luồng phụt (Jet, Hot) và lửa đầu nòng (FX_Flash) là mảnh phát sáng cộng màu; đạn minh hoạ đã bỏ (game bắn đạn thật).
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const AIR_TYPES = ["typhon", "zephyr"];
/* cỡ gốc trong game (ô) theo chiều lớn nhất của thân, viền sáng, nửa hộp bao của mô hình (đơn vị mô hình) */
const AIR_LOOK = {
  typhon: { size: 12, rim: 0x5fd4ff, box: [0.95, 0.59, 0.46] },
  zephyr: { size: 15, rim: 0xffa34a, box: [0.21, 0.29, 0.95] },
};
/* kích thước hiển thị gấp 3 cỡ gốc, đều cả ba trục. Hệ số này không ghi đè lên cỡ gốc: mô hình nhân đúng một lần khi dựng lúc mở game,
   phần còn lại (nòng, thanh máu, vòng chọn, vùng bấm, đội hình, độ cao) đọc từ acBody, nên chơi lại hay thả chiếc mới không bị nhân chồng */
const AC_SIZE = 3;
const AC_BODY = {};
/* kích thước thật trên bản đồ: k = ô trên một đơn vị mô hình; hx, hy, hz = nửa rộng, nửa cao, nửa dài; size = chiều lớn nhất */
function acBody(type) {
  let L = AIR_LOOK[type];
  if (!AC_BODY[type]) {
    let k = (L.size * AC_SIZE) / (2 * Math.max(...L.box));
    AC_BODY[type] = { k, hx: L.box[0] * k, hy: L.box[1] * k, hz: L.box[2] * k, size: L.size * AC_SIZE };
  }
  return AC_BODY[type];
}
const AIR_CLIP = { idle: "Hover", walk: "Fly", hurt: "Hit", die: "Crash", bankL: "BankLeft", bankR: "BankRight" };
const AIR_QA = new an();
const AIR_QB = new an();
function AirKit(models, art, rig, T) {
  for (const key of AIR_TYPES) {
    const raw = globalThis.__ART && globalThis.__ART[key];
    if (!art[key] || !raw || !raw.air) continue;
    const F = raw.air,
      box = F.box,
      ext = Math.max(box[1][0] - box[0][0], box[1][1] - box[0][1], box[1][2] - box[0][2]),
      sc = (AIR_LOOK[key].size * AC_SIZE) / ext / _i;
    models[key] = () => {
      const root = new T.Group(),
        hull = Qr(art[key].tex, AIR_LOOK[key].rim, 0.35, 0.75, 0.22, !0),
        fxMat = {},
        J = {};
      for (const b of F.bones) {
        const o = new T.Group();
        o.userData.joint = b.n;
        o.position.set(...b.t);
        o.quaternion.set(...b.r);
        /* tỉ lệ 0 (lửa đầu nòng tắt) làm ma trận gốc không nghịch đảo được: giữ tối thiểu 0,001 */
        o.scale.set(...b.s.map((v) => Math.max(1e-3, v)));
        J[b.n] = o;
      }
      for (const b of F.bones) (b.p && J[b.p] ? J[b.p] : root).add(J[b.n]);
      for (const [n, g] of Object.entries(art[key].parts)) {
        const P = raw.parts[n];
        let m = hull;
        if (P && P.fx) {
          m = fxMat[P.fx];
          if (!m) {
            m = fxMat[P.fx] = new T.MeshStandardMaterial({ color: 0, transparent: !0 });
            m.emissive.setRGB(...P.col);
            m.emissiveIntensity = 1.6;
          }
        }
        J[n] && J[n].add(new T.Mesh(g, m));
      }
      const clipOf = (name) => F.clips[name === "attack" ? F.atk : AIR_CLIP[name]] || F.clips.Hover,
        pose = (Jq, name, t) => {
          const C = clipOf(name),
            loop = name === "idle" || name === "walk" || name === "attack",
            f = loop ? (((t % 1) + 1) % 1) * (C.n - 1) : Math.max(0, Math.min(1, t)) * (C.n - 1),
            a = Math.floor(f),
            b = Math.min(C.n - 1, a + 1),
            u = f - a;
          /* nút không có trong clip: về tỉ lệ gốc (lửa đầu nòng 0), vì rig.reset đặt mọi tỉ lệ về 1 */
          for (const b of F.bones) C.fr[b.n] || !Jq[b.n] || Jq[b.n].scale.set(...b.s.map((v) => Math.max(1e-3, v)));
          for (const [bn, d] of Object.entries(C.fr)) {
            const o = Jq[bn];
            if (!o) continue;
            const p = a * 10,
              q = b * 10;
            o.position.set(d[p] + (d[q] - d[p]) * u, d[p + 1] + (d[q + 1] - d[p + 1]) * u, d[p + 2] + (d[q + 2] - d[p + 2]) * u);
            AIR_QA.set(d[p + 3], d[p + 4], d[p + 5], d[p + 6]);
            AIR_QB.set(d[q + 3], d[q + 4], d[q + 5], d[q + 6]);
            o.quaternion.copy(AIR_QA).slerp(AIR_QB, u);
            o.scale.set(
              Math.max(1e-3, d[p + 7] + (d[q + 7] - d[p + 7]) * u),
              Math.max(1e-3, d[p + 8] + (d[q + 8] - d[p + 8]) * u),
              Math.max(1e-3, d[p + 9] + (d[q + 9] - d[p + 9]) * u)
            );
          }
        },
        n = (name) => Math.max(8, clipOf(name).n - 1);
      const r = rig(
        root,
        pose,
        { idle: n("idle"), walk: n("walk"), attack: n("attack"), hurt: n("hurt") + 1, die: n("die") + 1, bankL: n("bankL") + 1, bankR: n("bankR") + 1 },
        sc
      );
      r.aim = [];
      return r;
    };
  }
}
