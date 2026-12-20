/**
 * Hàm dựng mô hình quái (Kx).
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
function Kx(s) {
  let t = (F = 0, A = 0, I = 0) => new nt(F, A, I),
    e = (F, A, I, D = {}) => new jn({ color: F, roughness: A, metalness: I, ...D }),
    n = (F, A = 1.7) => e(329224, 0.4, 0, { emissive: F, emissiveIntensity: A }),
    i = 7,
    r = () => (i = (i * 16807) % 2147483647) / 2147483647;
  function o(F) {
    let A = document.createElement("canvas");
    A.width = A.height = 512;
    let I = A.getContext("2d");
    if (((I.fillStyle = F ? "#808080" : "#d6d6d6"), I.fillRect(0, 0, 512, 512), !F))
      for (let W = 0; W < 260; W++) {
        I.fillStyle = `rgba(${r() < 0.6 ? "0,0,0" : "255,255,255"},${0.03 + r() * 0.07})`;
        let $ = 4 + r() * 38;
        (I.beginPath(), I.arc(r() * 512, r() * 512, $, 0, 7), I.fill());
      }
    for (let W = 0; W < 24; W++) {
      let $ = Math.floor(r() * 8) * 64,
        q = Math.floor(r() * 8) * 64,
        O = (1 + Math.floor(r() * 3)) * 64,
        ct = (1 + Math.floor(r() * 2)) * 64;
      ((I.strokeStyle = F ? "#303030" : "rgba(10,12,18,.8)"),
        (I.lineWidth = 3),
        I.strokeRect($ + 0.5, q + 0.5, O, ct),
        F ||
          ((I.strokeStyle = "rgba(255,255,255,.45)"),
          (I.lineWidth = 1),
          I.strokeRect($ + 3, q + 3, O - 5, ct - 5)));
      for (let [dt, lt] of [
        [9, 9],
        [O - 9, 9],
        [9, ct - 9],
        [O - 9, ct - 9],
      ])
        ((I.fillStyle = F ? "#c0c0c0" : "rgba(30,32,40,.9)"),
          I.beginPath(),
          I.arc($ + dt, q + lt, 3.5, 0, 7),
          I.fill());
      if (r() < 0.3)
        for (let dt = 0; dt < 5; dt++)
          ((I.fillStyle = F ? "#404040" : "rgba(8,10,14,.75)"),
            I.fillRect($ + 16, q + 16 + dt * 8, Math.min(O - 32, 40), 3.5));
    }
    if (!F)
      for (let W = 0; W < 190; W++) {
        ((I.strokeStyle = r() < 0.65 ? `rgba(255,255,255,${0.25 + r() * 0.5})` : "rgba(0,0,0,.5)"),
          (I.lineWidth = r() * 1.6 + 0.3));
        let $ = r() * 512,
          q = r() * 512,
          O = r() * 6.28,
          ct = 4 + r() * 26;
        (I.beginPath(),
          I.moveTo($, q),
          I.lineTo($ + Math.cos(O) * ct, q + Math.sin(O) * ct),
          I.stroke());
      }
    let D = new gr(A);
    return ((D.wrapS = D.wrapT = mr), F || (D.colorSpace = ln), (D.anisotropy = 8), D);
  }
  let a = o(!1),
    c = o(!0),
    l = { map: a, bumpMap: c, bumpScale: 1.6 },
    u = { flatShading: !0 },
    h = {
      armor: e(8161694, 0.36, 0.7, l),
      armor2: e(4410460, 0.4, 0.7, l),
      black: e(1514017, 0.55, 0.5),
      steel: e(11122118, 0.24, 0.95),
      fabric: e(3027773, 0.92, 0.04),
      warn: e(16753434, 0.45, 0.35, l),
      tyre: e(855569, 0.85, 0.2),
      cyan: n(2284799, 1.8),
      red: n(16721968, 1.6),
      orange: n(16742938, 1.5),
      holo: e(667712, 0.3, 0, {
        emissive: 1620223,
        emissiveIntensity: 0.55,
        transparent: !0,
        opacity: 0.26,
        side: vn,
        depthWrite: !1,
      }),
      rock: e(3353154, 0.5, 0.42, u),
      rock2: e(1840678, 0.55, 0.4, u),
      crystal: e(16731533, 0.14, 0.2, { emissive: 10488392, emissiveIntensity: 0.48, ...u }),
      crystal2: e(10114559, 0.14, 0.2, { emissive: 4327600, emissiveIntensity: 0.55, ...u }),
      vein: n(16722548, 1.15),
      eye: n(16765498, 2.4),
      tooth: e(14208992, 0.35, 0.2, u),
    },
    p = new Yn({ color: 11454182, transparent: !0, opacity: 0.34 });
  function d(F) {
    let A = F.index ? F.toNonIndexed() : F,
      I = A.attributes.position,
      D = new Float32Array(I.count * 2),
      W = t(),
      $ = t(),
      q = t();
    for (let O = 0; O + 2 < I.count; O += 3) {
      (W.fromBufferAttribute(I, O),
        $.fromBufferAttribute(I, O + 1),
        q.fromBufferAttribute(I, O + 2));
      let ct = $.clone().sub(W).cross(q.clone().sub(W)),
        dt = Math.abs(ct.x),
        lt = Math.abs(ct.y),
        Ct = Math.abs(ct.z);
      [W, $, q].forEach((Ut, jt) => {
        let [ge, Ie] = dt > lt && dt > Ct ? [Ut.z, Ut.y] : lt > Ct ? [Ut.x, Ut.z] : [Ut.x, Ut.y];
        ((D[(O + jt) * 2] = ge * 0.85 + 0.13), (D[(O + jt) * 2 + 1] = Ie * 0.85 + 0.29));
      });
    }
    return (A.setAttribute("uv", new ae(D, 2)), A);
  }
  function f(F, A, I, D = t(), W) {
    !!I.map && (A = d(A));
    let q = new Jt(A, I);
    return (
      q.position.copy(D),
      W && q.rotation.set(...W),
      (q.castShadow = q.receiveShadow = !I.transparent),
      F.add(q),
      q
    );
  }
  let x = (F, A = t(), I) => {
    let D = new te();
    return (D.position.copy(A), I && D.rotation.set(...I), F && F.add(D), D);
  };
  function g(F, A, I, D, W, { c: $ = 0.03, b: q = 0.014, zt: O = 0, zb: ct = 0 } = {}) {
    let dt = [],
      lt = (Ct, Ut, jt, ge, Ie) => {
        let on = Ut / 2 - Ie,
          Gs = jt / 2 - Ie,
          ts = Math.max(0.001, Math.min($, on * 0.7, Gs * 0.7));
        for (let cl of [-1, 1])
          for (let hl of [-1, 1])
            dt.push(t(cl * on, Ct, ge + hl * (Gs - ts)), t(cl * (on - ts), Ct, ge + hl * Gs));
      };
    return (
      lt(-W / 2, I, D, ct, q),
      lt(-W / 2 + q, I, D, ct, 0),
      lt(W / 2 - q, F, A, O, 0),
      lt(W / 2, F, A, O, q),
      new Qo(dt)
    );
  }
  let m = (F, A, I, D = 0.02) =>
      g(F, I, F, I, A, { c: D, b: Math.min(0.012, F / 6, A / 6, I / 6) }),
    y = (F, A, I = "y", D = 10, W = F) => {
      let $ = new Bi(W, F, A, D);
      return (I === "x" && $.rotateZ(-Math.PI / 2), I === "z" && $.rotateX(Math.PI / 2), $);
    },
    b = (F, A = 10, I = 8) => new Ys(F, A, I),
    w = (F, A, I = "y", D = 16, W = 5) => {
      let $ = new js(F, A, W, D);
      return (I === "y" && $.rotateX(Math.PI / 2), I === "x" && $.rotateY(Math.PI / 2), $);
    },
    k = (F, A) => (F.quaternion.setFromUnitVectors(t(0, 1, 0), A.clone().normalize()), F);
  function _(F, A, I, D, W) {
    let $ = I.clone().sub(A);
    return k(f(F, new Ka(D, $.length(), 2, 8), W, A.clone().addScaledVector($, 0.5)), $);
  }
  function v(F, A, I, D, W, $, q = 7) {
    let O = I.clone().sub(A);
    return k(f(F, new Bi(W, D, O.length(), q), $, A.clone().addScaledVector(O, 0.5)), O);
  }
  function R(F, A, I, D, W, $, q = 0.8, O = t()) {
    let ct = I.clone().sub(A),
      dt = ct.length() * q,
      lt = f(
        F,
        g(D[0], D[1], W[0], W[1], dt, { c: Math.min(D[0], W[0]) * 0.26 }),
        $,
        A.clone().addScaledVector(ct, 0.5).add(O)
      );
    return k(lt, A.clone().sub(I));
  }
  let S = (F, A, I = 0.04, D = h.black) => f(F, new Qa(new ja(A), 12, I, 5), D);
  function E() {
    let F = new te();
    (f(F, g(0.11, 0.46, 0.12, 0.52, 0.17, { c: 0.035, zt: -0.02 }), h.armor2),
      f(F, g(0.09, 0.26, 0.11, 0.3, 0.11, { c: 0.03 }), h.armor, t(0, 0.005, 0.37)));
    for (let A of [1, -1]) {
      for (let I = 0; I < 3; I++)
        f(F, m(0.008, 0.045, 0.045, 0.002), h.cyan, t(A * 0.056, 0.005, 0.29 + 0.075 * I));
      f(F, m(0.03, 0.035, 0.17, 0.008), h.steel, t(0, A * 0.038, 0.6));
    }
    return (
      f(F, m(0.02, 0.02, 0.14, 0.004), h.cyan, t(0, 0, 0.58)),
      f(F, m(0.065, 0.2, 0.11), h.black, t(0, -0.16, 0.1), [0.25, 0, 0]),
      f(F, m(0.069, 0.12, 0.03, 0.004), h.cyan, t(0, -0.16, 0.14), [0.25, 0, 0]),
      f(F, m(0.055, 0.14, 0.07), h.black, t(0, -0.13, -0.13), [-0.3, 0, 0]),
      f(F, g(0.07, 0.24, 0.08, 0.2, 0.17, { c: 0.02, zb: -0.03 }), h.armor2, t(0, -0.02, -0.35)),
      f(F, m(0.045, 0.035, 0.18), h.black, t(0, 0.11, -0.02)),
      f(F, m(0.05, 0.055, 0.02, 0.006), h.holo, t(0, 0.155, 0.04)),
      f(F, m(0.1, 0.03, 0.09, 0.008), h.warn, t(0, 0.07, 0.17)),
      F
    );
  }
  function V() {
    let F = new te();
    f(F, g(0.11, 0.5, 0.12, 0.56, 0.16, { c: 0.035 }), h.armor2);
    for (let A of [1, -1])
      (f(F, m(0.045, 0.035, 1, 0.01), h.armor, t(0, A * 0.052, 0.74)),
        f(F, m(0.05, 0.014, 0.18, 0.003), h.warn, t(0, A * 0.074, 0.45)));
    f(F, m(0.018, 0.022, 0.95, 0.004), h.cyan, t(0, 0, 0.73));
    for (let A = 0; A < 4; A++)
      f(F, m(0.085, 0.16, 0.045, 0.02), h.black, t(0, 0, 0.42 + 0.22 * A));
    (f(F, y(0.048, 0.36, "z", 12), h.black, t(0, 0.15, 0.02)),
      f(F, y(0.065, 0.08, "z", 12), h.armor, t(0, 0.15, 0.2)),
      f(F, y(0.05, 0.012, "z", 12), h.red, t(0, 0.15, 0.245)),
      f(F, m(0.07, 0.13, 0.11), h.black, t(0, -0.13, 0.1)),
      f(F, m(0.055, 0.14, 0.07), h.black, t(0, -0.13, -0.14), [-0.3, 0, 0]),
      f(F, g(0.07, 0.34, 0.08, 0.26, 0.18, { c: 0.025, zb: -0.04 }), h.armor2, t(0, -0.02, -0.44)));
    for (let A of [1, -1])
      v(F, t(A * 0.04, -0.07, 0.62), t(A * 0.17, -0.3, 0.72), 0.018, 0.012, h.steel, 8);
    return F;
  }
  function M() {
    let F = new te();
    (f(F, y(0.085, 0.85, "z"), h.black), f(F, y(0.07, 0.3, "z"), h.cyan, t(0, 0, 0.12)));
    for (let A = 0; A < 6; A++) {
      let I = (A * Math.PI) / 3;
      f(F, m(0.04, 0.04, 0.52, 0.008), h.armor2, t(Math.cos(I) * 0.11, Math.sin(I) * 0.11, 0.12));
    }
    for (let A of [-0.14, 0.38]) f(F, y(0.14, 0.08, "z", 8), h.armor, t(0, 0, A));
    (f(F, y(0.16, 0.2, "z", 8, 0.11), h.armor2, t(0, 0, -0.5)),
      f(F, y(0.1, 0.2, "z", 8, 0.14), h.armor, t(0, 0, 0.55)),
      f(F, b(0.072), h.cyan, t(0, 0, 0.66)));
    for (let A = 0; A < 4; A++) {
      let I = (A * Math.PI) / 2 + Math.PI / 4;
      f(F, m(0.03, 0.03, 0.22, 0.006), h.steel, t(Math.cos(I) * 0.11, Math.sin(I) * 0.11, 0.72));
    }
    return (
      f(F, m(0.06, 0.15, 0.07), h.black, t(0, -0.17, 0.17), [-0.2, 0, 0]),
      f(F, m(0.06, 0.15, 0.07), h.black, t(0, -0.17, -0.04), [-0.2, 0, 0]),
      f(F, m(0.08, 0.11, 0.16), h.armor2, t(0.15, 0.08, 0.14)),
      f(F, m(0.05, 0.045, 0.01, 0.002), h.red, t(0.15, 0.09, 0.225)),
      f(F, m(0.09, 0.035, 0.26, 0.01), h.warn, t(0, 0.14, -0.26)),
      F
    );
  }
  function et() {
    let F = new te();
    (f(F, g(0.14, 0.3, 0.16, 0.34, 0.17, { c: 0.04 }), h.armor2),
      f(F, m(0.165, 0.04, 0.12, 0.006), h.warn, t(0, 0, -0.08)),
      f(F, y(0.05, 0.24, "z", 10), h.black, t(0, 0, 0.27)),
      f(F, w(0.066, 0.012, "z"), h.cyan, t(0, 0, 0.3)));
    for (let A = 0; A < 3; A++) {
      let I = (A * Math.PI * 2) / 3 + Math.PI / 2;
      v(
        F,
        t(Math.cos(I) * 0.06, Math.sin(I) * 0.06, 0.34),
        t(Math.cos(I) * 0.1, Math.sin(I) * 0.1, 0.56),
        0.02,
        0.008,
        h.steel,
        6
      );
    }
    return (
      f(F, b(0.042), h.cyan, t(0, 0, 0.5)),
      f(F, m(0.06, 0.15, 0.07), h.black, t(0, -0.14, -0.07), [-0.25, 0, 0]),
      F
    );
  }
  function Y() {
    let F = new te();
    (f(F, g(0.16, 0.22, 0.22, 0.28, 0.1, { c: 0.06 }), h.armor),
      f(F, g(0.1, 0.14, 0.16, 0.22, 0.07, { c: 0.04 }), h.armor2, t(0, 0.08, 0)),
      f(F, b(0.052), h.cyan, t(0, -0.005, 0.14)));
    for (let A of [1, -1])
      (f(F, m(0.16, 0.03, 0.06, 0.008), h.black, t(A * 0.17, 0, 0)),
        f(F, w(0.1, 0.027, "y", 28, 8), h.armor2, t(A * 0.32, 0, 0)),
        f(F, y(0.072, 0.012), h.cyan, t(A * 0.32, -0.012, 0)),
        v(F, t(A * 0.07, -0.05, 0.02), t(A * 0.12, -0.2, 0.1), 0.018, 0.008, h.steel, 6));
    return (
      f(F, y(0.006, 0.13, "y", 6), h.steel, t(0, 0.18, -0.05)),
      f(F, b(0.016, 8, 6), h.red, t(0, 0.25, -0.05)),
      F
    );
  }
  function j() {
    let F = new te();
    (f(F, y(0.055, 1.4, "z", 10), h.black),
      f(F, y(0.075, 0.4, "z", 10), h.armor2, t(0, 0, -0.42)),
      f(F, y(0.095, 0.09, "z", 8), h.steel, t(0, 0, -0.72)));
    for (let A of [-0.05, 0.2]) f(F, w(0.068, 0.012, "z"), h.cyan, t(0, 0, A));
    f(F, g(0.38, 0.36, 0.38, 0.36, 0.44, { c: 0.11 }), h.armor2, t(0, 0, 0.76));
    for (let A of [-0.3, 0.3])
      (f(F, g(0.46, 0.44, 0.46, 0.44, 0.17, { c: 0.13 }), h.armor, t(0, A, 0.76)),
        f(F, m(0.3, 0.03, 0.3, 0.06), h.cyan, t(0, A * 1.34, 0.76)));
    for (let A of [1, -1])
      for (let I of [-0.08, 0, 0.08])
        f(F, m(0.02, 0.028, 0.22, 0.004), h.cyan, t(A * 0.193, I, 0.76));
    return (v(F, t(0, 0, 0.95), t(0, 0, 1.28), 0.12, 0.01, h.steel, 4), F);
  }
  function K() {
    let F = new te(),
      A = 0.245,
      I = A * Math.sqrt(3),
      D = [
        [0, 0],
        [0, I],
        [0, -I],
        [A * 1.5, I / 2],
        [A * 1.5, -I / 2],
        [-A * 1.5, I / 2],
        [-A * 1.5, -I / 2],
      ];
    for (let [W, $] of D) {
      let q = new yr(A * 0.94, 6);
      f(F, q, h.holo, t(W, $, 0));
      for (let O = 0; O < 6; O++) {
        let ct = (O * Math.PI) / 3,
          dt = ((O + 1) * Math.PI) / 3;
        v(
          F,
          t(W + Math.cos(ct) * A * 0.95, $ + Math.sin(ct) * A * 0.95, 0),
          t(W + Math.cos(dt) * A * 0.95, $ + Math.sin(dt) * A * 0.95, 0),
          0.0085,
          0.0085,
          h.cyan,
          6
        );
      }
    }
    (f(F, y(0.15, 0.12, "z", 6), h.armor, t(0, 0, -0.07)),
      f(F, y(0.08, 0.05, "z", 6), h.cyan, t(0, 0, 0.01)));
    for (let [W, $] of [
      [0, 0.6],
      [0, -0.6],
      [0.45, 0],
      [-0.45, 0],
    ])
      v(F, t(0, 0, -0.09), t(W, $, -0.02), 0.035, 0.018, h.armor2, 6);
    return F;
  }
  function Q(F) {
    let A = new te(),
      I = x(A);
    ((I.userData.joint = F),
      f(A, y(0.2, 0.5, "z", 8), h.armor2),
      f(A, g(0.34, 0.42, 0.4, 0.46, 0.18, { c: 0.08 }), h.armor, t(0, 0.18, -0.04)),
      f(A, y(0.215, 0.07, "z", 8), h.warn, t(0, 0, 0.2)),
      f(A, w(0.19, 0.018, "z"), h.cyan, t(0, 0, 0.27)));
    for (let D = 0; D < 6; D++) {
      let W = (D * Math.PI) / 3;
      (f(I, y(0.043, 0.8, "z", 8), h.steel, t(Math.cos(W) * 0.115, Math.sin(W) * 0.115, 0.66)),
        f(
          I,
          y(0.026, 0.012, "z", 8),
          h.orange,
          t(Math.cos(W) * 0.115, Math.sin(W) * 0.115, 1.065)
        ));
    }
    for (let D of [0.6, 0.98]) f(I, y(0.18, 0.075, "z", 8), h.black, t(0, 0, D));
    return (
      f(A, y(0.04, 0.82, "z"), h.black, t(0, 0, 0.62)),
      f(A, y(0.16, 0.26, "x", 12), h.black, t(0, -0.19, -0.14)),
      f(A, w(0.165, 0.014, "x"), h.cyan, t(0.1, -0.19, -0.14)),
      A
    );
  }
  function ot(F = 3, A = 2, I = 0.5) {
    let D = new te(),
      W = F * 0.17 + 0.08,
      $ = A * 0.17 + 0.08;
    (f(D, g(W, I, W, I, $, { c: 0.06 }), h.armor2),
      f(D, m(W + 0.03, 0.035, I * 0.3, 0.008), h.warn, t(0, $ / 2, -I * 0.15)));
    for (let q = 0; q < F; q++)
      for (let O = 0; O < A; O++) {
        let ct = (q - (F - 1) / 2) * 0.17,
          dt = (O - (A - 1) / 2) * 0.17;
        f(D, y(0.069, 0.05, "z", 10), h.black, t(ct, dt, I / 2 + 0.005));
        let lt = new os(0.042, 0.11, 10);
        (lt.rotateX(Math.PI / 2), f(D, lt, h.red, t(ct, dt, I / 2 + 0.05)));
      }
    return D;
  }
  function tt(F, A) {
    (f(
      F,
      g(0.2, 0.22, 0.28, 0.29, 0.17, { c: 0.08, zt: -0.02 }),
      h.armor,
      A.clone().add(t(0, 0.05, -0.005))
    ),
      f(F, g(0.27, 0.28, 0.2, 0.22, 0.12, { c: 0.07 }), h.armor2, A.clone().add(t(0, -0.085, 0))),
      f(F, m(0.21, 0.045, 0.03, 0.006), h.cyan, A.clone().add(t(0, -0.015, 0.138))),
      f(F, m(0.235, 0.024, 0.06, 0.004), h.black, A.clone().add(t(0, 0.02, 0.138))),
      f(
        F,
        g(0.08, 0.07, 0.11, 0.09, 0.07, { c: 0.025 }),
        h.black,
        A.clone().add(t(0, -0.11, 0.125))
      ));
    for (let I of [1, -1])
      f(F, y(0.055, 0.05, "x", 8), h.black, A.clone().add(t(I * 0.145, -0.02, 0)));
    (f(F, y(0.007, 0.23, "y", 6), h.steel, A.clone().add(t(-0.145, 0.11, -0.03))),
      f(
        F,
        g(0.03, 0.12, 0.04, 0.2, 0.055, { c: 0.01, zt: -0.03 }),
        h.warn,
        A.clone().add(t(0, 0.16, -0.02))
      ));
  }
  function N(F, A, I, D = 1, W = h.rock, $ = 1, q = 0.24, O = 0.14) {
    let ct = new Ai(1, $),
      dt = ct.attributes.position,
      lt = (Ut, jt, ge, Ie) => {
        let on = Math.sin(Ut * 12.9898 + jt * 78.233 + ge * 37.719 + Ie * 11.7) * 43758.5453;
        return on - Math.floor(on);
      };
    for (let Ut = 0; Ut < dt.count; Ut++) {
      let jt = dt.getX(Ut),
        ge = dt.getY(Ut),
        Ie = dt.getZ(Ut),
        on =
          1 + (lt(Math.round(jt * 97), Math.round(ge * 89), Math.round(Ie * 83), D) - 0.5) * 2 * q;
      dt.setXYZ(Ut, jt * on * I.x, ge * on * I.y, Ie * on * I.z);
    }
    ct.computeVertexNormals();
    let Ct = f(F, ct, W, A);
    if (O && Math.min(I.x, I.y, I.z) > 0.09) {
      let Ut = new Set();
      for (let jt = 0; jt + 2 < dt.count; jt += 3)
        for (let [ge, Ie] of [
          [0, 1],
          [1, 2],
          [2, 0],
        ]) {
          let on = t().fromBufferAttribute(dt, jt + ge),
            Gs = t().fromBufferAttribute(dt, jt + Ie),
            ts = [on, Gs]
              .map((cl) =>
                cl
                  .toArray()
                  .map((hl) => hl.toFixed(3))
                  .join()
              )
              .sort()
              .join("|");
          Ut.has(ts) ||
            (Ut.add(ts),
            lt(Ut.size, D, 3, 1) < O &&
              (v(
                Ct,
                on.multiplyScalar(1.008),
                Gs.multiplyScalar(1.008),
                0.011,
                0.011,
                h.vein,
                4
              ).castShadow = !1));
        }
    }
    return Ct;
  }
  function X(F, A, I, D, W, $ = h.crystal) {
    let q = x(F, A);
    return (
      f(q, new Bi(W * 0.82, W * 0.62, D * 0.6, 5), $, t(0, D * 0.3, 0)),
      f(q, new os(W * 0.82, D * 0.46, 5), $, t(0, D * 0.83, 0)),
      q.quaternion.setFromUnitVectors(t(0, 1, 0), I.clone().normalize()),
      q
    );
  }
  let J = (F, A, I, D, W, $ = h.rock2) => {
      let q = I.clone().normalize();
      return v(F, A, A.clone().addScaledVector(q, D), W, 0.004, $, 4);
    },
    P = (F, A, I) => f(F, b(I, 10, 8), h.eye, A).scale.set(1.5, 0.55, 1),
    L = (F, A, I, D = 0.14, W = 0.028) => J(F, A, I, D, W, h.tooth),
    T = (F, A, I, D = h.rock2) => {
      for (let W = 0; W < A.length - 1; W++)
        if ((v(F, A[W], A[W + 1], I[W], I[W + 1], D, 5), W)) {
          let $ = I[W] * 1.35;
          (N(F, A[W], t($, $, $), W + 3, h.rock, 0, 0.2, 0),
            J(
              F,
              A[W],
              A[W].clone().sub(
                A[W + 1]
                  .clone()
                  .add(A[W - 1])
                  .multiplyScalar(0.5)
              ),
              I[W] * 3.6,
              I[W] * 0.7,
              h.rock
            ));
        }
    };
  function z(F, A) {
    let I = new Ss(),
      D = F / 2 - A;
    return (
      I.moveTo(-D, -A),
      I.lineTo(D, -A),
      I.absarc(D, 0, A, -Math.PI / 2, Math.PI / 2, !1),
      I.lineTo(-D, A),
      I.absarc(-D, 0, A, Math.PI / 2, Math.PI * 1.5, !1),
      I
    );
  }
  function C(F, A, I, D) {
    let q = z(1.62, 0.4);
    q.holes.push(new xr(z(1.62 - 0.18, 0.4 - 0.09).getPoints(18)));
    let O = new Za(q, { depth: 0.56, bevelEnabled: !1, curveSegments: 18 });
    (O.rotateY(-Math.PI / 2), O.translate(0.28, 0, 0), f(F, O, h.tyre, t(A, 0.4 + 0.04, I)));
    let ct = z(1.62 + 0.02, 0.4 + 0.01),
      dt = 30;
    ct.getSpacedPoints(dt)
      .slice(0, dt)
      .forEach((lt, Ct, Ut) => {
        let jt = Ut[(Ct + 1) % dt];
        f(F, m(0.62, 0.07, 0.13, 0.012), h.black, t(A, lt.y + 0.4 + 0.04, I + lt.x), [
          -Math.atan2(jt.y - lt.y, jt.x - lt.x),
          0,
          0,
        ]);
      });
    for (let lt of [-0.42, 0.42])
      (f(F, y(0.3, 0.44, "x", 8), h.armor2, t(A, 0.4 + 0.04, I + lt)),
        f(F, w(0.17, 0.022, "x"), h.cyan, t(A + D * 0.29, 0.4 + 0.04, I + lt)),
        f(F, y(0.09, 0.64, "x", 8), h.steel, t(A, 0.4 + 0.04, I + lt)));
    (f(F, g(0.62, 1, 0.72, 1.6, 0.3, { c: 0.12 }), h.armor, t(A + D * 0.04, 1.02, I)),
      f(F, g(0.12, 1.05, 0.12, 1.4, 0.3, { c: 0.04 }), h.armor2, t(A + D * 0.37, 0.83, I)),
      f(F, m(0.02, 0.04, 0.9, 0.005), h.cyan, t(A + D * 0.438, 0.9, I)),
      f(F, m(0.3, 0.03, 0.34, 0.006), h.warn, t(A + D * 0.04, 1.185, I - 0.14)));
  }
  function H(F, A, I, D = 0.11) {
    for (let W of [1, -1])
      f(F, g(0.09, I, 0.09, I, 0.075, { c: 0.025 }), h.armor, A.clone().add(t(0, W * D, I / 2)));
    f(F, m(0.03, 0.055, I * 0.94, 0.006), h.cyan, A.clone().add(t(0, 0, I * 0.48)));
    for (let W = 0; W < 4; W++) {
      let $ = I * (0.14 + 0.21 * W);
      f(F, g(0.2, 0.09, 0.2, 0.09, D * 2 + 0.14, { c: 0.06 }), h.armor2, A.clone().add(t(0, 0, $)));
    }
    for (let W of [1, -1])
      f(F, m(0.05, 0.035, 0.2, 0.008), h.steel, A.clone().add(t(0, W * D * 0.75, I + 0.08)));
  }
  let G = (F, A, I = t()) => {
      let D = x(F, I.clone());
      return ((D.userData.joint = A), x(D, I.clone().negate()));
    },
    U = Math.sin,
    st = Math.cos,
    B = Math.PI * 2,
    ht = t(0, 1, 0);
  function at(F, A, I, D, W = {}) {
    let $ = [];
    F.traverse((ct) => {
      ct.userData.joint && $.push(ct);
    });
    let q = {};
    for (let ct of $)
      ((q[ct.userData.joint] = ct),
        (ct.userData.p0 = ct.position.clone()),
        (ct.userData.q0 = ct.quaternion.clone()));
    let O = () => {
      for (let ct of $)
        (ct.position.copy(ct.userData.p0),
          ct.quaternion.copy(ct.userData.q0),
          ct.scale.set(1, 1, 1));
    };
    return {
      root: F,
      J: q,
      scale: D,
      clips: I,
      reset: O,
      apply: (ct, dt) => {
        (O(), A(q, ct, dt));
      },
      ...W,
    };
  }
  let gt = (F, A) => F.scale.setScalar(A ? 0.001 : 1);
  function ut(F) {
    let A = new te(),
      I = F === "sniper",
      D = G(A, "torso", t(0, 0.95, 0)),
      W = G(D, "arms", t(0, 1.42, 0)),
      $ = G(D, "head", t(0, 1.62, 0));
    function q(lt, Ct) {
      for (let Ut of [1, -1]) {
        let jt = Ut > 0 ? "L" : "R",
          ge = t(Ut * 0.125, Ct ? 0.6 : 0.95, 0),
          Ie = Ct
            ? Ut > 0
              ? t(0.22, 0.58, 0.4)
              : t(-0.21, 0.13, 0.1)
            : t(Ut * 0.2, 0.53, Ut > 0 ? 0.05 : -0.01),
          on = Ct
            ? Ut > 0
              ? t(0.24, 0.14, 0.42)
              : t(-0.23, 0.11, -0.36)
            : t(Ut * 0.23, 0.14, Ut > 0 ? 0.06 : -0.06),
          Gs = Ct ? lt : G(lt, "th" + jt, ge),
          ts = Ct ? lt : G(Gs, "sh" + jt, Ie);
        (_(Gs, ge, Ie, 0.095, h.fabric),
          _(ts, Ie, on, 0.078, h.fabric),
          R(Gs, ge, Ie, [0.2, 0.22], [0.15, 0.17], h.armor2, 0.62, t(Ut * 0.025, 0, 0.012)),
          R(ts, Ie, on, [0.15, 0.17], [0.21, 0.22], h.armor, 0.74, t(0, 0, 0.018)),
          f(
            ts,
            g(0.11, 0.07, 0.15, 0.09, 0.15, { c: 0.04 }),
            h.armor,
            t(Ie.x, Ie.y + 0.01, Ie.z + 0.105)
          ),
          f(
            ts,
            g(0.18, 0.27, 0.21, 0.36, 0.17, { c: 0.06, zt: -0.02 }),
            h.black,
            t(on.x, 0.085, on.z + 0.05)
          ),
          f(ts, m(0.215, 0.035, 0.37, 0.05), h.armor2, t(on.x, 0.02, on.z + 0.052)),
          f(ts, m(0.1, 0.025, 0.012, 0.003), h.cyan, t(on.x, 0.1, on.z + 0.228)));
      }
    }
    (I ? (q(G(A, "stand"), !1), q(G(A, "kneel"), !0)) : q(A, !1),
      f(D, g(0.36, 0.26, 0.32, 0.22, 0.18, { c: 0.07 }), h.black, t(0, 0.99, 0)),
      f(D, m(0.4, 0.08, 0.29, 0.07), h.armor2, t(0, 1.06, 0)),
      f(D, m(0.09, 0.06, 0.02, 0.006), h.cyan, t(0, 1.06, 0.15)));
    for (let lt of [-0.17, 0.17]) f(D, m(0.1, 0.14, 0.08), h.black, t(lt, 0.99, 0.14));
    (f(D, g(0.14, 0.05, 0.08, 0.04, 0.18, { c: 0.02 }), h.armor, t(0, 0.91, 0.14)),
      f(D, g(0.4, 0.25, 0.32, 0.22, 0.3, { c: 0.09 }), h.fabric, t(0, 1.19, 0)),
      f(D, g(0.56, 0.34, 0.38, 0.29, 0.31, { c: 0.12, zt: -0.01 }), h.armor, t(0, 1.39, 0.015)),
      f(D, g(0.3, 0.3, 0.24, 0.27, 0.1, { c: 0.07 }), h.armor2, t(0, 1.19, 0.025)),
      f(D, m(0.1, 0.1, 0.03, 0.03), h.black, t(0, 1.4, 0.185)),
      f(D, m(0.052, 0.052, 0.02, 0.015), h.cyan, t(0, 1.4, 0.2)));
    for (let lt of [1, -1]) f(D, m(0.11, 0.022, 0.012, 0.003), h.black, t(lt * 0.15, 1.47, 0.185));
    (f(D, g(0.3, 0.26, 0.4, 0.3, 0.08, { c: 0.08 }), h.armor2, t(0, 1.57, -0.01)),
      tt($, t(0, 1.73, 0.015)),
      f(D, g(0.34, 0.18, 0.32, 0.18, 0.44, { c: 0.06 }), h.armor2, t(0, 1.32, -0.25)));
    for (let lt of [1, -1])
      (f(D, y(0.052, 0.3, "y", 10), h.black, t(lt * 0.11, 1.36, -0.35)),
        f(D, w(0.055, 0.012), h.cyan, t(lt * 0.11, 1.44, -0.35)));
    let O = { l: t(0.3, 1.5, 0), r: t(-0.3, 1.5, 0) },
      ct,
      dt;
    if (F === "launcher") {
      ((ct = { r: t(-0.45, 1.22, 0.08), l: t(0.26, 1.24, 0.3) }),
        (dt = { r: t(-0.26, 1.47, 0.23), l: t(-0.15, 1.47, 0.38) }));
      let lt = M();
      (lt.position.set(-0.27, 1.66, 0.06), W.add(lt));
    } else if (F === "engineer") {
      ((ct = { r: t(-0.45, 1.22, 0), l: t(0.43, 1.18, 0.02) }),
        (dt = { r: t(-0.26, 1.13, 0.27), l: t(0.38, 0.94, 0.14) }));
      let lt = et();
      (lt.position.set(-0.24, 1.17, 0.34), lt.rotation.set(0, 0.12, 0), W.add(lt));
      let Ct = G(D, "drone", t(0.62, 1.95, 0.18)),
        Ut = Y();
      (Ut.position.set(0.62, 1.95, 0.18),
        (Ut.rotation.y = -0.2),
        Ut.scale.setScalar(1.15),
        Ct.add(Ut),
        f(D, m(0.4, 0.24, 0.2, 0.05), h.warn, t(0, 1.62, -0.3)));
    } else {
      ((ct = { r: t(-0.43, 1.2, -0.03), l: t(0.38, 1.19, 0.2) }),
        (dt = { r: t(-0.11, 1.2, 0.18), l: t(0.035, 1.25, 0.55) }));
      let lt = F === "sniper" ? V() : E();
      (lt.position.set(-0.065, 1.31, 0.31), lt.rotation.set(0, 0.1, 0), W.add(lt));
    }
    for (let lt of ["l", "r"]) {
      let Ct = lt === "l" ? 1 : -1;
      (_(W, O[lt], ct[lt], 0.078, h.fabric),
        _(W, ct[lt], dt[lt], 0.064, h.fabric),
        R(W, ct[lt], dt[lt], [0.14, 0.15], [0.18, 0.19], h.armor2, 0.7),
        f(W, g(0.15, 0.15, 0.14, 0.14, 0.12, { c: 0.04 }), h.black, dt[lt]),
        f(
          D,
          g(0.19, 0.25, 0.25, 0.31, 0.11, { c: 0.08 }),
          h.armor,
          O[lt].clone().add(t(Ct * 0.035, 0.055, 0)),
          [0, 0, -Ct * 0.38]
        ),
        f(
          D,
          g(0.2, 0.22, 0.22, 0.25, 0.07, { c: 0.06 }),
          h.armor2,
          O[lt].clone().add(t(Ct * 0.075, -0.04, 0)),
          [0, 0, -Ct * 0.5]
        ),
        f(D, m(0.035, 0.012, 0.17, 0.003), h.cyan, O[lt].clone().add(t(Ct * 0.06, 0.114, 0)), [
          0,
          0,
          -Ct * 0.38,
        ]),
        f(W, y(0.075, 0.17, "x", 10), h.black, ct[lt]));
    }
    return at(
      A,
      (lt, Ct, Ut) => {
        let jt = Ut * B;
        if (I) {
          let ge = Ct === "walk";
          (gt(lt.stand, !ge), gt(lt.kneel, ge), ge || (lt.torso.position.y -= 0.36));
        }
        if (Ct === "walk") {
          for (let [ge, Ie] of [
            ["L", 0],
            ["R", Math.PI],
          ])
            ((lt["th" + ge].rotation.x = -0.55 * U(jt + Ie)),
              (lt["sh" + ge].rotation.x = 0.95 * Math.max(0, st(jt + Ie))));
          ((lt.torso.position.y += 0.05 * Math.abs(st(jt)) - 0.03),
            (lt.torso.rotation.x = 0.1),
            (lt.torso.rotation.y = 0.08 * U(jt)));
        } else if (Ct === "fire") {
          let ge = (1 - Ut) * (1 - Ut),
            Ie = F === "sniper" || F === "launcher";
          ((lt.arms.position.z -= (Ie ? 0.24 : 0.1) * ge),
            (lt.torso.rotation.x = -(Ie ? 0.16 : 0.05) * ge),
            F === "engineer" && (lt.arms.rotation.x = -0.25 * U(Ut * Math.PI)));
        } else
          ((lt.torso.position.y += 0.012 * U(jt)),
            (lt.head.rotation.y = 0.3 * U(jt)),
            (lt.arms.rotation.x = 0.02 * U(jt)));
        lt.drone &&
          ((lt.drone.position.y += 0.1 * U(jt * 2)),
          (lt.drone.position.x += 0.08 * st(jt)),
          (lt.drone.rotation.y = 0.4 * U(jt)));
      },
      { idle: 8, walk: 16, fire: 6 },
      3.54
    );
  }
  function St(F) {
    let A = new te(),
      I = G(A, "torso", t(0, 1.2, 0));
    for (let O of [1, -1]) {
      let ct = O > 0 ? "L" : "R",
        dt = t(O * 0.29, 1.2, 0),
        lt = t(O * 0.45, 0.72, O > 0 ? 0.07 : 0),
        Ct = t(O * 0.53, 0.25, O > 0 ? 0.07 : -0.08),
        Ut = G(A, "th" + ct, dt),
        jt = G(Ut, "sh" + ct, lt);
      (_(Ut, dt, lt, 0.14, h.black),
        _(jt, lt, Ct, 0.13, h.black),
        R(Ut, dt, lt, [0.4, 0.44], [0.29, 0.34], h.armor, 0.86, t(O * 0.035, 0.015, 0.01)),
        R(Ut, dt, lt, [0.24, 0.12], [0.17, 0.09], h.armor2, 0.62, t(O * 0.09, 0, 0.2)),
        R(jt, lt, Ct, [0.3, 0.34], [0.47, 0.48], h.armor, 0.9, t(0, 0, 0.02)),
        R(jt, lt, Ct, [0.16, 0.1], [0.24, 0.1], h.armor2, 0.66, t(0, -0.02, 0.23)),
        f(
          jt,
          m(0.045, 0.2, 0.02, 0.004),
          h.cyan,
          t((lt.x + Ct.x) / 2, (lt.y + Ct.y) / 2, (lt.z + Ct.z) / 2 + 0.3),
          [-0.3 * (O > 0 ? 0.2 : 1), 0, 0]
        ),
        f(
          jt,
          g(0.16, 0.12, 0.27, 0.18, 0.29, { c: 0.07, zt: -0.015 }),
          h.armor2,
          t(lt.x, lt.y + 0.03, lt.z + 0.22)
        ),
        v(
          jt,
          t(lt.x, lt.y + 0.08, lt.z + 0.27),
          t(lt.x, lt.y + 0.34, lt.z + 0.34),
          0.075,
          0.008,
          h.armor,
          4
        ),
        f(jt, y(0.12, 0.45, "x", 10), h.steel, lt),
        f(
          jt,
          g(0.34, 0.4, 0.46, 0.66, 0.23, { c: 0.14, zt: -0.05 }),
          h.armor,
          t(Ct.x, 0.14, Ct.z + 0.06)
        ),
        f(jt, m(0.5, 0.075, 0.72, 0.14), h.black, t(Ct.x, 0.037, Ct.z + 0.07)));
      for (let ge of [1, -1])
        f(
          jt,
          g(0.13, 0.1, 0.16, 0.22, 0.11, { c: 0.04, zt: -0.04 }),
          h.armor2,
          t(Ct.x + ge * 0.13, 0.09, Ct.z + 0.44)
        );
      (f(jt, m(0.19, 0.03, 0.015, 0.004), h.cyan, t(Ct.x, 0.16, Ct.z + 0.375)),
        S(
          jt,
          [
            t(O * 0.4, 0.95, -0.2),
            t(O * 0.52, 0.8, -0.24),
            t(Ct.x, 0.55, Ct.z - 0.2),
            t(Ct.x, 0.24, Ct.z - 0.14),
          ],
          0.035
        ));
    }
    (f(I, g(0.62, 0.42, 0.46, 0.34, 0.3, { c: 0.1 }), h.black, t(0, 1.21, 0)),
      f(I, g(0.32, 0.1, 0.16, 0.07, 0.36, { c: 0.04 }), h.armor, t(0, 1.07, 0.23)),
      f(I, m(0.09, 0.14, 0.02, 0.01), h.cyan, t(0, 1.12, 0.29)));
    for (let O of [1, -1])
      f(I, g(0.22, 0.14, 0.3, 0.16, 0.34, { c: 0.06 }), h.armor2, t(O * 0.33, 1.11, 0.14), [
        -0.08,
        O * 0.3,
        O * 0.16,
      ]);
    for (let O = 0; O < 3; O++)
      f(
        I,
        g(0.5 + 0.06 * O, 0.38 + 0.02 * O, 0.46 + 0.06 * O, 0.36 + 0.02 * O, 0.085, { c: 0.1 }),
        O % 2 ? h.black : h.armor2,
        t(0, 1.4 + 0.095 * O, 0.01)
      );
    (f(I, g(1.2, 0.62, 0.64, 0.46, 0.54, { c: 0.17, zt: -0.02 }), h.armor, t(0, 1.9, 0.01)),
      f(I, g(0.66, 0.14, 0.42, 0.1, 0.3, { c: 0.09 }), h.armor2, t(0, 1.93, 0.3)),
      f(I, y(0.135, 0.08, "z", 8), h.black, t(0, 1.92, 0.37)),
      f(I, y(0.09, 0.04, "z", 8), h.cyan, t(0, 1.92, 0.415)),
      f(I, w(0.145, 0.022, "z", 8), h.steel, t(0, 1.92, 0.41)));
    for (let O of [1, -1]) {
      for (let ct = 0; ct < 3; ct++)
        f(
          I,
          m(0.16, 0.028, 0.03, 0.005),
          h.cyan,
          t(O * (0.4 - 0.02 * ct), 1.86 - 0.065 * ct, 0.3 - 0.02 * ct),
          [0, O * 0.14, O * 0.18]
        );
      f(I, g(0.34, 0.4, 0.42, 0.46, 0.14, { c: 0.1 }), h.armor2, t(O * 0.31, 2.19, -0.04), [
        0,
        0,
        -O * 0.12,
      ]);
    }
    (f(I, g(0.48, 0.44, 0.7, 0.56, 0.14, { c: 0.14 }), h.black, t(0, 2.2, -0.04)),
      f(I, g(0.22, 0.24, 0.36, 0.36, 0.25, { c: 0.11, zt: -0.04 }), h.armor, t(0, 2.37, 0.06)),
      f(I, g(0.28, 0.08, 0.3, 0.08, 0.13, { c: 0.035 }), h.black, t(0, 2.36, 0.21), [-0.16, 0, 0]),
      f(I, m(0.25, 0.042, 0.015, 0.004), h.cyan, t(0, 2.37, 0.258), [-0.16, 0, 0]),
      f(I, g(0.14, 0.09, 0.2, 0.11, 0.09, { c: 0.03 }), h.armor2, t(0, 2.24, 0.21)));
    for (let O of [1, -1])
      f(
        I,
        g(0.02, 0.1, 0.05, 0.24, 0.24, { c: 0.008, zt: -0.1 }),
        h.armor2,
        t(O * 0.17, 2.5, -0.04),
        [0, 0, -O * 0.3]
      );
    for (let O of [1, -1]) {
      for (let ct = 0; ct < 3; ct++) {
        let dt = O * (0.7 + 0.1 * ct),
          lt = 2.28 - 0.145 * ct;
        if (
          (f(
            I,
            g(0.4 - 0.02 * ct, 0.54 - 0.05 * ct, 0.5 - 0.02 * ct, 0.66 - 0.05 * ct, 0.135, {
              c: 0.17,
            }),
            ct === 1 ? h.armor2 : h.armor,
            t(dt, lt, -0.01),
            [0, 0, -O * (0.12 + 0.27 * ct)]
          ),
          ct === 0)
        ) {
          f(I, m(0.3, 0.02, 0.38, 0.05), h.warn, t(dt + O * 0.008, lt + 0.078, -0.01), [
            0,
            0,
            -O * 0.12,
          ]);
          for (let Ct of [-0.14, 0.1])
            v(
              I,
              t(dt + O * 0.05, lt + 0.07, Ct),
              t(dt + O * 0.14, lt + 0.26, Ct - 0.06),
              0.055,
              0.006,
              h.steel,
              4
            );
        }
      }
      (f(I, m(0.022, 0.035, 0.36, 0.005), h.cyan, t(O * 1.13, 1.91, -0.01), [0, 0, -O * 0.66]),
        f(I, b(0.2), h.black, t(O * 0.72, 2.04, 0)));
    }
    f(I, g(0.66, 0.34, 0.6, 0.34, 0.8, { c: 0.09 }), h.armor2, t(0, 1.95, -0.45));
    for (let O = 0; O < 7; O++)
      f(I, m(0.56, 0.025, 0.08, 0.01), h.steel, t(0, 1.66 + 0.095 * O, -0.64));
    for (let O of [1, -1])
      (f(I, y(0.13, 0.55, "y", 8), h.armor, t(O * 0.42, 2.12, -0.5), [-0.22, 0, -O * 0.2]),
        f(I, y(0.14, 0.12, "y", 8, 0.1), h.black, t(O * 0.485, 2.43, -0.57), [-0.22, 0, -O * 0.2]),
        f(I, y(0.072, 0.03, "y", 8), h.cyan, t(O * 0.5, 2.5, -0.585), [-0.22, 0, -O * 0.2]));
    let D = { l: t(0.74, 2.03, 0), r: t(-0.74, 2.03, 0) },
      W = { l: G(I, "armL", D.l), r: G(I, "armR", D.r) },
      $,
      q;
    if (F === "shield") {
      (($ = { l: t(1, 1.55, 0.12), r: t(-1.04, 1.57, 0.02) }),
        (q = { l: t(0.84, 1.37, 0.54), r: t(-1.02, 1.37, 0.44) }));
      let O = K();
      (O.position.set(0.86, 1.4, 0.86),
        O.rotation.set(0, -0.24, 0),
        O.scale.setScalar(1.22),
        W.l.add(O));
      let ct = j();
      (ct.position.set(-1.04, 1.66, 0.52), ct.rotation.set(-1.3, 0, 0.08), W.r.add(ct));
    } else {
      (($ = { l: t(1.02, 1.56, 0.04), r: t(-1.02, 1.56, 0.04) }),
        (q = { l: t(0.82, 1.42, 0.42), r: t(-0.82, 1.42, 0.42) }));
      for (let O of [1, -1]) {
        let ct = O > 0 ? "l" : "r",
          dt = Q("spin" + ct);
        (dt.position.set(O * 0.84, 1.4, 0.66),
          dt.rotation.set(0, -O * 0.04, 0),
          dt.scale.setScalar(1.05),
          W[ct].add(dt),
          S(
            I,
            [
              t(O * 0.8, 1.22, 0.5),
              t(O * 1.14, 1.12, 0.05),
              t(O * 0.76, 1.4, -0.5),
              t(O * 0.3, 1.65, -0.6),
            ],
            0.072,
            h.black
          ));
        let lt = G(I, "pod" + ct, t(O * 0.62, 2.66, -0.2)),
          Ct = ot(3, 2, 0.5);
        (Ct.position.set(O * 0.62, 2.66, -0.2),
          Ct.rotation.set(-0.2, -O * 0.06, 0),
          lt.add(Ct),
          f(I, m(0.14, 0.2, 0.2), h.black, t(O * 0.57, 2.47, -0.22)));
      }
    }
    for (let O of ["l", "r"]) {
      let ct = W[O];
      (_(ct, D[O], $[O], 0.135, h.black),
        _(ct, $[O], q[O], 0.13, h.black),
        R(ct, D[O], $[O], [0.33, 0.34], [0.27, 0.28], h.armor2, 0.62),
        F === "shield"
          ? (R(ct, $[O], q[O], [0.29, 0.3], [0.43, 0.44], h.armor, 0.86),
            f(ct, g(0.3, 0.28, 0.27, 0.26, 0.27, { c: 0.07 }), h.black, q[O]),
            f(ct, m(0.32, 0.07, 0.07, 0.01), h.armor2, q[O].clone().add(t(0, 0.04, 0.14))))
          : R(ct, $[O], q[O], [0.3, 0.31], [0.36, 0.37], h.armor, 0.8),
        f(ct, y(0.14, 0.33, "x", 10), h.steel, $[O]),
        f(ct, y(0.065, 0.36, "x", 8), h.cyan, $[O]));
    }
    return at(
      A,
      (O, ct, dt) => {
        let lt = dt * B;
        if (ct === "walk") {
          for (let [Ct, Ut] of [
            ["L", 0],
            ["R", Math.PI],
          ])
            ((O["th" + Ct].rotation.x = -0.45 * U(lt + Ut)),
              (O["sh" + Ct].rotation.x = 0.7 * Math.max(0, st(lt + Ut))));
          ((O.torso.position.y += 0.07 * Math.abs(st(lt)) - 0.04),
            (O.torso.rotation.y = 0.07 * U(lt)),
            (O.torso.rotation.x = 0.05),
            (O.armL.rotation.x = 0.12 * U(lt)),
            (O.armR.rotation.x = -0.12 * U(lt)));
        } else if (ct === "fire")
          if (F === "shield") {
            let Ct = dt < 0.4 ? dt / 0.4 : 1 - (dt - 0.4) / 0.6;
            ((O.armR.rotation.x = dt < 0.4 ? -1.5 * Ct : 0.5 * U(((dt - 0.4) / 0.6) * Math.PI)),
              (O.torso.rotation.y = -0.35 * Ct),
              (O.torso.rotation.x = dt > 0.4 ? 0.22 * U(((dt - 0.4) / 0.6) * Math.PI) : 0));
          } else
            ((O.podl.position.z -= 0.25 * (1 - dt)),
              (O.podr.position.z -= 0.25 * (1 - dt)),
              (O.torso.rotation.x = -0.1 * (1 - dt)));
        else
          ct === "attack"
            ? ((O.spinl.rotation.z = lt),
              (O.spinr.rotation.z = -lt),
              (O.armL.position.z += 0.04 * U(lt * 3)),
              (O.armR.position.z -= 0.04 * U(lt * 3)),
              (O.torso.rotation.x = -0.02 + 0.01 * U(lt * 2)))
            : ((O.torso.position.y += 0.015 * U(lt)), (O.torso.rotation.y = 0.12 * U(lt)));
      },
      F === "shield" ? { idle: 8, walk: 16, fire: 10 } : { idle: 8, walk: 16, fire: 6, attack: 8 },
      3.5
    );
  }
  function It() {
    let F = new te(),
      A = G(F, "hull"),
      I = G(F, "turret", t(0, 1.45, -0.2)),
      D = G(I, "gun", t(0, 1.77, 0.85));
    for (let q of [1, -1])
      for (let O of [1.12, -1.2])
        (C(A, q * 1.3, O, q), f(A, m(0.6, 0.2, 0.34), h.black, t(q * 0.9, 0.62, O)));
    (f(A, g(1.66, 3, 1.2, 2.6, 0.42, { c: 0.25 }), h.black, t(0, 0.72, 0)),
      f(A, g(1.4, 2.4, 1.9, 3.5, 0.5, { c: 0.35, zt: -0.25, b: 0.03 }), h.armor, t(0, 1.16, 0)),
      f(A, g(1.1, 0.1, 1.2, 0.1, 0.34, { c: 0.04 }), h.armor2, t(0, 1.13, 1.63), [-0.55, 0, 0]));
    for (let q of [1, -1])
      (f(A, m(0.26, 0.07, 0.05), h.cyan, t(q * 0.55, 1, 1.75)),
        f(A, m(0.1, 0.05, 0.05), h.red, t(q * 0.72, 1, -1.73)),
        f(A, m(0.14, 0.14, 0.5, 0.03), h.steel, t(q * 0.45, 1.2, -1.75)),
        f(A, y(0.05, 0.03, "z", 8), h.orange, t(q * 0.45, 1.2, -2.01)));
    f(I, y(0.82, 0.12, "y", 8), h.black, t(0, 1.45, -0.2));
    let W = (q, O, ct, dt) =>
      [
        [-0.26, 0.5],
        [0.26, 0.5],
        [0.5, 0.16],
        [0.46, -0.5],
        [-0.46, -0.5],
        [-0.5, 0.16],
      ].map(([lt, Ct]) => t(lt * O, q, dt + Ct * ct));
    (f(I, new Qo([...W(1.48, 1.9, 2.1, -0.25), ...W(2.08, 1.2, 1.4, -0.42)]), h.armor),
      f(I, g(0.8, 0.5, 0.9, 0.6, 0.44, { c: 0.14 }), h.armor2, t(0, 1.77, 0.72)));
    for (let q of [1, -1])
      (H(D, t(q * 0.24, 1.77, 0.85), 1.95, 0.085),
        f(I, g(0.22, 0.9, 0.3, 1.1, 0.4, { c: 0.09 }), h.armor2, t(q * 0.82, 1.76, -0.35)),
        f(I, m(0.02, 0.05, 0.7, 0.005), h.cyan, t(q * 0.975, 1.76, -0.3)));
    let $ = ot(3, 2, 0.55);
    ($.position.set(0.55, 2.32, -0.6),
      ($.rotation.x = -0.14),
      I.add($),
      f(I, y(0.22, 0.2, "y", 8), h.armor2, t(-0.45, 2.16, -0.45)),
      f(I, b(0.16, 8, 6), h.black, t(-0.45, 2.33, -0.45)),
      f(I, m(0.19, 0.055, 0.02, 0.005), h.red, t(-0.45, 2.34, -0.29)));
    for (let q of [-0.62, -0.3]) f(I, y(0.012, 0.95, "y", 6), h.steel, t(q, 2.55, -0.95));
    for (let q = 0; q < 6; q++)
      f(A, m(0.9, 0.04, 0.075, 0.01), h.black, t(0, 1.43, -1.13 - 0.1 * q));
    return at(
      F,
      (q, O, ct) => {
        let dt = ct * B;
        if (O === "walk")
          ((q.hull.position.y += 0.025 * Math.abs(U(dt * 2))),
            (q.hull.rotation.x = 0.008 * U(dt * 3)),
            (q.turret.position.y += 0.03 * Math.abs(U(dt * 2))));
        else if (O === "fire") {
          let lt = (1 - ct) * (1 - ct);
          ((q.gun.position.z -= 0.6 * lt),
            (q.turret.position.z -= 0.14 * lt),
            (q.hull.rotation.x = -0.035 * lt));
        } else q.turret.position.y += 0.006 * U(dt);
      },
      { idle: 8, walk: 8, fire: 10 },
      3.5,
      { aim: ["turret", "gun"], pivot: t(0, 0, -0.2) }
    );
  }
  function it() {
    let F = new te(),
      A = G(F, "hull"),
      I = G(F, "turret", t(0, 1.2, -0.7)),
      D = G(I, "pod", t(0, 1.95, -0.75));
    (f(A, g(1.3, 4.1, 1.1, 3.9, 0.42, { c: 0.14 }), h.black, t(0, 0.8, 0)),
      [1.55, 0.55, -0.6, -1.6].forEach(($, q) => {
        let O = G(F, "w" + q, t(0, 0.48, $));
        for (let ct of [1, -1]) {
          (f(O, y(0.48, 0.42, "x", 14), h.tyre, t(ct * 0.9, 0.48, $)),
            f(O, y(0.3, 0.46, "x", 8), h.armor2, t(ct * 0.9, 0.48, $)),
            f(O, w(0.2, 0.028, "x"), h.cyan, t(ct * 1.14, 0.48, $)),
            f(O, y(0.09, 0.52, "x", 8), h.steel, t(ct * 0.9, 0.48, $)));
          for (let dt = 0; dt < 12; dt++) {
            let lt = (dt * Math.PI) / 6;
            f(
              O,
              m(0.46, 0.075, 0.14, 0.015),
              h.tyre,
              t(ct * 0.9, 0.48 + Math.sin(lt) * 0.48, $ + Math.cos(lt) * 0.48),
              [-lt + Math.PI / 2, 0, 0]
            );
          }
        }
      }));
    for (let $ of [1, -1])
      (f(A, g(0.34, 3.6, 0.46, 3.9, 0.16, { c: 0.07 }), h.armor, t($ * 0.9, 1.08, -0.02)),
        f(A, m(0.02, 0.04, 3, 0.005), h.cyan, t($ * 1.135, 1.08, -0.02)));
    (f(A, g(1.2, 0.55, 1.74, 1.55, 0.9, { c: 0.3, zt: -0.34 }), h.armor, t(0, 1.55, 1.5)),
      f(A, g(1.04, 0.08, 1.32, 0.08, 0.2, { c: 0.03 }), h.black, t(0, 1.74, 1.99), [-0.55, 0, 0]),
      f(A, m(1, 0.05, 0.03, 0.008), h.cyan, t(0, 1.75, 2.04), [-0.55, 0, 0]));
    for (let $ of [1, -1])
      (f(A, m(0.24, 0.07, 0.05), h.cyan, t($ * 0.55, 1.24, 2.28)),
        f(A, g(0.16, 0.5, 0.18, 0.7, 0.2, { c: 0.05 }), h.armor2, t($ * 0.75, 1.4, 1.45)));
    (f(A, g(1.7, 0.22, 1.5, 0.34, 0.3, { c: 0.09 }), h.armor2, t(0, 0.86, 2.18)),
      f(I, y(0.55, 0.3, "y", 8), h.armor2, t(0, 1.2, -0.7)));
    let W = x(D, t(0, 1.95, -0.75), [-0.4, 0, 0]);
    for (let $ of [1, -1]) {
      let q = ot(4, 4, 1.85);
      (q.position.set($ * 0.5, 0.05, 0),
        W.add(q),
        f(W, m(0.02, 0.05, 1.4, 0.005), h.cyan, t($ * 0.9, 0.05, 0)));
    }
    return (
      f(W, m(0.22, 0.3, 1.2, 0.05), h.black, t(0, 0.02, -0.1)),
      f(A, y(0.02, 0.7, "y", 6), h.steel, t(-0.5, 2.25, 0.95)),
      f(A, w(0.2, 0.02, "x"), h.armor, t(-0.5, 2.65, 0.95)),
      f(A, b(0.05, 8, 6), h.red, t(-0.5, 2.65, 0.95)),
      at(
        F,
        ($, q, O) => {
          let ct = O * B;
          if (q === "walk") {
            for (let dt = 0; dt < 4; dt++) $["w" + dt].rotation.x = ct;
            (($.hull.position.y += 0.02 * U(ct * 4)), ($.turret.position.y += 0.02 * U(ct * 4)));
          } else if (q === "fire") {
            let dt = Math.min(1, O / 0.14) * Math.min(1, (1 - O) / 0.14),
              lt = Math.abs(U(O * B * 6));
            (($.pod.rotation.x = -0.34 * dt),
              ($.pod.position.y += 0.22 * dt),
              ($.pod.position.z -= 0.2 * dt * lt),
              ($.turret.position.y += 0.08 * dt),
              ($.hull.rotation.x = -0.022 * dt * lt),
              ($.hull.position.y -= 0.035 * dt * lt));
          } else $.turret.position.y += 0.005 * U(ct);
        },
        { idle: 8, walk: 24, fire: 48 },
        3.5,
        { aim: ["turret", "pod"], pivot: t(0, 0, -0.7) }
      )
    );
  }
  function Z() {
    let F = new te(),
      A = G(F, "body", t(0, 0.7, -0.1)),
      I = G(A, "head", t(0, 0.9, 0)),
      D = G(A, "jaw", t(0, 0.5, 0)),
      W = G(A, "neck", t(0, 1.05, -0.32));
    (N(A, t(0, 0.7, -0.1), t(0.76, 0.56, 0.78), 51),
      N(I, t(0, 1.02, 0.42), t(0.56, 0.27, 0.44), 52, h.rock2),
      N(D, t(0, 0.3, 0.52), t(0.54, 0.18, 0.44), 53, h.rock2),
      f(A, b(0.3, 14, 10), h.vein, t(0, 0.65, 0.55)).scale.set(1.45, 0.72, 0.8));
    for (let O = -4; O <= 4; O++)
      (L(
        I,
        t(O * 0.1, 0.88, 0.84 - Math.abs(O) * 0.03),
        t(0, -1, 0.2),
        0.25 - Math.abs(O % 2) * 0.08,
        0.036
      ),
        L(
          D,
          t(O * 0.1, 0.44, 0.9 - Math.abs(O) * 0.03),
          t(0, 1, 0.14),
          0.19 - Math.abs(O % 2) * 0.05,
          0.034
        ));
    for (let O of [1, -1]) {
      let ct = O > 0 ? "L" : "R";
      (N(I, t(O * 0.33, 1.24, 0.46), t(0.18, 0.15, 0.17), 54, h.rock, 1, 0.2, 0),
        P(I, t(O * 0.35, 1.28, 0.63), 0.07),
        J(I, t(O * 0.36, 1.37, 0.44), t(O * 0.6, 1, -0.2), 0.4, 0.08, h.tooth));
      let dt = G(F, "leg" + ct + 0, t(O * 0.58, 0.66, 0.25)),
        lt = G(F, "leg" + ct + 1, t(O * 0.58, 0.66, -0.42));
      (T(
        dt,
        [t(O * 0.58, 0.66, 0.25), t(O * 1.02, 0.46, 0.42), t(O * 0.96, 0.08, 0.76)],
        [0.21, 0.15, 0.1]
      ),
        T(
          lt,
          [t(O * 0.58, 0.66, -0.42), t(O * 1.08, 0.68, -0.52), t(O * 0.98, 0.08, -0.28)],
          [0.25, 0.15, 0.1]
        ));
      for (let Ct of [-1, 0, 1])
        L(dt, t(O * 0.96 + Ct * 0.11, 0.08, 0.9), t(Ct * 0.2, -0.2, 1), 0.2, 0.035);
      (X(A, t(O * 0.52, 1.04, -0.3), t(O * 0.85, 0.78, -0.3), 0.62, 0.12),
        X(A, t(O * 0.32, 0.98, -0.62), t(O * 0.45, 0.6, -0.9), 0.52, 0.11),
        X(A, t(O * 0.66, 0.82, 0.04), t(O, 0.42, 0.05), 0.45, 0.09, h.crystal2));
    }
    let $ = t(0, 1.05, -0.32),
      q = t(0, 2.02, 0.22);
    v(W, $, q, 0.34, 0.22, h.rock2, 7);
    for (let O of [0.3, 0.55, 0.8])
      f(W, new js(0.34 - 0.12 * O, 0.025, 6, 7), h.vein, $.clone().lerp(q, O), [
        Math.PI / 2 + 0.5,
        0,
        0,
      ]);
    (f(W, new js(0.23, 0.075, 5, 7), h.rock, q, [Math.PI / 2 + 0.5, 0, 0]),
      f(W, b(0.18, 10, 8), h.eye, t(0, 2.1, 0.27)));
    for (let O = 0; O < 6; O++) {
      let ct = (O * Math.PI) / 3;
      X(
        W,
        q.clone().add(t(Math.cos(ct) * 0.23, 0, Math.sin(ct) * 0.17)),
        t(Math.cos(ct) * 0.65, 1, 0.5 + Math.sin(ct) * 0.65),
        0.44,
        0.07,
        h.crystal2
      );
    }
    return at(
      F,
      (O, ct, dt) => {
        let lt = dt * B;
        if (ct === "walk") {
          for (let [Ct, Ut] of [
            ["L0", 0],
            ["R0", Math.PI],
            ["L1", Math.PI],
            ["R1", 0],
          ])
            ((O["leg" + Ct].rotation.x = -0.4 * U(lt + Ut)),
              (O["leg" + Ct].position.y += 0.12 * Math.max(0, st(lt + Ut))));
          ((O.body.position.y += 0.06 * Math.abs(U(lt))), (O.neck.rotation.x = 0.1 * U(lt)));
        } else if (ct === "attack") {
          let Ct = U(dt * Math.PI);
          ((O.neck.rotation.x =
            -0.45 * U(Math.min(1, dt * 2.2) * Math.PI) +
            0.75 * U((Math.max(0, dt - 0.4) / 0.6) * Math.PI)),
            (O.head.rotation.x = -0.28 * Ct),
            (O.jaw.rotation.x = 0.3 * Ct),
            (O.body.position.z += 0.2 * U((Math.max(0, dt - 0.4) / 0.6) * Math.PI)));
        } else
          ((O.neck.rotation.x = 0.08 * U(lt)),
            (O.neck.rotation.z = 0.06 * st(lt)),
            (O.body.position.y += 0.02 * U(lt)));
      },
      { idle: 8, walk: 16, attack: 12 },
      3.2
    );
  }
  let yt = e(3804240, 0.4, 0.2, { emissive: 9049256, emissiveIntensity: 0.5 });
  function kt() {
    let F = new te(),
      A = G(F, "body", t(0, 1.5, 0)),
      I = G(A, "tail", t(0, 1.48, -0.48));
    (N(A, t(0, 1.5, 0), t(0.27, 0.23, 0.56), 41),
      N(A, t(0, 1.62, 0.62), t(0.21, 0.18, 0.28), 42, h.rock2, 1, 0.22, 0.08));
    for (let W of [1, -1]) {
      (P(A, t(W * 0.1, 1.68, 0.84), 0.05),
        X(A, t(W * 0.12, 1.74, 0.56), t(W * 0.45, 0.7, -0.6), 0.55, 0.065, h.crystal2),
        L(A, t(W * 0.07, 1.52, 0.82), t(0, -1, 0.3), 0.2, 0.03));
      let $ = (ge, Ie, on) => t(W * ge, Ie, on),
        q = $(0.18, 1.58, 0.14),
        O = $(1.05, 2.12, 0.24),
        ct = $(2.3, 1.82, -0.1),
        dt = $(1.72, 1.55, -0.56),
        lt = $(1.08, 1.56, -0.42),
        Ct = $(0.62, 1.32, -0.7),
        Ut = $(0.16, 1.46, -0.32),
        jt = G(A, "wing" + (W > 0 ? "L" : "R"), q);
      ([
        [q, O, lt],
        [O, dt, lt],
        [O, ct, dt],
        [q, lt, Ct],
        [q, Ct, Ut],
      ].forEach((ge) => {
        for (let Ie of [ge, [ge[0], ge[2], ge[1]]]) {
          let on = new se().setFromPoints(Ie);
          (on.computeVertexNormals(), f(jt, on, yt, t()));
        }
      }),
        T(jt, [q, O, ct], [0.095, 0.065, 0.012]));
      for (let ge of [dt, lt, Ct])
        (v(jt, O, ge, 0.04, 0.01, h.rock2, 5),
          v(jt, O, ge.clone().lerp(O, 0.12), 0.009, 0.006, h.vein, 4));
      (J(jt, O, t(W * 0.2, 1, 0.4), 0.36, 0.06, h.tooth),
        T(A, [$(0.14, 1.36, 0.1), $(0.3, 1.08, 0.24), $(0.26, 0.88, 0.44)], [0.062, 0.04, 0.006]));
    }
    let D = [t(0, 1.48, -0.48), t(0, 1.32, -0.92), t(0, 1.3, -1.34), t(0, 1.46, -1.68)];
    return (
      T(I, D, [0.14, 0.1, 0.065, 0.038]),
      X(I, D[3], t(0, 0.45, -1), 0.55, 0.11),
      X(A, t(0, 1.7, 0.12), t(0, 1, -0.65), 0.62, 0.095),
      X(A, t(0, 1.68, -0.22), t(0, 1, -0.85), 0.45, 0.08),
      at(
        F,
        (W, $, q) => {
          let O = q * B,
            ct = U(O);
          ((W.wingL.rotation.z = 0.12 + 0.6 * ct),
            (W.wingR.rotation.z = -0.12 - 0.6 * ct),
            (W.body.position.y += -0.16 * st(O)),
            (W.tail.rotation.x = 0.18 * U(O + 1)),
            $ === "attack" &&
              ((W.body.rotation.x = 0.42 + 0.12 * ct),
              (W.body.position.z += 0.25 * Math.max(0, ct))));
        },
        { idle: 12, walk: 12, attack: 12 },
        2.6
      )
    );
  }
  function Pt() {
    let F = new te(),
      A = G(F, "torso", t(0, 1.24, 0)),
      I = G(A, "head", t(0, 2.3, 0.4));
    for (let D of [1, -1]) {
      let W = D > 0 ? "L" : "R",
        $ = G(F, "leg" + W, t(D * 0.42, 1.1, 0)),
        q = G(A, "arm" + W, t(D * 1.02, 2.2, 0));
      (N($, t(D * 0.42, 0.82, 0), t(0.33, 0.46, 0.34), 21 + D),
        N($, t(D * 0.5, 0.26, 0.08), t(0.37, 0.28, 0.46), 23 + D, h.rock2),
        N(q, t(D * 1.02, 2.2, 0), t(0.58, 0.52, 0.53), 25 + D),
        v(q, t(D * 1.05, 2.05, 0.02), t(D * 1.38, 1.35, 0.16), 0.24, 0.2, h.rock2, 6),
        N(q, t(D * 1.46, 0.98, 0.32), t(0.4, 0.6, 0.4), 27 + D),
        N(q, t(D * 1.52, 0.4, 0.52), t(0.52, 0.42, 0.5), 29 + D, h.rock2));
      for (let O = -1; O <= 1; O++)
        (X(q, t(D * 1.52 + O * 0.22, 0.28, 0.96), t(O * 0.12, -0.2, 1), 0.38, 0.08, h.crystal2),
          J(q, t(D * 1.55 + O * 0.2, 0.66, 0.82), t(O * 0.2, 0.7, 1), 0.3, 0.07, h.tooth));
      (X(q, t(D * 1.02, 2.55, -0.08), t(D * 0.38, 1, -0.12), 1.25, 0.24),
        X(q, t(D * 1.32, 2.45, 0.05), t(D * 0.98, 0.72, 0), 0.85, 0.17, h.crystal2),
        X(A, t(D * 0.7, 2.55, -0.18), t(0, 1, -0.38), 0.75, 0.14),
        X(q, t(D * 1.78, 1.05, 0.25), t(D, 0.5, -0.2), 0.55, 0.11),
        J(A, t(D * 0.22, 2.6, 0.55), t(D * 0.75, 1, 0.1), 0.55, 0.1, h.tooth));
    }
    (N(A, t(0, 1.24, -0.02), t(0.46, 0.4, 0.42), 31, h.rock2),
      N(A, t(0, 1.9, 0), t(0.95, 0.74, 0.63), 32),
      N(I, t(0, 2.44, 0.56), t(0.32, 0.29, 0.32), 33, h.rock2, 1, 0.22, 0.08),
      N(I, t(0, 2.22, 0.68), t(0.27, 0.11, 0.23), 34, h.rock, 0, 0.2, 0));
    for (let D of [1, -1]) {
      P(I, t(D * 0.14, 2.48, 0.88), 0.07);
      for (let W of [0.05, 0.13, 0.2])
        L(I, t(D * W, 2.32, 0.84 - W * 0.3), t(0, 1, 0.25), 0.17, 0.032);
    }
    f(A, new jr(0.27), h.vein, t(0, 1.8, 0.66)).scale.set(1, 1.3, 0.6);
    for (let D = 0; D < 6; D++) {
      let W = (D * Math.PI) / 3;
      X(
        A,
        t(Math.cos(W) * 0.33, 1.8 + Math.sin(W) * 0.36, 0.54),
        t(Math.cos(W), Math.sin(W), 0.5),
        0.3,
        0.07,
        h.crystal
      );
    }
    for (let D of [-0.4, 0, 0.4])
      X(A, t(D, 2.3, -0.46), t(D, 0.8, -0.8), 0.95 - Math.abs(D) * 0.5, 0.17);
    return at(
      F,
      (D, W, $) => {
        let q = $ * B;
        if (W === "walk")
          ((D.legL.rotation.x = -0.45 * U(q)),
            (D.legR.rotation.x = 0.45 * U(q)),
            (D.armL.rotation.x = 0.4 * U(q)),
            (D.armR.rotation.x = -0.4 * U(q)),
            (D.legL.position.y += 0.14 * Math.max(0, st(q))),
            (D.legR.position.y += 0.14 * Math.max(0, -st(q))),
            (D.torso.position.y += 0.08 * Math.abs(st(q)) - 0.05),
            (D.torso.rotation.y = 0.12 * U(q)),
            (D.torso.rotation.z = 0.04 * U(q)));
        else if (W === "attack") {
          let O = $ < 0.55 ? $ / 0.55 : 1 - ($ - 0.55) / 0.15,
            ct = Math.max(0, Math.min(1, O));
          ((D.armL.rotation.x = -2.5 * ct),
            (D.armR.rotation.x = -2.5 * ct),
            (D.torso.rotation.x =
              $ < 0.55
                ? -0.18 * ct
                : 0.34 * Math.max(0, 1 - ($ - 0.7) / 0.3) * Math.min(1, ($ - 0.55) / 0.15)),
            (D.head.rotation.x = -0.2 * ct));
        } else
          ((D.torso.position.y += 0.03 * U(q)),
            (D.armL.rotation.x = 0.06 * U(q)),
            (D.armR.rotation.x = 0.06 * U(q)),
            (D.head.rotation.y = 0.25 * U(q)));
      },
      { idle: 8, walk: 20, attack: 16 },
      3.5
    );
  }
  function Rt() {
    let F = new te(),
      A = G(F, "body", t(0, 2, 0)),
      I = G(A, "head", t(0, 2.1, 0.9));
    (N(A, t(0, 2.05, -0.25), t(1.18, 0.9, 1.4), 61, h.rock, 2, 0.16, 0.1),
      N(A, t(0, 1.6, 0.1), t(0.85, 0.55, 1.05), 62, h.rock2),
      N(I, t(0, 2.36, 1.36), t(0.66, 0.58, 0.64), 63),
      N(I, t(0, 1.66, 1.66), t(0.5, 0.2, 0.54), 64, h.rock2, 0, 0.2, 0),
      f(I, b(0.3, 12, 10), h.vein, t(0, 1.94, 1.74)).scale.set(1.35, 0.55, 1.1));
    for (let D = -3; D <= 3; D++)
      (L(
        I,
        t(D * 0.13, 2.07, 1.94 - Math.abs(D) * 0.07),
        t(0, -1, 0.15),
        0.36 - Math.abs(D % 2) * 0.12,
        0.06
      ),
        L(I, t(D * 0.13, 1.8, 2.02 - Math.abs(D) * 0.07), t(0, 1, 0.15), 0.24, 0.05));
    for (let D of [1, -1]) {
      let W = D > 0 ? "L" : "R";
      (P(I, t(D * 0.3, 2.52, 1.94), 0.13),
        P(I, t(D * 0.52, 2.72, 1.74), 0.08),
        P(I, t(D * 0.14, 2.8, 1.9), 0.05));
      let $ = [t(D * 0.42, 2.8, 1.4), t(D * 1.15, 3.35, 1.55), t(D * 1.35, 3.5, 2.3)];
      (v(I, $[0], $[1], 0.21, 0.15, h.rock2, 6),
        v(I, $[1], $[2], 0.15, 0.008, h.tooth, 6),
        X(I, t(D * 0.4, 2.85, 1.2), t(D * 0.5, 1, -0.1), 0.95, 0.15, h.crystal2));
      let q = G(I, "jaw" + W, t(D * 0.45, 1.82, 1.78));
      (T(
        q,
        [t(D * 0.45, 1.82, 1.78), t(D * 1.05, 1.55, 2.35), t(D * 0.55, 0.75, 2.75)],
        [0.24, 0.18, 0.02]
      ),
        X(q, t(D * 1.05, 1.62, 2.35), t(D, 0.7, 0.2), 0.6, 0.12),
        [
          [0.78, 1.35, 1.02],
          [-0.15, -0.12, 1.16],
          [-1.05, -1.65, 1.04],
        ].forEach(([O, ct, dt], lt) => {
          let Ct = t(D * 2.2 * dt, 3, ct),
            Ut = t(D * 2.8 * dt, 0.02, ct * 1.2),
            jt = G(F, "leg" + W + lt, t(D * 0.9, 1.85, O));
          (T(jt, [t(D * 0.9, 1.85, O), Ct, Ut], [0.36, 0.27, 0.04]),
            X(
              jt,
              Ct.clone().add(t(0, 0.16, 0)),
              t(D * 0.45, 1, 0),
              0.95,
              0.17,
              lt % 2 ? h.crystal2 : h.crystal
            ));
          for (let ge of [0.3, 0.55])
            J(jt, Ct.clone().lerp(Ut, ge), t(D, 0.45, 0), 0.42, 0.09, h.rock);
        }));
    }
    (X(A, t(0, 2.6, -0.35), t(0, 1, -0.2), 2.5, 0.44),
      [
        [0.55, 2.6, 0.05, 0.6, 0.3],
        [-0.55, 2.6, 0.05, -0.6, 0.3],
        [0.68, 2.5, -0.75, 0.8, -0.45],
        [-0.68, 2.5, -0.75, -0.8, -0.45],
      ].forEach(([D, W, $, q, O]) => X(A, t(D, W, $), t(q, 1, O), 1.7, 0.28)),
      X(A, t(0, 2.55, -1.12), t(0, 0.75, -0.9), 1.65, 0.3, h.crystal2),
      X(A, t(0, 2.75, 0.45), t(0, 1, 0.3), 1.2, 0.23, h.crystal2));
    for (let D of [1, -1])
      for (let W of [-0.9, -0.3, 0.35])
        X(A, t(D * 0.92, 2.28, W), t(D, 0.6, -0.25), 0.8, 0.13, W < 0 ? h.crystal : h.crystal2);
    return at(
      F,
      (D, W, $) => {
        let q = $ * B;
        if (W === "walk") {
          for (let [O, ct] of [
            [1, "L"],
            [-1, "R"],
          ])
            for (let dt = 0; dt < 3; dt++) {
              let lt = ((dt + (O > 0 ? 0 : 1)) % 2) * Math.PI,
                Ct = D["leg" + ct + dt];
              ((Ct.rotation.y = -O * 0.3 * U(q + lt)),
                (Ct.rotation.z = O * 0.22 * Math.max(0, st(q + lt))));
            }
          ((D.body.position.y += 0.1 * Math.abs(U(q))), (D.head.rotation.y = 0.08 * U(q)));
        } else if (W === "attack") {
          let O = $ < 0.55 ? U((($ / 0.55) * Math.PI) / 2) : Math.max(0, 1 - ($ - 0.55) / 0.15);
          ((D.legL0.rotation.x = -0.75 * O),
            (D.legR0.rotation.x = -0.75 * O),
            (D.body.rotation.x =
              -0.2 * O + ($ > 0.65 ? 0.14 * U((($ - 0.65) / 0.35) * Math.PI) : 0)),
            (D.jawL.rotation.y = 0.5 * U(q * 3)),
            (D.jawR.rotation.y = -0.5 * U(q * 3)),
            (D.head.rotation.x = -0.25 * O));
        } else
          ((D.body.position.y += 0.08 * U(q)),
            (D.head.rotation.y = 0.18 * U(q)),
            (D.jawL.rotation.y = 0.15 * U(q * 2)),
            (D.jawR.rotation.y = -0.15 * U(q * 2)));
      },
      { idle: 8, walk: 20, attack: 18 },
      3.6
    );
  }
  function Qt() {
    let F = new te(),
      A = G(F, "hull", t(0, 0.32, 0)),
      I = G(F, "turret", t(0, 0.6, 0));
    (f(A, y(1, 0.28, "y", 8), h.armor2, t(0, 0.32, 0)),
      f(A, w(1, 0.03, "y", 8), h.cyan, t(0, 0.34, 0)));
    for (let $ = 0; $ < 4; $++) {
      let q = Math.PI / 4 + ($ * Math.PI) / 2,
        O = t(U(q), 0, st(q)),
        ct = (lt, Ct) => O.clone().multiplyScalar(lt).setY(Ct),
        dt = G(F, "leg" + $, ct(0.9, 0.42));
      (f(dt, m(0.34, 0.24, 1.25, 0.07), h.armor, ct(1.33, 0.36), [0, q, 0]),
        f(dt, g(0.34, 0.34, 0.5, 0.56, 0.34, { c: 0.12 }), h.armor2, ct(2.02, 0.18), [0, q, 0]),
        f(dt, y(0.34, 0.07, "y", 8), h.black, ct(2.02, 0.035)),
        v(dt, ct(0.7, 0.78), ct(1.75, 0.42), 0.075, 0.05, h.steel, 8),
        f(dt, m(0.36, 0.025, 0.3, 0.005), h.warn, ct(1.45, 0.49), [0, q, 0]),
        f(dt, m(0.1, 0.025, 0.3, 0.004), h.cyan, ct(1, 0.49), [0, q, 0]));
    }
    let D = G(F, "tracks", t(0, 0, 0));
    for (let $ of [1, -1]) {
      (f(D, m(0.5, 0.34, 2.4, 0.12), h.tyre, t($ * 0.72, 0.18, 0)),
        f(D, m(0.54, 0.08, 2.1, 0.02), h.armor2, t($ * 0.72, 0.37, 0)));
      for (let q of [-0.85, 0, 0.85])
        (f(D, y(0.2, 0.56, "x", 8), h.steel, t($ * 0.72, 0.18, q)),
          f(D, w(0.12, 0.02, "x"), h.cyan, t($ * 1.01, 0.18, q)));
    }
    (f(I, y(0.72, 0.26, "y", 8), h.armor, t(0, 0.6, 0)),
      f(I, w(0.66, 0.028, "y"), h.cyan, t(0, 0.74, 0)));
    for (let $ of [1, -1])
      (f(
        I,
        g(0.22, 0.55, 0.28, 1.05, 1.1, { c: 0.08, zt: -0.08 }),
        h.armor,
        t($ * 0.56, 1.25, -0.08)
      ),
        f(I, y(0.2, 0.14, "x", 8), h.steel, t($ * 0.69, 1.65, -0.12)),
        f(I, y(0.09, 0.16, "x", 8), h.cyan, t($ * 0.7, 1.65, -0.12)),
        f(
          I,
          g(0.16, 0.6, 0.2, 0.8, 0.72, { c: 0.05, zt: -0.14 }),
          h.armor2,
          t($ * 0.86, 1.25, 0.3),
          [0, $ * 0.22, 0]
        ));
    let W = x(I, t(0, 1.66, -0.12), [-0.55, 0, 0]);
    ((W.userData.joint = "gun"),
      f(W, g(0.84, 0.95, 0.84, 0.95, 0.62, { c: 0.18 }), h.armor2, t(0, 0, -0.42)));
    for (let $ of [1, -1]) {
      for (let q = 0; q < 4; q++)
        (f(W, y(0.11, 0.2, "z", 10), h.black, t($ * 0.46, 0.1, -0.75 + 0.25 * q)),
          f(W, w(0.113, 0.02, "z"), h.cyan, t($ * 0.46, 0.1, -0.75 + 0.25 * q)));
      (f(W, m(0.14, 0.24, 3.1, 0.05), h.armor, t($ * 0.19, 0.02, 1.6)),
        f(W, m(0.016, 0.05, 2.9, 0.004), h.cyan, t($ * 0.266, 0.02, 1.6)));
    }
    f(W, m(0.1, 0.07, 2.95, 0.012), h.cyan, t(0, 0.02, 1.55));
    for (let $ = 0; $ < 5; $++) {
      let q = 0.42 + 0.6 * $;
      for (let O of [0.19, -0.15]) f(W, m(0.66, 0.09, 0.13, 0.025), h.armor2, t(0, O + 0.02, q));
      for (let O of [1, -1]) f(W, m(0.09, 0.4, 0.13, 0.025), h.armor2, t(O * 0.33, 0.02, q));
    }
    return (
      f(W, b(0.09), h.cyan, t(0, 0.02, 3.18)),
      f(W, m(0.6, 0.05, 0.5, 0.01), h.warn, t(0, 0.34, -0.42)),
      at(
        F,
        ($, q, O) => {
          let ct = q === "pack" ? O : q === "walk" ? 1 : 0,
            dt = (Ut, jt, ge) => {
              let Ie = Math.max(0, Math.min(1, (ge - Ut) / (jt - Ut)));
              return Ie * Ie * (3 - 2 * Ie);
            },
            lt = dt(0.3, 1, ct),
            Ct = dt(0, 0.6, ct);
          for (let Ut = 0; Ut < 4; Ut++) {
            let jt = Math.PI / 4 + (Ut * Math.PI) / 2;
            ($["leg" + Ut].quaternion.setFromAxisAngle(t(st(jt), 0, -U(jt)), -1.25 * lt),
              ($["leg" + Ut].position.y += 0.3 * lt));
          }
          if (
            (($.hull.position.y += 0.3 * lt),
            ($.turret.position.y += 0.3 * lt),
            $.tracks.scale.setScalar(Math.max(0.001, Math.min(1, ct * 1.6))),
            $.gun.rotation.set(-0.55 + 0.5 * Ct, 0, 0),
            q === "walk" && ($.turret.position.y += 0.025 * U(O * B * 2)),
            q === "fire")
          ) {
            let Ut = O < 0.07 ? O / 0.07 : Math.pow(Math.max(0, 1 - (O - 0.07) / 0.75), 2),
              jt = O > 0.55 ? U(((O - 0.55) / 0.45) * Math.PI) : 0;
            (($.gun.rotation.x -= 0.14 * Ut),
              $.gun.position.add(t(0, 0, -1.15 * Ut + 0.1 * jt).applyQuaternion($.gun.quaternion)),
              ($.turret.position.z -= 0.24 * Ut),
              ($.turret.position.y -= 0.1 * Ut),
              ($.hull.position.y -= 0.09 * Ut),
              ($.hull.rotation.x = -0.07 * Ut));
            for (let ge = 0; ge < 4; ge++) {
              let Ie = Math.PI / 4 + (ge * Math.PI) / 2;
              (($["leg" + ge].position.y -= 0.05 * Ut),
                ($["leg" + ge].position.x += U(Ie) * 0.07 * Ut),
                ($["leg" + ge].position.z += st(Ie) * 0.07 * Ut));
            }
          }
        },
        { idle: 1, walk: 8, pack: 32, fire: 40 },
        5.06,
        { aim: ["turret", "gun"] }
      )
    );
  }
  function Vt() {
    let F = new te(),
      A = G(F, "hull", t(0, 0, 0));
    (f(A, y(2.6, 0.3, "y", 8), h.armor2, t(0, 0.45, 0)),
      f(A, w(2.6, 0.035, "y", 8), h.cyan, t(0, 0.46, 0)));
    for (let O = 0; O < 8; O++) {
      let ct = Math.PI / 8 + (O * Math.PI) / 4;
      if (O === 1 || O === 2) continue;
      let dt = t(U(ct), 0, st(ct));
      (f(
        A,
        g(1.5, 0.26, 1.66, 0.52, 0.9, { c: 0.1 }),
        h.armor,
        dt.clone().multiplyScalar(2.12).setY(1.04),
        [0, ct, 0]
      ),
        f(A, m(1, 0.14, 0.34, 0.04), h.black, dt.clone().multiplyScalar(2.12).setY(1.55), [
          0,
          ct,
          0,
        ]),
        f(A, m(1.1, 0.07, 0.02, 0.005), h.cyan, dt.clone().multiplyScalar(2.36).setY(1.1), [
          0,
          ct,
          0,
        ]));
    }
    for (let O = 0; O < 4; O++) {
      let ct = (O * Math.PI) / 2 + 0.02,
        dt = t(U(ct), 0, st(ct)),
        lt = dt.clone().multiplyScalar(2.34),
        Ct = G(A, "py" + O, lt.clone().setY(0.4));
      (f(Ct, g(0.18, 0.18, 0.44, 0.44, 2.3, { c: 0.07 }), h.armor2, lt.clone().setY(1.7), [
        0,
        ct,
        0,
      ]),
        f(Ct, b(0.14, 8, 6), h.cyan, lt.clone().setY(2.98)),
        f(Ct, w(0.21, 0.03), h.steel, lt.clone().setY(2.82)));
    }
    (f(A, y(1.35, 1.1, "y", 8, 1.05), h.armor, t(0, 1.15, 0)),
      f(A, y(1.2, 0.16, "y", 8), h.black, t(0, 1.77, 0)),
      f(A, w(1.21, 0.03, "y", 8), h.cyan, t(0, 1.77, 0)));
    for (let O = 0; O < 8; O++) {
      let ct = (O * Math.PI) / 4;
      f(A, m(0.34, 0.2, 0.04, 0.01), h.cyan, t(U(ct) * 1.14, 1.3, st(ct) * 1.14), [
        -0.24,
        ct,
        0,
        "YXZ",
      ]);
    }
    (f(A, y(0.72, 0.55, "y", 8, 0.52), h.armor2, t(0, 2.12, 0)),
      f(A, y(0.4, 0.14, "y", 8), h.cyan, t(0, 2.43, 0)));
    let I = G(A, "core", t(0, 3.45, 0));
    f(I, new jr(0.46), h.cyan, t(0, 3.45, 0)).scale.set(1, 1.6, 1);
    let W = G(A, "ringA", t(0, 3.45, 0));
    f(W, w(0.78, 0.06, "y", 40), h.armor, t(0, 3.45, 0), [0.32, 0, 0.16]);
    let $ = G(A, "ringB", t(0, 3.45, 0));
    f($, w(0.95, 0.03, "y", 40), h.cyan, t(0, 3.45, 0), [-0.4, 0, -0.25]);
    for (let O = 0; O < 3; O++) {
      let ct = (O * B) / 3;
      v(
        A,
        t(U(ct) * 0.62, 2.3, st(ct) * 0.62),
        t(U(ct) * 0.82, 3.3, st(ct) * 0.82),
        0.1,
        0.035,
        h.armor,
        6
      );
    }
    (v(A, t(-0.95, 1.8, -0.55), t(-0.95, 4.4, -0.55), 0.07, 0.02, h.armor2, 6),
      f(A, b(0.07), h.red, t(-0.95, 4.43, -0.55)));
    let q = G(F, "tracks", t(0, 0, 0));
    for (let O of [1, -1])
      for (let ct of [1.35, -1.35]) {
        (f(q, m(0.8, 0.56, 1.7, 0.2), h.tyre, t(O * 1.75, 0.3, ct)),
          f(q, m(0.9, 0.16, 1.5, 0.05), h.armor2, t(O * 1.75, 0.64, ct)));
        for (let dt of [-0.55, 0, 0.55])
          (f(q, y(0.24, 0.86, "x", 8), h.steel, t(O * 1.75, 0.3, ct + dt)),
            f(q, w(0.14, 0.025, "x"), h.cyan, t(O * 2.19, 0.3, ct + dt)));
      }
    return at(
      F,
      (O, ct, dt) => {
        let lt = ct === "pack" ? dt : ct === "walk" ? 1 : 0;
        O.hull.position.y += -0.3 + 0.75 * lt;
        for (let Ct = 0; Ct < 4; Ct++) O["py" + Ct].position.y -= 1 * lt;
        ((O.core.position.y -= 0.65 * lt),
          (O.ringA.position.y -= 0.65 * lt),
          (O.ringB.position.y -= 0.65 * lt),
          O.tracks.scale.setScalar(Math.max(0.001, Math.min(1, lt * 1.5))),
          ct === "idle" &&
            ((O.core.rotation.y = dt * B),
            (O.ringA.rotation.y = dt * B),
            (O.ringB.rotation.y = -dt * B)),
          ct === "walk" && (O.hull.position.y += 0.04 * U(dt * B * 2)));
      },
      { idle: 32, walk: 8, pack: 10 },
      3
    );
  }
  function Yt() {
    let F = new te(),
      A = G(F, "body", t(0, 0, 0));
    (f(A, y(0.75, 1.9, "y", 8, 0.62), h.armor2, t(0, 1.35, 0)),
      f(A, y(0.62, 0.55, "y", 8, 0.2), h.armor, t(0, 2.55, 0)),
      f(A, y(0.9, 0.3, "y", 8), h.black, t(0, 0.25, 0)),
      f(A, w(0.77, 0.05, "y", 8), h.cyan, t(0, 0.75, 0)),
      f(A, w(0.66, 0.04, "y", 8), h.warn, t(0, 2.1, 0)),
      f(A, b(0.16, 8, 6), h.red, t(0, 2.95, 0)));
    for (let I = 0; I < 4; I++) {
      let D = (I * Math.PI) / 2 + Math.PI / 4,
        W = t(U(D), 0, st(D)),
        $ = G(F, "door" + I, W.clone().multiplyScalar(0.82).setY(0.35));
      (f(
        $,
        g(0.62, 0.16, 0.9, 0.22, 1.7, { c: 0.08 }),
        h.armor,
        W.clone().multiplyScalar(0.84).setY(1.22),
        [0, D, 0]
      ),
        f($, m(0.1, 1, 0.03, 0.01), h.cyan, W.clone().multiplyScalar(0.97).setY(1.2), [0, D, 0]));
    }
    return at(
      F,
      (I, D, W) => {
        let $ = D === "open" ? W : 0;
        for (let q = 0; q < 4; q++) {
          let O = (q * Math.PI) / 2 + Math.PI / 4;
          I["door" + q].quaternion.setFromAxisAngle(t(st(O), 0, -U(O)), 1.75 * $ * $);
        }
      },
      { idle: 1, open: 12 },
      2.85
    );
  }
  function fe() {
    let F = new te(),
      A = G(F, "body", t(0, 0.46, 0)),
      I = G(A, "head", t(0, 0.47, 0.26));
    (N(A, t(0, 0.46, -0.08), t(0.34, 0.26, 0.45), 3, h.rock, 1, 0.24, 0.06),
      N(I, t(0, 0.47, 0.4), t(0.21, 0.17, 0.23), 7, h.rock2, 1, 0.24, 0));
    for (let D of [1, -1]) {
      (P(I, t(D * 0.09, 0.53, 0.59), 0.055), P(I, t(D * 0.15, 0.47, 0.55), 0.032));
      let W = G(I, "jaw" + (D > 0 ? "L" : "R"), t(D * 0.11, 0.38, 0.55));
      (T(
        W,
        [t(D * 0.11, 0.38, 0.55), t(D * 0.3, 0.3, 0.85), t(D * 0.08, 0.2, 1.02)],
        [0.06, 0.04, 0.004],
        h.tooth
      ),
        [
          [0.25, 0.5],
          [0, 0.02],
          [-0.25, -0.46],
        ].forEach(([$, q], O) => {
          let ct = t(D * 0.22, 0.4, $),
            dt = G(F, "leg" + (D > 0 ? "L" : "R") + O, ct);
          T(
            dt,
            [ct, t(D * 0.62, 0.8, $ + q * 0.5), t(D * 0.86, 0.01, $ + q)],
            [0.085, 0.06, 0.008]
          );
        }));
    }
    return (
      X(A, t(0, 0.62, -0.08), t(0, 1, -0.4), 0.76, 0.12),
      X(A, t(0.15, 0.58, -0.24), t(0.65, 0.85, -0.5), 0.54, 0.085),
      X(A, t(-0.15, 0.58, -0.2), t(-0.65, 0.85, -0.4), 0.57, 0.085),
      X(A, t(0, 0.56, -0.42), t(0, 0.55, -1), 0.48, 0.08, h.crystal2),
      X(A, t(0, 0.6, 0.16), t(0, 1, 0.1), 0.32, 0.055, h.crystal2),
      at(
        F,
        (D, W, $) => {
          let q = $ * B;
          if (W === "walk") {
            for (let [O, ct] of [
              [1, "L"],
              [-1, "R"],
            ])
              for (let dt = 0; dt < 3; dt++) {
                let lt = ((dt + (O > 0 ? 0 : 1)) % 2) * Math.PI,
                  Ct = D["leg" + ct + dt];
                ((Ct.rotation.y = -O * 0.45 * U(q + lt)),
                  (Ct.rotation.z = O * 0.38 * Math.max(0, st(q + lt))));
              }
            D.body.position.y += 0.045 * Math.abs(U(q));
          } else if (W === "attack") {
            let O = U($ * Math.PI);
            ((D.body.position.z += 0.22 * O),
              (D.body.rotation.x = 0.18 * O),
              (D.head.rotation.x = -0.3 * O),
              (D.jawL.rotation.y = 0.55 * U(q * 2)),
              (D.jawR.rotation.y = -0.55 * U(q * 2)));
          } else D.body.position.y += 0.02 * U(q);
        },
        { idle: 6, walk: 12, attack: 8 },
        3.6
      )
    );
  }
  function Ae() {
    let F = new te(),
      A = G(F, "body", t(0, 0.95, 0));
    (N(A, t(0, 0.92, -0.2), t(0.38, 0.36, 0.7), 11, h.rock, 1, 0.24, 0.06),
      N(A, t(0, 1.08, 0.42), t(0.56, 0.56, 0.48), 12, h.rock, 1, 0.24, 0.08));
    let I = G(A, "head", t(0, 1.14, 0.82)),
      D = G(I, "jaw", t(0, 0.92, 0.95));
    (N(I, t(0, 1.22, 1.05), t(0.3, 0.27, 0.42), 13, h.rock, 1, 0.2, 0),
      N(D, t(0, 0.86, 1.18), t(0.2, 0.1, 0.36), 14, h.rock2, 0, 0.2, 0),
      f(D, b(0.13, 10, 8), h.vein, t(0, 1.01, 1.19)).scale.set(1.2, 0.45, 1.6));
    for (let q = 0; q < 4; q++)
      for (let O of [1, -1])
        (L(I, t(O * (0.17 - 0.02 * q), 1.07, 1.14 + 0.1 * q), t(0, -1, 0.15), 0.17 - 0.012 * q),
          L(D, t(O * (0.15 - 0.02 * q), 0.92, 1.14 + 0.11 * q), t(0, 1, 0.1), 0.12));
    for (let q of [1, -1]) {
      let O = q > 0 ? "L" : "R";
      (P(I, t(q * 0.17, 1.31, 1.37), 0.075),
        X(I, t(q * 0.2, 1.42, 0.9), t(q * 0.5, 0.62, -0.62), 0.72, 0.09, h.crystal2),
        X(A, t(q * 0.45, 1.32, 0.45), t(q * 0.9, 0.75, -0.35), 0.55, 0.1));
      let ct = G(F, "front" + O, t(q * 0.4, 1.05, 0.46)),
        dt = G(F, "hind" + O, t(q * 0.32, 0.94, -0.57));
      (T(
        ct,
        [t(q * 0.4, 1.05, 0.46), t(q * 0.66, 0.55, 0.36), t(q * 0.6, 0.15, 0.76)],
        [0.22, 0.14, 0.11]
      ),
        T(
          dt,
          [
            t(q * 0.32, 0.94, -0.57),
            t(q * 0.56, 0.64, -0.28),
            t(q * 0.5, 0.34, -0.88),
            t(q * 0.5, 0.09, -0.68),
          ],
          [0.2, 0.13, 0.09, 0.09]
        ));
      for (let lt of [-1, 0, 1])
        (L(ct, t(q * 0.6 + lt * 0.08, 0.1, 0.95), t(lt * 0.2, -0.25, 1), 0.2, 0.035),
          L(dt, t(q * 0.5 + lt * 0.07, 0.08, -0.52), t(lt * 0.2, -0.25, 1), 0.15, 0.03));
    }
    [
      [0.55, 1.52, 0.95, 0.14],
      [0.2, 1.5, 1.1, 0.15],
      [-0.18, 1.24, 0.86, 0.12],
      [-0.52, 1.18, 0.7, 0.11],
      [-0.78, 1.1, 0.5, 0.09],
    ].forEach(([q, O, ct, dt], lt) =>
      X(A, t(0, O, q), t(0, 1, -0.68), ct, dt, lt % 2 ? h.crystal2 : h.crystal)
    );
    let W = G(A, "tail", t(0, 0.98, -0.82)),
      $ = [t(0, 0.98, -0.82), t(0, 1.16, -1.24), t(0, 1.52, -1.46), t(0, 1.9, -1.34)];
    return (
      T(W, $, [0.15, 0.11, 0.08, 0.05]),
      X(W, $[3], t(0, 0.35, 1), 0.55, 0.12),
      at(
        F,
        (q, O, ct) => {
          let dt = ct * B;
          if (O === "walk")
            ((q.frontL.rotation.x = -0.65 * U(dt)),
              (q.frontR.rotation.x = -0.65 * U(dt + 0.7)),
              (q.hindL.rotation.x = -0.65 * U(dt + 2.6)),
              (q.hindR.rotation.x = -0.65 * U(dt + 3.3)),
              (q.body.position.y += 0.1 * U(dt * 2) * 0.6 + 0.03),
              (q.body.rotation.x = 0.08 * U(dt + 1)),
              (q.head.rotation.x = -0.08 * U(dt + 1)),
              (q.tail.rotation.x = 0.22 * U(dt)));
          else if (O === "attack") {
            let lt = U(ct * Math.PI);
            ((q.body.position.z += 0.35 * lt),
              (q.body.rotation.x = -0.1 * lt),
              (q.head.rotation.x = -0.28 * lt),
              (q.jaw.rotation.x = 0.65 * lt),
              (q.frontL.rotation.x = -0.8 * lt),
              (q.frontR.rotation.x = -0.5 * lt));
          } else
            ((q.head.rotation.y = 0.2 * U(dt)),
              (q.tail.rotation.y = 0.3 * U(dt)),
              (q.jaw.rotation.x = 0.08 * (1 + U(dt))));
        },
        { idle: 8, walk: 16, attack: 10 },
        3.45
      )
    );
  }
  let zt = n(2949002, 1.6),
    Fe = n(16727434, 1.5),
    _e = n(12113151, 1.35);
  function Me() {
    let F = new te(),
      A = G(F, "hull"),
      I = G(F, "turret", t(0, 1.05, 0)),
      D = G(I, "gun", t(0, 1.75, 0.05));
    (f(A, g(1.5, 2.3, 1.8, 2.7, 0.44, { c: 0.3 }), h.armor, t(0, 0.78, 0)),
      f(A, m(1.3, 0.12, 2.2, 0.04), h.black, t(0, 0.52, 0)));
    for (let $ of [1, -1])
      (f(A, m(0.02, 0.05, 1.9, 0.005), h.cyan, t($ * 0.89, 0.78, 0)),
        [-0.85, 0.85].forEach((q, O) => {
          let ct = G(F, "w" + ($ > 0 ? "L" : "R") + O, t($ * 1, 0.44, q));
          (f(ct, y(0.44, 0.36, "x", 12), h.tyre, t($ * 1, 0.44, q)),
            f(ct, y(0.24, 0.42, "x", 6), h.armor2, t($ * 1, 0.44, q)),
            f(ct, w(0.15, 0.025, "x"), h.cyan, t($ * 1.22, 0.44, q)),
            f(ct, m(0.4, 0.07, 0.5, 0.01), h.steel, t($ * 1, 0.44, q)));
        }),
        f(A, m(0.5, 0.12, 0.5, 0.04), h.armor2, t($ * 0.95, 0.95, 1.25)),
        f(A, m(0.2, 0.05, 0.04, 0.01), h.red, t($ * 0.55, 0.9, 1.37)));
    (f(I, y(0.72, 0.34, "y", 8), h.armor2, t(0, 1.12, 0)),
      f(I, w(0.66, 0.03, "y"), h.cyan, t(0, 1.3, 0)),
      f(I, g(0.8, 0.85, 1, 1.05, 0.62, { c: 0.2 }), h.armor, t(0, 1.55, -0.05)),
      f(I, m(0.34, 0.12, 0.04, 0.01), h.cyan, t(0, 1.6, 0.48)));
    for (let $ of [1, -1]) {
      (f(I, g(0.3, 0.6, 0.36, 0.7, 0.55, { c: 0.08 }), h.armor2, t($ * 0.66, 1.62, -0.05)),
        f(I, m(0.32, 0.06, 0.3, 0.01), h.warn, t($ * 0.66, 1.93, -0.05)));
      let q = x(D, t($ * 0.42, 1.82, 0.1), [-0.82, 0, 0]);
      f(q, m(0.26, 0.34, 0.6, 0.06), h.black, t(0, 0, 0.05));
      for (let O of [0.1, -0.1])
        (f(q, y(0.055, 1.9, "z", 8), h.steel, t(0, O, 1.2)),
          f(q, y(0.085, 0.22, "z", 8), h.black, t(0, O, 2.05)),
          f(q, w(0.08, 0.018, "z"), h.cyan, t(0, O, 1.75)));
      f(q, m(0.06, 0.3, 0.08, 0.01), h.armor, t(0, 0, 0.95));
    }
    let W = G(I, "radar", t(0, 2.05, -0.55));
    return (
      f(I, y(0.05, 0.3, "y", 6), h.steel, t(0, 1.98, -0.55)),
      f(W, y(0.46, 0.07, "z", 14), h.armor, t(0, 2.35, -0.55), [-0.35, 0, 0]),
      f(W, w(0.42, 0.03, "z"), h.cyan, t(0, 2.35, -0.5), [-0.35, 0, 0]),
      f(W, b(0.07, 8, 6), h.red, t(0, 2.35, -0.4)),
      at(
        F,
        ($, q, O) => {
          let ct = O * B;
          if ((($.radar.rotation.y = ct), q === "walk")) {
            for (let dt of ["wL0", "wL1", "wR0", "wR1"]) $[dt].rotation.x = ct;
            (($.hull.position.y += 0.02 * U(ct * 4)), ($.turret.position.y += 0.02 * U(ct * 4)));
          } else
            q === "fire" &&
              (($.gun.position.z -= 0.2 * (1 - O) * Math.abs(U(ct * 2))),
              ($.turret.position.y += 0.02 * (1 - O) * U(ct * 3)));
        },
        { idle: 16, walk: 16, fire: 8 },
        3.5,
        { aim: ["turret", "gun", "radar"], pivot: t(0, 0, 0) }
      )
    );
  }
  function le() {
    let F = new te(),
      A = G(F, "hull"),
      I = G(F, "turret", t(0, 1.25, 0.25)),
      D = G(I, "nozzle", t(0, 1.55, 0.6));
    (f(A, g(1.5, 2.9, 1.7, 3.3, 0.55, { c: 0.22 }), h.armor, t(0, 0.82, 0)),
      f(A, g(1.2, 0.4, 1.5, 0.9, 0.4, { c: 0.12, zt: -0.2 }), h.armor2, t(0, 1, 1.6)),
      f(A, m(1.1, 0.05, 0.04, 0.01), h.cyan, t(0, 0.95, 2.06)));
    for (let W of [1, -1]) {
      (f(A, m(0.52, 0.62, 3.5, 0.24), h.tyre, t(W * 1.08, 0.36, 0)),
        f(A, m(0.6, 0.12, 3.2, 0.04), h.armor2, t(W * 1.08, 0.72, 0)),
        f(A, m(0.02, 0.04, 2.8, 0.005), h.cyan, t(W * 1.39, 0.72, 0)),
        [-1.25, -0.42, 0.42, 1.25].forEach(($, q) => {
          let O = G(F, "w" + (W > 0 ? "L" : "R") + q, t(W * 1.33, 0.34, $));
          (f(O, y(0.26, 0.08, "x", 10), h.steel, t(W * 1.33, 0.34, $)),
            f(O, m(0.1, 0.06, 0.42, 0.01), h.black, t(W * 1.36, 0.34, $)),
            f(O, w(0.13, 0.02, "x"), h.armor, t(W * 1.39, 0.34, $)));
        }),
        f(A, y(0.34, 1.25, "z", 12), h.armor2, t(W * 0.46, 1.45, -1.05)),
        f(A, b(0.34, 10, 8), h.armor2, t(W * 0.46, 1.45, -1.68)),
        f(A, b(0.34, 10, 8), h.armor2, t(W * 0.46, 1.45, -0.42)));
      for (let $ of [-1.4, -1.05, -0.7])
        f(A, w(0.35, 0.035, "z", 14), $ === -1.05 ? h.orange : h.warn, t(W * 0.46, 1.45, $));
      S(A, [t(W * 0.46, 1.75, -0.45), t(W * 0.5, 1.9, -0.05), t(W * 0.3, 1.6, 0.25)], 0.07);
    }
    (f(I, y(0.62, 0.3, "y", 8), h.armor2, t(0, 1.2, 0.25)),
      f(I, g(0.75, 0.8, 1, 1.1, 0.55, { c: 0.2 }), h.armor, t(0, 1.55, 0.2)),
      f(I, m(0.4, 0.08, 0.3, 0.02), h.warn, t(0, 1.85, 0.1)),
      f(I, m(0.3, 0.1, 0.04, 0.01), h.cyan, t(0, 1.66, 0.72)),
      f(D, y(0.24, 0.9, "z", 10), h.black, t(0, 1.5, 1.05)),
      f(D, y(0.19, 0.7, "z", 10), h.steel, t(0, 1.5, 1.7)),
      f(D, y(0.34, 0.34, "z", 10, 0.24), h.armor2, t(0, 1.5, 2.12)),
      f(D, w(0.28, 0.035, "z"), h.orange, t(0, 1.5, 2.3)));
    for (let W of [0.85, 1.15, 1.45]) f(D, w(0.27, 0.035, "z"), h.warn, t(0, 1.5, W));
    return (
      f(D, b(0.09, 8, 6), h.orange, t(0, 1.18, 2.2)),
      f(D, y(0.04, 0.9, "z", 6), h.steel, t(0, 1.2, 1.7)),
      at(
        F,
        (W, $, q) => {
          let O = q * B;
          if ($ === "walk") {
            for (let ct of ["L", "R"])
              for (let dt = 0; dt < 4; dt++) W["w" + ct + dt].rotation.x = O;
            ((W.hull.position.y += 0.015 * U(O * 4)), (W.turret.position.y += 0.015 * U(O * 4)));
          } else
            $ === "fire"
              ? ((W.nozzle.position.z -= 0.05 * Math.abs(U(O * 5))),
                (W.turret.position.y += 0.012 * U(O * 7)),
                (W.hull.rotation.x = -0.012))
              : (W.turret.position.y += 0.005 * U(O));
        },
        { idle: 8, walk: 16, fire: 12 },
        3.5,
        { aim: ["turret", "nozzle"], pivot: t(0, 0, 0.25) }
      )
    );
  }
  function qt(F, A, I) {
    (f(F, y(A, 0.22, "y", 8), h.black, t(0, 0.11, 0)),
      f(F, y(A * 0.9, 0.14, "y", 8), h.armor2, t(0, 0.27, 0)),
      f(F, w(A * 0.94, 0.035, "y", 8), I, t(0, 0.3, 0)));
    for (let D = 0; D < 4; D++) {
      let W = Math.PI / 4 + (D * Math.PI) / 2;
      (f(F, m(0.22, 0.34, 0.22, 0.05), h.warn, t(U(W) * A * 0.86, 0.45, st(W) * A * 0.86)),
        f(F, b(0.06, 8, 6), I, t(U(W) * A * 0.86, 0.68, st(W) * A * 0.86)));
    }
  }
  function Se(F) {
    let A = F === 0 ? _e : F === 1 ? Fe : zt,
      I = new te(),
      D = G(I, "base"),
      W = G(I, "fan", t(0, 2.3, 0));
    (qt(D, 1.6, A), f(D, y(0.72, 1.5, "y", 10, 0.56), h.armor, t(0, 1.08, 0)));
    for (let q of [0.62, 1.1, 1.55])
      f(D, w(0.74 - (q - 0.3) * 0.11, 0.045, "y", 20), q === 1.1 ? A : h.black, t(0, q, 0));
    (f(D, y(0.5, 0.2, "y", 10), h.black, t(0, 1.93, 0)),
      f(D, y(0.09, 0.45, "y", 8), h.steel, t(0, 2.15, 0)));
    for (let q of [0, B / 4, B / 2, (B * 3) / 4])
      f(W, m(0.62, 0.05, 0.17, 0.01), h.steel, t(U(q) * 0.34, 2.34, st(q) * 0.34), [
        0,
        q + Math.PI / 2,
        0,
      ]);
    f(W, b(0.12, 8, 6), A, t(0, 2.4, 0));
    for (let q of [1, -1]) {
      (f(D, y(0.27, 0.95, "y", 10), h.armor2, t(q * 1.02, 0.82, -0.35)),
        f(D, b(0.27, 10, 8), h.steel, t(q * 1.02, 1.3, -0.35)),
        f(D, w(0.29, 0.03, "y"), A, t(q * 1.02, 0.9, -0.35)),
        S(
          D,
          [t(q * 1.02, 1.45, -0.35), t(q * 0.85, 1.85, -0.2), t(q * 0.45, 1.6, 0)],
          0.08,
          h.steel
        ));
      let O = G(I, "p" + (q > 0 ? 0 : 1), t(q * 0.78, 0.9, 0.72));
      (f(D, y(0.2, 0.55, "y", 8), h.black, t(q * 0.78, 0.62, 0.72)),
        f(O, y(0.09, 0.6, "y", 8), h.steel, t(q * 0.78, 1, 0.72)),
        f(O, m(0.34, 0.18, 0.34, 0.05), h.warn, t(q * 0.78, 1.36, 0.72)));
    }
    (f(D, m(0.6, 0.55, 0.3, 0.07), h.armor2, t(0, 0.62, 0.85)),
      f(D, m(0.36, 0.24, 0.03, 0.008), A, t(0, 0.66, 1.01)));
    let $ = null;
    if (F === 0) {
      for (let [q, O, ct] of [
        [-0.34, 0.45, 1.22],
        [0.34, 0.45, 1.22],
        [0, 0.66, 1.22],
      ])
        f(D, g(0.44, 0.22, 0.58, 0.32, 0.2, { c: 0.04 }), h.steel, t(q, O, ct));
      for (let q of [1, -1])
        (f(D, y(0.14, 1.7, "y", 8), h.black, t(q * 0.5, 1.55, -0.95)),
          f(D, w(0.16, 0.03, "y"), h.orange, t(q * 0.5, 2.42, -0.95)));
    } else if (F === 1) {
      for (let q = 0; q < 5; q++) {
        let O = (q * B) / 5;
        X(
          D,
          t(U(O) * 0.22, 0.35, 1.15 + st(O) * 0.16),
          t(U(O) * 0.4, 1, st(O) * 0.4),
          0.62 - (q % 2) * 0.16,
          0.1,
          q % 2 ? h.crystal2 : h.crystal
        );
      }
      for (let q of [1, -1])
        v(D, t(q * 0.5, 0.35, 1.2), t(q * 0.16, 1.2, 1.15), 0.05, 0.025, h.steel, 6);
      for (let q = 0; q < 3; q++) {
        let O = (q * B) / 3 + 1;
        X(
          D,
          t(U(O) * 0.62, 1.3, st(O) * 0.62),
          t(U(O), 0.9, st(O)),
          0.7,
          0.12,
          q % 2 ? h.crystal2 : h.crystal
        );
      }
    } else {
      (f(D, b(0.34, 16, 12), zt, t(0, 0.85, 1.2)),
        f(D, y(0.3, 0.2, "y", 8), h.black, t(0, 0.45, 1.2)),
        ($ = G(I, "ring", t(0, 0.85, 1.2))),
        f($, w(0.48, 0.035, "y", 28), h.steel, t(0, 0.85, 1.2), [0.5, 0, 0.2]),
        f($, w(0.56, 0.02, "y", 28), h.cyan, t(0, 0.85, 1.2), [-0.45, 0, -0.35]));
      for (let q of [1, -1]) f(D, w(0.3, 0.05, "y", 16), zt, t(q * 1.02, 1.5, -0.35));
    }
    return at(
      I,
      (q, O, ct) => {
        let dt = ct * B;
        ((q.fan.rotation.y = dt),
          (q.p0.position.y += 0.16 * (0.5 + 0.5 * U(dt * 2)) - 0.08),
          (q.p1.position.y += 0.16 * (0.5 - 0.5 * U(dt * 2)) - 0.08),
          q.ring && (q.ring.rotation.y = dt * 2));
      },
      { idle: 32 },
      3.5
    );
  }
  function qe() {
    let F = new te(),
      A = G(F, "base"),
      I = G(F, "door", t(0, 0.8, 1.25)),
      D = G(F, "dish", t(-0.8, 2.05, -0.6));
    (qt(A, 1.9, h.cyan),
      f(A, g(2.3, 1.9, 2.6, 2.3, 0.85, { c: 0.3 }), h.armor, t(0, 0.76, -0.05)),
      f(A, g(1.3, 1.5, 2.2, 1.9, 0.5, { c: 0.18 }), h.armor2, t(0, 1.43, -0.1)));
    for (let W of [1, -1]) {
      f(A, m(0.02, 0.06, 1.5, 0.005), h.cyan, t(W * 1.26, 0.86, -0.05));
      for (let $ of [-0.6, 0, 0.6]) f(A, m(0.05, 0.2, 0.3, 0.01), _e, t(W * 1.24, 0.62, $));
      (f(A, m(0.3, 1.2, 0.36, 0.07), h.armor2, t(W * 0.76, 0.92, 1.15)),
        f(A, m(0.08, 0.9, 0.03, 0.006), h.cyan, t(W * 0.76, 0.92, 1.34)),
        f(A, m(0.9, 0.07, 0.04, 0.01), h.warn, t(W * 0.3, 1.7, 0.66), [0, 0, W * 0]));
    }
    (f(A, m(1.3, 1, 0.1, 0.02), h.black, t(0, 0.85, 1.06)),
      f(A, m(1, 0.04, 0.04, 0.01), _e, t(0, 1.28, 1.13)),
      f(A, m(1.75, 0.2, 0.5, 0.06), h.armor2, t(0, 1.6, 1.12)),
      f(A, m(0.5, 0.12, 0.04, 0.01), h.cyan, t(0, 1.6, 1.39)),
      f(I, m(1.2, 0.86, 0.09, 0.03), h.armor, t(0, 0.82, 1.2)));
    for (let W of [0.62, 0.82, 1.02]) f(I, m(1.05, 0.05, 0.02, 0.005), h.warn, t(0, W, 1.26));
    for (let W of [1.5, 1.78])
      for (let $ of [1, -1]) f(A, b(0.05, 8, 6), h.cyan, t($ * 0.55, 0.36, W));
    return (
      f(A, y(0.04, 1.2, "y", 6), h.steel, t(0.75, 2.25, -0.7)),
      f(A, b(0.08, 8, 6), h.red, t(0.75, 2.88, -0.7)),
      f(A, y(0.06, 0.4, "y", 6), h.steel, t(-0.8, 1.85, -0.6)),
      f(D, y(0.36, 0.06, "z", 14), h.armor, t(-0.8, 2.15, -0.6), [-0.5, 0, 0]),
      f(D, w(0.3, 0.025, "z"), h.cyan, t(-0.8, 2.15, -0.55), [-0.5, 0, 0]),
      at(
        F,
        (W, $, q) => {
          ((W.dish.rotation.y = q * B),
            $ === "open" &&
              (W.door.position.y +=
                0.78 * Math.min(1, Math.sin(Math.min(1, Math.max(0, q)) * Math.PI) * 1.8)));
        },
        { idle: 24, open: 12 },
        3.5
      )
    );
  }
  function gn() {
    let F = new te(),
      A = G(F, "base"),
      I = G(F, "gear", t(1.62, 1, -0.2)),
      D = G(F, "crane", t(-0.3, 2.25, -0.3)),
      W = G(D, "hook", t(0.75, 2.55, 0.4));
    qt(A, 2.2, h.cyan);
    for (let $ of [1, -1])
      (f(A, g(0.6, 2.5, 0.75, 2.8, 1.35, { c: 0.15 }), h.armor, t($ * 1.15, 1, -0.1)),
        f(A, m(0.05, 0.08, 2.1, 0.01), h.cyan, t($ * 0.86, 1.35, -0.1)),
        f(A, m(0.5, 0.1, 2.3, 0.02), h.armor2, t($ * 1.15, 1.72, -0.1)),
        f(A, m(0.3, 0.4, 0.3, 0.06), h.warn, t($ * 1.15, 0.55, 1.34)));
    (f(A, m(1.8, 1.3, 0.2, 0.04), h.black, t(0, 1, -1.3)),
      f(A, m(1.4, 0.05, 0.04, 0.01), h.orange, t(0, 0.55, -1.18)));
    for (let $ of [1, -1])
      f(A, m(1.45, 0.16, 2.4, 0.04), h.armor2, t($ * 0.66, 1.98, -0.2), [0, 0, -$ * 0.38]);
    (f(A, m(0.2, 0.14, 2.5, 0.04), h.cyan, t(0, 2.26, -0.2)),
      f(A, g(0.9, 1.2, 1.2, 1.5, 0.3, { c: 0.14 }), h.armor2, t(0, 0.56, 0.15)),
      f(A, y(0.34, 0.22, "y", 8), h.armor, t(0, 0.82, 0.1)),
      f(A, y(0.07, 0.9, "z", 8), h.steel, t(0, 0.84, 0.75)));
    for (let $ of [1, -1]) f(A, m(0.22, 0.26, 1.6, 0.1), h.tyre, t($ * 0.62, 0.5, 0.15));
    for (let $ of [-1.3, -0.75])
      (f(A, y(0.18, 1.3, "y", 8), h.black, t($, 2.3, -1.15)),
        f(A, w(0.2, 0.035, "y"), h.orange, t($, 2.98, -1.15)));
    (f(I, y(0.48, 0.14, "x", 12), h.steel, t(1.62, 1, -0.2)),
      f(I, y(0.16, 0.2, "x", 8), h.cyan, t(1.62, 1, -0.2)));
    for (let $ = 0; $ < 10; $++) {
      let q = ($ * B) / 10;
      f(I, m(0.13, 0.16, 0.13, 0.02), h.armor, t(1.62, 1 + U(q) * 0.52, -0.2 + st(q) * 0.52), [
        -q,
        0,
        0,
      ]);
    }
    return (
      f(A, y(0.14, 0.6, "y", 8), h.steel, t(-0.3, 2.4, -0.3)),
      f(D, m(1.35, 0.12, 0.16, 0.02), h.warn, t(0.3, 2.72, 0.05), [0, -0.62, 0]),
      f(D, m(0.26, 0.26, 0.26, 0.05), h.armor, t(-0.3, 2.7, -0.3)),
      f(W, y(0.02, 0.6, "y", 5), h.steel, t(0.75, 2.4, 0.4)),
      f(W, w(0.08, 0.025, "x", 10), h.orange, t(0.75, 2.06, 0.4)),
      at(
        F,
        ($, q, O) => {
          let ct = O * B;
          (($.gear.rotation.x = ct),
            ($.crane.rotation.y = 0.45 * U(ct)),
            ($.hook.position.y += 0.12 * U(ct * 2)));
        },
        { idle: 32 },
        3.5
      )
    );
  }
  function Le() {
    let F = new te(),
      A = G(F, "base"),
      I = G(F, "missile", t(0.55, 1, 0.45)),
      D = G(F, "dish", t(-0.75, 1.9, -0.55));
    (qt(A, 1.9, h.cyan),
      f(A, y(1.25, 0.6, "y", 8, 1.1), h.armor, t(-0.25, 0.64, -0.3)),
      f(A, b(0.95, 12, 8), h.armor2, t(-0.45, 0.95, -0.5)).scale.set(1, 0.72, 1),
      f(A, w(0.93, 0.035, "y", 24), h.cyan, t(-0.45, 1.12, -0.5)),
      f(A, w(0.66, 0.03, "y", 20), h.cyan, t(-0.45, 1.45, -0.5)));
    for (let $ = 0; $ < 5; $++) {
      let q = $ * 0.55 - 1.1;
      f(A, m(0.22, 0.14, 0.04, 0.01), _e, t(-0.25 + U(q) * 1.2, 0.7, -0.3 + st(q) * 1.2), [
        0,
        q,
        0,
      ]);
    }
    (f(A, y(0.55, 0.5, "y", 10), h.black, t(0.55, 0.58, 0.45)),
      f(A, w(0.55, 0.05, "y", 20), h.warn, t(0.55, 0.84, 0.45)),
      f(I, y(0.22, 1.5, "y", 12), h.steel, t(0.55, 1.6, 0.45)),
      f(I, y(0.225, 0.16, "y", 12), h.warn, t(0.55, 1.3, 0.45)),
      f(I, y(0.225, 0.12, "y", 12), h.black, t(0.55, 2, 0.45)),
      f(I, new os(0.22, 0.55, 12), h.red, t(0.55, 2.62, 0.45)));
    for (let $ = 0; $ < 4; $++) {
      let q = ($ * B) / 4 + 0.4;
      f(I, m(0.04, 0.45, 0.3, 0.01), h.armor2, t(0.55 + U(q) * 0.3, 1.05, 0.45 + st(q) * 0.3), [
        0,
        q,
        0,
      ]);
    }
    for (let $ of [1, -1])
      (v(A, t(0.55 + $ * 0.62, 0.4, 0.45), t(0.55 + $ * 0.32, 2.1, 0.45), 0.07, 0.04, h.armor2, 6),
        f(A, m(0.2, 0.06, 0.1, 0.01), h.steel, t(0.55 + $ * 0.28, 1.95, 0.45)),
        f(A, b(0.07, 8, 6), h.red, t(0.55 + $ * 0.33, 2.18, 0.45)));
    (f(A, y(0.07, 0.75, "y", 6), h.steel, t(-0.75, 1.55, -0.55)),
      f(D, y(0.55, 0.08, "z", 16), h.armor, t(-0.75, 2.05, -0.55), [-0.6, 0, 0]),
      f(D, w(0.48, 0.03, "z", 24), h.cyan, t(-0.75, 2.05, -0.5), [-0.6, 0, 0]),
      f(D, b(0.08, 8, 6), Fe, t(-0.75, 2.22, -0.3)));
    for (let [$, q] of [
      [-1.3, 0.75],
      [-0.85, 1.15],
    ])
      (f(A, y(0.2, 0.55, "y", 8), h.warn, t($, 0.62, q)),
        f(A, w(0.21, 0.03, "y"), h.black, t($, 0.75, q)),
        f(A, b(0.08, 8, 6), zt, t($, 0.95, q)));
    return at(
      F,
      ($, q, O) => {
        let ct = O * B;
        (($.dish.rotation.y = ct),
          ($.missile.position.y += 0.14 * (0.5 - 0.5 * st(ct))),
          ($.missile.rotation.y = ct));
      },
      { idle: 32 },
      3.5
    );
  }
  let Bt = n(16747034, 1.9),
    pt = n(8191952, 1.6),
    Ht = (F, A, I, D, W, $) => {
      for (let q of [1, -1])
        for (let O = 0; O < A; O++) {
          let ct = A === 1 ? 0 : 0.34 - (0.68 * O) / (A - 1),
            dt = t(q * I, D, ct),
            lt = G(F, "leg" + (q > 0 ? "L" : "R") + O, dt);
          T(
            lt,
            [dt, t(q * (I + W * 0.6), D + 0.34, ct * 1.6), t(q * (I + W), 0.01, ct * 2.2)],
            [$, $ * 0.7, 0.01]
          );
        }
    },
    Gt = (F, A, I, D = 0.38) => {
      for (let [W, $] of [
        [1, "L"],
        [-1, "R"],
      ])
        for (let q = 0; q < I; q++) {
          let O = F["leg" + $ + q],
            ct = ((q + (W > 0 ? 0 : 1)) % 2) * Math.PI;
          ((O.rotation.y = -W * 0.4 * U(A + ct)), (O.rotation.z = W * D * Math.max(0, st(A + ct))));
        }
    };
  function xe() {
    let F = new te(),
      A = G(F, "body", t(0, 0.6, 0)),
      I = G(A, "sac", t(0, 0.72, -0.12));
    f(I, b(0.42, 12, 10), Bt, t(0, 0.74, -0.14)).scale.set(1, 0.92, 1.08);
    for (let D = 0; D < 7; D++) {
      let W = (D * B) / 7;
      X(
        I,
        t(U(W) * 0.3, 0.86, st(W) * 0.3 - 0.14),
        t(U(W), 0.8, st(W)),
        0.34,
        0.075,
        D % 2 ? h.crystal2 : h.rock2
      );
    }
    for (let D of [1, -1])
      N(I, t(D * 0.3, 0.62, -0.14), t(0.18, 0.26, 0.3), 31 + D, h.rock, 1, 0.22, 0);
    N(A, t(0, 0.46, 0.32), t(0.2, 0.17, 0.2), 35, h.rock2, 1, 0.22, 0);
    for (let D of [1, -1])
      (P(A, t(D * 0.1, 0.52, 0.5), 0.055),
        L(A, t(D * 0.1, 0.38, 0.48), t(-D * 0.3, -0.2, 1), 0.24, 0.04));
    return (
      Ht(F, 3, 0.22, 0.4, 0.55, 0.065),
      at(
        F,
        (D, W, $) => {
          let q = $ * B;
          W === "walk"
            ? (Gt(D, q, 3),
              (D.body.position.y += 0.05 * Math.abs(U(q))),
              D.sac.scale.setScalar(1 + 0.07 * U(q * 2)))
            : W === "attack"
              ? (D.sac.scale.setScalar(1.15 + 0.2 * U(q * 3)),
                (D.body.position.y += 0.08 * Math.abs(U(q * 2))))
              : D.sac.scale.setScalar(1 + 0.05 * U(q));
        },
        { idle: 8, walk: 12, attack: 8 },
        3.4
      )
    );
  }
  function de() {
    let F = new te(),
      A = G(F, "body", t(0, 0.6, 0)),
      I = G(A, "head", t(0, 0.52, 0.55));
    N(A, t(0, 0.5, -0.06), t(0.46, 0.26, 0.62), 61, h.rock2, 1, 0.18, 0.05);
    for (let D of [1, -1])
      f(A, g(0.34, 0.9, 0.46, 1.06, 0.26, { c: 0.13 }), h.armor2, t(D * 0.25, 0.74, -0.1), [
        0,
        0,
        -D * 0.3,
      ]);
    f(A, g(0.5, 0.3, 0.7, 0.42, 0.22, { c: 0.11 }), h.armor2, t(0, 0.72, 0.42), [0.12, 0, 0]);
    for (let D of [-0.45, -0.1, 0.25]) f(A, m(0.05, 0.04, 0.2, 0.01), h.vein, t(0, 0.86, D));
    (N(I, t(0, 0.5, 0.74), t(0.24, 0.18, 0.22), 62, h.rock, 1, 0.2, 0),
      X(I, t(0, 0.6, 0.84), t(0, 0.8, 0.7), 0.72, 0.11, h.crystal2));
    for (let D of [1, -1])
      (P(I, t(D * 0.13, 0.55, 0.92), 0.05),
        L(I, t(D * 0.17, 0.42, 0.9), t(-D * 0.45, -0.1, 1), 0.36, 0.055),
        X(A, t(D * 0.46, 0.72, -0.3), t(D, 0.5, -0.35), 0.4, 0.08));
    return (
      Ht(F, 3, 0.38, 0.42, 0.55, 0.1),
      at(
        F,
        (D, W, $) => {
          let q = $ * B;
          if (W === "walk")
            (Gt(D, q, 3, 0.3),
              (D.body.position.y += 0.03 * Math.abs(U(q))),
              (D.head.rotation.x = 0.06 * U(q)));
          else if (W === "attack") {
            let O = U($ * Math.PI);
            ((D.head.rotation.x = 0.5 * O - 0.55 * U(Math.max(0, $ - 0.5) * 2 * Math.PI)),
              (D.body.position.z += 0.2 * O));
          } else D.body.position.y += 0.015 * U(q);
        },
        { idle: 6, walk: 12, attack: 8 },
        4.4
      )
    );
  }
  function en() {
    let F = new te(),
      A = G(F, "body", t(0, 0.7, 0)),
      I = G(A, "launcher", t(0, 1, -0.2)),
      D = G(A, "head", t(0, 0.78, 0.46));
    (N(A, t(0, 0.72, -0.05), t(0.34, 0.3, 0.52), 71, h.rock, 1, 0.22, 0.08),
      N(I, t(0, 1.08, -0.18), t(0.3, 0.24, 0.34), 72, h.rock2, 1, 0.2, 0),
      X(I, t(0, 1.18, -0.18), t(0, 0.42, 1), 1.15, 0.13, h.crystal));
    for (let W of [1, -1])
      (X(I, t(W * 0.2, 1.12, -0.2), t(W * 0.18, 0.55, 1), 0.82, 0.085, h.crystal2),
        X(I, t(W * 0.14, 1.24, -0.3), t(W * 0.5, 1, -0.35), 0.5, 0.075, h.crystal2));
    (f(I, w(0.2, 0.035, "z"), h.vein, t(0, 1.22, -0.05)),
      N(D, t(0, 0.82, 0.62), t(0.19, 0.15, 0.22), 73, h.rock2, 1, 0.2, 0));
    for (let W of [1, -1])
      (P(D, t(W * 0.09, 0.88, 0.8), 0.05),
        L(D, t(W * 0.08, 0.72, 0.78), t(0, -0.5, 1), 0.2, 0.035));
    for (let W of [1, -1])
      for (let [$, q] of [
        [0, 0.3],
        [1, -0.36],
      ]) {
        let O = t(W * 0.26, 0.66, q),
          ct = G(F, "leg" + (W > 0 ? "L" : "R") + $, O);
        T(ct, [O, t(W * 0.62, 0.78, q * 1.5), t(W * 0.72, 0.01, q * 2)], [0.1, 0.075, 0.02]);
      }
    return at(
      F,
      (W, $, q) => {
        let O = q * B;
        if ($ === "walk") {
          for (let [ct, dt] of [
            ["L0", 0],
            ["R0", Math.PI],
            ["L1", Math.PI],
            ["R1", 0],
          ])
            ((W["leg" + ct].rotation.x = -0.45 * U(O + dt)),
              (W["leg" + ct].position.y += 0.1 * Math.max(0, st(O + dt))));
          W.body.position.y += 0.04 * Math.abs(U(O));
        } else if ($ === "attack") {
          let ct = U((Math.min(1, q * 2) * Math.PI) / 2),
            dt = U(Math.max(0, q - 0.5) * 2 * Math.PI);
          ((W.launcher.position.z += -0.18 * ct + 0.4 * dt),
            (W.launcher.rotation.x = -0.12 * ct + 0.2 * dt),
            (W.body.position.z -= 0.06 * dt));
        } else ((W.launcher.rotation.y = 0.12 * U(O)), (W.head.rotation.y = 0.18 * U(O + 1)));
      },
      { idle: 8, walk: 12, attack: 8 },
      3.8
    );
  }
  function nn() {
    let F = new te(),
      A = G(F, "body", t(0, 0.8, 0)),
      I = G(A, "core", t(0, 1.7, 0)),
      D = G(A, "ring", t(0, 1.5, 0));
    (N(A, t(0, 0.72, 0), t(0.32, 0.26, 0.32), 81, h.rock2, 1, 0.22, 0.06),
      v(A, t(0, 0.8, 0), t(0, 1.36, 0), 0.2, 0.09, h.rock, 6),
      f(I, b(0.2, 12, 10), pt, t(0, 1.78, 0)),
      X(I, t(0, 1.9, 0), t(0, 1, 0), 0.85, 0.14, h.crystal2),
      X(I, t(0, 1.68, 0), t(0, -1, 0), 0.34, 0.11, h.crystal2));
    for (let W of [1, -1]) X(I, t(W * 0.14, 1.82, 0), t(W * 0.7, 1, 0), 0.46, 0.07, pt);
    for (let W = 0; W < 4; W++) {
      let $ = (W * B) / 4;
      X(
        D,
        t(U($) * 0.56, 1.36, st($) * 0.56),
        t(U($) * 0.25, 1, st($) * 0.25),
        0.42,
        0.07,
        W % 2 ? pt : h.crystal2
      );
    }
    f(D, w(0.56, 0.014, "y", 28), pt, t(0, 1.5, 0));
    for (let W = 0; W < 3; W++) {
      let $ = (W * B) / 3,
        q = t(U($) * 0.2, 0.66, st($) * 0.2),
        O = G(F, "leg" + W, q);
      T(
        O,
        [q, t(U($) * 0.55, 0.78, st($) * 0.55), t(U($) * 0.66, 0.01, st($) * 0.66)],
        [0.09, 0.065, 0.015]
      );
    }
    return at(
      F,
      (W, $, q) => {
        let O = q * B;
        if (
          ((W.ring.rotation.y = O),
          (W.core.position.y += 0.09 * U(O)),
          (W.core.rotation.y = -O),
          $ === "walk")
        )
          for (let ct = 0; ct < 3; ct++) {
            let dt = W["leg" + ct];
            ((dt.rotation.x = -0.3 * U(O + (ct * B) / 3)),
              (dt.position.y += 0.08 * Math.max(0, st(O + (ct * B) / 3))));
          }
      },
      { idle: 16, walk: 16, attack: 16 },
      3.9
    );
  }
  function Un() {
    let F = new te(),
      A = G(F, "body", t(0, 1, 0)),
      I = G(A, "head", t(0, 0.8, 0.9));
    (N(A, t(0, 1.16, -0.2), t(0.8, 0.66, 0.98), 91, h.rock, 2, 0.2, 0.06),
      N(A, t(0, 0.78, 0.5), t(0.56, 0.4, 0.46), 92, h.rock2, 1, 0.2, 0),
      [
        [0.46, 1.6, 0.1, 0.2],
        [-0.44, 1.66, -0.3, 0.23],
        [0.1, 1.82, -0.62, 0.21],
        [-0.14, 1.78, 0.26, 0.17],
        [0.55, 1.3, -0.66, 0.18],
        [-0.6, 1.22, 0.3, 0.16],
      ].forEach(([D, W, $, q], O) => {
        let ct = G(A, "pod" + O, t(D, W, $));
        f(ct, b(q, 10, 8), O % 2 ? Bt : h.vein, t(D, W, $)).scale.set(1, 1.2, 1);
        for (let dt = 0; dt < 4; dt++) {
          let lt = (dt * B) / 4;
          J(
            ct,
            t(D + U(lt) * q * 0.8, W - 0.04, $ + st(lt) * q * 0.8),
            t(U(lt), 0.8, st(lt)),
            q * 1.6,
            q * 0.28,
            h.tooth
          );
        }
      }));
    for (let [D, W, $] of [
      [0, -0.95, 0.8],
      [0.4, -0.8, 0.55],
      [-0.45, -0.75, 0.62],
    ])
      X(A, t(D, 1.3, W), t(D * 0.7, 0.8, -1), $, 0.13, h.crystal);
    N(I, t(0, 0.78, 1.04), t(0.3, 0.24, 0.3), 93, h.rock2, 1, 0.2, 0);
    for (let D of [1, -1])
      (P(I, t(D * 0.16, 0.9, 1.28), 0.07),
        L(I, t(D * 0.2, 0.66, 1.24), t(-D * 0.3, -0.3, 1), 0.34, 0.06));
    return (
      Ht(F, 3, 0.6, 0.74, 0.72, 0.16),
      at(
        F,
        (D, W, $) => {
          let q = $ * B;
          for (let O = 0; O < 6; O++) D["pod" + O].scale.setScalar(1 + 0.12 * U(q * 2 + O * 1.7));
          if (W === "walk")
            (Gt(D, q, 3, 0.26),
              (D.body.position.y += 0.06 * Math.abs(U(q))),
              (D.body.rotation.z = 0.04 * U(q)));
          else if (W === "attack") {
            let O = U($ * Math.PI);
            ((D.head.rotation.x = -0.5 * O), (D.body.position.z += 0.2 * O));
          } else D.body.position.y += 0.03 * U(q);
        },
        { idle: 8, walk: 16, attack: 10 },
        5.2
      )
    );
  }
  function ai() {
    let F = new te(),
      A = G(F, "body", t(0, 1.2, 0)),
      I = G(A, "tail", t(0, 1.2, -0.7));
    (N(A, t(0, 1.22, 0), t(0.46, 0.26, 0.78), 95, h.rock, 1, 0.2, 0.08),
      N(A, t(0, 1.24, 0.82), t(0.26, 0.18, 0.26), 96, h.rock2, 1, 0.2, 0));
    for (let D of [1, -1])
      (P(A, t(D * 0.13, 1.3, 1.04), 0.06),
        X(A, t(D * 0.2, 1.4, 0.3), t(D * 0.4, 1, -0.5), 0.55, 0.1));
    (f(A, b(0.2, 10, 8), Bt, t(0, 0.95, 0.14)), f(A, b(0.15, 10, 8), Bt, t(0, 0.98, -0.3)));
    for (let D of [1, -1]) {
      let W = G(A, "wing" + (D > 0 ? "L" : "R"), t(D * 0.36, 1.26, 0)),
        $ = G(W, "tip" + (D > 0 ? "L" : "R"), t(D * 1.25, 1.3, -0.1));
      (f(W, g(0.9, 0.9, 0.96, 1, 0.13, { c: 0.3 }), h.rock2, t(D * 0.82, 1.28, -0.06), [
        0,
        D * 0.16,
        0,
      ]),
        f(W, m(0.7, 0.03, 0.07, 0.01), h.vein, t(D * 0.8, 1.36, 0.02), [0, D * 0.16, 0]),
        f($, g(0.82, 0.5, 0.88, 0.58, 0.09, { c: 0.22 }), h.rock, t(D * 1.66, 1.3, -0.26), [
          0,
          D * 0.34,
          0,
        ]),
        X($, t(D * 1.95, 1.32, -0.4), t(D, 0.25, -0.6), 0.62, 0.09, h.crystal2),
        X(W, t(D * 0.9, 1.36, -0.34), t(D * 0.2, 0.7, -1), 0.5, 0.08, h.crystal2));
    }
    return (
      N(I, t(0, 1.2, -0.96), t(0.2, 0.14, 0.4), 97, h.rock2, 1, 0.2, 0),
      X(I, t(0, 1.2, -1.26), t(0, 0.1, -1), 0.7, 0.12),
      at(
        F,
        (D, W, $) => {
          let q = $ * B,
            O = U(q);
          ((D.wingL.rotation.z = 0.06 + 0.3 * O),
            (D.wingR.rotation.z = -0.06 - 0.3 * O),
            (D.tipL.rotation.z = 0.3 * U(q - 0.9)),
            (D.tipR.rotation.z = -0.3 * U(q - 0.9)),
            (D.body.position.y += -0.1 * st(q)),
            (D.tail.rotation.x = 0.14 * U(q + 1.4)));
        },
        { idle: 12, walk: 16, attack: 16 },
        4.2
      )
    );
  }
  function sn() {
    let F = new te(),
      A = G(F, "base"),
      I = G(F, "dish", t(0, 4.35, 0));
    qt(A, 1, _e);
    for (let D = 0; D < 3; D++) {
      let W = (D * B) / 3;
      v(
        A,
        t(U(W) * 0.62, 0.3, st(W) * 0.62),
        t(U(W) * 0.16, 3.7, st(W) * 0.16),
        0.07,
        0.05,
        h.steel,
        6
      );
      for (let $ of [1.2, 2.3]) {
        let q = 0.62 - ($ - 0.3) * 0.135,
          O = 0.62 - ($ + 0.7) * 0.135,
          ct = W + B / 3;
        v(A, t(U(W) * q, $, st(W) * q), t(U(ct) * O, $ + 1, st(ct) * O), 0.025, 0.025, h.armor2, 5);
      }
    }
    return (
      f(A, y(0.42, 0.16, "y", 8), h.armor, t(0, 3.74, 0)),
      f(A, w(0.44, 0.03, "y", 8), h.cyan, t(0, 3.84, 0)),
      f(A, y(0.1, 0.6, "y", 8), h.black, t(0, 4.05, 0)),
      f(I, y(0.18, 0.14, "z", 12, 0.66), h.armor, t(0, 4.5, 0.1), [-0.25, 0, 0]),
      f(I, w(0.62, 0.03, "z", 20), h.cyan, t(0, 4.52, 0.19), [-0.25, 0, 0]),
      f(I, y(0.025, 0.45, "z", 6), h.steel, t(0, 4.55, 0.38), [-0.25, 0, 0]),
      f(I, b(0.07, 8, 6), h.red, t(0, 4.62, 0.6)),
      f(I, m(0.34, 0.3, 0.26, 0.06), h.armor2, t(0, 4.45, -0.14)),
      f(A, y(0.02, 0.8, "y", 6), h.steel, t(0.3, 4.2, -0.2)),
      f(A, b(0.045, 8, 6), h.red, t(0.3, 4.62, -0.2)),
      at(
        F,
        (D, W, $) => {
          D.dish.rotation.y = $ * B;
        },
        { idle: 48 },
        3.2
      )
    );
  }
  function ci() {
    let F = new te(),
      A = G(F, "base"),
      I = G(F, "turret", t(0, 2.3, 0)),
      D = G(I, "gun", t(0, 2.45, 0.3));
    (qt(A, 1.3, _e), f(A, g(1.05, 1.05, 1.5, 1.5, 1.5, { c: 0.3 }), h.armor2, t(0, 1.1, 0)));
    for (let W of [1, -1])
      (f(A, m(0.05, 0.7, 0.5, 0.01), h.cyan, t(W * 0.62, 1.15, 0)),
        f(A, m(0.5, 0.3, 0.05, 0.01), h.warn, t(0, 0.75, W * 0.7)));
    (f(A, y(0.46, 0.24, "y", 10), h.black, t(0, 1.96, 0)),
      f(I, g(0.9, 1, 1.1, 1.2, 0.7, { c: 0.24 }), h.armor, t(0, 2.45, -0.08)),
      f(I, m(0.5, 0.12, 0.06, 0.02), h.cyan, t(0, 2.56, 0.47)),
      f(I, m(0.34, 0.1, 0.4, 0.03), h.warn, t(0, 2.84, -0.2)),
      f(I, y(0.015, 0.5, "y", 6), h.steel, t(-0.36, 3.05, -0.4)),
      f(I, b(0.04, 8, 6), h.red, t(-0.36, 3.3, -0.4)));
    for (let W of [1, -1])
      (f(D, g(0.18, 0.3, 0.2, 0.34, 0.2, { c: 0.05 }), h.black, t(W * 0.56, 2.45, 0.16)),
        f(D, y(0.07, 1.25, "z", 8), h.steel, t(W * 0.56, 2.45, 0.86)),
        f(D, w(0.09, 0.022, "z"), h.cyan, t(W * 0.56, 2.45, 1.34)));
    return at(
      F,
      (W, $, q) => {
        $ === "fire" && (W.gun.position.z -= 0.22 * Math.max(0, 1 - q * 1.8));
      },
      { idle: 4, fire: 8 },
      3.2,
      { aim: ["turret", "gun"], pivot: t(0, 0, 0) }
    );
  }
  function Ji() {
    let F = new te(),
      A = G(F, "base"),
      I = G(F, "turret", t(0, 1.6, 0)),
      D = G(I, "gun", t(0, 2.3, 0.2));
    (qt(A, 1.55, _e), f(A, g(1.9, 1.9, 2.4, 2.4, 0.8, { c: 0.55 }), h.armor2, t(0, 0.72, 0)));
    for (let W of [1, -1])
      for (let $ of [-0.9, 0.9])
        (f(A, g(0.42, 0.42, 0.62, 0.62, 0.5, { c: 0.12 }), h.armor, t(W * 1.25, 0.55, $)),
          f(A, y(0.09, 0.55, "y", 8), h.steel, t(W * 1.25, 0.95, $)),
          f(A, b(0.06, 8, 6), h.cyan, t(W * 1.25, 1.26, $)));
    (f(A, y(0.88, 0.3, "y", 12), h.black, t(0, 1.25, 0)),
      f(A, w(0.9, 0.04, "y", 20), h.cyan, t(0, 1.38, 0)),
      f(I, g(1.3, 1.45, 1.7, 1.85, 0.86, { c: 0.4 }), h.armor, t(0, 1.86, -0.18)));
    for (let W of [1, -1])
      (f(I, g(0.34, 0.9, 0.42, 1.1, 0.7, { c: 0.12 }), h.armor2, t(W * 0.92, 1.9, -0.3)),
        f(I, m(0.05, 0.2, 0.7, 0.01), h.cyan, t(W * 1.13, 1.92, -0.3)));
    (f(I, m(0.62, 0.14, 0.5, 0.04), h.warn, t(0, 2.34, -0.7)),
      f(I, y(0.02, 0.7, "y", 6), h.steel, t(-0.6, 2.6, -0.8)),
      f(I, b(0.05, 8, 6), h.red, t(-0.6, 2.96, -0.8)),
      H(D, t(0, 2.2, 0.4), 2.5, 0.2),
      f(D, g(0.62, 0.6, 0.7, 0.7, 0.62, { c: 0.18 }), h.armor2, t(0, 2.2, 0.6)));
    for (let W = 0; W < 3; W++) f(D, w(0.27, 0.045, "z", 16), h.cyan, t(0, 2.2, 1.35 + 0.45 * W));
    return at(
      F,
      (W, $, q) => {
        if ($ === "fire") {
          let O = q < 0.08 ? q / 0.08 : Math.pow(Math.max(0, 1 - (q - 0.08) / 0.8), 2);
          ((W.gun.position.z -= 1.15 * O),
            (W.gun.position.y += 0.1 * O),
            (W.gun.rotation.x -= 0.09 * O),
            (W.turret.position.z -= 0.22 * O),
            (W.turret.position.y -= 0.07 * O));
        }
      },
      { idle: 4, fire: 36 },
      4.6,
      { aim: ["turret", "gun"], pivot: t(0, 0, 0) }
    );
  }
  function ol() {
    let F = new te(),
      A = G(F, "base"),
      I = G(F, "spin", t(0, 1.9, 0));
    (qt(A, 1.45, zt),
      f(A, y(0.62, 1, "y", 8, 0.44), h.armor, t(0, 0.82, 0)),
      f(A, w(0.6, 0.04, "y", 16), zt, t(0, 0.72, 0)),
      f(A, y(0.2, 0.9, "y", 8), h.steel, t(0, 1.7, 0)),
      f(A, b(0.26, 12, 10), zt, t(0, 2.3, 0)));
    for (let [D, W] of [
      [0.5, 0.14],
      [0.14, 0.5],
    ])
      f(A, m(D, W, 0.06, 0.02), zt, t(0, 1, 0.62));
    for (let D = 0; D < 3; D++) {
      let W = (D * B) / 3,
        $ = U(W) * 1.02,
        q = st(W) * 1.02;
      (v(I, t(U(W) * 0.18, 1.9, st(W) * 0.18), t($, 2.05, q), 0.07, 0.05, h.armor2, 6),
        f(I, m(0.3, 0.24, 0.3, 0.06), h.warn, t($, 2.05, q)),
        f(I, b(0.1, 10, 8), zt, t($, 1.82, q)),
        v(I, t($, 1.9, q), t($, 1.5, q), 0.035, 0.01, h.steel, 5));
    }
    return (
      f(I, w(1.02, 0.016, "y", 36), zt, t(0, 2.06, 0)),
      at(
        F,
        (D, W, $) => {
          ((D.spin.rotation.y = $ * B), (D.spin.position.y += 0.08 * U($ * B * 2)));
        },
        { idle: 32 },
        3.4
      )
    );
  }
  function ld() {
    let F = new te(),
      A = G(F, "base"),
      I = G(A, "core", t(0, 0.9, 0)),
      D = G(A, "eggs", t(0, 0.3, 0));
    for (let W = 0; W < 11; W++) {
      let $ = (W * B) / 11;
      N(
        A,
        t(U($) * 1.65, 0.28, st($) * 1.65),
        t(0.55, 0.4 + ((W * 5) % 3) * 0.14, 0.55),
        W + 101,
        W % 2 ? h.rock : h.rock2,
        1,
        0.3,
        0.18
      );
    }
    for (let W = 0; W < 7; W++) {
      let $ = (W * B) / 7 + 0.45,
        q = 2.5 + ((W * 3) % 4) * 0.34;
      Math.cos($) > 0.72 ||
        X(
          A,
          t(U($) * 1.3, 0.35, st($) * 1.3),
          t(U($) * 0.55, 1, st($) * 0.55),
          q,
          q * 0.13,
          W % 2 ? h.crystal2 : h.crystal
        );
    }
    for (let W = 0; W < 4; W++) {
      let $ = (W * B) / 4 + 2.2;
      v(
        A,
        t(U($) * 1.9, 0.1, st($) * 1.9),
        t(U($) * 0.55, 1.95, st($) * 0.55),
        0.3,
        0.1,
        h.rock2,
        6
      );
    }
    f(I, b(0.78, 14, 12), Fe, t(0, 1.05, 0)).scale.set(1, 1.18, 1);
    for (let W = 0; W < 6; W++) {
      let $ = (W * B) / 6;
      v(
        I,
        t(U($) * 0.95, 0.45, st($) * 0.95),
        t(U($) * 0.3, 1.95, st($) * 0.3),
        0.09,
        0.035,
        h.rock2,
        5
      );
    }
    X(I, t(0, 1.8, 0), t(0, 1, 0), 1.15, 0.19, h.crystal);
    for (let [W, $, q] of [
      [1.15, 1.35, 0.3],
      [-1.3, 1.2, 0.36],
      [0.15, 1.85, 0.25],
      [-1.75, -0.4, 0.28],
    ])
      ((f(D, b(q, 10, 8), Bt, t(W, q * 0.9, $)).scale.y = 1.25),
        N(
          D,
          t(W, 0.06, $),
          t(q * 1.1, q * 0.35, q * 1.1),
          Math.round(W * 9) + 120,
          h.rock2,
          0,
          0.25,
          0
        ));
    return at(
      F,
      (W, $, q) => {
        let O = q * B;
        (W.core.scale.setScalar(1 + 0.07 * U(O) + 0.03 * U(O * 3)),
          W.eggs.scale.setScalar(1 + 0.05 * st(O * 2)));
      },
      { idle: 24 },
      4.6
    );
  }
  let hi = e(6122112, 0.45, 0.62, l),
    Nn = e(3752282, 0.5, 0.6, l),
    ir = e(9064752, 0.62, 0.4, l),
    Hs = e(1053467, 0.7, 0.35),
    ps = n(5232895, 1.3),
    Ic = n(16738848, 1.5),
    ud = e(2169907, 0.35, 0.55, u),
    al = e(9275302, 0.6, 0.2, u),
    rt = e(4867680, 0.8, 0.15, u),
    bt = () => new te();
  function Mt() {
    let F = bt();
    (f(F, g(3.2, 7.4, 4.6, 8.2, 2.4, { c: 0.9 }), hi, t(-2.2, 1.2, 0), [0, Math.PI / 2, 0]),
      f(F, g(2.6, 6, 4, 6.8, 2, { c: 0.8 }), Nn, t(5.4, 0.9, 0.35), [0, Math.PI / 2 + 0.09, 0.06]),
      f(F, g(0.9, 3, 2.6, 4.2, 1.3, { c: 0.4 }), hi, t(10, 0.5, 0.75), [
        0,
        Math.PI / 2 + 0.2,
        0.1,
      ]));
    for (let A = 0; A < 5; A++) {
      let I = 1.55 + A * 0.32;
      f(F, w(1.75 - A * 0.09, 0.07, "x", 14), A % 2 ? h.steel : Hs, t(I, 0.75, 0.1 + A * 0.05));
    }
    (f(F, g(1.5, 2.2, 2.3, 3.2, 1.3, { c: 0.4 }), Nn, t(-3.6, 3, 0), [0, Math.PI / 2, 0]),
      f(F, g(1, 1.2, 1.4, 1.7, 0.7, { c: 0.25 }), hi, t(-3.9, 3.95, 0), [0, Math.PI / 2, 0]),
      f(F, m(1.5, 0.14, 1.06, 0.03), ps, t(-3.85, 4, 0)),
      f(F, y(0.06, 1.7, "y", 6), h.steel, t(-4.3, 5, 0.25)),
      f(F, b(0.14, 8, 6), h.red, t(-4.3, 5.9, 0.25)),
      f(F, g(1.5, 0.6, 3.4, 2.6, 0.28, { c: 0.1 }), Nn, t(-1, 1.2, 3), [0.18, 0.35, 0]),
      f(F, g(1.2, 0.5, 3, 2.2, 0.26, { c: 0.1 }), Nn, t(-4, 0.7, -3.1), [-0.12, -0.3, 0]));
    for (let A of [1, -1])
      for (let I = 0; I < 9; I++)
        (I * 7 + A * 3 + 20) % 5 &&
          f(F, m(0.28, 0.16, 0.08, 0.02), I % 4 === 1 ? Ic : ps, t(-5.3 + I * 0.7, 1.55, A * 2.02));
    for (let A = 0; A < 4; A++)
      f(F, m(0.34, 0.07, 3.3, 0.02), ir, t(-4.9 + A * 1.9, 2.43, 0), [0, 0.18 * (A % 2), 0]);
    for (let A = 0; A < 6; A++)
      f(
        F,
        g(0.8, 1, 1, 1.25, 0.2, { c: 0.08 }),
        A % 2 ? Nn : hi,
        t(-5.2 + A * 1.15, 2.5, ((A % 3) - 1) * 0.9),
        [0, A * 0.4, 0]
      );
    for (let [A, I] of [
      [1.5, 1.15],
      [1.5, -1.15],
      [2.3, 0],
    ])
      (f(F, y(0.78, 1.7, "x", 12, 0.62), Nn, t(-6.9, A, I)),
        f(F, w(0.74, 0.09, "x", 14), h.steel, t(-7.72, A, I)),
        f(F, y(0.55, 0.1, "x", 12), Hs, t(-7.74, A, I)),
        f(F, w(0.34, 0.05, "x", 10), Ic, t(-7.82, A, I)));
    for (let A = 0; A < 22; A++) {
      let I = (A * B) / 22,
        D = st(I) * 9.4 + 1,
        W = U(I) * 2.9;
      N(
        F,
        t(D, 0.1, W),
        t(0.55 + (0.35 * ((A * 5) % 3)) / 2, 0.45 + (0.3 * ((A * 7) % 4)) / 3, 0.6),
        A + 11,
        rt,
        0,
        0.3,
        0
      );
    }
    for (let [A, I, D, W] of [
      [7.6, 1.9, 2.4, 0],
      [8.3, 1.4, 1.5, 1],
      [3.3, -2.1, 2, 1],
      [-1.2, -2.3, 1.2, 0],
      [-6, 2, 1.6, 1],
    ])
      X(F, t(A, 0.4, I), t((A % 2) * 0.3, 1, I * 0.2), D, D * 0.17, W ? h.crystal2 : h.crystal);
    return F;
  }
  function wt() {
    let F = bt();
    (f(F, y(1.55, 3.4, "x", 12, 1.25), Nn, t(0, 1.1, 0), [0, 0, 0.22]),
      f(F, w(1.56, 0.12, "x", 16), h.steel, t(-1.55, 0.8, 0), [0, 0, 0.22]),
      f(F, y(1.15, 0.14, "x", 12), Hs, t(-1.75, 0.76, 0), [0, 0, 0.22]),
      f(F, w(0.7, 0.08, "x", 12), Ic, t(-1.86, 0.74, 0), [0, 0, 0.22]));
    for (let A = 0; A < 4; A++) {
      let I = (A * B) / 4 + 0.5;
      f(
        F,
        g(0.14, 0.9, 0.18, 2.2, 1.7, { c: 0.05 }),
        A % 2 ? hi : ir,
        t(0.4, 1.3 + st(I) * 1.7, U(I) * 1.7),
        [I, 0, 0]
      );
    }
    for (let A = 0; A < 8; A++) {
      let I = (A * B) / 8;
      f(F, m(0.09, 0.09, 1.1, 0.02), h.steel, t(1.9, 1.4 + st(I) * 0.85, U(I) * 0.85), [
        I * 0.4,
        I * 0.3,
        0.5,
      ]);
    }
    for (let A = 0; A < 9; A++) {
      let I = (A * B) / 9;
      N(F, t(st(I) * 2.6, 0.05, U(I) * 1.9), t(0.5, 0.3, 0.45), A + 40, rt, 0, 0.3, 0);
    }
    return F;
  }
  function _t() {
    let F = bt();
    (f(F, g(0.55, 0.3, 1.15, 0.7, 3.6, { c: 0.1 }), ud, t(0, 1.7, 0), [0, 0, 0.05]),
      f(F, m(0.05, 2.3, 0.03, 0.008), h.cyan, t(-0.02, 1.75, 0.27), [-0.055, 0, 0.07]));
    for (let A of [0.9, 1.7, 2.45])
      f(
        F,
        m(0.34 - A * 0.05, 0.045, 0.03, 0.008),
        h.cyan,
        t(-0.02 * A, A, 0.3 - A * 0.055),
        [-0.055, 0, 0.05]
      );
    for (let A = 0; A < 5; A++) {
      let I = (A * B) / 5 + 0.3;
      N(F, t(st(I) * 0.85, 0.05, U(I) * 0.65), t(0.32, 0.22, 0.3), A + 61, rt, 0, 0.3, 0);
    }
    return F;
  }
  function Xt() {
    let F = bt();
    for (let A = 0; A < 8; A++) {
      let I = A * 2.4,
        D = A ? 0.25 + A * 0.09 : 0,
        W = A ? 2.6 - A * 0.24 : 3.6;
      X(
        F,
        t(st(I) * D, 0, U(I) * D),
        t(st(I) * D * 0.55, 1, U(I) * D * 0.55),
        W,
        W * 0.13,
        A % 3 === 2 ? h.crystal : h.crystal2
      );
    }
    for (let A = 0; A < 6; A++) {
      let I = (A * B) / 6;
      N(F, t(st(I) * 0.85, 0.05, U(I) * 0.85), t(0.34, 0.24, 0.32), A + 71, h.rock, 0, 0.3, 0);
    }
    return F;
  }
  function ie() {
    let F = bt();
    (f(F, y(1.72, 0.3, "y", 16), Nn, t(0, 0.15, 0)),
      f(F, w(1.66, 0.07, "y", 24), h.armor2, t(0, 0.32, 0)));
    for (let A = 0; A < 9; A++) {
      let I = (A * B) / 9 + 0.35;
      A % 3 !== 1 &&
        f(F, m(0.26, 0.1, 0.06, 0.01), ps, t(U(I) * 1.72, 0.2, st(I) * 1.72), [0, I, 0]);
    }
    for (let A = 0; A < 12; A++) {
      if (A === 2 || A === 3 || A === 8) continue;
      let I = (A * B) / 12;
      f(
        F,
        new Ys(1.55, 3, 4, I + 0.02, B / 12 - 0.04, 0.06, Math.PI / 2 - 0.06),
        A % 3 ? hi : Nn,
        t(0, 0.28, 0)
      );
    }
    for (let A = 1; A < 12; A += 4) {
      let I = (A * B) / 12;
      f(F, new js(1.57, 0.06, 4, 10, Math.PI / 2), h.armor2, t(0, 0.28, 0), [0, I, 0]);
    }
    (f(F, y(0.42, 0.18, "y", 10), Nn, t(0, 1.86, 0)),
      f(F, b(0.12, 8, 6), h.red, t(0, 2.05, 0)),
      f(F, g(0.7, 0.5, 0.85, 0.6, 0.8, { c: 0.12 }), Nn, t(0, 0.5, 1.55)),
      f(F, m(0.4, 0.5, 0.04, 0.01), ps, t(0, 0.42, 1.87)),
      f(F, y(0.9, 0.1, "y", 10), Hs, t(0, 0.34, 0)));
    for (let A = 0; A < 5; A++)
      N(
        F,
        t(1.1 + A * 0.22, 0.12, -1 - ((A * 3) % 2) * 0.4),
        t(0.24, 0.14, 0.3),
        A + 81,
        Nn,
        0,
        0.3,
        0
      );
    return F;
  }
  function me() {
    let F = bt(),
      A = t(0, 3.5, 0);
    for (let I = 0; I < 3; I++) {
      let D = (I * B) / 3,
        W = t(st(D) * 0.62, 0, U(D) * 0.62);
      v(F, W, A, 0.07, 0.035, h.steel, 5);
      for (let $ of [0.3, 0.6]) {
        let q = ((I + 1) * B) / 3,
          O = W.clone().lerp(A, $),
          ct = t(st(q) * 0.62, 0, U(q) * 0.62).lerp(A, $);
        v(F, O, ct, 0.028, 0.028, h.armor2, 4);
      }
    }
    return (
      f(F, y(0.5, 0.07, "z", 14), hi, t(0, 2.8, 0.22), [-0.5, 0, 0]),
      f(F, w(0.44, 0.03, "z", 18), ps, t(0, 2.8, 0.26), [-0.5, 0, 0]),
      f(F, y(0.02, 0.8, "y", 5), h.steel, t(0, 3.9, 0)),
      f(F, b(0.11, 8, 6), h.red, t(0, 4.3, 0)),
      F
    );
  }
  function ye() {
    let F = bt();
    for (let A = 0; A < 5; A++) {
      let I = -1.5 + A * 0.75,
        D = 1.35 - Math.abs(A - 2) * 0.2;
      f(
        F,
        new js(D, 0.11 - Math.abs(A - 2) * 0.012, 5, 14, Math.PI * (A === 3 ? 0.7 : 1)),
        al,
        t(I, -0.15, 0),
        [0, Math.PI / 2, 0]
      );
    }
    for (let A = 0; A < 9; A++)
      N(F, t(-1.9 + A * 0.48, 0.08, 0), t(0.2, 0.14, 0.18), A + 91, al, 0, 0.25, 0);
    return F;
  }
  function Re() {
    let F = bt();
    for (let A = 0; A < 6; A++) {
      let I = A * 2.4,
        D = 0.2 + A * 0.13;
      f(
        F,
        g(0.5, 0.3, 0.7, 0.5, 0.07, { c: 0.04 }),
        [hi, Nn, ir][A % 3],
        t(st(I) * D, 0.08 + (A % 2) * 0.06, U(I) * D),
        [((A % 3) - 1) * 0.35, I, (A % 2) * 0.3]
      );
    }
    return (
      v(F, t(-0.6, 0.05, 0.2), t(0.3, 0.55, -0.2), 0.05, 0.05, h.steel, 5),
      f(F, y(0.18, 0.5, "x", 8), Hs, t(0.45, 0.18, 0.4), [0, 0.6, 0]),
      F
    );
  }
  function Ee() {
    let F = bt();
    return (
      f(F, g(0.5, 0.5, 0.55, 0.55, 0.42, { c: 0.06 }), Nn, t(-0.16, 0.21, 0), [0, 0.3, 0]),
      f(F, m(0.52, 0.06, 0.52, 0.01), ir, t(-0.16, 0.3, 0), [0, 0.3, 0]),
      f(F, g(0.38, 0.38, 0.42, 0.42, 0.32, { c: 0.05 }), hi, t(0.34, 0.16, 0.22), [0, -0.5, 0]),
      f(F, g(0.3, 0.3, 0.32, 0.32, 0.26, { c: 0.04 }), Nn, t(0.2, 0.12, -0.34), [0, 0.9, 0.15]),
      F
    );
  }
  function ke() {
    let F = bt(),
      A = t(0, 2.5, 0);
    (f(F, y(1.5, 0.22, "y", 6), Nn, t(0, 0.11, 0)),
      f(F, w(1.38, 0.05, "y", 6), h.warn, t(0, 0.24, 0)));
    for (let I = 0; I < 3; I++) {
      let D = (I * B) / 3 + 0.5;
      (v(F, t(st(D) * 1.05, 0.2, U(D) * 1.05), A, 0.12, 0.07, h.steel, 6),
        f(
          F,
          g(0.3, 0.3, 0.45, 0.45, 0.22, { c: 0.06 }),
          h.armor2,
          t(st(D) * 1.05, 0.32, U(D) * 1.05)
        ));
    }
    (f(F, g(0.5, 0.5, 0.62, 0.62, 0.42, { c: 0.12 }), hi, t(0, 2.6, 0)),
      f(F, y(0.14, 2.3, "y", 8), h.armor, t(0, 1.4, 0)),
      f(F, y(0.3, 0.3, "y", 8, 0.05), Hs, t(0, 0.3, 0)),
      f(F, y(0.34, 1, "z", 10), hi, t(-0.85, 0.6, -0.25)),
      f(F, w(0.35, 0.04, "z", 12), h.steel, t(-0.85, 0.6, -0)),
      f(F, g(0.55, 0.45, 0.65, 0.55, 0.6, { c: 0.1 }), Nn, t(0.8, 0.54, -0.35)));
    for (let [I, D, W] of [
      [0.95, 0.7, 0.9],
      [-0.6, 0.95, 0.6],
      [1.25, 0.35, 0.55],
    ])
      X(F, t(I, 0.2, D), t(I * 0.3, 1, D * 0.3), W, W * 0.17, h.crystal2);
    return F;
  }
  function bn() {
    let F = bt();
    (f(F, b(0.24, 10, 8), h.cyan, t(0, 3, 0)), f(F, w(0.6, 0.06, "y", 16), h.cyan, t(0, 1.5, 0)));
    for (let A = 0; A < 3; A++) {
      let I = (A * B) / 3 + 1.55;
      f(F, m(0.16, 0.1, 0.16, 0.02), h.cyan, t(st(I) * 1.3, 0.26, U(I) * 1.3));
    }
    return F;
  }
  function wi() {
    let F = bt();
    return (
      f(F, g(0.8, 0.55, 1, 0.72, 0.55, { c: 0.16 }), hi, t(0, 0.3, 0)),
      f(F, g(0.62, 0.4, 0.78, 0.52, 0.16, { c: 0.1 }), h.warn, t(0, 0.64, 0)),
      f(F, m(1.04, 0.07, 0.1, 0.01), ps, t(0, 0.34, 0.34)),
      f(F, m(1.04, 0.07, 0.1, 0.01), ps, t(0, 0.34, -0.34)),
      f(F, m(0.1, 0.72, 0.76, 0.01), Hs, t(0, 0.34, 0)),
      f(F, m(0.22, 0.08, 0.22, 0.02), ps, t(0, 0.75, 0)),
      F
    );
  }
  let rn = {
    xa_thu: () => ut("rifle"),
    ban_tia: () => ut("sniper"),
    ong_phong: () => ut("launcher"),
    cong_binh: () => ut("engineer"),
    khien: () => St("shield"),
    phao_thu: () => St("gunner"),
    xe_tang: It,
    phao: Qt,
    ten_lua: it,
    base: Vt,
    pod: Yt,
    bo: fe,
    khuyen: Ae,
    coc: Z,
    doi: kt,
    cu: Pt,
    chua: Rt,
    no: xe,
    giap: de,
    gai: en,
    te: nn,
    me: Un,
    phi: ai,
    quan_sat: sn,
    tru: ci,
    sieu_phao: Ji,
    sua_chua: ol,
    o_quai: ld,
    phong_khong: Me,
    phun_lua: le,
    xuong_thep: () => Se(0),
    xuong_tinh: () => Se(1),
    xuong_plasma: () => Se(2),
    nha_linh: qe,
    nha_may: gn,
    nghien_cuu: Le,
    bat_son: () => ut("rifle"),
    hoa_nguc: () => ut("rifle"),
    tieu_dung: () => ut("rifle"),
  };
  (Object.assign(
    rn,
    qx({
      THREE: ii,
      V: t,
      std: e,
      glowMat: n,
      add: f,
      grp: x,
      block: g,
      box: m,
      cyl: y,
      ball: b,
      torus: w,
      taper: v,
      rock: N,
      shard: X,
      spike: J,
      eye: P,
      tooth: L,
      joint: G,
      rig: at,
      pad: qt,
      M: h,
    })
  ),
    s && Object.assign(rn, Xx({ THREE: ii, V: t, grp: x, joint: G, rig: at }, s)),
    s && Object.assign(rn, $x({ THREE: ii, V: t, joint: G, rig: at }, s)),
    s && Object.assign(rn, Yx({ THREE: ii, V: t, joint: G, rig: at }, s)),
    s && Object.assign(rn, jx({ THREE: ii, V: t, joint: G, rig: at }, s)));
  if (s) HiveKit(rn, s, G, at, t, ii);
  for (let F of [...Object.keys(ee), ...Object.keys(oe), "base"]) {
    let A = rn[F];
    rn[F] = () => {
      let I = A();
      return ((I.scale *= _i), I);
    };
  }
  return {
    M: h,
    rock: N,
    shard: X,
    plate: a,
    models: rn,
    props: {
      ship: Mt,
      shiptail: wt,
      monolith: _t,
      spire: Xt,
      dome: ie,
      antenna: me,
      ribs: ye,
      debris: Re,
      crate: Ee,
      mine: ke,
      mineLamp: bn,
      cache: wi,
    },
  };
}
