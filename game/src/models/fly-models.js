/**
 * Ba quái bay thường dựng từ GLB có xương (data/mo_hinh/mohinh11.js, tools/quai_bay/chuyen_quai_bay.py):
 * Phun Axit (phun_axit), Mẫu Bào Tử (mau_bao_tu), Vương Dực (vuong_duc).
 * Mỗi xương là một khớp của khung vẽ hàng loạt; hoạt ảnh gốc của GLB được lấy mẫu sẵn 30 khung/giây và nướng thành
 * các clip của game: idle = Hover (lặp), walk = Fly (lặp), attack = đòn đánh, hurt = Hit, die = Death.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const FLY_TYPES = ["phun_axit", "mau_bao_tu", "vuong_duc"];
/* kích thước trong game: bề ngang lớn nhất của con quái (ô), màu viền sáng */
const FLY_LOOK = {
  phun_axit: { size: 9, rim: 0x9cff3a, rimK: 0.55 },
  mau_bao_tu: { size: 13, rim: 0xd89bff, rimK: 0.5 },
  vuong_duc: { size: 10, rim: 0xff6a3a, rimK: 0.5 },
};
const FLY_CLIP = { idle: "Hover", walk: "Fly", hurt: "Hit", die: "Death" };
function FlyKit(models, art, rig, T) {
  for (const key of FLY_TYPES) {
    const raw = globalThis.__ART && globalThis.__ART[key];
    if (!art[key] || !raw || !raw.fly) continue;
    const F = raw.fly,
      look = FLY_LOOK[key],
      box = F.box,
      ext = Math.max(box[1][0] - box[0][0], box[1][1] - box[0][1], box[1][2] - box[0][2]),
      sc = look.size / ext;
    models[key] = () => {
      const root = new T.Group(),
        mat = Qr(art[key].tex, look.rim, look.rimK, 0.62, 0.32),
        J = {};
      /* gốc: dời cho tâm hộp về (0, 0, 0) để quái bay quanh độ cao của nó */
      const hold = new T.Group();
      hold.position.set(-(box[0][0] + box[1][0]) / 2, -(box[0][1] + box[1][1]) / 2, -(box[0][2] + box[1][2]) / 2);
      root.add(hold);
      for (const b of F.bones) {
        const o = new T.Group();
        o.userData.joint = b.n;
        o.position.set(...b.t);
        o.quaternion.set(...b.r);
        o.scale.set(...b.s);
        J[b.n] = o;
      }
      for (const b of F.bones) (b.p && J[b.p] ? J[b.p] : hold).add(J[b.n]);
      for (const [n, g] of Object.entries(art[key].parts)) J[n] && J[n].add(new T.Mesh(g, mat));
      const clipOf = (name) => F.clips[name === "attack" ? F.atk : FLY_CLIP[name]] || F.clips.Hover,
        pose = (Jq, name, t) => {
          const C = clipOf(name),
            loop = name === "idle" || name === "walk" || name === "attack",
            f = loop ? (((t % 1) + 1) % 1) * (C.n - 1) : Math.max(0, Math.min(1, t)) * (C.n - 1),
            a = Math.floor(f),
            b = Math.min(C.n - 1, a + 1),
            u = f - a;
          for (const bn of F.bones) {
            const o = Jq[bn.n],
              d = C.fr[bn.n];
            if (!o || !d) continue;
            const p = a * 10,
              q = b * 10;
            o.position.set(d[p] + (d[q] - d[p]) * u, d[p + 1] + (d[q + 1] - d[p + 1]) * u, d[p + 2] + (d[q + 2] - d[p + 2]) * u);
            FLY_QA.set(d[p + 3], d[p + 4], d[p + 5], d[p + 6]);
            FLY_QB.set(d[q + 3], d[q + 4], d[q + 5], d[q + 6]);
            o.quaternion.copy(FLY_QA).slerp(FLY_QB, u);
            o.scale.set(d[p + 7] + (d[q + 7] - d[p + 7]) * u, d[p + 8] + (d[q + 8] - d[p + 8]) * u, d[p + 9] + (d[q + 9] - d[p + 9]) * u);
          }
        },
        n = (name) => Math.max(8, clipOf(name).n - 1);
      const r = rig(root, pose, { idle: n("idle"), walk: n("walk"), attack: n("attack"), hurt: n("hurt") + 1, die: n("die") + 1 }, sc);
      r.aim = [];
      return r;
    };
  }
}
const FLY_QA = new an();
const FLY_QB = new an();
/* khai báo cho phần đẩy tách bầy và nhịp trúng đòn (hive-motion.js); hình do FlyKit dựng nên HiveKit bỏ qua */
for (const k of FLY_TYPES)
  HiveConfig[k] = { parents: {}, legs: [], feet: [], size: FLY_LOOK[k].size, main: "Thorax", color: FLY_LOOK[k].rim, scale: 1, width: 0.42, depth: 0.32, fly: 1 };
