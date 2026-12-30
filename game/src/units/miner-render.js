/**
 * Thợ mỏ M-01: phần dựng hình (gắn thêm vào lớp dựng hình Gf).
 * Cả đội thợ vẽ trong một lượt: lưới, ảnh bề mặt dùng chung; mỗi thợ có tư thế 16 khớp, node Ore và đồng hồ riêng.
 * Mỗi khung hình tính tư thế trên CPU (nội suy khung gốc 60 khung/giây, chuyển mềm 0,12 giây giữa hai clip),
 * ghi ma trận khớp vào một ảnh dữ liệu (mỗi thợ một hàng), shader da đọc 4 khớp cho mỗi đỉnh.
 *  - Walk chạy theo quãng đường thật nên chân không trượt; Drill và Harvest chạy theo đồng hồ của phần mô phỏng (M.wk.t);
 *  - Drill 0,80–2,45 giây: bụi đá, tia lửa, mảnh tím ở mũi khoan; rồi cục quặng bật từ lỗ khoan sang chỗ càng kẹp;
 *  - Harvest: cục quặng nằm đất biến mất đúng lúc Ore trong càng hiện ra, thu vào giáp;
 *  - Death: phát một lần, giữ khung cuối rồi chìm xuống; mọi quặng ẩn ngay; thân nằm theo độ dốc của đất.
 * Vỉa quặng (tinh thể tím) vẽ sẵn tại mọi chỗ làm.
 */
const MN_CAP = 48;
const mnMix = (a, b, u) => a + (b - a) * u;
const mnStepS = (a, b, x) => ((x = Math.max(0, Math.min(1, (x - a) / (b - a)))), x * x * (3 - 2 * x));
class MinerRig {
  constructor(scene, A) {
    this.A = A;
    this.n = 0;
    this.st = new Map();
    this.dead = [];
    this.frame = 0;
    this.data = new Float32Array(A.nj * 3 * MN_CAP * 4);
    this.tex = new Ln(this.data, A.nj * 3, MN_CAP, 1023, 1015);
    this.tex.needsUpdate = !0;
    let g = (this.geo = new as());
    g.setAttribute("position", new ae(A.pos, 3));
    g.setAttribute("normal", new ae(A.nor, 3));
    g.setAttribute("uv", new ae(A.uv, 2));
    g.setAttribute("mJ", new ae(A.jnt, 4));
    g.setAttribute("mW", new ae(A.wgt, 4));
    g.setIndex(new ae(A.idx, 1));
    g.setAttribute("mRow", new ni(Float32Array.from({ length: MN_CAP }, (_, i) => i), 1));
    g.instanceCount = 0;
    let mat = (this.mat = new jn({ map: A.map, normalMap: A.nrm, roughnessMap: A.orm, metalnessMap: A.orm, roughness: 1, metalness: 1 }));
    mat.envMapIntensity = 1;
    mat.normalScale.set(1.1, 1.1);
    mat.onBeforeCompile = (t) => {
      t.uniforms.mTex = { value: this.tex };
      t.vertexShader =
        `attribute vec4 mJ; attribute vec4 mW; attribute float mRow; uniform highp sampler2D mTex;
mat4 mnBone(float j) { int x = int(j + 0.5) * 3, y = int(mRow + 0.5);
  vec4 a = texelFetch(mTex, ivec2(x, y), 0), b = texelFetch(mTex, ivec2(x + 1, y), 0), c = texelFetch(mTex, ivec2(x + 2, y), 0);
  return mat4(a.x, b.x, c.x, 0.0, a.y, b.y, c.y, 0.0, a.z, b.z, c.z, 0.0, a.w, b.w, c.w, 1.0); }
` +
        t.vertexShader
          .replace(
            "#include <beginnormal_vertex>",
            `mat4 mnM = mW.x * mnBone(mJ.x) + mW.y * mnBone(mJ.y) + mW.z * mnBone(mJ.z) + mW.w * mnBone(mJ.w);
 vec3 objectNormal = normalize(mat3(mnM) * normal);`
          )
          .replace("#include <begin_vertex>", "vec3 transformed = (mnM * vec4(position, 1.0)).xyz;");
      /* hộp tinh thể tím, kính mũ và đèn ngực xanh tự sáng; viền ấm mảnh để thợ nổi khỏi nền đá đen */
      t.fragmentShader =
        ky +
        t.fragmentShader
          .replace(
            "#include <emissivemap_fragment>",
            `#include <emissivemap_fragment>
 { vec3 c = sonG; float g = smoothstep(0.10, 0.34, max(c.b - c.r, min(c.r, c.b) - c.g)); totalEmissiveRadiance += c * g * 1.5; }`
          )
          .replace(
            "#include <tonemapping_fragment>",
            "gl_FragColor.rgb = acesFit(gl_FragColor.rgb) + vec3(0.11, 0.075, 0.03) * pow(1.0 - clamp(normal.z, 0.0, 1.0), 2.4);"
          );
      mqShader(t, !1);
    };
    mat.customProgramCacheKey = () => "miner-m01";
    this.mesh = new Jt(g, mat);
    this.mesh.frustumCulled = !1;
    this.mesh.visible = !1;
    scene.add(this.mesh);
    /* quặng: mỗi thợ tối đa hai cục (trong càng, dưới đất) */
    let og = (this.oreGeo = new se());
    og.setAttribute("position", new ae(A.ore.pos, 3));
    og.setIndex(new ae(A.ore.idx, 1));
    let flat = og.toNonIndexed();
    flat.computeVertexNormals();
    this.oreGeo = flat;
    this.oreMat = Of(new jn({ color: new Lt(...A.ore.col), metalness: 0.3, roughness: 0.3, side: 2 }));
    this.oreMat.emissive = new Lt(...A.ore.em);
    this.oreMat.emissiveIntensity = 1.5;
    this.ore = new $n(flat, this.oreMat, MN_CAP * 2);
    this.ore.instanceMatrix.setUsage(Kn);
    this.ore.frustumCulled = !1;
    this.ore.count = 0;
    this.ore.visible = !1;
    scene.add(this.ore);
    this.nOre = 0;
    let q = A.nj * 4;
    this.Q = new Float64Array(q);
    this.P = new Float64Array(q);
    this.H = [0, 0, 0];
    this.G = [0, 0, 0];
    this.W = new Float64Array(A.nj * 12);
    this.R = new Float64Array(12);
  }
  /* đọc tư thế của một clip tại t giây vào Q (quaternion 16 khớp) và H (hông); trả về tỉ lệ Ore */
  sample(clip, t, Q, H) {
    let A = this.A,
      C = A.clips[clip],
      f = Math.max(0, Math.min(C.n - 1, t * A.fps)),
      a = Math.floor(f),
      b = Math.min(C.n - 1, a + 1),
      u = f - a,
      r = C.rot,
      m = A.nj * 4;
    for (let k = 0; k < m; k += 4) {
      let i = a * m + k,
        j = b * m + k,
        s = r[i] * r[j] + r[i + 1] * r[j + 1] + r[i + 2] * r[j + 2] + r[i + 3] * r[j + 3] < 0 ? -u : u;
      for (let c = 0; c < 4; c++) Q[k + c] = r[i + c] * (1 - u) + r[j + c] * s;
    }
    for (let c = 0; c < 3; c++) H[c] = mnMix(C.hip[a * 3 + c], C.hip[b * 3 + c], u);
    return (mnMix(C.ore[a], C.ore[b], u) / 65535) * 2;
  }
  /* gốc: đứng ở x, y, z, quay mặt theo yaw, trục đứng nghiêng theo pháp tuyến (nx, ny, nz) của đất */
  root(x, y, z, yaw, sc, nx, ny, nz) {
    let fx = Math.sin(yaw),
      fz = Math.cos(yaw),
      ax = ny * fz,
      ay = nz * fx - nx * fz,
      az = -ny * fx,
      l = Math.hypot(ax, ay, az) || 1;
    ax /= l;
    ay /= l;
    az /= l;
    let bx = ay * nz - az * ny,
      by = az * nx - ax * nz,
      bz = ax * ny - ay * nx,
      R = this.R;
    R[0] = ax * sc;
    R[1] = nx * sc;
    R[2] = bx * sc;
    R[3] = x;
    R[4] = ay * sc;
    R[5] = ny * sc;
    R[6] = by * sc;
    R[7] = y;
    R[8] = az * sc;
    R[9] = nz * sc;
    R[10] = bz * sc;
    R[11] = z;
  }
  /* thêm một thợ: tư thế = clip S.key tại S.t, trộn với clip trước trong 0,12 giây đầu; trả về số hàng */
  pose(S, noOre) {
    let A = this.A,
      Q = this.Q,
      H = this.H,
      o = this.sample(S.key, S.t, Q, H);
    if (S.from && S.fade < 1) {
      let P = this.P,
        G = this.G,
        w = 1 - S.fade;
      this.sample(S.from, S.fromT, P, G);
      for (let k = 0; k < Q.length; k += 4) {
        let s = Q[k] * P[k] + Q[k + 1] * P[k + 1] + Q[k + 2] * P[k + 2] + Q[k + 3] * P[k + 3] < 0 ? -w : w,
          la = Math.hypot(Q[k], Q[k + 1], Q[k + 2], Q[k + 3]) || 1,
          lb = Math.hypot(P[k], P[k + 1], P[k + 2], P[k + 3]) || 1;
        for (let c = 0; c < 4; c++) Q[k + c] = (Q[k + c] / la) * (1 - w) + (P[k + c] / lb) * s;
      }
      for (let c = 0; c < 3; c++) H[c] = mnMix(H[c], G[c], w);
    }
    let W = this.W;
    for (let k = 0; k < A.nj; k++) {
      let i = k * 4,
        l = Math.hypot(Q[i], Q[i + 1], Q[i + 2], Q[i + 3]) || 1,
        x = Q[i] / l,
        y = Q[i + 1] / l,
        z = Q[i + 2] / l,
        w = Q[i + 3] / l,
        T = k ? A.t[k] : H,
        L = [
          1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), T[0],
          2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), T[1],
          2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y), T[2],
        ],
        U = A.par[k] < 0 ? this.R : W,
        u = A.par[k] < 0 ? 0 : A.par[k] * 12,
        o = k * 12;
      for (let r = 0; r < 12; r += 4)
        for (let c = 0; c < 4; c++) W[o + r + c] = U[u + r] * L[c] + U[u + r + 1] * L[4 + c] + U[u + r + 2] * L[8 + c] + (c === 3 ? U[u + r + 3] : 0);
    }
    if (this.n < MN_CAP) {
      let D = this.data,
        p = this.n * A.nj * 12;
      for (let k = 0; k < A.nj; k++) {
        let o = k * 12,
          B = A.b[k];
        for (let r = 0; r < 12; r += 4, p += 4) {
          D[p] = W[o + r];
          D[p + 1] = W[o + r + 1];
          D[p + 2] = W[o + r + 2];
          D[p + 3] = W[o + r] * B[0] + W[o + r + 1] * B[1] + W[o + r + 2] * B[2] + W[o + r + 3];
        }
      }
      this.n++;
    }
    /* quặng trong càng */
    if (!noOre && S.key === "Harvest" && o > 0.02) {
      let k = A.orePar * 12,
        T = A.oreT;
      this.oreAt((r, c) => (c < 3 ? W[k + r * 4 + c] * o : W[k + r * 4] * T[0] + W[k + r * 4 + 1] * T[1] + W[k + r * 4 + 2] * T[2] + W[k + r * 4 + 3]));
    }
  }
  oreAt(f) {
    if (this.nOre >= MN_CAP * 2) return;
    let a = this.ore.instanceMatrix.array,
      p = this.nOre++ * 16;
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) a[p + c * 4 + r] = r < 3 ? f(r, c) : c === 3 ? 1 : 0;
  }
  flush() {
    this.geo.instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    this.n && (this.tex.needsUpdate = !0);
    this.ore.count = this.nOre;
    this.ore.visible = this.nOre > 0;
    this.nOre && (this.ore.instanceMatrix.needsUpdate = !0);
    this.n = this.nOre = 0;
  }
}
/* pháp tuyến đất quanh một điểm, trộn với phương thẳng đứng (k = 0 đứng thẳng, 1 theo hẳn mặt đất) */
function mnUp(T, x, z, w, k, max) {
  let gx = ((T.at(x + w, z) - T.at(x - w, z)) / (2 * w)) * k,
    gz = ((T.at(x, z + w) - T.at(x, z - w)) / (2 * w)) * k,
    g = Math.hypot(gx, gz);
  g > max && ((gx *= max / g), (gz *= max / g));
  let l = Math.hypot(gx, 1, gz);
  return [-gx / l, 1 / l, -gz / l];
}
Gf.prototype.mnRigOf = function () {
  return this.mnRig || (MNA && (this.mnRig = new MinerRig(this.scene, MNA)));
};
Gf.prototype.mnDraw = function (M, g, dt, terr) {
  let R = this.mnRigOf(),
    S = R.st.get(M.id);
  S || R.st.set(M.id, (S = { key: "", from: "", fade: 1, t: 0, fromT: 0, ph: ft(), idle: ft() * 2.4, x: M.x, z: M.z }));
  S.seen = R.frame;
  dt = Math.min(dt, 0.1);
  let key,
    t,
    wk = M.wk,
    go = M.state === "move" || M.walking > 0 || M.state === "board",
    dist = Math.min(4, Math.hypot(M.x - S.x, M.z - S.z));
  S.x = M.x;
  S.z = M.z;
  if (wk && wk.t >= 0) (key = wk.t < MNK.dur.Drill ? "Drill" : "Harvest"), (t = wk.t < MNK.dur.Drill ? wk.t : wk.t - MNK.dur.Drill);
  else if (go) {
    key = "Walk";
    S.ph = (S.ph + Math.max(dist, dt * 1.2) / MNK.cyc) % 1;
    t = S.ph * MNK.dur.Walk;
  } else {
    key = "Idle";
    t = S.idle = (S.idle + dt) % MNK.dur.Idle;
  }
  if (key !== S.key) {
    S.from = S.key;
    S.fromT = S.t;
    S.fade = 0;
    S.key = key;
  }
  S.t = t;
  S.fade = Math.min(1, S.fade + dt / MNK.fade);
  let y = terr.at(M.x, M.z),
    up = mnUp(terr, M.x, M.z, 2.6, 0.55, 0.22),
    sc = MN_S * (M.state === "board" ? Ri(wr - 0.25 - (this.boarding.get(M) || 0), 0.06, 1) : 1) * (M.born !== void 0 ? Ri((g.time - M.born) / 0.35, 0.3, 1) : 1);
  R.root(M.x, y + py(this, M, dt), M.z, M.yaw, sc, ...up);
  R.pose(S);
  if (key === "Drill" || (key === "Harvest" && t < 1.12)) {
    let [hx, hz] = mnAt(M.x, M.z, M.yaw, MNK.tip);
    if (key === "Drill" && t > MNK.contact[0] && t < MNK.contact[1] && !oi) {
      let h = terr.at(hx, hz);
      ft() < dt * 9 && this.puff(hx + (ft() - 0.5) * 1.2, h + 0.4, hz + (ft() - 0.5) * 1.2, 0.7, 3.4, 1 + ft() * 0.7, 0.36, 0.5, (ft() - 0.5) * 3, 2.4, (ft() - 0.5) * 3);
      ft() < dt * 16 && this.sparks(hx, h + 0.5, hz, 1, 12, ft() < 0.5 ? [4.2, 2, 0.6] : [2.4, 0.7, 4.4], 0.42, 0.32);
      ft() < dt * 5 && this.chunks_(hx, hz, 1, 6, 0.16, [2763306, 9055202, 5911158]);
    }
    /* cục quặng bật khỏi lỗ khoan rồi nằm đúng chỗ càng sẽ kẹp */
    let u = key === "Drill" ? (t - 2.35) / 0.6 : 1;
    if (u > 0) {
      let [px, pz] = mnAt(M.x, M.z, M.yaw, MNK.pick),
        k = Math.min(1, u),
        x = mnMix(hx, px, k),
        z = mnMix(hz, pz, k),
        yy = terr.at(x, z) + 0.45 + 4 * k * (1 - k) * 2.6,
        a = k * 5 + M.id,
        s = MN_S * (0.5 + 0.5 * k) * (key === "Harvest" ? 1 - mnStepS(1.02, 1.12, t) : 1),
        c = Math.cos(a) * s,
        n = Math.sin(a) * s,
        q = 0.9 * (1 - k) + 0.5;
      /* xoay quanh trục đứng rồi ngả nghiêng một góc nhỏ */
      let cq = Math.cos(q),
        sq = Math.sin(q),
        m = [c, n * sq, n * cq, x, 0, cq * s, -sq * s, yy, -n, c * sq, c * cq, z];
      R.oreAt((r, cc) => m[r * 4 + cc]);
    }
  }
  /* thợ cứu hộ: đèn vàng nhấp nháy trên mũ */
  if (M.rescue) {
    let k = 0.55 + 0.45 * Math.sin(this.time * 6 + M.id);
    this.light.push(M.x, y + 12.4, M.z, 4.6, 2.6 * k, 1.7 * k, 0.15);
  }
  M.hit > 0 && ft() < dt * 8 && this.sparks(M.x, y + 6, M.z, 3, 12, [4, 1.4, 0.8], 0.7, 0.3);
};
/* bị hạ: chuyển mềm từ tư thế đang có sang Death */
Gf.prototype.mnFall = function (t) {
  let R = this.mnRigOf();
  if (!R) return !1;
  let S = R.st.get(t.id);
  R.st.delete(t.id);
  R.dead.length > 14 && R.dead.shift();
  R.dead.push({ x: t.x, z: t.z, yaw: t.yaw, T: 0, S: { key: "Death", t: 0, from: S ? S.key : "", fromT: S ? S.t : 0, fade: S ? 0 : 1 } });
  let y = this.heightAt(t.x, t.z);
  this.sparks(t.x, y + 7, t.z, 14, 16, [4.4, 2.2, 0.7], 0.7, 0.5);
  this.puff(t.x, y + 6, t.z, 2, 7, 1.6, 0.2, 0.6, 0.6, 5, 0);
  return !0;
};
Gf.prototype.mnEnd = function (g, dt, terr, seen) {
  let R = this.mnRig;
  if (!R) return;
  dt = Math.min(dt, 0.1);
  for (let D of R.dead) {
    let was = D.T;
    D.T += dt;
    D.S.t = Math.min(MNK.dur.Death, D.T);
    D.S.fade = Math.min(1, D.S.fade + dt / MNK.fade);
    /* lưng đập đất: bụi */
    if (was < 1.55 && D.T >= 1.55) {
      let bx = D.x - Math.sin(D.yaw) * 6,
        bz = D.z - Math.cos(D.yaw) * 6;
      for (let k = 0; k < 7; k++) this.puff(bx + (ft() - 0.5) * 7, terr.at(bx, bz) + 0.6, bz + (ft() - 0.5) * 7, 1.4, 5, 1 + ft() * 0.6, 0.34, 0.5, (ft() - 0.5) * 7, 1.6, (ft() - 0.5) * 7);
    }
    if (!seen(D.x, D.z, 14)) continue;
    /* thân nằm theo độ dốc phía sau lưng */
    let k = mnStepS(0.9, 1.7, D.T),
      bx = D.x - Math.sin(D.yaw) * 5 * k,
      bz = D.z - Math.cos(D.yaw) * 5 * k,
      up = mnUp(terr, bx, bz, 3 + 3 * k, mnMix(0.55, 1, k), mnMix(0.22, 0.6, k)),
      y = terr.at(D.x, D.z) - mnStepS(9, 11.5, D.T) * 5;
    R.root(D.x, y, D.z, D.yaw, MN_S, ...up);
    R.pose(D.S, !0);
  }
  R.dead.length && (R.dead = R.dead.filter((D) => D.T < 11.5));
  R.frame++;
  if (R.frame % 120 === 0) for (let [k, S] of R.st) S.seen < R.frame - 240 && R.st.delete(k);
  R.flush();
  this.mnVeinSync(g, terr);
};
/* một cây tinh thể: lăng trụ sáu cạnh chóp nhọn, cao 1, tím sẫm ở gốc và sáng dần lên ngọn */
function mnShard() {
  let P = [],
    C = [],
    ring = (y, r) => Array.from({ length: 6 }, (_, i) => [Math.cos((i * Math.PI) / 3) * r, y, Math.sin((i * Math.PI) / 3) * r]),
    a = ring(0, 0.82),
    b = ring(0.68, 1),
    top = [0.12, 1, 0.05],
    put = (...q) =>
      q.forEach((v) => {
        P.push(...v);
        let k = v[1] * v[1];
        C.push(mnMix(0.05, 0.42, k), mnMix(0.015, 0.13, k), mnMix(0.12, 0.82, k));
      });
  for (let i = 0; i < 6; i++) {
    let j = (i + 1) % 6;
    put(a[i], b[i], b[j]);
    put(a[i], b[j], a[j]);
    put(b[i], top, b[j]);
  }
  let g = new se();
  g.setAttribute("position", new ae(new Float32Array(P), 3));
  g.setAttribute("color", new ae(new Float32Array(C), 3));
  g.computeVertexNormals();
  return g;
}
/* ---------- vỉa quặng: cụm tinh thể và đá vụn quanh mỗi lỗ khoan; tím trong chiến dịch, ba màu quanh Siêu Căn Cứ ---------- */
const MN_VEIN = [[0.86, 3.9, 0.95], [2.1, 1.1, 0.62], [0.16, 4.6, 0.3]]; // thép (trắng xanh), nguyên tinh (hồng), plasma (lục): nhân vào màu tím gốc
Gf.prototype.mnVeinSync = function (g, terr) {
  let V = this.mnVein || (this.mnVein = { key: "", t: 0 }),
    wide = (this.w / 2 / this.zoom) * (GOC.on ? 1.9 : 1) + 130,
    see = (x) => Math.abs(x - this.cx) < wide,
    /* bệ nào đang ở gần khung nhìn: đổi thì xếp lại ngay, không đợi nhịp 45 khung */
    pads = g.sup ? g.points.reduce((q, p, i) => q | (see(p.x) ? 1 << i : 0), 0) : 0;
  if ((V.t -= 1) > 0 && V.g === g && V.pads === pads) return;
  V.t = 45;
  V.pads = pads;
  let use = g.camp || g.sandbox || g.mnOn,
    L = use ? g.mnVeins(g.sup && see) : [],
    key = L.map((v) => (v.x | 0) + "," + (v.z | 0) + (v.on ? "+" : "-") + (v.res ?? "")).join(";");
  if (V.g === g && V.key === key) return;
  V.g = g;
  V.key = key;
  let R = this.mnRig;
  if (!V.cr) {
    V.cap = 160 * 8;
    V.cr = new $n(mnShard(), Of(new jn({ vertexColors: !0, roughness: 0.22, metalness: 0.15, flatShading: !0, emissive: new Lt(0.07, 0.012, 0.15), envMapIntensity: 1.3 })), V.cap);
    V.rk = new $n(new Ai(1, 0), Of(new jn({ color: 0x2b2a31, roughness: 0.85, metalness: 0.1, flatShading: !0 })), V.cap);
    for (let m of [V.cr, V.rk]) {
      m.frustumCulled = !1;
      m.setColorAt(0, new Lt(1, 1, 1));
      this.scene.add(m);
    }
  }
  let o = new Ue(),
    c = new Lt(),
    nc = 0,
    nr = 0;
  for (let v of L) {
    let sd = (Math.abs(Math.round(v.x * 13 + v.z * 7)) % 9973) + 1,
      rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      /* phía người thợ đứng để trống cho chân */
      away = v.yaw - 0.86;
    /* cụm tinh thể: tâm cách lỗ khoan 2 ô, cây giữa cao nhất, các cây ngoài ngả ra */
    let K = v.res === undefined ? 1 : 1.55, // mạch quanh Siêu Căn Cứ to hơn
      tint = v.res === undefined ? MN_VEIN[1] : MN_VEIN[v.res],
      cx = v.x + Math.sin(away) * 2.1 * K,
      cz = v.z + Math.cos(away) * 2.1 * K;
    for (let k = 0; k < 8 && nc < V.cap; k++) {
      let a = k * 2.4 + rnd() * 0.9,
        r = k ? (0.7 + rnd() * 1.5) * K : 0,
        x = cx + Math.sin(a) * r,
        z = cz + Math.cos(a) * r,
        lean = k ? 0.25 + (r / K) * 0.24 : 0.08,
        w = (k ? 0.34 + rnd() * 0.24 : 0.62) * K,
        hh = (k ? 1.1 + rnd() * 1.3 : 3) * K;
      o.position.set(x, terr.at(x, z) - 0.25, z);
      o.rotation.set(Math.cos(a) * lean, rnd() * 6.28, -Math.sin(a) * lean, "XZY");
      o.scale.set(w, hh, w);
      o.updateMatrix();
      V.cr.setMatrixAt(nc, o.matrix);
      let lit = v.on ? 0.8 + rnd() * 0.5 : 0.18;
      V.cr.setColorAt(nc++, v.res === undefined ? c.setScalar(lit) : c.setRGB(tint[0] * lit, tint[1] * lit, tint[2] * lit));
    }
    for (let k = 0; k < 6 && nr < V.cap; k++) {
      let a = away + (rnd() - 0.5) * 4.4,
        r = 1.6 + rnd() * 2.8,
        x = v.x + Math.sin(a) * r,
        z = v.z + Math.cos(a) * r,
        s = 0.35 + rnd() * 0.6;
      o.position.set(x, terr.at(x, z) + s * 0.15, z);
      o.rotation.set(rnd() * 3, rnd() * 6, rnd() * 3);
      o.scale.set(s * 1.3, s * 0.8, s);
      o.updateMatrix();
      V.rk.setMatrixAt(nr, o.matrix);
      V.rk.setColorAt(nr++, c.setScalar(0.7 + rnd() * 0.5));
    }
  }
  V.cr.count = nc;
  V.rk.count = nr;
  V.cr.visible = nc > 0;
  V.rk.visible = nr > 0;
  for (let m of [V.cr, V.rk]) (m.instanceMatrix.needsUpdate = !0), (m.instanceColor.needsUpdate = !0);
};
/* ảnh thẻ */
Gf.prototype.mnIcon = function (e = 112, cv = !1) {
  let R = this.mnRigOf(),
    i = this.renderer,
    o = new Ni();
  o.environment = this.env;
  for (let Y of this.lights) o.add(Y.clone());
  o.add(R.mesh);
  R.root(0, 0, 0, 0.55, MN_S, 0, 1, 0);
  R.pose({ key: "Idle", t: 0.4, from: "", fade: 1 }, !0);
  R.flush();
  let f = 15.5,
    p = new nt(0, 5.4, 0),
    x = new Ui(-f / 2, f / 2, f / 2, -f / 2, 0.1, 400);
  x.position.set(p.x, p.y + 60 * Math.sin(0.42), p.z + 60 * Math.cos(0.42));
  x.lookAt(p);
  let g = new On(e, e, { samples: 4 }),
    mc = i.getClearColor(new Lt()),
    ca = i.getClearAlpha(),
    b = new Uint8Array(e * e * 4);
  i.setClearColor(0, 0);
  i.setRenderTarget(g);
  i.clear();
  i.render(o, x);
  i.readRenderTargetPixels(g, 0, 0, e, e, b);
  i.setRenderTarget(null);
  i.setClearColor(mc, ca);
  g.dispose();
  o.remove(R.mesh);
  this.scene.add(R.mesh);
  R.mesh.visible = !1;
  let w = document.createElement("canvas");
  w.width = w.height = e;
  let ctx = w.getContext("2d"),
    _ = ctx.createImageData(e, e);
  for (let Y = 0; Y < e; Y++)
    for (let j = 0; j < e; j++) {
      let K = ((e - 1 - Y) * e + j) * 4,
        q = (Y * e + j) * 4,
        ot = b[K + 3];
      for (let tt = 0; tt < 3; tt++) _.data[q + tt] = Math.pow(Math.min(1, b[K + tt] / Math.max(1, ot)), 1 / 2.2) * 255;
      _.data[q + 3] = ot;
    }
  ctx.putImageData(_, 0, 0);
  return cv ? w : w.toDataURL("image/png");
};
