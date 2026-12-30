/**
 * Kết cấu hạt sinh bằng mã và shader hạt.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Dt = Math.random;
var Ds = Math.PI * 2;
var lo = (s, t, e) => (s < t ? t : s > e ? e : s);
var uo = (s, t, e) => {
  let n = lo((e - s) / (t - s), 0, 1);
  return n * n * (3 - 2 * n);
};
var ta = 128;
var Yh = ta * 4;
function xy(s) {
  let t = new Float32Array(4096),
    e = s;
  for (let n = 0; n < 4096; n++) t[n] = (e = (e * 16807) % 2147483647) / 2147483647;
  return (n, i, r, o = 64) => {
    let a = Math.floor(n),
      c = Math.floor(i),
      l = Math.floor(r),
      u = n - a,
      h = i - c,
      p = r - l,
      d = u * u * (3 - 2 * u),
      f = h * h * (3 - 2 * h),
      x = p * p * (3 - 2 * p),
      g = (y, b, w) => t[(y & 15) | (((((b % o) + o) % o) & 15) << 4) | ((w & 15) << 8)],
      m = (y, b, w) => y + (b - y) * w;
    return m(
      m(m(g(a, c, l), g(a + 1, c, l), d), m(g(a, c + 1, l), g(a + 1, c + 1, l), d), f),
      m(
        m(g(a, c, l + 1), g(a + 1, c, l + 1), d),
        m(g(a, c + 1, l + 1), g(a + 1, c + 1, l + 1), d),
        f
      ),
      x
    );
  };
}
function yy(s) {
  let t = new Uint8Array(Yh * Yh * 4);
  for (let n = 0; n < 16; n++)
    for (let i = 0; i < ta; i++)
      for (let r = 0; r < ta; r++) {
        let o = ((r + 0.5) / ta) * 2 - 1,
          a = ((i + 0.5) / ta) * 2 - 1,
          c = (((n >> 2) * ta + i) * Yh + (n & 3) * ta + r) * 4,
          [l, u, h] = s(n, o, a),
          p = 1 - uo(0.86, 0.98, Math.max(Math.abs(o), Math.abs(a)));
        ((t[c] = lo(l * p, 0, 1) * 255),
          (t[c + 1] = lo(u, 0, 1) * 255),
          (t[c + 2] = lo(h, 0, 1) * 255),
          (t[c + 3] = 255));
      }
  let e = new Ln(t, Yh, Yh);
  return ((e.magFilter = e.minFilter = Ve), (e.needsUpdate = !0), e);
}
function CS() {
  let s = xy(9127),
    t = (e, n, i) =>
      s(e, n, i) * 0.55 + s(e * 2.1, n * 2.1, i * 1.7) * 0.29 + s(e * 4.3, n * 4.3, i * 2.6) * 0.16;
  return yy((e, n, i) => {
    let r = e * 0.21,
      o = t(n * 2 + 5, i * 2, r) - 0.5,
      a = t(n * 2, i * 2 + 9, r) - 0.5,
      c = Math.hypot(n + o * 0.55, i + a * 0.55),
      l = t(n * 3.4 + o * 2, i * 3.4 + a * 2, r * 1.5 + 3),
      u = 1 - Math.abs(l * 2 - 1),
      h = uo(0.98, 0.5, c + (0.58 - l) * 0.95),
      p = lo((l - 0.28) * 2.1 + (0.62 - c) * 0.9 + u * 0.18, 0, 1),
      d = lo(
        0.45 + (t(n * 3.4 + o * 2, (i + 0.11) * 3.4 + a * 2, r * 1.5 + 3) - l) * -3.2 + i * 0.3,
        0,
        1
      );
    return [h, p, d];
  });
}
function PS() {
  let s = xy(5531),
    t = (e, n, i) => s(e, n, i, 6) * 0.62 + s(e * 2, n * 2, i * 2 + 7, 12) * 0.38;
  return yy((e, n, i) => {
    let r = (i + 1) / 2,
      o = (e / 16) * 6,
      a = t(n * 2.2, r * 3 - o, 1.5),
      c = t(n * 4.4 + 3, r * 6 - o * 2, 4.5),
      l = n + (a - 0.5) * 0.75 * r,
      u = 0.62 * Math.pow(Math.max(0, 1 - r), 0.72) * uo(0, 0.16, r) + 0.02,
      h = 1 - Math.abs(l) / u;
    return [
      uo(0, 0.55, h + (c - 0.55) * 1.3 * (0.3 + r)) * (1 - uo(0.8, 1, r)),
      lo(h * 0.9 + (0.55 - r) + (c - 0.5) * 0.5, 0, 1),
      0.5,
    ];
  });
}
var LS = `attribute vec3 iPos; attribute vec4 iPar; attribute vec4 iCol; uniform vec3 up; uniform float anchor;
varying vec2 vUv; varying vec4 vCol; varying vec4 vPar; varying float vH;
void main(){
  vUv = uv; vCol = iCol; vPar = iPar;
  float c = cos(iPar.y), s = sin(iPar.y); vec2 p = mat2(c, s, -s, c) * (position.xy + vec2(0.0, anchor)) * iPar.x;
  vec3 w = iPos + vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) * p.x + vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) * p.y;
  vH = (w.y - iPar.w) / max(iPar.x, 0.01);
  gl_Position = projectionMatrix * viewMatrix * vec4(w + vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) * iPar.x * 0.5, 1.0);
}`;
var IS = `uniform sampler2D map; uniform float flameMode; varying vec2 vUv; varying vec4 vCol; varying vec4 vPar; varying float vH; varying vec2 vAge;
vec4 frame(float f){ return texture2D(map, (vUv + vec2(mod(f, 4.0), floor(f / 4.0))) / 4.0); }
void main(){
  float f = vPar.z, f0 = floor(f), k = f - f0;
  vec4 t = mix(frame(f0), frame(mod(f0 + 1.0, 16.0)), k);
  float dens = t.r * vCol.a * smoothstep(-0.12, 0.2, vH);
  if (dens < 0.004) discard;
  float heat = t.g * vAge.x;
  vec3 fire = mix(vec3(0.34, 0.015, 0.004), vec3(1.9, 0.33, 0.012), smoothstep(0.14, 0.38, heat));
  fire = mix(fire, vec3(2.3, 0.86, 0.045), smoothstep(0.38, 0.64, heat));
  fire = mix(fire, vec3(3.3, 2.35, 0.95), smoothstep(0.74, 1.12, heat));
  float lit = smoothstep(0.07, 0.3, heat);
  vec3 smoke = mix(vec3(0.008, 0.006, 0.01), vec3(0.085, 0.07, 0.095), t.b) + vec3(0.2, 0.05, 0.008) * vAge.x * (1.0 - t.b);
  vec3 col = mix(smoke, fire * vCol.rgb, lit);
  gl_FragColor = vec4(col * dens, dens * mix(1.0, mix(0.72, 0.4, flameMode), lit));   // màu nhân sẵn: vừa che được (khói) vừa phát sáng (lửa)
  #include <colorspace_fragment>
}`;
var Lf = class {
  constructor(t, e, n, i, { anchor: r = 0, order: o = 6, flame: a = 0 } = {}) {
    let c = new as();
    (c.setAttribute(
      "position",
      new Ft([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)
    ),
      c.setAttribute("uv", new Ft([0, 0, 1, 0, 1, 1, 0, 1], 2)),
      c.setIndex([0, 1, 2, 0, 2, 3]));
    let l = (h) => new ni(new Float32Array(n * h), h).setUsage(Kn);
    ((this.attrs = [this.pos, this.par, this.col, this.age] = [l(3), l(4), l(4), l(2)]),
      c.setAttribute("iPos", this.pos),
      c.setAttribute("iPar", this.par),
      c.setAttribute("iCol", this.col),
      c.setAttribute("iAge", this.age));
    let u = new Je({
      uniforms: {
        map: { value: e },
        up: { value: i },
        anchor: { value: r },
        flameMode: { value: a },
      },
      vertexShader: LS.replace(
        "varying float vH;",
        "varying float vH; attribute vec2 iAge; varying vec2 vAge;"
      ).replace("vUv = uv;", "vUv = uv; vAge = iAge;"),
      fragmentShader: IS,
      transparent: !0,
      depthWrite: !1,
      blending: af,
      blendSrc: cf,
      blendDst: Fa,
    });
    ((this.mesh = new Jt(c, u)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = o),
      (c.instanceCount = 0),
      t.add(this.mesh),
      (this.cap = n),
      (this.live = []),
      (this.flame = !!a));
  }
  add(t) {
    if (this.live.length >= this.cap) {
      let e = this.live.findIndex((n) => !n.keep);
      this.live.splice(e < 0 ? 0 : e, 1);
    }
    this.live.push(
      Object.assign(
        {
          t: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          drag: 2,
          lift: 0,
          rot: this.flame ? (Dt() - 0.5) * 0.3 : Dt() * Ds,
          vr: this.flame ? 0 : (Dt() - 0.5) * 1.1,
          heat: 1,
          tint: [1, 1, 1],
          a: 1,
          seed: Dt() * 16,
        },
        t
      )
    );
  }
  update(t, e) {
    let n = 0,
      i = 0,
      r = this.pos.array,
      o = this.par.array,
      a = this.col.array,
      c = this.age.array;
    for (let l of this.live) {
      if (((l.t += t), l.t >= l.life || ((this.live[n++] = l), l.t < 0))) continue;
      let u = l.t / l.life,
        h = Math.exp(-l.drag * t);
      ((l.vx *= h),
        (l.vz *= h),
        (l.vy = l.vy * h + l.lift * t),
        (l.x += l.vx * t),
        (l.y += l.vy * t),
        (l.z += l.vz * t),
        (l.rot += l.vr * t));
      let p = 1 - Math.pow(1 - u, 2.6),
        d = l.s0 + (l.s1 - l.s0) * p,
        f = l.a * Math.min(1, u * 14 + 0.25) * (1 - uo(0.55, 1, u)),
        x = this.flame ? (l.seed + e * 17) % 16 : Math.min(14.99, u * 15),
        g = this.flame
          ? l.heat * (1 - uo(0.6, 1, u) * 0.6)
          : l.heat * (1 - uo(0.04, 0.78, u)) * 1.25;
      ((r[i * 3] = l.x),
        (r[i * 3 + 1] = l.y),
        (r[i * 3 + 2] = l.z),
        (o[i * 4] = d),
        (o[i * 4 + 1] = l.rot),
        (o[i * 4 + 2] = x),
        (o[i * 4 + 3] = l.ground),
        (a[i * 4] = l.tint[0]),
        (a[i * 4 + 1] = l.tint[1]),
        (a[i * 4 + 2] = l.tint[2]),
        (a[i * 4 + 3] = f),
        (c[i * 2] = g),
        (c[i * 2 + 1] = u),
        i++);
    }
    if (
      ((this.live.length = n),
      (this.mesh.geometry.instanceCount = i),
      (this.mesh.visible = i > 0),
      i)
    )
      for (let l of this.attrs)
        (l.clearUpdateRanges(), l.addUpdateRange(0, i * l.itemSize), (l.needsUpdate = !0));
  }
};
var Pm = class {
  constructor(t, e) {
    let n = new as();
    (n.setAttribute("position", new Ft([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)),
      n.setIndex([0, 1, 2, 0, 2, 3]));
    let i = (o) => new ni(new Float32Array(e * o), o).setUsage(Kn);
    ((this.attrs = [this.pos, this.vel, this.col] = [i(3), i(3), i(4)]),
      n.setAttribute("iPos", this.pos),
      n.setAttribute("iVel", this.vel),
      n.setAttribute("iCol", this.col),
      (this.res = new Et(1, 1)),
      (this.zoom = { value: 8 }));
    let r = new Je({
      uniforms: { res: { value: this.res }, zoom: this.zoom, dist: (this.dist = { value: 0 }) },
      transparent: !0,
      depthWrite: !1,
      blending: Fn,
      side: vn,
      vertexShader: `attribute vec3 iPos; attribute vec3 iVel; attribute vec4 iCol; uniform vec2 res; uniform float zoom, dist; varying vec4 vCol; varying vec2 vQ;
        void main(){ vCol = iCol; vQ = position.xy;
          vec4 h = projectionMatrix * viewMatrix * vec4(iPos, 1.0), t = projectionMatrix * viewMatrix * vec4(iPos - iVel * 0.055, 1.0);
          vec2 d = (h.xy / h.w - t.xy / t.w) * res; float L = length(d); d = L > 0.001 ? d / L : vec2(0.0, 1.0);
          vec4 q = mix(t, h, position.x); q.xy += vec2(-d.y, d.x) * position.y * (dist > 0.0 ? max(0.7 * q.w, iCol.a * zoom * dist) : max(0.7, iCol.a * zoom)) / res * 2.0 * (0.35 + 0.65 * position.x);
          gl_Position = q; }`,
      fragmentShader: `varying vec4 vCol; varying vec2 vQ;
        void main(){ float a = (1.0 - abs(vQ.y)) * (0.12 + 0.88 * vQ.x * vQ.x); gl_FragColor = vec4(vCol.rgb * a, a);
          #include <colorspace_fragment>
        }`,
    });
    ((this.mesh = new Jt(n, r)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = 7),
      (n.instanceCount = 0),
      t.add(this.mesh),
      (this.cap = e),
      (this.live = []));
  }
  add(t) {
    (this.live.length >= this.cap && this.live.shift(), this.live.push(t));
  }
  update(t) {
    let e = 0,
      n = 0,
      i = this.pos.array,
      r = this.vel.array,
      o = this.col.array;
    for (let a of this.live) {
      if (((a.t += t), a.t >= a.life || ((this.live[e++] = a), a.t < 0))) continue;
      let c = Math.exp(-1.5 * t);
      ((a.vx *= c),
        (a.vz *= c),
        (a.vy = a.vy * c - 62 * t),
        (a.x += a.vx * t),
        (a.y += a.vy * t),
        (a.z += a.vz * t),
        a.y < a.ground && ((a.y = a.ground), (a.vy *= -0.35), (a.vx *= 0.6), (a.vz *= 0.6)));
      let l = 1 - a.t / a.life;
      ((i[n * 3] = a.x),
        (i[n * 3 + 1] = a.y),
        (i[n * 3 + 2] = a.z),
        (r[n * 3] = a.vx),
        (r[n * 3 + 1] = a.vy),
        (r[n * 3 + 2] = a.vz),
        (o[n * 4] = a.r * l),
        (o[n * 4 + 1] = a.g * l * l),
        (o[n * 4 + 2] = a.b * l * l),
        (o[n * 4 + 3] = a.w),
        n++);
    }
    if (
      ((this.live.length = e),
      (this.mesh.geometry.instanceCount = n),
      (this.mesh.visible = n > 0),
      n)
    )
      for (let a of this.attrs)
        (a.clearUpdateRanges(), a.addUpdateRange(0, n * a.itemSize), (a.needsUpdate = !0));
  }
};
var Lm = class {
  constructor(t, e, n) {
    let i = new as(),
      r = new bi(2, 2);
    (r.rotateX(-Math.PI / 2),
      i.setAttribute("position", r.attributes.position),
      i.setAttribute("uv", r.attributes.uv),
      i.setIndex(r.index));
    let o = (c) => new ni(new Float32Array(n * c), c).setUsage(Kn);
    ((this.attrs = [this.pos, this.par, this.col] = [o(3), o(4), o(3)]),
      i.setAttribute("iPos", this.pos),
      i.setAttribute("iPar", this.par),
      i.setAttribute("iCol", this.col));
    let a = new Je({
      uniforms: { noise: { value: e } },
      transparent: !0,
      depthWrite: !1,
      blending: Fn,
      vertexShader: `attribute vec3 iPos; attribute vec4 iPar; attribute vec3 iCol; varying vec2 vQ; varying vec4 vPar; varying vec3 vCol;
        void main(){ vQ = position.xz; vPar = iPar; vCol = iCol; gl_Position = projectionMatrix * viewMatrix * vec4(iPos + position * iPar.x, 1.0); }`,
      fragmentShader: `uniform sampler2D noise; varying vec2 vQ; varying vec4 vPar; varying vec3 vCol;
        void main(){ float d = length(vQ), prog = vPar.y, a = 0.0; if (d > 1.0) discard;
          if (vPar.z < 0.5) {
            float ang = atan(vQ.y, vQ.x) / 6.2832 + 0.5;
            float n = texture2D(noise, vec2(ang * 3.0 + vPar.w, d * 0.7 - prog * 0.3)).r, m = texture2D(noise, vec2(ang * 9.0 + vPar.w, prog * 0.5)).r;
            float edge = d - prog * (0.94 + 0.1 * m);
            float front = exp(-edge * edge / 0.0009), trail = edge < 0.0 ? smoothstep(-0.42, 0.0, edge) * smoothstep(0.3, 0.75, n) : 0.0;
            a = (front * 1.25 + trail * 0.6) * pow(1.0 - prog, 0.8);
          } else if (vPar.z < 1.5) a = pow(1.0 - d, 2.0) * (1.0 - prog) * (1.0 - prog);
          else { float e = d - 0.965, ang = atan(vQ.y, vQ.x) / 6.2832 + 0.5, dash = smoothstep(0.35, 0.45, abs(fract(ang * 18.0 - vPar.w * 2.0) - 0.5) * 2.0);
            a = exp(-e * e / 0.00012) * (0.25 + 0.75 * dash) * prog + smoothstep(0.55, 0.96, d) * step(d, 0.965) * 0.12 * prog; }
          if (a < 0.004) discard; gl_FragColor = vec4(vCol * a, a);
          #include <colorspace_fragment>
        }`,
    });
    ((this.mesh = new Jt(i, a)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = 2.5),
      (i.instanceCount = 0),
      t.add(this.mesh),
      (this.cap = n),
      (this.live = []),
      (this.marks = []));
  }
  add(t) {
    (this.live.length >= this.cap && this.live.shift(),
      this.live.push(Object.assign({ t: 0, seed: Dt(), kind: 0 }, t)));
  }
  update(t) {
    let e = 0,
      n = 0,
      i = this.pos.array,
      r = this.par.array,
      o = this.col.array;
    for (let a of this.live) {
      if (((a.t += t), a.t >= a.life || ((this.live[e++] = a), a.t < 0))) continue;
      let c = a.t / a.life;
      ((i[n * 3] = a.x),
        (i[n * 3 + 1] = a.y),
        (i[n * 3 + 2] = a.z),
        (r[n * 4] = a.r),
        (r[n * 4 + 1] = a.kind ? c : 1 - Math.pow(1 - c, 2.2)),
        (r[n * 4 + 2] = a.kind),
        (r[n * 4 + 3] = a.seed),
        (o[n * 3] = a.color[0]),
        (o[n * 3 + 1] = a.color[1]),
        (o[n * 3 + 2] = a.color[2]),
        n++);
    }
    this.live.length = e;
    for (let a of this.marks) {
      if (n >= this.cap) break;
      ((i[n * 3] = a.x),
        (i[n * 3 + 1] = a.y),
        (i[n * 3 + 2] = a.z),
        (r[n * 4] = a.r),
        (r[n * 4 + 1] = a.a),
        (r[n * 4 + 2] = 2),
        (r[n * 4 + 3] = a.spin),
        (o[n * 3] = a.color[0]),
        (o[n * 3 + 1] = a.color[1]),
        (o[n * 3 + 2] = a.color[2]),
        n++);
    }
    if (
      ((this.marks.length = 0),
      (this.mesh.geometry.instanceCount = n),
      (this.mesh.visible = n > 0),
      n)
    )
      for (let a of this.attrs)
        (a.clearUpdateRanges(), a.addUpdateRange(0, n * a.itemSize), (a.needsUpdate = !0));
  }
};
var If = class {
  constructor(t, e, n) {
    let i = t.scene;
    ((this.v = t),
      (this.time = 0),
      (this.lite = globalThis.matchMedia?.("(pointer: coarse)").matches ? 0.6 : 1),
      (this.balls = new Lf(i, CS(), 1400, n, { order: 6 })),
      (this.tongues = new Lf(i, PS(), 900, n, { order: 5.5, anchor: 0.42, flame: 1 })),
      (this.sparks = new Pm(i, 3200)),
      (this.waves = new Lm(i, e, 180)),
      this.reset());
  }
  reset() {
    ((this.balls.live.length =
      this.tongues.live.length =
      this.sparks.live.length =
      this.waves.live.length =
      this.waves.marks.length =
        0),
      (this.meteors = []),
      (this.burns = []),
      (this.later = []),
      (this.rings = []));
  }
  mark(t, e, n, i, r = 1, o = 0) {
    this.waves.marks.push({
      x: t,
      y: this.v.heightAt(t, e) + 1.1,
      z: e,
      r: n,
      color: i,
      a: r,
      spin: o,
    });
  }
  load() {
    let t = this.balls.live.length;
    return this.lite * (t > 900 ? 0.35 : t > 600 ? 0.55 : t > 350 ? 0.75 : 1);
  }
  ball(t, e, n, i, r, o, a, c = {}) {
    this.balls.add({ x: t, y: e, z: n, s0: i, s1: r, life: o, ground: a, ...c });
  }
  tongue(t, e, n, i, r, o, a = {}) {
    this.tongues.add({ x: t, y: e, z: n, s0: i * 0.55, s1: i, life: r, ground: o, drag: 1, ...a });
  }
  spray(t, e, n, i, r, o, a, c, l = 1) {
    for (let u = 0; u < i; u++) {
      let h = Dt() * Ds,
        p = Dt() * Dt() * 1.25 + 0.08,
        d = r * (0.35 + Dt() * 0.75);
      this.sparks.add({
        x: t,
        y: e,
        z: n,
        vx: Math.cos(h) * Math.cos(p) * d,
        vy: Math.sin(p) * d * l,
        vz: Math.sin(h) * Math.cos(p) * d,
        t: -Dt() * 0.05,
        life: 0.35 + Dt() * Dt() * 1.1,
        r: o[0],
        g: o[1],
        b: o[2],
        w: a * (0.5 + Dt()),
        ground: c,
      });
    }
  }
  boom(
    t,
    e,
    n,
    {
      power: i = 1,
      tint: r = [1, 1, 1],
      y: o = null,
      meteors: a = !0,
      burn: c = !0,
      shock: l = !0,
    } = {}
  ) {
    let u = this.v,
      h = u.heightAt(t, e),
      p = o ?? h,
      d = this.load(),
      f = i >= 1.3,
      x = (g, m, y) => [g * r[0], m * r[1], y * r[2]];
    (u.flash1(t, p + n * 0.45, e, n * 2.4, x(2.6, 2.1, 1.3), 0.1),
      u.flash1(t, p + n * 0.35, e, n * 1.5, x(1.7, 0.75, 0.2), 0.28),
      this.waves.add({
        x: t,
        y: h + 0.5,
        z: e,
        r: n * 3.2,
        life: 0.5 + i * 0.2,
        kind: 1,
        color: x(0.85, 0.36, 0.1),
      }),
      l &&
        (this.waves.add({
          x: t,
          y: h + 0.6,
          z: e,
          r: n * 3.1,
          life: 0.5 + n * 0.006,
          color: x(1.5, 1.2, 0.9),
        }),
        this.waves.add({
          x: t,
          y: h + 0.55,
          z: e,
          r: n * 2.1,
          life: 0.9,
          t: -0.07,
          color: x(1.7, 0.6, 0.14),
        }),
        f &&
          this.waves.add({
            x: t,
            y: h + 0.5,
            z: e,
            r: n * 4.2,
            life: 1.3,
            t: -0.12,
            color: x(0.55, 0.6, 0.9),
          }),
        n >= 7 &&
          this.rings.push({
            x: t,
            y: h + 1,
            z: e,
            r0: n * 0.5,
            r1: n * 3.1,
            t: 0,
            life: 0.45 + n * 0.006,
            s: Math.min(24, 7 + n * 0.45),
          })));
    for (let g = 0, m = Math.round((7 + n * 0.35) * d); g < m; g++) {
      let y = Dt() * Ds,
        b = Math.sqrt(Dt()) * n * 0.34,
        w = Dt();
      this.ball(
        t + Math.cos(y) * b,
        p + n * (0.12 + w * 0.34),
        e + Math.sin(y) * b,
        n * (0.45 + Dt() * 0.25),
        n * (1 + Dt() * 0.55),
        0.8 + Dt() * 0.75,
        h,
        {
          vx: Math.cos(y) * n * (0.5 + Dt()),
          vz: Math.sin(y) * n * (0.5 + Dt()),
          vy: n * (0.35 + w * 1.1),
          drag: 2.6,
          heat: g % 3 === 2 ? 0.48 + Dt() * 0.22 : 0.9 + Dt() * 0.38,
          tint: r,
          t: -Dt() * 0.05,
        }
      );
    }
    for (let g = 0, m = Math.round(4 * i * d); g < m; g++) {
      let y = Dt() * Ds,
        b = n * (0.4 + Dt() * 0.45);
      this.later.push({
        t: 0.09 + Dt() * 0.32,
        run: () => {
          let w = t + Math.cos(y) * b,
            k = e + Math.sin(y) * b,
            _ = p + n * (0.15 + Dt() * 0.4);
          u.flash1(w, _, k, n * 0.8, x(2.4, 1.6, 0.65), 0.08);
          for (let v = 0; v < 3; v++)
            this.ball(
              w + (Dt() - 0.5) * n * 0.25,
              _ + Dt() * n * 0.2,
              k + (Dt() - 0.5) * n * 0.25,
              n * 0.3,
              n * (0.7 + Dt() * 0.35),
              0.65 + Dt() * 0.5,
              h,
              {
                vy: n * (0.3 + Dt() * 0.6),
                vx: Math.cos(y) * n * 0.4,
                vz: Math.sin(y) * n * 0.4,
                heat: 1.1,
                tint: r,
              }
            );
          this.spray(w, _, k, Math.round(9 * d), n * 2.6, x(6, 2.8, 0.7), 0.2, h);
        },
      });
    }
    for (let g = 0, m = Math.round((9 + n * 0.3) * d); g < m; g++) {
      let y = (g / m) * Ds + Dt() * 0.4,
        b = n * (2.6 + Dt() * 1.4);
      this.ball(
        t + Math.cos(y) * n * 0.25,
        h + n * 0.1,
        e + Math.sin(y) * n * 0.25,
        n * 0.25,
        n * (0.6 + Dt() * 0.25),
        0.65 + Dt() * 0.5,
        h,
        {
          vx: Math.cos(y) * b,
          vz: Math.sin(y) * b,
          vy: n * 0.12,
          drag: 3.4,
          heat: 0.72,
          tint: r,
          a: 0.85,
        }
      );
    }
    for (let g = 0, m = Math.round(6 * i * d); g < m; g++)
      this.ball(
        t + (Dt() - 0.5) * n * 0.5,
        p + n * 0.2,
        e + (Dt() - 0.5) * n * 0.5,
        n * 0.5,
        n * (1.15 + Dt() * 0.5),
        2.1 + Dt() * 1.5,
        h,
        {
          vy: n * (0.45 + g * 0.11),
          vx: (Dt() - 0.5) * n * 0.35 + 1.5,
          vz: (Dt() - 0.5) * n * 0.35,
          drag: 1.3,
          lift: 1.5,
          heat: 0.34,
          a: 0.72,
          tint: r,
          t: -(0.12 + g * 0.045),
        }
      );
    if (f)
      for (let g = 0, m = Math.round(13 * d); g < m; g++) {
        let y = (g / m) * Ds,
          b = n * 0.3;
        this.ball(
          t + Math.cos(y) * b,
          p + n * 0.5,
          e + Math.sin(y) * b,
          n * 0.35,
          n * (0.85 + Dt() * 0.3),
          2 + Dt() * 1.1,
          h,
          {
            vy: n * (1.55 + Dt() * 0.2),
            vx: Math.cos(y) * n * 0.95,
            vz: Math.sin(y) * n * 0.95,
            drag: 2.1,
            lift: 2,
            heat: 0.82,
            tint: r,
            t: -0.16,
          }
        );
      }
    (this.spray(
      t,
      p + 1.5,
      e,
      Math.round((22 + n * 2.4) * i * d),
      Math.min(105, 18 + n * 3.6),
      x(6.5, 3.2, 0.8),
      0.24,
      h
    ),
      this.spray(t, p + 1, e, Math.round((8 + n * 0.5) * d), 12 + n * 2, x(7, 6, 4), 0.42, h, 1.5));
    for (let g = 0, m = Math.round((7 + n * 0.55) * d); g < m; g++) {
      let y = Dt() * Ds,
        b = Math.sqrt(Dt()) * n;
      u.light.emit({
        x: t + Math.cos(y) * b,
        y: h + 1 + Dt() * n * 0.5,
        z: e + Math.sin(y) * b,
        s0: 0.7 + Dt(),
        s1: 0.15,
        life: 1.4 + Dt() * 2.4,
        r: 4 * r[0],
        gc: 1.35 * r[1],
        b: 0.22 * r[2],
        vx: Math.cos(y) * 3 + 1,
        vy: 3 + Dt() * 7,
        vz: Math.sin(y) * 3,
        g: -1.5,
        drag: 0.7,
        t: -Dt() * 0.4,
      });
    }
    if (a)
      for (let g = 0, m = Math.round((2 + n * 0.16) * i * d); g < m; g++) {
        let y = Dt() * Ds,
          b = 9 + n * (0.7 + Dt() * 1.5);
        this.meteors.length < 70 &&
          this.meteors.push({
            x: t,
            y: p + 2,
            z: e,
            vx: Math.cos(y) * b,
            vz: Math.sin(y) * b,
            vy: 16 + n * (0.5 + Dt()),
            size: 0.8 + Dt() * n * 0.045,
            t: 0,
            next: 0,
            tint: r,
          });
      }
    if (c)
      for (let g = 0, m = Math.round((2 + n * 0.14) * i * d); g < m; g++) {
        let y = Dt() * Ds,
          b = Math.sqrt(Dt()) * n * 0.9;
        this.burns.length < 90 &&
          this.burns.push({
            x: t + Math.cos(y) * b,
            z: e + Math.sin(y) * b,
            t: -Dt() * 0.4,
            dur: 1.8 + Dt() * 3,
            size: lo(n * (0.14 + Dt() * 0.16), 1.6, 7),
            tint: r,
            next: 0,
          });
      }
  }
  mushroom(t, e, n, i = [1, 1, 1]) {
    let r = this.v.heightAt(t, e),
      o = n * 1.55;
    for (let a = 0; a < 16; a++) {
      let c = a / 15;
      this.ball(
        t + (Dt() - 0.5) * n * 0.16,
        r + o * c * 0.25,
        e + (Dt() - 0.5) * n * 0.16,
        n * 0.2,
        n * (0.42 + Dt() * 0.12),
        3.6 + Dt() * 1.2,
        r,
        {
          vy: o * c * 1.15,
          drag: 1.35,
          lift: 0.6,
          heat: 0.72 - c * 0.14,
          tint: i,
          t: -0.05 - (1 - c) * 0.5,
          keep: !0,
        }
      );
    }
    for (let a = 0; a < 26; a++) {
      let c = (a / 26) * Ds + Dt() * 0.2,
        l = a < 16 ? 1 : 0.35,
        u = r + o * 0.45 + Dt() * n * 0.12;
      this.ball(
        t + Math.cos(c) * n * 0.1,
        u,
        e + Math.sin(c) * n * 0.1,
        n * 0.3,
        n * (0.62 + Dt() * 0.24),
        4 + Dt() * 1.4,
        r,
        {
          vx: Math.cos(c) * n * 1.05 * l,
          vz: Math.sin(c) * n * 1.05 * l,
          vy: o * (1.15 + (1 - l) * 0.45 + Dt() * 0.1),
          drag: 1.55,
          lift: 1,
          heat: l < 1 ? 1.15 : 0.86,
          tint: i,
          t: -0.22 - Dt() * 0.12,
          keep: !0,
        }
      );
    }
    for (let a = 0; a < 30; a++) {
      let c = (a / 30) * Ds + Dt() * 0.15,
        l = n * (2.2 + Dt() * 0.5);
      this.ball(
        t + Math.cos(c) * n * 0.4,
        r + n * 0.08,
        e + Math.sin(c) * n * 0.4,
        n * 0.2,
        n * (0.42 + Dt() * 0.14),
        2 + Dt(),
        r,
        {
          vx: Math.cos(c) * l,
          vz: Math.sin(c) * l,
          drag: 2.1,
          heat: 0.3,
          a: 0.75,
          tint: i,
          t: -0.1,
          keep: !0,
        }
      );
    }
  }
  carpet(t, e, n, i) {
    for (let r = 0; r < i; r++) {
      let o = r * 2.4 + Dt(),
        a = n * Math.sqrt((r + 0.5) / i) * 0.92,
        c = t + Math.cos(o) * a,
        l = e + Math.sin(o) * a;
      this.later.push({
        t: 0.08 + r * 0.065 + Dt() * 0.08,
        run: () => this.boom(c, l, n * (0.14 + Dt() * 0.09), { power: 0.9, shock: r % 3 === 0 }),
      });
    }
  }
  update(t, e) {
    this.time += t;
    let n = [];
    this.later = this.later.filter((o) => (o.t -= t) > 0 || (n.push(o), !1));
    for (let o of n) o.run();
    let i = this.v,
      r = 0;
    for (let o of this.meteors) {
      ((o.t += t), (o.vy -= 46 * t), (o.x += o.vx * t), (o.y += o.vy * t), (o.z += o.vz * t));
      let a = i.heightAt(o.x, o.z);
      if (o.y <= a) {
        for (let c = 0; c < 3; c++)
          this.ball(
            o.x + (Dt() - 0.5) * 2,
            a + 1,
            o.z + (Dt() - 0.5) * 2,
            o.size,
            o.size * (3.4 + Dt()),
            0.55 + Dt() * 0.4,
            a,
            { vy: 5 + Dt() * 6, heat: 1.05, tint: o.tint }
          );
        (this.spray(o.x, a + 0.5, o.z, 7, 17, [6, 2.6, 0.6], 0.18, a),
          this.burns.length < 90 &&
            Dt() < 0.6 &&
            this.burns.push({
              x: o.x,
              z: o.z,
              t: 0,
              dur: 1 + Dt() * 2,
              size: o.size * 2.2,
              tint: o.tint,
              next: 0,
            }));
        continue;
      }
      ((this.meteors[r++] = o),
        (o.next -= t) <= 0 &&
          ((o.next = 0.028),
          this.ball(o.x, o.y, o.z, o.size * 1.6, o.size * 3.1, 0.34 + Dt() * 0.2, a, {
            heat: 1.15,
            tint: o.tint,
            drag: 1,
            a: 0.9,
          }),
          Dt() < 0.4 &&
            this.ball(o.x, o.y, o.z, o.size * 1.3, o.size * 3.6, 0.9 + Dt() * 0.6, a, {
              vy: 3,
              heat: 0.18,
              a: 0.5,
            })),
        i.light.push(o.x, o.y, o.z, o.size * 3.2, 4 * o.tint[0], 1.8 * o.tint[1], 0.4 * o.tint[2]));
    }
    ((this.meteors.length = r), (r = 0));
    for (let o of this.burns) {
      if (
        ((o.t += t),
        o.t >= o.dur ||
          ((this.burns[r++] = o), o.t < 0 || !e(o.x, o.z, o.size * 2) || (o.next -= t) > 0))
      )
        continue;
      o.next = 0.17 + Dt() * 0.1;
      let a = i.heightAt(o.x, o.z),
        c = 1 - o.t / o.dur,
        l = o.size * (0.6 + 0.4 * c) * 1.9;
      (this.tongue(
        o.x + (Dt() - 0.5) * o.size * 0.7,
        a,
        o.z + (Dt() - 0.5) * o.size * 0.7,
        l,
        0.5 + Dt() * 0.35,
        a - l,
        { heat: 0.9 + Dt() * 0.25, tint: o.tint, a: 0.95 }
      ),
        i.light.push(
          o.x,
          a + 1,
          o.z,
          o.size * 3,
          0.8 * c * o.tint[0],
          0.26 * c * o.tint[1],
          0.04 * o.tint[2]
        ),
        Dt() < 0.12 &&
          this.ball(o.x, a + l * 0.8, o.z, o.size * 0.8, o.size * 2.4, 1.8 + Dt(), a, {
            vy: 6,
            vx: 2,
            heat: 0.1,
            a: 0.4,
            drag: 0.6,
          }));
    }
    ((this.burns.length = r),
      (this.rings = this.rings.filter((o) => (o.t += t) < o.life)),
      this.balls.update(t, this.time),
      this.tongues.update(t, this.time),
      this.sparks.update(t),
      this.waves.update(t),
      this.sparks.res.set(i.w, i.h),
      (this.sparks.zoom.value = i.zoom),
      (this.sparks.dist.value = i.camD()));
  }
  distortions() {
    let t = this.v;
    return this.rings.slice(-6).map((e) => {
      let n = e.t / e.life,
        [i, r, q] = t.toScreenK(e.x, e.y, e.z);
      return [
        i,
        t.h - r,
        (e.r0 + (e.r1 - e.r0) * (1 - (1 - n) * (1 - n))) * t.zoom * q,
        e.s * (1 - n) * Math.min(1.3, t.zoom / 7),
      ];
    });
  }
};
