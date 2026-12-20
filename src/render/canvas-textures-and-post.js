/**
 * Kết cấu vẽ bằng canvas, lớp hạt, bộ xử lý hậu kỳ (Nf).
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var ne = Math.random;
var Dn = Math.PI * 2;
function fo(s, t, e = !0) {
  let n = document.createElement("canvas");
  ((n.width = n.height = s), t(n.getContext("2d"), s));
  let i = new gr(n);
  return (e && (i.colorSpace = ln), i);
}
function Ar(s, t, e, n, i, r = "rgba(255,255,255,0)") {
  let o = s.createRadialGradient(t, e, 0, t, e, n);
  (o.addColorStop(0, i),
    o.addColorStop(1, r),
    (s.fillStyle = o),
    s.beginPath(),
    s.arc(t, e, n, 0, Dn),
    s.fill());
}
function Df(s, t, e, n, i, r, o) {
  ((s.strokeStyle = o), (s.lineCap = "round"));
  let a = t,
    c = e;
  for (let l = 0; l < 6; l++) {
    let u = n + (ne() - 0.5) * 1.1,
      h = a + (Math.cos(u) * i) / 6,
      p = c + (Math.sin(u) * i) / 6;
    ((s.lineWidth = Math.max(0.7, r * (1 - l / 6.5))),
      s.beginPath(),
      s.moveTo(a, c),
      s.lineTo(h, p),
      s.stroke(),
      l === 2 && ne() < 0.7 && Df(s, h, p, u + (ne() < 0.5 ? 1 : -1), i * 0.35, r * 0.5, o),
      (a = h),
      (c = p));
  }
}
var by = () => ({
  soft: fo(64, (s) => {
    let t = s.createRadialGradient(32, 32, 0, 32, 32, 32);
    (t.addColorStop(0, "rgba(255,255,255,1)"),
      t.addColorStop(0.35, "rgba(255,255,255,.55)"),
      t.addColorStop(1, "rgba(255,255,255,0)"),
      (s.fillStyle = t),
      s.fillRect(0, 0, 64, 64));
  }),
  smoke: fo(128, (s) => {
    for (let t = 0; t < 46; t++) {
      let e = ne() * Dn,
        n = Math.sqrt(ne()) * 38,
        i = (120 + ne() * 135) | 0;
      Ar(
        s,
        64 + Math.cos(e) * n,
        64 + Math.sin(e) * n,
        10 + ne() * 18,
        `rgba(${i},${i},${i},.5)`,
        `rgba(${i},${i},${i},0)`
      );
    }
  }),
  fire: fo(128, (s) => {
    Ar(s, 64, 64, 46, "rgba(255,255,255,.75)");
    for (let t = 0; t < 60; t++) {
      let e = ne() * Dn,
        n = Math.sqrt(ne()) * 42;
      Ar(
        s,
        64 + Math.cos(e) * n,
        64 + Math.sin(e) * n,
        4 + ne() * 13,
        `rgba(255,255,255,${0.25 + ne() * 0.5})`
      );
    }
  }),
  flare: fo(128, (s) => {
    (Ar(s, 64, 64, 26, "rgba(255,255,255,1)"), s.translate(64, 64));
    for (let t = 0; t < 8; t++) {
      (s.save(), s.rotate((t * Dn) / 8 + 0.2));
      let e = t % 2 ? 36 : 62,
        n = s.createLinearGradient(0, 0, e, 0);
      (n.addColorStop(0, "rgba(255,255,255,.95)"),
        n.addColorStop(1, "rgba(255,255,255,0)"),
        (s.fillStyle = n),
        s.beginPath(),
        s.moveTo(0, -5),
        s.lineTo(e, 0),
        s.lineTo(0, 5),
        s.fill(),
        s.restore());
    }
  }),
  crater: fo(256, (s) => {
    for (let t = 0; t < 60; t++) {
      let e = ne() * Dn,
        n = Math.sqrt(ne()) * 78;
      Ar(
        s,
        128 + Math.cos(e) * n,
        128 + Math.sin(e) * n,
        12 + ne() * 28,
        "rgba(8,6,10,.17)",
        "rgba(8,6,10,0)"
      );
    }
    Ar(s, 128, 128, 56, "rgba(6,3,8,.45)", "rgba(6,3,8,0)");
    for (let t = 0; t < 40; t++) {
      let e = ne() * Dn,
        n = 86 + ne() * 14,
        i = n + 10 + ne() * 26;
      ((s.strokeStyle = `rgba(10,7,14,${0.3 + ne() * 0.35})`),
        (s.lineWidth = 1.5 + ne() * 4),
        s.beginPath(),
        s.moveTo(128 + Math.cos(e) * n, 128 + Math.sin(e) * n),
        s.lineTo(128 + Math.cos(e) * i, 128 + Math.sin(e) * i),
        s.stroke());
    }
    for (let t = 0; t < 9; t++)
      Df(s, 128, 128, (t / 9) * Dn + ne() * 0.5, 90 + ne() * 34, 3.2, "rgba(0,0,0,.75)");
    for (let t = 0; t < 260; t++) {
      let e = ne() * Dn,
        n = 66 + ne() * ne() * 34,
        i = ne();
      ((s.fillStyle =
        i < 0.45
          ? "rgba(118,108,150,.75)"
          : i < 0.6
            ? "rgba(128,116,162,.7)"
            : "rgba(22,17,32,.85)"),
        s.beginPath(),
        s.arc(128 + Math.cos(e) * n, 128 + Math.sin(e) * n, 0.8 + ne() * ne() * 4.4, 0, Dn),
        s.fill());
    }
    for (let t = 0; t < 90; t++) {
      let e = ne() * Dn,
        n = Math.sqrt(ne()) * 60;
      ((s.fillStyle = ne() < 0.5 ? "rgba(92,84,120,.55)" : "rgba(6,4,10,.7)"),
        s.beginPath(),
        s.arc(128 + Math.cos(e) * n, 128 + Math.sin(e) * n, 1 + ne() * 3, 0, Dn),
        s.fill());
    }
  }),
  soot: fo(256, (s) => {
    for (let t = 0; t < 70; t++) {
      let e = ne() * Dn,
        n = Math.sqrt(ne()) * 70;
      Ar(
        s,
        128 + Math.cos(e) * n,
        128 + Math.sin(e) * n,
        14 + ne() * 30,
        "rgba(6,4,8,.16)",
        "rgba(6,4,8,0)"
      );
    }
    for (let t = 0; t < 46; t++) {
      let e = ne() * Dn,
        n = 40 + ne() * 30,
        i = 24 + ne() * 52,
        r = s.createLinearGradient(
          128 + Math.cos(e) * n,
          128 + Math.sin(e) * n,
          128 + Math.cos(e) * (n + i),
          128 + Math.sin(e) * (n + i)
        );
      (r.addColorStop(0, "rgba(8,5,10,.42)"),
        r.addColorStop(1, "rgba(8,5,10,0)"),
        (s.strokeStyle = r),
        (s.lineWidth = 3 + ne() * 9),
        (s.lineCap = "round"),
        s.beginPath(),
        s.moveTo(128 + Math.cos(e) * n, 128 + Math.sin(e) * n),
        s.lineTo(128 + Math.cos(e) * (n + i), 128 + Math.sin(e) * (n + i)),
        s.stroke());
    }
  }),
  magma: fo(256, (s) => {
    ((s.fillStyle = "#000"),
      s.fillRect(0, 0, 256, 256),
      Ar(s, 128, 128, 56, "rgba(255,110,20,.75)", "rgba(0,0,0,0)"));
    for (let t = 0; t < 13; t++) {
      let e = (t / 13) * Dn + ne() * 0.5,
        n = 62 + ne() * 40;
      (Df(s, 128, 128, e, n, 7, "rgba(255,90,10,.85)"),
        Df(s, 128, 128, e, n * 0.6, 2.5, "rgba(255,220,130,.9)"));
    }
    for (let t = 0; t < 80; t++) {
      let e = ne() * Dn,
        n = Math.sqrt(ne()) * 70;
      Ar(
        s,
        128 + Math.cos(e) * n,
        128 + Math.sin(e) * n,
        1.5 + ne() * 3,
        "rgba(255,190,80,.9)",
        "rgba(255,90,0,0)"
      );
    }
  }),
  splat: fo(128, (s) => {
    for (let t = 0; t < 26; t++) {
      let e = ne() * Dn,
        n = Math.sqrt(ne()) * 30;
      ((s.fillStyle = `rgba(${(90 + ne() * 70) | 0},${(8 + ne() * 20) | 0},${(80 + ne() * 60) | 0},.55)`),
        s.beginPath(),
        s.arc(64 + Math.cos(e) * n, 64 + Math.sin(e) * n, 5 + ne() * 14, 0, Dn),
        s.fill());
    }
    for (let t = 0; t < 30; t++) {
      let e = ne() * Dn,
        n = 34 + ne() * 26;
      ((s.fillStyle = "rgba(150,20,100,.65)"),
        s.beginPath(),
        s.arc(64 + Math.cos(e) * n, 64 + Math.sin(e) * n, 1 + ne() * 4, 0, Dn),
        s.fill());
    }
  }),
});
var ea = class {
  constructor(t, e, n, i, r, o = 5) {
    let a = new as();
    (a.setAttribute(
      "position",
      new Ft([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)
    ),
      a.setAttribute("uv", new Ft([0, 0, 1, 0, 1, 1, 0, 1], 2)),
      a.setIndex([0, 1, 2, 0, 2, 3]));
    let c = (u) => new ni(new Float32Array(i * u), u).setUsage(Kn);
    ((this.pos = c(3)),
      (this.par = c(2)),
      (this.col = c(4)),
      a.setAttribute("iPos", this.pos),
      a.setAttribute("iPar", this.par),
      a.setAttribute("iCol", this.col));
    let l = new Je({
      uniforms: { map: { value: e }, up: { value: r } },
      transparent: !0,
      depthWrite: !1,
      blending: n,
      vertexShader: `attribute vec3 iPos; attribute vec2 iPar; attribute vec4 iCol; uniform vec3 up; varying vec2 vUv; varying vec4 vCol;
        void main(){ vUv = uv; vCol = iCol; float c = cos(iPar.y), s = sin(iPar.y); vec2 p = mat2(c, s, -s, c) * position.xy * iPar.x;
          gl_Position = projectionMatrix * viewMatrix * vec4(iPos + vec3(p.x, 0.0, 0.0) + up * p.y, 1.0); }`,
      fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec4 vCol;
        void main(){ vec4 t = texture2D(map, vUv); gl_FragColor = vec4(vCol.rgb * t.rgb, vCol.a * t.a); if (gl_FragColor.a < 0.004) discard;
          #include <colorspace_fragment>
        }`,
    });
    ((this.mesh = new Jt(a, l)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = o),
      (a.instanceCount = 0),
      t.add(this.mesh),
      (this.cap = i),
      (this.n = 0),
      (this.live = []));
  }
  emit(t) {
    (this.live.length >= this.cap && this.live.shift(),
      this.live.push(
        Object.assign(
          {
            vx: 0,
            vy: 0,
            vz: 0,
            g: 0,
            drag: 0,
            t: 0,
            s1: t.s0,
            rot: ne() * Dn,
            vr: 0,
            a: 1,
            fadeIn: 0,
          },
          t
        )
      ));
  }
  push(t, e, n, i, r, o, a, c = 1, l = 0) {
    if (this.n >= this.cap) return;
    let u = this.n++,
      h = this.pos.array,
      p = this.par.array,
      d = this.col.array;
    ((h[u * 3] = t),
      (h[u * 3 + 1] = e),
      (h[u * 3 + 2] = n),
      (p[u * 2] = i),
      (p[u * 2 + 1] = l),
      (d[u * 4] = r),
      (d[u * 4 + 1] = o),
      (d[u * 4 + 2] = a),
      (d[u * 4 + 3] = c));
  }
  update(t) {
    let e = 0;
    for (let n of this.live) {
      if (((n.t += t), n.t >= n.life || ((this.live[e++] = n), n.t < 0))) continue;
      let i = n.t / n.life,
        r = Math.exp(-n.drag * t);
      ((n.vx *= r),
        (n.vy = n.vy * r - n.g * t),
        (n.vz *= r),
        (n.x += n.vx * t),
        (n.y = Math.max(0.3, n.y + n.vy * t)),
        (n.z += n.vz * t),
        (n.rot += n.vr * t));
      let o = n.s0 + (n.s1 - n.s0) * (1 - (1 - i) * (1 - i)),
        a =
          n.a *
          (n.fadeIn && i < n.fadeIn
            ? i / n.fadeIn
            : 1 - Math.max(0, i - n.fadeIn) / (1 - n.fadeIn));
      this.push(n.x, n.y, n.z, o, n.r, n.gc, n.b, a, n.rot);
    }
    this.live.length = e;
  }
  flush() {
    if (((this.mesh.geometry.instanceCount = this.n), (this.mesh.visible = this.n > 0), this.n))
      for (let t of [this.pos, this.par, this.col])
        (t.clearUpdateRanges(), t.addUpdateRange(0, this.n * t.itemSize), (t.needsUpdate = !0));
    this.n = 0;
  }
};
var Uf = class {
  constructor(t, e, n) {
    let i = new Ai(1, 0),
      r = new jn({ roughness: 0.6, metalness: 0.25, flatShading: !0 });
    ((this.mesh = new $n(i, r, e)),
      (this.mesh.frustumCulled = !1),
      this.mesh.instanceMatrix.setUsage(Kn),
      this.mesh.setColorAt(0, new Lt()),
      (this.mesh.count = 0),
      t.add(this.mesh),
      (this.cap = e),
      (this.live = []),
      (this.terrain = n),
      (this.o = new Ue()));
  }
  emit(t, e, n, i, r, o, a, c, l = 3.5) {
    (this.live.length >= this.cap && this.live.shift(),
      this.live.push({
        x: t,
        y: e,
        z: n,
        vx: i,
        vy: r,
        vz: o,
        size: a,
        color: new Lt(c),
        life: l * (0.7 + ne() * 0.6),
        t: 0,
        rx: ne() * 6,
        ry: ne() * 6,
        vr: (ne() - 0.5) * 14,
      }));
  }
  update(t, e) {
    let n = 0,
      i = 0,
      r = this.o;
    for (let o of this.live) {
      if (((o.t += t), o.t >= o.life)) continue;
      ((this.live[n++] = o),
        (o.vy -= 46 * t),
        (o.x += o.vx * t),
        (o.y += o.vy * t),
        (o.z += o.vz * t));
      let a = e.at(o.x, o.z) + o.size * 0.5;
      (o.y < a &&
        ((o.y = a),
        o.vy < -9
          ? ((o.vy *= -0.32), (o.vx *= 0.55), (o.vz *= 0.55))
          : ((o.vy = 0), (o.vx = o.vz = 0), (o.vr = 0))),
        (o.rx += o.vr * t),
        (o.ry += o.vr * 0.7 * t));
      let c = Math.min(1, (o.life - o.t) / 0.6);
      (r.position.set(o.x, o.y, o.z),
        r.rotation.set(o.rx, o.ry, 0),
        r.scale.setScalar(o.size * c),
        r.updateMatrix(),
        this.mesh.setMatrixAt(i, r.matrix),
        this.mesh.setColorAt(i, o.color),
        i++);
    }
    ((this.live.length = n),
      (this.mesh.count = i),
      (this.mesh.visible = i > 0),
      (this.mesh.instanceMatrix.needsUpdate = !0),
      (this.mesh.instanceColor.needsUpdate = !0));
  }
  clear() {
    this.live.length = 0;
  }
};
function Im(s, t, e) {
  let n = (s.at(t + 1.6, e) - s.at(t - 1.6, e)) / 3.2,
    i = (s.at(t, e + 1.6) - s.at(t, e - 1.6)) / 3.2,
    r = (s.baseAt(t + 1.6, e) - s.baseAt(t - 1.6, e)) / 3.2,
    o = (s.baseAt(t, e + 1.6) - s.baseAt(t, e - 1.6)) / 3.2,
    a = s.dent(t, e),
    c = Math.max(0.62, Math.min(1.35, 1 + (r - o) * 0.2)),
    l = (1 + (n - r) * 1.5 - (i - o) * 1.5) * (a < 0 ? 1 + a * 0.065 : 1 + a * 0.18);
  return Math.max(
    0.36,
    Math.min(2.2, l * c * (1 + Math.max(0, Math.min(16, s.baseAt(t, e))) * 0.008))
  );
}
var na = class {
  constructor(
    t,
    e,
    n,
    i,
    { additive: r = !1, lit: o = !1, fade: a = 0, order: c = 1, lift: l = 0.14 } = {}
  ) {
    let u = (i + 1) * (i + 1),
      h = new Float32Array(n * u * 3),
      p = new Float32Array(n * u * 3),
      d = new Float32Array(n * u * 2),
      f = new Uint32Array(n * i * i * 6);
    for (let m = 0, y = 0; m < n; m++)
      for (let b = 0; b <= i; b++)
        for (let w = 0; w <= i; w++) {
          let k = m * u + b * (i + 1) + w;
          ((d[k * 2] = w / i),
            (d[k * 2 + 1] = b / i),
            w < i &&
              b < i &&
              (f.set([k, k + i + 1, k + 1, k + 1, k + i + 1, k + i + 2], y), (y += 6)));
        }
    let x = new se();
    (x.setAttribute("position", new ae(h, 3).setUsage(Kn)),
      x.setAttribute("color", new ae(p, 3).setUsage(Kn)),
      x.setAttribute("uv", new ae(d, 2)),
      x.setIndex(new ae(f, 1)),
      x.setDrawRange(0, 0));
    let g = new Qe({
      map: e,
      vertexColors: !0,
      transparent: !0,
      depthWrite: !1,
      blending: r ? Fn : qi,
      toneMapped: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    ((this.mesh = new Jt(x, g)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = c),
      t.add(this.mesh),
      Object.assign(this, {
        cap: n,
        G: i,
        V: u,
        lit: o,
        fade: a,
        lift: l,
        list: new Array(n).fill(null),
        next: 0,
        used: 0,
      }));
  }
  add(t, e, n, i, r = [1, 1, 1]) {
    let o = this.next;
    ((this.next = (o + 1) % this.cap),
      (this.used = Math.min(this.cap, this.used + 1)),
      (this.list[o] = { x: e, z: n, R: i, color: r, t: 0, a: ne() * Dn }),
      this.write(t, o),
      this.mesh.geometry.setDrawRange(0, this.used * this.G * this.G * 6));
  }
  write(t, e) {
    let n = this.list[e],
      i = this.G,
      r = this.mesh.geometry.attributes.position,
      o = this.mesh.geometry.attributes.color,
      a = Math.cos(n.a),
      c = Math.sin(n.a),
      l = this.fade ? Math.max(0, 1 - n.t / this.fade) ** 2 : 1;
    for (let u = 0; u <= i; u++)
      for (let h = 0; h <= i; h++) {
        let p = e * this.V + u * (i + 1) + h,
          d = ((h / i) * 2 - 1) * n.R,
          f = ((u / i) * 2 - 1) * n.R,
          x = n.x + d * a - f * c,
          g = n.z + d * c + f * a;
        ((r.array[p * 3] = x),
          (r.array[p * 3 + 1] = t.at(x, g) + this.lift),
          (r.array[p * 3 + 2] = g));
        let m = (this.lit ? Im(t, x, g) : 1) * l;
        ((o.array[p * 3] = n.color[0] * m),
          (o.array[p * 3 + 1] = n.color[1] * m),
          (o.array[p * 3 + 2] = n.color[2] * m));
      }
    for (let u of [r, o]) (u.addUpdateRange(e * this.V * 3, this.V * 3), (u.needsUpdate = !0));
  }
  refresh(t, e, n, i) {
    for (let r = 0; r < this.used; r++) {
      let o = this.list[r];
      o &&
        Math.abs(o.x - e) < i + o.R * 1.4 &&
        Math.abs(o.z - n) < i + o.R * 1.4 &&
        this.write(t, r);
    }
  }
  update(t, e) {
    if (this.fade)
      for (let n = 0; n < this.used; n++) {
        let i = this.list[n];
        !i || i.t > this.fade || ((i.t += e), this.write(t, n));
      }
  }
  clear() {
    ((this.used = this.next = 0), this.list.fill(null), this.mesh.geometry.setDrawRange(0, 0));
  }
};
var Nf = class {
  constructor(t) {
    this.r = t;
    let e = (i = 0) => new On(4, 4, { type: ss, depthBuffer: i > 0, samples: i });
    ((this.scene = e(4)),
      (this.a = e()),
      (this.b = e()),
      (this.c = e()),
      (this.d = e()),
      (this.m = e()),
      (this.n = e()),
      (this.o = e()),
      (this.cam = new Ui(-1, 1, 1, -1, 0, 1)),
      (this.quad = new Jt(new bi(2, 2))),
      (this.sc = new Ni()),
      this.sc.add(this.quad));
    let n = (i, r) =>
      new Je({
        uniforms: i,
        depthTest: !1,
        depthWrite: !1,
        vertexShader:
          "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
        fragmentShader: r,
      });
    ((this.bright = n(
      { t: { value: null }, px: { value: new Et() } },
      `uniform sampler2D t; uniform vec2 px; varying vec2 vUv;
      void main(){ vec3 c = (texture2D(t, vUv + px * vec2(-1.0, -1.0)).rgb + texture2D(t, vUv + px * vec2(1.0, -1.0)).rgb + texture2D(t, vUv + px * vec2(-1.0, 1.0)).rgb + texture2D(t, vUv + px).rgb) * 0.25;
        float m = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(min(c * max(m - 0.62, 0.0) / max(m, 0.001), vec3(4.0)), 1.0); }`
    )),
      (this.blur = n(
        { t: { value: null }, d: { value: new Et() } },
        `uniform sampler2D t; uniform vec2 d; varying vec2 vUv;
      void main(){ vec3 c = texture2D(t, vUv).rgb * 0.227; c += (texture2D(t, vUv + d * 1.385).rgb + texture2D(t, vUv - d * 1.385).rgb) * 0.316; c += (texture2D(t, vUv + d * 3.23).rgb + texture2D(t, vUv - d * 3.23).rgb) * 0.07; gl_FragColor = vec4(c, 1.0); }`
      )),
      (this.warp = Array.from({ length: 6 }, () => new Xe())),
      (this.mix = n(
        {
          t: { value: null },
          g1: { value: null },
          g2: { value: null },
          flash: { value: 0 },
          m0: { value: null },
          m1: { value: null },
          warp: { value: this.warp },
          css: { value: new Et(1, 1) },
        },
        `uniform sampler2D t, g1, g2, m0, m1; uniform float flash; uniform vec4 warp[6]; uniform vec2 css; varying vec2 vUv;
      vec3 knee(vec3 x){ return mix(x, 0.8 + 0.2 * (1.0 - exp(-(x - 0.8) / 0.2)), step(0.8, x)); }
      void main(){
        // warp: tâm (px), bán kính (px), độ lệch (px); vòng tròn trên đất nhìn nghiêng thành elip
        vec2 off = vec2(0.0); float rim = 0.0;
        for (int i = 0; i < 6; i++) { vec4 w = warp[i]; if (w.w <= 0.0) continue;
          vec2 q = (vUv * css - w.xy) * vec2(1.0, 1.305); float d = length(q), k = (d - w.z) / (w.z * 0.12 + 12.0);
          if (abs(k) < 1.0) { float s = sin(k * 3.14159) * (1.0 - abs(k)); off -= q / max(d, 1.0) * vec2(1.0, 0.766) * s * w.w * 1.6 / css; rim += (1.0 - abs(k)) * w.w; } }
        vec3 base = vec3(texture2D(t, vUv + off * 1.18).r, texture2D(t, vUv + off).g, texture2D(t, vUv + off * 0.82).b);
        vec3 c = base * (1.0 + rim * 0.012) + texture2D(g1, vUv).rgb * 0.6 + texture2D(g2, vUv).rgb * 0.75 + vec3(0.11, 0.075, 0.045) * flash + max(texture2D(m1, vUv).rgb - texture2D(m0, vUv).rgb, 0.0) * 1.55; gl_FragColor = vec4(knee(c), 1.0);
        #include <colorspace_fragment>
      }`
      )));
  }
  resize(t, e) {
    this.scene.setSize(t, e);
    let n = [Math.max(2, t >> 2), Math.max(2, e >> 2)],
      i = [Math.max(2, t >> 3), Math.max(2, e >> 3)];
    (this.a.setSize(...n),
      this.b.setSize(...n),
      this.m.setSize(...n),
      this.n.setSize(...n),
      this.o.setSize(...n),
      this.c.setSize(...i),
      this.d.setSize(...i),
      (this.size = [t, e]));
  }
  pass(t, e) {
    ((this.quad.material = t), this.r.setRenderTarget(e), this.r.render(this.sc, this.cam));
  }
  setWarp(t, e, n) {
    (this.mix.uniforms.css.value.set(e, n),
      this.warp.forEach((i, r) => (t[r] ? i.set(...t[r]) : i.set(0, 0, 0, 0))));
  }
  render(t, e, n = 0, i = []) {
    let r = this.r,
      [o, a] = this.size;
    (r.setRenderTarget(this.scene), r.render(t, e), this.overlay?.(this.scene));
    let c = r.getClearColor(new Lt()),
      l = r.autoClear;
    (r.setRenderTarget(this.m), r.setClearColor(0, 1), r.clear(), (r.autoClear = !1));
    for (let h of i)
      (e.layers.set(h.layer),
        (t.overrideMaterial = h.override || null),
        h.before?.(),
        r.render(t, e),
        h.after?.());
    ((t.overrideMaterial = null),
      e.layers.set(0),
      (r.autoClear = l),
      r.setClearColor(c, 1),
      (this.bright.uniforms.t.value = this.scene.texture),
      this.bright.uniforms.px.value.set(1 / o, 1 / a),
      this.pass(this.bright, this.a));
    let u = (h, p, d, f) => {
      ((this.blur.uniforms.t.value = h.texture),
        this.blur.uniforms.d.value.set(d, f),
        this.pass(this.blur, p));
    };
    (u(this.a, this.b, 4 / o, 0),
      u(this.b, this.a, 0, 4 / a),
      u(this.a, this.c, 8 / o, 0),
      u(this.c, this.d, 0, 8 / a),
      u(this.d, this.c, 16 / o, 0),
      u(this.c, this.d, 0, 16 / a),
      (this.mix.uniforms.t.value = this.scene.texture),
      (this.mix.uniforms.g1.value = this.a.texture),
      (this.mix.uniforms.g2.value = this.d.texture),
      (this.mix.uniforms.flash.value = n),
      u(this.m, this.n, 4.6 / o, 0),
      u(this.n, this.o, 0, 4.6 / a),
      (this.mix.uniforms.m0.value = this.m.texture),
      (this.mix.uniforms.m1.value = this.o.texture),
      this.pass(this.mix, null));
  }
};
var Us = Math.random;
function DS() {
  let s = [];
  for (let [e, n, i, r, o, a] of [
    [0, 0, 3.2, 0.42, 0, 0],
    [0.6, 0.3, 2, 0.28, -0.45, 0.2],
    [-0.55, -0.25, 1.7, 0.26, 0.4, -0.3],
  ]) {
    let c = new Bi(r, r * 0.7, i * 0.62, 5);
    c.translate(0, i * 0.31, 0);
    let l = new os(r, i * 0.42, 5);
    l.translate(0, i * 0.83, 0);
    let u = Wh([c.toNonIndexed(), l.toNonIndexed()]);
    (u.rotateZ(o), u.rotateX(a), u.translate(e, -0.15, n), s.push(u));
  }
  let t = Wh(s);
  return (t.computeVertexNormals(), t);
}
var US =
  "varying vec2 vPos; void main(){ vPos = position.xz; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }";
var NS = `uniform sampler2D mask; uniform float time; uniform vec2 size; varying vec2 vPos;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
void main(){
  vec2 warp = vec2(n(vPos * 0.23), n(vPos * 0.23 + 17.0)) - 0.5;
  vec4 m = texture2D(mask, (vPos + warp * 1.6) / size);
  float l = smoothstep(0.4, 0.72, m.r), a = smoothstep(0.4, 0.72, m.g);
  if (l + a < 0.02) discard;
  float n1 = n(vPos * 0.2 + vec2(time * 0.34, time * 0.11)), n2 = n(vPos * 0.55 - vec2(time * 0.22, time * 0.41));
  float f = n1 * 0.62 + n2 * 0.38;
  vec3 lava = vec3(1.0, 0.42, 0.05) * (smoothstep(0.48, 0.86, f) * 0.62 + 0.07 + 0.05 * sin(time * 2.2 + vPos.x * 0.31 + vPos.y * 0.17));
  vec3 acid = vec3(0.22, 0.9, 0.32) * (smoothstep(0.56, 0.9, f) * 0.34 + smoothstep(0.8, 0.95, n(vPos * 1.4 + time * vec2(0.5, -0.7))) * 0.3);
  gl_FragColor = vec4(lava * l + acid * a, 1.0);
}`;
