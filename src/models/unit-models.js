/**
 * Dựng mô hình quân bạn và công trình bằng mã (khung xương, khớp).
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
function Em(s) {
  let { THREE: t, V: e, std: n, glowMat: i, add: r, grp: o, joint: a, rig: c } = s,
    l = Math.PI * 2,
    u = Math.sin,
    h = Math.cos,
    p = e(0, 1, 0),
    d = { flatShading: !0 },
    f = (j, K, Q, ot = 0.12, tt = 0.25) =>
      n(j, ot, tt, { emissive: K, emissiveIntensity: Q, ...d }),
    x = (j, K = 0.5) =>
      n(0, 0.3, 0, {
        emissive: j,
        emissiveIntensity: K,
        transparent: !0,
        depthWrite: !1,
        side: t.DoubleSide,
      }),
    g = {
      bone: n(11970958, 0.5, 0.3, d),
      bone2: n(8878956, 0.55, 0.4, d),
      rock: n(6446194, 0.62, 0.3, d),
      dark: n(4406610, 0.6, 0.35, d),
      flesh: n(5386346, 0.5, 0.25, d),
      black: n(460043, 0.15, 0.7, d),
      moss: n(5134892, 0.9, 0.05, d),
      vio: f(9062624, 3804816, 0.55),
      vio2: f(11044070, 4530330, 0.5),
      vioHi: i(11034879, 1.5),
      amb: f(16756782, 10637824, 0.85),
      ambHi: i(16757794, 1.5),
      mir: f(13363455, 2780816, 0.6, 0.05, 0.85),
      mir2: f(8837352, 1339530, 0.7, 0.08, 0.6),
      blue: f(4167904, 539280, 0.6),
      blueHi: i(7000831, 1.9),
      lava: i(16734730, 1.25),
      lime: i(11206434, 1.5),
      limeC: f(9429020, 4685824, 1),
      orangeC: f(16747554, 11026432, 1),
      red: i(16726618, 1.7),
    },
    m = (j, K) => {
      let Q = Math.sin(j * 127.1 + K * 311.7) * 43758.5453;
      return Q - Math.floor(Q);
    },
    y = (j, K, Q) => r(j, new Qo(K), Q);
  function b(j, K, Q, ot, tt, N, X = e(1, 0, 0), J = 0.3) {
    let P = Q.clone().sub(K),
      L = P.length();
    P.normalize();
    let T = X.clone().addScaledVector(P, -X.dot(P));
    (T.lengthSq() < 1e-4 && T.set(0, 0, 1).addScaledVector(P, -P.z), T.normalize());
    let z = P.clone().cross(T),
      C = K.clone().addScaledVector(P, L * J);
    return y(
      j,
      [
        K,
        Q,
        C.clone().addScaledVector(T, ot / 2),
        C.clone().addScaledVector(T, -ot / 2),
        C.clone().addScaledVector(z, tt / 2),
        C.clone().addScaledVector(z, -tt / 2),
        K.clone().addScaledVector(T, ot * 0.22),
        K.clone().addScaledVector(T, -ot * 0.22),
      ],
      N
    );
  }
  function w(j, K, Q, ot, tt, N, X = 1, J = 16, P = 0.28) {
    let L = [];
    for (let T = 0; T < J; T++) {
      let z = 1 - (2 * (T + 0.5)) / J,
        C = Math.sqrt(1 - z * z),
        H = T * 2.39996 + X,
        G = 1 + (m(T, X) - 0.5) * 2 * P;
      L.push(e(K.x + h(H) * C * Q * G, K.y + z * ot * G, K.z + u(H) * C * tt * G));
    }
    return y(j, L, N);
  }
  function k(j, K, Q, ot, tt, N, X = 5) {
    let J = Q.clone().sub(K),
      P = r(j, new t.CylinderGeometry(tt, ot, J.length(), X), N, K.clone().addScaledVector(J, 0.5));
    return (P.quaternion.setFromUnitVectors(p, J.normalize()), P);
  }
  function _(j, K, Q, ot, tt = 5, N) {
    for (let X = 0; X + 1 < K.length; X++) k(j, K[X], K[X + 1], Q[X], Q[X + 1], ot, tt);
    if (N)
      for (let X = 1; X + 1 < K.length; X++)
        w(j, K[X], Q[X] * 1.25, Q[X] * 1.25, Q[X] * 1.25, N, X + 3, 10);
  }
  function v(j, K, Q, ot, tt, N = 8, X = 5) {
    let J = new t.CatmullRomCurve3(K),
      P = J.getPoints(N);
    for (let L = 0; L < N; L++)
      k(j, P[L], P[L + 1], Q + ((ot - Q) * L) / N, Q + ((ot - Q) * (L + 1)) / N, tt, X);
    return J;
  }
  function R(j, K, Q, ot, tt, N = g.bone, X = 3, J = 0.5, P = 0.6) {
    let L = Q.clone().normalize();
    for (let T = 0; T < X; T++) {
      let z = (T - (X - 1) / 2) * J,
        C = L.clone().applyAxisAngle(p, z),
        H = K.clone().addScaledVector(C, ot * 0.6),
        G = H.clone().addScaledVector(C, ot * 0.4);
      ((H.y += ot * 0.12),
        (G.y -= ot * P * 0.55),
        k(j, K, H, tt, tt * 0.7, N, 5),
        k(j, H, G, tt * 0.7, 0.006, N, 4));
    }
  }
  function S(j, K, Q, ot, tt, N, X, J = g.lava, P = 0.055, L = 4) {
    let T = (z, C) =>
      e(K.x + h(C) * h(z) * Q * 1.03, K.y + u(C) * ot * 1.03, K.z + h(C) * u(z) * tt * 1.03);
    for (let z = 0; z < N; z++) {
      let C = m(z, X) * l,
        H = (m(z + 9, X) - 0.3) * 1.7,
        G = T(C, H);
      for (let U = 0; U < L; U++) {
        ((C += (m(z * 7 + U, X + 1) - 0.5) * 0.9), (H += (m(z * 5 + U, X + 2) - 0.55) * 0.7));
        let st = T(C, H);
        ((k(j, G, st, P * (1 - (U / L) * 0.5), P * (1 - ((U + 1) / L) * 0.5), J, 3).castShadow =
          !1),
          (G = st));
      }
    }
  }
  function E(j, K, Q, ot, tt, N, X = 4, J = 0.55, P = 1) {
    let L = Q.clone().normalize();
    for (let T = 0; T < X; T++) {
      let z = T
          ? L.clone()
              .add(e((m(T, P) - 0.5) * J * 2, (m(T + 3, P) - 0.5) * J, (m(T + 7, P) - 0.5) * J * 2))
              .normalize()
          : L,
        C = ot * (T ? 0.5 + m(T + 11, P) * 0.35 : 1),
        H = K.clone().addScaledVector(z, -C * 0.1),
        G = H.clone().addScaledVector(z, C * 0.72),
        U = H.clone().addScaledVector(z, C);
      (k(j, H, G, tt * (T ? 0.7 : 1) * 0.72, tt * (T ? 0.7 : 1), N, 5),
        k(j, G, U, tt * (T ? 0.7 : 1), 0.004, N, 5));
    }
  }
  let V = () => new t.Group(),
    M = (j) => ((j.userData.free = !0), j);
  function et(j, K) {
    (j.apply("idle", 0), j.root.updateMatrixWorld(!0));
    let Q = new t.Box3(),
      ot = new t.Box3();
    j.root.traverse((N) => {
      !N.isMesh ||
        N.material.transparent ||
        N.userData.free ||
        (N.geometry.computeBoundingBox(),
        Q.union(ot.copy(N.geometry.boundingBox).applyMatrix4(N.matrixWorld)));
    });
    let tt = Q.getSize(e());
    return ((j.scale = K / Math.max(tt.x, tt.y, tt.z)), j.reset(), j);
  }
  return {
    THREE: t,
    V: e,
    P: (j, K, Q) => e(j, K, Q),
    T: g,
    G: V,
    TAU: l,
    S: u,
    C: h,
    up: p,
    add: r,
    grp: o,
    joint: a,
    rig: c,
    glass: x,
    gem_: f,
    glowMat: i,
    std: n,
    hull: y,
    hash: m,
    blade: b,
    gem: w,
    tp: k,
    chain: _,
    tube: v,
    claws: R,
    cracks: S,
    cluster: E,
    fit: et,
    unmeasured: M,
  };
}
var oS = 16.4;
var Js = oS * 2;
var Fx = 40;
var Tm = Js * 3;
var Ox = 50;
function Hx(s) {
  let {
      V: t,
      P: e,
      T: n,
      G: i,
      TAU: r,
      S: o,
      C: a,
      up: c,
      add: l,
      grp: u,
      joint: h,
      rig: p,
      glass: d,
      blade: f,
      gem: x,
      tp: g,
      chain: m,
      tube: y,
      claws: b,
      cracks: w,
      cluster: k,
      fit: _,
      unmeasured: v,
      hash: R,
      THREE: S,
    } = s,
    E = (K, Q, ot, tt, N) => {
      (x(K, Q, ot * 0.66, ot * 0.66, ot * 0.66, tt, Math.round(ot * 31) + 3, 14, 0.34),
        l(K, new S.SphereGeometry(ot, 14, 10), d(N, 0.34), Q));
    },
    V = (K, Q, ot, tt, N, X) => {
      let J = Q,
        P = 6;
      for (let L = 1; L <= P; L++) {
        let T = Q.clone().lerp(ot, L / P);
        (L < P &&
          T.add(e((R(L, tt) - 0.5) * 0.6, (R(L + 3, tt) - 0.5) * 0.6, (R(L + 6, tt) - 0.5) * 0.6)),
          v(g(K, J, T, X, X * 0.7, N, 3)),
          (J = T));
      }
    };
  function M() {
    let K = i(),
      Q = h(K, "body", e(0, 3.9, 0)),
      ot = h(Q, "brain", e(0, 4.4, 0)),
      tt = h(Q, "cage", e(0, 3.1, 0)),
      N = h(Q, "core", e(0, 2.5, 0)),
      X = h(Q, "za", e(0, 4.3, 0)),
      J = h(Q, "zb", e(0, 4.3, 0));
    for (let P of [1, -1]) {
      let L = e(P * 1.02, 4.5, -0.05);
      x(ot, L, 1.12, 1.12, 1.4, n.blue, 200 + P, 46, 0.14);
      for (let T = 0; T < 9; T++) {
        let z = 0.85 - T * 0.19,
          C = T * 2.39996,
          H = Math.sqrt(1 - z * z);
        x(
          ot,
          e(L.x + P * Math.abs(a(C)) * H * 0.9, L.y + z * 0.95, L.z + o(C) * H * 1.15),
          0.52,
          0.42,
          0.55,
          T % 3 ? n.blue : n.mir2,
          220 + T + P * 20,
          12,
          0.2
        );
      }
      (l(ot, new S.SphereGeometry(1, 16, 12), d(2788607, 0.22), L).scale.set(1.45, 1.4, 1.72),
        w(ot, L, 1.12, 1.12, 1.4, 9, 240 + P, n.blueHi, 0.034, 5));
    }
    y(
      ot,
      [e(0, 3.6, 0.9), e(0, 4.5, 1.35), e(0, 5.55, 0.5), e(0, 5.6, -0.6)],
      0.11,
      0.04,
      n.blueHi,
      9,
      4
    );
    for (let P = 0; P < 10; P++) {
      let L = (P * r) / 10 + 0.31,
        T = P % 2 ? 1 : 0.8,
        z = (C, H) => e(o(L) * C, H, a(L) * C * 0.8);
      (m(
        tt,
        [
          z(0.25, 2.75),
          z(1.2, 2.95),
          z(2.1 * T + 0.2, 3.45),
          z(2.35 * T + 0.15, 4.25 * T + 0.5),
          z(1.95 * T + 0.1, 4.9 * T + 0.3),
        ],
        [0.2, 0.16, 0.12, 0.08, 0.006],
        P % 2 ? n.bone2 : n.bone,
        5
      ),
        f(tt, z(1.3, 3), z(1.85, 2.45), 0.26, 0.16, n.bone2, e(a(L), 0, -o(L)), 0.25));
    }
    (x(N, e(0, 3, 0), 0.55, 0.42, 0.5, n.dark, 250, 16),
      f(N, e(0, 3.15, 0.25), e(0, 1.45, 0.12), 0.85, 0.55, n.vio, e(1, 0, 0), 0.32),
      f(N, e(0, 2.95, 0.55), e(0, 1.75, 0.42), 0.28, 0.14, n.vioHi, e(1, 0, 0), 0.4));
    for (let P = 0; P < 10; P++) {
      let L = (P * r) / 10,
        T = (z, C) => e(o(L) * z, C, a(L) * z * 0.8);
      m(
        tt,
        [T(0.35, 2.55), T(1, 3.35), T(1.55, 3.3), T(1.85, 3.9)],
        [0.11, 0.08, 0.05, 0.004],
        P % 2 ? n.bone : n.bone2,
        4
      );
    }
    for (let P of [1, -1])
      (m(
        N,
        [e(P * 0.3, 3, 0.1), e(P * 0.9, 2.45, 0.2), e(P * 0.62, 1.75, 0.15), e(P * 0.18, 1.4, 0.1)],
        [0.18, 0.13, 0.08, 0.006],
        n.bone,
        5
      ),
        f(N, e(P * 0.2, 1.55, 0.15), e(P * 0.85, 1.05, 0.2), 0.24, 0.14, n.bone, e(0, 0, 1), 0.3),
        l(N, new S.OctahedronGeometry(0.09), n.vioHi, e(P * 0.2, 3.15, 0.55)));
    (f(N, e(0, 1.65, 0.1), e(0, 0.1, 0), 0.5, 0.3, n.bone, e(1, 0, 0), 0.28),
      k(N, e(0, 2.7, -0.3), e(0, -1, -0.3), 1, 0.16, n.vio, 4, 0.7, 260));
    for (let P = 0; P < 12; P++) {
      let L = (P * r) / 12,
        T = 4.3 + (R(P, 7) - 0.5) * 1.8;
      (V(
        P % 2 ? X : J,
        e(o(L) * 2.2, T, a(L) * 1.5),
        e(o(L) * (3.4 + R(P, 8)), T + (R(P, 9) - 0.6) * 2.2, a(L) * 2.4),
        270 + P,
        n.blueHi,
        0.03
      ),
        V(
          P % 2 ? X : J,
          e(o(L) * 3, T - 0.4, a(L) * 2),
          e(o(L + 0.45) * 3.3, T - 1.4, a(L + 0.45) * 2.3),
          290 + P,
          n.blueHi,
          0.018
        ));
    }
    return _(
      p(
        K,
        (P, L, T) => {
          let z = T * r,
            C = Math.floor(T * 8);
          if (
            ((P.body.position.y += 0.2 * o(z)),
            (P.core.rotation.y = 0.4 * o(z)),
            P.cage.scale.set(1 + 0.03 * o(z * 2), 1, 1 + 0.03 * o(z * 2)),
            P.brain.scale.setScalar(1 + 0.025 * o(z * 2)),
            P.za.scale.setScalar(C % 2 ? 1 : 0.01),
            P.zb.scale.setScalar(C % 3 ? 0.01 : 1),
            L === "walk" && (P.body.rotation.x = 0.08),
            L === "attack")
          ) {
            let H = o(T * Math.PI);
            (P.brain.scale.setScalar(1 + 0.2 * H),
              P.cage.scale.set(1 + 0.22 * H, 1, 1 + 0.22 * H),
              P.za.scale.setScalar(1 + 0.7 * H),
              P.zb.scale.setScalar(1 + 0.5 * H),
              (P.core.rotation.y = T * r),
              (P.body.position.y += 0.4 * H));
          }
        },
        { idle: 24, walk: 24, attack: 18 },
        1
      ),
      Js
    );
  }
  function et() {
    let K = i(),
      Q = h(K, "body", e(0, 1.7, 0)),
      ot = h(Q, "head", e(0, 1.8, 1.4)),
      tt = h(Q, "sacs", e(0, 2.5, -0.8)),
      N = h(Q, "tubes", e(0, 2.3, 0)),
      X = h(Q, "f1", e(-1.2, 2.6, -0.8)),
      J = h(Q, "f2", e(1.2, 2.6, -0.8)),
      P = [];
    for (let L = 0; L < 8; L++) {
      let T = L % 2 ? -1 : 1,
        z = L >> 1,
        C = 1.25 - z * 0.85,
        H = "leg" + L;
      P.push(H);
      let G = e(T * 1.05, 1.65, C),
        U = e(T * 2.35, 2.05 - (z % 2) * 0.2, C * 1.45),
        st = e(T * 2.75, 0.9, C * 1.7),
        B = e(T * 2.9, 0.02, C * 1.8),
        ht = h(K, H, G);
      (g(ht, G, U, 0.26, 0.2, n.dark, 6),
        x(ht, U, 0.3, 0.3, 0.3, n.rock, 300 + L),
        g(ht, U, st, 0.2, 0.16, n.rock, 6),
        f(
          ht,
          U.clone().add(e(0, 0.25, 0)),
          st.clone().add(e(T * 0.12, -0.2, 0)),
          0.85,
          0.52,
          n.bone,
          e(0, 0, 1),
          0.4
        ),
        f(ht, st.clone().add(e(0, 0.15, 0)), B, 0.55, 0.38, n.bone, e(0, 0, 1), 0.25),
        z < 2 &&
          l(ht, new S.OctahedronGeometry(0.14), n.vio, st.clone().add(e(T * 0.2, 0.25, 0.1))));
    }
    (x(Q, e(0, 1.75, -0.15), 1.55, 0.75, 1.75, n.dark, 310, 40, 0.22),
      w(Q, e(0, 1.75, -0.15), 1.5, 0.72, 1.68, 8, 311, n.lava, 0.05));
    for (let L = 0; L < 12; L++) {
      let T = (L * r) / 12,
        z = e(o(T), 0, a(T));
      f(
        Q,
        e(z.x * 1.15, 2, z.z * 1.35 - 0.15),
        e(z.x * 2.05, 2.15 + (L % 2) * 0.4, z.z * 2.25 - 0.15),
        0.65,
        0.22,
        L % 3 ? n.rock : n.bone2,
        e(a(T), 0, -o(T)),
        0.3
      );
    }
    (x(ot, e(0, 1.85, 1.85), 0.72, 0.5, 0.65, n.rock, 320, 18),
      f(ot, e(0, 2.2, 1.6), e(0, 1.55, 2.95), 1.1, 0.42, n.bone2, e(1, 0, 0), 0.3),
      f(ot, e(0, 1.45, 1.7), e(0, 1, 2.65), 0.75, 0.24, n.dark, e(1, 0, 0), 0.35));
    for (let L of [1, -1]) {
      (l(ot, new S.OctahedronGeometry(0.13), n.red, e(L * 0.36, 2.15, 2.35)),
        m(
          ot,
          [e(L * 0.45, 2.3, 1.85), e(L * 1.05, 3.1, 1.75), e(L * 1, 3.95, 1.2)],
          [0.2, 0.12, 0.006],
          n.bone,
          5
        ),
        m(
          ot,
          [e(L * 0.5, 1.75, 2.05), e(L * 1.1, 1.9, 2.6), e(L * 0.95, 2.35, 3)],
          [0.13, 0.08, 0.004],
          n.bone,
          5
        ));
      for (let T = 0; T < 3; T++)
        g(
          ot,
          e(L * (0.36 - T * 0.07), 1.55, 2.2 + T * 0.25),
          e(L * (0.38 - T * 0.07), 1.22, 2.26 + T * 0.26),
          0.06,
          0.003,
          n.bone,
          4
        );
    }
    f(ot, e(0, 2.3, 1.7), e(0, 3.55, 2.05), 0.34, 0.22, n.bone, e(1, 0, 0), 0.25);
    for (let [L, T, z] of [
      [e(-0.85, 2.25, 0.2), e(-2.7, 3.7, 1.35), 0.48],
      [e(-0.45, 2.55, -0.35), e(-1.25, 4.8, 0.55), 0.46],
      [e(0.6, 2.45, -0.2), e(1.15, 4.4, 0.75), 0.34],
    ]) {
      let C = T.clone().sub(L).normalize(),
        H = new S.Quaternion().setFromUnitVectors(c, C);
      (g(N, L, T, z * 0.82, z, n.dark, 10),
        g(N, T, T.clone().addScaledVector(C, 0.34), z * 1.18, z * 1.18, n.bone2, 10));
      for (let G of [0.3, 0.62])
        l(
          N,
          new S.TorusGeometry(z * 1.05, 0.09, 5, 12),
          n.bone,
          L.clone().lerp(T, G)
        ).quaternion.setFromUnitVectors(e(0, 0, 1), C);
      l(
        N,
        new S.CylinderGeometry(z * 0.8, z * 0.8, 0.04, 12),
        n.lava,
        T.clone().addScaledVector(C, 0.36)
      ).quaternion.copy(H);
    }
    for (let [L, T, z, C] of [
      [1.15, 3, -0.55, 0.95],
      [0.05, 3.15, -1.3, 0.9],
      [-1.15, 2.85, -0.95, 0.72],
      [1.55, 2.55, 0.45, 0.55],
      [-0.35, 2.7, -2.15, 0.62],
      [0.95, 2.6, -1.85, 0.5],
    ]) {
      E(tt, e(L, T, z), C, n.orangeC, 16747546);
      for (let H = 0; H < 4; H++) {
        let G = (H * r) / 4 + L;
        m(
          tt,
          [
            e(L + o(G) * C * 0.7, T - C * 0.75, z + a(G) * C * 0.7),
            e(L + o(G) * C * 1.08, T, z + a(G) * C * 1.08),
            e(L + o(G) * C * 0.55, T + C * 0.72, z + a(G) * C * 0.55),
          ],
          [0.09, 0.05, 0.006],
          n.bone2,
          4
        );
      }
    }
    for (let [L, T, z, C, H] of [
      [X, -2.55, 4.55, -0.6, 0.45],
      [X, -1.55, 5.35, -1.5, 0.7],
      [X, -3.15, 3.25, 0.4, 0.34],
      [J, 2.15, 5.15, -0.9, 0.85],
      [J, 3.05, 3.7, -0.5, 0.45],
      [J, 1, 5.75, -1.6, 0.34],
    ]) {
      (E(L, e(T, z, C), H, n.orangeC, 16749584),
        y(
          L,
          [
            e(T * 0.4, 2.6, C * 0.7 - 0.3),
            e(T * 0.62, z * 0.72, C),
            e(T * 0.95, z - H * 1.8, C),
            e(T, z - H * 0.85, C),
          ],
          0.07,
          0.035,
          n.orangeC,
          9,
          3
        ));
      for (let G = 0; G < 3; G++)
        v(
          g(
            L,
            e(T + (G - 1) * H * 0.4, z - H * 0.8, C),
            e(T + (G - 1) * H * 0.5, z - H * 1.6 - G * 0.12, C),
            0.03,
            0.003,
            n.ambHi,
            3
          )
        );
    }
    return (
      ot.scale.setScalar(1.3),
      ot.position.multiplyScalar(1.3),
      (ot.position.z += 0.25),
      _(
        p(
          K,
          (L, T, z) => {
            let C = z * r;
            if (
              ((L.f1.position.y += 0.16 * o(C)),
              (L.f2.position.y += 0.16 * o(C + 2)),
              (L.f1.rotation.z = 0.04 * o(C + 1)),
              (L.f2.rotation.z = -0.04 * o(C)),
              T === "walk")
            )
              (P.forEach((H, G) => {
                let U = C * 2 + ((G + (G >> 1)) % 2 ? Math.PI : 0);
                ((L[H].rotation.y = 0.16 * o(U)), (L[H].position.y += 0.2 * Math.max(0, a(U))));
              }),
                (L.body.position.y += 0.06 * o(C * 4)));
            else if (T === "attack") {
              let H = z < 0.55 ? z / 0.55 : 0,
                G = z >= 0.55 ? Math.max(0, 1 - (z - 0.55) / 0.35) : 0;
              (L.sacs.scale.setScalar(1 + 0.24 * H),
                (L.tubes.position.y -= 0.55 * G),
                (L.tubes.position.z -= 0.4 * G),
                (L.body.position.y += 0.2 * H - 0.35 * G),
                (L.head.rotation.x = -0.3 * H));
            } else
              (L.sacs.scale.setScalar(1 + 0.045 * o(C * 2)),
                (L.body.position.y += 0.04 * o(C)),
                (L.head.rotation.y = 0.18 * o(C)));
          },
          { idle: 16, walk: 24, attack: 18 },
          1
        ),
        Js
      )
    );
  }
  function Y() {
    let K = i(),
      Q = h(K, "body", e(0, 2.9, 0)),
      ot = h(Q, "neck", e(0, 3.1, 1.2)),
      tt = h(ot, "jaw", e(0, 2.85, 2.95)),
      N = h(ot, "fire", e(0, 2.75, 3.9)),
      X = h(Q, "tail", e(0, 2.9, -1.6)),
      J = [];
    ([
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ].forEach(([T, z], C) => {
      let H = "leg" + C,
        G = e(T * 0.62, 2.85, z * 1.05),
        U = e(T * 1.15, 1.95, z * (z > 0 ? 1 : 1.95)),
        st = e(T * 1.2, 0.75, z * (z > 0 ? 1.75 : 1.35)),
        B = e(T * 1.28, 0.14, z * (z > 0 ? 1.95 : 1.55)),
        ht = h(K, H, G);
      (J.push(H),
        x(ht, G, 0.34, 0.44, 0.36, n.rock, 400 + C),
        g(ht, G, U, 0.22, 0.13, n.dark, 6),
        g(ht, U, st, 0.13, 0.09, n.bone2, 5),
        g(ht, st, B, 0.1, 0.08, n.dark, 5),
        f(ht, G, U, 0.46, 0.24, n.rock, e(0, 0, 1), 0.35),
        f(
          ht,
          U.clone().add(e(T * 0.1, 0.4, -z * 0.15)),
          U.clone().lerp(st, 0.55),
          0.26,
          0.18,
          n.bone,
          e(0, 0, 1),
          0.3
        ),
        b(ht, B, e(T * 0.2, 0, 1), 0.55, 0.08, n.bone, 3, 0.65, 0.5));
    }),
      x(Q, e(0, 2.95, 0.15), 0.6, 0.62, 1.55, n.dark, 410, 34, 0.2),
      w(Q, e(0, 2.95, 0.15), 0.58, 0.6, 1.5, 7, 411, n.lava, 0.045));
    for (let T = 0; T < 6; T++) {
      let z = 1.4 - T * 0.5;
      for (let C of [1, -1])
        y(
          Q,
          [e(C * 0.1, 3.55, z), e(C * 0.72, 3.1, z - 0.12), e(C * 0.45, 2.35, z - 0.25)],
          0.09,
          0.03,
          n.bone2,
          5,
          4
        );
    }
    for (let T = 0; T < 5; T++)
      k(
        Q,
        e(0, 3.45, 1.35 - T * 0.3),
        e(T % 2 ? 0.35 : -0.35, 1, -0.45),
        T < 2 ? 0.95 : 0.6,
        0.12,
        n.vio2,
        3,
        0.4,
        420 + T
      );
    (E(Q, e(0, 4.3, -0.15), 1.05, n.limeC, 10285088),
      E(Q, e(0.15, 3.85, -1.65), 0.88, n.orangeC, 16747546),
      E(Q, e(-0.85, 3.75, -0.85), 0.52, n.limeC, 10285088));
    for (let [T, z] of [
      [e(0, 4.3, -0.15), 1.13],
      [e(0.15, 3.85, -1.65), 0.96],
    ]) {
      for (let C of [0, Math.PI / 2])
        l(Q, new S.TorusGeometry(z, 0.065, 5, 24), n.bone2, T).rotation.y = C + 0.5;
      for (let C = 0; C < 5; C++) {
        let H = (C * r) / 5;
        f(
          Q,
          T.clone().add(e(o(H) * z * 0.9, -z * 0.75, a(H) * z * 0.9)),
          T.clone().add(e(o(H) * z * 1.2, z * 0.1, a(H) * z * 1.2)),
          0.24,
          0.14,
          n.rock,
          e(a(H), 0, -o(H)),
          0.3
        );
      }
    }
    for (let T of [1, -1])
      (y(
        Q,
        [
          e(T * 0.35, 3.3, 0.9),
          e(T * 0.75, 4.9, 0.45),
          e(T * 0.55, 5.55, -0.55),
          e(T * 0.5, 4.6, -1.2),
        ],
        0.12,
        0.12,
        T > 0 ? n.bone2 : n.moss,
        12,
        5
      ),
        y(
          Q,
          [
            e(T * 0.4, 4.3, -1.35),
            e(T * 1.05, 4.75, -1.9),
            e(T * 0.85, 3.95, -2.7),
            e(T * 0.25, 3, -1.9),
          ],
          0.11,
          0.11,
          n.orangeC,
          12,
          5
        ));
    let P = [e(0, 3.15, 1.3), e(0, 3.55, 1.95), e(0, 3.55, 2.6), e(0, 3.1, 3.05)];
    y(ot, P, 0.4, 0.22, n.dark, 10, 7);
    let L = new S.CatmullRomCurve3(P);
    for (let T = 1; T < 9; T++) {
      let z = L.getPoint(T / 9);
      (f(
        ot,
        z.clone().add(e(0, 0.2, 0.1)),
        z.clone().add(e(0, 0.75 - T * 0.04, -0.3)),
        0.22,
        0.14,
        T % 2 ? n.vio : n.bone,
        e(1, 0, 0),
        0.25
      ),
        l(ot, new S.TorusGeometry(0.36 - T * 0.016, 0.05, 4, 10), n.bone2, z).lookAt(
          L.getPoint(T / 9 + 0.08)
        ));
    }
    (f(ot, e(0, 3.15, 2.75), e(0, 2.95, 4.25), 0.7, 0.46, n.rock, e(1, 0, 0), 0.28),
      f(tt, e(0, 2.82, 2.95), e(0, 2.4, 3.98), 0.46, 0.18, n.bone2, e(1, 0, 0), 0.35));
    for (let T of [1, -1]) {
      (l(ot, new S.OctahedronGeometry(0.09), n.lava, e(T * 0.25, 3.25, 3.25)),
        f(ot, e(T * 0.2, 3.3, 3), e(T * 0.7, 3.95, 2.2), 0.2, 0.12, n.bone, e(0, 0, 1), 0.25),
        f(ot, e(T * 0.1, 3.38, 3.05), e(T * 0.3, 4.2, 2.35), 0.18, 0.11, n.vio2, e(1, 0, 0), 0.25));
      for (let z = 0; z < 4; z++)
        (g(
          ot,
          e(T * (0.18 - z * 0.03), 2.95, 3.35 + z * 0.2),
          e(T * (0.2 - z * 0.03), 2.68, 3.4 + z * 0.2),
          0.045,
          0.002,
          n.bone,
          4
        ),
          g(
            tt,
            e(T * (0.15 - z * 0.025), 2.62, 3.3 + z * 0.18),
            e(T * (0.16 - z * 0.025), 2.85, 3.34 + z * 0.18),
            0.035,
            0.002,
            n.bone,
            4
          ));
    }
    (x(ot, e(0, 2.82, 3.7), 0.1, 0.08, 0.2, n.lime, 430, 8),
      [
        [10285088, 0, 0.95, 0.2],
        [16748576, 0.55, 1.6, 0.38],
        [16734736, 1.25, 2.3, 0.55],
      ].forEach(([T, z, C, H]) => {
        let G = e(0, 2.72, 3.95 + z),
          U = e(0, -0.32, 1).normalize();
        v(
          l(N, new S.ConeGeometry(H, C, 9, 1, !0), d(T, 1.25), G.clone().addScaledVector(U, C / 2))
        ).quaternion.setFromUnitVectors(c, U.clone().negate());
      }),
      m(
        X,
        [e(0, 2.95, -1.5), e(0, 2.55, -2.6), e(0, 2.7, -3.6), e(0, 3.25, -4.25)],
        [0.3, 0.18, 0.09, 0.004],
        n.dark,
        6
      ));
    for (let T = 0; T < 4; T++)
      f(
        X,
        e(0, 2.8 - (T < 3 ? T * 0.08 : 0), -2 - T * 0.5),
        e(0, 3.3 - T * 0.08, -2.35 - T * 0.5),
        0.18,
        0.1,
        n.vio,
        e(1, 0, 0),
        0.25
      );
    return _(
      p(
        K,
        (T, z, C) => {
          let H = C * r;
          (T.fire.scale.setScalar(0.01),
            (T.tail.rotation.y = 0.22 * o(H)),
            z === "walk"
              ? (J.forEach((G, U) => {
                  let st = H + (U === 1 || U === 2 ? Math.PI : 0);
                  ((T[G].rotation.x = 0.34 * o(st)),
                    (T[G].position.y += 0.26 * Math.max(0, a(st))));
                }),
                (T.neck.rotation.x = 0.08 * o(H * 2)),
                (T.body.position.y += 0.07 * Math.abs(a(H))))
              : z === "attack"
                ? ((T.neck.rotation.x = 0.2),
                  (T.neck.rotation.y = 0.42 * o(H)),
                  (T.jaw.rotation.x = 0.45),
                  T.fire.scale.set(
                    1 + 0.18 * o(H * 6),
                    1 + 0.18 * o(H * 6),
                    1 + 0.2 * o(H * 5 + 1)
                  ),
                  (T.body.position.z -= 0.15),
                  (T.body.position.y -= 0.1))
                : ((T.neck.rotation.y = 0.3 * o(H)),
                  (T.neck.rotation.x = 0.04 * o(H * 2)),
                  (T.jaw.rotation.x = 0.12 * Math.max(0, o(H * 2))),
                  (T.body.position.y += 0.03 * o(H)),
                  T.fire.scale.setScalar(o(H * 2) > 0.5 ? 0.3 : 0.01)));
        },
        { idle: 16, walk: 20, attack: 24 },
        1
      ),
      Js
    );
  }
  function j() {
    let K = i(),
      Q = h(K, "torso", e(0, 4.6, 0)),
      ot = h(Q, "head", e(0, 4.4, 2.6)),
      tt = [0, 1, 2].map((J) => h(Q, "smoke" + J, e(0, 7.6, 0))),
      N = [];
    for (let J = 0; J < 8; J++) {
      let P = J % 2 ? -1 : 1,
        L = J >> 1,
        T = 2.9 - L * 1.93,
        z = "leg" + J;
      N.push(z);
      let C = L === 0 || L === 3 ? 1.12 : 0.92,
        H = e(P * 1.95, 4.35, T * 0.9),
        G = e(P * 2.85 * C, 2.5, T * 1.08),
        U = e(P * 3.05 * C, 0.02, T * 1.18),
        st = h(K, z, H);
      (g(st, H, G, 0.92, 0.72, n.rock, 6),
        g(st, G, U, 0.66, 1.02, n.rock, 6),
        x(st, G, 0.92, 0.9, 0.92, n.rock, 510 + J, 16),
        x(st, e(U.x, 0.45, U.z), 1.05, 0.55, 1.05, n.dark, 515 + J, 14));
      for (let B = 0; B < 9; B++) {
        let ht = B / 8,
          at = ht < 0.5 ? H.clone().lerp(G, ht * 2) : G.clone().lerp(U, ht * 2 - 1),
          gt = B * 2.4 + J,
          ut = e(o(gt) * 0.7, 0, a(gt) * 0.7);
        (f(
          st,
          at
            .clone()
            .add(ut)
            .add(e(0, 0.45, 0)),
          at
            .clone()
            .add(ut)
            .add(e(0, -0.55, 0)),
          0.95,
          0.55,
          B % 2 ? n.bone2 : n.rock,
          e(a(gt), 0, -o(gt)),
          0.5
        ),
          B % 3 === 1 &&
            k(
              st,
              at.clone().add(ut.clone().multiplyScalar(1.35)),
              ut.clone().add(e(P * 0.3, 0.35, 0)),
              1.05,
              0.24,
              B % 2 ? n.vio : n.vio2,
              3,
              0.5,
              500 + J * 9 + B
            ));
      }
      w(st, G.clone().lerp(U, 0.4), 0.62, 0.8, 0.62, 3, 520 + J, n.lime, 0.06);
    }
    (x(Q, e(0, 4.75, 0), 2.75, 0.95, 4, n.rock, 530, 72, 0.18),
      x(Q, e(0, 5.55, -0.15), 2.3, 0.7, 3.35, n.dark, 531, 48, 0.22));
    for (let J = 0; J < 22; J++) {
      let P = (J * r) / 22,
        L = o(P) * 2.65,
        T = a(P) * 3.85;
      if (
        (f(
          Q,
          e(L * 0.8, 5.25, T * 0.8),
          e(L * 1.2, 5 + (J % 3) * 0.25, T * 1.18),
          1,
          0.5,
          J % 2 ? n.rock : n.bone2,
          e(a(P), 0, -o(P)),
          0.35
        ),
        x(Q, e(L * 0.85, 4.2, T * 0.85), 0.34, 0.3, 0.34, J % 3 ? n.limeC : n.dark, 540 + J, 10),
        J % 2)
      ) {
        let z = 0.7 + R(J, 5) * 1.25;
        (g(Q, e(L * 0.96, 4.35, T * 0.96), e(L * 0.96, 4.35 - z, T * 0.96), 0.12, 0.015, n.lime, 4),
          l(Q, new S.SphereGeometry(0.09, 6, 5), n.lime, e(L * 0.96, 4.35 - z, T * 0.96)));
      }
      J % 3 === 0 &&
        k(
          Q,
          e(L * 0.92, 5.45, T * 0.92),
          e(o(P) * 0.7, 1, a(P) * 0.7),
          1.15,
          0.22,
          J % 2 ? n.vio : n.vio2,
          4,
          0.55,
          560 + J
        );
    }
    for (let [J, P] of [
      [-2.45, 0.9],
      [2.45, -0.7],
      [-2.4, -1.9],
      [2.35, 1.9],
      [-2, 2.6],
      [1.9, -2.8],
      [0, -1.6],
      [0, 1.6],
    ]) {
      let L = e(J, 3.98, P);
      (x(Q, L, 0.55, 0.52, 0.55, n.limeC, Math.round(J * 7 + P * 3) + 600, 14),
        l(Q, new S.SphereGeometry(0.78, 12, 9), d(8441872, 0.34), L),
        (l(Q, new S.TorusGeometry(0.76, 0.1, 4, 14), n.rock, L).rotation.y =
          J > 0 ? Math.PI / 2 : -Math.PI / 2));
    }
    [
      [0, 6.05, 0.25, 2.6, 0.8],
      [-1.55, 5.85, 1.95, 2.1, 0.6],
      [1.65, 5.85, 1.2, 2.25, 0.66],
      [-1.45, 5.9, -1.45, 2.35, 0.68],
      [1.3, 5.9, -2.25, 1.95, 0.58],
      [-0.15, 5.75, 3, 1.55, 0.46],
      [0.1, 5.8, -3.05, 1.6, 0.46],
    ].forEach(([J, P, L, T, z], C) => {
      (g(Q, e(J, P - 0.3, L), e(J, P + T * 0.62, L), z * 1.25, z * 0.5, n.bone2, 7),
        g(Q, e(J, P + T * 0.62, L), e(J, P + T, L), z * 0.5, z * 0.82, n.rock, 7),
        (l(Q, new S.TorusGeometry(z * 0.82, 0.1, 5, 12), n.bone, e(J, P + T, L)).rotation.x =
          Math.PI / 2),
        l(Q, new S.CylinderGeometry(z * 0.66, z * 0.66, 0.05, 10), n.lime, e(J, P + T + 0.02, L)));
      for (let H = 0; H < 4; H++)
        for (let G = 0; G < 2; G++)
          v(
            x(
              tt[(C + H) % 3],
              e(
                J + H * 0.2 + (G ? 0.28 : -0.22) * z,
                P + T + 0.45 + H * 0.55 + G * 0.2,
                L - H * 0.28 + (G - 0.5) * 0.3
              ),
              z * (0.42 + H * 0.2),
              z * (0.36 + H * 0.17),
              z * (0.42 + H * 0.2),
              d(7111696, 0.3 - H * 0.055),
              700 + C * 11 + H * 3 + G,
              26,
              0.45
            )
          );
    });
    for (let J = 0; J < 8; J++) {
      let P = J * 2.39996,
        L = 0.7 + (J % 3) * 0.55;
      k(
        Q,
        e(o(P) * L, 6.05, a(P) * L * 1.3),
        e(o(P) * 0.4, 1, a(P) * 0.4),
        0.85,
        0.16,
        n.vio2,
        3,
        0.45,
        620 + J
      );
    }
    (x(ot, e(0, 4.35, 3.15), 0.95, 0.7, 0.8, n.dark, 640, 20),
      f(ot, e(0, 4.95, 2.8), e(0, 3.85, 4.35), 1.6, 0.55, n.rock, e(1, 0, 0), 0.3),
      K.scale.set(1.14, 0.86, 1.14));
    for (let J of [1, -1]) {
      (l(ot, new S.OctahedronGeometry(0.17), n.lime, e(J * 0.52, 4.55, 3.85)),
        f(ot, e(J * 0.65, 4.75, 3.2), e(J * 1.65, 5.6, 3), 0.42, 0.26, n.vio2, e(0, 0, 1), 0.25));
      for (let P = 0; P < 3; P++)
        g(
          ot,
          e(J * (0.45 - P * 0.1), 4, 3.5 + P * 0.25),
          e(J * (0.47 - P * 0.1), 3.45, 3.58 + P * 0.26),
          0.09,
          0.004,
          n.bone,
          4
        );
    }
    return _(
      p(
        K,
        (J, P, L) => {
          let T = L * r;
          for (let z = 0; z < 3; z++) {
            let C = J["smoke" + z],
              H = (L * (P === "attack" ? 2 : 1) + z / 3) % 1;
            ((C.position.y += H * 1.5),
              C.scale.setScalar(0.55 + o(H * Math.PI) * (P === "attack" ? 1 : 0.55)));
          }
          if (P === "walk")
            (N.forEach((z, C) => {
              let H = T + ((C + (C >> 1)) % 2 ? Math.PI : 0);
              ((J[z].rotation.x = 0.13 * o(H)), (J[z].position.y += 0.34 * Math.max(0, a(H))));
            }),
              (J.torso.position.y += 0.12 * Math.abs(a(T * 2)) - 0.05),
              (J.torso.rotation.z = 0.018 * o(T)),
              (J.head.rotation.y = 0.16 * o(T)));
          else if (P === "attack") {
            let z = L < 0.25 ? L / 0.25 : Math.max(0, 1 - (L - 0.25) / 0.7);
            ((J.torso.position.y -= 0.5 * z),
              (J.torso.rotation.x = -0.07 * z),
              (J.head.rotation.x = -0.35 * z));
          } else ((J.torso.position.y += 0.07 * o(T)), (J.head.rotation.y = 0.24 * o(T)));
        },
        { idle: 16, walk: 24, attack: 18 },
        1
      ),
      Fx
    );
  }
  return { s08: M, s09: et, s10: Y, s11: j };
}
function Gx(s) {
  let {
      V: t,
      P: e,
      T: n,
      G: i,
      TAU: r,
      S: o,
      C: a,
      up: c,
      add: l,
      grp: u,
      joint: h,
      rig: p,
      glass: d,
      blade: f,
      gem: x,
      tp: g,
      chain: m,
      tube: y,
      claws: b,
      cracks: w,
      cluster: k,
      fit: _,
      hash: v,
      THREE: R,
    } = s,
    S = (j) => (j < 0.6 ? j / 0.6 : Math.max(0, 1 - (j - 0.6) / 0.15)),
    E = (j, K, Q, ot, tt) => {
      let N = l(j, new R.OctahedronGeometry(1), tt, K);
      return (N.scale.set(Q, ot, Q), N);
    };
  function V() {
    let j = i(),
      K = h(j, "body", e(0, 2.9, 0)),
      Q = h(K, "armA", e(-0.45, 4.3, 0)),
      ot = h(K, "armB", e(-0.35, 3.7, 0)),
      tt = h(K, "shield", e(0.45, 4.1, 0)),
      N = h(K, "crown", e(0, 6.3, 0));
    for (let [z, C, H, G, U, st, B] of [
      [13, 3.05, 0.3, 2.25, 0.12, 0.62, 0],
      [11, 3.3, 0.32, 1.55, 0.75, 0.55, 0.28],
      [9, 3.45, 0.3, 0.95, 1.75, 0.45, 0.1],
    ])
      for (let ht = 0; ht < z; ht++) {
        let at = (ht * r) / z + B,
          gt = Math.max(0, a(at)),
          ut = 1 - gt * 0.45 + (v(ht, z) - 0.5) * 0.22,
          St = e(o(at) * H, C, a(at) * H),
          It = e(o(at) * G * ut, U + gt * 0.5, a(at) * G * ut * 0.8);
        (f(
          K,
          St,
          It,
          st,
          0.14,
          ht % 3 === 0 ? n.vio : ht % 3 === 1 ? n.bone : n.vio2,
          e(a(at), 0, -o(at)),
          0.55
        ),
          ht % 2 &&
            f(
              K,
              St.clone().add(e(o(at) * 0.12, 0.05, a(at) * 0.12)),
              It.clone()
                .lerp(St, 0.35)
                .add(e(o(at) * 0.18, 0.1, a(at) * 0.18)),
              st * 0.5,
              0.1,
              n.bone,
              e(a(at), 0, -o(at)),
              0.4
            ));
      }
    for (let z of [1, -1])
      (m(
        K,
        [e(z * 0.24, 2.9, 0), e(z * 0.36, 1.55, 0.28), e(z * 0.42, 0.55, 0.12)],
        [0.16, 0.12, 0.07],
        n.bone2,
        5,
        n.bone
      ),
        f(K, e(z * 0.42, 0.62, 0.12), e(z * 0.72, 0, 0.75), 0.34, 0.22, n.bone, e(1, 0, 0), 0.5));
    (x(K, e(0, 3.2, 0), 0.38, 0.34, 0.3, n.bone2, 3),
      g(K, e(0, 3.2, 0), e(0, 3.95, 0), 0.17, 0.3, n.flesh),
      x(K, e(0, 4.2, 0), 0.52, 0.46, 0.32, n.bone, 7, 18),
      E(K, e(0, 4.15, 0.36), 0.17, 0.34, n.vioHi));
    for (let z of [1, -1])
      (f(K, e(z * 0.3, 4.35, 0.05), e(z * 1.15, 5.15, -0.1), 0.42, 0.2, n.bone, e(0, 0, 1), 0.35),
        f(K, e(z * 0.35, 4.2, 0), e(z * 1.05, 4.45, -0.15), 0.32, 0.16, n.bone2, e(0, 0, 1), 0.35),
        f(K, e(z * 0.15, 3.95, 0.3), e(z * 0.52, 4.55, 0.16), 0.2, 0.08, n.bone, e(1, -1, 0), 0.5));
    (g(K, e(0, 4.55, 0), e(0, 4.95, 0.05), 0.1, 0.09, n.bone2),
      f(K, e(0, 5.55, 0), e(0, 4.75, 0.26), 0.44, 0.34, n.bone, e(1, 0, 0), 0.35));
    for (let z of [1, -1])
      (l(K, new R.OctahedronGeometry(0.055), n.vioHi, e(z * 0.1, 5.2, 0.2)),
        f(K, e(z * 0.16, 5.3, 0.05), e(z * 0.85, 5.75, -0.15), 0.16, 0.1, n.bone, e(0, 0, 1), 0.25),
        f(K, e(z * 0.08, 5.4, 0.02), e(z * 0.32, 5.95, -0.1), 0.1, 0.08, n.bone, e(0, 0, 1), 0.3));
    for (let z = 0; z < 12; z++) {
      let C = (z * r) / 12,
        H = (a(C) + 1) / 2,
        G = 0.22 + H * H * 0.48 + (z % 2 ? 0 : 0.08);
      E(
        N,
        e(o(C) * 1.05, 6.25 + G * 0.5, a(C) * 0.7),
        0.08 + H * 0.07,
        G * 0.7,
        z % 2 ? n.vio2 : n.vioHi
      );
      let U = ((z + 1) * r) / 12;
      g(
        N,
        e(o(C) * 1.05, 6.2, a(C) * 0.7),
        e(o(U) * 1.05, 6.2, a(U) * 0.7),
        0.025,
        0.025,
        n.vioHi,
        3
      );
    }
    let X = (z, C, H, G) => {
      (m(z, [C, H, G], [0.14, 0.1, 0.07], n.flesh, 5, n.bone),
        f(z, C.clone().lerp(H, 0.15), H, 0.3, 0.2, n.bone2, e(0, 0, 1), 0.5),
        f(z, H, H.clone().lerp(C, -0.35), 0.14, 0.1, n.vio, e(0, 0, 1), 0.3));
      let U = G.clone().sub(H).normalize();
      x(z, G, 0.12, 0.1, 0.1, n.bone2, 9, 8);
      for (let st = 0; st < 4; st++) {
        let B = U.clone()
            .add(e(0, (st - 1.5) * 0.42, (st % 2) * 0.25))
            .normalize(),
          ht = G.clone().addScaledVector(B, 0.34);
        (g(z, G, ht, 0.05, 0.034, n.bone2, 4),
          g(
            z,
            ht,
            ht.clone().addScaledVector(B.add(e(0, 0.45, 0)).normalize(), 0.3),
            0.034,
            0.004,
            n.bone,
            4
          ));
      }
    };
    (X(Q, e(-0.52, 4.35, 0), e(-1.45, 4.3, 0.1), e(-2.15, 5, 0.35)),
      X(ot, e(-0.42, 3.85, 0.05), e(-1.25, 3.2, 0.25), e(-1.95, 3.05, 0.6)),
      m(
        tt,
        [e(0.52, 4.3, 0), e(1.25, 3.55, 0.25), e(1.75, 3.6, 0.6)],
        [0.14, 0.1, 0.07],
        n.flesh,
        5,
        n.bone
      ));
    let J = e(2.3, 3.75, 0.75),
      P = 0.85,
      L = 2.15,
      T = (z) => {
        let C = (z * r) / 14,
          H = 1 + (z % 2 ? 0.05 : -0.03);
        return e(J.x + o(C) * P * H, J.y + a(C) * L * H, J.z - 0.12 * Math.abs(o(C)));
      };
    for (let z = 0; z < 14; z++) {
      let C = T(z),
        H = T(z + 1);
      (s.hull(
        tt,
        [C, H, J.clone().add(e(0, 0, 0.42)), J.clone().add(e(0, 0, -0.1))],
        z % 2 ? n.vio : n.vio2
      ),
        g(tt, C, H, 0.09, 0.09, n.bone, 4));
    }
    for (let [z, C] of [
      [0.72, 0.17],
      [0.46, 0.3],
    ])
      for (let H = 0; H < 14; H++) {
        let G = (U) =>
          T(U)
            .sub(J)
            .multiplyScalar(z)
            .add(J)
            .add(e(0, 0, C));
        (g(tt, G(H), G(H + 1), 0.035, 0.035, n.bone, 3),
          H % 2 === 0 && g(tt, G(H), T(H), 0.022, 0.022, n.bone2, 3));
      }
    return (
      E(tt, J.clone().add(e(0, 0, 0.42)), 0.22, 0.9, n.vioHi),
      f(
        tt,
        J.clone().add(e(0, L - 0.1, 0)),
        J.clone().add(e(-0.15, L + 0.55, 0)),
        0.35,
        0.18,
        n.vio2,
        e(1, 0, 0),
        0.3
      ),
      f(
        tt,
        J.clone().add(e(0, -L + 0.1, 0)),
        J.clone().add(e(0.1, -L - 0.6, 0)),
        0.35,
        0.18,
        n.vio2,
        e(1, 0, 0),
        0.3
      ),
      _(
        p(
          j,
          (z, C, H) => {
            let G = H * r;
            if (C === "walk")
              ((z.body.position.y += 0.14 * o(G * 2)),
                (z.body.rotation.x = 0.06),
                (z.shield.rotation.x = 0.09 * o(G)),
                (z.armA.rotation.z = 0.1 * o(G)),
                (z.armB.rotation.z = -0.08 * o(G)),
                (z.crown.rotation.y = 0.35 * o(G)));
            else if (C === "attack") {
              let U = o(H * Math.PI);
              ((z.armA.rotation.z = -0.85 * U),
                (z.armB.rotation.x = -0.9 * U),
                (z.body.position.y += 0.45 * U),
                z.crown.scale.setScalar(1 + 0.55 * U),
                (z.crown.rotation.y = H * r),
                (z.shield.position.z += 0.45 * U),
                (z.shield.rotation.y = -0.35 * U));
            } else
              ((z.body.position.y += 0.1 * o(G)),
                (z.crown.rotation.y = 0.3 * o(G)),
                (z.crown.position.y += 0.1 * o(G * 2)),
                (z.armA.rotation.z = 0.07 * o(G)),
                (z.armB.rotation.z = -0.06 * o(G * 2)));
          },
          { idle: 12, walk: 16, attack: 18 },
          1
        ),
        Js
      )
    );
  }
  function M() {
    let j = i(),
      K = h(j, "body", e(0, 3.2, 0)),
      Q = h(K, "head", e(-0.1, 4.9, 0)),
      ot = h(Q, "rings", e(-0.35, 5.55, -0.3)),
      tt = h(K, "armL", e(-0.4, 4.2, 0)),
      N = h(K, "armR", e(0.4, 4.2, 0)),
      X = [];
    ([
      [1, 0.25, 0.8],
      [-1, 0.25, 0.8],
      [1, -0.45, -0.75],
      [-1, -0.45, -0.75],
    ].forEach(([T, z, C], H) => {
      let G = "leg" + H,
        U = h(j, G, e(T * 0.28, 2.75, z * 0.4));
      X.push(G);
      let st = e(T * 0.62, 1.7, z + 0.12),
        B = e(T * 0.78, 0.65, z * 0.6),
        ht = e(T * (H < 2 ? 0.9 : 1.25), 0.02, C);
      (g(U, e(T * 0.25, 2.75, z * 0.4), st, 0.12, 0.09, n.bone2),
        g(U, st, B, 0.09, 0.06, n.bone),
        g(U, B, ht, 0.07, 0.006, n.bone, 4),
        f(U, st, st.clone().add(e(T * 0.22, 0.55, -0.15)), 0.14, 0.1, n.bone, e(1, 0, 0), 0.2),
        f(U, st.clone().lerp(B, 0.2), B, 0.2, 0.1, n.bone2, e(0, 0, 1), 0.25));
    }),
      x(K, e(0, 2.85, 0), 0.34, 0.34, 0.25, n.flesh, 4),
      g(K, e(0, 2.9, 0), e(0, 3.6, 0.02), 0.12, 0.16, n.bone2),
      x(K, e(0, 3.95, 0), 0.46, 0.52, 0.28, n.bone, 8, 18),
      E(K, e(0, 3.95, 0.3), 0.12, 0.34, n.vioHi));
    for (let T = 0; T < 4; T++)
      f(
        K,
        e(0, 3.55 - T * 0.24, 0.14),
        e(0, 3.05 - T * 0.24, 0.2),
        0.3 - T * 0.04,
        0.1,
        T % 2 ? n.vio : n.bone,
        e(1, 0, 0),
        0.4
      );
    for (let T of [1, -1]) {
      (f(K, e(T * 0.25, 4.15, 0), e(T * 1, 4.9, -0.2), 0.26, 0.14, n.bone, e(0, 0, 1), 0.3),
        m(
          K,
          [
            e(T * 0.2, 4, -0.2),
            e(T * 1.15, 3.4, -0.5),
            e(T * 2.05, 1.55, -0.45),
            e(T * 2.3, 0.03, -0.2),
          ],
          [0.075, 0.06, 0.045, 0.008],
          n.vio2,
          4
        ));
      for (let [z, C, H] of [
        [e(T * 0.25, 3.9, -0.25), e(T * 1.05, 1.35, -0.45), 0.55],
        [e(T * 0.7, 3.7, -0.38), e(T * 1.75, 0.9, -0.5), 0.5],
        [e(T * 1.2, 3.3, -0.5), e(T * 2.35, 1.5, -0.55), 0.4],
        [e(T * 1.6, 2.5, -0.48), e(T * 1.45, 0.75, -0.4), 0.34],
      ])
        (f(K, z, C, H, 0.045, n.vio, e(1, 0.4 * T, 0), 0.4),
          f(
            K,
            z.clone().lerp(C, 0.5),
            C.clone().add(e(T * 0.3, -0.35, 0)),
            H * 0.4,
            0.035,
            n.vio2,
            e(1, 0, 0),
            0.3
          ));
    }
    let J = (T, z) => {
      let C = e(z * 0.42, 4.2, 0),
        H = e(z * 1.35, 3.35, 0.15),
        G = e(z * 2.1, 2.75, 0.55);
      (m(T, [C, H, G], [0.11, 0.08, 0.06], n.flesh, 5, n.bone),
        f(T, C.clone().lerp(H, 0.2), H, 0.2, 0.14, n.bone, e(0, 0, 1), 0.5),
        f(T, H, H.clone().lerp(G, 0.8), 0.18, 0.12, n.bone2, e(0, 0, 1), 0.4));
      for (let U = 0; U < 4; U++) {
        let st = e(z * (0.6 - U * 0.28), -0.55 - (U % 2) * 0.25, 0.35 + U * 0.12).normalize(),
          B = G.clone().addScaledVector(st, 0.5);
        (g(T, G, B, 0.055, 0.038, n.flesh, 4),
          g(T, B, B.clone().add(e(-z * 0.1, -0.45, 0.15)), 0.038, 0.003, n.vio2, 4));
      }
    };
    (J(tt, -1),
      J(N, 1),
      m(
        Q,
        [e(0, 4.45, 0), e(0.06, 4.85, 0.05), e(-0.1, 5.25, 0.05)],
        [0.13, 0.1, 0.12],
        n.bone2,
        5,
        n.flesh
      ),
      f(Q, e(-0.05, 5.35, 0.15), e(0, 4.6, 0.45), 0.3, 0.22, n.bone, e(1, 0, 0), 0.3));
    for (let T of [1, -1]) l(Q, new R.OctahedronGeometry(0.055), n.vioHi, e(T * 0.09, 5.05, 0.34));
    let P = e(-0.6, 5.3, 0),
      L = e(3.9, 6.75, 0.15);
    f(Q, P, L, 1.05, 0.6, n.vio2, e(-0.3, 1, 0), 0.34);
    for (let [T, z, C, H] of [
      [0.02, 0.78, 0.5, 0.42],
      [0.1, 0.9, 0.3, -0.45],
      [0.2, 0.62, 0.34, 0.55],
      [0.3, 0.7, 0.26, -0.4],
    ]) {
      let G = P.clone().lerp(L, T),
        U = P.clone()
          .lerp(L, z)
          .add(e(-H * 0.25, H, v(T * 9, z) * 0.3 - 0.15));
      f(Q, G, U, C, 0.3, H > 0 ? n.vio : n.mir2, e(-0.3, 1, 0), 0.3);
    }
    for (let T = 0; T < 6; T++) {
      let z = P.clone().lerp(L, 0.08 + T * 0.09);
      g(
        Q,
        z.clone().add(e(0.05, -0.28, 0.1)),
        z.clone().add(e(-0.05 - T * 0.02, -0.75 - (T % 2) * 0.3, 0.05)),
        0.045,
        0.004,
        n.vio,
        4
      );
    }
    return (
      x(Q, e(-0.35, 5.55, -0.05), 0.2, 0.2, 0.2, n.vioHi, 5, 10),
      [0.55, 0.95, 1.4, 1.88, 2.38].forEach((T, z) =>
        l(
          ot,
          new R.TorusGeometry(T, 0.045 - z * 0.004, 4, 40),
          d(11820287, 1.25 - z * 0.14),
          e(-0.35, 5.55, -0.35)
        )
      ),
      _(
        p(
          j,
          (T, z, C) => {
            let H = C * r;
            if (z === "walk")
              (X.forEach((G, U) => {
                let st = H + (U === 1 || U === 2 ? Math.PI : 0);
                ((T[G].rotation.x = 0.24 * o(st)), (T[G].position.y += 0.2 * Math.max(0, a(st))));
              }),
                (T.body.position.y += 0.08 * Math.abs(a(H))),
                T.rings.scale.setScalar(0.85 + 0.3 * ((C * 2) % 1)),
                (T.armL.rotation.x = 0.12 * o(H)),
                (T.armR.rotation.x = -0.12 * o(H)));
            else if (z === "attack") {
              let G = o(C * Math.PI);
              ((T.head.rotation.z = 0.16 * G),
                (T.head.rotation.x = 0.18 * G),
                T.rings.scale.setScalar(0.4 + 2.1 * ((C * 3) % 1)),
                (T.armL.rotation.z = -0.7 * G),
                (T.armR.rotation.z = 0.7 * G),
                (T.body.position.y += 0.4 * G));
            } else
              ((T.body.position.y += 0.09 * o(H)),
                T.rings.scale.setScalar(0.9 + 0.28 * ((C * 2) % 1)),
                (T.armL.rotation.z = -0.08 * o(H)),
                (T.armR.rotation.z = 0.08 * o(H)),
                (T.head.rotation.z = 0.03 * o(H * 2)));
          },
          { idle: 16, walk: 16, attack: 18 },
          1
        ),
        Js
      )
    );
  }
  function et() {
    let j = i(),
      K = h(j, "body", e(0, 2, 0)),
      Q = h(K, "head", e(0, 2.2, 1.45)),
      ot = [];
    ([
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ].forEach(([tt, N], X) => {
      let J = "leg" + X,
        P = e(tt * 0.95, 2.25, N * 1.05),
        L = e(tt * 1.85, 1.6, N * (N > 0 ? 1.45 : 1.75)),
        T = e(tt * 1.95, 0.55, N * (N > 0 ? 1.95 : 1.45)),
        z = h(j, J, P);
      (ot.push(J),
        x(z, P, 0.55, 0.6, 0.6, n.rock, 30 + X),
        g(z, P, L, 0.46, 0.34, n.dark, 6),
        x(z, P.clone().lerp(L, 0.5), 0.52, 0.5, 0.55, n.rock, 33 + X * 3, 16),
        x(z, L.clone().lerp(T, 0.45), 0.46, 0.52, 0.46, n.dark, 37 + X * 3, 16),
        x(z, L, 0.46, 0.46, 0.46, n.rock, 40 + X, 14),
        g(z, L, T, 0.34, 0.3, n.rock, 6),
        x(z, e(T.x, 0.34, T.z + 0.15), 0.56, 0.36, 0.6, n.rock, 50 + X),
        f(
          z,
          L,
          L.clone().add(e(tt * 0.55, 0.65, -N * 0.2)),
          0.34,
          0.24,
          X % 2 ? n.vio : n.vio2,
          e(0, 0, 1),
          0.25
        ),
        w(z, L.clone().lerp(T, 0.5), 0.38, 0.55, 0.38, 3, 60 + X, n.lava, 0.05),
        b(z, e(T.x, 0.42, T.z + 0.55), e(tt * 0.12, 0, 1), 0.85, 0.16, n.bone, 3, 0.42, 0.65));
    }),
      x(K, e(0, 2.3, -0.15), 1.15, 0.85, 1.75, n.rock, 11, 40, 0.2),
      w(K, e(0, 2.3, -0.15), 1.1, 0.8, 1.68, 14, 12, n.lava, 0.075, 5));
    for (let tt = 0; tt < 6; tt++) {
      let N = 1.15 - tt * 0.52,
        X = 3 - Math.abs(tt - 2) * 0.12;
      for (let J of [1, -1])
        f(
          K,
          e(J * 0.15, X, N + 0.2),
          e(J * (1.3 - tt * 0.05), X - 0.55, N - 0.45),
          0.62,
          0.2,
          tt % 2 ? n.rock : n.dark,
          e(0, 0, 1),
          0.5
        );
    }
    for (let [tt, N, X] of [
      [0, 0.25, 1.15],
      [0.35, -0.2, 0.85],
      [-0.35, -0.25, 0.9],
      [0, -0.75, 1],
      [0.25, -1.15, 0.65],
      [-0.25, 0.65, 0.7],
    ])
      k(K, e(tt, 3, N), e(tt * 0.8, 1, -0.45), X, X * 0.17, n.vio2, 3, 0.4, 70 + X * 10);
    (m(K, [e(0, 2.1, -1.7), e(0, 1.8, -2.45), e(0, 2.05, -3)], [0.42, 0.25, 0.02], n.rock, 6),
      x(Q, e(0, 2.1, 2.05), 0.68, 0.52, 0.75, n.dark, 17, 20),
      f(Q, e(0, 2.55, 1.6), e(0, 1.85, 3.3), 1.05, 0.5, n.rock, e(1, 0, 0), 0.3),
      f(Q, e(0, 1.55, 1.8), e(0, 1.2, 3), 0.75, 0.28, n.dark, e(1, 0, 0), 0.35),
      w(Q, e(0, 2.15, 2.15), 0.62, 0.46, 0.72, 5, 18, n.lava, 0.05, 3));
    for (let tt of [1, -1]) {
      l(Q, new R.OctahedronGeometry(0.13), n.lava, e(tt * 0.4, 2.38, 2.62));
      for (let N = 0; N < 4; N++)
        g(
          Q,
          e(tt * (0.42 - N * 0.06), 1.7, 2.2 + N * 0.26),
          e(tt * (0.45 - N * 0.06), 1.5 - (N === 3 ? 0.1 : 0), 2.26 + N * 0.27),
          0.06,
          0.004,
          n.bone,
          4
        );
      f(Q, e(tt * 0.5, 2.35, 1.9), e(tt * 1.25, 2.95, 1.35), 0.28, 0.18, n.bone, e(0, 0, 1), 0.3);
    }
    for (let tt of [1, -1]) {
      let N = "arm" + (tt > 0 ? "L" : "R"),
        X = e(tt * 0.85, 2.85, -0.35),
        J = h(K, N, X),
        P = e(tt * 1.45, 4.15, -0.85),
        L = e(tt * 1.75, 4.95, 0.85);
      x(J, X, 0.52, 0.34, 0.52, n.bone2, 80 + tt);
      for (let T of [-0.13, 0.13])
        (g(J, X.clone().add(e(T, 0, 0)), P.clone().add(e(T, 0, 0)), 0.13, 0.12, n.bone2, 6),
          g(
            J,
            P.clone().add(e(T * 0.8, 0, 0)),
            L.clone().add(e(T * 0.8, 0, 0)),
            0.11,
            0.1,
            n.bone,
            6
          ));
      x(J, P, 0.34, 0.34, 0.34, n.dark, 82 + tt, 12);
      for (let T = 1; T < 4; T++)
        l(J, new R.TorusGeometry(0.19, 0.055, 4, 8), n.dark, P.clone().lerp(L, T / 4)).lookAt(L);
      (x(J, L, 0.38, 0.3, 0.46, n.bone, 84 + tt, 16),
        l(J, new R.OctahedronGeometry(0.11), n.lava, L.clone().add(e(tt * 0.14, 0.1, 0.36))),
        k(J, L.clone().add(e(0, 0.2, -0.1)), e(tt * 0.2, 1, -0.3), 0.55, 0.1, n.vio, 3, 0.4, 86));
      for (let [T, z] of [
        [0.3, 0.15],
        [-0.3, 0.15],
        [0, 0.5],
      ]) {
        let C = L.clone().add(e(T * 0.5, -0.05, z * 0.5)),
          H = L.clone().add(e(T * 2, -0.2, z + 0.65)),
          G = L.clone().add(e(T * 2.3, -0.95, z + 0.75)),
          U = L.clone().add(e(T * 1.7, -1.6, z + 0.3)),
          st = L.clone().add(e(T * 0.9, -1.75, z - 0.1));
        m(J, [C, H, G, U, st], [0.21, 0.17, 0.12, 0.06, 0.004], n.bone, 6);
      }
      for (let T = 0; T < 3; T++)
        y(
          J,
          [
            P.clone()
              .lerp(L, 0.3 + T * 0.25)
              .add(e(0, -0.12, 0)),
            e(tt * (1.3 + T * 0.18), 3 - T * 0.1, -0.6 + T * 0.2),
            e(tt * (0.55 + T * 0.12), 2.75, -1.25 + T * 0.15),
          ],
          0.035,
          0.035,
          T % 2 ? n.black : n.orangeC,
          8,
          3
        );
    }
    return _(
      p(
        j,
        (tt, N, X) => {
          let J = X * r;
          if (N === "walk")
            (ot.forEach((P, L) => {
              let T = J + (L === 1 || L === 2 ? Math.PI : 0);
              ((tt[P].rotation.x = 0.26 * o(T)), (tt[P].position.y += 0.22 * Math.max(0, a(T))));
            }),
              (tt.body.position.y += 0.09 * Math.abs(a(J))),
              (tt.armL.rotation.x = 0.06 * o(J)),
              (tt.armR.rotation.x = -0.06 * o(J)));
          else if (N === "attack") {
            let P =
              X < 0.45
                ? -X / 0.45
                : X < 0.6
                  ? -1 + ((X - 0.45) / 0.15) * 2.3
                  : 1.3 * Math.max(0, 1 - (X - 0.6) / 0.4);
            ((tt.armL.rotation.x = 0.62 * P),
              (tt.armR.rotation.x = 0.62 * P),
              (tt.armL.position.z += 0.5 * Math.max(0, P)),
              (tt.armR.position.z += 0.5 * Math.max(0, P)),
              (tt.body.position.z += 0.3 * Math.max(0, P)),
              (tt.head.rotation.x = 0.25 * Math.min(0, P)));
          } else
            ((tt.body.position.y += 0.05 * o(J)),
              (tt.armL.rotation.x = 0.07 * o(J)),
              (tt.armR.rotation.x = 0.07 * o(J + 1)),
              (tt.head.rotation.y = 0.25 * o(J)));
        },
        { idle: 12, walk: 18, attack: 18 },
        1
      ),
      Js
    );
  }
  function Y() {
    let j = i(),
      K = h(j, "rubble"),
      Q = new R.CatmullRomCurve3([
        e(0, -0.1, -1.2),
        e(0, 1, -2.3),
        e(0, 2.6, -2.45),
        e(0, 4.1, -1.55),
        e(0, 4.65, -0.15),
        e(0, 4.3, 1.05),
      ]),
      ot = 14,
      tt = [];
    for (let z = 0; z < ot; z++) {
      let C = z / (ot - 1),
        H = Q.getPointAt(C),
        G = Q.getTangentAt(C),
        U = 1.08 - C * 0.3,
        st = "seg" + z,
        B = h(j, st, H);
      tt.push(st);
      let ht = G.clone()
        .cross(e(1, 0, 0))
        .normalize();
      ht.dot(e(0, H.y - 2, H.z + 0.2)) < 0 && ht.negate();
      let at = new R.Quaternion().setFromUnitVectors(c, G);
      (l(
        B,
        new R.CylinderGeometry(U * 0.9, U, 0.52, 9),
        z % 2 ? n.rock : n.dark,
        H
      ).quaternion.copy(at),
        l(
          B,
          new R.TorusGeometry(U * 0.84, 0.045, 4, 14, r * (0.35 + v(z, 1) * 0.35)),
          n.lava,
          H.clone().addScaledVector(G, 0.25)
        )
          .quaternion.setFromUnitVectors(e(0, 0, 1), G)
          .multiply(new R.Quaternion().setFromAxisAngle(e(0, 0, 1), z * 2.1)),
        w(B, H, U * 0.97, U * 0.55, U * 0.97, 6, 100 + z, n.lava, 0.05, 3));
      for (let gt = -1; gt <= 1; gt++) {
        let ut = ht.clone().applyAxisAngle(G, gt * 0.8),
          St = H.clone().addScaledVector(ut, U * 0.82);
        (f(
          B,
          St.clone().addScaledVector(G, -0.3),
          St.clone().addScaledVector(G, 0.3).addScaledVector(ut, 0.22),
          U * 0.72,
          0.24,
          n.rock,
          e(1, 0, 0),
          0.5
        ),
          (z % 2 === 0 || gt === 0) &&
            k(
              B,
              St.clone().addScaledVector(ut, 0.1),
              ut.clone().addScaledVector(G, -0.35),
              gt ? 0.55 : 0.9,
              gt ? 0.1 : 0.16,
              gt ? n.vio : n.vio2,
              3,
              0.4,
              120 + z * 3 + gt
            ));
      }
    }
    let N = h(j, "head", e(0, 4.35, 0.9)),
      X = h(N, "upper", e(0, 4.45, 1.3)),
      J = h(N, "lower", e(0, 3.9, 1.35)),
      P = h(X, "drill", e(0, 4.9, 2.6));
    (x(N, e(0, 4.3, 1.25), 0.95, 0.92, 0.8, n.dark, 130, 22),
      l(N, new R.SphereGeometry(0.6, 10, 8), n.flesh, e(0, 4, 1.75)),
      l(N, new R.SphereGeometry(0.28, 8, 6), n.red, e(0, 4, 2)),
      f(X, e(0, 4.75, 0.8), e(0, 4.85, 2.95), 1.9, 0.72, n.rock, e(1, 0, 0), 0.4),
      f(J, e(0, 3.6, 1), e(0, 2.75, 2.75), 1.45, 0.5, n.dark, e(1, 0, 0), 0.45));
    for (let z of [1, -1]) {
      for (let C = 0; C < 6; C++) {
        let H = C / 6;
        (g(
          X,
          e(z * (0.82 - H * 0.55), 4.55 + H * 0.08, 1.55 + C * 0.22),
          e(z * (0.86 - H * 0.55), 4.05 - (C % 2) * 0.12, 1.6 + C * 0.23),
          0.09,
          0.004,
          n.bone,
          4
        ),
          g(
            J,
            e(z * (0.6 - H * 0.4), 3.45 - H * 0.5, 1.45 + C * 0.2),
            e(z * (0.66 - H * 0.4), 3.92 - H * 0.5, 1.45 + C * 0.2),
            0.08,
            0.004,
            n.bone,
            4
          ));
      }
      (m(
        J,
        [e(z * 0.7, 3.5, 1.5), e(z * 1.25, 3.2, 2.35), e(z * 0.8, 3.5, 3.05)],
        [0.2, 0.14, 0.006],
        n.bone,
        5
      ),
        l(X, new R.OctahedronGeometry(0.14), n.lava, e(z * 0.55, 5.08, 1.9)),
        f(X, e(z * 0.6, 5, 1.4), e(z * 1.35, 5.55, 0.7), 0.34, 0.22, n.rock, e(0, 0, 1), 0.3),
        k(X, e(z * 0.4, 5.1, 0.95), e(z * 0.5, 1, -0.7), 0.8, 0.14, n.vio2, 3, 0.35, 140 + z));
    }
    let L = 2,
      T = 5.05;
    for (let z = 0; z < 6; z++) {
      let C = 0.66 - z * 0.09,
        H = l(
          P,
          new R.CylinderGeometry(C * 0.62, C, 0.34, 8),
          z % 2 ? n.bone2 : n.rock,
          e(0, T, L + z * 0.29)
        );
      ((H.rotation.x = Math.PI / 2 - 0.12),
        (H.rotation.y = z * 0.45),
        (l(
          P,
          new R.TorusGeometry(C * 0.66, 0.05, 4, 10),
          n.lava,
          e(0, T + z * 0.035, L + z * 0.29 + 0.16)
        ).rotation.x = -0.12));
    }
    g(P, e(0, T + 0.2, L + 1.65), e(0, T + 0.32, L + 2.3), 0.13, 0.004, n.bone, 6);
    for (let z = 0; z < 20; z++) {
      let C = z * 2.39996,
        H = 1.35 + v(z, 3) * 1.15,
        G = 0.55 + v(z, 4) * 1.15,
        U = e(o(C) * H, 0, a(C) * H * 0.95 - 1.2);
      (f(
        K,
        U,
        U.clone().add(e(o(C) * G * 0.7, G, a(C) * G * 0.7)),
        G * 0.85,
        G * 0.5,
        z % 3 ? n.dark : n.rock,
        e(a(C), 0, -o(C)),
        0.2
      ),
        z % 5 === 0 &&
          g(
            K,
            U.clone().add(e(0, 0.08, 0)),
            e(U.x * 0.4, 0.06, U.z * 0.4 - 0.7),
            0.1,
            0.03,
            n.lava,
            4
          ));
    }
    return (
      N.scale.setScalar(1.14),
      N.position.multiplyScalar(1.14),
      _(
        p(
          j,
          (z, C, H) => {
            let G = H * r,
              U = (st, B) => {
                let ht = "seg" + st,
                  at = st / (ot - 1);
                ((z[ht].position.x += B * at * o(G - st * 0.42)),
                  (z[ht].position.z += B * 0.4 * at * a(G - st * 0.42)));
              };
            if (C === "attack") {
              let st =
                H < 0.45
                  ? (-H / 0.45) * 0.5
                  : H < 0.62
                    ? -0.5 + ((H - 0.45) / 0.17) * 1.5
                    : Math.max(0, 1 - (H - 0.62) / 0.38);
              (tt.forEach((B, ht) => {
                let at = (ht / (ot - 1)) ** 1.6;
                ((z[B].position.z += 1.5 * st * at),
                  (z[B].position.y -= 1.3 * Math.max(0, st) * at - 0.5 * Math.max(0, -st) * at));
              }),
                (z.head.position.z += 1.5 * st),
                (z.head.position.y -= 1.3 * Math.max(0, st) - 0.5 * Math.max(0, -st)),
                (z.head.rotation.x = 0.35 * st),
                (z.upper.rotation.x = -0.45 * o(H * Math.PI)),
                (z.lower.rotation.x = 0.45 * o(H * Math.PI)),
                (z.drill.rotation.z = H * r * 3));
            } else {
              let st = C === "walk" ? 0.55 : 0.25;
              for (let B = 0; B < ot; B++) U(B, st);
              ((z.head.position.x += st * o(G - ot * 0.42)),
                (z.head.position.z += st * 0.4 * a(G - ot * 0.42)),
                (z.head.rotation.y = st * 0.35 * o(G - ot * 0.42)),
                (z.upper.rotation.x = -0.14 * (1 + o(G * 2))),
                (z.lower.rotation.x = 0.14 * (1 + o(G * 2))),
                (z.drill.rotation.z = G * (C === "walk" ? 1 : 0)));
            }
          },
          { idle: 16, walk: 20, attack: 18 },
          1
        ),
        Js
      )
    );
  }
  return { s04: V, s05: M, s06: et, s07: Y, ...Hx(s) };
}
function Vx(s, t, e) {
  let {
      V: n,
      P: i,
      T: r,
      G: o,
      TAU: a,
      S: c,
      C: l,
      up: u,
      add: h,
      joint: p,
      rig: d,
      glass: f,
      hull: x,
      blade: g,
      gem: m,
      tp: y,
      chain: b,
      tube: w,
      claws: k,
      cracks: _,
      cluster: v,
      fit: R,
      unmeasured: S,
      hash: E,
      THREE: V,
    } = s,
    M = (K, Q, ot, tt, N) => {
      let X = h(K, new V.OctahedronGeometry(1), N, Q);
      return (X.scale.set(ot, tt, ot), X);
    };
  function et(K) {
    let Q = o(),
      ot = p(Q, "core", i(0, 4, 0)),
      tt = p(ot, "head", i(0, 4.7, 0.2)),
      N = p(Q, "orbit", i(0, 4.8, 0)),
      X = p(Q, "inner", i(0, 4.8, 0)),
      J = K ? r.blue : r.mir,
      P = K ? r.blue : r.mir2,
      L = [];
    ([
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ].forEach(([C, H], G) => {
      let U = "leg" + G,
        st = i(C * 0.45, 3.9, H * 0.35),
        B = i(C * 1.9, 3.5, H * 1.15),
        ht = i(C * 2.45, 1.5, H * 1.5),
        at = i(C * 2.9, 0.02, H * 1.8),
        gt = p(Q, U, st);
      (L.push(U),
        y(gt, st, B, 0.18, 0.14, r.dark, 6),
        m(gt, B, 0.24, 0.24, 0.24, r.bone, 900 + G),
        y(gt, B, ht, 0.14, 0.1, r.bone2, 5),
        y(gt, ht, at, 0.1, 0.02, r.bone, 5),
        g(
          gt,
          st
            .clone()
            .lerp(B, 0.15)
            .add(i(0, 0.3, 0)),
          B.clone().add(i(C * 0.25, 0.1, H * 0.1)),
          0.5,
          0.22,
          J,
          i(0, 1, 0),
          0.4
        ),
        g(
          gt,
          B.clone().add(i(0, 0.65, 0)),
          ht.clone().add(i(C * 0.05, -0.15, 0)),
          0.55,
          0.26,
          P,
          i(1, 0, H * 0.3),
          0.3
        ),
        g(gt, ht.clone().add(i(-C * 0.1, 0.65, 0)), at, 0.46, 0.22, J, i(1, 0, H * 0.3), 0.3),
        g(gt, B, B.clone().add(i(C * 0.7, 0.75, H * 0.3)), 0.24, 0.14, P, i(0, 0, 1), 0.25));
    }),
      m(ot, i(0, 3.95, 0), 0.55, 0.6, 0.5, r.dark, 910));
    for (let C = 0; C < 8; C++) {
      let H = (C * a) / 8;
      g(
        ot,
        i(c(H) * 0.3, 4.3, l(H) * 0.3),
        i(c(H) * 0.9, 3 - (C % 2) * 0.35, l(H) * 0.8),
        0.5,
        0.14,
        C % 2 ? J : P,
        i(l(H), 0, -c(H)),
        0.35
      );
    }
    (g(ot, i(0, 4.1, 0.6), i(0, 2.2, 0.75), 0.55, 0.2, J, i(1, 0, 0), 0.3),
      M(ot, i(0, 3.95, 0.72), 0.14, 0.34, r.vioHi));
    for (let C of [1, -1])
      g(ot, i(C * 0.35, 4.3, 0.1), i(C * 1.35, 4.95, -0.15), 0.42, 0.18, P, i(0, 0, 1), 0.3);
    h(tt, new V.SphereGeometry(0.66, 12, 10), r.black, i(0, 5.25, 0.22)).scale.set(0.85, 1.25, 0.8);
    let T = i(0, 6.85, 0.9);
    for (let C of [1, -1]) {
      let H = i(C * 0.5, 5.35, 0.92),
        G = i(C * 0.06, 4.35, 0.95),
        U = i(C * 0.62, 5, -0.45),
        st = i(C * 0.3, 6, -0.45);
      (x(tt, [G, i(C * 0.88, 5.05, 0.68), H, U, i(C * 0.15, 4.4, 0.1)], J),
        x(tt, [H, i(C * 0.9, 5.25, 0.6), i(C * 0.72, 6.05, 0.55), T, U, st], P),
        y(tt, G, H, 0.055, 0.055, r.vio2, 4),
        y(tt, H, T, 0.055, 0.055, r.vio2, 4),
        g(
          tt,
          i(C * 0.8, 4.4, 0.55),
          T.clone().add(i(C * 0.12, -0.15, 0)),
          0.42,
          0.14,
          P,
          i(1, 0, 0),
          0.42
        ),
        g(tt, i(C * 0.55, 5.6, -0.2), i(C * 1.25, 6.85, -0.55), 0.36, 0.14, J, i(0, 0, 1), 0.25));
    }
    x(
      tt,
      [
        T,
        i(0.35, 6.15, -0.55),
        i(-0.35, 6.15, -0.55),
        i(0.55, 5, -0.65),
        i(-0.55, 5, -0.65),
        i(0, 4.4, -0.35),
        i(0, 5.7, -0.95),
      ],
      P
    );
    for (let C = 0; C < 11; C++)
      M(
        tt,
        i((E(C, 1) - 0.5) * 0.62, 4.75 + E(C, 2) * 1.05, 0.74 + E(C, 3) * 0.1),
        0.035,
        0.05,
        r.vioHi
      );
    h(tt, new V.TorusGeometry(0.56, 0.045, 4, 20), r.vio, i(0, 5.3, 0.72)).scale.set(0.85, 1.3, 1);
    let z = (C, H, G, U, st, B, ht, at) => {
      let gt = i(c(H) * G, U, l(H) * G),
        ut = i(l(H) * c(ht), l(ht), -c(H) * c(ht));
      S(
        g(
          C,
          gt.clone().addScaledVector(ut, -st / 2),
          gt.clone().addScaledVector(ut, st / 2),
          B,
          0.09,
          at,
          i(l(H), 0, -c(H)),
          0.42
        )
      );
    };
    for (let C = 0; C < 15; C++)
      z(
        N,
        (C * a) / 15,
        2.75 + (C % 3) * 0.42,
        3.5 + ((C * 7) % 10) * 0.42,
        0.75 + (C % 4) * 0.2,
        0.34 + (C % 3) * 0.08,
        (E(C, 5) - 0.5) * 2,
        C % 2 ? J : P
      );
    for (let C = 0; C < 7; C++)
      z(
        X,
        (C * a) / 7 + 0.3,
        1.75,
        6.6 + c(C * 2.2) * 0.8,
        0.5,
        0.22,
        (E(C, 6) - 0.5) * 1.6,
        C % 2 ? P : J
      );
    for (let [C, H, G, U, st, B] of [
      [N, 1, 1.25, 3.6, 4.4, 0.5],
      [N, 2.55, 1.2, 3.5, 6.3, -0.4],
      [N, 4, 1.25, 3.6, 4.1, 0.6],
      [X, 2.3, 1.7, 2.3, 7, 0.25],
    ]) {
      let at = (gt) => {
        let ut = gt / 9,
          St = H + G * ut;
        return i(c(St) * U, st + B * c(ut * Math.PI), l(St) * U);
      };
      for (let gt = 0; gt < 9; gt++) {
        let ut = (kt) => 0.04 + 0.17 * c(Math.min(1, Math.max(0, kt)) * Math.PI),
          St = at(gt),
          It = at(gt + 1),
          it = i(0, ut(gt / 9), 0),
          Z = i(0, ut((gt + 1) / 9), 0),
          yt = St.clone().setY(0).normalize().multiplyScalar(0.05);
        (S(
          x(
            C,
            [
              St.clone().add(it),
              St.clone().sub(it),
              It.clone().add(Z),
              It.clone().sub(Z),
              St.clone().add(yt),
              It.clone().add(yt),
            ],
            f(5818600, 0.85)
          )
        ),
          S(y(C, St.clone().add(it), It.clone().add(Z), 0.022, 0.022, J, 3)),
          S(y(C, St.clone().sub(it), It.clone().sub(Z), 0.022, 0.022, J, 3)));
      }
    }
    return R(
      d(
        Q,
        (C, H, G) => {
          let U = G * a;
          if (H === "walk")
            (L.forEach((st, B) => {
              let ht = U + (B === 1 || B === 2 ? Math.PI : 0);
              ((C[st].rotation.x = 0.2 * c(ht)), (C[st].position.y += 0.34 * Math.max(0, l(ht))));
            }),
              (C.orbit.rotation.y = U),
              (C.inner.rotation.y = -U * 2),
              (C.core.position.y += 0.14 * c(U * 2)));
          else if (H === "attack") {
            let st = c(G * Math.PI);
            ((C.orbit.rotation.y = G * a * 2),
              C.orbit.scale.set(1 + 0.4 * st, 1, 1 + 0.4 * st),
              (C.inner.rotation.y = -G * a * 3),
              (C.inner.position.y += 0.6 * st),
              (C.head.rotation.x = -0.22 * st),
              (C.core.position.y += 0.4 * st));
          } else
            ((C.orbit.rotation.y = U / 15),
              (C.inner.rotation.y = -U / 7),
              (C.core.position.y += 0.12 * c(U)),
              (C.orbit.position.y += 0.14 * c(U)),
              (C.head.rotation.y = 0.18 * c(U)));
        },
        { idle: 30, walk: 30, attack: 24 },
        1
      ),
      K ? e : t
    );
  }
  function Y() {
    let K = o(),
      Q = p(K, "body", i(0, 2.2, 0)),
      ot = p(Q, "ring", i(0, 5.5, -0.3)),
      tt = p(Q, "orb", i(0, 5.5, 0)),
      N = p(Q, "disk", i(0, 5.5, 0)),
      X = p(K, "stones", i(0, 5.5, 0)),
      J = [];
    ([
      [1, 1.6, 3, 0.7],
      [-1, 1.6, 3, 0.7],
      [1, 4.4, 1, 0.2],
      [-1, 4.4, 1, 0.2],
      [1, 3, -2.5, -0.5],
      [-1, 3, -2.5, -0.5],
    ].forEach(([C, H, G, U], st) => {
      let B = "leg" + st,
        ht = i(C * 0.85, 2.15, U),
        at = i(C * (H * 0.7 + 0.25), 2.9, G * 0.62),
        gt = i(C * H * 0.96, 1.35, G * 0.93),
        ut = i(C * H, 0.02, G),
        St = p(K, B, ht);
      (J.push(B),
        y(St, ht, at, 0.34, 0.26, r.flesh, 6),
        m(St, at, 0.38, 0.38, 0.38, r.bone2, 1e3 + st),
        y(St, at, gt, 0.26, 0.2, r.bone2, 6),
        g(
          St,
          ht
            .clone()
            .lerp(at, 0.3)
            .add(i(0, 0.3, 0)),
          at.clone().add(i(C * 0.25, 0.25, 0)),
          0.55,
          0.34,
          r.bone,
          i(0, 0, 1),
          0.5
        ),
        g(
          St,
          at.clone().add(i(0, 0.9, 0)),
          gt.clone().add(i(0, -0.2, 0)),
          0.68,
          0.42,
          r.bone,
          i(1, 0, 0),
          0.35
        ),
        g(St, gt.clone().add(i(0, 0.35, 0)), ut, 0.52, 0.36, r.bone, i(1, 0, 0), 0.25),
        M(St, at.clone().add(i(C * 0.15, 0.35, 0.25)), 0.17, 0.42, r.vio2),
        y(
          St,
          at.clone().add(i(0, -0.1, 0.25)),
          gt.clone().add(i(0, 0.1, 0.2)),
          0.05,
          0.03,
          r.lava,
          4
        ),
        g(St, gt, gt.clone().add(i(C * 0.6, 0.25, 0)), 0.22, 0.14, r.bone2, i(0, 0, 1), 0.25));
    }),
      m(Q, i(0, 2.2, 0), 1.25, 0.72, 1.05, r.flesh, 1010, 26),
      m(Q, i(0, 2.55, -0.2), 1, 0.6, 0.9, r.bone2, 1011, 18),
      g(Q, i(0, 3.2, 0.9), i(0, 1, 1.45), 1.05, 0.4, r.bone, i(1, 0, 0), 0.4),
      M(Q, i(0, 2.45, 1.38), 0.24, 0.52, r.vioHi));
    for (let C of [1, -1])
      (b(
        Q,
        [i(C * 0.5, 2.7, 1), i(C * 1.15, 3.35, 1.2), i(C * 1.05, 4.05, 0.9)],
        [0.17, 0.11, 0.006],
        r.bone,
        5
      ),
        b(
          Q,
          [i(C * 0.4, 1.85, 1.1), i(C * 0.75, 1.3, 1.6), i(C * 0.35, 1, 1.85)],
          [0.13, 0.09, 0.004],
          r.bone,
          5
        ),
        h(Q, new V.OctahedronGeometry(0.11), r.vioHi, i(C * 0.42, 2.2, 1.33)),
        b(
          Q,
          [i(C * 0.9, 2.6, -0.2), i(C * 1.9, 3.1, -0.35), i(C * 2.35, 3.75, -0.3)],
          [0.34, 0.26, 0.2],
          r.bone2,
          6
        ));
    let P = 24,
      L = 3.05,
      T = (C, H = L) => i(c(C) * H, 5.5 + l(C) * H, -0.3);
    for (let C = 0; C < P; C++) {
      let H = (C * a) / P,
        G = ((C + 1) * a) / P;
      (y(ot, T(H), T(G), 0.4 + (C % 3 === 0 ? 0.1 : 0), 0.4, C % 2 ? r.bone : r.bone2, 6),
        C % 3 === 0 &&
          (m(ot, T(H), 0.55, 0.55, 0.48, r.bone2, 1040 + C, 12, 0.4),
          y(
            ot,
            T(H, L - 0.2).add(i(0, 0, 0.42)),
            T(G, L + 0.15).add(i(0, 0, 0.42)),
            0.045,
            0.02,
            r.lava,
            4
          )),
        y(
          ot,
          T(H, L - 0.28).add(i(0, 0, 0.2)),
          T(G, L - 0.28).add(i(0, 0, 0.2)),
          0.05,
          0.05,
          r.vioHi,
          4
        ),
        C % 2 === 0
          ? g(
              ot,
              T(H, L - 0.1),
              T(H + 0.1, L + 0.95 + (C % 4 ? 0 : 0.35)),
              0.48,
              0.26,
              r.bone,
              i(l(H), -c(H), 0),
              0.25
            )
          : g(ot, T(H, L), T(H - 0.08, L + 0.5), 0.3, 0.2, r.bone2, i(l(H), -c(H), 0), 0.25));
    }
    for (let C of [-1.5, -1.05, 1.05, 1.5])
      v(ot, T(C, L + 0.15), i(c(C), l(C), 0.25), 1, 0.17, r.vio2, 3, 0.45, 1020 + C * 10);
    (g(ot, T(0, L - 0.55), T(0, L + 1.25), 0.55, 0.36, r.vio2, i(1, 0, 0), 0.42),
      M(ot, T(0, L + 0.35).add(i(0, 0, 0.3)), 0.13, 0.4, r.blueHi),
      h(tt, new V.SphereGeometry(1.12, 22, 16), r.black, i(0, 5.5, 0)),
      h(tt, new V.TorusGeometry(1.14, 0.045, 5, 40), r.vioHi, i(0, 5.5, 0)),
      h(tt, new V.SphereGeometry(1.36, 18, 12), f(6955216, 0.45), i(0, 5.5, 0)));
    let z = (C, H, G) => {
      let U = h(N, new V.TorusGeometry(C, H, 4, 48), G, i(0, 5.5, 0));
      return (
        U.rotation.set(Math.PI / 2 - 0.3, 0, 0),
        (U.rotation.order = "ZXY"),
        (U.rotation.z = -0.12),
        U
      );
    };
    (z(1.55, 0.09, r.vioHi),
      z(1.82, 0.2, f(10506495, 0.95)),
      z(2.15, 0.13, f(8007904, 0.8)),
      z(2.42, 0.04, f(12615935, 1.1)));
    for (let C = 0; C < 18; C++) {
      let H = C * 2.39996,
        G = 1.85 + E(C, 1) * 2.2,
        U = 5.5 + (E(C, 2) - 0.5) * 3.6,
        st = 0.14 + E(C, 3) * 0.24 + (C % 7 === 0 ? 0.18 : 0);
      m(
        X,
        i(c(H) * G, U, l(H) * G * 0.7),
        st,
        st * 1.15,
        st,
        C % 2 ? r.rock : r.dark,
        1030 + C,
        10,
        0.4
      );
    }
    return R(
      d(
        K,
        (C, H, G) => {
          let U = G * a;
          if (
            ((C.disk.rotation.y = (H === "attack" ? 3 : 1) * 0.18 * c(U)),
            (C.stones.position.y += 0.2 * c(U)),
            H === "walk")
          )
            (J.forEach((st, B) => {
              let ht = U + ((B + (B >> 1)) % 2 ? Math.PI : 0);
              ((C[st].rotation.y = 0.1 * c(ht)), (C[st].position.y += 0.36 * Math.max(0, l(ht))));
            }),
              (C.body.position.y += 0.12 * c(U * 2)),
              (C.stones.rotation.y = U),
              (C.ring.rotation.z = 0.05 * c(U)));
          else if (H === "attack") {
            let st = c(G * Math.PI);
            ((C.ring.rotation.z = (G * a) / 2),
              C.orb.scale.setScalar(1 + 0.75 * st),
              C.disk.scale.setScalar(1 + 0.45 * st),
              (C.stones.rotation.y = G * a * 2),
              C.stones.scale.set(1 - 0.42 * st, 1 - 0.2 * st, 1 - 0.42 * st),
              (C.body.position.y += 0.55 * st));
          } else
            ((C.ring.rotation.z = 0.08 * c(U)),
              C.orb.scale.setScalar(1 + 0.06 * c(U * 2)),
              C.disk.scale.setScalar(1 + 0.04 * c(U * 3)),
              (C.stones.rotation.y = (U / 6) * c(U)));
        },
        { idle: 30, walk: 24, attack: 24 },
        1
      ),
      t
    );
  }
  function j() {
    let K = o(),
      Q = p(K, "torso", i(0, 3.2, 0)),
      ot = p(Q, "crown", i(0, 6.6, -0.4)),
      tt = p(Q, "head", i(0, 4, 2.5)),
      N = p(K, "cloud", i(0, 7, 0)),
      X = [];
    for (let P = 0; P < 8; P++) {
      let L = P % 2 ? -1 : 1,
        T = P >> 1,
        z = 2.2 - T * 1.45,
        C = "leg" + P;
      X.push(C);
      let H = i(L * 2.1, 4.1, z),
        G = i(L * 3.55, 2.75 - (T % 2) * 0.35, z * 1.35),
        U = i(L * 3.85, 0.7, z * 1.55),
        st = p(K, C, H);
      (y(st, H, G, 0.48, 0.36, r.dark, 6),
        m(st, G, 0.55, 0.62, 0.55, r.rock, 1100 + P, 16),
        y(st, G, U, 0.34, 0.3, r.rock, 6),
        m(st, i(U.x, 0.5, U.z), 0.55, 0.62, 0.62, r.dark, 1110 + P, 16),
        g(
          st,
          G.clone().add(i(L * 0.25, 0.8, 0)),
          U.clone().add(i(L * 0.2, -0.1, 0)),
          0.8,
          0.5,
          P % 3 ? r.rock : r.bone2,
          i(0, 0, 1),
          0.35
        ),
        _(st, G.clone().lerp(U, 0.45), 0.46, 0.72, 0.46, 3, 1120 + P, r.lava, 0.08, 3),
        k(st, i(U.x, 0.34, U.z + 0.6), i(L * 0.2, 0, 1), 0.6, 0.16, r.bone2, 3, 0.45, 0.8),
        g(
          st,
          H.clone().add(i(L * 0.25, 0.35, 0.1)),
          G.clone().add(i(L * 0.15, -0.2, 0.1)),
          0.95,
          0.6,
          r.rock,
          i(0, 0, 1),
          0.45
        ),
        g(
          st,
          G.clone().add(i(L * 0.3, 0.2, -0.2)),
          U.clone().add(i(L * 0.2, 0.2, -0.2)),
          0.7,
          0.45,
          r.bone2,
          i(0, 0, 1),
          0.4
        ));
    }
    ([
      [0, 4.35, 0, 3.05, 0.85, 3, 1130],
      [-0.1, 5.35, -0.35, 2.55, 0.72, 2.4, 1131],
      [-0.15, 6.25, -0.6, 1.95, 0.68, 1.85, 1132],
    ].forEach(([P, L, T, z, C, H, G], U) => {
      m(Q, i(P, L, T), z, C, H, U === 2 ? r.dark : r.rock, G, 54, 0.2);
      for (let st = 0; st < 16; st++) {
        let B = (st * a) / 16 + U * 0.21,
          ht = i(P + c(B) * z * 0.9, L + C * 0.45, T + l(B) * H * 0.9);
        (g(
          Q,
          ht.clone().add(i(0, -0.55, 0)),
          ht.clone().add(i(c(B) * 0.45, 0.35, l(B) * 0.45)),
          0.85,
          0.5,
          st % 2 ? r.rock : r.dark,
          i(l(B), 0, -c(B)),
          0.5
        ),
          st % 3 !== 1 &&
            m(Q, ht.clone().add(i(0, 0.18, 0)), 0.42, 0.09, 0.42, r.moss, G + st, 10, 0.4),
          st % 4 === U &&
            w(
              Q,
              [
                ht,
                ht.clone().add(i(c(B) * 0.35, -0.45, l(B) * 0.35)),
                ht.clone().add(i(c(B) * 0.28, -1.05, l(B) * 0.28)),
              ],
              0.11,
              0.04,
              r.lava,
              6,
              4
            ));
      }
      for (let st = 0; st < 5; st++) {
        let B = (st * a) / 5 + U * 1.3 + 0.4;
        v(
          Q,
          i(P + c(B) * z * 0.82, L + C * 0.55, T + l(B) * H * 0.82),
          i(c(B) * 0.5, 1, l(B) * 0.5),
          1.05 - U * 0.1,
          0.2,
          st % 2 ? r.vio : r.vio2,
          4,
          0.5,
          G + st * 5
        );
      }
    }),
      _(Q, i(0, 4.35, 0), 3, 0.84, 2.95, 16, 1140, r.lava, 0.1, 5));
    for (let [P, L, T, z, C] of [
      [0, -0.6, 0.55, 4.2, 1],
      [-1, -0.2, 0.5, 3.1, 1],
      [1.05, -0.9, 0.52, 3.4, 1],
      [0.7, 0.35, 0.42, 2.3, 0],
      [-0.6, -1.45, 0.46, 3.5, 1],
      [-1.65, -0.95, 0.4, 2, 0],
      [1.75, 0, 0.38, 1.8, 0],
      [0.15, -1.8, 0.4, 2.6, 0],
      [-0.35, 0.55, 0.34, 1.7, 0],
      [-2, 0.35, 0.34, 1.3, 0],
      [2.05, -1.2, 0.33, 1.5, 0],
      [0.55, -0.35, 0.34, 3.3, 1],
      [-1.35, 0.25, 0.36, 2.5, 0],
      [1.35, -1.55, 0.36, 2.4, 0],
      [-1.1, -1.75, 0.34, 2.1, 0],
      [1.3, 0.7, 0.3, 1.5, 0],
      [-0.85, 0.95, 0.3, 1.4, 0],
      [2.25, -0.45, 0.3, 1.2, 0],
      [-2.15, -0.55, 0.3, 1.4, 0],
      [0.85, -2.1, 0.3, 1.6, 0],
    ]) {
      let H = C ? ot : Q,
        G = i(P, 5.9 + (Math.abs(P) < 1.2 ? 0.6 : -0.1), L),
        U = G.clone().add(i(P * 0.06, z, L * 0.03));
      (y(H, G, U, T * 1.34, T * 1.05, E(P, L) > 0.5 ? r.dark : r.rock, 6),
        m(H, U, T * 1.1, T * 0.5, T * 1.1, r.rock, Math.round(P * 13 + L * 7) + 1150, 9, 0.35));
      let st = Math.atan2(P, 1.4),
        B = (ht) =>
          G.clone()
            .lerp(U, ht)
            .add(i(c(st) * T * 1.2, 0, l(st) * T * 1.2));
      (y(H, B(0.95), B(0.55).add(i(0.09, 0, 0)), 0.03, 0.085, r.lava, 4),
        y(H, B(0.55).add(i(0.09, 0, 0)), B(0.15), 0.085, 0.02, r.lava, 4));
    }
    (m(tt, i(0, 3.05, 3), 1.1, 0.8, 0.95, r.dark, 1160, 22),
      g(tt, i(0, 3.75, 2.6), i(0, 2.7, 4.45), 1.75, 0.65, r.rock, i(1, 0, 0), 0.3),
      g(tt, i(0, 2.35, 2.9), i(0, 1.7, 4.05), 1.2, 0.42, r.dark, i(1, 0, 0), 0.35),
      M(tt, i(0, 2.45, 3.75), 0.28, 0.34, r.vioHi));
    for (let P of [1, -1]) {
      (h(tt, new V.OctahedronGeometry(0.19), r.lava, i(P * 0.55, 3.3, 3.9)),
        b(
          tt,
          [i(P * 0.8, 3.5, 3), i(P * 1.75, 3.9, 3.2), i(P * 2.05, 4.7, 2.85)],
          [0.3, 0.18, 0.006],
          r.bone2,
          6
        ));
      for (let L = 0; L < 4; L++)
        y(
          tt,
          i(P * (0.62 - L * 0.1), 2.6 - L * 0.05, 3.3 + L * 0.28),
          i(P * (0.66 - L * 0.1), 2.05 - L * 0.03, 3.36 + L * 0.29),
          0.1,
          0.004,
          r.bone,
          4
        );
    }
    (tt.position.set(0, -3 * 1.22 + 0.75, -2.5 * 1.22 + 0.2), tt.scale.setScalar(1.22));
    for (let P = 0; P < 9; P++) {
      let L = (P * a) / 9,
        T = 3.6 + (P % 3) * 0.35,
        z = i(c(L) * T, 5.5 + (P % 4) * 0.7, l(L) * T - 0.4);
      for (let C = 0; C < 3; C++)
        S(
          m(
            N,
            z.clone().add(i((C - 1) * 0.55, (C % 2) * 0.2, C * 0.1)),
            0.65 - C * 0.08,
            0.3,
            0.55,
            f(8949928, 0.16),
            1170 + P * 4 + C,
            24,
            0.35
          )
        );
    }
    return R(
      d(
        K,
        (P, L, T) => {
          let z = T * a;
          if (((P.cloud.rotation.y = 0.3 * c(z)), (P.cloud.position.y += 0.2 * c(z)), L === "walk"))
            (X.forEach((C, H) => {
              let G = z + ((H + (H >> 1)) % 2 ? Math.PI : 0);
              ((P[C].rotation.x = 0.14 * c(G)), (P[C].position.y += 0.42 * Math.max(0, l(G))));
            }),
              (P.torso.position.y += 0.14 * Math.abs(l(z * 2)) - 0.06),
              (P.torso.rotation.z = 0.016 * c(z)),
              (P.head.rotation.y = 0.14 * c(z)));
          else if (L === "attack") {
            let C = T < 0.6 ? T / 0.6 : Math.max(0, 1 - (T - 0.6) / 0.12);
            for (let H of ["leg0", "leg1"])
              ((P[H].position.y += 1.3 * C), (P[H].rotation.x = -0.5 * C));
            ((P.torso.rotation.x = -0.14 * C),
              (P.torso.position.y +=
                0.35 * C - (T > 0.72 ? 0.4 * Math.max(0, 1 - (T - 0.72) / 0.28) : 0)),
              (P.crown.position.y += 1.2 * c(T * Math.PI)),
              (P.head.rotation.x = -0.3 * C));
          } else
            ((P.torso.position.y += 0.05 * c(z)),
              (P.crown.position.y += 0.1 * c(z)),
              (P.head.rotation.y = 0.18 * c(z)));
        },
        { idle: 20, walk: 24, attack: 22 },
        1
      ),
      t
    );
  }
  return { b02: () => et(!1), b02c: () => et(!0), b03: Y, b04: j };
}
function Wx(s) {
  let {
      V: t,
      P: e,
      T: n,
      G: i,
      TAU: r,
      S: o,
      C: a,
      up: c,
      add: l,
      joint: u,
      rig: h,
      hull: p,
      blade: d,
      gem: f,
      tp: x,
      chain: g,
      claws: m,
      cracks: y,
      cluster: b,
      fit: w,
      hash: k,
      THREE: _,
    } = s,
    v = (E) => (E < 0.6 ? E / 0.6 : Math.max(0, 1 - (E - 0.6) / 0.15)),
    R = (E, V, M, et, Y) => {
      let j = l(E, new _.OctahedronGeometry(1), Y, V);
      return (j.scale.set(M, et, M), j);
    };
  function S() {
    let E = i(),
      V = u(E, "torso", e(0, 3, 0)),
      M = u(V, "head", e(0, 5, 0.7)),
      et = u(V, "hammer", e(-1.55, 5.1, 0)),
      Y = u(V, "shield", e(1.55, 5.1, 0)),
      j = [
        ["legL", 1],
        ["legR", -1],
      ];
    for (let [T, z] of j) {
      let C = e(z * 0.85, 3.05, 0),
        H = e(z * 1.6, 1.9, 0.45),
        G = e(z * 1.8, 0.65, 0.05),
        U = u(E, T, C);
      (f(U, C, 0.6, 0.6, 0.6, n.dark, 800 + z),
        x(U, C, H, 0.55, 0.42, n.dark, 7),
        x(U, H, G, 0.42, 0.36, n.rock, 7),
        d(
          U,
          C.clone().add(e(z * 0.25, 0.35, 0.2)),
          H.clone().add(e(z * 0.2, -0.45, 0.3)),
          1.15,
          0.6,
          n.bone,
          e(1, 0, 0),
          0.35
        ),
        d(
          U,
          H.clone().add(e(z * 0.15, 0.75, 0.25)),
          G.clone().add(e(z * 0.1, -0.2, 0.35)),
          1,
          0.55,
          n.bone2,
          e(1, 0, 0),
          0.4
        ),
        R(U, H.clone().add(e(z * 0.12, 0.05, 0.62)), 0.2, 0.42, n.vio),
        f(U, e(G.x, 0.38, G.z + 0.15), 0.72, 0.45, 0.75, n.bone, 810 + z, 18),
        m(U, e(G.x, 0.42, G.z + 0.65), e(z * 0.15, 0, 1), 0.85, 0.2, n.bone, 4, 0.34, 0.7),
        d(U, H, H.clone().add(e(z * 0.95, 0.55, -0.1)), 0.42, 0.26, n.bone, e(0, 0, 1), 0.25));
    }
    let K = u(E, "legB", e(0, 2.9, -0.6));
    (x(K, e(0, 2.9, -0.6), e(0, 1.5, -1.35), 0.4, 0.32, n.dark, 6),
      x(K, e(0, 1.5, -1.35), e(0, 0.35, -1.3), 0.3, 0.26, n.rock, 6),
      f(K, e(0, 0.35, -1.25), 0.55, 0.36, 0.6, n.bone2, 815),
      m(K, e(0, 0.35, -0.8), e(0, 0, 1), 0.6, 0.14),
      f(V, e(0, 3.15, 0), 1, 0.65, 0.75, n.rock, 820),
      d(V, e(0, 3.55, 0.55), e(0, 2.25, 0.8), 1, 0.4, n.bone, e(1, 0, 0), 0.3),
      x(V, e(0, 3.2, -0.05), e(0, 4.4, -0.05), 0.5, 0.85, n.dark, 8),
      R(V, e(0, 3.9, 0.72), 0.24, 0.55, n.vioHi));
    for (let T of [1, -1])
      (g(
        V,
        [e(T * 0.25, 3.3, 0.55), e(T * 0.72, 3.85, 0.7), e(T * 0.55, 4.45, 0.85)],
        [0.14, 0.11, 0.08],
        n.bone2,
        5
      ),
        x(V, e(T * 0.2, 3.5, 0.7), e(T * 0.5, 4.3, 0.8), 0.06, 0.03, n.vio, 4));
    f(V, e(0, 4.95, -0.1), 1.75, 0.95, 1, n.rock, 830, 34);
    for (let T of [1, -1])
      (d(V, e(T * 0.12, 4.5, 0.92), e(T * 1.75, 5.55, 0.55), 0.95, 0.42, n.bone, e(0, 1, 0), 0.5),
        d(V, e(T * 0.2, 4.2, 0.85), e(T * 1.35, 4.65, 0.6), 0.55, 0.3, n.bone2, e(0, 1, 0), 0.45),
        f(V, e(T * 1.65, 5.45, -0.05), 0.85, 0.62, 0.75, n.bone2, 840 + T, 18));
    (R(V, e(0, 4.85, 1.05), 0.3, 0.65, n.vioHi), R(V, e(0, 5.85, 0.55), 0.34, 0.8, n.vio2));
    for (let T = -6; T <= 6; T++) {
      let z = T * 0.34,
        C = 1.5 - Math.abs(T) * 0.1 + (T % 2 ? 0.45 : 0);
      (d(
        V,
        e(z, 5.45 - Math.abs(T) * 0.05, 0.1),
        e(z * 1.22, 5.45 + C, 0.05),
        0.36,
        0.24,
        T % 3 ? n.bone : n.bone2,
        e(1, 0, 0),
        0.22
      ),
        T % 2 === 0 &&
          d(
            V,
            e(z, 5.3, -0.55),
            e(z * 1.3, 5.9 + C * 0.8, -1),
            0.34,
            0.22,
            n.bone2,
            e(1, 0, 0),
            0.25
          ));
    }
    (f(M, e(0, 5.05, 1), 0.48, 0.42, 0.45, n.dark, 850),
      d(M, e(0, 5.55, 0.9), e(0, 4.6, 1.55), 0.7, 0.34, n.bone, e(1, 0, 0), 0.35));
    for (let T of [1, -1])
      (l(M, new _.OctahedronGeometry(0.1), n.vioHi, e(T * 0.2, 5.12, 1.42)),
        d(M, e(T * 0.3, 5.35, 1), e(T * 0.85, 6.15, 0.85), 0.22, 0.14, n.bone, e(0, 0, 1), 0.25),
        x(M, e(T * 0.28, 4.8, 1.3), e(T * 0.34, 4.35, 1.5), 0.08, 0.004, n.bone, 4));
    let Q = e(-1.85, 5.25, 0),
      ot = e(-3.25, 4.5, 0.35),
      tt = e(-3.75, 3.05, 0.75),
      N = e(-3.95, 1.75, 1.05);
    g(et, [Q, ot, tt], [0.6, 0.5, 0.42], n.dark, 7, n.rock);
    for (let [T, z, C] of [
      [Q, ot, 1.15],
      [ot, tt, 1.05],
    ]) {
      (d(
        et,
        T.clone().add(e(0, 0.45, 0.25)),
        z.clone().add(e(-0.15, 0.15, 0.4)),
        C,
        0.55,
        n.bone,
        e(0, 1, 0),
        0.45
      ),
        d(
          et,
          T.clone().add(e(-0.1, 0.65, -0.2)),
          z.clone().add(e(-0.5, 0.35, -0.3)),
          C * 0.8,
          0.4,
          n.bone2,
          e(0, 1, 0),
          0.45
        ));
      for (let H = 0; H < 3; H++)
        f(
          et,
          T.clone()
            .lerp(z, 0.25 + H * 0.27)
            .add(e(-0.35, 0.25 - H * 0.05, 0.2 * (H % 2 ? 1 : -1))),
          0.3,
          0.34,
          0.3,
          n.amb,
          860 + H + C * 10,
          9,
          0.3
        );
    }
    (g(et, [tt, N], [0.52, 0.7], n.dark, 7),
      f(
        et,
        tt
          .clone()
          .lerp(N, 0.45)
          .add(e(-0.1, 0.05, 0.15)),
        0.72,
        0.62,
        0.66,
        n.bone,
        868,
        14
      ));
    for (let T = 0; T < 9; T++)
      f(
        et,
        (T < 5 ? Q.clone().lerp(ot, T / 4.5) : ot.clone().lerp(tt, (T - 5) / 3.5)).add(
          e(-0.1, -0.15 + (T % 2) * 0.25, 0.55)
        ),
        0.25,
        0.3,
        0.25,
        n.amb,
        840 + T,
        9,
        0.3
      );
    (f(et, N, 1.15, 1.2, 1.05, n.amb, 870, 14, 0.22),
      [
        [-0.85, 0.45, 0.3],
        [-0.8, -0.55, 0.2],
        [-0.15, -0.9, 0.55],
        [0.55, -0.6, 0.65],
        [0.2, 0.1, 1],
        [-0.45, 0.15, 0.95],
        [-0.35, 0.95, 0.2],
        [0.45, 0.75, 0.25],
        [-0.95, -0.1, -0.45],
        [0.65, 0.05, -0.35],
      ].forEach(([T, z, C], H) =>
        f(et, N.clone().add(e(T, z, C)), 0.56, 0.54, 0.52, n.amb, 880 + H, 8, 0.18)
      ));
    for (let T = 0; T < 5; T++)
      f(
        et,
        N.clone().add(e(-0.7 + T * 0.36, 0.35 - (T % 2) * 0.5, 1.05)),
        0.2,
        0.22,
        0.2,
        n.ambHi,
        895 + T,
        8
      );
    (g(
      Y,
      [e(1.85, 5.25, 0), e(2.75, 4.2, 0.25), e(3.05, 3.4, 0.65)],
      [0.55, 0.42, 0.3],
      n.dark,
      7,
      n.rock
    ),
      d(Y, e(1.9, 5.65, 0.2), e(3, 4.2, 0.55), 0.9, 0.45, n.bone, e(0, 1, 0), 0.45));
    let X = e(2.55, 3.35, 1),
      J = 3,
      P = (T, z, C = 0) =>
        e(X.x + a(z) * T * J * 0.95, X.y + o(z) * T * J, X.z + (1 - T * T) * 1 - C);
    [
      [0, 0.36, 4],
      [0.36, 0.68, 7],
      [0.68, 1, 10],
    ].forEach(([T, z, C], H) => {
      for (let G = 0; G < C; G++) {
        let U = -Math.PI * 0.56 + (G * Math.PI * 1.12) / C,
          st = U + (Math.PI * 1.12) / C,
          B = 0.012,
          ht = (G + H) % 3 === 0 ? n.vio2 : (G + H) % 3 === 1 ? n.vio : n.mir,
          at = [P(T + B, U + B), P(z - B, U + B), P(z - B, st - B), P(T + B, st - B)],
          gt = P((T + z) / 2, (U + st) / 2, -0.16);
        (p(Y, [...at, gt, ...at.map((ut) => ut.clone().add(e(0, 0, -0.24)))], ht),
          x(Y, at[1], at[2], 0.06, 0.06, n.bone, 4),
          x(Y, at[0], at[1], 0.045, 0.045, n.bone2, 4),
          H === 2 &&
            d(
              Y,
              P(0.98, (U + st) / 2),
              P(1.3 + (G % 2) * 0.1, (U + st) / 2 + 0.05),
              0.55,
              0.24,
              G % 2 ? n.vio2 : n.vio,
              e(-o(U), a(U), 0),
              0.22
            ));
      }
    });
    for (let T = 0; T < 6; T++) R(Y, P(0.52, -1.3 + T * 0.52, -0.3), 0.16, 0.34, n.vioHi);
    return w(
      h(
        E,
        (T, z, C) => {
          let H = C * r;
          if (z === "walk")
            ((T.legL.rotation.x = 0.26 * o(H)),
              (T.legR.rotation.x = -0.26 * o(H)),
              (T.legL.position.y += 0.3 * Math.max(0, a(H))),
              (T.legR.position.y += 0.3 * Math.max(0, -a(H))),
              (T.legB.rotation.x = 0.2 * o(H * 2)),
              (T.torso.position.y += 0.16 * Math.abs(a(H)) - 0.08),
              (T.torso.rotation.z = 0.045 * o(H)),
              (T.hammer.rotation.x = 0.2 * o(H)),
              (T.shield.rotation.x = -0.12 * o(H)));
          else if (z === "attack") {
            let G = v(C);
            ((T.hammer.rotation.x = -2.2 * G),
              (T.hammer.position.y += 0.5 * G),
              (T.torso.rotation.x = C < 0.6 ? -0.18 * G : 0.3 * Math.max(0, 1 - (C - 0.75) / 0.25)),
              (T.shield.rotation.y = -0.5 * G),
              (T.head.rotation.x = -0.25 * G));
          } else
            ((T.torso.position.y += 0.07 * o(H)),
              (T.hammer.rotation.x = 0.07 * o(H)),
              (T.shield.rotation.x = -0.04 * o(H)),
              (T.head.rotation.y = 0.3 * o(H)));
        },
        { idle: 12, walk: 20, attack: 20 },
        1
      ),
      Tm
    );
  }
  return { b01: S, ...Vx(s, Tm, Ox) };
}
function qx(s) {
  let {
      THREE: t,
      V: e,
      std: n,
      glowMat: i,
      add: r,
      grp: o,
      block: a,
      box: c,
      cyl: l,
      ball: u,
      torus: h,
      taper: p,
      rock: d,
      shard: f,
      spike: x,
      eye: g,
      tooth: m,
      joint: y,
      rig: b,
      pad: w,
      M: k,
    } = s,
    _ = Math.sin,
    v = Math.cos,
    R = Math.PI * 2,
    S = e(0, 1, 0),
    E = { flatShading: !0 },
    V = n(11061486, 0.08, 0.92, { emissive: 1587814, emissiveIntensity: 0.6, ...E }),
    M = n(5945599, 0.12, 0.2, { emissive: 678592, emissiveIntensity: 0.75, ...E }),
    et = n(525836, 0.15, 0.7, E),
    Y = n(2827824, 0.75, 0.25, E),
    j = n(16754744, 0.18, 0.15, { emissive: 10111488, emissiveIntensity: 0.7, ...E }),
    K = i(16738832, 1.6),
    Q = i(9305898, 1.5),
    ot = i(11561727, 1.6),
    tt = i(16753178, 1.5),
    N = k.cyan,
    X = () => new t.Group();
  function J() {
    let B = X(),
      ht = y(B, "body", e(0, 0.5, 0));
    r(ht, u(0.34, 8, 6), j, e(0, 0.5, 0));
    for (let at = 0; at < 8; at++) {
      let gt = (at * R) / 8;
      x(
        ht,
        e(v(gt) * 0.28, 0.5 + (at % 2 ? 0.14 : -0.14), _(gt) * 0.28),
        e(v(gt), at % 2 ? 0.6 : -0.6, _(gt)),
        0.34,
        0.05,
        k.rock2
      );
    }
    for (let at = 0; at < 3; at++)
      p(ht, e(0, 0.28, 0), e((at - 1) * 0.22, -0.18, -0.45), 0.045, 0.005, tt, 4);
    return b(
      B,
      (at, gt, ut) => {
        let St = ut * R;
        ((at.body.rotation.y = St),
          (at.body.position.y += 0.06 * _(St * 2)),
          at.body.scale.setScalar(1 + 0.1 * _(St * 3)));
      },
      { idle: 12, walk: 12 },
      3.6
    );
  }
  function P() {
    let B = X(),
      ht = y(B, "base"),
      at = y(ht, "core", e(0, 0.1, 0));
    for (let gt = 0; gt < 10; gt++) {
      let ut = (gt * R) / 10;
      (d(
        ht,
        e(_(ut) * 1.15, 0.28, v(ut) * 1.15),
        e(0.42, 0.36 + (gt % 3) * 0.14, 0.42),
        1300 + gt,
        gt % 2 ? k.rock : k.rock2,
        0,
        0.3,
        0
      ),
        gt % 3 === 0 &&
          f(
            ht,
            e(_(ut) * 1.25, 0.5, v(ut) * 1.25),
            e(_(ut) * 0.6, 1, v(ut) * 0.6),
            0.9,
            0.13,
            k.crystal2
          ));
    }
    return (
      r(ht, l(0.92, 0.12, "y", 12), et, e(0, 0.1, 0)),
      r(at, h(0.6, 0.06, "y", 20), K, e(0, 0.18, 0)),
      r(at, h(0.3, 0.05, "y", 16), K, e(0, 0.2, 0)),
      b(
        B,
        (gt, ut, St) => {
          let It = St * R;
          gt.core.scale.setScalar(1 + 0.14 * _(It));
        },
        { idle: 16, walk: 16 },
        3.8
      )
    );
  }
  function L() {
    let B = X(),
      ht = y(B, "base");
    for (let at = 0; at < 3; at++)
      d(ht, e(0, 0.18, (at - 1) * 0.48), e(0.46, 0.28, 0.36), 1400 + at, Y, 0, 0.28, 0);
    for (let [at, gt, ut, St] of [
      [0, -0.48, 2, -0.08],
      [0.06, 0.02, 2.55, 0.05],
      [-0.05, 0.48, 1.85, 0.12],
      [0.2, -0.22, 1.2, 0.35],
      [-0.22, 0.26, 1.3, -0.35],
    ])
      f(ht, e(at, 0.2, gt), e(St, 1, St * 0.4), ut, ut * 0.14, k.crystal2);
    return b(B, () => {}, { idle: 1, walk: 1 }, 3.9);
  }
  function T() {
    let B = X(),
      ht = y(B, "base"),
      at = y(B, "mast", e(0, 1.7, 0)),
      gt = y(B, "core", e(0, 0.75, -0.95)),
      ut = n(11845844, 0.28, 0.82),
      St = i(5963712, 1.4);
    (w(ht, 1.3, N),
      r(ht, l(0.62, 0.95, "y", 6, 0.54), ut, e(0, 0.78, 0)),
      r(ht, h(0.6, 0.035, "y", 6), St, e(0, 1, 0)),
      r(ht, l(0.54, 0.2, "y", 6, 0.3), k.armor2, e(0, 1.36, 0)));
    let It = (yt) => {
        let kt = o(ht, e(_(yt) * 0.9, 0, v(yt) * 0.9), [0, yt, 0]);
        return (
          r(kt, a(0.5, 0.42, 0.62, 0.56, 0.6, { c: 0.08 }), k.armor, e(0, 0.62, 0)),
          r(kt, c(0.3, 0.06, 0.03, 0.008), St, e(0, 0.72, 0.29)),
          kt
        );
      },
      it = It(R / 3);
    (r(it, a(0.62, 0.66, 0.7, 0.74, 0.08, { c: 0.04 }), ut, e(0, 0.98, 0)),
      r(it, l(0.02, 0.5, "y", 6), k.steel, e(0.18, 1.25, 0.1)),
      r(it, u(0.07, 8, 6), St, e(0.18, 1.52, 0.1)),
      r(it, l(0.14, 0.05, "y", 10), k.steel, e(-0.15, 1.1, -0.05)),
      It(-R / 3),
      r(gt, l(0.3, 0.08, "y", 10), k.black, e(-0.78, 0.98, -0.45)),
      r(gt, u(0.24, 10, 8), ot, e(-0.78, 1.18, -0.45)),
      r(gt, h(0.32, 0.022, "y", 20), N, e(-0.78, 1.18, -0.45)));
    for (let yt = 0; yt < 3; yt++) {
      let kt = (yt * R) / 3;
      p(
        gt,
        e(-0.78 + v(kt) * 0.3, 1, -0.45 + _(kt) * 0.3),
        e(-0.78 + v(kt) * 0.12, 1.45, -0.45 + _(kt) * 0.12),
        0.025,
        0.012,
        k.steel,
        5
      );
    }
    let Z = It(Math.PI);
    for (let yt of [-0.16, 0.16]) r(Z, c(0.2, 0.26, 0.3, 0.03), k.warn, e(yt, 1.04, 0));
    return (
      r(ht, c(0.4, 0.5, 0.1, 0.02), k.black, e(0, 0.62, 0.6)),
      r(ht, c(0.3, 0.04, 0.04, 0.008), N, e(0, 0.9, 0.66)),
      r(at, l(0.03, 0.85, "y", 6), k.steel, e(0, 1.85, 0)),
      r(at, h(0.26, 0.016, "y", 24), N, e(0, 2.05, 0)),
      r(at, h(0.16, 0.014, "y", 18), St, e(0, 2.22, 0)),
      r(at, u(0.06, 8, 6), k.red, e(0, 2.32, 0)),
      b(
        B,
        (yt, kt, Pt) => {
          let Rt = Pt * R;
          ((yt.mast.rotation.y = Rt), (yt.core.position.y += 0.03 * _(Rt * 2)));
        },
        { idle: 32 },
        4.6
      )
    );
  }
  function z() {
    let B = X(),
      ht = y(B, "base"),
      at = y(B, "vane", e(0, 1.6, 0));
    w(ht, 1, N);
    for (let gt = 0; gt < 4; gt++) {
      let ut = (gt * R) / 4 + Math.PI / 4;
      p(
        ht,
        e(_(ut) * 0.68, 0.25, v(ut) * 0.68),
        e(_(ut) * 0.5, 1.3, v(ut) * 0.5),
        0.06,
        0.05,
        k.steel,
        6
      );
    }
    return (
      r(ht, l(1.18, 0.3, "y", 8, 0.35), k.armor, e(0, 1.45, 0)),
      r(ht, h(1.17, 0.035, "y", 8), N, e(0, 1.31, 0)),
      r(ht, l(0.35, 0.22, "y", 8), k.armor2, e(0, 1.68, 0)),
      r(at, l(0.025, 0.4, "y", 6), k.steel, e(0, 1.95, 0)),
      r(at, c(0.44, 0.12, 0.03, 0.008), k.warn, e(0.12, 2.1, 0)),
      r(ht, c(0.34, 0.45, 0.3, 0.05), k.armor2, e(0, 0.55, 0)),
      b(
        B,
        (gt, ut, St) => {
          gt.vane.rotation.y = St * R;
        },
        { idle: 24 },
        3.5
      )
    );
  }
  function C() {
    let B = X(),
      ht = y(B, "base"),
      at = y(B, "dish", e(0, 1.6, 0));
    return (
      w(ht, 0.8, ot),
      r(ht, l(0.3, 1.1, "y", 8, 0.18), k.armor, e(0, 0.9, 0)),
      r(ht, h(0.3, 0.03, "y", 16), ot, e(0, 0.8, 0)),
      r(at, l(0.16, 0.2, "z", 14, 0.78), k.armor2, e(0, 1.9, 0.1), [-0.4, 0, 0]),
      r(at, h(0.76, 0.035, "z", 24), ot, e(0, 1.95, 0.2), [-0.4, 0, 0]),
      f(at, e(0, 1.95, 0.3), e(0, 0.4, 1), 0.65, 0.11, k.crystal2),
      r(at, c(0.2, 0.5, 0.2, 0.04), k.black, e(0, 1.6, -0.05)),
      b(
        B,
        (gt, ut, St) => {
          gt.dish.rotation.y = St * R;
        },
        { idle: 40 },
        3.5
      )
    );
  }
  function H() {
    let B = X(),
      ht = y(B, "base"),
      at = y(B, "spark", e(0, 3, 0));
    (w(ht, 0.6, k.orange), p(ht, e(0, 0.3, 0), e(0, 3, 0), 0.16, 0.04, k.steel, 8));
    for (let [gt, ut] of [
      [1.1, 0.34],
      [1.75, 0.28],
      [2.35, 0.22],
    ])
      r(ht, h(ut, 0.04, "y", 18), k.orange, e(0, gt, 0));
    for (let gt = 0; gt < 3; gt++) {
      let ut = (gt * R) / 3;
      p(
        ht,
        e(_(ut) * 0.5, 0.3, v(ut) * 0.5),
        e(_(ut) * 0.08, 1.4, v(ut) * 0.08),
        0.035,
        0.025,
        k.armor2,
        5
      );
    }
    return (
      r(at, new t.OctahedronGeometry(0.17), N, e(0, 3.1, 0)),
      b(
        B,
        (gt, ut, St) => {
          let It = St * R;
          ((gt.spark.rotation.y = It), gt.spark.scale.setScalar(1 + 0.25 * _(It * 4)));
        },
        { idle: 24 },
        3.5
      )
    );
  }
  function G() {
    let B = X(),
      ht = y(B, "base"),
      at = y(B, "ring", e(0, 1.45, 0));
    (w(ht, 1, N),
      r(ht, l(0.55, 0.6, "y", 10), k.armor2, e(0, 0.6, 0)),
      r(ht, u(0.45, 14, 10), k.armor, e(0, 1.05, 0)));
    for (let gt = 0; gt < 3; gt++) {
      let ut = (gt * R) / 3;
      (p(
        ht,
        e(_(ut) * 0.78, 0.3, v(ut) * 0.78),
        e(_(ut) * 0.72, 1.55, v(ut) * 0.72),
        0.08,
        0.06,
        k.steel,
        6
      ),
        r(ht, u(0.13, 8, 6), N, e(_(ut) * 0.72, 1.64, v(ut) * 0.72)));
    }
    return (
      r(at, h(0.72, 0.045, "y", 32), N, e(0, 1.45, 0)),
      r(at, h(0.5, 0.025, "y", 26), k.steel, e(0, 1.55, 0), [0.25, 0, 0]),
      b(
        B,
        (gt, ut, St) => {
          let It = St * R;
          ((gt.ring.rotation.y = It), (gt.ring.position.y += 0.12 * _(It)));
        },
        { idle: 24 },
        3.5
      )
    );
  }
  function U() {
    let B = X(),
      ht = y(B, "base"),
      at = y(B, "fan", e(0, 1.45, 0)),
      gt = i(8060762, 1.3);
    w(ht, 1, gt);
    for (let ut of [-0.42, 0.42])
      (r(ht, l(0.34, 1, "y", 10), k.armor, e(ut, 0.8, -0.15)),
        r(ht, h(0.36, 0.035, "y", 16), gt, e(ut, 0.65, -0.15)),
        r(ht, h(0.36, 0.03, "y", 16), k.black, e(ut, 1.1, -0.15)));
    (r(ht, c(0.9, 0.3, 0.5, 0.06), k.armor2, e(0, 0.48, 0.45)),
      r(ht, c(0.6, 0.12, 0.03, 0.008), gt, e(0, 0.5, 0.72)),
      r(ht, l(0.4, 0.24, "y", 14), k.black, e(0, 1.4, 0.1)));
    for (let ut = 0; ut < 4; ut++) {
      let St = (ut * R) / 4;
      r(at, c(0.3, 0.03, 0.12, 0.006), k.steel, e(_(St) * 0.18, 1.55, 0.1 + v(St) * 0.18), [
        0,
        St + Math.PI / 2,
        0.2,
      ]);
    }
    return b(
      B,
      (ut, St, It) => {
        ut.fan.rotation.y = It * R;
      },
      { idle: 12 },
      3.5
    );
  }
  function st() {
    let B = X(),
      ht = y(B, "base"),
      at = y(B, "fan", e(0, 1.55, 0)),
      gt = i(9103615, 1.3);
    (w(ht, 1, gt), r(ht, c(0.7, 0.9, 0.7, 0.1), k.armor, e(0, 0.75, 0)));
    for (let ut = -3; ut <= 3; ut++)
      for (let St of [1, -1])
        r(ht, c(0.06, 0.7, 0.34, 0.008), k.steel, e(St * 0.52, 0.75, ut * 0.11 * 1.1));
    (r(ht, c(0.5, 0.08, 0.03, 0.006), gt, e(0, 0.95, 0.37)),
      r(ht, c(0.5, 0.08, 0.03, 0.006), gt, e(0, 0.65, 0.37)),
      r(ht, h(0.48, 0.06, "y", 24), k.armor2, e(0, 1.5, 0)));
    for (let ut = 0; ut < 5; ut++) {
      let St = (ut * R) / 5;
      r(at, c(0.36, 0.025, 0.13, 0.005), k.steel, e(_(St) * 0.22, 1.5, v(St) * 0.22), [
        0,
        St + Math.PI / 2,
        0.25,
      ]);
    }
    return (
      r(at, u(0.1, 8, 6), gt, e(0, 1.54, 0)),
      b(
        B,
        (ut, St, It) => {
          ut.fan.rotation.y = It * R;
        },
        { idle: 12 },
        3.5
      )
    );
  }
  return {
    ...Wx(Em(s)),
    ...Gx(Em(s)),
    spore: J,
    tunnel: P,
    wall: L,
    vien_cong_nghe: T,
    mai_che: z,
    radar: C,
    thu_loi: H,
    cach_ly: G,
    loc_khi: U,
    tan_nhiet: st,
  };
}
function Xx(s, t) {
  let { THREE: e, V: n, grp: i, joint: r, rig: o } = s,
    a = Math.sin,
    c = Math.cos,
    l = Math.PI * 2,
    u = (_) => n(_[0], _[1], _[2]);
  function h(_, v, R, S, E, V) {
    let M = new e.Group(),
      et = Qr(_.tex, v, R, E, V),
      Y = {};
    for (let [j, K, Q] of S) Y[j] = r(K ? Y[K] : M, j, u(Q || _.joints[j]));
    for (let [j, K] of Object.entries(_.parts)) Y[j].add(new e.Mesh(K, et));
    return M;
  }
  let p = {},
    d = (_, v, R, S, E = 3.5, V = {}) => {
      t[_] &&
        (p[_] = () => {
          let M = t[_],
            et = typeof V == "function" ? V(M) : V;
          return o(h(M, 3133695, 0, v), R, S, E, et);
        });
    },
    f = (_, v) => ({ aim: v, pivot: n(0, 0, _.joints.turret[2]) }),
    x = [
      ["torso"],
      ["arms", "torso"],
      ["head", "torso"],
      ["thL"],
      ["shL", "thL"],
      ["thR"],
      ["shR", "thR"],
    ],
    g = (_) => (v, R, S) => {
      let E = S * l,
        V = _ === "ban_tia" || _ === "ong_phong",
        M = _ === "ban_tia" ? 0.8 : 1;
      if (R === "walk") {
        for (let [et, Y] of [
          ["L", 0],
          ["R", Math.PI],
        ])
          ((v["th" + et].rotation.x = -0.5 * M * a(E + Y)),
            (v["sh" + et].rotation.x = 0.85 * M * Math.max(0, c(E + Y))));
        ((v.torso.position.y += 0.04 * Math.abs(c(E)) - 0.025),
          (v.torso.rotation.x = 0.08),
          (v.torso.rotation.y = 0.07 * a(E)));
      } else if (R === "fire") {
        let et = (1 - S) * (1 - S);
        if (
          ((v.arms.position.z -= (V ? 0.2 : 0.09) * et),
          (v.torso.rotation.x = -(V ? 0.1 : 0.04) * et),
          _ === "ban_tia")
        ) {
          let Y = 0.9 * (1 - S * S * S);
          ((v.torso.rotation.y = -Y), (v.head.rotation.y = Y));
        }
        v.rarm &&
          ((v.rarm.rotation.x = 0.28 * a(S * Math.PI)),
          (v.arms.rotation.x = -0.18 * a(S * Math.PI)));
      } else
        ((v.torso.position.y += 0.012 * a(E)),
          (v.head.rotation.y = 0.28 * a(E)),
          (v.arms.rotation.x = 0.02 * a(E)),
          v.rarm && ((v.rarm.rotation.y = 0.12 * a(E)), (v.rarm.rotation.x = 0.05 * a(E * 2))));
    },
    m = { idle: 8, walk: 16, fire: 6 };
  const origD = d,
    xLinks = {
      "ban_tia": [
        ["rifle", "arms"],
        ["lock", "rifle"],
      ],
      "ong_phong": [
        ["tube", "arms"],
        ["vent", "tube"],
      ],
      "cong_binh": [
        ["tool", "arms"],
        ["claw", "rarm"],
        ["bit", "tool"],
      ],
      "khien": [
        ["shield", "armL"],
        ["hammer", "armR"],
      ],
      "phao_thu": [
        ["rackr", "podr"],
        ["rackl", "podl"],
      ],
      "xe_tang": [
        ["optic", "turret"],
        ["hub0R", "hull"],
        ["hub1R", "hull"],
        ["hub2R", "hull"],
        ["hub3R", "hull"],
        ["hub4R", "hull"],
        ["hub0L", "hull"],
        ["hub1L", "hull"],
        ["hub2L", "hull"],
        ["hub3L", "hull"],
        ["hub4L", "hull"],
      ],
      "phao": [["ram", "gun"]],
      "ten_lua": [["bank", "pod"]],
      "phong_khong": [
        ["left", "gun"],
        ["right", "gun"],
        ["scan", "radar"],
      ],
      "phun_lua": [["igniter", "nozzle"]],
    };
  function newRig(key, links, base, clips, scale = 3.5, meta = {}) {
    const more = xLinks[key];
    if (!more) return origD(key, links, base, clips, scale, meta);
    const seq = { ...clips, idle: 32, walk: 32, fire: key === "ten_lua" ? 72 : 40 };
    if (key === "phao_thu") seq.attack = 36;
    if (["ban_tia", "ong_phong", "khien"].includes(key)) seq.ready = 24;
    const opts = (asset) => {
      const o = typeof meta === "function" ? meta(asset) : meta;
      if (o.aim) o.aim.push(...more.filter(([k, p]) => p !== "hull").map(([k]) => k));
      return o;
    };
    function animate(J, C, t) {
      const walk = C === "walk",
        idle = C === "idle",
        fire = C === "fire",
        r = C === "ready",
        tau = 2 * Math.PI,
        w = tau * t,
        s = Math.sin,
        c = Math.cos,
        smooth = (x) => {
          x = Math.max(0, Math.min(1, x));
          return x * x * (3 - 2 * x);
        },
        bump = (a, b) => smooth((t - a) / (b - a)) * (1 - smooth((t - b) / (b - a))),
        kick = fire ? (1 - t) ** 3 * (0.48 + 0.86 * s(Math.min(Math.PI, 10 * t))) : 0,
        breath = idle ? s(w) : 0,
        step = walk ? s(w) : 0,
        q = r ? smooth(t) : fire ? 1 : 0;
      if (walk || idle || key === "phao" || key === "ten_lua" || key === "phao_thu") base(J, C, t);
      if (walk && J.thL) {
        for (let side of ["L", "R"]) {
          let th = J["th" + side],
            sh = J["sh" + side];
          let foot = sh.userData.p0
            .clone()
            .sub(th.userData.p0)
            .applyQuaternion(th.quaternion)
            .add(th.position);
          let min = 99;
          for (let z of [-0.185, 0.25]) {
            let p = n(0, 0, z)
              .sub(sh.userData.p0)
              .applyQuaternion(sh.quaternion)
              .applyQuaternion(th.quaternion)
              .add(foot);
            min = Math.min(min, p.y);
          }
          th.position.y -= Math.min(0, min) * 0.86;
        }
      }
      if (key === "ban_tia") {
        let h = q;
        if (!walk) {
          J.torso.rotation.y = -1.065 * h + 0.033 * breath;
          J.torso.position.y -= 0.034 * h;
          J.head.rotation.y = 1.065 * h + 0.158 * breath;
          J.head.rotation.x = 0.103 * h - 0.047 * kick;
          J.head.position.z += 0.041 * h;
          J.head.position.x -= 0.045 * h;
          J.arms.quaternion.setFromAxisAngle(
            n(0.486, 0, -0.874),
            -0.377 * h - 0.055 * kick + 0.012 * breath
          );
          J.arms.position.z -= 0.047 * kick;
          J.arms.position.x -= 0.084 * kick;
        }
        let slide = fire ? bump(0.21, 0.49) : 0;
        J.lock.position.x -= 0.114 * slide;
        J.lock.position.y += 0.063 * slide;
        J.lock.position.z -= 0.062 * slide;
        J.rifle.position.x -= 0.023 * kick;
        J.rifle.position.z -= 0.012 * kick;
      } else if (key === "ong_phong") {
        let cycle = fire ? bump(0.22, 0.55) : 0;
        J.vent.rotation.z = cycle * 1.57;
        J.tube.position.z -= 0.093 * kick;
        J.arms.rotation.x += 0.095 * (1 - q) - 0.1 * kick + 0.025 * step;
        J.torso.rotation.x += 0.038 * q - 0.084 * kick;
        J.head.rotation.y += 0.17 * q;
        J.head.position.x += 0.067 * q;
        J.arms.position.z -= 0.062 * kick;
        J.torso.position.y -= 0.035 * cycle;
      } else if (key === "cong_binh") {
        const pulse = fire ? s(Math.PI * t) ** 2 : 0;
        J.rarm.rotation.y += -0.065 * pulse + 0.095 * breath;
        J.rarm.rotation.x += 0.054 * pulse;
        J.claw.rotation.x = 0.46 * pulse + 0.13 * breath;
        J.claw.rotation.z = -0.47 * pulse;
        J.tool.rotation.x = -0.32 * pulse - 0.073 * step;
        J.tool.rotation.y = -0.27 * pulse;
        J.tool.position.z += 0.078 * pulse;
        J.bit.rotation.z = fire ? 2 * w : 0;
        J.bit.position.z += 0.055 * pulse;
        J.arms.rotation.x += 0.18 * step;
        J.head.rotation.x = 0.24 * pulse;
        J.torso.rotation.x += 0.103 * pulse;
      } else if (key === "khien") {
        const lift = fire ? smooth(t / 0.33) * (1 - smooth((t - 0.36) / 0.22)) : 0,
          hit = fire ? bump(0.41, 0.6) : 0,
          guard = fire ? 1 - 0.7 * lift : r ? smooth(t) : 0;
        J.armR.rotation.x += -2.2 * lift + 0.09 * hit;
        J.armR.rotation.z -= 0.12 * lift;
        J.hammer.rotation.x = -0.39 * lift + 0.14 * hit;
        J.hammer.position.y += 0.04 * lift;
        J.armL.rotation.x -= 0.246 * guard;
        J.shield.rotation.x = 0.217 * guard;
        J.shield.rotation.y = -0.45 * guard;
        J.shield.position.x -= 0.26 * guard;
        J.armL.position.z += 0.13 * guard;
        J.torso.rotation.y += -0.36 * lift + 0.255 * hit;
        J.torso.rotation.x += 0.21 * hit - 0.09 * lift;
        J.torso.position.y -= 0.12 * hit;
        J.head.rotation.y += 0.27 * lift - 0.17 * hit;
      } else if (key === "phao_thu") {
        for (let d of [-1, 1]) {
          let side = d === 1 ? "l" : "r",
            gun = J["spin" + side],
            rack = J["rack" + side],
            arm = J[d === 1 ? "armL" : "armR"];
          const pulse = fire ? bump(d === 1 ? 0.11 : 0, d === 1 ? 0.36 : 0.25) : 0;
          rack.position.z -= 0.091 * pulse;
          J["pod" + side].rotation.x -= 0.17 * pulse;
          if (C === "attack") {
            gun.rotation.z = w * 3 * d;
            gun.position.z -= 0.083 * (0.5 + 0.5 * d * s(3 * w));
            arm.rotation.x = -0.07 + 0.019 * d * s(3 * w);
          }
          if (fire) {
            gun.rotation.z = w * d;
            arm.position.z -= 0.09 * pulse;
          }
          if (idle) arm.rotation.x += 0.03 * breath;
        }
      } else if (key === "xe_tang") {
        for (let h in J) if (h.startsWith("hub")) J[h].rotation.x = walk ? w : 0;
        J.optic.rotation.y = 0.82 * breath + 0.22 * step;
        J.gun.position.z -= 0.683 * kick;
        J.gun.rotation.x = -0.061 * kick + 0.019 * breath;
        J.hull.position.y += 0.043 * kick;
        J.hull.rotation.x -= 0.024 * kick;
        J.turret.position.z -= 0.109 * kick;
        J.hull.rotation.z = 0.012 * step;
        J.turret.rotation.z = 0.009 * step;
      } else if (key === "phao") {
        const lock = fire ? bump(0.34, 0.59) : 0;
        J.ram.position.z -= 0.39 * kick;
        J.ram.position.y -= 0.073 * kick;
        J.gun.rotation.x += 0.082 * lock + 0.012 * breath;
        J.hull.position.y -= 0.045 * lock;
        for (let j = 0; j < 4; j++) {
          let leg = J["leg" + j],
            v = walk ? 1 : C === "pack" ? smooth((t - 0.3) / 0.7) : 0;
          leg.position.y += 0.194 * v + 0.065 * kick;
        }
        if (fire) for (let j = 0; j < 4; j++) J["leg" + j].position.y -= 0.031 * kick;
      } else if (key === "ten_lua") {
        let power = fire ? smooth(t / 0.13) * (1 - smooth((t - 0.87) / 0.13)) : 0;
        J.bank.position.z += 0.109 * s(6 * w) * power;
        J.bank.rotation.x = -0.028 * power * s(6 * w);
        J.pod.position.y -= 0.14 * power;
        J.pod.rotation.x += 0.023 * breath;
        J.hull.rotation.z = 0.026 * step + 0.015 * power * c(w * 6);
        J.turret.rotation.z = 0.027 * step;
      } else if (key === "phong_khong") {
        J.scan.rotation.x = 0.21 * breath;
        J.radar.rotation.y = fire ? 0.52 * t : w;
        let h = fire ? s(Math.PI * t) : 0;
        J.gun.rotation.x = -0.15 * h + 0.045 * breath;
        for (let d of [-1, 1]) {
          let k = J[d < 0 ? "left" : "right"],
            f = h * (0.5 + 0.5 * d * s(2 * w));
          k.position.z -= 0.19 * f;
          k.position.y -= 0.098 * f;
        }
        J.turret.position.z -= 0.061 * kick;
        J.hull.rotation.z = 0.022 * step;
      } else if (key === "phun_lua") {
        let h = fire ? s(Math.PI * t) ** 2 : 0;
        J.igniter.rotation.z = fire ? w : 0;
        J.igniter.position.z = 0.051 * h + J.igniter.userData.p0.z;
        J.nozzle.rotation.y = 0.19 * h * s(w);
        J.nozzle.rotation.x = -0.053 * h + 0.015 * breath;
        J.nozzle.position.z -= 0.039 * h * Math.abs(s(w * 4));
        J.hull.rotation.z = 0.018 * step;
        J.turret.rotation.x = -0.022 * h;
      }
    }
    origD(key, [...links, ...more], animate, seq, scale, opts);
  }

  d = newRig;
  const xrLinks = [
    ["torso"],
    ["head", "torso"],
    ...["R", "L"].flatMap((side) => [
      ["th" + side],
      ["sh" + side, "th" + side],
      ...["pad", "upper", "lower"].map((k) => [k + side, "torso"]),
    ]),
    ["gun", "torso"],
    ["bolt", "gun"],
    ["mag", "gun"],
    ["handR", "gun"],
    ["handL", "gun"],
  ];
  function xrPose(J, clip, t) {
    const pi = Math.PI,
      sin = Math.sin,
      cos = Math.cos,
      w = 2 * pi * t,
      walk = clip === "walk",
      idle = clip === "idle",
      shot = clip === "fire",
      load = clip === "reload",
      ramp = (q) => {
        q = Math.min(1, Math.max(0, q));
        return q * q * (3 - 2 * q);
      },
      aim = clip === "raise" ? ramp(t) : walk || idle || load ? 0 : 1,
      kick = shot ? Math.pow(1 - t, 3) * (0.28 + 0.92 * sin(Math.min(pi, t * 7))) : 0,
      bounce = walk ? sin(w) : 0,
      breath = idle ? sin(w) : 0,
      swap = load ? sin(pi * t) ** 2 : 0,
      G = J.gun;
    J.torso.position.y += 0.009 * breath + 0.024 * Math.abs(bounce) - 0.008 * kick;
    J.torso.rotation.x = walk ? 0.1 : 0.025 * aim - 0.04 * kick;
    J.torso.rotation.y = 0.064 * bounce;
    J.head.rotation.y = 0.21 * breath - 0.04 * bounce + 0.055 * aim;
    J.head.rotation.x = 0.085 * aim + 0.19 * swap - 0.068 * kick;
    J.head.position.x -= 0.064 * aim;
    J.head.position.z += 0.029 * aim;
    G.position.set(
      -0.207 + 0.085 * aim,
      1.54 + 0.056 * aim + 0.007 * breath + 0.014 * bounce - 0.03 * swap,
      0.216 - 0.107 * aim - 0.062 * kick
    );
    G.rotation.set(
      0.4 * (1 - aim) - 0.086 * kick + 0.022 * breath + 0.065 * bounce - 0.41 * swap,
      1.115 * (1 - aim) + 0.05 * bounce - 0.49 * swap,
      -0.02 * (1 - aim) + 0.48 * swap,
      "YXZ"
    );
    J.bolt.position.z -= 0.049 * kick;
    let pull = load ? ramp((t - 0.22) / 0.17) * (1 - ramp((t - 0.57) / 0.16)) : 0,
      reach = load ? ramp((t - 0.05) / 0.19) * (1 - ramp((t - 0.75) / 0.2)) : 0;
    J.mag.position.set(0.075 * pull, -0.265 * pull, -0.046 * pull);
    J.mag.rotation.z = 0.21 * pull;
    J.handL.position.set(
      0.02 * reach + 0.11 * pull,
      -0.061 * reach - 0.265 * pull,
      -0.063 * reach - 0.046 * pull
    );
    for (let side of ["R", "L"]) {
      let right = side === "R",
        sg = right ? -1 : 1,
        A = J["upper" + side],
        F = J["lower" + side],
        pad = J["pad" + side],
        S = A.position.clone(),
        rest = F.userData.p0.clone(),
        V = right ? n(-0.13, 1.334, 0.18) : n(0.29, 1.22, 0.204),
        grip = right ? n(-0.034, -0.124, 0.178) : n(0.064, -0.139, 0.422).add(J.handL.position);
      grip.applyQuaternion(G.quaternion).add(G.position);
      let E = rest.clone().lerp(right ? n(-0.36, 1.337, 0.068) : n(0.191, 1.35, 0.242), aim);
      E.z -= 0.054 * kick;
      E.y += 0.018 * bounce - 0.095 * pull * (right ? 0 : 1);
      E.x += sg * 0.055 * swap;
      function align(j, p0, p1) {
        let scale = p1.length() / p0.length();
        j.quaternion.setFromUnitVectors(p0.normalize(), p1.normalize());
        return scale;
      }
      let a = align(A, rest.clone().sub(S), E.clone().sub(S)),
        b = align(F, V.sub(rest), grip.clone().sub(E));
      A.scale.y = a;
      F.scale.setScalar(Math.min(1.26, Math.max(0.87, b)));
      F.position.copy(E).lerp(grip, 0.5 * (1 - F.scale.x / b));
      pad.rotation.x = -0.24 * aim + 0.07 * kick;
      pad.rotation.z = sg * 0.05 * aim;
      if (walk) {
        let v = w + (right ? pi : 0);
        J["th" + side].rotation.x = -0.49 * sin(v);
        J["sh" + side].rotation.x = 0.77 * Math.max(0, cos(v));
      }
    }
  }
  (d(
    "xa_thu",
    xrLinks,
    xrPose,
    { idle: 24, walk: 32, raise: 16, aim: 2, fire: 20, reload: 42 },
    3.48
  ),
    d("ban_tia", x, g("ban_tia"), { idle: 8, walk: 16, fire: 10 }),
    d("ong_phong", x, g("ong_phong"), m),
    d("cong_binh", [...x, ["rarm", "torso"]], g("cong_binh"), m));
  let y = [["thL"], ["shL", "thL"], ["thR"], ["shR", "thR"]],
    b = (_, v) => {
      let R = v * l;
      for (let [S, E] of [
        ["L", 0],
        ["R", Math.PI],
      ])
        ((_["th" + S].rotation.x = -0.42 * a(R + E)),
          (_["sh" + S].rotation.x = 0.62 * Math.max(0, c(R + E))));
      ((_.torso.position.y += 0.06 * Math.abs(c(R)) - 0.035),
        (_.torso.rotation.y = 0.07 * a(R)),
        (_.torso.rotation.x = 0.05),
        (_.armL.rotation.x = 0.1 * a(R)),
        (_.armR.rotation.x = -0.12 * a(R)));
    };
  (d(
    "khien",
    [["torso"], ["armL", "torso"], ["armR", "torso"], ["head", "torso"], ...y],
    (_, v, R) => {
      let S = R * l;
      if (v === "walk") b(_, R);
      else if (v === "fire") {
        let E = R < 0.4 ? R / 0.4 : 1 - (R - 0.4) / 0.6;
        ((_.armR.rotation.x = R < 0.4 ? -1.5 * E : 0.5 * a(((R - 0.4) / 0.6) * Math.PI)),
          (_.torso.rotation.y = -0.35 * E),
          (_.torso.rotation.x = R > 0.4 ? 0.2 * a(((R - 0.4) / 0.6) * Math.PI) : 0));
      } else
        ((_.torso.position.y += 0.015 * a(S)),
          (_.head.rotation.y = 0.22 * a(S)),
          (_.armR.rotation.x = 0.03 * a(S)));
    },
    { idle: 8, walk: 16, fire: 10 }
  ),
    d(
      "phao_thu",
      [
        ["torso"],
        ["armL", "torso"],
        ["armR", "torso"],
        ["head", "torso"],
        ["podl", "torso"],
        ["podr", "torso"],
        ["spinl", "armL"],
        ["spinr", "armR"],
        ...y,
      ],
      (_, v, R) => {
        let S = R * l;
        if (v === "walk") b(_, R);
        else if (v === "fire") {
          let E = 1 - R;
          ((_.podl.position.z -= 0.25 * E),
            (_.podr.position.z -= 0.25 * E),
            (_.podl.rotation.x = -0.1 * E),
            (_.podr.rotation.x = -0.1 * E),
            (_.torso.rotation.x = -0.1 * E));
        } else
          v === "attack"
            ? ((_.spinl.rotation.z = S),
              (_.spinr.rotation.z = -S),
              (_.armL.position.z += 0.04 * a(S * 3)),
              (_.armR.position.z -= 0.04 * a(S * 3)),
              (_.torso.rotation.x = -0.02 + 0.01 * a(S * 2)))
            : ((_.torso.position.y += 0.015 * a(S)), (_.head.rotation.y = 0.2 * a(S)));
      },
      { idle: 8, walk: 16, fire: 6, attack: 8 }
    ),
    d(
      "xe_tang",
      [["hull"], ["turret"], ["gun", "turret"]],
      (_, v, R) => {
        let S = R * l;
        if (v === "walk")
          ((_.hull.position.y += 0.022 * Math.abs(a(S * 2))),
            (_.hull.rotation.x = 0.006 * a(S * 3)),
            (_.turret.position.y += 0.028 * Math.abs(a(S * 2))));
        else if (v === "fire") {
          let E = (1 - R) * (1 - R);
          ((_.gun.position.z -= 0.6 * E),
            (_.turret.position.z -= 0.14 * E),
            (_.hull.rotation.x = -0.03 * E));
        } else _.hull.position.y += 0.008 * a(S);
      },
      { idle: 8, walk: 8, fire: 10 },
      2.53,
      (_) => f(_, ["turret", "gun"])
    ));
  let w = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ];
  (d(
    "phao",
    [["hull"], ["turret"], ["gun", "turret"], ["leg0"], ["leg1"], ["leg2"], ["leg3"]],
    (_, v, R) => {
      let S = (Q, ot, tt) => {
          let N = Math.max(0, Math.min(1, (tt - Q) / (ot - Q)));
          return N * N * (3 - 2 * N);
        },
        E = v === "pack" ? R : v === "walk" ? 1 : 0,
        V = S(0.3, 1, E),
        et = -0.35 * (1 - S(0, 0.6, E)),
        Y = 0,
        j = 0;
      v === "fire" &&
        ((Y = R < 0.07 ? R / 0.07 : Math.pow(Math.max(0, 1 - (R - 0.07) / 0.75), 2)),
        (j = R > 0.55 ? a(((R - 0.55) / 0.45) * Math.PI) : 0));
      let K = 0.42 * V;
      ((_.hull.position.y += K),
        (_.turret.position.y += K),
        w.forEach(([Q, ot], tt) => {
          let N = _["leg" + tt],
            X = n(-ot * 0.707, 0, Q * 0.707),
            J = -0.26 * V;
          if (v === "walk") {
            let P = R * l + (tt % 2) * Math.PI,
              L = Math.max(0, a(P));
            ((J += 0.2 * L), (N.position.z += 0.14 * c(P)));
          }
          (v === "fire" && (J += -0.035 * Y),
            N.quaternion.setFromAxisAngle(X, J),
            (N.position.y += K));
        }),
        v === "walk" &&
          ((_.hull.position.y += 0.03 * Math.abs(a(R * l))),
          (_.turret.position.y += 0.04 * Math.abs(a(R * l)))),
        v === "fire" &&
          ((et -= 0.1 * Y),
          (_.gun.position.z -= 0.55 * Y * 0.94),
          (_.gun.position.y -= 0.55 * Y * 0.34),
          (_.turret.position.z -= 0.16 * Y),
          (_.hull.position.y -= 0.06 * Y),
          (_.hull.rotation.x = -0.03 * Y + 0.008 * j)),
        (_.gun.rotation.x = et));
    },
    { idle: 1, walk: 12, pack: 32, fire: 40 },
    3.5,
    (_) => f(_, ["turret", "gun"])
  ),
    d(
      "ten_lua",
      [["hull"], ["turret"], ["pod", "turret"], ["w0"], ["w1"], ["w2"], ["w3"]],
      (_, v, R) => {
        let S = R * l;
        if (v === "walk") {
          for (let E = 0; E < 4; E++) _["w" + E].rotation.x = S;
          ((_.hull.position.y += 0.02 * a(S * 4)), (_.turret.position.y += 0.02 * a(S * 4)));
        } else if (v === "fire") {
          let E = Math.min(1, R / 0.14) * Math.min(1, (1 - R) / 0.14),
            V = Math.abs(a(R * 6 * Math.PI));
          ((_.pod.rotation.x = -0.26 * E),
            (_.pod.position.y += 0.22 * E),
            (_.pod.position.z -= 0.2 * E * V),
            (_.turret.position.y += 0.08 * E),
            (_.hull.rotation.x = -0.02 * E * V),
            (_.hull.position.y -= 0.03 * E * V));
        } else _.hull.position.y += 0.006 * a(S);
      },
      { idle: 8, walk: 24, fire: 48 },
      3.5,
      (_) => f(_, ["turret", "pod"])
    ),
    d(
      "phong_khong",
      [
        ["hull"],
        ["turret"],
        ["gun", "turret"],
        ["radar", "turret"],
        ["wL0"],
        ["wL1"],
        ["wR0"],
        ["wR1"],
      ],
      (_, v, R) => {
        let S = R * l;
        if (((_.radar.rotation.y = S), v === "walk")) {
          for (let E of ["wL0", "wL1", "wR0", "wR1"]) _[E].rotation.x = S;
          ((_.hull.position.y += 0.02 * a(S * 4)), (_.turret.position.y += 0.02 * a(S * 4)));
        } else if (v === "fire") {
          let E = (1 - R) * Math.abs(a(S * 2));
          ((_.gun.position.z -= 0.18 * E),
            (_.gun.position.y -= 0.08 * E),
            (_.turret.position.y += 0.02 * (1 - R) * a(S * 3)));
        }
      },
      { idle: 16, walk: 16, fire: 8 },
      3.5,
      (_) => f(_, ["turret", "gun", "radar"])
    ));
  let k = ["L", "R"].flatMap((_) => [0, 1, 2, 3, 4, 5].map((v) => "w" + _ + v));
  return (
    d(
      "phun_lua",
      [["hull"], ["turret"], ["nozzle", "turret"], ...k.map((_) => [_])],
      (_, v, R) => {
        let S = R * l;
        if (v === "walk") {
          for (let E of k) _[E].rotation.x = S;
          ((_.hull.position.y += 0.018 * Math.abs(a(S * 2))),
            (_.turret.position.y += 0.022 * Math.abs(a(S * 2))));
        } else
          v === "fire"
            ? ((_.nozzle.position.z -= 0.05 * Math.abs(a(S * 5))),
              (_.turret.position.y += 0.012 * a(S * 7)),
              (_.hull.rotation.x = -0.012))
            : (_.hull.position.y += 0.006 * a(S));
      },
      { idle: 8, walk: 16, fire: 12 },
      3.5,
      (_) => f(_, ["turret", "nozzle"])
    ),
    p
  );
}
function $x(s, t) {
  let { THREE: e, V: n, joint: i, rig: r } = s,
    o = Math.sin,
    a = Math.cos,
    c = Math.PI * 2,
    l = {};
  function u(b, w, k, _) {
    t[b] &&
      (l[b] = () => {
        let v = t[b],
          R = new e.Group(),
          S = Qr(v.tex, 16723846, 0.13),
          E = {},
          V = Object.keys(v.parts).sort((Y, j) => (w[Y] ? 1 : 0) - (w[j] ? 1 : 0));
        for (let Y of V) {
          let j = v.joints[Y],
            K = w[Y] && E[w[Y]];
          E[Y] = i(K || R, Y, n(j[0], j[1], j[2]));
          let Q = v.parts[Y];
          E[Y].add(new e.Mesh(Q, S));
        }
        let M = new e.Box3();
        for (let Y of Object.values(v.parts)) (Y.computeBoundingBox(), M.union(Y.boundingBox));
        let et = M.getSize(new e.Vector3());
        return r(R, _(Math.max(et.x, et.z), et.y), k, 1);
      });
  }
  let h = (b, w, k) => {
      b[w] && k(b[w]);
    },
    p =
      (b = {}) =>
      (w, k) =>
      (_, v, R) => {
        let S = R * c,
          E = w * (b.stride ?? 0.075),
          V = k * (b.lift ?? 0.09);
        if (v === "walk") {
          for (let [M, et] of [
            ["legsA", 0],
            ["legsB", Math.PI],
          ])
            h(_, M, (Y) => {
              ((Y.position.z += E * o(S + et)), (Y.position.y += V * Math.max(0, a(S + et))));
            });
          ((_.body.position.y += k * 0.025 * Math.abs(o(S))), (_.body.rotation.z += 0.045 * o(S)));
        } else if (v === "attack") {
          let M = o(R * Math.PI);
          ((_.body.position.z += w * 0.11 * M), (_.body.rotation.x += (b.rear ?? -0.2) * M));
          for (let et of ["legsA", "legsB"])
            h(_, et, (Y) => {
              Y.position.z += w * 0.04 * M;
            });
          b.pulse && _.body.scale.setScalar(1 + b.pulse * Math.abs(o(S * 3)));
        } else
          ((_.body.position.y += k * 0.016 * o(S)),
            b.pulse && _.body.scale.setScalar(1 + b.pulse * 0.4 * o(S * 2)),
            h(_, "legsA", (M) => {
              M.position.y += k * 0.008 * Math.max(0, o(S));
            }));
        h(_, "orb", (M) => {
          ((M.position.y += k * 0.03 * o(S)),
            v === "attack" && M.scale.setScalar(1 + 0.25 * o(R * Math.PI)));
        });
      },
    d = { legsA: null, legsB: null };
  (u("bo", d, { idle: 6, walk: 12, attack: 8 }, p({ stride: 0.09, lift: 0.12 })),
    u("gai", d, { idle: 8, walk: 12, attack: 8 }, p({ rear: 0.26 })),
    u("no", d, { idle: 8, walk: 12, attack: 8 }, p({ pulse: 0.1, rear: 0.05 })),
    u("giap", d, { idle: 6, walk: 12, attack: 8 }, p({ stride: 0.06, lift: 0.07, rear: 0.16 })),
    u(
      "me",
      d,
      { idle: 8, walk: 16, attack: 10 },
      p({ stride: 0.05, lift: 0.07, pulse: 0.045, rear: -0.1 })
    ),
    u(
      "te",
      { orb: "body" },
      { idle: 16, walk: 16, attack: 16 },
      p({ stride: 0.08, lift: 0.06, rear: -0.12 })
    ));
  let f = ["FL", "FR", "BL", "BR"],
    x = { head: "body" };
  (u("khuyen", x, { idle: 8, walk: 16, attack: 10 }, (b, w) => (k, _, v) => {
    let R = v * c;
    if (_ === "walk")
      ([0, 0.7, 2.6, 3.3].forEach((S, E) =>
        h(k, f[E], (V) => {
          ((V.rotation.x = -0.42 * o(R + S)), (V.position.y += w * 0.035 * Math.max(0, a(R + S))));
        })
      ),
        (k.body.position.y += w * 0.03 * o(R * 2)),
        (k.body.rotation.x = 0.05 * o(R + 1)),
        h(k, "head", (S) => {
          S.rotation.x = -0.08 * o(R + 1);
        }));
    else if (_ === "attack") {
      let S = o(v * Math.PI);
      ((k.body.position.z += b * 0.09 * S),
        h(k, "head", (E) => {
          E.rotation.x = -0.34 * S + 0.3 * Math.max(0, o(v * c));
        }),
        h(k, "FL", (E) => {
          E.rotation.x = -0.6 * S;
        }),
        h(k, "FR", (E) => {
          E.rotation.x = -0.38 * S;
        }));
    } else
      h(k, "head", (S) => {
        ((S.rotation.y = 0.16 * o(R)), (S.rotation.x = 0.04 * o(R * 2)));
      });
  }),
    u("coc", x, { idle: 8, walk: 16, attack: 12 }, (b, w) => (k, _, v) => {
      let R = v * c;
      if (_ === "walk") {
        let S = Math.max(0, o(R)),
          E = w * 0.14 * S;
        ((k.body.position.y += E), (k.body.rotation.x = -0.09 * o(R * 2) * S));
        for (let V of f)
          h(k, V, (M) => {
            ((M.position.y += E * 0.45), (M.rotation.x = (V[0] === "B" ? 0.34 : -0.26) * S));
          });
      } else if (_ === "attack") {
        let S = o(v * Math.PI);
        (h(k, "head", (E) => {
          (E.scale.setScalar(1 + 0.12 * S),
            (E.rotation.x = -0.18 * o(v * c)),
            (E.position.z += b * 0.05 * S));
        }),
          (k.body.position.z -= b * 0.03 * S));
      } else
        h(k, "head", (S) => {
          S.scale.setScalar(1 + 0.025 * o(R));
        });
    }));
  let g = { head: "body", armL: "body", armR: "body" },
    m = (b) => (w, k) => (_, v, R) => {
      let S = R * c;
      if (v === "walk") {
        for (let [E, V] of [
          ["L", 1],
          ["R", -1],
        ])
          (h(_, "leg" + E, (M) => {
            ((M.rotation.x = -b.step * V * o(S)),
              (M.position.y += k * 0.03 * Math.max(0, V * a(S))));
          }),
            h(_, "arm" + E, (M) => {
              M.rotation.x = b.swing * V * o(S);
            }));
        ((_.body.position.y += k * 0.018 * Math.abs(a(S)) - k * 0.009),
          (_.body.rotation.y = 0.06 * o(S)),
          (_.body.rotation.z = 0.03 * o(S)));
      } else if (v === "attack") {
        let E = R < 0.55 ? o(((R / 0.55) * Math.PI) / 2) : Math.max(0, 1 - (R - 0.55) / 0.16),
          V = R > 0.66 ? o(((R - 0.66) / 0.34) * Math.PI) : 0;
        for (let M of ["armL", "armR"])
          h(_, M, (et) => {
            et.rotation.x = -b.raise * E + 0.22 * V;
          });
        ((_.body.rotation.x = -0.14 * E + 0.18 * V),
          h(_, "head", (M) => {
            M.rotation.x = -0.2 * E;
          }));
      } else
        ((_.body.position.y += k * 0.007 * o(S)),
          h(_, "head", (E) => {
            E.rotation.y = 0.18 * o(S);
          }),
          h(_, "armL", (E) => {
            E.rotation.x = 0.04 * o(S);
          }),
          h(_, "armR", (E) => {
            E.rotation.x = -0.04 * o(S);
          }));
    };
  (u("cu", g, { idle: 8, walk: 20, attack: 16 }, m({ step: 0.26, swing: 0.24, raise: 0.95 })),
    u("chua", g, { idle: 8, walk: 20, attack: 18 }, m({ step: 0.3, swing: 0.2, raise: 1.1 })));
  let y = (b) => (w, k) => (_, v, R) => {
    let S = R * c,
      E = v === "attack" ? o(R * Math.PI) : 0,
      V = b.flap * o(S * (b.beats ?? 1));
    (h(_, "wingL", (M) => {
      M.rotation.z = V + 0.12 * E;
    }),
      h(_, "wingR", (M) => {
        M.rotation.z = -V - 0.12 * E;
      }),
      (_.body.position.y += k * 0.05 * -a(S * (b.beats ?? 1))),
      (_.body.rotation.x = b.dive * E + (v === "walk" ? 0.04 : 0)),
      v === "attack" && (_.body.position.z += w * 0.08 * E));
  };
  return (
    u(
      "doi",
      { wingL: "body", wingR: "body" },
      { idle: 12, walk: 12, attack: 12 },
      y({ flap: 0.5, dive: 0.38 })
    ),
    u(
      "phi",
      { wingL: "body", wingR: "body" },
      { idle: 12, walk: 16, attack: 16 },
      y({ flap: 0.17, dive: 0.24 })
    ),
    l
  );
}
function Yx(s, t) {
  const { THREE: T, V: V, joint: joint, rig: rig } = s,
    models = {},
    pi = Math.PI,
    tau = 2 * pi,
    sin = Math.sin,
    cos = Math.cos;
  const smooth = (x) => {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  };
  for (const key of [
    "base",
    "pod",
    "nha_linh",
    "nha_may",
    "nghien_cuu",
    "vien_cong_nghe",
    "xuong_thep",
    "xuong_tinh",
    "xuong_plasma",
    "quan_sat",
    "tru",
    "sieu_phao",
    "sua_chua",
    "mai_che",
    "radar",
    "thu_loi",
    "cach_ly",
    "loc_khi",
    "tan_nhiet",
  ])
    if (t[key])
      models[key] = () => {
        const w = t[key],
          root = new T.Group(),
          parts = {},
          gun = key === "tru" || key === "sieu_phao";
        w.tex.colorSpace = T.NoColorSpace;
        const mat = new T.ShaderMaterial({
          uniforms: {
            number: {
              value: [
                "base",
                "pod",
                "nha_linh",
                "nha_may",
                "nghien_cuu",
                "vien_cong_nghe",
                "xuong_thep",
                "xuong_tinh",
                "xuong_plasma",
                "quan_sat",
                "tru",
                "sieu_phao",
                "sua_chua",
                "mai_che",
                "radar",
                "thu_loi",
                "cach_ly",
                "loc_khi",
                "tan_nhiet",
              ].indexOf(key),
            },
            stoneMap: { value: w.tex },
          },
          vertexShader: `attribute float occl;
attribute vec3 restPos;
attribute vec3 restNormal;
varying vec3 coord,axisN,nor;
varying vec2 st;
varying float shade;
void main(){
 vec4 p=vec4(position,1.);
 vec3 n=normal;
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 n=mat3(instanceMatrix)*n;
 #endif
 coord=restPos;axisN=restNormal;nor=normalMatrix*n;st=uv;shade=occl;
 gl_Position=projectionMatrix*modelViewMatrix*p;
}
`,
          fragmentShader: `uniform float number;
uniform sampler2D stoneMap;
varying vec3 coord,axisN,nor;
varying vec2 st;
varying float shade;
vec3 illuminate(){
 vec3 n=normalize(nor), bn=normalize(axisN),v=abs(bn);
 vec2 plane=vec2(coord.x,1.-coord.y),tile=vec2(0.);
 if(bn.z<0.){plane.x=1.-plane.x;tile.x=2.;}
 if(v.x>v.z && v.x>v.y){plane.x=bn.x>0.?1.-coord.z:coord.z;tile=bn.x>0.?vec2(1.,0.):vec2(0.,1.);}
 if(v.y>=max(v.x,v.z)){plane=vec2(coord.x,bn.y>0.?coord.z:1.-coord.z);tile=vec2(bn.y>0.?1.:2.,1.);}
 vec2 q=(tile+clamp(plane,.008,.992))*vec2(.25,.5);
 vec3 paint=texture2D(stoneMap,q).rgb;
 vec3 albedo=texture2D(stoneMap,vec2(.75,0.)+st*vec2(.25,.5)).rgb;
 float id=floor(st.x*4.)+4.*floor(st.y*4.);
 float lum=dot(paint,vec3(.299,.587,.114));
 float cut=length(paint-vec3(lum));
 float edge=smoothstep(.11,.43,cut);
 float spec=pow(max(dot(n,normalize(vec3(-.47,.56,.72))),0.),27.);
 float light=.67+.39*max(dot(n,normalize(vec3(-.44,.75,.52))),0.)+.29*max(dot(n,normalize(vec3(.86,.57,-.4))),0.);
 float rim=pow(1.-abs(n.z),3.);
 float ao=.37+.63*shade;
 float chip=clamp((lum-.26)*1.24,-.15,.56);
 vec3 metal=mix(albedo,paint,.53+.20*edge)+chip*.17;
 if(id==0.||id==4.||id==15.)metal=mix(metal,albedo,.53);
 if(id==3.)metal=mix(metal,albedo,.29);
 if(id==5.||id==6.||id==12.||id==13.)metal=albedo*(.71+.71*lum)+.12*paint;
 float glint=clamp((lum-.22)*2.,.0,1.);
 vec3 col=metal*light*ao+vec3(.79,.89,1.)*((.12+.32*glint)*rim+.27*spec)*ao+paint*.16*edge;
 if((id>=7.&&id<=11.)||id==14.){
  vec3 f=texture2D(stoneMap,vec2(.75,.5)+vec2(fract(coord.x*2.13+coord.z*.76),fract(coord.y*2.7))*vec2(.25,.5)).rgb;
  float z=dot(f,vec3(.33));
  col=albedo*(.7+z*.81+.25*light)+(.065+spec*.64+rim*.79+glint*.25)*vec3(.83,.93,1.);
 if(id==9.)col=vec3(1.,.085,.022)*(.9+.51*z)+.42*spec;
 if(id==10.)col=vec3(.72,.16,1.)*(.61+z+glint*.24)+vec3(.56,.33,.68)*(.54*spec+.55*rim);
 if(id==14.)col=vec3(.048,.47,.98)*(.7+z+spec)+vec3(.2,.61,.78)*rim;
 if(number==8.&&id==11.){
  vec2 uv=vec2(.5+(coord.x-.5)*.77,.5-(coord.y-.603)*1.07);
  vec3 plasma=texture2D(stoneMap,vec2(.75,.5)+clamp(uv,.015,.985)*vec2(.25,.5)).rgb;
  float gas=plasma.g;
  col=vec3(.013,.102,.064)+vec3(.024,.73,.31)*gas+vec3(.7,1.,.83)*pow(gas,5.)+.112*spec+rim*vec3(.06,.6,.28);
 }
 if(number==0.&&(id==14.||id==7.)){
  float energy=clamp(.58*lum+.11+z*.84+spec*.32,.0,1.);
  col=vec3(.01,.42,.89)*energy+vec3(.034,.38,.51)*rim+vec3(.18,.64,.77)*glint;
 }
 if(number==5.&&id==14.)col=vec3(.03,.54,.78)*(.36+lum+.29*z)+vec3(.19,.44,.66)*rim;
 if(number==4.&&id==9.){
   float e=.4+.54*light*ao;
   col=coord.y>.81 ? vec3(.78,.095,.058)*e+spec*.32+paint*.16 : vec3(.69,.61,.5)*e+spec*.24+paint*.21;
 }
 if(id==9.&&number==1.)col=vec3(1.,.059,.022)*(.63+.4*light)+vec3(1.,.7,.55)*(.42*spec+.3*pow(max(n.y,0.),3.));
 if(id==10.)col=mix(col,paint,.12);
 if(number==6.&&id==9.)col=vec3(1.,.53,.033)+vec3(.4,.56,.2)*z;
 }
 return max(col,vec3(.006));
}

void main(){
 gl_FragColor=vec4(pow(max(illuminate(),vec3(.0)),vec3(2.2)),1.);
 #include <colorspace_fragment>
}`,
          side: T.DoubleSide,
        });
        mat.userData.art = true;
        mat.emissive = new T.Color(0);
        mat.emissiveIntensity = 0;
        mat.color = new T.Color(0xffffff);
        mat.map = w.tex;
        const hull = new T.Box3();
        for (const g of Object.values(w.parts)) {
          g.computeBoundingBox();
          hull.union(g.boundingBox);
        }
        const size = hull.getSize(new T.Vector3()),
          v = new T.Vector3();
        for (const g of Object.values(w.parts))
          if (!g.attributes.restPos) {
            const pos = g.attributes.position,
              coord = pos.clone();
            for (let i = 0; i < pos.count; i++) {
              v.fromBufferAttribute(pos, i).sub(hull.min).divide(size);
              coord.setXYZ(i, v.x, v.y, v.z);
            }
            g.setAttribute("restPos", coord);
            g.setAttribute("restNormal", g.attributes.normal.clone());
          }
        for (let [j, geo] of Object.entries(w.parts)) {
          const parent = j.startsWith("acc")
            ? "gun"
            : j === "pitch"
              ? "dish"
              : j.startsWith("arm") && !j.endsWith("0")
                ? j.slice(0, -1) + (Number(j.slice(-1)) - 1)
                : j === "gun"
                  ? "turret"
                  : j === "hook"
                    ? "crane"
                    : key === "base" && !["tracks", "body"].includes(j)
                      ? "body"
                      : null;
          parts[j] = joint(parts[parent] || root, j, V(...w.joints[j]));
          parts[j].add(new T.Mesh(geo, mat));
        }
        const clips = { idle: 96 };
        if (gun) clips.fire = 48;
        if (key === "pod" || key === "nha_linh") clips.open = 60;
        if (key === "base") Object.assign(clips, { pack: 72, walk: 60 });
        function pose(J, c, t) {
          let a = t * tau,
            p = sin(a),
            b = cos(a),
            slide = smooth(t),
            rise = (1 - b) * 0.5;
          if (J.fanY) J.fanY.rotation.y = a * 3;
          if (J.pitch) J.pitch.rotation.x = 0.15 * sin(2 * a);
          if (J.dish && key !== "nha_linh")
            J.dish.rotation.y =
              key === "quan_sat"
                ? a
                : key === "radar"
                  ? 1.17 * p
                  : key === "nha_linh"
                    ? 0.26 * p
                    : 0.59 * p;
          if (key === "base") {
            let k = c === "pack" ? slide : c === "walk" ? 1 : 0;
            J.body.position.y += k * 1.19 + (c === "walk" ? 0.054 * sin(a * 2) : 0);
            J.tracks.scale.y = 0.001 + 0.999 * k;
            J.tracks.position.y -= 0.04 * (1 - k);
            J.core.rotation.y = a;
            J.core.position.y += 0.18 * sin(2 * a);
            J.ringA.rotation.set(0.26 * p, 0, 0.26 * (b - 1));
            J.ringB.rotation.y = -a;
          }
          if (key === "pod" && c === "open")
            for (let j = 0; j < 4; j++) {
              let u = j * pi * 0.5;
              J["door" + j].quaternion.setFromAxisAngle(V(cos(u), 0, -sin(u)), 2.125 * slide);
            }
          if (key === "nha_linh") {
            let v = c === "open" ? smooth(t / 0.36) * smooth((1 - t) / 0.36) : 0;
            for (let j = 0; j < 7; j++) {
              let q = J["slat" + j];
              q.position.y += (6 - j) * 0.365 * v;
              q.position.z += 0.148 * j * v;
            }
          }
          if (key === "nha_may") {
            J.crane.position.x += 2.41 * p;
            J.hook.scale.y = 0.89 + 0.13 * cos(a * 2);
          }
          if (J.rocket) J.rocket.position.y += 0.21 * rise;
          if (J.swirl) {
            J.swirl.rotation.y = a;
            J.swirl.position.y += 0.137 * sin(2 * a);
          }
          if (key === "xuong_thep") {
            for (let d of [-1, 1]) J["gate" + d].position.x += d * 0.67 * rise;
            J.core.scale.y = 1 + 0.075 * sin(4 * a);
          }
          if (J.drum) {
            J.drum.rotation.x = -a * 2;
            J.bob.position.y += 0.16 * sin(3 * a);
          }
          if (gun && c === "fire") {
            let kick = smooth(t / 0.12) * (1 - smooth((t - 0.12) / 0.78));
            let pitch = key === "tru" ? 0.063 : 0.215,
              dist = (key === "tru" ? 0.61 : 1.32) * kick;
            J.gun.position.z -= cos(pitch) * dist;
            J.gun.position.y -= sin(pitch) * dist;
            J.turret.position.z -= 0.19 * kick;
          }

          if (key === "sua_chua")
            for (let d of [-1, 1])
              for (let j = 0; j < 3; j++)
                J["arm" + d + "_" + j].rotation.z =
                  d * (j === 1 ? -0.54 : 0.36) * sin(a - 0.54 * j);
          if (key === "mai_che")
            for (let j = 0; j < 10; j++) {
              let u = (j * pi) / 5;
              J["roof" + j].quaternion.setFromAxisAngle(V(cos(u), 0, -sin(u)), -0.048 * (1 - b));
            }
          if (key === "thu_loi")
            for (let j = 0; j < 3; j++) {
              let q = J["coil" + j];
              q.rotation.y = a * (j === 1 ? -1 : 1);
              q.position.y += 0.088 * sin(a * 2 - j);
            }
          if (key === "cach_ly") for (let d of [-1, 1]) J["ion" + d].rotation.x = 0.22 * sin(a * d);
          if (J.gem) {
            J.gem.rotation.y = a;
            J.gem.position.y += 0.113 * p;
            J.scan.rotation.z = a;
          }
          if (J.sample0)
            for (let j = 0; j < 3; j++) {
              let q = J["sample" + j];
              q.rotation.y = a;
              q.position.y += 0.093 * sin(a + j);
            }
          if (J.fanZ1) {
            J.fanZ1.rotation.z = 3 * a;
            J.fanZ2.rotation.z = -3 * a;
          }
          if (key === "tan_nhiet")
            for (let j = -1; j <= 1; j++) J["fin" + j].rotation.x = 0.11 * sin(a - 0.36 * j);
        }
        return rig(
          root,
          pose,
          clips,
          1,
          gun ? { aim: ["turret", "gun", "acc0", "acc1", "acc2", "acc3"], pivot: V() } : {}
        );
      };
  return models;
}

function jx(s, t) {
  let { THREE: e, V: n, joint: i, rig: r } = s,
    o = Math.sin,
    a = Math.cos,
    c = Math.PI,
    l = c * 2,
    u = {};
  function h(k, _, v, R, S = [16723846, 0.13]) {
    t[k] &&
      (u[k] = () => {
        let E = t[k],
          V = new e.Group(),
          M = Qr(E.tex, S[0], S[1]),
          et = {},
          Y = (Q) => (_[Q] ? 1 + Y(_[Q]) : 0);
        for (let Q of Object.keys(E.parts).sort((ot, tt) => Y(ot) - Y(tt))) {
          let ot = E.joints[Q],
            tt = _[Q] && et[_[Q]];
          ((et[Q] = i(tt || V, Q, n(ot[0], ot[1], ot[2]))), et[Q].add(new e.Mesh(E.parts[Q], M)));
        }
        let j = new e.Box3();
        for (let Q of Object.values(E.parts)) (Q.computeBoundingBox(), j.union(Q.boundingBox));
        let K = j.getSize(new e.Vector3());
        return r(V, R(Math.max(K.x, K.z), K.y), v, 1);
      });
  }
  let p = (k, _, v) => {
      k[_] && v(k[_]);
    },
    d = (k) => o(c * Math.min(1, Math.max(0, k))),
    f = (k) =>
      k < 0.5
        ? -o(((k / 0.5) * c) / 2)
        : k < 0.66
          ? -1 + ((k - 0.5) / 0.16) * 2
          : Math.max(0, 1 - (k - 0.66) / 0.34),
    x = (k, _, v, R, S, E) => {
      for (let [V, M] of [
        ["legsA", 0],
        ["legsB", c],
      ])
        p(k, V, (et) => {
          ((et.position.z += v * S * o(_ + M)), (et.position.y += R * E * Math.max(0, a(_ + M))));
        });
    },
    g = (k, _ = "body") => Object.fromEntries(k.map((v) => [v, _])),
    m = {
      chest: "body",
      neck: "chest",
      head: "neck",
      jaw: "head",
      crown: "body",
      paulL: "chest",
      paulR: "chest",
      armR: "chest",
      foreR: "armR",
      handR: "foreR",
      armL: "chest",
      foreL: "armL",
      handL: "foreL",
      shield: "handL",
      tail: "body",
      orbit: "body",
    };
  for (let k = 1; k <= 4; k++)
    ((m["fr" + k + "a"] = "handR"), (m["fr" + k + "b"] = "fr" + k + "a"));
  for (let k = 0; k < 8; k++) ((m["sk" + k] = "body"), (m["sk" + k + "b"] = "sk" + k));
  let y = n(1, 0, 0),
    b = n(0.073, 0.388, 0.919);
  (h("s04", m, { idle: 24, walk: 24, attack: 24 }, (k, _) => (v, R, S) => {
    let E = S * l,
      V = R === "walk",
      M = R === "attack" ? d(S) : 0;
    ((v.body.position.y += V ? _ * 0.012 * (1 + o(2 * E)) : _ * 0.018 * (1 + o(E)) + _ * 0.06 * M),
      (v.body.rotation.x = V ? 0.08 : -0.04 * M),
      (v.body.rotation.z = V ? 0.03 * o(E) : 0),
      (v.chest.rotation.y = 0.05 * o(E) + 0.12 * M),
      (v.chest.rotation.x = 0.02 * o(E + 1) - 0.14 * M),
      (v.neck.rotation.x = 0.04 * o(E + 0.6) - 0.1 * M),
      (v.head.rotation.y = (V ? 0.08 : 0.2) * o(E) - 0.12 * M),
      (v.head.rotation.x = 0.04 * o(2 * E) + 0.2 * M),
      (v.jaw.rotation.x = 0.1 * Math.max(0, o(2 * E)) + 0.42 * M),
      (v.crown.rotation.y = R === "attack" ? S * l : 0.3 * o(E)),
      (v.crown.position.y += _ * 0.007 * o(E + 1.2) + _ * 0.035 * M),
      v.crown.scale.setScalar(1 + 0.12 * M));
    for (let [et, Y] of [
      ["paulL", 1],
      ["paulR", -1],
    ])
      v[et].rotation.z = Y * (0.035 * o(E + 0.4) + 0.3 * M);
    ((v.armR.rotation.x = (V ? 0.18 : 0.07 * o(E + 1)) - 1 * M),
      (v.armR.rotation.z = -0.04 * o(E) * (1 - M)),
      (v.armR.rotation.y = -0.15 * M),
      (v.foreR.rotation.x = (V ? 0.1 : 0.07 * o(E + 1.7)) - 0.35 * M),
      (v.handR.rotation.x = 0.1 * o(E + 2.3) - 0.3 * M),
      (v.handR.rotation.y = 0.08 * o(E)));
    for (let et = 1; et <= 4; et++) {
      let Y = v["fr" + et + "a"],
        j = v["fr" + et + "b"],
        K = j.userData.p0.clone().sub(Y.userData.p0).normalize(),
        Q = K.cross(b).normalize(),
        ot = 0.2 * (0.5 + 0.5 * o(E + et * 0.8)) * (1 - M) - 0.35 * M;
      (Y.rotateOnAxis(Q, ot), j.rotateOnAxis(Q, ot * 1.4));
    }
    ((v.armL.rotation.x = 0.035 * o(E + 0.5) - 0.18 * M),
      (v.armL.rotation.y = -0.28 * M),
      (v.foreL.rotation.x = 0.025 * o(E + 1.1)),
      (v.handL.rotation.z = 0.02 * o(E)),
      (v.shield.rotation.y = 0.06 * o(E) - 0.18 * M));
    for (let et = 0; et < 8; et++) {
      let Y = (et / 8) * l,
        j = n(a(Y), 0, -o(Y)),
        K = v["sk" + et],
        Q = v["sk" + et + "b"];
      (V && (K.rotateOnAxis(y, 0.07), Q.rotateOnAxis(y, 0.1 + 0.03 * o(2 * E))),
        K.rotateOnAxis(j, -(0.035 * o((V ? 2 : 1) * E - Y) + 0.24 * M)),
        Q.rotateOnAxis(j, -(0.065 * o((V ? 2 : 1) * E - Y - 1.1) + 0.3 * M)));
    }
    ((v.tail.rotation.x = (V ? 0.14 + 0.04 * o(2 * E) : 0.035 * o(E)) - 0.22 * M),
      (v.orbit.rotation.y = R === "attack" ? S * l : 0.45 * o(E)),
      (v.orbit.position.y += _ * 0.02 * o(E * 2)),
      v.orbit.scale.setScalar(1 + 0.28 * M));
  }),
    h(
      "s05",
      g(["wingL", "wingR", "halo"]),
      { idle: 16, walk: 16, attack: 18 },
      (k, _) => (v, R, S) => {
        let E = S * l,
          V = R === "attack" ? d(S) : 0,
          M = R === "walk" ? 0.2 * o(E) : 0.09 * o(E);
        ((v.wingL.rotation.z = M + 0.42 * V),
          (v.wingR.rotation.z = -M - 0.42 * V),
          (v.halo.rotation.z = R === "attack" ? S * l : 0.25 * o(E)),
          v.halo.scale.setScalar(1 + 0.3 * V),
          R === "walk"
            ? (x(v, E, k, _, 0.05, 0.07), (v.body.position.y += _ * 0.02 * Math.abs(o(E))))
            : (v.body.position.y += _ * 0.012 * o(E)),
          (v.body.rotation.x += 0.16 * V),
          (v.body.position.y += _ * 0.05 * V));
      }
    ),
    h("s06", {}, { idle: 12, walk: 18, attack: 18 }, (k, _) => (v, R, S) => {
      let E = S * l,
        V = R === "walk" ? 0.1 : 0.14;
      if (
        ((v.whipL.rotation.z = V * o(E)),
        (v.whipR.rotation.z = -V * o(E + 0.9)),
        (v.whipL.rotation.x = 0.06 * o(E * 2)),
        (v.whipR.rotation.x = 0.06 * o(E * 2 + 1.6)),
        R === "walk")
      )
        (x(v, E, k, _, 0.055, 0.08),
          (v.body.position.y += _ * 0.018 * Math.abs(o(E))),
          (v.head.position.y += _ * 0.02 * o(E * 2)));
      else if (R === "attack") {
        let M = f(S);
        for (let et of ["whipL", "whipR"]) v[et].rotation.x = 0.85 * M;
        ((v.head.position.z += k * 0.07 * Math.max(0, M)),
          (v.head.rotation.x = -0.25 * d(S)),
          (v.body.position.z += k * 0.03 * Math.max(0, M)));
      } else ((v.body.position.y += _ * 0.01 * o(E)), (v.head.rotation.y = 0.12 * o(E)));
    }),
    h(
      "s07",
      { seg2: "seg1", head: "seg2", drill: "head" },
      { idle: 16, walk: 20, attack: 18 },
      (k, _) => (v, R, S) => {
        let E = S * l,
          V = R === "walk" ? 1.7 : 1;
        if (
          ((v.seg1.rotation.z = 0.035 * V * o(E)),
          (v.seg2.rotation.z = 0.05 * V * o(E - 0.9)),
          (v.head.rotation.z = 0.06 * V * o(E - 1.8)),
          (v.seg1.rotation.y = 0.06 * V * o(E)),
          (v.head.rotation.y = 0.1 * o(E - 1.2)),
          (v.drill.rotation.z = R === "attack" ? S * l * 4 : E),
          R === "attack")
        ) {
          let M = f(S);
          ((v.seg2.rotation.x = 0.3 * M),
            (v.head.rotation.x = 0.28 * M),
            (v.drill.position.z += k * 0.06 * Math.max(0, M)));
        }
      },
      [3133695, 0.1]
    ),
    h(
      "s08",
      {},
      { idle: 24, walk: 24, attack: 18 },
      (k, _) => (v, R, S) => {
        let E = S * l,
          V = _ * 0.04 * o(E),
          M = R === "attack" ? d(S) : 0;
        ((v.body.position.y += V + _ * 0.05 * M),
          (v.jaw.position.y += V - _ * 0.03 * M),
          v.body.scale.setScalar(1 + 0.018 * o(E * 2) + 0.07 * M),
          (v.body.rotation.y = 0.12 * o(E)),
          (v.jaw.rotation.y = -0.22 * o(E)),
          R === "walk" && ((v.body.rotation.x += 0.1), (v.jaw.rotation.x += 0.1)));
      },
      [3133695, 0.12]
    ),
    h(
      "s09",
      g(["sacs", "cannons"]),
      { idle: 16, walk: 24, attack: 18 },
      (k, _) => (v, R, S) => {
        let E = S * l;
        if (
          (v.sacs.scale.setScalar(1 + 0.025 * o(E * 2)),
          (v.sacs.rotation.z = 0.025 * o(E)),
          R === "walk")
        )
          (x(v, E, k, _, 0.06, 0.09),
            (v.body.position.y += _ * 0.018 * Math.abs(o(E))),
            (v.body.rotation.z += 0.02 * o(E)));
        else if (R === "attack") {
          let V = S < 0.2 ? S / 0.2 : Math.max(0, 1 - (S - 0.2) / 0.6);
          ((v.cannons.position.z -= k * 0.07 * V),
            (v.cannons.position.y -= _ * 0.03 * V),
            (v.body.position.z -= k * 0.03 * V),
            (v.body.rotation.x += -0.08 * V),
            v.sacs.scale.setScalar(1 + 0.12 * V));
        } else v.body.position.y += _ * 0.012 * o(E);
      },
      [16753178, 0.12]
    ),
    h(
      "s10",
      g(["head", "tanks"]),
      { idle: 16, walk: 20, attack: 24 },
      (k, _) => (v, R, S) => {
        let E = S * l;
        ((v.tanks.position.y += _ * 0.006 * o(E * 2)),
          R === "walk"
            ? (x(v, E, k, _, 0.06, 0.08),
              (v.body.position.y += _ * 0.02 * Math.abs(o(E))),
              (v.head.rotation.x = 0.05 * o(E * 2)))
            : R === "attack"
              ? ((v.head.rotation.x = -0.14 + 0.04 * o(E * 4)),
                (v.head.position.z += k * 0.02 * o(E * 2)),
                (v.body.position.y -= _ * 0.02),
                v.tanks.scale.setScalar(1 + 0.025 * o(E * 3)))
              : ((v.body.position.y += _ * 0.012 * o(E)), (v.head.rotation.y = 0.14 * o(E))));
      },
      [9305898, 0.1]
    ),
    h(
      "s11",
      {},
      { idle: 16, walk: 24, attack: 18 },
      (k, _) => (v, R, S) => {
        let E = S * l;
        if (R === "walk")
          (x(v, E, k, _, 0.035, 0.07),
            (v.body.position.y += _ * 0.018 * Math.abs(a(E)) - _ * 0.008),
            (v.body.rotation.z += 0.016 * o(E)));
        else if (R === "attack") {
          let V = S < 0.25 ? S / 0.25 : Math.max(0, 1 - (S - 0.25) / 0.7);
          ((v.body.position.y -= _ * 0.07 * V),
            (v.body.rotation.x += -0.05 * V),
            v.body.scale.set(1 + 0.03 * V, 1 - 0.04 * V, 1 + 0.03 * V));
        } else v.body.position.y += _ * 0.012 * o(E);
      },
      [9305898, 0.1]
    ),
    h(
      "b01",
      { head: "torso", armL: "torso", armR: "torso", blade: "armR" },
      { idle: 12, walk: 20, attack: 20 },
      (k, _) => (v, R, S) => {
        let E = S * l;
        if (R === "walk")
          ((v.legL.rotation.x = 0.28 * o(E)),
            (v.legR.rotation.x = -0.28 * o(E)),
            (v.legL.position.y += _ * 0.035 * Math.max(0, a(E))),
            (v.legR.position.y += _ * 0.035 * Math.max(0, -a(E))),
            (v.armL.rotation.x = -0.22 * o(E)),
            (v.armR.rotation.x = 0.22 * o(E)),
            (v.torso.position.y += _ * 0.016 * Math.abs(a(E)) - _ * 0.008),
            (v.torso.rotation.z = 0.035 * o(E)));
        else if (R === "attack") {
          let V = f(S),
            M = Math.max(0, -V),
            et = Math.max(0, V);
          ((v.armL.rotation.x = -1.7 * M - 0.55 * et),
            (v.armR.rotation.x = -1.7 * M - 0.55 * et),
            (v.torso.rotation.x = -0.14 * M + 0.26 * et),
            (v.torso.position.y -= _ * 0.05 * et),
            (v.head.rotation.x = -0.22 * M));
        } else
          ((v.torso.position.y += _ * 0.008 * o(E)),
            (v.head.rotation.y = 0.22 * o(E)),
            (v.armL.rotation.x = 0.05 * o(E)),
            (v.armR.rotation.x = 0.05 * o(E + 1)));
      },
      [16742938, 0.14]
    ));
  let w = (k, _) => (v, R, S) => {
    let E = S * l,
      V = R === "attack" ? d(S) : 0;
    (p(v, "cloakL", (M) => {
      M.rotation.y = 0.1 * o(E) + 0.45 * V;
    }),
      p(v, "cloakR", (M) => {
        M.rotation.y = -0.1 * o(E) - 0.45 * V;
      }),
      (v.halo.rotation.z = R === "attack" ? S * l : 0.14 * o(E)),
      (v.halo.position.y += _ * 0.018 * o(E * 2)),
      v.halo.scale.setScalar(1 + 0.2 * V),
      R === "walk"
        ? (x(v, E, k, _, 0.045, 0.08), (v.body.position.y += _ * 0.014 * o(E * 2)))
        : (v.body.position.y += _ * 0.012 * o(E)),
      (v.body.position.y += _ * 0.045 * V),
      (v.body.rotation.x += -0.1 * V));
  };
  return (
    h(
      "b02",
      g(["cloakL", "cloakR", "halo"]),
      { idle: 30, walk: 30, attack: 24 },
      w,
      [6351103, 0.2]
    ),
    h("b02c", g(["halo"]), { idle: 30, walk: 30, attack: 24 }, w, [9488639, 0.28]),
    h(
      "b03",
      g(["ring", "orb", "disk", "stones"]),
      { idle: 30, walk: 24, attack: 24 },
      (k, _) => (v, R, S) => {
        let E = S * l;
        if (
          ((v.disk.rotation.y = (R === "attack" ? 3 : 1) * 0.2 * o(E)),
          (v.disk.rotation.z = 0.05 * o(E)),
          R === "walk")
        )
          (x(v, E, k, _, 0.035, 0.07),
            (v.body.position.y += _ * 0.012 * o(E * 2)),
            (v.stones.rotation.z = E),
            (v.ring.rotation.z = 0.04 * o(E)));
        else if (R === "attack") {
          let V = d(S);
          ((v.ring.rotation.z = 0.35 * o(S * l)),
            v.orb.scale.setScalar(1 + 0.75 * V),
            v.disk.scale.setScalar(1 + 0.35 * V),
            (v.stones.rotation.z = S * l),
            v.stones.scale.setScalar(1 - 0.4 * V),
            (v.body.position.y += _ * 0.05 * V));
        } else
          ((v.ring.rotation.z = 0.05 * o(E)),
            v.orb.scale.setScalar(1 + 0.06 * o(E * 2)),
            v.disk.scale.setScalar(1 + 0.03 * o(E * 3)),
            (v.stones.rotation.z = 0.5 * o(E)));
      },
      [11561727, 0.12]
    ),
    h(
      "b04",
      { crown: "torso" },
      { idle: 20, walk: 24, attack: 22 },
      (k, _) => (v, R, S) => {
        let E = S * l;
        if (R === "walk")
          (x(v, E, k, _, 0.045, 0.055),
            (v.torso.position.y += _ * 0.014 * Math.abs(a(E)) - _ * 0.006),
            (v.torso.rotation.z = 0.018 * o(E)));
        else if (R === "attack") {
          let V = S < 0.6 ? S / 0.6 : Math.max(0, 1 - (S - 0.6) / 0.12),
            M = S > 0.72 ? Math.max(0, 1 - (S - 0.72) / 0.28) : 0;
          ((v.torso.position.y += _ * 0.045 * V - _ * 0.045 * M),
            (v.torso.rotation.x = -0.1 * V),
            (v.crown.position.y += _ * 0.12 * d(S)),
            (v.crown.rotation.y = 0.5 * d(S)));
        } else
          ((v.torso.position.y += _ * 0.006 * o(E)),
            (v.crown.position.y += _ * 0.012 * (1 + o(E))));
      },
      [16742938, 0.12]
    ),
    h("o_quai", {}, { idle: 24 }, () => (k, _, v) => {
      let R = v * l;
      k.core.scale.setScalar(1 + 0.12 * o(R) + 0.05 * o(R * 3));
    }),
    h(
      "spore",
      {},
      { idle: 12, walk: 12 },
      (k, _) => (v, R, S) => {
        let E = S * l;
        ((v.body.rotation.y = E),
          (v.body.position.y += _ * 0.08 * o(E * 2)),
          v.body.scale.setScalar(1 + 0.08 * o(E * 3)));
      },
      [16753178, 0.25]
    ),
    h("tunnel", {}, { idle: 16, walk: 16 }, () => (k, _, v) => {
      k.core.scale.setScalar(1 + 0.14 * o(v * l));
    }),
    h("wall", {}, { idle: 1, walk: 1 }, () => () => {}),
    u
  );
}
