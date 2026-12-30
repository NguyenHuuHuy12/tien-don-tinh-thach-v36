/**
 * Dựng mặt đất, dải đá, nền bản đồ.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
function vy(s, t, e) {
  let n = s.map,
    i = n.code,
    r = s.terrain,
    o = n.W,
    a = n.H,
    c = s.data,
    l = new te(),
    u = 4241,
    h = () => (u = (u * 16807) % 2147483647) / 2147483647,
    p = (P, L) => (P < 0 || L < 0 || P >= o || L >= a ? re.CLIFF : i[(L | 0) * o + (P | 0)]),
    d = new Ue(),
    f = new Lt(),
    x = (P) => e(new jn({ flatShading: !0, ...P })),
    g = (P, L, T) => {
      let z = new Map(),
        C = Math.ceil(o / 100);
      for (let H of T) {
        let G =
          Math.max(0, Math.min(C - 1, Math.floor(H[0] / 100))) +
          C * Math.max(0, Math.floor(H[2] / 100));
        (z.has(G) || z.set(G, []), z.get(G).push(H));
      }
      for (let H of z.values()) {
        let G = new $n(P, L, H.length);
        (H.forEach(([U, st, B, ht, at, gt, ut, St, It, it], Z) => {
          (d.position.set(U, st, B),
            d.rotation.set(ut, St, It),
            d.scale.set(ht, at, gt),
            d.updateMatrix(),
            G.setMatrixAt(Z, d.matrix),
            G.setColorAt(Z, Array.isArray(it) ? f.setRGB(...it) : f.setScalar(it)));
        }),
          G.computeBoundingSphere(),
          l.add(G));
      }
    },
    m = [];
  for (let P = 1; P < a - 1; P += 2.9)
    for (let L = 24; L < o - 1; L += 2.9) {
      let T = L + h() * 2.2 - 1.1,
        z = P + h() * 2.2 - 1.1;
      if (
        p(T, z) !== re.CLIFF ||
        p(T - 1.5, z) !== re.CLIFF ||
        p(T + 1.5, z) !== re.CLIFF ||
        p(T, z - 1.5) !== re.CLIFF ||
        p(T, z + 1.5) !== re.CLIFF
      )
        continue;
      let C = !1;
      for (let U = 3; U <= 8; U++)
        if (p(T, z - U) !== re.CLIFF) {
          C = !0;
          break;
        }
      for (let [U, st] of [
        [4, 0],
        [-4, 0],
        [0, 4],
        [0, -4],
      ]) {
        let B = p(T + U, z + st);
        (B === re.HIGH || B === re.RAMP) && (C = !0);
      }
      let H = (C ? 0.55 : 0.9) + h() * (C ? 0.45 : 0.9),
        G = H * (C ? 0.5 + h() * 0.4 : 0.7 + h() * h() * 2.2);
      m.push([
        T,
        r.at(T, z) + G * 0.1,
        z,
        H,
        G,
        H,
        (h() - 0.5) * 0.7,
        h() * 6.3,
        (h() - 0.5) * 0.7,
        0.62 + h() * 0.62,
      ]);
    }
  g(t, x({ color: 4869740, roughness: 0.9, metalness: 0.06, envMapIntensity: 0.25 }), m);
  let y = [],
    b = [],
    w = (P, L, T, z) => {
      for (let [C, H] of [
        [T, 0],
        [-T, 0],
        [0, T],
        [0, -T],
      ])
        if (p(P + C, L + H) === z) return !0;
      return !1;
    };
  for (let P = 1; P < a - 1; P += 2.6)
    for (let L = 24; L < o - 1; L += 2.6) {
      let T = L + h() * 1.6 - 0.8,
        z = P + h() * 1.6 - 0.8;
      if (p(T, z) === re.CLIFF) {
        if (w(T, z, 1.6, re.HIGH)) {
          if (h() < 0.3) continue;
          let C = 0.8 + h() * h() * 1.5;
          y.push([
            T,
            r.at(T, z) + C * 0.25,
            z,
            C,
            C * (0.7 + h() * 0.9),
            C,
            (h() - 0.5) * 0.5,
            h() * 6.3,
            (h() - 0.5) * 0.5,
            0.8 + h() * 0.55,
          ]);
        } else if (r.at(T, z) < 7 && (w(T, z, 5, re.HIGH) || w(T, z, 7, re.HIGH)) && h() < 0.5) {
          let C = 0.6 + h() * h() * 1.7;
          b.push([
            T,
            r.at(T, z) + C * 0.2,
            z,
            C,
            C * 0.75,
            C,
            h() - 0.5,
            h() * 6.3,
            h() - 0.5,
            0.6 + h() * 0.5,
          ]);
        }
      }
    }
  let k = x({ color: 6709370, roughness: 0.88, metalness: 0.07, envMapIntensity: 0.28 });
  g(t, k, y.concat(b));
  let _ = [];
  for (let P = 1; P < a - 1; P += 3.3)
    for (let L = 1; L < o - 1; L += 3.3) {
      let T = L + h() * 2.6 - 1.3,
        z = P + h() * 2.6 - 1.3;
      if (p(T, z) !== re.CRYSTAL || h() < 0.22) continue;
      let C = 0.55 + h() * 0.6,
        H = h() < 0.35;
      _.push([
        T,
        r.at(T, z),
        z,
        C,
        C * (0.8 + h() * 0.7),
        C,
        0,
        h() * 6.3,
        0,
        H ? [1.5, 0.6, 1.1] : [0.85 + h() * 0.3, 0.7, 1.35],
      ]);
    }
  g(
    DS(),
    x({
      color: 9066720,
      emissive: 3936906,
      emissiveIntensity: 0.85,
      roughness: 0.22,
      metalness: 0.35,
    }),
    _
  );
  let v = [],
    R = [];
  for (let P = 0; P < a; P++)
    for (let L = 0; L < o; L++) {
      if (i[P * o + L] !== re.RUINS) continue;
      let T = L + 0.5,
        z = P + 0.5,
        C = r.at(T, z),
        H = h();
      if (H < 0.34) {
        R.push([
          T + h() - 0.5,
          C + 0.12,
          z + h() - 0.5,
          0.2 + h() * 0.35,
          0.18 + h() * 0.22,
          0.2 + h() * 0.5,
          h(),
          h() * 6.3,
          h(),
          0.5 + h() * 0.5,
        ]);
        continue;
      }
      let G = H > 0.93 ? 2.3 + h() * 1.2 : 0.3 + h() * h() * 1.5,
        U = H > 0.93 ? 0.55 : 0.9 - h() * 0.3;
      v.push([
        T + (h() - 0.5) * 0.25,
        C + G / 2 - 0.18,
        z + (h() - 0.5) * 0.25,
        U,
        G,
        U,
        (h() - 0.5) * 0.16,
        (h() - 0.5) * 0.35,
        (h() - 0.5) * 0.16,
        0.55 + h() * 0.6,
      ]);
    }
  let S = x({ color: 4932434, roughness: 0.93, metalness: 0.04, envMapIntensity: 0.2 });
  g(new Wn(1, 1, 1), S, v.concat(R));
  let E = [],
    V = [],
    M = [];
  for (let P of c.marks.filter((L) => L.kind === "L")) {
    let L = new Set(),
      T = [];
    for (let U = 0; U < 14 && !T.length; U++)
      for (let st = -U; st <= U; st++)
        for (let B = -U; B <= U; B++)
          p(P.x + B, P.z + st) === re.BRIDGE &&
            !T.length &&
            T.push([(P.x + B) | 0, (P.z + st) | 0]);
    let z = 1e9,
      C = -1e9,
      H = 1e9,
      G = -1e9;
    for (; T.length;) {
      let [U, st] = T.pop(),
        B = st * o + U;
      L.has(B) ||
        p(U, st) !== re.BRIDGE ||
        (L.add(B),
        (z = Math.min(z, U)),
        (C = Math.max(C, U + 1)),
        (H = Math.min(H, st)),
        (G = Math.max(G, st + 1)),
        T.push([U + 1, st], [U - 1, st], [U, st + 1], [U, st - 1]));
    }
    if (L.size)
      for (let U of [H + 0.25, G - 0.25]) {
        for (let st = z; st <= C; st += 2.6)
          E.push([st, r.at(st, U) + 0.7, U, 0.45, 1.6, 0.45, 0, 0, 0, 1]);
        for (let st = z; st < C; st += 2.6) {
          let B = Math.min(2.6, C - st);
          V.push([st + B / 2, r.at(st + B / 2, U) + 1.3, U, B, 0.2, 0.2, 0, 0, 0, 0.85]);
        }
        for (let st of [z, C]) M.push([st, r.at(st, U) + 1.75, U, 0.55, 0.35, 0.55, 0, 0.78, 0, 1]);
      }
  }
  let et = x({ color: 8223372, roughness: 0.55, metalness: 0.5 });
  (g(new Wn(1, 1, 1), et, E.concat(V)), g(new Wn(1, 1, 1), new Qe({ color: 16756800 }), M));
  let Y = o >> 1,
    j = a >> 1,
    K = new Uint8Array(Y * j * 4),
    Q = [],
    ot = [],
    tt = 150,
    N = (P) => (P === re.LAVA ? 1 : P === re.ACID || P === re.DEEP ? 2 : 0);
  for (let P = 3; P < K.length; P += 4) K[P] = 255;
  for (let P = 0; P < a; P++)
    for (let L = 0; L < o; L++) {
      let T = N(i[P * o + L]);
      T && (K[((P >> 1) * Y + (L >> 1)) * 4 + T - 1] = 255);
    }
  let X = new Ln(K, Y, j);
  ((X.magFilter = X.minFilter = Ve), (X.needsUpdate = !0));
  let J = new Je({
    uniforms: { mask: { value: X }, time: { value: 0 }, size: { value: new Et(o, a) } },
    vertexShader: US,
    fragmentShader: NS,
    transparent: !0,
    depthWrite: !1,
    blending: Fn,
    side: vn,
  });
  for (let P = 0; P < o; P += tt) {
    let L = [],
      T = [];
    for (let H = 0; H < a; H++)
      for (let G = P; G < Math.min(o, P + tt); G++) {
        let U = N(i[H * o + G]);
        U && G % 3 === 1 && H % 3 === 1 && (U === 1 ? Q : ot).push([G + 0.5, H + 0.5]);
        let st = !1;
        for (let ht = -1; ht <= 1 && !st; ht++)
          for (let at = -1; at <= 1; at++)
            if (
              G + at >= 0 &&
              H + ht >= 0 &&
              G + at < o &&
              H + ht < a &&
              N(i[(H + ht) * o + G + at])
            ) {
              st = !0;
              break;
            }
        if (!st) continue;
        let B = L.length / 3;
        for (let [ht, at] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ])
          L.push(G + ht, r.at(G + ht, H + at) + 0.22, H + at);
        T.push(B, B + 2, B + 1, B + 1, B + 2, B + 3);
      }
    if (!T.length) continue;
    let z = new se();
    (z.setAttribute("position", new Ft(L, 3)), z.setIndex(T), z.computeBoundingSphere());
    let C = new Jt(z, J);
    ((C.renderOrder = -3), l.add(C));
  }
  return {
    group: l,
    update(P, L, T, z) {
      if (((J.uniforms.time.value = T), !(L <= 0)))
        for (let [C, H] of [
          [Q, 0],
          [ot, 1],
        ]) {
          if (!C.length) continue;
          let G = L * C.length * (H ? 0.5 : 0.22);
          for (let U = 0; U < G; U++) {
            let [st, B] = C[(Us() * C.length) | 0];
            if (!z(st, B, 3)) continue;
            let ht = r.at(st, B) + 0.5,
              at = st + Us() * 2 - 1,
              gt = B + Us() * 2 - 1;
            H
              ? (P.light.emit({
                  x: at,
                  y: ht,
                  z: gt,
                  s0: 0.3,
                  s1: 0.9 + Us() * 0.8,
                  life: 0.5 + Us() * 0.5,
                  r: 0.4,
                  gc: 2.2,
                  b: 0.7,
                  vy: 0.6,
                }),
                Us() < 0.05 && P.puff(at, ht + 1, gt, 1.6, 5, 2.4, 0.42, 0.2, 0.5, 2.2, 0))
              : P.light.emit({
                  x: at,
                  y: ht,
                  z: gt,
                  s0: 0.5 + Us() * 0.8,
                  s1: 0.1,
                  life: 0.8 + Us(),
                  r: 4,
                  gc: 1.4,
                  b: 0.2,
                  vx: Us() - 0.5,
                  vy: 3 + Us() * 6,
                  vz: Us() - 0.5,
                  g: 4,
                });
          }
        }
    },
  };
}
var ia = (s, t, e) => (s < t ? t : s > e ? e : s);
function My(s = 512) {
  let t = 7,
    e = () => (t = (t * 16807) % 2147483647) / 2147483647,
    n = (u) => {
      let h = new Float32Array(u * u);
      for (let p = 0; p < h.length; p++) h[p] = e();
      return h;
    },
    i = [
      [8, 0.5],
      [16, 0.25],
      [32, 0.15],
      [96, 0.1],
    ].map(([u, h]) => [u, h, n(u)]),
    r = (u, h, p, d) => {
      let f = p * u,
        x = d * u,
        g = f | 0,
        m = x | 0,
        y = f - g,
        b = x - m;
      ((y = y * y * (3 - 2 * y)), (b = b * b * (3 - 2 * b)));
      let w = (g + 1) % u,
        k = (m + 1) % u;
      return (
        (h[m * u + g] * (1 - y) + h[m * u + w] * y) * (1 - b) +
        (h[k * u + g] * (1 - y) + h[k * u + w] * y) * b
      );
    },
    o = 12,
    a = [];
  for (let u = 0; u < o; u++)
    for (let h = 0; h < o; h++) a.push([(h + 0.1 + e() * 0.8) / o, (u + 0.1 + e() * 0.8) / o, e()]);
  let c = new Uint8Array(s * s * 4);
  for (let u = 0; u < s; u++)
    for (let h = 0; h < s; h++) {
      let p = h / s,
        d = u / s,
        f = (u * s + h) * 4,
        x = 0;
      for (let [k, _, v] of i) x += _ * r(k, v, p, d);
      let g = (p * o) | 0,
        m = (d * o) | 0,
        y = 9,
        b = 9,
        w = 0;
      for (let k = -1; k <= 1; k++)
        for (let _ = -1; _ <= 1; _++) {
          let v = a[((m + k + o) % o) * o + ((g + _ + o) % o)],
            R = v[0] - p,
            S = v[1] - d;
          ((R -= Math.round(R)), (S -= Math.round(S)));
          let E = R * R + S * S;
          E < y ? ((b = y), (y = E), (w = v[2])) : E < b && (b = E);
        }
      ((c[f] = ia(x * 255, 0, 255)),
        (c[f + 1] = w * 255),
        (c[f + 2] = ia((Math.sqrt(b) - Math.sqrt(y)) * o * 255, 0, 255)),
        (c[f + 3] = 128));
    }
  for (let u = 0; u < 2600; u++) {
    let h = e() * s,
      p = e() * s,
      d = 1 + e() * e() * 4.5,
      f = e() < 0.62 ? 20 : 235;
    for (let x = -6; x <= 6; x++)
      for (let g = -6; g <= 6; g++)
        g * g + x * x <= d * d &&
          (c[((((p + x + s) | 0) % s) * s + (((h + g + s) | 0) % s)) * 4 + 3] = f);
  }
  let l = new Ln(c, s, s);
  return (
    (l.wrapS = l.wrapT = mr),
    (l.magFilter = Ve),
    (l.minFilter = is),
    (l.generateMipmaps = !0),
    (l.anisotropy = 4),
    (l.needsUpdate = !0),
    l
  );
}
var BS = `attribute vec3 color; varying vec3 vW; varying vec3 vCol;
void main(){ vCol = color; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`;
var FS = `precision highp float;
uniform float tactical30; uniform sampler2D codes, road, noise; uniform vec2 mapSize; uniform int foldW; varying vec3 vW; varying vec3 vCol;
vec2 gx, gy;
vec4 tex(vec2 p, float s){ return textureGrad(noise, p / s, gx / s, gy / s); }
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 ground(vec2 p, vec4 a, vec4 b){
  vec3 c = mix(vec3(0.165, 0.18, 0.285), vec3(0.245, 0.245, 0.385), smoothstep(0.3, 0.72, a.r));
  float east = smoothstep(650.0, 1500.0, p.x + (a.r - 0.5) * 220.0);
  c = mix(c, c * vec3(1.2, 0.82, 1.08), east);
  c *= 0.84 + 0.34 * b.r;
  c *= b.a < 0.3 ? 0.6 : b.a > 0.72 ? 1.3 : 1.0;
  return c;
}
vec3 material(int k, vec2 p, vec4 a, vec4 b){
  if (k == 2) { vec4 v = tex(p + vec2(31.0 + vW.y * 2.3, 7.0 + vW.y * 3.1), 30.0); vec3 c = mix(vec3(0.235, 0.245, 0.36), vec3(0.345, 0.345, 0.47), v.g) * (0.8 + 0.4 * b.r);
    return c * (0.66 + 0.34 * smoothstep(0.0, 0.12, v.b)) * (0.93 + 0.14 * smoothstep(0.3, 0.7, fract(vW.y * 0.21 + a.r * 2.0))); }
  if (k == 3) { float pud = smoothstep(0.52, 0.6, tex(p, 21.0).r); vec3 c = mix(vec3(0.285, 0.23, 0.215), vec3(0.165, 0.135, 0.145), pud) * (0.8 + 0.4 * b.r); return c + pud * smoothstep(0.66, 0.8, tex(p, 5.0).r) * vec3(0.16, 0.14, 0.12); }
  if (k == 4) { vec4 v = tex(p, 17.0); vec3 c = mix(vec3(0.21, 0.14, 0.31), vec3(0.32, 0.2, 0.46), v.g) * (0.8 + 0.4 * b.r); return b.a > 0.72 ? vec3(0.66, 0.4, 0.93) : c * (0.7 + 0.3 * smoothstep(0.0, 0.1, v.b)); }
  if (k == 5) { vec4 v = tex(p + (a.r - 0.5) * 9.0, 19.0); float crack = 1.0 - smoothstep(0.03, 0.2, v.b); return mix(mix(vec3(0.2, 0.07, 0.06), vec3(0.48, 0.14, 0.04), v.g * b.r), vec3(1.0, 0.62, 0.12), crack); }
  if (k == 6 || k == 11) { float band = sin(tex(p, 37.0).r * 38.0 + b.r * 4.0); vec3 c = mix(vec3(0.09, 0.32, 0.13), vec3(0.2, 0.55, 0.19), 0.5 + 0.5 * band); if (k == 11) c *= 0.5; return b.a > 0.72 ? c * 1.6 : c; }
  if (k == 7) { vec2 q = vec2(p.x / 4.2 + step(0.5, fract(p.y / 6.4)) * 0.5, p.y / 3.2); vec2 f = fract(q); float seam = step(0.07, f.x) * step(0.09, f.y); return vec3(0.45, 0.41, 0.37) * (0.55 + 0.45 * seam) * (0.8 + 0.4 * b.r) * (0.9 + 0.2 * fract(sin(dot(floor(q), vec2(12.9, 78.2))) * 437.5)); }
  if (k == 8 || k == 9) { vec4 v = tex(p, 26.0); vec3 c = mix(vec3(0.3, 0.3, 0.4), vec3(0.4, 0.38, 0.43), v.g * 0.7) * (0.85 + 0.3 * b.r) * (b.a < 0.3 ? 0.75 : 1.0);
    if (k == 9) c *= 0.93 + 0.1 * smoothstep(0.35, 0.65, abs(fract(vW.y * 0.85) - 0.5) * 2.0); return c * (0.86 + 0.14 * smoothstep(0.0, 0.09, v.b)); }
  if (k == 10) { vec2 f = fract(p / 5.0); float seam = step(0.06, f.x) * step(0.06, f.y); return vec3(0.27, 0.26, 0.33) * (0.66 + 0.34 * seam) * (0.8 + 0.4 * b.r) * (b.a < 0.3 ? 0.7 : 1.0); }
  if (k == 12) return ground(p, a, b) * (0.55 + 0.25 * smoothstep(0.35, 0.65, tex(p, 29.0).r));   // đất cháy xém quanh xác tàu
  return ground(p, a, b);
}
int codeAt(ivec2 i){ i = clamp(i, ivec2(0), ivec2(mapSize) - 1); int k = i.x / foldW; return int(texelFetch(codes, ivec2(i.x - k * foldW, i.y + k * int(mapSize.y)), 0).r * 255.0 + 0.5); }
void main(){
  vec2 p = vW.xz; gx = dFdx(p); gy = dFdy(p);
  vec4 a = tex(p, 190.0), b = tex(p + vec2(17.0, 53.0), 46.0), w1 = tex(p, 23.0), w2 = tex(p + vec2(71.0, 13.0), 23.0);
  vec2 q = p + (vec2(w1.r, w2.r) - 0.5) * 3.4 - 0.5;       // bóp méo cho mép địa hình tự nhiên
  ivec2 i = ivec2(floor(q)); vec2 f = smoothstep(0.2, 0.8, fract(q));
  int c0 = codeAt(i), c1 = codeAt(i + ivec2(1, 0)), c2 = codeAt(i + ivec2(0, 1)), c3 = codeAt(i + ivec2(1, 1));
  if (c0 == 1) c0 = 0; if (c1 == 1) c1 = 0; if (c2 == 1) c2 = 0; if (c3 == 1) c3 = 0;
  vec4 w = vec4((1.0 - f.x) * (1.0 - f.y), f.x * (1.0 - f.y), (1.0 - f.x) * f.y, f.x * f.y);
  vec3 m0 = material(c0, p, a, b);
  vec3 m1 = c1 == c0 ? m0 : material(c1, p, a, b);
  vec3 m2 = c2 == c0 ? m0 : c2 == c1 ? m1 : material(c2, p, a, b);
  vec3 m3 = c3 == c0 ? m0 : c3 == c1 ? m1 : c3 == c2 ? m2 : material(c3, p, a, b);
  vec3 col = m0 * w.x + m1 * w.y + m2 * w.z + m3 * w.w;
  float cliff = dot(w, vec4(float(c0 == 2), float(c1 == 2), float(c2 == 2), float(c3 == 2)));
  float pit = dot(w, vec4(float(c0 == 5 || c0 == 6), float(c1 == 5 || c1 == 6), float(c2 == 5 || c2 == 6), float(c3 == 5 || c3 == 6)));
  float high = dot(w, vec4(float(c0 == 8), float(c1 == 8), float(c2 == 8), float(c3 == 8)));
  col *= 1.0 - 0.5 * max(0.0, 1.0 - abs(cliff - 0.45) * 3.0);                    // viền chân núi
  col *= 1.0 - 0.45 * max(0.0, 1.0 - abs(pit - 0.3) * 3.4);                      // bờ hồ, bờ dung nham
  col += max(0.0, 1.0 - abs(high - 0.5) * 3.0) * vec3(0.3, 0.25, 0.08);          // mép cao điểm
  float trail = texture(road, p / mapSize).r;
  if (c0 == 0 && trail > 0.02) col = mix(col, mix(vec3(0.33, 0.3, 0.33), vec3(0.4, 0.36, 0.37), b.r) * (b.a < 0.3 ? 0.75 : 1.0), smoothstep(0.1, 0.75, trail + (w1.r - 0.5) * 0.5) * 0.75);
  vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (n.y < 0.0) n = -n;
  float steep = 1.0 - smoothstep(0.34, 0.8, n.y);                       // vách dựng đứng
  if (steep > 0.01) {
    float wob = tex(p, 13.0).r * 2.4, lay = vW.y * 0.34 + wob;
    float band = 0.72 + 0.5 * fract(sin(floor(lay) * 91.7) * 437.5);    // mỗi tầng đá một sắc
    float seam = smoothstep(0.0, 0.16, fract(lay));
    float crack = smoothstep(0.02, 0.16, tex(vec2(p.x + p.y * 0.6, vW.y * 0.35), 15.0).b);
    vec3 rock = mix(vec3(0.27, 0.235, 0.3), vec3(0.42, 0.36, 0.38), b.r) * band * (0.55 + 0.45 * seam) * (0.6 + 0.4 * crack);
    col = mix(col, rock, steep);
  }
  float top = smoothstep(9.0, 11.5, vW.y) * smoothstep(0.86, 0.97, n.y);  // mặt bằng trên đỉnh
  col *= 1.0 + 0.1 * top;
  vec3 L = normalize(vec3(-0.6, 0.72, -0.34));
  float relief = clamp(1.0 + (dot(n, L) - L.y) * (0.35 + 1.25 * cliff), 0.42, 1.75);
  if(mapSize.x > 5000.0){
    float east30=p.x+(b.r-0.5)*35.0;
    vec3 tone30=mix(vec3(.87,1.08,1.11),vec3(1.09,.92,1.15),smoothstep(1750.,1850.,east30));
    tone30=mix(tone30,vec3(1.31,.94,.78),smoothstep(2650.,2750.,east30));
    tone30=mix(tone30,vec3(.82,1.18,.88),smoothstep(3550.,3650.,east30));
    tone30=mix(tone30,vec3(1.18,.85,1.09),smoothstep(4450.,4550.,east30));
    if(c0==0||c0==2||c0==4||c0==10) col*=tone30;
    col=mix(col,col*vec3(.87,1.04,1.15),steep);
    if(c0==3)col*=vec3(1.22,1.03,.83);
    if(c0==7)col+=vec3(.14,.105,.045);
    col+=top*vec3(.105,.067,.012);
    vec2 delta30=max(fwidth(p),vec2(.001));
    vec2 cell30=abs(fract(p/20.+.5)-.5)*20./delta30;
    float grid30=1.-smoothstep(.18,1.15,min(cell30.x,cell30.y));
    col+=tactical30*grid30*vec3(.05,.16,.19);
    col+=tactical30*top*vec3(.19,.12,.025);
  }
  gl_FragColor = vec4(lin(col) * relief * vCol * 1.08, 1.0);
  #include <colorspace_fragment>
}`;
function _y(s, t, e, n = 2700) {
  let i = Math.min(t, n),
    r = Math.ceil(t / i),
    o = new Uint8Array(i * e * r);
  for (let a = 0; a < e; a++)
    for (let c = 0; c < r; c++)
      o.set(s.subarray(a * t + c * i, a * t + Math.min(t, (c + 1) * i)), (c * e + a) * i);
  return { data: o, w: i, h: e * r };
}
/* lòng dung nham được vẽ sâu hơn độ cao mô phỏng (js/mat-dat.js, khoet): số âm ở trong lòng dung nham, 0 ở chỗ khác. Chỉ dùng khi vẽ. */
function vucHinh(x, z) {
  let D = window.__MAPD;
  return D && D.sau && datMoi(vt.data) ? D.sau(x, z) : 0;
}
/* bản đồ có dữ liệu mặt đất chi tiết: dải 5400 × 600 của chiến dịch và 20 bản đồ Thử thách (src/world/arena-maps.js) */
function datMoi(d) {
  return d.w === 5400 || !!d.tt;
}
function wy(s, t, e) {
  return datMoi(s) && window.__MAPD && window.__MAPD.ready
    ? window.__V36.ground(ii, s, t, e, () => Pr, () => GOC.on)
    : wyOld(s, t, e);
}
function wyOld(s, t, e) {
  let n = s.w,
    i = s.h,
    r = 100,
    o = r / 2,
    a = _y(t.code, n, i),
    c = new Ln(a.data, a.w, a.h, uf, Ti);
  ((c.unpackAlignment = 1), (c.needsUpdate = !0));
  let l = atob(s.road || ""),
    u = n / 4,
    h = i / 4,
    p = new Uint8Array(u * h * 4);
  for (let v = 0; v < u * h; v++) p[v * 4] = l.charCodeAt(v) || 0;
  let d = new Ln(p, u, h);
  ((d.magFilter = d.minFilter = Ve), (d.needsUpdate = !0));
  let f = new Je({
      uniforms: {
        tactical30: { value: 0 },
        codes: { value: c },
        road: { value: d },
        noise: { value: e },
        mapSize: { value: new Et(n, i) },
        foldW: { value: a.w },
      },
      vertexShader: BS,
      fragmentShader: FS,
    }),
    x = new te(),
    g = new Jt(new bi(n + 900, i + 700), new Qe({ color: 658455 }));
  ((g.rotation.x = -Math.PI / 2), g.position.set(n / 2, -8, i / 2), x.add(g));
  let m = [];
  for (let v = 0; v < i; v += r)
    for (let R = 0; R < n; R += r) m.push({ mesh: null, x0: R, z0: v, dirty: !0 });
  let y = (v) => {
      let R = new bi(r, r, o, o);
      (R.rotateX(-Math.PI / 2),
        R.translate(v.x0 + r / 2, 0, v.z0 + r / 2),
        R.deleteAttribute("uv"),
        R.deleteAttribute("normal"),
        R.setAttribute(
          "color",
          new ae(new Float32Array(R.attributes.position.count * 3).fill(1), 3)
        ),
        (v.mesh = new Jt(R, f)),
        x.add(v.mesh));
    },
    b = null,
    w = (v, R) => {
      let S = b.baseAt(v, R),
        E = 1;
      for (let M = 3; M <= 33; M += 2.5)
        if (b.baseAt(v - M * 0.87, R - M * 0.49) > S + M * 0.9 + 1.2) {
          E = 0.58;
          break;
        }
      let V = 0;
      for (let [M, et] of [
        [3, 0],
        [-3, 0],
        [0, 3],
        [0, -3],
        [2.2, 2.2],
        [-2.2, -2.2],
        [2.2, -2.2],
        [-2.2, 2.2],
      ])
        V = Math.max(V, b.baseAt(v + M, R + et) - S);
      return E * (1 - 0.34 * ia((V - 2.5) / 8, 0, 1));
    },
    k = (v, R, S, E, V) => {
      let M = v.mesh.geometry,
        et = M.attributes.position,
        Y = M.attributes.color;
      for (let j = E; j <= V; j++)
        for (let K = R; K <= S; K++) {
          let Q = j * (o + 1) + K,
            ot = v.x0 + K * 2,
            tt = v.z0 + j * 2,
            N = Im(b, ot, tt) * w(ot, tt);
          ((et.array[Q * 3 + 1] = b.at(ot, tt)),
            (Y.array[Q * 3] = N),
            (Y.array[Q * 3 + 1] = N),
            (Y.array[Q * 3 + 2] = N));
        }
      et.needsUpdate = Y.needsUpdate = !0;
    },
    _ = (v) => {
      (v.mesh || y(v),
        k(v, 0, o, 0, o),
        v.mesh.geometry.computeBoundingSphere(),
        (v.mesh.geometry.boundingSphere.radius += 30),
        (v.dirty = !1));
    };
  return {
    group: x,
    dispose() {
      for (let v of m) v.mesh?.geometry.dispose();
      (f.dispose(), c.dispose(), d.dispose(), g.geometry.dispose(), g.material.dispose());
    },
    reset(v, R) {
      ((b = v), c.image.data.set(_y(R.code, n, i).data), (c.needsUpdate = !0));
      for (let S of m) S.dirty = !0;
    },
    ensure(v, R, S, E) {
      f.uniforms.tactical30.value = Pr ? 1 : 0;
      let V = null;
      for (let M of m)
        if (M.dirty) {
          if (M.x0 + r < v || M.x0 > R || M.z0 + r < S || M.z0 > E) {
            !V && M.x0 + r > v - r && M.x0 < R + r && (V = M);
            continue;
          }
          _(M);
        }
      V && _(V);
    },
    refresh(v, R, S) {
      for (let E of m)
        E.dirty ||
          v + S < E.x0 ||
          v - S > E.x0 + r ||
          R + S < E.z0 ||
          R - S > E.z0 + r ||
          k(
            E,
            ia(Math.floor((v - S - E.x0) / 2), 0, o),
            ia(Math.ceil((v + S - E.x0) / 2), 0, o),
            ia(Math.floor((R - S - E.z0) / 2), 0, o),
            ia(Math.ceil((R + S - E.z0) / 2), 0, o)
          );
    },
  };
}
