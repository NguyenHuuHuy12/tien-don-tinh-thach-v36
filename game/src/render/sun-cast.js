/**
 * Bóng đổ của quân, quái, nhà lên mặt đất và bầu ánh sáng ngày xám cho góc nhìn phối cảnh.
 *  - Hai khung một lần, vẽ một lượt "nhìn từ mặt trời" vào ảnh sunMap (một kênh, số thực 16 bit): mỗi điểm ghi độ cao của vật gần mặt trời nhất trên tia nắng đó.
 *    Mặt đất (js/mat-dat-net.js) so độ cao của mình với ảnh này để biết có bị che không, và làm mép bóng mềm dần theo khoảng cách tới vật.
 *  - Lưới dùng để vẽ bóng là lưới thô của lượt viền sáng (quái) hoặc lưới gộp có sẵn (quân, nhà); quái xa vẽ bằng ảnh chụp sẵn thì đổ bóng bằng khối bầu dục.
 *  - Tắt được trong Cài đặt (khóa tdtt_bong) và không chạy ở góc nhìn thẳng. Chỉ là hình, không đụng tới mô phỏng.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* da: cỡ ảnh bóng của khối đá, rộng hơn vì phủ cả dải dư của lớp nền */
const BONG = { on: !0, size: 2048, da: 2944, blob: 2600, nhip: 2 };
try {
  BONG.on = localStorage.getItem("tdtt_bong") !== "tat";
} catch {}
function bongDat(on) {
  BONG.on = on;
  try {
    localStorage.setItem("tdtt_bong", on ? "bat" : "tat");
  } catch {}
  for (let id of ["bong", "bong2"]) xt(id) && (xt(id).value = on ? "bat" : "tat");
}
const CAST_FS = "varying float vY; void main(){ gl_FragColor = vec4(vY + 64.0, 0.0, 0.0, 1.0); }";
Object.assign(Gf.prototype, {
  /* màu đèn: trung tính, nắng từ bên trái ở góc phối cảnh; tím xanh như trước ở góc thẳng */
  sunLight() {
    this.rockMat && this.rockMat.userData.phoi !== GOC.on && ((this.rockMat.userData.phoi = GOC.on), this.rockMat.color.setHex(GOC.on ? 0x6a6259 : 2435398));
    if (this.sunL === GOC.on) return;
    this.siteXam.value = GOC.on ? 0.85 : 0;
    this.sunL = GOC.on;
    let [a, b, c] = this.lights;
    if (GOC.on) {
      a.color.setHex(0xd4d8e0);
      a.groundColor.setHex(0x4e443a);
      a.intensity = 1.35;
      b.color.setHex(0xfff0dc);
      b.intensity = 3.1;
      b.position.set(-0.8, 1, 0.12);
      c.color.setHex(0xaebcd0);
      c.intensity = 0.7;
      c.position.set(0.9, 0.5, -0.5);
    } else {
      a.color.setHex(11058416);
      a.groundColor.setHex(2759736);
      a.intensity = 1.2;
      b.color.setHex(15002879);
      b.intensity = 2.7;
      b.position.set(-0.4, 1, 0.75);
      c.color.setHex(16738970);
      c.intensity = 1.1;
      c.position.set(1, 0.5, -0.6);
    }
    for (let k in this.imp) this.imp[k].drop && this.imp[k].drop();
    this.impQ = null;
  },
  sunInit() {
    let U = {};
    this.sunRT = new On(BONG.size, BONG.size, { format: 1028, type: ss, minFilter: 1008, magFilter: Ve, generateMipmaps: !0, stencilBuffer: !1 });
    this.sunDa = new On(BONG.da, BONG.da, { format: 1028, type: ss, minFilter: 1008, magFilter: Ve, generateMipmaps: !0, stencilBuffer: !1 });
    this.sunDaSc = new Ni();
    this.sunDaSc.matrixAutoUpdate = this.sunDaSc.matrixWorldAutoUpdate = !1;
    this.sunCam = new Ui(-1, 1, 1, -1, -1, 1);
    this.sunCam.matrixAutoUpdate = this.sunCam.matrixWorldAutoUpdate = !1;
    this.sunCam.layers.set(1);
    for (let q of this.lights) q.layers.enable(1);
    let S = (this.sunScene = new Ni());
    S.matrixAutoUpdate = S.matrixWorldAutoUpdate = !1;
    /* vật liệu ghi độ cao: cho lô vẽ gộp khớp, và cho lưới thường, lưới có xương, InstancedMesh */
    let one = new Je({
      uniforms: U,
      side: vn,
      vertexShader: "varying float vY; void main(){ vec4 w = instanceMatrix * vec4(position, 1.0); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: CAST_FS,
    });
    this.sunMat = new Je({
      side: vn,
      vertexShader: `varying float vY;
#include <common>
#include <skinning_pars_vertex>
void main(){
#include <skinbase_vertex>
#include <begin_vertex>
#include <skinning_vertex>
  vec4 w = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  w = instanceMatrix * w;
#endif
  w = modelMatrix * w; vY = w.y; gl_Position = projectionMatrix * viewMatrix * w;
}`,
      fragmentShader: CAST_FS,
    });
    for (let [k, r] of Object.entries(this.rig)) {
      if (!r.b.one.solid) continue;
      let own = r.mask && r.mask.geometry.attributes.position !== r.b.one.solid.attributes.position && k !== "nha_titan",
        m = (r.cast = jbMesh(own ? r.mask.geometry : r.b.one.solid, jointMat(one, r.jt.tex, own ? null : r.b.hai)));
      r.castLv = own ? null : r.lv;
      m.layers.enable(1);
      r.all.push(m);
      S.add(m);
    }
    /* khối bầu dục cho quái vẽ bằng ảnh chụp sẵn */
    let g = new as(),
      e = new Ai(1, 1);
    g.setAttribute("position", e.attributes.position);
    this.sunB = new ni(new Float32Array(BONG.blob * 4), 4);
    g.setAttribute("at", this.sunB);
    g.instanceCount = 0;
    let B = (this.sunBlob = new Jt(
      g,
      new Je({
        vertexShader: "attribute vec4 at; varying float vY; void main(){ vec3 w = at.xyz + position * vec3(at.w, at.w * 0.8, at.w); vY = w.y; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }",
        fragmentShader: CAST_FS,
      })
    ));
    B.frustumCulled = B.visible = !1;
    B.matrixAutoUpdate = B.matrixWorldAutoUpdate = !1;
    B.layers.enable(1);
    S.add(B);
    this.sunN = 0;
  },
  /* quái vẽ bằng ảnh chụp sẵn: ghi lại chỗ đứng để đổ bóng */
  sunAdd(x, y, z, r) {
    if (!this.sunB || this.sunN >= BONG.blob) return;
    let a = this.sunB.array,
      o = this.sunN++ * 4;
    a[o] = x;
    a[o + 1] = y + r * 0.7;
    a[o + 2] = z;
    a[o + 3] = r * 0.92;
  },
  /* hình chữ nhật trên mặt đất (theo trục màn hình) phủ mọi chỗ mà tia nắng đi qua khung nhìn; le: nới khung nhìn thêm mỗi bên (điểm ảnh CSS) */
  sunHop(le) {
    let kx = window.__DATNET.KX,
      kz = window.__DATNET.KZ,
      [p, q] = le || [0, 0],
      o = [1e9, -1e9, 1e9, -1e9];
    for (let y of [-3, 40])
      for (let u of [-p, this.w + p])
        for (let v of [-q, this.h + q]) {
          let r = this.planeAt(u, v, y),
            x = r[0] - kx * y,
            z = r[1] - kz * y,
            a = x * CRx + z * CRz,
            b = x * CDx + z * CDz;
          o[0] = Math.min(o[0], a);
          o[1] = Math.max(o[1], a);
          o[2] = Math.min(o[2], b);
          o[3] = Math.max(o[3], b);
        }
    return o;
  },
  /* khung của ảnh bóng cỡ n phủ hình chữ nhật trên: cỡ khung đi theo nấc và tâm bám lưới điểm ảnh để mép bóng không rung khi kéo camera */
  sunKhung([a0, a1, b0, b1], rx, rz, dx, dz, n) {
    let kx = window.__DATNET.KX,
      kz = window.__DATNET.KZ,
      nac = (v) => Math.ceil(Math.pow(2, Math.ceil(Math.log2(v) * 6) / 6)),
      ha = nac((a1 - a0) / 2 + 4),
      hb = nac((b1 - b0) / 2 + 4),
      ta = (2 * ha) / n,
      tb = (2 * hb) / n,
      ac = Math.round((a0 + a1) / 2 / ta) * ta,
      bc = Math.round((b0 + b1) / 2 / tb) * tb,
      M = new Kt().set(
        rx / ha, -(kx * rx + kz * rz) / ha, rz / ha, -ac / ha,
        dx / hb, -(kx * dx + kz * dz) / hb, dz / hb, -bc / hb,
        0, -1 / 170, 0, 70 / 170,
        0, 0, 0, 1
      );
    return { ha, hb, ac, bc, M, A: new Xe(rx, rz, ac, 1 / ha), B: new Xe(dx, dz, bc, 1 / hb), lo: Math.max(0, Math.min(9, 1 + Math.ceil(Math.log2(2.6 / Math.min(ta, tb))))) };
  },
  /* gọi sau khi mọi lô vẽ đã flush, trước khi vẽ cảnh */
  sunCast() {
    let net = this.ground && this.ground.net && this.ground.net(),
      U = net && net.uni;
    if (!U) return void (this.sunN = 0);
    U.time.value = this.time;
    U.truc.value.set(CRx, CRz, CDx, CDz);
    let on = BONG.on && this.canGlow && GOC.on;
    U.sunOn.value = on ? 1 : 0;
    if (!on) return void (this.sunN = 0);
    this.sunRT || this.sunInit();
    let [a0, a1, b0, b1] = this.sunHop(),
      nn = this.nen && this.nen.bat ? this.nen.nhin : null;
    /* ảnh bóng gắn với mặt đất chứ không gắn với màn hình, nên ảnh của khung trước vẫn đúng chỗ khi kéo camera: còn phủ hết vùng nhìn thì hai khung mới vẽ lại một lần.
       Quân chạy nhanh nhất cũng chỉ nhích dưới một điểm ảnh giữa hai lần. BONG.nhip: số khung giữa hai lần vẽ */
    let S = this.sunS || (this.sunS = { t: 1e9, a0: 1, a1: -1, b0: 1, b1: -1, w: 0, rx: 0 }),
      vua = S.u === U && S.rx === CRx && a0 >= S.a0 && a1 <= S.a1 && b0 >= S.b0 && b1 <= S.b1 && a1 - a0 > S.w * 0.8,
      /* bóng khối đá: khung đi theo lớp nền đang vẽ (rộng hơn màn hình), hoặc theo màn hình khi vẽ thẳng */
      doiDa = (nn ? S.daSo !== nn.so : !vua || S.daSo !== 0) || S.daU !== U || S.daV !== this.ground.daV || S.stK !== this.stillK;
    if (++S.t < BONG.nhip && vua && !doiDa) return void (this.sunN = 0);
    let C = this.sunCam;
    S.t = 0;
    /* khung cũ còn phủ hết vùng nhìn thì giữ nguyên khung, chỉ vẽ lại quân */
    if (!vua) {
      let k = (S.k = this.sunKhung([a0, a1, b0, b1], CRx, CRz, CDx, CDz, BONG.size));
      S.u = U;
      S.rx = CRx;
      S.w = a1 - a0;
      [S.a0, S.a1, S.b0, S.b1] = [k.ac - k.ha + 1, k.ac + k.ha - 1, k.bc - k.hb + 1, k.bc + k.hb - 1];
      U.sunA.value.copy(k.A);
      U.sunB.value.copy(k.B);
      U.sunMap.value = this.sunRT.texture;
      U.sunLo.value = k.lo;
    }
    C.projectionMatrix.copy(S.k.M);
    C.projectionMatrixInverse.copy(S.k.M).invert();
    let g = this.sunBlob;
    g.geometry.instanceCount = this.sunN;
    g.visible = this.sunN > 0;
    this.sunN && (this.sunB.clearUpdateRanges(), this.sunB.addUpdateRange(0, this.sunN * 4), (this.sunB.needsUpdate = !0));
    this.sunN = 0;
    /* nhóm riêng (Titan, siêu chiến binh, thợ mỏ, nhà cửa đứng yên): mọi lưới đặc đều đổ bóng */
    for (let q of this.scene.children) {
      if (q === this.ground.group || q === this.ground.groupSong || q === this.sceneView || q.isLight || (q.type !== "Group" && !q.isMesh)) continue;
      if (q.type !== "Group" || !q.visible || q.userData.bong) continue;
      q.userData.bong = 1;
      q.traverse((m) => m.isMesh && !(m.material.transparent || m.material.isMeshBasicMaterial) && m.layers.enable(1));
    }
    let R = this.renderer,
      old = R.getRenderTarget(),
      col = R.getClearColor(new Lt()),
      al = R.getClearAlpha(),
      ac_ = R.autoClear,
      bg = this.scene.background;
    R.setRenderTarget(this.sunRT);
    R.setClearColor(0, 1);
    /* ảnh ghi (độ cao + 64); 0 là không có vật nào */
    R.state.buffers.color.setMask(!0);
    R.state.buffers.depth.setMask(!0);
    let gl = R.getContext();
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 1]);
    gl.clearBufferfi ? gl.clearBufferfv(gl.DEPTH, 0, [1]) : 0;
    R.autoClear = !1;
    /* khối đá có sẵn của bản đồ: ảnh riêng, chỉ vẽ lại khi khung hoặc danh sách đá đổi. Bóng của chúng trên đất nằm sẵn trong ảnh đất (mat-dat.js, bongDa);
       ảnh này dùng cho chính mặt đá, vách, hình dán và chỗ đất chưa có ảnh tính sẵn */
    if (doiDa) {
      let k = nn ? this.sunKhung(nn.hop, Math.cos(nn.yaw), -Math.sin(nn.yaw), Math.sin(nn.yaw), Math.cos(nn.yaw), BONG.da) : this.sunKhung([a0, a1, b0, b1], CRx, CRz, CDx, CDz, BONG.da);
      U.daA.value.copy(k.A);
      U.daB.value.copy(k.B);
      U.daLo.value = k.lo;
      U.sunDa.value = this.sunDa.texture;
      C.projectionMatrix.copy(k.M);
      C.projectionMatrixInverse.copy(k.M).invert();
      S.daSo = nn ? nn.so : 0;
      S.daU = U;
      S.daV = this.ground.daV;
      S.stK = this.stillK;
      let K = this.ground.casters();
      if (this.sunK !== K) {
        this.sunK && this.sunDaSc.remove(...this.sunK);
        this.sunDaSc.add(...K);
        this.sunK = K;
      }
      R.setRenderTarget(this.sunDa);
      gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 1]);
      gl.clearBufferfv(gl.DEPTH, 0, [1]);
      /* cùng ảnh đó: tháp, xác tàu, đá nhỏ… đứng yên của cảnh trí */
      let D = this.sunDa.texture;
      C.layers.set(0);
      D.generateMipmaps = !1;
      R.render(this.sunDaSc, C);
      D.generateMipmaps = !0;
      this.vatVe(this.sceneView.children, C);
      C.layers.set(1);
      R.setRenderTarget(this.sunRT);
      C.projectionMatrix.copy(S.k.M);
      C.projectionMatrixInverse.copy(S.k.M).invert();
    }
    /* các tầng ảnh thô chỉ cần dựng một lần, sau lượt vẽ thứ hai: shader dò nhanh "quanh đây có vật đổ bóng không" */
    let X = this.sunRT.texture;
    X.generateMipmaps = !1;
    R.render(this.sunScene, C);
    X.generateMipmaps = !0;
    this.scene.overrideMaterial = this.sunMat;
    R.render(this.scene, C);
    this.scene.overrideMaterial = null;
    this.scene.background = bg;
    R.autoClear = ac_;
    R.setClearColor(col, al);
    R.setRenderTarget(old);
  },
});
