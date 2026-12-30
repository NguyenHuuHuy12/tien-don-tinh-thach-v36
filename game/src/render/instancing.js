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
    /* chỗ của từng khớp ở tư thế gốc, và khớp cha (render/giap-nang.js) */
    rest = e.flatMap((m) => m.matrixWorld.elements.slice(12, 15)),
    cha = e.map((m) => {
      for (m = m.parent; m && !n.has(m);) m = m.parent;
      return m ? n.get(m) : -1;
    }),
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
    names: e.map((m) => m.userData.joint || ""),
    rest,
    cha,
    /* điểm thấp nhất của ống chân, tính từ đầu gối */
    got: e.map((m, y) => (/^sh[LR]$/.test(m.userData.joint) && l[y] ? (l[y].computeBoundingBox(), l[y].boundingBox.min.y) : 0)),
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
/* lô vẽ của một loại: một lưới gộp mọi khớp (joint-batch.js), một lệnh vẽ cho phần đặc, một cho phần phát sáng trong suốt (nếu có) */
/* chân của quân đi hai chân: mỗi bên gồm đùi và ống chân; fy: gót chân nằm thấp bao nhiêu so với đầu gối. null: loại này không có chân kiểu đó */
function chanTim(b, use) {
  const N = b.names || [],
    ben = Array.from(use, (f) => (/^(th|sh|ft)L$/.test(N[f]) ? 1 : /^(th|sh|ft)R$/.test(N[f]) ? 2 : 0)),
    f = [N.indexOf("shL"), N.indexOf("shR")];
  if (f[0] < 0 || f[1] < 0) return null;
  return { ben, f, fy: f.map((j) => b.got[j]), dy: [0, 0, 0] };
}
const JH_MAX = 2048; // số con nhiều nhất trong một lô, vừa chiều cao ảnh dữ liệu mà mọi card WebGL 2 đều nhận
var jh = class {
  constructor(t, e, n, i, r) {
    let o = bakeOne(e);
    this.b = e;
    this.cap = n;
    this.n = 0;
    this.scene = t;
    this.use = o.use;
    this.nj = o.use.length;
    this.jt = new JointTex(this.nj, n);
    this.chan = chanTim(e, o.use);
    this.lv = o.solid ? o.solid.userData.lv : null;
    this.solid = o.solid ? jbMesh(o.solid, jointMat(i, this.jt.tex, e.hai)) : null;
    this.glow = o.glass ? jbMesh(o.glass, jointMat(r, this.jt.tex)) : null;
    this.mask = null;
    this.noMask = 0;
    this.all = [this.solid, this.glow].filter(Boolean);
    for (let a of this.all) t.add(a);
  }
  /* lưới viền: gộp ô các đỉnh thành khối thô chỉ để tô một màu phẳng lấy viền; không đủ gọn thì dùng luôn lưới chính (có LOD).
     scene: cảnh riêng của lượt vẽ viền */
  buildMask(scene, color, order, cw, target, capW, maxJ, own) {
    const mk = new Qe({ color: new Lt().setRGB(...color) }),
      geo = own || (cw ? this.maskGeo(cw, target, capW, maxJ) : null);
    this.maskLv = geo ? null : this.lv;
    this.mask = jbMesh(geo || this.b.one.solid, jointMat(mk, this.jt.tex, geo ? null : this.b.hai), order);
    this.all.push(this.mask);
    scene.add(this.mask);
    return !!geo;
  }
  maskGeo(cw, target, capW, maxJ) {
    const bx = this.b.box,
      sc = this.b.scale || 1,
      size = Math.max(bx.max.x - bx.min.x, bx.max.y - bx.min.y, bx.max.z - bx.min.z) * sc,
      G = this.b.one.solid,
      P = G.attributes.position.array,
      J = G.attributes.aJ.array,
      I = G.index.array,
      total = G.userData.total / 3,
      /* tam giác theo từng khớp */
      tri = Array.from({ length: this.nj }, () => []);
    for (let k = 0; k < total * 3; k += 3) tri[J[I[k]]].push(k);
    const run = (cell) => {
      let kept = 0;
      const out = tri.map((T) => {
        if (!T.length) return null;
        const ids = new Map(),
          sx = [],
          sy = [],
          sz = [],
          sn = [],
          seen = new Set(),
          idx = [],
          at = (v) => {
            const x = P[v * 3],
              y = P[v * 3 + 1],
              z = P[v * 3 + 2],
              key = ((Math.floor(x / cell) + 512) * 1024 + (Math.floor(y / cell) + 512)) * 1024 + (Math.floor(z / cell) + 512);
            let c = ids.get(key);
            c === undefined && (ids.set(key, (c = sx.length)), sx.push(0), sy.push(0), sz.push(0), sn.push(0));
            sx[c] += x;
            sy[c] += y;
            sz[c] += z;
            sn[c]++;
            return c;
          };
        for (const k of T) {
          const a = at(I[k]),
            b = at(I[k + 1]),
            c = at(I[k + 2]);
          if (a === b || b === c || a === c) continue;
          const lo = Math.min(a, b, c),
            hi = Math.max(a, b, c),
            key = (lo * 131072 + (a + b + c - lo - hi)) * 131072 + hi;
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
    if (res.kept * 2 > total * 0.5) return null;
    const order = res.out.map((r, j) => [r ? r.idx.length : 0, j]).sort((p, q) => q[0] - p[0]),
      keep = [];
    let acc = 0,
      nv = 0,
      ni_ = 0;
    for (const [w, j] of order) {
      if (!w || keep.length >= maxJ || acc >= 0.92 * res.kept * 6) break;
      keep.push(j);
      acc += w;
      nv += res.out[j].pos.length / 3;
      ni_ += w;
    }
    const pos = new Float32Array(nv * 3),
      aJ = new Float32Array(nv),
      idx = new (nv > 65535 ? Uint32Array : Uint16Array)(ni_);
    let v0 = 0,
      i0 = 0;
    for (const j of keep) {
      const r = res.out[j],
        c = r.pos.length / 3;
      pos.set(r.pos, v0 * 3);
      aJ.fill(j, v0, v0 + c);
      for (let k = 0; k < r.idx.length; k++) idx[i0 + k] = r.idx[k] + v0;
      v0 += c;
      i0 += r.idx.length;
    }
    const g = new se();
    g.setAttribute("position", new ae(pos, 3));
    g.setAttribute("aJ", new ae(aJ, 1));
    g.setIndex(new ae(idx, 1));
    return g;
  }
  /* hết chỗ vẽ thì nới thêm một nửa, để con thứ cap + 1 trở đi vẫn hiện (400 chỗ quân, 12 Trụ, quái to ở đợt cuối) */
  lon() {
    let c = Math.min(JH_MAX, Math.ceil((this.cap * 1.5) / 8) * 8 + 8);
    if (c <= this.cap) return !1;
    this.jt.lon(c);
    this.cap = c;
    return !0;
  }
  /* doc: độ nghiêng của con này (dung-doc.js); chân với theo mặt đất */
  push(t, e, n, i, r, motion, doc) {
    if (this.n >= this.cap && !this.lon()) return;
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
      d = kr.elements,
      T = t.elements,
      out = this.jt.data,
      q = this.n * this.jt.w,
      use = this.use,
      nj = this.nj,
      T0 = T[0],
      T1 = T[1],
      T2 = T[2],
      T4 = T[4],
      T5 = T[5],
      T6 = T[6],
      T8 = T[8],
      T9 = T[9],
      T10 = T[10],
      T12 = T[12],
      T13 = T[13],
      T14 = T[14],
      prev = motion && motion.mix < 1 ? o.clips[motion.last] || o.clips.idle : null,
      pat = 0,
      rb = null,
      rk = 0;
    prev &&
      (pat =
        (prev.loop
          ? Math.floor((motion.lastT - Math.floor(motion.lastT)) * prev.n)
          : Math.round(Ri(motion.lastT, 0, 1) * (prev.n - 1))) * h);
    if (r) {
      rb = o.clips[r[0]] || a;
      let w = rb.loop ? (r[1] - Math.floor(r[1])) * rb.n : Ri(r[1], 0, 0.999) * (rb.n - 1);
      rk = ((w | 0) % rb.n) * h;
    }
    let ch = doc && this.chan,
      dy = ch && ch.dy;
    if (ch)
      for (let s = 0; s < 2; s++) {
        let m = (c * h + ch.f[s]) * 16,
          y = (l * h + ch.f[s]) * 16,
          v = (w) => p[m + w] + (p[y + w] - p[m + w]) * u,
          X = v(12) + v(4) * ch.fy[s],
          Y = v(13) + v(5) * ch.fy[s],
          Z = v(14) + v(6) * ch.fy[s];
        dy[s + 1] = Math.max(-2.2, Math.min(2.2, doc.rx * (T0 * X + T4 * Y + T8 * Z) + doc.rz * (T2 * X + T6 * Y + T10 * Z)));
      }
    for (let k = 0; k < nj; k++, q += 12) {
      let f = use[k],
        m = (c * h + f) * 16,
        y = (l * h + f) * 16;
      /* hàng cuối của ma trận luôn là 0 0 0 1 nên chỉ nội suy 12 phần tử */
      d[0] = p[m] + (p[y] - p[m]) * u;
      d[1] = p[m + 1] + (p[y + 1] - p[m + 1]) * u;
      d[2] = p[m + 2] + (p[y + 2] - p[m + 2]) * u;
      d[4] = p[m + 4] + (p[y + 4] - p[m + 4]) * u;
      d[5] = p[m + 5] + (p[y + 5] - p[m + 5]) * u;
      d[6] = p[m + 6] + (p[y + 6] - p[m + 6]) * u;
      d[8] = p[m + 8] + (p[y + 8] - p[m + 8]) * u;
      d[9] = p[m + 9] + (p[y + 9] - p[m + 9]) * u;
      d[10] = p[m + 10] + (p[y + 10] - p[m + 10]) * u;
      d[12] = p[m + 12] + (p[y + 12] - p[m + 12]) * u;
      d[13] = p[m + 13] + (p[y + 13] - p[m + 13]) * u;
      d[14] = p[m + 14] + (p[y + 14] - p[m + 14]) * u;
      if (prev || (o.aim[f] && (rb || i))) {
        d[3] = d[7] = d[11] = 0;
        d[15] = 1;
        prev && hiveBlend(kr, prev.data, (pat + f) * 16, motion.mix);
        if (o.aim[f]) {
          if (rb) for (let _ = 0, b0 = (rk + f) * 16; _ < 16; _++) d[_] = rb.data[b0 + _];
          i && kr.premultiply(i);
        }
      }
      let x0 = d[0],
        x1 = d[1],
        x2 = d[2];
      out[q] = T0 * x0 + T4 * x1 + T8 * x2;
      out[q + 4] = T1 * x0 + T5 * x1 + T9 * x2;
      out[q + 8] = T2 * x0 + T6 * x1 + T10 * x2;
      x0 = d[4];
      x1 = d[5];
      x2 = d[6];
      out[q + 1] = T0 * x0 + T4 * x1 + T8 * x2;
      out[q + 5] = T1 * x0 + T5 * x1 + T9 * x2;
      out[q + 9] = T2 * x0 + T6 * x1 + T10 * x2;
      x0 = d[8];
      x1 = d[9];
      x2 = d[10];
      out[q + 2] = T0 * x0 + T4 * x1 + T8 * x2;
      out[q + 6] = T1 * x0 + T5 * x1 + T9 * x2;
      out[q + 10] = T2 * x0 + T6 * x1 + T10 * x2;
      x0 = d[12];
      x1 = d[13];
      x2 = d[14];
      out[q + 3] = T0 * x0 + T4 * x1 + T8 * x2 + T12;
      out[q + 7] = T1 * x0 + T5 * x1 + T9 * x2 + T13 + (ch ? dy[ch.ben[k]] : 0);
      out[q + 11] = T2 * x0 + T6 * x1 + T10 * x2 + T14;
    }
    this.n++;
  }
  /* px: số điểm ảnh trên một ô bản đồ của lượt vẽ này (mặc định theo camera chính) */
  flush(px = LOD_PX) {
    let n = this.n,
      on = n > 0;
    this.shown = n;
    if (on) {
      this.jt.send(n);
      let k = px * (this.b.scale || 1);
      this.solid && lodPick(this.solid.geometry, this.lv, k);
      this.mask && this.maskLv && lodPick(this.mask.geometry, this.maskLv, k * 0.45);
      this.cast && this.castLv && lodPick(this.cast.geometry, this.castLv, k * 0.45);
    }
    for (let m of this.all) {
      m.visible = on;
      m.geometry.instanceCount = n;
    }
    /* noMask: số suất cuối cùng không có viền sáng */
    if (on && this.noMask && this.mask) ((this.mask.geometry.instanceCount = n - this.noMask), (this.mask.visible = n > this.noMask));
    this.n = 0;
  }
  dispose() {
    for (let m of this.all) (m.parent && m.parent.remove(m), m.geometry.dispose(), m.material.dispose());
    this.jt.tex.dispose();
    JT_ALL.delete(this.jt);
  }
};
/* ảnh chụp sẵn của một loài quái (16 hướng × 12 tư thế), dùng khi quá đông hoặc nhìn từ rất xa.
   Bảng ảnh chiếm 24,5 MB bộ nhớ card mỗi loài nên chỉ chụp khi loài đó có mặt trong trận (impStep, mỗi khung một hàng);
   chụp chưa xong thì con đó vẫn vẽ bằng mô hình 3D thật. ok: đã chụp xong. */
var er = class {
  constructor(t, e, n, i, r, o, a) {
    let c =
        t.extensions.has("EXT_color_buffer_float") ||
        t.extensions.has("EXT_color_buffer_half_float"),
      l = 112,
      u = (this.rt = new On(l * 16, l * 12, { type: c ? ss : Ti, generateMipmaps: !1, minFilter: is })),
      h = n.scale,
      p = n.box,
      d = Math.max(-p.min.x, p.max.x, -p.min.z, p.max.z) * h,
      f = p.max.y * h,
      x = Math.max(d * 2, f * Oi + d * 2 * $e) * 1.19,
      g = (f * Oi) / 2 / Oi;
    let size = { value: x };
    this.ok = !1;
    this.row = 0;
    /* chụp thêm n hàng (mỗi hàng một tư thế, 16 hướng) */
    this.bake = (env, n1 = 12) => {
      if (this.ok) return;
      if (!this.kit) {
        x = Math.max(d * 2, f * Oi + d * 2 * $e) * 1.19; // góc chếch của camera có thể vừa đổi
        let m = new Ni(),
          b = new Ui(-x / 2, x / 2, x / 2, -x / 2, 0.1, 400);
        for (let S of r) m.add(S.clone());
        size.value = x;
        (b.position.set(0, g + $e * 120, Oi * 120), b.lookAt(0, g, 0));
        this.kit = { m, b, y: new jh(m, n, 1, i, zy()) };
        this.row = 0;
      }
      let { m, b, y } = this.kit,
        w = t.getClearColor(new Lt()),
        k = t.getClearAlpha(),
        old = t.getRenderTarget(),
        _ = new Kt();
      m.environment = env;
      t.setClearColor(0, 0);
      for (; n1-- > 0 && this.row < 12; this.row++)
        for (let S = 0, E = this.row; S < 16; S++) {
          (_.makeRotationY((S * Ns) / 16).scale(new nt(h, h, h)),
            E < 8 ? y.push(_, "walk", E / 8) : y.push(_, "attack", (E - 8) / 4),
            y.flush((112 / x) * 1.6),
            u.viewport.set(S * l, E * l, l, l),
            u.scissor.set(S * l, E * l, l, l),
            (u.scissorTest = !0),
            /* bảng thu nhỏ (mipmap) chỉ cần tính một lần, sau ô cuối cùng */
            (u.texture.generateMipmaps = E === 11 && S === 15),
            t.setRenderTarget(u),
            t.render(m, b));
        }
      (t.setRenderTarget(old), t.setClearColor(w, k));
      if (this.row < 12) return;
      (y.dispose(), (this.kit = null), (this.ok = !0));
      /* chụp xong thì không vẽ vào đây nữa: trả lại bộ đệm chiều sâu (9 MB mỗi loài) */
      let P = t.properties.get(u),
        L = t.getContext();
      P.__webglDepthbuffer && L.deleteRenderbuffer(P.__webglDepthbuffer);
      P.__webglFramebuffer && L.deleteFramebuffer(P.__webglFramebuffer);
      P.__webglDepthbuffer = P.__webglFramebuffer = void 0;
    };
    /* quên bảng đã chụp (mất kết nối card, hoặc trận mới không có loài này) */
    this.drop = () => {
      this.kit && (this.kit.y.dispose(), (this.kit = null));
      (this.ok || this.row) && u.dispose();
      ((this.ok = !1), (this.row = 0));
    };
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
        size,
        hc: { value: g },
        up: { value: new nt(-CDx * $e, Oi, -CDz * $e) },
        toCam: { value: new nt(CDx * Oi, $e, CDz * Oi) },
        right: { value: new nt(CRx, 0, CRz) },
      },
      vertexShader: `attribute vec3 iPos; attribute vec2 iCell; uniform float size, hc; uniform vec3 up, toCam, right; varying vec2 vUv;
        void main(){ vUv = (iCell + uv) / vec2(16.0, 12.0);
          vec3 p = iPos + vec3(0.0, hc, 0.0) + vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) * position.x * size + vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) * position.y * size + vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) * size * 0.32;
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
    ((this.mesh.count = this.n), (this.mesh.visible = this.n > 0));
    /* chỉ gửi phần đang dùng */
    if (this.n)
      for (let [t, e] of [
        [this.mesh.instanceMatrix, 16],
        [this.mesh.instanceColor, 3],
      ])
        (t.clearUpdateRanges(), t.addUpdateRange(0, this.n * e), (t.needsUpdate = !0));
    this.n = 0;
  }
};
/* chỗ vẽ có sẵn của từng loại (không ghi thì 140); thiếu thì lô tự nới (jh.lon) */
var qS = {
  o_quai: 10,
  base: 1,
  pod: 90,
  bo: 320,
  khuyen: 260,
  coc: 90,
  doi: 110,
  cu: 40,
  chua: 4,
  xa_thu: 416,
  ban_tia: 416,
  ong_phong: 416,
  cong_binh: 416,
  phao_thu: 208,
  no: 90,
  giap: 50,
  gai: 80,
  te: 45,
  me: 16,
  phi: 36,
  quan_sat: 8,
  tru: 14,
  sieu_phao: 4,
  sua_chua: 6,
  tuong: 84,
  tuong_tru: 130,
  lo_cot: 10,
  thung_xe: 6,
  xe_cho: 6,
  nha_khai_thac: 14,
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
  nha_khai_thac: 0.5,
  nha_linh: 0.45,
  nha_may: 0.5,
  nghien_cuu: 0.3,
  quan_sat: 0.5,
  tru: 0.55,
  sieu_phao: 0.6,
  sua_chua: 0.4,
  tuong: 0.45,
  lo_cot: 0.5,
};
