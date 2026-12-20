/**
 * Vẽ hàng loạt (instancing) cho quân, quái, công trình.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
function Um(s) {
  let { root: t } = s;
  (s.reset(), t.updateMatrixWorld(!0));
  let e = [t];
  t.traverse((m) => {
    m !== t && m.userData.joint && e.push(m);
  });
  let n = new Map(e.map((m, y) => [m, y])),
    i = e.map((m) => m.matrixWorld.clone().invert()),
    r = e.map(() => []),
    o = e.map(() => []),
    a = null;
  t.traverse((m) => {
    if (!m.isMesh) return;
    let y = m;
    for (; y !== t && !n.has(y);) y = y.parent;
    let b = n.get(y),
      w = m.material,
      k = w.transparent;
    w.userData.art && (a = w);
    let _ = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    w.flatShading && _.computeVertexNormals();
    let v = _.attributes.position.count,
      R = new se();
    R.setAttribute("position", _.attributes.position);
    let S = w.emissive.clone().multiplyScalar(w.emissiveIntensity),
      E = S.r + S.g + S.b > 1,
      V = new Float32Array(v * 3);
    if (k) {
      for (let M = 0; M < v; M++) V.set([S.r * 1.3, S.g * 1.3, S.b * 1.3], M * 3);
      R.setAttribute("color", new ae(V, 3));
    } else {
      (_.attributes.restPos &&
        (R.setAttribute("restPos", _.attributes.restPos),
        R.setAttribute("restNormal", _.attributes.restNormal)),
        _.attributes.occl && R.setAttribute("occl", _.attributes.occl),
        R.setAttribute("normal", _.attributes.normal),
        R.setAttribute(
          "uv",
          w.map && _.attributes.uv ? _.attributes.uv : new ae(new Float32Array(v * 2), 2)
        ));
      let M = new Float32Array(v * 3),
        et = new Float32Array(v).fill(w.map ? 1 : 0);
      for (let Y = 0; Y < v; Y++)
        (V.set(E ? [0.02, 0.02, 0.02] : [w.color.r, w.color.g, w.color.b], Y * 3),
          M.set([S.r, S.g, S.b], Y * 3));
      (R.setAttribute("color", new ae(V, 3)),
        R.setAttribute("emis", new ae(M, 3)),
        R.setAttribute("tx", new ae(et, 1)));
    }
    (R.applyMatrix4(new Kt().multiplyMatrices(i[b], m.matrixWorld)), (k ? o : r)[b].push(R));
  });
  let c = (m) => (m.length ? Wh(m, !1) : null),
    l = r.map(c),
    u = o.map(c),
    h = {};
  for (let [m, y] of Object.entries(s.clips)) {
    let b = !!VS[m],
      w = new Float32Array(y * e.length * 16);
    for (let k = 0; k < y; k++)
      (s.apply(m, b ? k / y : k / Math.max(1, y - 1)),
        t.updateMatrixWorld(!0),
        e.forEach((_, v) => w.set(_.matrixWorld.elements, (k * e.length + v) * 16)));
    h[m] = { n: y, loop: b, data: w };
  }
  (s.apply("idle", 0), t.updateMatrixWorld(!0));
  let p = (s.box = new Vn().setFromObject(t)),
    d = (m) => {
      for (; m && m !== t; m = m.parent) if (m.userData.joint === "torso") return !0;
      return !1;
    },
    f = e.map((m) => (s.aim ? s.aim.includes(m.userData.joint) : d(m))),
    x = s.pivot || new nt(),
    g = 0;
  for (let m of l) m && (g += m.attributes.position.count / 3);
  return {
    geos: l,
    glass: u,
    clips: h,
    aim: f,
    pivot: x,
    scale: s.scale,
    joints: e.length,
    tris: g,
    box: p,
    art: a,
  };
}
var kr = new Kt();
var zy = () =>
  new Qe({
    vertexColors: !0,
    transparent: !0,
    opacity: 0.42,
    blending: Fn,
    depthWrite: !1,
    side: vn,
  });
var jh = class {
  constructor(t, e, n, i, r) {
    ((this.b = e), (this.cap = n), (this.n = 0));
    let o = (a, c) => {
      if (!a) return null;
      let l = new $n(a, c, n);
      return (
        l.instanceMatrix.setUsage(Kn),
        (l.frustumCulled = !1),
        (l.count = 0),
        (l.visible = !1),
        t.add(l),
        l
      );
    };
    ((this.meshes = e.geos.map((a) => o(a, i))),
      (this.glass = e.glass.map((a) => o(a, r))),
      (this.scene = t),
      (this.masks = null));
  }
  buildMask(cw, target, capW, maxJ) {
    const bx = this.b.box,
      sc = this.b.scale || 1,
      size = Math.max(bx.max.x - bx.min.x, bx.max.y - bx.min.y, bx.max.z - bx.min.z) * sc;
    const mm = this.constructor.mm || (this.constructor.mm = new Qe({ color: 0 }));
    const src = this.meshes.map((m) => {
      if (!m) return null;
      const g = m.geometry,
        I = g.index ? g.index.array : null,
        nv = g.attributes.position.count;
      return { m, P: g.attributes.position.array, I, nv, nt: I ? I.length : nv };
    });
    let total = 0;
    for (const q of src) if (q) total += q.nt / 3;
    const run = (cell) => {
      let kept = 0;
      const out = src.map((q) => {
        if (!q) return null;
        const { P, I, nv, nt } = q,
          ids = new Map(),
          sx = [],
          sy = [],
          sz = [],
          sn = [],
          vid = new Int32Array(nv);
        for (let i = 0; i < nv; i++) {
          const x = P[i * 3],
            y = P[i * 3 + 1],
            z = P[i * 3 + 2];
          const key =
            ((Math.floor(x / cell) + 512) * 1024 + (Math.floor(y / cell) + 512)) * 1024 +
            (Math.floor(z / cell) + 512);
          let c = ids.get(key);
          if (c === undefined) {
            c = sx.length;
            ids.set(key, c);
            sx.push(0);
            sy.push(0);
            sz.push(0);
            sn.push(0);
          }
          sx[c] += x;
          sy[c] += y;
          sz[c] += z;
          sn[c]++;
          vid[i] = c;
        }
        const seen = new Set(),
          idx = [];
        for (let k = 0; k < nt; k += 3) {
          const a = vid[I ? I[k] : k],
            b = vid[I ? I[k + 1] : k + 1],
            c = vid[I ? I[k + 2] : k + 2];
          if (a === b || b === c || a === c) continue;
          const lo = Math.min(a, b, c),
            hi = Math.max(a, b, c),
            mid = a + b + c - lo - hi,
            key = (lo * 131072 + mid) * 131072 + hi;
          if (seen.has(key)) continue;
          seen.add(key);
          idx.push(a, b, c, a, c, b);
        }
        if (idx.length < 24) return null;
        const pos = new Float32Array(sx.length * 3);
        for (let c = 0; c < sx.length; c++) {
          pos[c * 3] = sx[c] / sn[c];
          pos[c * 3 + 1] = sy[c] / sn[c];
          pos[c * 3 + 2] = sz[c] / sn[c];
        }
        kept += idx.length / 6;
        return { pos, idx };
      });
      return { out, kept };
    };
    let cell = Math.min(cw, size * 0.07) / sc,
      res = run(cell);
    for (let it = 0; it < 14 && res.kept > target && cell < Math.min(size * 0.2, capW) / sc; it++) {
      cell *= 1.3;
      res = run(cell);
    }
    const order = res.out.map((r, j) => [r ? r.idx.length : 0, j]).sort((p, q) => q[0] - p[0]),
      keep = new Set();
    let acc = 0;
    for (const [w, j] of order) {
      if (!w || keep.size >= maxJ || acc >= 0.92 * res.kept * 6) break;
      keep.add(j);
      acc += w;
    }
    if (res.kept * 2 > total * 0.5) {
      this.masks = null;
      return !1;
    }
    this.masks = res.out.map((r, j) => {
      if (!r || !keep.has(j)) return null;
      const pg = new se();
      pg.setAttribute("position", new ae(r.pos, 3));
      pg.setIndex(r.idx);
      const mk = new $n(pg, mm, this.cap);
      mk.instanceMatrix = src[j].m.instanceMatrix;
      mk.frustumCulled = !1;
      mk.count = 0;
      mk.visible = !1;
      mk.layers.set(2);
      this.scene.add(mk);
      return mk;
    });
    this.maskTris = [total, res.kept, cell * sc, this.masks.filter(Boolean).length];
    return !0;
  }
  push(t, e, n, i, r, motion) {
    if (this.n >= this.cap) return;
    let o = this.b,
      a = o.clips[e] || o.clips.idle,
      c,
      l,
      u;
    if (a.loop) {
      let f = (n - Math.floor(n)) * a.n;
      ((c = (f | 0) % a.n), (u = f - (f | 0)), (l = (c + 1) % a.n));
    } else {
      let f = Ri(n, 0, 1) * (a.n - 1);
      ((c = f | 0), (u = f - c), (l = Math.min(a.n - 1, c + 1)));
    }
    let h = o.joints,
      p = a.data,
      d = kr.elements;
    for (let f = 0; f < h; f++) {
      let x = this.meshes[f],
        g = this.glass[f];
      if (!x && !g) continue;
      let m = (c * h + f) * 16,
        y = (l * h + f) * 16;
      for (let b = 0; b < 16; b++) d[b] = p[m + b] + (p[y + b] - p[m + b]) * u;
      if (motion && motion.mix < 1) {
        const prev = o.clips[motion.last] || o.clips.idle;
        let at = prev.loop
          ? Math.floor((motion.lastT - Math.floor(motion.lastT)) * prev.n)
          : Math.round(Ri(motion.lastT, 0, 1) * (prev.n - 1));
        hiveBlend(kr, prev.data, (at * h + f) * 16, motion.mix);
      }
      if (r && o.aim[f]) {
        let b = o.clips[r[0]] || a,
          w = b.loop ? (r[1] - Math.floor(r[1])) * b.n : Ri(r[1], 0, 0.999) * (b.n - 1),
          k = (((w | 0) % b.n) * h + f) * 16;
        for (let _ = 0; _ < 16; _++) d[_] = b.data[k + _];
      }
      (i && o.aim[f] && kr.premultiply(i),
        kr.premultiply(t),
        x && kr.toArray(x.instanceMatrix.array, this.n * 16),
        g && kr.toArray(g.instanceMatrix.array, this.n * 16));
    }
    this.n++;
  }
  flush() {
    for (let t of [this.meshes, this.glass])
      for (let e of t)
        e &&
          ((e.count = this.n),
          (e.visible = this.n > 0),
          this.n &&
            (e.instanceMatrix.clearUpdateRanges(),
            e.instanceMatrix.addUpdateRange(0, this.n * 16),
            (e.instanceMatrix.needsUpdate = !0)));
    if (this.masks) for (let e of this.masks) e && ((e.count = this.n), (e.visible = this.n > 0));
    this.n = 0;
  }
};
var er = class {
  constructor(t, e, n, i, r, o, a) {
    let c =
        t.extensions.has("EXT_color_buffer_float") ||
        t.extensions.has("EXT_color_buffer_half_float"),
      l = 112,
      u = new On(l * 16, l * 12, { type: c ? ss : Ti, generateMipmaps: !0, minFilter: is }),
      h = n.scale,
      p = n.box,
      d = Math.max(-p.min.x, p.max.x, -p.min.z, p.max.z) * h,
      f = p.max.y * h,
      x = Math.max(d * 2, f * Oi + d * 2 * $e) * 1.19,
      g = (f * Oi) / 2 / Oi,
      m = new Ni();
    m.environment = o;
    for (let S of r) m.add(S.clone());
    let y = new jh(m, n, 1, i, zy()),
      b = new Ui(-x / 2, x / 2, x / 2, -x / 2, 0.1, 400);
    (b.position.set(0, g + $e * 120, Oi * 120), b.lookAt(0, g, 0));
    let w = t.getClearColor(new Lt()),
      k = t.getClearAlpha();
    t.setClearColor(0, 0);
    let _ = new Kt();
    for (let S = 0; S < 16; S++)
      for (let E = 0; E < 12; E++) {
        (_.makeRotationY((S * Ns) / 16).scale(new nt(h, h, h)),
          E < 8 ? y.push(_, "walk", E / 8) : y.push(_, "attack", (E - 8) / 4),
          y.flush(),
          u.viewport.set(S * l, E * l, l, l),
          u.scissor.set(S * l, E * l, l, l),
          (u.scissorTest = !0),
          t.setRenderTarget(u),
          t.render(m, b));
      }
    (t.setRenderTarget(null), t.setClearColor(w, k));
    let v = new as();
    (v.setAttribute(
      "position",
      new Ft([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)
    ),
      v.setAttribute("uv", new Ft([0, 0, 1, 0, 1, 1, 0, 1], 2)),
      v.setIndex([0, 1, 2, 0, 2, 3]),
      (this.pos = new ni(new Float32Array(a * 3), 3).setUsage(Kn)),
      (this.cell = new ni(new Float32Array(a * 2), 2).setUsage(Kn)),
      v.setAttribute("iPos", this.pos),
      v.setAttribute("iCell", this.cell));
    let R = new Je({
      uniforms: {
        atlas: { value: u.texture },
        size: { value: x },
        hc: { value: g },
        up: { value: new nt(0, Oi, -$e) },
        toCam: { value: new nt(0, $e, Oi) },
      },
      vertexShader: `attribute vec3 iPos; attribute vec2 iCell; uniform float size, hc; uniform vec3 up, toCam; varying vec2 vUv;
        void main(){ vUv = (iCell + uv) / vec2(16.0, 12.0);
          vec3 p = iPos + vec3(0.0, hc, 0.0) + vec3(position.x * size, 0.0, 0.0) + up * position.y * size + toCam * size * 0.32;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform sampler2D atlas; varying vec2 vUv;
        void main(){ vec4 c = texture2D(atlas, vUv); if (c.a < 0.45) discard; gl_FragColor = vec4(c.rgb / c.a, 1.0);
          #include <colorspace_fragment>
        }`,
    });
    ((this.mesh = new Jt(v, R)),
      (this.mesh.frustumCulled = !1),
      (v.instanceCount = 0),
      e.add(this.mesh),
      (this.cap = a),
      (this.n = 0));
  }
  push(t, e, n, i, r) {
    if (this.n >= this.cap) return;
    let o = this.n++;
    ((this.pos.array[o * 3] = t),
      (this.pos.array[o * 3 + 1] = e),
      (this.pos.array[o * 3 + 2] = n),
      (this.cell.array[o * 2] = i),
      (this.cell.array[o * 2 + 1] = r));
  }
  flush() {
    if (((this.mesh.geometry.instanceCount = this.n), (this.mesh.visible = this.n > 0), this.n))
      for (let [t, e] of [
        [this.pos, 3],
        [this.cell, 2],
      ])
        (t.clearUpdateRanges(), t.addUpdateRange(0, this.n * e), (t.needsUpdate = !0));
    this.n = 0;
  }
};
var mc = class {
  constructor(t, e, n, i, r = 0) {
    ((this.mesh = new $n(e, n, i)),
      (this.mesh.frustumCulled = !1),
      this.mesh.instanceMatrix.setUsage(Kn),
      this.mesh.setColorAt(0, new Lt()),
      (this.cap = i),
      (this.n = 0),
      (this.mesh.count = 0),
      (this.mesh.renderOrder = r),
      t.add(this.mesh));
  }
  push(t, e) {
    this.n >= this.cap ||
      (this.mesh.setMatrixAt(this.n, t), e && this.mesh.setColorAt(this.n, e), this.n++);
  }
  flush() {
    ((this.mesh.count = this.n),
      (this.mesh.visible = this.n > 0),
      (this.mesh.instanceMatrix.needsUpdate = !0),
      (this.mesh.instanceColor.needsUpdate = !0),
      (this.n = 0));
  }
};
var qS = {
  o_quai: 10,
  base: 3,
  pod: 90,
  bo: 320,
  khuyen: 260,
  coc: 90,
  doi: 110,
  cu: 40,
  chua: 4,
  xa_thu: 140,
  ban_tia: 140,
  ong_phong: 140,
  cong_binh: 140,
  khien: 140,
  no: 90,
  giap: 50,
  gai: 80,
  te: 45,
  me: 16,
  phi: 36,
  quan_sat: 8,
  tru: 10,
  sieu_phao: 4,
  sua_chua: 6,
  xuong_thep: 6,
  xuong_tinh: 6,
  xuong_plasma: 6,
  nha_linh: 5,
  nha_may: 2,
  nghien_cuu: 2,
  b01: 2,
  b02: 2,
  b02c: 6,
  b03: 2,
  b04: 2,
  s04: 12,
  s05: 12,
  s06: 12,
  s07: 12,
  s08: 12,
  s09: 12,
  s10: 12,
  s11: 3,
  spore: 160,
  tunnel: 24,
  wall: 90,
  vien_cong_nghe: 2,
  mai_che: 5,
  radar: 5,
  thu_loi: 5,
  cach_ly: 5,
  loc_khi: 5,
  tan_nhiet: 5,
};
var XS = {
  base: 0.5,
  xuong_thep: 0.35,
  xuong_tinh: 0.35,
  xuong_plasma: 0.35,
  nha_linh: 0.45,
  nha_may: 0.5,
  nghien_cuu: 0.3,
  quan_sat: 0.5,
  tru: 0.55,
  sieu_phao: 0.6,
  sua_chua: 0.4,
};
