/**
 * Shader sương mù chiến tranh, bản đồ tầm nhìn, hàm phụ.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Dm = 6;
/* Hai lượt. SUONG_Y: dò xem mỗi điểm ảnh nhìn trúng độ cao nào (20 bước), chỉ tính lại khi camera đổi. OS: màu sương trôi, tính mỗi khung từ độ cao đó */
var SUONG_CHUNG = `precision highp float;
uniform sampler2D heights, vis, mist, noise, caoY;
uniform vec2 mapSize, visSize, res; uniform vec3 cam; uniform vec4 yaw; uniform float time, sp, cp, war, haze, dist;
varying vec2 vUv;
float ground(vec2 p){ return texture(heights, (p / 2.0 + 0.5) / (mapSize / 2.0 + 1.0)).r * 42.5 - 4.0; }
float nz(vec2 p){ return textureLod(noise, p, 1.0).r; }
// vị trí dọc theo trục nhìn trên mặt phẳng cao y; dist > 0 là phối cảnh (camera cách tâm dist ô), 0 là chiếu song song
float along(float sy, float y){ return dist > 0.0 ? (sy * (dist - y * sp) + y * cp * dist) / max(dist * 0.08, dist * sp + sy * cp) : (sy + y * cp) / sp; }
float wide(float sx, float b, float y){ return dist > 0.0 ? sx * (dist - b * cp - y * sp) / dist : sx; }
`;
var SUONG_Y = SUONG_CHUNG + `
void main(){
  float sx0 = (vUv.x - 0.5) * res.x / cam.z, sx = sx0, sy = (0.5 - vUv.y) * res.y / cam.z;
  float x = 0.0, y = 40.0, z = 0.0, over = 1.0, b = 0.0;
  for (int k = 0; k < 20; k++) {
    b = along(sy, y); sx = wide(sx0, b, y);
    x = cam.x + sx * yaw.x + b * yaw.z;
    z = cam.y + sx * yaw.y + b * yaw.w;
    float gap = y - ground(vec2(x, z));
    if (gap <= 0.0) { y += 2.3 * (-gap) / (over - gap); break; }   // nội suy cho mép sương không bị bậc thang
    over = gap; y -= 2.3;
  }
  gl_FragColor = vec4(y, 0.0, 0.0, 1.0);
}`;
var OS = SUONG_CHUNG + `
void main(){
  float sx0 = (vUv.x - 0.5) * res.x / cam.z, sy = (0.5 - vUv.y) * res.y / cam.z;
  float y = texelFetch(caoY, ivec2(gl_FragCoord.xy), 0).r, b = along(sy, y), sx = wide(sx0, b, y);
  float x = cam.x + sx * yaw.x + b * yaw.z;
  float z = cam.y + sx * yaw.y + b * yaw.w;
  vec2 p = vec2(x, z);
  float c1 = nz(p * 0.0042 + vec2(time * 0.0065, time * 0.0021)), c2 = nz(p * 0.0125 - vec2(time * 0.0118, -time * 0.0044)), c3 = nz(p * 0.031 + vec2(time * 0.019, time * 0.027));
  float cloud = smoothstep(0.34, 0.68, c1 * 0.52 + c2 * 0.33 + c3 * 0.15);
  // vùng ta không nhìn thấy
  vec2 warp = vec2(c2, c3) - 0.5;
  vec2 v = texture(vis, (p + warp * 16.0) / (visSize * ${Dm.toFixed(1)})).rg;
  float dark = war * (1.0 - smoothstep(0.08, 0.92, v.r));
  float aw = dark * mix(0.86, 0.5, v.g) * (0.86 + 0.2 * cloud);
  vec3 cw = mix(vec3(0.012, 0.016, 0.034), vec3(0.1, 0.125, 0.205), cloud * (0.45 + 0.55 * c3));
  // sương trôi
  vec4 m = texture(mist, (p + warp * 22.0) / mapSize);
  float low = 1.0 - smoothstep(2.5, 9.0, y);
  float bank = smoothstep(0.5, 0.67, c1 * 0.65 + c2 * 0.35);
  float am = haze * low * clamp(m.r * (0.16 + 0.84 * cloud) * 0.66 + bank * 0.24, 0.0, 0.68) * (0.55 + 0.75 * smoothstep(0.3, 0.7, c3));
  am *= mix(1.0, 0.55, dark);
  vec3 cm = dist > 0.0 ? vec3(0.235, 0.235, 0.24) : vec3(0.25, 0.3, 0.45);
  if (dist > 0.0) { am *= 0.42; cw = mix(cw, vec3(dot(cw, vec3(0.3, 0.5, 0.2))) * vec3(1.02, 1.0, 0.98), 0.75); }   // góc phối cảnh: sương mỏng, xám trung tính
  cm = mix(cm, vec3(0.19, 0.46, 0.23), clamp(m.g * 1.3, 0.0, 1.0));
  cm = mix(cm, vec3(0.55, 0.2, 0.09), clamp(m.b * 1.3, 0.0, 1.0));
  cm *= mix(1.0, 0.4, dark) * (0.8 + 0.45 * c2);
  float a = am + aw * (1.0 - am);
  vec3 col = cm * am + cw * aw * (1.0 - am);                  // màu đã nhân sẵn độ đục
  // mép bản đồ chìm dần vào bóng tối, không để lộ đường cắt
  float off = max(max(-p.x, -p.y), max(p.x - mapSize.x, p.y - mapSize.y));
  float rim = smoothstep(-8.5, -1.0, off + (c3 - 0.5) * 5.0);
  col = mix(col, dist > 0.0 ? mix(vec3(0.006, 0.006, 0.007), vec3(0.045, 0.045, 0.048), cloud * 0.6) : mix(vec3(0.0035, 0.0045, 0.01), vec3(0.03, 0.04, 0.075), cloud * 0.6), rim);
  a = mix(a, 1.0, rim);
  if (a < 0.004) discard;
  gl_FragColor = vec4(col, a);
}`;
var HS = `uniform sampler2D t; varying vec2 vUv;
void main(){
  vec4 c = texture2D(t, vUv);
  if (c.a < 0.004) discard;
  gl_FragColor = vec4(c.rgb / c.a, c.a);
  #include <colorspace_fragment>
}`;
function GS(s, t) {
  let n = s.w / 4,
    i = s.h / 4,
    r = [new Float32Array(n * i), new Float32Array(n * i), new Float32Array(n * i)],
    o = {
      [re.MUD]: [0.85, 0, 0],
      [re.ACID]: [1, 1, 0],
      [re.DEEP]: [1, 1, 0],
      [re.LAVA]: [0.6, 0, 1],
      [re.CRYSTAL]: [0.3, 0, 0],
      [re.RUINS]: [0.25, 0, 0],
    };
  for (let u = 0; u < s.h; u++)
    for (let h = 0; h < s.w; h++) {
      let p = o[t.code[u * s.w + h]];
      if (!p) continue;
      let d = ((u / 4) | 0) * n + ((h / 4) | 0);
      for (let f = 0; f < 3; f++) r[f][d] += p[f] / (4 * 4);
    }
  for (let u of s.marks)
    if (u.kind === "K" || u.kind === "N") {
      let h = (u.kind === "N" ? 46 : 30) / 4;
      for (let p = Math.max(0, (u.z / 4 - h) | 0); p < Math.min(i, u.z / 4 + h); p++)
        for (let d = Math.max(0, (u.x / 4 - h) | 0); d < Math.min(n, u.x / 4 + h); d++)
          r[0][p * n + d] += Math.max(0, 1 - Math.hypot(d - u.x / 4, p - u.z / 4) / h) * 0.8;
    }
  let a = new Uint8Array(n * i * 4),
    c = new Float32Array(n * i);
  r.forEach((u, h) => {
    for (let p = 0; p < 2; p++) {
      for (let f = 0; f < i; f++)
        for (let x = 0; x < n; x++) {
          let g = 0;
          for (let m = -4; m <= 4; m++) g += u[f * n + Math.max(0, Math.min(n - 1, x + m))];
          c[f * n + x] = g / (2 * 4 + 1);
        }
      for (let f = 0; f < i; f++)
        for (let x = 0; x < n; x++) {
          let g = 0;
          for (let m = -4; m <= 4; m++) g += c[Math.max(0, Math.min(i - 1, f + m)) * n + x];
          u[f * n + x] = g / (2 * 4 + 1);
        }
    }
    for (let p = 0; p < n * i; p++) a[p * 4 + h] = Math.min(255, u[p] * 330);
  });
  let l = new Ln(a, n, i);
  return ((l.magFilter = l.minFilter = Ve), (l.needsUpdate = !0), l);
}
var Sy = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
var Bf = class {
  constructor(t, e, n, i, r) {
    let o = t.w / 2 + 1,
      a = t.h / 2 + 1,
      c = t.hb ? null : atob(t.height),
      l = new Uint8Array(o * a * 4);
    for (let p = 0; p < o * a; p++) l[p * 4] = c ? c.charCodeAt(p) : t.hb[p];
    let u = new Ln(l, o, a);
    ((u.magFilter = u.minFilter = Ve),
      (u.needsUpdate = !0),
      (this.vw = Math.ceil(t.w / Dm) + 1),
      (this.vh = Math.ceil(t.h / Dm) + 1),
      (this.cur = new Float32Array(this.vw * this.vh * 2)),
      (this.px = new Uint8Array(this.vw * this.vh * 4)));
    let h = (this.vis = new Ln(this.px, this.vw, this.vh));
    ((h.magFilter = h.minFilter = Ve),
      (h.needsUpdate = !0),
      (this.mat = new Je({
        uniforms: {
          veil: { value: violetTexture35() },
          caoY: { value: null },
          heights: { value: u },
          vis: { value: h },
          mist: { value: GS(t, e) },
          noise: { value: n },
          mapSize: { value: new Et(t.w, t.h) },
          visSize: { value: new Et(this.vw, this.vh) },
          res: { value: new Et(1, 1) },
          cam: { value: new nt() },
          yaw: { value: new Xe(CRx, CRz, CDx, CDz) },
          time: { value: 0 },
          sp: { value: i },
          cp: { value: r },
          dist: { value: 0 },
          war: { value: 1 },
          haze: { value: 1 },
        },
        vertexShader: Sy,
        fragmentShader: OS,
        blending: Ms,
        depthTest: !1,
        depthWrite: !1,
      })),
      (this.matY = new Je({ uniforms: this.mat.uniforms, vertexShader: Sy, fragmentShader: SUONG_Y, blending: Ms, depthTest: !1, depthWrite: !1 })),
      (this.copy = new Je({
        uniforms: { t: { value: null } },
        vertexShader: Sy,
        fragmentShader: HS,
        transparent: !0,
        depthTest: !1,
        depthWrite: !1,
      })),
      (this.quad = new Jt(new bi(2, 2), this.mat)),
      (this.quad.frustumCulled = !1),
      (this.scene = new Ni()),
      this.scene.add(this.quad),
      (this.to = new Jt(this.quad.geometry, this.copy)),
      (this.to.frustumCulled = this.to.matrixAutoUpdate = !1),
      (this.to.renderOrder = 1e7),
      (this.camera = new Ui(-1, 1, 1, -1, 0, 1)),
      (this.rt = null),
      (this.level = 1),
      (this.t = 0),
      (this.fresh = !0));
  }
  reset() {
    (this.cur.fill(0), (this.fresh = !0));
  }
  dispose() {
    let t = this.mat.uniforms;
    (t.veil.value.dispose(),
      t.heights.value.dispose(),
      t.vis.value.dispose(),
      t.mist.value.dispose(),
      this.mat.dispose(),
      this.matY.dispose(),
      this.rtY?.dispose(),
      this.copy.dispose(),
      this.quad.geometry.dispose(),
      this.rt?.dispose());
  }
  update(t, e) {
    if (((this.mat.uniforms.time.value += e), (this.t -= e), this.t > 0 && !this.fresh)) return;
    this.t = 0.15;
    let n = t.sightGrid,
      i = t.sightStamp,
      r = t.seenEver,
      o = this.cur,
      a = this.px,
      c = this.fresh ? 1 : 0.38;
    for (let l = 0; l < n.length; l++) {
      let u = i && n[l] === i ? 1 : 0;
      ((o[l * 2] += (u - o[l * 2]) * c),
        (o[l * 2 + 1] += (r[l] - o[l * 2 + 1]) * c),
        (a[l * 4] = o[l * 2] * 255),
        (a[l * 4 + 1] = o[l * 2 + 1] * 255));
    }
    ((this.fresh = !i), (this.vis.needsUpdate = !0));
  }
  /* tính ảnh sương (nửa độ phân giải) trước khi vẽ cảnh; tấm sương `to` nằm trong cảnh chính và được vẽ sau cùng */
  render(t, n, i) {
    /* có lượt hậu kỳ thì sương phủ ở đó (Nf.render), khỏi trộn vào khung khử răng cưa bốn mẫu; không thì dùng tấm sương trong cảnh */
    this.to.visible = !!this.level && !n.canGlow;
    n.glow && (n.glow.suong = null);
    if (!this.level) return;
    let r = this.mat.uniforms;
    (r.cam.value.set(n.cx, n.cz, n.zoom),
      r.yaw.value.set(CRx, CRz, CDx, CDz),
      (r.sp.value = $e),
      (r.cp.value = Oi),
      (r.dist.value = n.camD()),
      r.res.value.set(n.w, n.h),
      (r.war.value = i.needSight ? 1 : 0),
      (r.haze.value = (this.level === 2 ? 1.6 : 1) * (typeof Pr !== "undefined" && Pr ? 0.36 : 1)));
    let o = Math.max(2, Math.round((n.w * n.ratio) / 2)),
      a = Math.max(2, Math.round((n.h * n.ratio) / 2));
    this.rt
      ? (this.rt.width !== o || this.rt.height !== a) && this.rt.setSize(o, a)
      : (this.rt = new On(o, a, { type: n.canGlow ? ss : Ti, depthBuffer: !1 }));
    this.rtY
      ? (this.rtY.width !== o || this.rtY.height !== a) && (this.rtY.setSize(o, a), (this.kY = ""))
      : (this.rtY = new On(o, a, { type: n.canGlow ? ss : bs, format: 1028, minFilter: 1003, magFilter: 1003, depthBuffer: !1 }));
    let kY = [n.cx, n.cz, n.zoom, n.w, n.h, r.dist.value, CRx].join();
    let c = t.autoClear,
      old = t.getRenderTarget(),
      l = t.getClearColor(new Lt()),
      u = t.getClearAlpha();
    t.setClearColor(0, 0);
    t.autoClear = !0;
    if (kY !== this.kY) {
      this.kY = kY;
      r.caoY.value = null;
      this.quad.material = this.matY;
      t.setRenderTarget(this.rtY);
      t.render(this.scene, this.camera);
      this.quad.material = this.mat;
    }
    r.caoY.value = this.rtY.texture;
    n.canGlow && (n.glow.suong = this.rt.texture);
    (t.setRenderTarget(this.rt),
      t.render(this.scene, this.camera),
      t.setClearColor(l, u),
      (this.copy.uniforms.t.value = this.rt.texture),
      t.setRenderTarget(old),
      (t.autoClear = c));
  }
};
var Ff = 4;
var Ey = Math.random;
function Ty(s, t, e, n) {
  let i = new te(),
    r = s.terrain,
    o = s.data,
    a = new Ue(),
    c = new Lt(),
    l = {},
    u = (_) =>
      (l[_] ||= e({ root: t.props[_](), clips: {}, reset() {}, apply() {}, scale: 1 }).geos[0]),
    h = new Map();
  for (let _ of o.props || []) {
    /* xác tàu, tháp... nằm dưới chân mỏ phụ thì bỏ */
    if (s.mines.some((m) => Math.hypot(m.x - _.x, m.z - _.z) < 15)) continue;
    /* nằm trên bệ đáp Siêu Căn Cứ thì bỏ */
    if (s.sup && s.points.some((m) => Math.hypot(m.x - _.x, m.z - _.z) < kn + 13)) continue;
    let v = _.t + ":" + Math.floor(_.x / 200);
    (h.has(v) || h.set(v, []), h.get(v).push(_));
  }
  let p = 31,
    d = () => (p = (p * 16807) % 2147483647) / 2147483647;
  for (let _ of h.values()) {
    let v = new $n(u(_[0].t), n, _.length);
    (_.forEach((R, S) => {
      (a.position.set(R.x, r.at(R.x, R.z) - 0.35, R.z),
        a.rotation.set(0, R.yaw, 0),
        a.scale.setScalar(Ff * R.s),
        a.updateMatrix(),
        v.setMatrixAt(S, a.matrix),
        v.setColorAt(S, c.setScalar(0.82 + d() * 0.3)));
    }),
      v.computeBoundingSphere(),
      i.add(v));
  }
  let f = (_, v, R, S, E) => (
      _.position.set(v, r.at(v, R), R),
      (_.rotation.y = S),
      _.scale.setScalar(E),
      i.add(_),
      _
    ),
    /* mỏ phụ: mô hình M-02 do units/mine-site-render.js vẽ; hình cũ chỉ dùng khi thiếu dữ liệu mô hình */
    x = (MSA ? [] : s.mines).map((_, v) => {
      f(new Jt(u("mine"), n), _.x, _.z, v * 1.3, Ff);
      let R = f(new Jt(u("mineLamp"), new Qe()), _.x, _.z, v * 1.3, Ff);
      return { id: _.id, lamp: R };
    }),
    g = new Map(s.caches.map((_) => [_.i, f(new Jt(u("cache"), n), _.x, _.z, _.i * 2.1, Ff)])),
    m = new Kt(),
    y = new Lt(),
    b = new nt(),
    w = new nt(),
    k = new an();
  return {
    group: i,
    update(_, v, R, S) {
      x.length && s.mines.forEach((V, M) => {
        let { lamp: et } = x[M],
          Y = 0.75 + 0.25 * Math.sin(R * 4 + M);
        if (
          (V.held
            ? et.material.color.setRGB(0.25 * Y, 1.25 * Y, 1.7 * Y)
            : et.material.color.setRGB(0.7 * Y, 0.42 * Y, 0.08),
          !S(V.x, V.z, 14))
        )
          return;
        let j = r.at(V.x, V.z);
        (_.rings.push(
          m.compose(b.set(V.x, j + 0.5, V.z), k, w.set(12, 1, 12)),
          V.held ? y.setRGB(0.06, 0.45, 0.6) : y.setRGB(0.3, 0.18, 0.03)
        ),
          _.light.push(
            V.x,
            j + 12.5,
            V.z,
            V.held ? 6 : 4,
            V.held ? 0.25 : 1.2 * Y,
            V.held ? 1.3 : 0.7 * Y,
            V.held ? 1.9 : 0.1
          ),
          V.held &&
            v > 0 &&
            Ey() < v * 2.2 &&
            _.puff(V.x + (Ey() - 0.5) * 3, j + 7, V.z - 2, 0.8, 3, 2, 0.55, 0.3, 1.2, 3.4, 0));
      });
      let E = new Set();
      for (let V of s.caches) {
        if ((E.add(V.i), !S(V.x, V.z, 8) || (s.needSight && !s.explored(V.x, V.z)))) continue;
        let M = r.at(V.x, V.z),
          et = 0.7 + 0.3 * Math.sin(R * 3 + V.i);
        (_.halos.push(
          m.compose(b.set(V.x, M + 0.4, V.z), k, w.set(5.5, 1, 5.5)),
          y.setRGB(0.02, 0.2 * et, 0.26 * et)
        ),
          _.light.push(V.x, M + 5 + Math.sin(R * 2 + V.i), V.z, 2.6, 0.4 * et, 2 * et, 2.4 * et));
      }
      for (let [V, M] of g) M.visible = E.has(V);
    },
  };
}
var Ay = (50 * Math.PI) / 180;
var $e = Math.sin(Ay);
var Oi = Math.cos(Ay);
/* Hướng nhìn của camera: xoay chéo 45 độ quanh trục đứng (kiểu Dawn of War). Phía đông của bản đồ nằm ở phía trên bên phải
   màn hình. CR = hướng sang phải màn hình, CD = hướng về phía người xem (xuống màn hình), tính trên mặt đất (x, z). */
var CAM_YAW = -Math.PI / 4,
  CRx = 1,
  CRz = 0,
  CDx = 0,
  CDz = 1;
function camYawSet(y) {
  CAM_YAW = y;
  CRx = Math.cos(y);
  CRz = -Math.sin(y);
  CDx = Math.sin(y);
  CDz = Math.cos(y);
}
camYawSet(CAM_YAW);
/* góc xoay theo mức phóng: phóng to (zoom >= 7) nhìn chéo 45°, thu nhỏ (zoom <= 4) về hướng nhìn cũ từ phía nam,
   ở giữa chuyển mượt (smoothstep). Góc nhìn phối cảnh (camera-rig.js) giữ chéo lâu hơn: từ 4,4 trở lên, chỉ quay về phía nam khi thu nhỏ gần hết */
function camYawFor(z) {
  let t = Math.max(0, Math.min(1, GOC.on ? (z - 3) / 1.4 : (z - 4) / 3));
  return (-Math.PI / 4) * t * t * (3 - 2 * t);
}
/* dời tâm camera theo trục màn hình: sx sang phải, sy xuống dưới (đơn vị mặt đất) */
function camPan(sx, sy) {
  vt.cx += sx * CRx + sy * CDx;
  vt.cz += sx * CRz + sy * CDz;
}
var Ns = Math.PI * 2;
var Ri = (s, t, e) => (s < t ? t : s > e ? e : s);
var ft = Math.random;
var VS = { idle: !0, walk: !0, attack: !0, work: !0 };
