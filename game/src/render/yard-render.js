/**
 * Dựng hình phần chuyển động của nhà cửa: cánh cửa cuốn Nhà Máy Khai Thác, và Nhà Máy Lắp Ráp Titan
 * (cầu trục, bốn tay máy hàn leo theo mức đang lắp, cổng trước hạ xuống đất, Titan đang lắp).
 * Titan đang lắp vẽ bằng chính mô hình thật: phần đã lắp hiện như thật, mép đang hàn nóng đỏ, phần chưa lắp là hình chiếu xanh mờ.
 * Vật liệu cắt theo độ cao là bản riêng (ycMat), Titan ngoài trận vẫn dùng vật liệu gốc nên hình không đổi.
 * Thuộc bundle game: không có import/export, dùng chung phạm vi theo thứ tự trong src/manifest.json.
 */
const YC = { y: { value: 1e9 }, t: { value: 0 } };
/* bản vật liệu có mức cắt: dưới mức vẽ thật, trên mức vẽ lưới chấm xanh (hình chiếu) */
function ycMat(m) {
  if (m.userData.ycCopy) return m.userData.ycCopy;
  let c = m.clone(),
    f = m.onBeforeCompile;
  c.onBeforeCompile = function (s, r) {
    f && f.call(this, s, r);
    s.uniforms.ycY = YC.y;
    s.uniforms.ycT = YC.t;
    s.vertexShader = "varying float vYc;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n vYc = (modelMatrix * vec4(transformed, 1.0)).y;");
    s.fragmentShader =
      "uniform float ycY, ycT; varying float vYc;\n" +
      s.fragmentShader
        .replace(
          "#include <clipping_planes_fragment>",
          `#include <clipping_planes_fragment>
 float ycD = vYc - ycY;
 if (ycD > 0.0 && mod(floor(gl_FragCoord.x) + 2.0 * floor(gl_FragCoord.y), 5.0) > 1.5) discard;`
        )
        .replace(
          "#include <dithering_fragment>",
          `#include <dithering_fragment>
 if (ycD > 0.0) {
   float s = 0.62 + 0.38 * sin(vYc * 1.7 - ycT * 5.0);
   gl_FragColor = vec4(vec3(0.10, 0.62, 1.0) * s, 1.0);
 } else gl_FragColor.rgb += vec3(1.0, 0.42, 0.10) * smoothstep(-2.2, 0.0, ycD) * (0.75 + 0.25 * sin(ycT * 31.0 + vYc * 9.0));`
        );
  };
  c.customProgramCacheKey = () => (m.customProgramCacheKey ? m.customProgramCacheKey() : "") + "|lap";
  c.userData = {};
  m.userData.ycCopy = c;
  return c;
}
/* đổi cả mô hình sang vật liệu cắt (on) hoặc trả về vật liệu gốc */
function ycSwap(root, on) {
  if (!root || !!root.userData.ycOn === on) return;
  root.userData.ycOn = on;
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.userData.ycM ||= o.material;
    o.material = on ? (Array.isArray(o.userData.ycM) ? o.userData.ycM.map(ycMat) : ycMat(o.userData.ycM)) : o.userData.ycM;
  });
}
/* lưới viền của xưởng Titan: vài khối hộp thay cho giàn thép (giàn quá mảnh, tô viền sẽ bị răng cưa) */
function yardMask() {
  let P = [],
    I = [],
    box = (x, y, z, w, h, d) => {
      let n = P.length / 3;
      for (let i = 0; i < 8; i++) P.push(x + (i & 1 ? w / 2 : -w / 2), y + (i & 2 ? h / 2 : -h / 2), z + (i & 4 ? d / 2 : -d / 2));
      for (let f of [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]]) I.push(n + f[0], n + f[1], n + f[2], n + f[0], n + f[2], n + f[3]);
    };
  box(0, 0.05, 0, 8.6, 0.12, 8.6);
  box(0, 3.25, -3.25, 8.7, 6.5, 1.8);
  box(0, 6.6, -3.3, 1.3, 0.9, 1);
  for (let s of [-1, 1]) {
    box(s * 3.98, 7.5, -2.4, 0.74, 2.8, 1.7);
    box(s * 3.98, 8.7, -0.5, 0.74, 0.4, 5.4);
    for (let z of [-1.62, 1.62]) box(s * 3.98, 4.3, z, 0.74, 8.6, 0.74);
  }
  box(4.02, 0.85, 0, 0.9, 1.7, 2);
  let g = new se();
  g.setAttribute("position", new ae(new Float32Array(P), 3));
  g.setAttribute("aJ", new ae(new Float32Array(P.length / 3), 1));
  g.setIndex(new ae(new Uint16Array(I), 1));
  return g;
}
/* chiếc Titan đang nằm trong xưởng: một đơn vị giả chỉ để vẽ */
Gf.prototype.yardTitan = function (g, dt, terr, see) {
  let on35 = !1;
  for (let M of g.works) {
    let j = M.type === "nha_titan" && M.prog >= 1 && M.packing === void 0 && M.jobs && M.jobs[0];
    if (!j || !see(M.x, M.z, 40)) continue;
    /* chiếc trước còn đang bước ra thì bàn xoay chưa có gì */
    if (g.defs.some((d) => d.exit && d.exit.w === M.id)) continue;
    let F = (M.fake ||= { id: -1e6 - M.id, x: M.x, z: M.z, yaw: 0, aim: 0, hit: 0, floor: TY_P.san });
    F.x = M.x;
    F.z = M.z;
    F.type = j.type;
    let H = j.type === "titan" ? 66.5 : 30;
    YC.y.value = terr.at(M.x, M.z) + TY_P.san + H * Math.min(1, (j.t / j.T) * 1.02);
    YC.t.value = this.time;
    if (j.type === "titan" && TTA) {
      on35 = !0;
      ycSwap(TTA.root, !0);
      this.ttDraw(F, g, dt, terr);
    } else if (j.type === "titan36" && T6M) {
      this.t6Draw(F, g, dt, terr);
      let o = T6M.inst.find((q) => q.unit === F.id);
      o && ycSwap(o.root, !0);
    }
  }
  on35 || (TTA && ycSwap(TTA.root, !1));
  if (T6M) for (let o of T6M.inst) o.root.userData.ycOn && !(o.unit < 0 && o.seen) && ycSwap(o.root, !1);
};
/* phần gắn theo từng nhà đã xây xong; y0 = độ cao chân nhà */
Gf.prototype.yardParts = function (g, M, y0, dt, put, stretch) {
  let R = this.rig,
    K = this.baked,
    done = M.prog >= 1 && M.packing === void 0;
  if (M.type === "nha_khai_thac") {
    let s = K.cua_kt.scale;
    MF_CUA.forEach((c, k) => {
      let o = M.door ? M.door[k].o : 0;
      o = o * o * (3 - 2 * o);
      R.cua_kt.push(stretch(put(M.x + c[0], y0 + c[1], M.z + c[2], 0, s), 1 - 0.9 * o), "idle", 0);
    });
    return;
  }
  if (M.type !== "nha_titan") return;
  let s = K.nha_titan.scale,
    j = done && M.jobs && M.jobs[0],
    out = g.defs.some((d) => d.exit && d.exit.w === M.id),
    V = (M.ry ||= { z: TY_P.cauZ[0], y: [18, 30, 24, 36], w: 0 }),
    o = M.door ? M.door[0].o : 0,
    H = j ? (j.type === "titan" ? 66.5 : 30) : 0,
    cut = j ? H * Math.min(1, j.t / j.T) : 0,
    k = Math.min(1, dt * 1.6);
  /* cổng trước: hai cánh thấp, hạ xuống đất khi Titan ra */
  o = o * o * (3 - 2 * o);
  for (let q of [-1, 1]) R.titan_cua.push(put(M.x + q * 1.47 * TY_U, y0 - o * 9.4, M.z + TY_P.cong, 0, K.titan_cua.scale), "idle", 0);
  /* cầu trục: đang lắp thì chạy qua lại trên đầu Titan, rảnh thì đậu sát lưng nhà */
  let zt = j && !out ? -4 + 13 * Math.sin(this.time * 0.42) : TY_P.cauZ[0];
  V.z += (zt - V.z) * Math.min(1, dt * 0.9);
  R.titan_cau.push(put(M.x, y0 + TY_P.cauY, M.z + V.z, 0, K.titan_cau.scale), "idle", j && !out ? (this.time * 0.09) % 1 : 0);
  /* tay máy hàn: leo theo mức đang lắp; rảnh thì gập lại trên cao */
  TY_P.tay.forEach(([x, z], i) => {
    let yt = j && !out ? Math.max(9, Math.min(62, cut + 5 + (i % 2) * 5 - (i > 1 ? 4 : 0))) : 40 + i * 3;
    V.y[i] += (yt - V.y[i]) * k;
    let px = M.x + x - Math.sign(x) * 3,
      pz = M.z + z,
      a = Math.atan2(M.x - px, M.z - pz);
    R.titan_tay.push(put(px, y0 + V.y[i], pz, a, K.titan_tay.scale), j && !out ? "work" : "idle", (this.time * 0.21 + i * 0.27) % 1);
  });
  if (!j || out) return;
  /* tia hàn, khói, chớp sáng quanh mép đang lắp */
  let rx = j.type === "titan" ? 15 : 8,
    rz = j.type === "titan" ? 8 : 9,
    n = Math.min(3, dt * 26);
  for (; n > 0; n--) {
    if (ft() > n) break;
    let a = ft() * 6.283,
      x = M.x + Math.sin(a) * rx * (0.55 + ft() * 0.5),
      z = M.z + Math.cos(a) * rz * (0.55 + ft() * 0.5),
      y = y0 + TY_P.san + cut + (ft() - 0.5) * 1.6;
    this.sparks(x, y, z, 2, 16, ft() < 0.5 ? [5, 2.6, 0.8] : [1.6, 3.4, 5], 0.55, 0.45);
    ft() < 0.35 && this.light.push(x, y, z, 7 + ft() * 5, 2.4, 2.2, 2.8);
    ft() < 0.16 && this.puff(x, y, z, 1.2, 6, 1.8, 0.4, 0.45, 0, 5, 0);
  }
};
