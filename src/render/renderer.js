/**
 * BỘ DỰNG HÌNH CHÍNH (Gf): renderer WebGL, cảnh, camera, sương mù, hiệu ứng, chuyển tọa độ màn hình.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Gf = class {
  constructor(t, e) {
    let n = (this.renderer = new Xa({
      canvas: t,
      antialias: !0,
      powerPreference: "high-performance",
    }));
    ((n.toneMapping = ws), n.setClearColor(460816));
    let i = (this.scene = new Ni());
    ((this.camera = new Ui(-1, 1, 1, -1, 1, 900)),
      (this.cx = 60),
      (this.cz = 100),
      (this.zoom = 12),
      (this.w = 1),
      (this.h = 1),
      (this.data = e),
      (this.env = new Ho(n).fromScene(new Af(), 0.04).texture),
      (i.environment = this.env));
    let r = new tc(11058416, 2759736, 1.2),
      o = new jo(15002879, 2.7);
    o.position.set(-0.4, 1, 0.75);
    let a = new jo(16738970, 1.1);
    (a.position.set(1, 0.5, -0.6),
      (this.lights = [r, o, a]),
      i.add(...this.lights),
      (this.kit = Kx(e.art)),
      (this.kit.plate.anisotropy = 4),
      (this.matDef = Hf(this.kit.plate, 3133695, 0.24, 0.7, 0.85)),
      this.matDef.color.set(10067376),
      (this.matDef.envMapIntensity = 0.7),
      (this.matMon = Hf(this.kit.plate, 16723846, 0.55, 0.65, 0.4)),
      this.matMon.color.set(14210276),
      (this.matGlass = zy()),
      (this.matElite = Hf(this.kit.plate, 8020735, 0.3, 0.8, 0.42)),
      this.matElite.color.set(14474470));
    {
      let h = this.matElite.onBeforeCompile;
      ((this.matElite.onBeforeCompile = (p) => {
        (h(p),
          (p.fragmentShader = p.fragmentShader.replace(
            "#include <lights_pars_begin>",
            ze.lights_pars_begin.replace(
              "light.color = directionalLight.color;",
              "light.color = mix(directionalLight.color, vec3(dot(directionalLight.color, vec3(0.3333))), 0.72);"
            )
          )));
      }),
        (this.matElite.customProgramCacheKey = () => "unit-elite"));
    }
    ((this.matSite = Hf(this.kit.plate, 7307456, 0.1, 0.55, 0.4)),
      this.matSite.color.set(12896474),
      (this.matSite.envMapIntensity = 0.9),
      (this.matSite.metalness = 0.3),
      (this.matSite.roughness = 0.6));
    let c = this.kit.models;
    ((this.defs3d = {}), (this.baked = {}));
    for (let h of Object.keys(c)) ((this.defs3d[h] = c[h]()), (this.baked[h] = Um(this.defs3d[h])));
    this.rig = {};
    for (let h of Object.keys(c))
      this.rig[h] = new jh(
        i,
        this.baked[h],
        qS[h] || 140,
        this.baked[h].art ||
          (Nt[h]
            ? Nt[h].special || Nt[h].boss || Nt[h].clone
              ? this.matElite
              : this.matMon
            : this.matDef),
        this.matGlass
      );
    ((this.imp = {
      bo: new er(n, i, this.baked.bo, this.baked.bo.art || this.matMon, this.lights, this.env, 2e3),
      khuyen: new er(
        n,
        i,
        this.baked.khuyen,
        this.baked.khuyen.art || this.matMon,
        this.lights,
        this.env,
        900
      ),
      coc: new er(
        n,
        i,
        this.baked.coc,
        this.baked.coc.art || this.matMon,
        this.lights,
        this.env,
        300
      ),
      doi: new er(
        n,
        i,
        this.baked.doi,
        this.baked.doi.art || this.matMon,
        this.lights,
        this.env,
        400
      ),
      no: new er(n, i, this.baked.no, this.baked.no.art || this.matMon, this.lights, this.env, 500),
      giap: new er(
        n,
        i,
        this.baked.giap,
        this.baked.giap.art || this.matMon,
        this.lights,
        this.env,
        260
      ),
      gai: new er(
        n,
        i,
        this.baked.gai,
        this.baked.gai.art || this.matMon,
        this.lights,
        this.env,
        400
      ),
      te: new er(n, i, this.baked.te, this.baked.te.art || this.matMon, this.lights, this.env, 120),
    }),
      (this.glow = new Nf(n)),
      (this.useGlow = this.canGlow =
        n.extensions.has("EXT_color_buffer_float") ||
        n.extensions.has("EXT_color_buffer_half_float")));
    for (let [h, p] of Object.entries(this.rig))
      if (!(
        Nt[h] && (this.imp[h] ? p.buildMask(0.6, 1500, 1 / 0, 10) : p.buildMask(0.6, 6e3, 1.2, 16))
      ))
        for (let d of p.meshes) d && (Nt[h] ? d.layers.enable(2) : ee[h] || d.layers.enable(1));
    let l = (h) => new Qe({ color: new Lt().setRGB(...h) }),
      u = Object.values(this.imp).map((h) => {
        h.mesh.layers.enable(3);
        let p = h.mesh.material,
          d = new Je({
            uniforms: p.uniforms,
            vertexShader: p.vertexShader,
            fragmentShader:
              "uniform sampler2D atlas; varying vec2 vUv; void main(){ if (texture2D(atlas, vUv).a < 0.45) discard; gl_FragColor = vec4(0.72, 0.03, 0.34, 1.0); }",
          });
        return { mesh: h.mesh, solid: p, mask: d };
      });
    ((this.outline = [
      { layer: 1, override: l([0.03, 0.5, 0.78]) },
      { layer: 2, override: l([0.72, 0.03, 0.34]) },
      {
        layer: 3,
        before: () => u.forEach((h) => (h.mesh.material = h.mask)),
        after: () => u.forEach((h) => (h.mesh.material = h.solid)),
      },
    ]),
      this.buildFx(),
      cy(this),
      (this.noise = My()),
      (this.ground = null),
      (this.fog = null),
      (this.blasts = new If(this, this.noise, new nt(0, Oi, -$e))),
      (this.game = null),
      (this.shake = 0),
      (this.flash = 0),
      (this.time = 0),
      (this.budget = 60),
      (this.lodMode = "auto"),
      (this.stats = { hi: 0, lo: 0 }),
      (this.frame = 0),
      (this.fx = []),
      (this.corpses = []));
  }
  setData(t) {
    t !== this.data &&
      (this.ground &&
        (this.scene.remove(this.ground.group),
        this.ground.dispose(),
        (this.hazeLevel = this.fog.level),
        this.fog.dispose()),
      (this.data = t),
      (this.ground = null),
      (this.fog = null),
      (this.game = null),
      (this.glow.overlay = null));
  }
  buildScenery(t) {
    this.scenery &&
      (this.scene.remove(this.scenery),
      this.scenery.traverse((m) => {
        m.isInstancedMesh
          ? m.dispose()
          : m.isMesh &&
            (m.geometry.dispose(), m.material.uniforms?.mask.value.dispose(), m.material.dispose());
      }));
    let e = (this.scenery = new te());
    this.scene.add(e);
    let n = this.data,
      i = n.w,
      r = n.h,
      o = t.map.code,
      a = 99,
      c = () => (a = (a * 16807) % 2147483647) / 2147483647;
    if (!this.rockGeo) {
      let m = new Ai(1, 0),
        y = m.attributes.position;
      for (let b = 0; b < y.count; b++) {
        let w = y.getX(b),
          k = y.getY(b),
          _ = y.getZ(b),
          v =
            Math.sin(
              Math.round(w * 50) * 12.9 + Math.round(k * 50) * 78.2 + Math.round(_ * 50) * 37.7
            ) * 43758.5,
          R = 0.75 + (v - Math.floor(v)) * 0.55;
        y.setXYZ(b, w * R, k * R, _ * R);
      }
      (m.computeVertexNormals(),
        (this.rockGeo = m),
        (this.rockMat = Of(
          new jn({
            color: 2435398,
            roughness: 0.84,
            metalness: 0.12,
            flatShading: !0,
            envMapIntensity: 0.28,
          })
        )));
    }
    let l = new Ue(),
      u = new Lt();
    this.rockAt = new Map();
    for (let m = 0; m < r; m += 100)
      for (let y = 0; y < i; y += 100) {
        let b = [];
        for (let k = m; k < m + 100; k++)
          for (let _ = y; _ < y + 100; _++)
            o[k * i + _] === 1 && b.push([_ + 0.5, k + 0.5, k * i + _]);
        if (!b.length) continue;
        let w = new $n(this.rockGeo, this.rockMat, b.length);
        (b.forEach(([k, _, v], R) => {
          let S = 0.48 + c() * 0.42,
            E = c() < 0.1 ? 1.8 : 1;
          (l.position.set(
            k + (c() - 0.5) * 0.5,
            t.terrain.at(k, _) + S * 0.3,
            _ + (c() - 0.5) * 0.5
          ),
            l.rotation.set(c() * 6, c() * 6, c() * 6),
            l.scale.set(S, S * (0.7 + c()) * E, S),
            l.updateMatrix(),
            w.setMatrixAt(R, l.matrix),
            w.setColorAt(R, u.setScalar(0.7 + c() * 0.5)),
            this.rockAt.set(v, [w, R, k, _]));
        }),
          w.computeBoundingSphere(),
          e.add(w));
      }
    let { shard: h, rock: p, M: d } = this.kit,
      f = (m, y, b) => new nt(m, y, b),
      x = (m, y) =>
        new jn({
          color: m,
          emissive: y,
          emissiveIntensity: 0.9,
          roughness: 0.2,
          metalness: 0.3,
          flatShading: !0,
        }),
      g = [x(12375284, 2775704), d.crystal, x(7012272, 825938)];
    ((n.points || n.bases).forEach((m, y) => {
      let b = new te(),
        w = m.res ?? y;
      for (let v = 0; v < 9; v++) {
        let R = v * 2.4,
          S = 0.3 + v * 0.22,
          E = Math.cos(R) * S,
          V = Math.sin(R) * S * 1.6;
        (h(
          b,
          f(E, 0, V),
          f((c() - 0.5) * 0.9, 1.4, (c() - 0.5) * 0.9),
          1.1 + c() * 1.8 - v * 0.08,
          0.2 + c() * 0.2,
          g[w]
        ),
          p(b, f(E + 0.3, 0.15, V + 0.2), f(0.4, 0.25, 0.4), v + w * 11, d.rock2, 0, 0.25, 0));
      }
      let k = Um({ root: b, clips: {}, reset: () => {}, apply: () => {}, scale: 1 }),
        _ = new Jt(k.geos[0], this.matDef);
      (_.position.set(m.x - 13, t.terrain.at(m.x - 13, m.z), m.z), _.scale.setScalar(2), e.add(_));
    }),
      (this.props = vy(t, this.rockGeo, Of)),
      (this.props.group.visible = !(
        t.data &&
        t.data.w === 5400 &&
        window.__MAPD &&
        window.__MAPD.ready
      )),
      e.add(this.props.group),
      (this.sites = Ty(t, this.kit, Um, this.matSite)),
      e.add(this.sites.group));
  }
  buildFx() {
    let t = this.scene,
      e = (this.tex = by()),
      n = new nt(0, Oi, -$e),
      i = (u) => new Qe({ transparent: !0, blending: Fn, depthWrite: !1, ...u });
    ((this.fire = new ea(t, e.fire, Fn, 1600, n, 6)),
      (this.smoke = new ea(t, e.smoke, qi, 1100, n, 5)),
      (this.light = new ea(t, e.soft, Fn, 2600, n, 7)),
      (this.flare = new ea(t, e.flare, Fn, 300, n, 8)));
    for (let u of [this.fire, this.smoke, this.light, this.flare])
      u.mesh.material.vertexShader = u.mesh.material.vertexShader.replace(
        "up * p.y, 1.0)",
        "up * p.y + vec3(0.0, 0.766, 0.643) * iPar.x * 0.5, 1.0)"
      );
    this.streaks = new mc(t, new Wn(1, 1, 1), i(), 1400, 6);
    let r = new $s(0.86, 1, 64);
    (r.rotateX(-Math.PI / 2), (this.rings = new mc(t, r, i({ side: vn }), 260, 3)));
    let o = new bi(2, 2);
    (o.rotateX(-Math.PI / 2), (this.halos = new mc(t, o, i({ map: e.soft }), 1400, 2)));
    let a = document.createElement("canvas");
    a.width = a.height = 64;
    let c = a.getContext("2d"),
      l = c.createRadialGradient(32, 32, 4, 32, 32, 31);
    (l.addColorStop(0, "rgba(0,0,0,.78)"),
      l.addColorStop(1, "rgba(0,0,0,0)"),
      (c.fillStyle = l),
      c.fillRect(0, 0, 64, 64),
      (this.shadows = new mc(
        t,
        o,
        new Qe({ map: new gr(a), transparent: !0, depthWrite: !1 }),
        2500,
        1
      )),
      (this.shadows.push = () => {}),
      (this.debris = new Uf(t, 900, null)),
      Of(this.debris.mesh.material),
      (this.soot = new na(t, e.soot, 80, 12, { lit: !0, order: -1.8, lift: 0.2 })),
      (this.scorch = new na(t, e.crater, 90, 16, { lit: !0, order: -2, lift: 0.18 })),
      (this.magma = new na(t, e.magma, 40, 16, { additive: !0, fade: 11, order: -1, lift: 0.24 })),
      (this.splats = new na(t, e.splat, 140, 5, { lit: !0, order: -2.5, lift: 0.14 })),
      (this.rubble = new $n(
        new Ai(1, 0),
        Of(
          new jn({
            color: 2894660,
            roughness: 0.8,
            metalness: 0.15,
            flatShading: !0,
            envMapIntensity: 0.3,
          })
        ),
        1100
      )),
      (this.rubble.frustumCulled = !1),
      (this.rubble.count = 0),
      (this.rubbleNext = 0),
      t.add(this.rubble));
  }
  get calm() {
    return tr;
  }
  reset(t) {
    ((this.game = t),
      (this.fx = []),
      (this.corpses = []),
      (this.shake = 0),
      (this.flash = 0),
      hy(this));
    for (let e of [this.fire, this.smoke, this.light, this.flare]) e.live.length = 0;
    (this.debris.clear(),
      this.scorch.clear(),
      this.magma.clear(),
      this.splats.clear(),
      this.soot.clear(),
      (this.embers = []),
      (this.rubble.count = 0),
      (this.rubbleNext = 0),
      this.blasts.reset(),
      this.ground ||
        ((this.ground = wy(this.data, t.map, this.noise)),
        this.scene.add(this.ground.group),
        (this.fog = new Bf(this.data, t.map, this.noise, $e, Oi)),
        this.hazeLevel !== void 0 && (this.fog.level = this.hazeLevel),
        (this.glow.overlay = (e) => this.fog.render(this.renderer, e, this, this.game))),
      this.ground.reset(t.terrain, t.map),
      this.fog.reset(),
      this.buildScenery(t));
  }
  resize(t, e, n) {
    ((this.w = t),
      (this.h = e),
      (this.ratio = n),
      this.renderer.setPixelRatio(n),
      this.renderer.setSize(t, e, !1),
      this.glow.resize(Math.round(t * n), Math.round(e * n)));
  }
  toScreen(t, e, n) {
    return [
      this.w / 2 + (t - this.cx) * this.zoom,
      this.h / 2 + ((n - this.cz) * $e - e * Oi) * this.zoom,
    ];
  }
  toGround(t, e) {
    let n = this.cx + (t - this.w / 2) / this.zoom,
      i = this.cz + (e - this.h / 2) / (this.zoom * $e),
      r = Oi / $e;
    if (this.game) {
      for (let o = 40; o > -5; o -= 0.4)
        if (this.game.terrain.at(n, i + o * r) >= o) return [n, i + o * r];
    }
    return [n, i];
  }
  heightAt(t, e) {
    return this.game ? this.game.terrain.at(t, e) : 0;
  }
  bounds(t = 6) {
    let e = this.w / 2 / this.zoom,
      n = this.h / 2 / (this.zoom * $e);
    return [this.cx - e - t, this.cx + e + t, this.cz - n - t, this.cz + n + t * 2.5 + 22];
  }
  bsEnsure() {
    if (this.bsM === void 0) {
      let m = BSA || null;
      this.bsM = m;
      if (m) {
        this.bsS = {
          pose: new Float32Array(m.nb * 10),
          loco: new Float32Array(m.nb * 10),
          run: new Float32Array(m.nb * 10),
          tmp: new Float32Array(m.nb * 10),
          runT: 0,
          runW: 0,
          had: !1,
          v: new nt(),
          v2: new nt(),
          breath: 0,
          sv: 0,
          lastPose: new Float32Array(m.nb * 10),
        };
        m.root.visible = !1;
        m.root.rotation.order = "YXZ";
        this.scene.add(m.root);
      }
    }
    return this.bsM;
  }
  bsBone(n) {
    let m = this.bsM;
    return m.bones[m.boneIndex[n]];
  }
  bsWorld(local, M, S, yaw) {
    let sn = Math.sin(yaw),
      cs = Math.cos(yaw);
    return [
      M.x + S * (local[0] * cs + local[2] * sn),
      local[1] * S,
      M.z + S * (-local[0] * sn + local[2] * cs),
    ];
  }
  bsDraw(M, g, dt, terr) {
    let m = this.bsEnsure();
    if (!m) return;
    let b = M.bs;
    if (!b) return;
    let S = this.bsS,
      root = m.root,
      ground = terr.at(M.x, M.z),
      yy = ground + py(this, M, dt);
    this.bsShow = !0;
    let P =
        (M.state === "board" ? Ri(wr - 0.25 - (this.boarding.get(M) || 0), 0.06, 1) : 1) *
        (M.born !== void 0 ? Ri((g.time - M.born) / 0.35, 0.3, 1) : 1),
      sc = BS_S * P;
    let pose = S.pose,
      nb = m.nb;
    /* tư thế đi/đứng: hòa giữa đứng yên và chạy tại chỗ, nhịp chân theo tốc độ thật để không trượt chân */
    S.sv += ((b.vm || 0) - S.sv) * Math.min(1, dt * 8);
    let moving = S.sv > 2 && !b.clip;
    S.runW += ((moving ? 1 : 0) - S.runW) * Math.min(1, dt * 8);
    if (S.runW > 0.005) {
      S.runT += ((dt * Math.max(S.sv, 2)) / (BS_RUN_V * BS_S)) * 60;
      bsSampleRun(m.clips["10_Huc_Tai_Cho"], S.runT, S.run, S.tmp);
      bsMix(S.loco, m.stand, S.run, S.runW, nb);
    } else S.loco.set(m.stand);
    if (b.clip) {
      let clip = m.clips[b.clip];
      bsSample(clip, Math.min(b.t, clip.dur), pose, !1);
      let u = Math.min(1, b.t / 0.14);
      u = u * u * (3 - 2 * u);
      u < 1 && bsMix(pose, S.loco, pose, u, nb);
    } else pose.set(S.loco);
    S.lastPose.set(pose);
    bsApply(m, pose);
    root.visible = !0;
    root.position.set(M.x, yy, M.z);
    root.rotation.set(0, M.yaw, 0);
    root.scale.setScalar(sc);
    root.updateMatrixWorld(!0);
    M.hit > 0 &&
      ft() < dt * 8 &&
      this.sparks(M.x, yy + BS_S * 1.6, M.z, 3, 12, [4, 1.4, 0.8], 0.7, 0.3);
    /* hiệu ứng theo chiêu */
    let i = b.i,
      sk = b.clip ? BSD.skills[i - 1] : null,
      f = b.f;
    if (sk) {
      for (let k = 0; k < sk.hits.length; k++) {
        let h = sk.hits[k];
        if (f < h.w[0] || f > h.w[1]) continue;
        let tr = h.tr[f - h.w[0]],
          A = this.bsWorld([tr[0], tr[1], tr[2]], M, BS_S, b.yawLock),
          B = this.bsWorld([tr[3], tr[4], tr[5]], M, BS_S, b.yawLock),
          col =
            i === 13
              ? [0.5, 1.9, 3.8]
              : i === 12 && k === 0
                ? [3.6, 2.6, 1]
                : i === 1 || i === 10
                  ? [3.2, 1.5, 0.5]
                  : [0.45, 1.6, 3.2];
        for (let q = 0; q < 4; q++) {
          let u = (q + ft()) / 4;
          this.light.emit({
            x: A[0] + (B[0] - A[0]) * u,
            y: ground + A[1] + (B[1] - A[1]) * u,
            z: A[2] + (B[2] - A[2]) * u,
            s0: BS_S * (h.r > 0.15 ? 0.34 : 0.22),
            s1: 0.4,
            life: 0.2 + ft() * 0.12,
            r: col[0],
            gc: col[1],
            b: col[2],
          });
        }
        if ((i === 7 || (i === 13 && k > 0)) && ft() < dt * 30)
          this.light.emit({
            x: B[0],
            y: ground + 1.2,
            z: B[2],
            s0: BS_S * 0.5,
            s1: 0.5,
            life: 0.3,
            r: 0.3,
            gc: 1.2,
            b: 2.6,
          });
      }
      if (i === 13) {
        let rp = this.bsBone("03_Reactor").getWorldPosition(S.v),
          t = Math.min(1, b.t / 1.2),
          ramp = f >= 117 ? Math.max(0, 1 - (f - 138) / 12) : 1;
        ft() < dt * 40 &&
          this.light.emit({
            x: rp.x,
            y: rp.y,
            z: rp.z,
            s0: BS_S * (0.5 + t * 0.9),
            s1: BS_S * 0.2,
            life: 0.16,
            r: 0.4 * ramp,
            gc: 1.6 * ramp,
            b: 3.4 * ramp,
          });
        if (f >= 81 && f <= 138 && ft() < dt * 26) {
          let a = ft() * Ns;
          this.light.emit({
            x: M.x + Math.sin(a) * BS_S * 2.5,
            y: ground + 1 + ft() * BS_S * 2.4,
            z: M.z + Math.cos(a) * BS_S * 2.5,
            s0: BS_S * 0.3,
            s1: 0.3,
            life: 0.25,
            r: 0.3,
            gc: 1.3,
            b: 3,
          });
        }
      }
      if (i === 1 || i === 10) {
        let t = Math.min(1, Math.max(0, (f - 60) / 30)),
          sp = this.bsBone("05_Shoulder.R").getWorldPosition(S.v2);
        this.light.emit({
          x: sp.x,
          y: sp.y,
          z: sp.z,
          s0: BS_S * 0.7,
          s1: BS_S * 0.3,
          life: 0.06,
          r: 1.4 + t * 2.4,
          gc: 0.5 + t * 2.2,
          b: 0.1 + t * 2.4,
        });
        if (f < 92 && ft() < dt * 14)
          this.puff(
            M.x - Math.sin(M.yaw) * 4,
            ground + 1.5,
            M.z - Math.cos(M.yaw) * 4,
            3,
            9,
            0.8,
            0.42,
            0.5,
            (ft() - 0.5) * 8,
            3,
            (ft() - 0.5) * 8
          );
      }
      if (i === 12 && f >= 36 && f <= 50) {
        let gp = this.bsBone("08_Gauntlet.R").getWorldPosition(S.v2);
        this.light.emit({
          x: gp.x,
          y: gp.y,
          z: gp.z,
          s0: BS_S * 0.8,
          s1: BS_S * 0.4,
          life: 0.07,
          r: 3.4,
          gc: 2.6,
          b: 1,
        });
      }
      if (i === 9 && f >= 30 && f <= 40) {
        let gp = this.bsBone("11_Boot.R").getWorldPosition(S.v2);
        this.light.emit({
          x: gp.x,
          y: gp.y,
          z: gp.z,
          s0: BS_S * 0.6,
          s1: BS_S * 0.3,
          life: 0.07,
          r: 2.4,
          gc: 2,
          b: 1.4,
        });
      }
    } else if (S.runW > 0.5 && ft() < dt * 7)
      this.puff(
        M.x + (ft() - 0.5) * 6,
        ground + 1.2,
        M.z + (ft() - 0.5) * 6,
        2.5,
        7,
        0.8,
        0.4,
        0.45,
        (ft() - 0.5) * 5,
        2,
        (ft() - 0.5) * 5
      );
    S.had = !0;
  }
  bsEnd(dt, terr) {
    let m = this.bsM;
    if (!m) return;
    this.bsDeath ? this.bsDeathDraw(dt, terr) : (m.root.visible = this.bsShow);
  }
  bsDie(t) {
    let m = this.bsEnsure();
    if (!m) return;
    this.bsDeath = { t: 0, x: t.x, z: t.z, yaw: t.yaw };
    this.bsShow = !1;
  }
  bsDeathDraw(dt, terr) {
    let d = this.bsDeath,
      m = this.bsM;
    if (!d || !m) {
      return;
    }
    d.t += dt;
    let S = this.bsS,
      k = Math.min(1, d.t / 0.95),
      e = k * k * (2 - k),
      root = m.root,
      gy = terr.at(d.x, d.z);
    root.visible = d.t < 3;
    root.position.set(d.x, gy - e * BS_S * 0.25, d.z);
    root.rotation.set(-e * 1.5, d.yaw, 0);
    root.scale.setScalar(BS_S);
    bsApply(m, S.lastPose);
    root.updateMatrixWorld(!0);
    d.t < 1.4 &&
      ft() < dt * 18 &&
      this.flame(
        d.x + (ft() - 0.5) * BS_S * 2,
        gy + BS_S * (0.3 + ft() * 1.2),
        d.z + (ft() - 0.5) * BS_S * 2,
        6,
        16,
        0.5,
        [2.6, 0.9, 0.2],
        0,
        6,
        0
      );
    if (d.t >= 3) {
      root.visible = !1;
      this.bsDeath = null;
    }
  }
  bsIcon(e = 112) {
    let m = BSA;
    if (!m) return "";
    let i = this.renderer,
      o = new Ni();
    o.environment = this.env;
    for (let Y of this.lights) o.add(Y.clone());
    let root = m.root,
      prev = root.parent;
    prev && prev.remove(root);
    o.add(root);
    let pose = new Float32Array(m.nb * 10);
    bsSample(m.clips["02_Chem_Ngang"], 0, pose, !1);
    bsApply(m, pose);
    root.visible = !0;
    root.position.set(0, 0, 0);
    root.rotation.order = "YXZ";
    root.rotation.set(0, 0.62, 0);
    root.scale.setScalar(1);
    root.updateMatrixWorld(!0);
    let f = 3.75,
      p = new nt(0.7, 1.3, 0.2),
      x = new Ui(-f / 2, f / 2, f / 2, -f / 2, 0.1, 400);
    x.position.set(p.x, p.y + 60 * Math.sin(0.42), p.z + 60 * Math.cos(0.42));
    x.lookAt(p);
    let g = new On(e, e, { samples: 4 }),
      mc = i.getClearColor(new Lt()),
      ca = i.getClearAlpha(),
      b = new Uint8Array(e * e * 4);
    (i.setClearColor(0, 0),
      i.setRenderTarget(g),
      i.clear(),
      i.render(o, x),
      i.readRenderTargetPixels(g, 0, 0, e, e, b),
      i.setRenderTarget(null),
      i.setClearColor(mc, ca),
      g.dispose());
    o.remove(root);
    prev && prev.add(root);
    root.visible = !1;
    root.rotation.set(0, 0, 0);
    let w = document.createElement("canvas");
    w.width = w.height = e;
    let k = w.getContext("2d"),
      _ = k.createImageData(e, e);
    for (let Y = 0; Y < e; Y++)
      for (let j = 0; j < e; j++) {
        let K = ((e - 1 - Y) * e + j) * 4,
          Q = (Y * e + j) * 4,
          ot = b[K + 3];
        for (let tt = 0; tt < 3; tt++)
          _.data[Q + tt] = Math.pow(Math.min(1, b[K + tt] / Math.max(1, ot)), 1 / 2.2) * 255;
        _.data[Q + 3] = ot;
      }
    k.putImageData(_, 0, 0);
    return w.toDataURL("image/png");
  }
  hrDraw(M, g, dt, terr) {
    let m = HRA[M.type];
    if (!m) return;
    let h = M.hr;
    if (!h) return;
    this.hrDeath && this.hrDeath[M.type] && (this.hrDeath[M.type] = null);
    if (!m.added) {
      m.root.visible = !1;
      m.root.rotation.order = "YXZ";
      this.scene.add(m.root);
      m.added = !0;
    }
    this.hrShow || (this.hrShow = {});
    this.hrShow[M.type] = !0;
    let S = m.st,
      root = m.root,
      ground = terr.at(M.x, M.z),
      yy = ground + py(this, M, dt),
      sc =
        BS_S *
        (M.state === "board" ? Ri(wr - 0.25 - (this.boarding.get(M) || 0), 0.06, 1) : 1) *
        (M.born !== void 0 ? Ri((g.time - M.born) / 0.35, 0.3, 1) : 1);
    dt = Math.min(dt, 0.05);
    S.dt = dt;
    S.t += dt;
    S.sv = (S.sv || 0) + ((h.vm || 0) - (S.sv || 0)) * Math.min(1, dt * 8);
    let mv = S.sv > 2 && !h.act;
    S.rw += ((mv ? 1 : 0) - S.rw) * Math.min(1, dt * 8);
    S.ph += ((dt * Math.PI * Math.max(S.sv, 2)) / (BS_S * 0.75)) * S.rw;
    let by = M.yaw + (h.spinA || 0),
      tw = hrClamp(hrAng(h.aim - by), -1.05, 1.05);
    if (h.act && h.act.k === "sweep") tw = 0;
    S.tw += (tw - (S.tw || 0)) * Math.min(1, dt * 12);
    S.pitch += ((h.pitch || 0) - (S.pitch || 0)) * Math.min(1, dt * 10);
    let rdy = h.act || h.fireT > 0 || h.fl > 0 ? 1 : 0;
    S.ready += (rdy - S.ready) * Math.min(1, dt * 5);
    let ak = h.act ? h.act.k : "";
    S.crouch +=
      ((ak === "nova" ? 0.55 : ak === "gren" || ak === "rain" ? 0.2 : 0) - (S.crouch || 0)) *
      Math.min(1, dt * 6);
    S.up =
      (S.up || 0) + ((ak === "nova" && h.act.t > 0.25 ? 1 : 0) - (S.up || 0)) * Math.min(1, dt * 5);
    S.pow =
      (S.pow || 0) +
      ((ak === "nova" ? Math.min(1, h.act.t / 1.4) : 0) - (S.pow || 0)) * Math.min(1, dt * 6);
    S.spin += dt * (h.fl > 0.2 ? 26 : 3);
    if (h.shots !== S.lastShots) {
      S.lastShots = h.shots;
      S.rec = 1;
    }
    S.rec *= Math.exp(-dt * 8);
    root.position.set(M.x, yy, M.z);
    root.rotation.set(0, by, 0);
    root.scale.setScalar(sc);
    root.visible = !0;
    root.updateMatrixWorld(!0);
    hrPoseHero(m, S);
    M.hit > 0 &&
      ft() < dt * 8 &&
      this.sparks(M.x, yy + BS_S * 1.6, M.z, 3, 12, [4, 1.4, 0.8], 0.7, 0.3);
    /* điểm nòng súng (thế giới) để phát hiệu ứng */
    let wq = root.quaternion;
    S.dirW = (S.dirW || new nt()).copy(S.aimDir || new nt(0, 0, 1)).applyQuaternion(wq);
    S.muz = S.muz || [new nt(), new nt()];
    if (M.type === "hoa_nguc") {
      let a = m.B("muzzle.L"),
        b = m.B("muzzle.R");
      a.getWorldPosition(S.muz[0]);
      b.getWorldPosition(S.muz[1]);
      if (h.fl > 0.2 && this.hrFlame) {
        let big = ak === "sweep",
          N = dt * (big ? 330 : 240) + (S.acc || 0);
        S.acc = N % 1;
        N = Math.floor(N);
        for (let q = 0; q < 2; q++)
          for (let w = 0; w < N; w++)
            this.hrFlame(
              S.muz[q],
              big ? null : S.dirW,
              big ? HRS.hoa_nguc.sweep.r : HRD.hoa_nguc.reach,
              big ? Math.PI : HRD.hoa_nguc.cone,
              big,
              by,
              S.rw
            );
      } else if (S.ready > 0.5 && ft() < dt * 6)
        this.flame(
          S.muz[ft() < 0.5 ? 0 : 1].x,
          S.muz[0].y,
          S.muz[0].z,
          0.8,
          2,
          0.25,
          [1.6, 0.5, 0.08],
          0,
          6,
          0
        );
      if (ak === "nova" && h.act.t < 1.5) {
        for (let sd of ["tank.L", "tank.R"]) {
          if (ft() < dt * 50) {
            let p = m.B(sd).getWorldPosition(S.v || (S.v = new nt()));
            this.light.emit({
              x: p.x,
              y: p.y + BS_S * 0.4,
              z: p.z,
              s0: BS_S * (0.5 + h.act.t * 0.8),
              s1: BS_S * 0.2,
              life: 0.14,
              r: 3,
              gc: 1.2 + h.act.t,
              b: 0.2,
            });
          }
        }
      }
    } else {
      let a = m.B("muzzle"),
        b = m.B("glmuz");
      a.getWorldPosition(S.muz[0]);
      b.getWorldPosition(S.muz[1]);
      if (S.ready > 0.3 && ft() < dt * 10)
        this.light.emit({
          x: S.muz[1].x,
          y: S.muz[1].y,
          z: S.muz[1].z,
          s0: 2.4,
          s1: 0.8,
          life: 0.2,
          r: 0.3,
          gc: 1.6,
          b: 0.4,
        });
      if (ak === "rain" && ft() < dt * 30)
        this.light.emit({
          x: M.x + (ft() - 0.5) * 8,
          y: yy + BS_S * 2.2 + ft() * BS_S,
          z: M.z + (ft() - 0.5) * 8,
          s0: 4,
          s1: 0.5,
          life: 0.4,
          r: 0.3,
          gc: 2.4,
          b: 0.4,
          vy: 10,
        });
    }
    if (S.rw > 0.5 && ft() < dt * 7)
      this.puff(
        M.x + (ft() - 0.5) * 6,
        ground + 1.2,
        M.z + (ft() - 0.5) * 6,
        2.5,
        7,
        0.8,
        0.4,
        0.45,
        (ft() - 0.5) * 5,
        2,
        (ft() - 0.5) * 5
      );
    S.last = 1;
  }
  hrFlame(p, dir, reach, cone, ring, by, rw) {
    let u = Math.sqrt(ft()),
      d = u * reach * 0.92,
      x,
      y,
      z,
      vx,
      vz,
      vy = (ft() - 0.5) * 5 + 3;
    if (ring) {
      let a = (this.hrAcc = (this.hrAcc || 0) + 0.7 + ft() * 0.6) % (Math.PI * 2);
      let sx = Math.sin(a),
        sz = Math.cos(a);
      x = p.x + sx * d;
      y = p.y - u * 2 + (ft() - 0.5) * 6;
      z = p.z + sz * d;
      vx = sx * 30;
      vz = sz * 30;
    } else {
      let rx = dir.z,
        rz = -dir.x,
        l = Math.hypot(rx, rz) || 1;
      rx /= l;
      rz /= l;
      let w = (ft() - 0.5) * 2 * cone * d * 0.85,
        hh = (ft() - 0.5) * cone * d * 0.6;
      x = p.x + dir.x * d + rx * w;
      z = p.z + dir.z * d + rz * w;
      y = p.y + dir.y * d + hh;
      vx = dir.x * (26 + ft() * 40);
      vz = dir.z * (26 + ft() * 40);
    }
    let s0 = 2.6 + u * 7,
      col = u < 0.4 ? [2.6, 1.25, 0.26] : u < 0.75 ? [2.1, 0.7, 0.08] : [1.5, 0.36, 0.05];
    this.flame(x, y, z, s0, s0 * 1.7, 0.26 + ft() * 0.2, col, vx || 0, vy, vz || 0);
    ft() < 0.04 && this.sparks(x, y, z, 1, 18, [3, 1.3, 0.3], 0.5, 0.4);
  }
  hrEnd(dt, terr) {
    let G = this.game;
    for (let ty in HRA) {
      let m = HRA[ty];
      if (m && m.added && !(this.hrDeath && this.hrDeath[ty]))
        m.root.visible = !!(this.hrShow && this.hrShow[ty]);
    }
    this.hrShow = {};
    if (this.hrDeath)
      for (let ty in this.hrDeath) this.hrDeath[ty] && this.hrDeathDraw(ty, dt, terr);
    if (this.hrProj && this.hrProj.length) {
      let keep = [];
      for (let p of this.hrProj) {
        p.t += dt;
        let u = Math.min(1, p.t / p.T),
          y = p.a[1] + (p.b[1] - p.a[1]) * u + Math.sin(u * Math.PI) * p.arc,
          x = p.a[0] + (p.b[0] - p.a[0]) * u,
          z = p.a[2] + (p.b[2] - p.a[2]) * u;
        this.light.emit({ x, y, z, s0: 3, s1: 0.8, life: 0.3, r: 0.4, gc: 2.6, b: 0.5 });
        ft() < dt * 30 && this.puff(x, y, z, 1.2, 3.5, 0.7, 0.4, 0.4, 0, 1, 0);
        if (p.t < p.T) keep.push(p);
      }
      this.hrProj = keep;
    }
    if (G && G.hrPools) {
      for (let p of G.hrPools) {
        p.vt = (p.vt || 0) - dt;
        let gy = terr.at(p.x, p.z);
        if (p.vt <= 0) {
          p.vt = 0.4;
          this.ring(p.x, p.z, p.r * 0.45, p.r * 1.02, 0.6, 7405363, 1.5);
          this.flash1(p.x, gy + 3, p.z, p.r * 1.25, [0.15, 1.1, 0.25], 0.42);
        }
        if (ft() < dt * (14 + p.r * 0.5)) {
          let a = ft() * Math.PI * 2,
            q = Math.sqrt(ft()) * p.r * 0.9;
          this.light.emit({
            x: p.x + Math.cos(a) * q,
            y: gy + 0.8,
            z: p.z + Math.sin(a) * q,
            s0: 1.4 + ft() * 2.4,
            s1: 0.3,
            life: 0.5 + ft() * 0.6,
            r: 0.35,
            gc: 2.3,
            b: 0.4,
            vy: 5 + ft() * 9,
            drag: 1,
          });
        }
      }
    }
  }
  hrDie(t) {
    let m = HRA[t.type];
    if (!m) return;
    this.hrDeath || (this.hrDeath = {});
    this.hrDeath[t.type] = { t: 0, x: t.x, z: t.z, yaw: t.yaw };
    if (this.hrShow) this.hrShow[t.type] = !1;
  }
  hrDeathDraw(ty, dt, terr) {
    let d = this.hrDeath[ty],
      m = HRA[ty];
    if (!d || !m) return;
    d.t += dt;
    let k = Math.min(1, d.t / 0.95),
      e = k * k * (2 - k),
      root = m.root,
      gy = terr.at(d.x, d.z);
    root.visible = d.t < 3;
    root.position.set(d.x, gy - e * BS_S * 0.25, d.z);
    root.rotation.set(-e * 1.5, d.yaw, 0);
    root.scale.setScalar(BS_S);
    root.updateMatrixWorld(!0);
    d.t < 1.4 &&
      ft() < dt * 18 &&
      this.flame(
        d.x + (ft() - 0.5) * BS_S * 2,
        gy + BS_S * (0.3 + ft() * 1.2),
        d.z + (ft() - 0.5) * BS_S * 2,
        4,
        12,
        0.5,
        [3, 1.1, 0.2],
        0,
        10,
        0
      );
  }
  hrIcon(ty, e = 112) {
    let m = HRA[ty];
    if (!m) return "";
    let i = this.renderer,
      o = new Ni();
    o.environment = this.env;
    for (let Y of this.lights) o.add(Y.clone());
    let root = m.root,
      prev = root.parent;
    prev && prev.remove(root);
    o.add(root);
    root.visible = !0;
    root.position.set(0, 0, 0);
    root.rotation.order = "YXZ";
    root.rotation.set(0, 0.62, 0);
    root.scale.setScalar(1);
    root.updateMatrixWorld(!0);
    let S0 = m.st,
      sv0 = Object.assign({}, S0);
    Object.assign(S0, {
      tw: 0,
      pitch: -0.04,
      ready: 1,
      t: 0,
      ph: 0,
      rw: 0,
      rec: 0,
      spin: 0,
      pow: 0,
      crouch: 0,
      up: 0,
      dt: 0.016,
      sv: 0,
      rec: 0,
    });
    hrPoseHero(m, S0);
    root.updateMatrixWorld(!0);
    Object.assign(S0, sv0);
    let f = ty === "tieu_dung" ? 4.5 : 3.9,
      p = ty === "tieu_dung" ? new nt(0.45, 1.7, 0.5) : new nt(0.45, 1.45, 0.35),
      x = new Ui(-f / 2, f / 2, f / 2, -f / 2, 0.1, 400);
    x.position.set(p.x, p.y + 60 * Math.sin(0.42), p.z + 60 * Math.cos(0.42));
    x.lookAt(p);
    let g = new On(e, e, { samples: 4 }),
      mc = i.getClearColor(new Lt()),
      ca = i.getClearAlpha(),
      b = new Uint8Array(e * e * 4);
    (i.setClearColor(0, 0),
      i.setRenderTarget(g),
      i.clear(),
      i.render(o, x),
      i.readRenderTargetPixels(g, 0, 0, e, e, b),
      i.setRenderTarget(null),
      i.setClearColor(mc, ca),
      g.dispose());
    o.remove(root);
    prev && prev.add(root);
    root.visible = !1;
    root.rotation.set(0, 0, 0);
    let w = document.createElement("canvas");
    w.width = w.height = e;
    let k = w.getContext("2d"),
      _ = k.createImageData(e, e);
    for (let Y = 0; Y < e; Y++)
      for (let j = 0; j < e; j++) {
        let K = ((e - 1 - Y) * e + j) * 4,
          Q = (Y * e + j) * 4,
          ot = b[K + 3];
        for (let tt = 0; tt < 3; tt++)
          _.data[Q + tt] = Math.pow(Math.min(1, b[K + tt] / Math.max(1, ot)), 1 / 2.2) * 255;
        _.data[Q + 3] = ot;
      }
    k.putImageData(_, 0, 0);
    return w.toDataURL("image/png");
  }
  hrEvent(t, e, n) {
    switch (t.k) {
      case "hr_shot": {
        let m = HRA.tieu_dung,
          S = m && m.st,
          mz = S && S.muz && S.muz[0],
          a = mz && S.last ? [mz.x, mz.y, mz.z] : [t.x, e(t.x, t.z) + BS_S * 1.8, t.z],
          b = [t.tx + (ft() - 0.5) * 1.6, e(t.tx, t.tz) + t.ty, t.tz + (ft() - 0.5) * 1.6],
          hv = t.heavy;
        this.beam(a, b, hv ? 0.8 : 0.4, hv ? 0.14 : 0.08, hv ? 10092441 : 12582847, hv ? 3 : 2.4);
        this.flash1(...a, hv ? 9 : 5.5, [3.4, 4.4, 2.4], 0.07);
        this.sparks(...b, hv ? 9 : 4, hv ? 24 : 14, [2.4, 4.2, 1.8], 0.6, 0.3);
        hv && this.ring(t.tx, t.tz, 0.5, 5, 0.25, 10092441, 1.4);
        return !0;
      }
      case "hr_gren": {
        let m = HRA.tieu_dung,
          S = m && m.st,
          mz = S && S.muz && S.muz[1],
          a = mz && S.last ? [mz.x, mz.y, mz.z] : [t.x, e(t.x, t.z) + BS_S * 1.5, t.z];
        this.hrProj || (this.hrProj = []);
        let d = Math.hypot(t.tx - a[0], t.tz - a[2]);
        this.hrProj.push({
          a,
          b: [t.tx, e(t.tx, t.tz) + 1, t.tz],
          t: 0,
          T: t.T,
          arc: Math.min(46, d * 0.4),
        });
        this.flash1(...a, 7, [0.6, 3.4, 1], 0.1);
        return !0;
      }
      case "hr_boom": {
        let x = t.x,
          z = t.z,
          r = t.r,
          y = e(x, z);
        if (t.kind === "bio") {
          this.flash1(x, y + 5, z, r * 1.5, [0.5, 3.4, 0.9], 0.35);
          this.ring(x, z, r * 0.2, r * 1.5, 0.6, 8191546, 1.8);
          this.ring(x, z, r * 0.1, r * 0.9, 0.9, 5963578, 1.2);
          this.sparks(x, y + 3, z, 26, 34, [1.2, 3.6, 0.8], 1.1, 0.9);
          for (let q = 0; q < 14; q++) {
            let a = (q / 14) * Math.PI * 2;
            this.light.emit({
              x: x + Math.cos(a) * r * 0.2,
              y: y + 2,
              z: z + Math.sin(a) * r * 0.2,
              s0: 3.5,
              s1: 0.6,
              life: 0.7,
              r: 0.3,
              gc: 2.5,
              b: 0.4,
              vx: Math.cos(a) * r * 1.3,
              vy: 14 + ft() * 10,
              vz: Math.sin(a) * r * 1.3,
              g: 30,
              drag: 0.8,
            });
          }
        } else if (t.kind === "sea") {
          this.flash1(x, y + 6, z, r * 1.4, [3.6, 1.8, 0.4], 0.3);
          this.ring(x, z, r * 0.2, r * 1.2, 0.5, 16764006, 1.5);
          for (let q = 0; q < 16; q++) {
            let a = ft() * 6.28,
              d = ft() * r * 0.9;
            this.flame(
              x + Math.cos(a) * d,
              y + 2,
              z + Math.sin(a) * d,
              5,
              13,
              0.6 + ft() * 0.4,
              [3, 1.2, 0.25],
              0,
              16 + ft() * 14,
              0
            );
          }
        } else {
          this.flash1(x, y + 10, z, r * 2.4, [5, 3.2, 1], 0.5);
          this.ring(x, z, r * 0.2, r * 1.8, 0.9, 16764006, 2);
          this.ring(x, z, r * 0.1, r, 1.3, 16729088, 1.5);
          this.dustRing(x, z, r * 0.5, 18, 0.4);
          for (let q = 0; q < 70; q++) {
            let a = ft() * 6.28,
              d = Math.sqrt(ft()) * r * 0.8,
              sp = 30 + ft() * 50;
            this.flame(
              x + Math.cos(a) * d * 0.3,
              y + 3,
              z + Math.sin(a) * d * 0.3,
              6,
              22,
              0.7 + ft() * 0.6,
              [3.4, 1.3, 0.2],
              Math.cos(a) * sp,
              10 + ft() * 26,
              Math.sin(a) * sp
            );
          }
          this.sparks(x, y + 6, z, 40, 60, [4, 2, 0.6], 1.2, 1);
          this.jolt && this.jolt(x, z, 2.2);
        }
        return !0;
      }
      case "hr_cast":
        return !0;
    }
    return !1;
  }
  icon(t, e = 112, n = !1) {
    if (HRA[t]) return this.hrIcon(t, e);
    if (t === "bat_son" && BSA) return this.bsIcon(e);
    let i = this.renderer,
      r = this.baked[t],
      o = new Ni();
    o.environment = this.env;
    for (let Y of this.lights) o.add(Y.clone());
    let a = new jh(o, r, 1, r.art || (Nt[t] ? this.matMon : this.matDef), this.matGlass),
      c = r.scale,
      l = XS[t] ?? 0.75,
      u = new Kt().makeRotationY(l).scale(new nt(c, c, c));
    (a.push(u, "idle", 0), a.flush());
    let h = r.box.clone().applyMatrix4(u),
      p = h.getCenter(new nt()),
      d = h.getSize(new nt()),
      f = Math.max(Math.hypot(d.x, d.z) * 0.86, d.y * 0.9 + d.z * 0.35) * 1.04,
      x = new Ui(-f / 2, f / 2, f / 2, -f / 2, 0.1, 400);
    (x.position.set(p.x, p.y + 120 * Math.sin(0.5), p.z + 120 * Math.cos(0.5)), x.lookAt(p));
    let g = new On(e, e, { samples: 4 }),
      m = i.getClearColor(new Lt()),
      y = i.getClearAlpha(),
      b = new Uint8Array(e * e * 4);
    (i.setClearColor(0, 0),
      i.setRenderTarget(g),
      i.clear(),
      i.render(o, x),
      i.readRenderTargetPixels(g, 0, 0, e, e, b),
      i.setRenderTarget(null),
      i.setClearColor(m, y),
      g.dispose());
    for (let Y of [a.meshes, a.glass]) for (let j of Y) j && j.dispose();
    let w = document.createElement("canvas");
    w.width = w.height = e;
    let k = w.getContext("2d"),
      _ = k.createImageData(e, e);
    for (let Y = 0; Y < e; Y++)
      for (let j = 0; j < e; j++) {
        let K = ((e - 1 - Y) * e + j) * 4,
          Q = (Y * e + j) * 4,
          ot = b[K + 3];
        for (let tt = 0; tt < 3; tt++)
          _.data[Q + tt] = Math.pow(Math.min(1, b[K + tt] / Math.max(1, ot)), 1 / 2.2) * 255;
        _.data[Q + 3] = ot;
      }
    if ((k.putImageData(_, 0, 0), !n)) return w.toDataURL("image/png");
    let v = e,
      R = e,
      S = 0,
      E = 0;
    for (let Y = 0; Y < e; Y++)
      for (let j = 0; j < e; j++)
        _.data[(Y * e + j) * 4 + 3] > 24 &&
          ((v = Math.min(v, j)), (S = Math.max(S, j)), (R = Math.min(R, Y)), (E = Math.max(E, Y)));
    let V = Math.max(S - v, E - R, 1) * 1.04,
      M = document.createElement("canvas");
    M.width = M.height = e;
    let et = M.getContext("2d");
    return (
      (et.filter = "brightness(1.45) contrast(1.05)"),
      et.drawImage(w, (v + S - V) / 2, (R + E - V) / 2, V, V, 0, 0, e, e),
      M.toDataURL("image/png")
    );
  }
  ring(t, e, n, i, r, o, a = 1, c = null) {
    this.fx.push({
      k: 2,
      x: t,
      y: c ?? this.heightAt(t, e) + 0.35,
      z: e,
      r0: n,
      r1: i,
      life: r,
      t: 0,
      color: new Lt(o).multiplyScalar(a),
    });
  }
  beam(t, e, n, i, r, o = 1) {
    this.fx.push({ k: 1, a: t, b: e, w: n, life: i, t: 0, color: new Lt(r).multiplyScalar(o) });
  }
  flash1(t, e, n, i, r, o = 0.1) {
    let a = tr && i > 5 ? 0.16 : 1,
      c = tr && i > 5 ? Math.min(i * 0.45, 14) : i;
    this.flare.emit({
      x: t,
      y: e,
      z: n,
      s0: c,
      s1: c * 1.3,
      life: o,
      r: r[0] * a,
      gc: r[1] * a,
      b: r[2] * a,
    });
  }
  puff(t, e, n, i, r, o, a = 0.34, c = 0.7, l = 0, u = 2, h = 0, p = 0) {
    this.smoke.emit({
      x: t,
      y: e,
      z: n,
      s0: i,
      s1: r,
      life: o,
      r: a * 0.9,
      gc: a * 0.82,
      b: a,
      a: c,
      vx: l,
      vy: u,
      vz: h,
      drag: 1.2,
      vr: (ft() - 0.5) * 0.8,
      fadeIn: 0.12,
      t: -p,
    });
  }
  flame(t, e, n, i, r, o, a = [3, 1.25, 0.28], c = 0, l = 0, u = 0, h = 0) {
    this.fire.emit({
      x: t,
      y: e,
      z: n,
      s0: i,
      s1: r,
      life: o,
      r: a[0],
      gc: a[1],
      b: a[2],
      vx: c,
      vy: l,
      vz: u,
      drag: 2.4,
      vr: (ft() - 0.5) * 2,
      t: -h,
    });
  }
  sparks(t, e, n, i, r, o, a = 0.7, c = 0.55) {
    for (let l = 0; l < i; l++) {
      let u = ft() * Ns,
        h = r * (0.3 + ft() * 0.7);
      this.light.emit({
        x: t,
        y: e,
        z: n,
        s0: a * (0.6 + ft()),
        s1: 0.1,
        life: c * (0.5 + ft()),
        r: o[0],
        gc: o[1],
        b: o[2],
        vx: Math.cos(u) * h,
        vy: r * (0.2 + ft() * 0.9),
        vz: Math.sin(u) * h,
        g: 46,
        drag: 0.6,
      });
    }
  }
  chunks_(t, e, n, i, r, o, a = 1) {
    let c = this.heightAt(t, e) + 0.8;
    for (let l = 0; l < n; l++) {
      let u = ft() * Ns,
        h = i * (0.25 + ft() * 0.75);
      this.debris.emit(
        t + Math.cos(u) * ft() * 2,
        c,
        e + Math.sin(u) * ft() * 2,
        Math.cos(u) * h,
        i * a * (0.4 + ft()),
        Math.sin(u) * h,
        r * (0.45 + ft() * ft() * 1.6),
        o[l % o.length]
      );
    }
  }
  jolt(t, e, n) {
    if (tr) return;
    let i = this.bounds(30),
      r = t > i[0] && t < i[1] && e > i[2] && e < i[3] ? 1 : 0.12;
    ((this.shake = Math.min(1.8, Math.max(this.shake, n * r))),
      n > 0.9 && r === 1 && (this.flash = Math.max(this.flash, 0.5)));
  }
  dustRing(t, e, n, i, r = 0.42) {
    let o = this.heightAt(t, e) + 1;
    for (let a = 0; a < i; a++) {
      let c = (a / i) * Ns + ft() * 0.3,
        l = n * (1.6 + ft());
      this.puff(
        t + Math.cos(c) * n * 0.4,
        o,
        e + Math.sin(c) * n * 0.4,
        n * 0.25,
        n * 0.8,
        0.7 + ft() * 0.6,
        r,
        0.6,
        Math.cos(c) * l,
        0.5,
        Math.sin(c) * l
      );
    }
  }
  leaveRubble(t, e, n, i, r) {
    let o = new Ue(),
      a = this.game.terrain;
    for (let c = 0; c < i; c++) {
      let l = ft() * Ns,
        u = n * (0.72 + ft() * ft() * 0.75),
        h = t + Math.cos(l) * u,
        p = e + Math.sin(l) * u,
        d = r * (0.35 + ft() * ft() * 1.3);
      (o.position.set(h, a.at(h, p) + d * 0.3, p),
        o.rotation.set(ft() * 6, ft() * 6, ft() * 6),
        o.scale.set(d, d * (0.5 + ft() * 0.6), d),
        o.updateMatrix(),
        this.rubble.setMatrixAt(this.rubbleNext, o.matrix),
        (this.rubbleNext = (this.rubbleNext + 1) % 1100),
        (this.rubble.count = Math.min(1100, this.rubble.count + 1)));
    }
    this.rubble.instanceMatrix.needsUpdate = !0;
  }
  muzzleBlast(t, e, n, i, r, o, a) {
    let c = this.blasts,
      l = this.heightAt(t, e),
      u = _i;
    for (let h = 0; h < 9; h++)
      c.ball(
        n + o * h * 1.1,
        i + h * 0.35,
        r + a * h * 1.1,
        3.2,
        9.5 - h * 0.55 + ft() * 2,
        0.28 + ft() * 0.28,
        l,
        {
          vx: o * (8 + h * 6),
          vz: a * (8 + h * 6),
          vy: 3 + ft() * 4,
          drag: 4.5,
          heat: 1.3 - h * 0.06,
        }
      );
    for (let h of [-1, 1])
      for (let p = 1; p <= 3; p++)
        c.ball(n + a * h * p, i, r - o * h * p, 2, 5.5 - p, 0.22 + ft() * 0.2, l, {
          vx: a * h * 26,
          vz: -o * h * 26,
          drag: 5,
          heat: 1.15,
        });
    (c.spray(n, i, r, 40, 46, [6, 3, 0.7], 0.22, l),
      c.waves.add({ x: t, y: l + 0.6, z: e, r: 30 * u, life: 0.55, color: [1.1, 0.8, 0.55] }),
      c.waves.add({ x: t, y: l + 0.5, z: e, r: 26, life: 0.45, kind: 1, color: [1.1, 0.5, 0.14] }),
      c.rings.push({ x: n, y: i, z: r, r0: 4, r1: 34, t: 0, life: 0.4, s: 9 }));
    for (let h = 1; h <= 7; h++)
      c.later.push({
        t: 0.14 * h,
        run: () =>
          c.ball(
            n + o * (1 + ft() * 2),
            i + h * 0.2,
            r + a * (1 + ft() * 2),
            1.6,
            5.5 + ft() * 3,
            1.6 + ft(),
            l,
            { vy: 4.5 + ft() * 3, vx: o * 3 + 1, vz: a * 3, drag: 0.9, heat: 0.14, a: 0.55 }
          ),
      });
    this.chunks_(t - o * 6 * u, e - a * 6 * u, 2, 9, 0.75, [14196800, 9071152]);
  }
  explode(t, e, n, i) {
    let r = this.heightAt(t, e),
      o = this.blasts;
    if (i === "arty" || i === "strike") {
      let a = i === "strike" ? 0.8 : 1;
      (o.boom(t, e, n * 0.72, { power: 1.6 * a }),
        this.chunks_(t, e, Math.round(46 * a), 28, 0.85, [4867688, 2894404, 6511224, 1841708]),
        this.scorch.add(this.game.terrain, t, e, n * 1.15),
        this.magma.add(this.game.terrain, t, e, n * 0.85),
        this.leaveRubble(t, e, n * 0.72, Math.round(34 * a), 1.15),
        this.jolt(t, e, 1.6 * a));
    } else if (i === "rocket" || i === "mini") {
      let a = i === "mini";
      (o.boom(t, e, n * (a ? 0.9 : 1.05), {
        power: a ? 0.55 : 0.8,
        meteors: !a,
        shock: !a || ft() < 0.5,
        burn: !a && ft() < 0.5,
      }),
        a ||
          (this.chunks_(t, e, 7, 17, 0.55, [4867688, 2894404]),
          this.leaveRubble(t, e, n * 0.7, 7, 0.7),
          this.scorch.add(this.game.terrain, t, e, n * 0.95),
          ft() < 0.4 && this.magma.add(this.game.terrain, t, e, n * 0.7),
          this.jolt(t, e, 0.5)));
    } else
      i === "tank"
        ? (o.boom(t, e, n * 1.15, { power: 1 }),
          this.ring(t, e, 1, n * 1.6, 0.35, 10149119, 1.1),
          this.chunks_(t, e, 9, 17, 0.55, [4867688, 2894404]),
          this.scorch.add(this.game.terrain, t, e, 5.2),
          this.leaveRubble(t, e, 3.4, 5, 0.55),
          this.jolt(t, e, 0.55))
        : i === "plasma"
          ? (o.boom(t, e, n * 1.05, { power: 0.8, tint: [0.28, 1.1, 3.2], meteors: !1, burn: !1 }),
            this.ring(t, e, 0.5, n * 1.6, 0.4, 5298431, 1.6),
            this.jolt(t, e, 0.2))
          : i === "acid" &&
            (o.boom(t, e, n * 0.7, {
              power: 0.5,
              tint: [1.1, 0.22, 2.4],
              meteors: !1,
              burn: !1,
              shock: !1,
            }),
            this.ring(t, e, 0.5, n, 0.35, 16728240, 1.2),
            this.splats.add(this.game.terrain, t, e, n * 0.7));
  }
  nuke(t, e, n) {
    let i = n > 20,
      r = this.heightAt(t, e),
      o = this.blasts;
    if (
      (this.explode(t, e, n * (i ? 0.8 : 1), i ? "arty" : "rocket"),
      o.boom(t, e, n * (i ? 0.8 : 0.9), { power: i ? 2.2 : 1.1, tint: [0.95, 1.15, 0.5] }),
      this.flash1(t, r + 10, e, n * (i ? 3.6 : 3), [5, 5, 4], i ? 0.42 : 0.2),
      this.ring(t, e, n * 0.2, n * 1.6, 0.9, 9502560, 1.8),
      this.ring(t, e, n * 0.1, n, 1.3, 15269840, 1.3),
      o.mushroom(t, e, i ? n : n * 1.25, [1, 1.08, 0.55]),
      i && this.ring(t, e, n * 0.4, n * 2.4, 1.5, 6340688, 0.8),
      i && !tr)
    ) {
      this.jolt(t, e, 1.8);
      let a = this.bounds(30);
      t > a[0] && t < a[1] && e > a[2] && e < a[3] && (this.flash = Math.max(this.flash, 0.95));
    }
  }
  event(t) {
    if (!this.game || gy(this, t)) return;
    let e = (a, c) => this.heightAt(a, c),
      n = this.fx.length > 900,
      i = _i,
      r = (a, c, l, u, h = 0) => [
        a + (Math.sin(l) * u + Math.cos(l) * h) * i,
        c + (Math.cos(l) * u - Math.sin(l) * h) * i,
      ],
      o = (a, c = 0) => {
        let l = Math.atan2(t.tx - t.x, t.tz - t.z);
        return r(t.x, t.z, l, a, c);
      };
    switch (t.k) {
      case "vanish": {
        let h = e(t.x, t.z) + Math.max(2, (t.r || 3) * 0.8) + (t.alt || 0);
        (this.flash1(t.x, h, t.z, (t.r || 3) * 3, [0.9, 1.7, 3.6], 0.5),
          n ||
            (this.sparks(t.x, h, t.z, 5, 12, [0.8, 1.6, 3.8], 0.9, 0.5),
            this.puff(t.x, h, t.z, (t.r || 3) * 0.7, (t.r || 3) * 2, 0.9, 0.6, 0.45, 0, 1.5, 0)));
        break;
      }
      case "shot": {
        let [a, c] = o(3.51, -0.425),
          l = [a, e(t.x, t.z) + 5.36 * i, c],
          u = [
            t.tx + (ft() - 0.5) * 1.6,
            e(t.tx, t.tz) + 1.6 + (t.ty || 0),
            t.tz + (ft() - 0.5) * 1.6,
          ];
        (this.beam(l, u, 0.2, 0.08, 16761434, 2.6),
          this.flash1(...l, 2.35, [5, 2.7, 0.68], 0.067),
          this.sparks(...u, 3, 12, [4, 1.8, 0.6], 0.6, 0.3));
        break;
      }
      case "snipe": {
        let [a, c] = r(t.x, t.z, Math.atan2(t.tx - t.x, t.tz - t.z), 5.6),
          l = [a, e(t.x, t.z) + 3.9 * i, c],
          u = [t.tx, e(t.tx, t.tz) + 2.6 + (t.ty || 0), t.tz];
        (this.beam(l, u, 0.75, 0.22, 6347007, 2.2),
          this.beam(l, u, 0.24, 0.3, 16777215, 3),
          this.flash1(...l, 9, [2, 4, 5], 0.14),
          this.flash1(...u, 11, [3, 4.5, 5], 0.18),
          this.sparks(...u, 18, 26, [1.5, 3.5, 5], 0.9),
          this.ring(t.tx, t.tz, 0.5, 6, 0.3, 7397631, 1.4));
        for (let h = 0; h < 6; h++)
          this.puff(
            l[0] + ((u[0] - l[0]) * h) / 14,
            l[1],
            l[2] + ((u[2] - l[2]) * h) / 14,
            1,
            2.8,
            0.6,
            0.7,
            0.35,
            0,
            1,
            0
          );
        break;
      }
      case "gat": {
        for (let a of [-4.4, 4.4]) {
          let [c, l] = r(t.x, t.z, t.aim, 4.02, a * 0.66),
            u = [c, e(t.x, t.z) + 4.95 * i, l],
            h = [
              t.tx + (ft() - 0.5) * 3,
              e(t.tx, t.tz) + 1.5 + (t.ty || 0),
              t.tz + (ft() - 0.5) * 3,
            ];
          (this.beam(u, h, 0.2, 0.07, 16753200, 3),
            this.flash1(...u, 4.2, [4.5, 2.4, 0.6], 0.06),
            ft() < 0.5 && this.sparks(...h, 3, 13, [4, 2, 0.6], 0.7, 0.3),
            ft() < 0.2 && this.puff(...u, 1, 3.4, 0.7, 0.5, 0.4, 0, 2, 0));
        }
        break;
      }
      case "plasma": {
        let [a, c] = r(t.x, t.z, t.aim, 3.49, 1.24),
          l = e(t.x, t.z) + 6 * i;
        (this.flash1(a, l, c, 8, [1.4, 3, 5], 0.14),
          this.sparks(a, l, c, 10, 14, [1, 3, 5], 0.8, 0.35));
        let [u, h] = r(t.x, t.z, t.aim, -1.6, 1.9);
        (this.puff(u, l, h, 2, 6, 0.9, 0.45, 0.6), this.flame(u, l, h, 2, 5, 0.2, [0.6, 1.8, 3]));
        break;
      }
      case "tankfire": {
        let a = !!this.baked.xe_tang?.art,
          c = e(t.x, t.z) + (a ? 5.7 : 6.2) * i;
        for (let l of a ? [0] : [-1.4, 1.4]) {
          let [u, h] = r(t.x, t.z, t.aim, a ? 11.5 : 10, l);
          this.flash1(u, c, h, 14, [5, 3.6, 1.8], 0.12);
          for (let p = 0; p < 4; p++)
            this.flame(
              u + Math.sin(t.aim) * p * 1.4,
              c,
              h + Math.cos(t.aim) * p * 1.4,
              2.6,
              5.5 - p * 0.8,
              0.16 + ft() * 0.12,
              [3.4, 1.6, 0.4]
            );
          this.puff(u, c, h, 3, 9, 1.3, 0.42, 0.65, Math.sin(t.aim) * 9, 2, Math.cos(t.aim) * 9);
        }
        (this.dustRing(t.x, t.z, 7, 10), this.jolt(t.x, t.z, 0.5));
        break;
      }
      case "cannon": {
        let a = e(t.x, t.z) + 16 * i,
          [c, l] = r(t.x, t.z, t.aim, 14.4),
          u = Math.sin(t.aim),
          h = Math.cos(t.aim);
        (this.flash1(c, a, l, 24, [4.2, 3.2, 1.9], 0.14),
          this.flash1(c, a, l, 14, [3, 1.6, 0.6], 0.3));
        for (let p = 0; p < 12; p++)
          this.flame(
            c + u * p * 1.2,
            a + p * 0.25,
            l + h * p * 1.2,
            5,
            12 - p * 0.6,
            0.2 + ft() * 0.25,
            p < 6 ? [4, 2.2, 0.6] : [2.6, 1, 0.2],
            u * 14,
            2,
            h * 14
          );
        for (let p = 0; p < 14; p++)
          this.puff(
            c + (ft() - 0.5) * 4,
            a + (ft() - 0.5) * 3,
            l + (ft() - 0.5) * 4,
            4,
            11 + ft() * 6,
            1.8 + ft() * 1.4,
            0.34 + ft() * 0.16,
            0.6,
            u * (4 + p * 1.6) + (ft() - 0.5) * 6,
            2 + ft() * 3,
            h * (4 + p * 1.6) + (ft() - 0.5) * 6
          );
        (this.ring(c, l, 2, 13, 0.35, 16765072, 1.4, a),
          this.ring(t.x, t.z, 4, 22, 0.55, 16752720, 0.8),
          this.dustRing(t.x, t.z, 11, 20),
          this.muzzleBlast(t.x, t.z, c, a, l, u, h),
          this.sparks(c, a, l, 26, 26, [4, 2.2, 0.6], 1.1),
          this.jolt(t.x, t.z, 1.2));
        break;
      }
      case "volley": {
        let a = e(t.x, t.z) + 10 * i;
        this.flash1(t.x, a, t.z, 9, [4, 2, 0.6], 0.12);
        for (let c = 0; c < 5; c++)
          this.puff(t.x + (ft() - 0.5) * 5, a, t.z + (ft() - 0.5) * 5, 2, 6, 1, 0.5, 0.55);
        break;
      }
      case "rocket": {
        let [a, c] = r(t.x, t.z, t.aim, -3.5),
          l = e(t.x, t.z) + 11.3 * i;
        {
          let u = -Math.sin(t.aim),
            h = -Math.cos(t.aim),
            p = e(t.x, t.z);
          for (let d = 1; d <= 4; d++)
            this.blasts.ball(
              a + u * d * 2.2,
              l - d * 0.9,
              c + h * d * 2.2,
              2.2 + d * 0.5,
              4.5 + d * 1.3,
              0.3 + d * 0.06 + ft() * 0.15,
              p,
              {
                vx: u * (16 + d * 4),
                vz: h * (16 + d * 4),
                vy: -3,
                drag: 3,
                heat: 1.15 - d * 0.12,
                a: 0.95,
              }
            );
          this.blasts.spray(a + u * 3, l - 2, c + h * 3, 7, 24, [6, 2.6, 0.6], 0.2, p);
        }
        (this.flash1(a, l, c, 7, [5, 2.6, 0.8], 0.1), this.flame(a, l, c, 2, 6, 0.25));
        for (let u = 0; u < 3; u++)
          this.puff(
            a + (ft() - 0.5) * 2,
            l - u,
            c + (ft() - 0.5) * 2,
            2.5,
            7.5,
            1.3 + ft(),
            0.55,
            0.55,
            -Math.sin(t.aim) * 6,
            1,
            -Math.cos(t.aim) * 6
          );
        break;
      }
      case "slash": {
        if (n) break;
        let a = e(t.x, t.z) + 2.4;
        (this.flash1(t.x, a, t.z, 7, [1, 3, 5], 0.12),
          this.sparks(t.x, a, t.z, 12, 20, [1.4, 3.4, 5], 0.8, 0.35),
          this.ring(t.x, t.z, 1, 6, 0.28, 4245759, 1.2));
        break;
      }
      case "hammer": {
        let a = e(t.x, t.z) + 1.5;
        (this.flash1(t.x, a + 1, t.z, 15, [1.6, 3.4, 5], 0.18),
          this.ring(t.x, t.z, 1, 14, 0.45, 4247807, 1.8),
          this.ring(t.x, t.z, 0.5, 9, 0.6, 16777215, 0.8),
          this.sparks(t.x, a, t.z, 26, 26, [1.5, 3.5, 5], 1),
          this.dustRing(t.x, t.z, 7, 10),
          this.chunks_(t.x, t.z, 8, 14, 0.45, [4867688, 2894404]),
          this.jolt(t.x, t.z, 0.55));
        break;
      }
      case "heal": {
        let a = [t.x, e(t.x, t.z) + (t.unit ? 5.4 : 6.6) * i, t.z],
          c = [t.tx, e(t.tx, t.tz) + 4, t.tz];
        (this.beam(a, c, 0.22, 0.4, 4259760, 1.3), this.sparks(...c, 5, 6, [1, 4, 2.4], 0.8, 0.6));
        break;
      }
      case "tower": {
        let a = Math.atan2(t.tx - t.x, t.tz - t.z),
          c = e(t.x, t.z) + 7.9 * i,
          l = [t.tx, e(t.tx, t.tz) + 2 + (t.ty || 0), t.tz];
        for (let u of [-1.8, 1.8]) {
          let [h, p] = r(t.x, t.z, a, 4.6, u),
            d = [h, c, p];
          (this.beam(d, l, 0.3, 0.09, 10479871, 2.4), this.flash1(...d, 4, [2, 3.6, 5], 0.07));
        }
        this.sparks(...l, 6, 16, [2.4, 4, 5], 0.8, 0.35);
        break;
      }
      case "spike": {
        if (n) break;
        let a = [t.x, e(t.x, t.z) + 6, t.z],
          c = [t.tx, e(t.tx, t.tz) + 2.4, t.tz];
        (this.beam(a, c, 0.42, 0.16, 12607743, 2.6),
          this.flash1(...a, 3.6, [2.4, 0.8, 4], 0.08),
          this.sparks(...c, 5, 12, [3, 1, 4.5], 0.7, 0.3));
        break;
      }
      case "burst": {
        (this.blasts.boom(t.x, t.z, t.r, { power: 0.9 }),
          this.scorch.add(this.game.terrain, t.x, t.z, 5));
        for (let a = 0; a < 10; a++) {
          let c = ft() * Ns,
            l = Math.sqrt(ft()) * t.r * 0.7;
          this.flame(
            t.x + Math.cos(c) * l,
            e(t.x, t.z) + 2,
            t.z + Math.sin(c) * l,
            t.r * 0.2,
            t.r * 0.6,
            0.4 + ft() * 0.3,
            [3.4, 1.5, 0.1],
            0,
            4,
            0
          );
        }
        (this.ring(t.x, t.z, 1, t.r * 1.2, 0.45, 16752672, 1.6), this.deformed(t.x, t.z, t.r + 3));
        break;
      }
      case "bomb": {
        let a = e(t.x, t.z) + 15;
        (this.flash1(t.x, a, t.z, 7, [4, 2.2, 0.5], 0.2),
          this.sparks(t.x, a - 2, t.z, 8, 9, [4, 2, 0.4], 0.8, 0.5));
        break;
      }
      case "aura": {
        n ||
          (this.ring(t.x, t.z, 2, t.r, 0.7, 4259760, 0.6),
          this.sparks(t.x, e(t.x, t.z) + 6, t.z, 6, 7, [1, 4, 2.6], 0.8, 0.8));
        break;
      }
      case "spit": {
        this.flash1(t.x, e(t.x, t.z) + 6, t.z, 6, [3, 0.6, 2], 0.12);
        break;
      }
      case "smash": {
        let a = t.boss ? 1 : 0.6;
        (this.flash1(t.x, e(t.x, t.z) + 3, t.z, t.r * 1.8, [3, 0.9, 2.2], 0.15),
          this.ring(t.x, t.z, 1, t.r * 1.35, 0.45, 16727456, 1.5),
          this.dustRing(t.x, t.z, t.r * 0.8, t.boss ? 20 : 12),
          this.chunks_(t.x, t.z, t.boss ? 26 : 12, 20, 0.65, [4867688, 2894404, 6957672]),
          this.sparks(t.x, e(t.x, t.z) + 1, t.z, 18, 22, [4, 0.8, 2.6], 1),
          this.scorch.add(this.game.terrain, t.x, t.z, t.r * 0.65),
          this.jolt(t.x, t.z, a * 1.2));
        break;
      }
      case "brood": {
        if (t.small) {
          n ||
            (this.flash1(t.x, e(t.x, t.z) + 5, t.z, 9, [3, 1.4, 0.4], 0.22),
            this.sparks(t.x, e(t.x, t.z) + 4, t.z, 12, 14, [4, 1.6, 0.4], 0.8, 0.6));
          break;
        }
        (this.flash1(t.x, e(t.x, t.z) + 8, t.z, 20, [3, 0.5, 2.4], 0.3),
          this.sparks(t.x, e(t.x, t.z) + 8, t.z, 30, 24, [4, 0.6, 3], 1.1, 0.8));
        break;
      }
      case "roar": {
        for (let a = 0; a < 4; a++)
          this.ring(t.x, t.z, 4, 30 + a * 14, 0.8 + a * 0.25, 16722570, 1.3);
        this.jolt(t.x, t.z, 1.2);
        break;
      }
      case "leap": {
        n || this.dustRing(t.x, t.z, 2.6, 5);
        break;
      }
      case "pounce": {
        n ||
          (this.dustRing(t.x, t.z, 3.2, 6),
          this.sparks(t.x, e(t.x, t.z) + 2, t.z, 8, 16, [4, 0.8, 2.4], 0.7));
        break;
      }
      case "flame": {
        let a = t.reach || 36,
          c = t.cone || 0.42,
          l = 12,
          [u, h] = r(t.x, t.z, t.aim, l),
          p = e(t.x, t.z) + 4.8 * i,
          d = a - l;
        for (let f = 0; f < 7; f++) {
          let x = t.aim + ((f + ft()) / 7 - 0.5) * c * 1.2,
            g = d * (1.6 + ft() * 1.4);
          this.flame(
            u,
            p,
            h,
            3,
            9 + ft() * 4,
            0.24 + ft() * 0.14,
            [3.6, 2, 0.55],
            Math.sin(x) * g,
            (ft() - 0.5) * 5,
            Math.cos(x) * g
          );
        }
        for (let f = 0; f < 28; f++) {
          let x = Math.sqrt((f + ft()) / 28),
            g = t.aim + ((((f * 11) % 28) + ft()) / 28 - 0.5) * c * 1.85,
            m = x * d * 0.9,
            y = 4 + x * 8,
            b = 12 + ft() * 24;
          this.flame(
            u + Math.sin(g) * m,
            p - x * 3.6,
            h + Math.cos(g) * m,
            y,
            y * 1.7,
            0.3 + ft() * 0.22,
            x < 0.4 ? [2.6, 1.25, 0.26] : x < 0.75 ? [2.1, 0.7, 0.08] : [1.5, 0.36, 0.05],
            Math.sin(g) * b,
            1 + ft() * 6,
            Math.cos(g) * b
          );
        }
        if (
          (this.light.emit({ x: u, y: p, z: h, s0: 9, s1: 5, life: 0.12, r: 3, gc: 1.3, b: 0.25 }),
          ft() < 0.45)
        ) {
          let [f, x] = r(t.x, t.z, t.aim + (ft() - 0.5) * c * 1.6, a * (0.5 + ft() * 0.5));
          this.puff(f, e(f, x) + 3, x, 3, 10, 1.4, 0.2, 0.4, 0, 5, 0);
        }
        break;
      }
      case "aa": {
        let a = e(t.x, t.z) + 9.5 * i,
          c = [t.tx + (ft() - 0.5) * 2, e(t.tx, t.tz) + 2 + (t.ty || 0), t.tz + (ft() - 0.5) * 2];
        for (let l of [-1.7, 0, 1.7]) {
          let [u, h] = r(t.x, t.z, t.aim, 5.1, l * 0.67),
            p = [u, a, h];
          (this.beam(p, c, 0.34, 0.09, 7012280, 2.6),
            this.flash1(...p, 4.6, [1.6, 4.5, 2.4], 0.06));
        }
        (this.flash1(...c, 9, [3, 4.5, 2.6], 0.1),
          this.sparks(...c, 9, 22, [2, 4.5, 2], 0.8, 0.35),
          ft() < 0.5 && this.puff(c[0], c[1], c[2], 2, 5, 0.8, 0.3, 0.6, 0, 1, 0));
        break;
      }
      case "place": {
        (this.dustRing(t.x, t.z, t.r, 16), this.ring(t.x, t.z, 1, t.r * 2, 0.5, 4247807, 1.4));
        break;
      }
      case "pack": {
        this.ring(t.x, t.z, 4, 44, 0.8, 5308368, 1.6);
        break;
      }
      case "sealed": {
        this.ring(t.x, t.z, 1, 7, 0.35, 6349055, 1.2);
        break;
      }
      case "relaunch": {
        (this.ring(t.x, t.z, 3, 40, 0.7, 16752704, 1.8), this.dustRing(t.x, t.z, 22, 20));
        break;
      }
      case "built": {
        (this.ring(t.x, t.z, t.r * 0.5, t.r * 2.2, 0.7, 5308352, 1.6),
          this.flash1(t.x, e(t.x, t.z) + 6, t.z, 14, [1.4, 4, 3], 0.25));
        break;
      }
      case "bdown": {
        let a = e(t.x, t.z) + 3;
        this.blasts.boom(t.x, t.z, t.r * 1.35, { power: 1.6 });
        for (let c = 0; c < 16; c++)
          this.flame(
            t.x + (ft() - 0.5) * t.r,
            a + ft() * 5,
            t.z + (ft() - 0.5) * t.r,
            t.r * 0.7,
            t.r * 1.6,
            0.6 + ft() * 0.5,
            [2.8, 1, 0.2],
            (ft() - 0.5) * 14,
            5 + ft() * 10,
            (ft() - 0.5) * 14
          );
        for (let c = 0; c < 9; c++)
          this.puff(
            t.x,
            a,
            t.z,
            t.r,
            t.r * 2.6,
            2.4 + ft() * 1.5,
            0.2,
            0.75,
            (ft() - 0.5) * 4,
            6 + c,
            (ft() - 0.5) * 4,
            0.15
          );
        (this.chunks_(t.x, t.z, 30, 22, 0.8, [8161694, 4410460, 1514017]),
          this.leaveRubble(t.x, t.z, t.r, 18, 0.9),
          this.jolt(t.x, t.z, 1));
        break;
      }
      case "spawn": {
        (this.flash1(t.x, e(t.x, t.z) + 4, t.z, 9, [1.4, 3.4, 5], 0.25),
          this.dustRing(t.x, t.z + 3, 4, 8));
        break;
      }
      case "upgrade": {
        let a = 0;
        for (let c of this.game.defs)
          _m(c.type) &&
            a++ < 30 &&
            this.ring(
              c.x,
              c.z,
              c.r * 0.6,
              c.r * 2.2,
              0.7,
              t.kind === "hp" ? 5308304 : t.kind === "spd" ? 6347007 : 16756800,
              1.6
            );
        break;
      }
      case "irradiated": {
        n || this.flash1(t.x, e(t.x, t.z) + 4, t.z, 8, [1, 4, 0.5], 0.3);
        break;
      }
      case "wipe": {
        let a = e(t.x, t.z);
        (this.ring(t.x, t.z, 4, t.r, 0.7, 16773328, 2),
          this.ring(t.x, t.z, 1, t.r * 1.25, 1.3, 8425680, 0.7),
          this.flash1(t.x, a + 8, t.z, t.r * 2, [5, 3.6, 2], 0.4),
          this.blasts.boom(t.x, t.z, t.r * 0.42, { power: 2.2 }),
          this.blasts.carpet(t.x, t.z, t.r, 16),
          this.jolt(t.x, t.z, 1.8),
          tr || (this.flash = Math.max(this.flash, 0.9)));
        break;
      }
      case "boom": {
        if (
          (t.ammo === "hat_nhan" ? this.nuke(t.x, t.z, t.r) : this.explode(t.x, t.z, t.r, t.kind),
          t.ammo === "chay")
        )
          for (let a = 0, c = t.kind === "arty" ? 22 : 5; a < c; a++) {
            let l = ft() * Ns,
              u = Math.sqrt(ft()) * t.r * 0.9,
              h = t.x + Math.cos(l) * u,
              p = t.z + Math.sin(l) * u;
            this.blasts.tongue(
              h,
              e(h, p),
              p,
              t.r * (0.3 + ft() * 0.3),
              1 + ft() * 0.9,
              e(h, p) - t.r,
              { t: -ft() * 0.3, vy: 1 + ft() * 3, heat: 1.15 }
            );
          }
        (t.kind === "arty" || t.kind === "strike" || t.kind === "rocket" || t.kind === "tank") &&
          this.deformed(t.x, t.z, t.r * 1.2 + 4);
        break;
      }
      case "crater": {
        (this.deformed(t.x, t.z, t.r * 1.4 + 4),
          this.scorch.add(this.game.terrain, t.x, t.z, t.r * 1.3));
        break;
      }
      case "land": {
        let a = e(t.x, t.z),
          c = t.r * 0.72;
        (this.blasts.boom(t.x, t.z, c, { power: t.r > 22 ? 1.6 : t.r > 14 ? 1.15 : 0.8 }),
          this.ring(t.x, t.z, 1, t.r * 1.05, 0.55, 16752704, 1.5),
          this.dustRing(t.x, t.z, t.r * 0.6, 16),
          this.chunks_(
            t.x,
            t.z,
            Math.round(10 + t.r * 0.6),
            14 + t.r * 0.6,
            0.4 + t.r * 0.012,
            [4867688, 2894404]
          ),
          this.soot.add(this.game.terrain, t.x, t.z, t.r * 0.95),
          this.jolt(t.x, t.z, Math.min(1.7, 0.45 + t.r / 24)));
        break;
      }
      case "crush":
        this.crushRocks(t.cells);
        break;
      case "den": {
        let a = e(t.x, t.z) + 3;
        (this.blasts.boom(t.x, t.z, 19, { power: 2 }), this.blasts.carpet(t.x, t.z, 24, 6));
        for (let c = 0; c < 22; c++)
          this.flame(
            t.x + (ft() - 0.5) * 14,
            a + ft() * 7,
            t.z + (ft() - 0.5) * 14,
            6,
            16 + ft() * 6,
            0.6 + ft() * 0.7,
            [2.6, 0.4, 1.6],
            (ft() - 0.5) * 18,
            6 + ft() * 14,
            (ft() - 0.5) * 18,
            ft() * 0.2
          );
        for (let c = 0; c < 12; c++)
          this.puff(
            t.x + (ft() - 0.5) * 8,
            a,
            t.z + (ft() - 0.5) * 8,
            6,
            18,
            2.6 + ft() * 1.6,
            0.2,
            0.75,
            (ft() - 0.5) * 4,
            6 + c,
            (ft() - 0.5) * 4,
            c * 0.03
          );
        (this.ring(t.x, t.z, 3, 30, 0.7, 16730784, 1.8),
          this.ring(t.x, t.z, 2, 46, 1.1, 10117375, 1),
          this.flash1(t.x, a + 6, t.z, 44, [4, 1.2, 3.4], 0.4),
          this.chunks_(t.x, t.z, 50, 28, 1.3, [2760760, 16731533, 10114559, 3353154]),
          this.leaveRubble(t.x, t.z, 10, 40, 1.2),
          this.splats.add(this.game.terrain, t.x, t.z, 15),
          this.scorch.add(this.game.terrain, t.x, t.z, 13),
          this.jolt(t.x, t.z, 1.6));
        break;
      }
      case "mine":
      case "minelost": {
        let a = t.k === "mine";
        (this.ring(t.x, t.z, 2, 18, 0.7, a ? 4249855 : 16728160, 1.6),
          this.ring(t.x, t.z, 1, 11, 0.5, a ? 8454096 : 16744512, 1.2),
          this.flash1(t.x, e(t.x, t.z) + 10, t.z, 14, a ? [1.4, 3.6, 5] : [5, 1.2, 1], 0.3));
        break;
      }
      case "cache": {
        let a = e(t.x, t.z) + 2;
        (this.ring(t.x, t.z, 1, 12, 0.5, 6349055, 1.6),
          this.flash1(t.x, a + 2, t.z, 10, [2, 4, 5], 0.2),
          this.sparks(t.x, a, t.z, 22, 18, [4, 3, 1], 1, 0.8));
        break;
      }
      case "die": {
        let a = e(t.x, t.z) + 2 + (t.alt || 0),
          c = Nt[t.type].big;
        if (
          (n ||
            (this.sparks(t.x, a, t.z, c ? 30 : 6, c ? 26 : 14, [3.6, 0.5, 2.2], t.r * 0.35, 0.55),
            this.flame(t.x, a, t.z, t.r, t.r * 2.4, 0.28, [2, 0.2, 1.1])),
          this.chunks_(
            t.x,
            t.z,
            c ? 28 : 3,
            c ? 24 : 13,
            t.r * 0.17,
            [2760760, 16731533, 10114559]
          ),
          ft() < (c ? 1 : 0.3) &&
            this.splats.add(this.game.terrain, t.x, t.z, t.r * (c ? 1.5 : 1.05)),
          c &&
            (this.blasts.boom(t.x, t.z, t.r * 1.6, { power: 1.3, tint: [1.15, 0.4, 2] }),
            this.flash1(t.x, a + 4, t.z, t.r * 5, [4, 1, 3], 0.3),
            this.ring(t.x, t.z, 2, t.r * 3, 0.6, 16728224, 1.6),
            this.jolt(t.x, t.z, 1)),
          Nt[t.type].boss || Nt[t.type].titan)
        ) {
          for (let l = 0; l < 6; l++)
            this.blasts.later.push({
              t: 0.18 * l,
              run: () => {
                (this.blasts.boom(
                  t.x + (ft() - 0.5) * t.r * 2,
                  t.z + (ft() - 0.5) * t.r * 2,
                  t.r * (1 + ft() * 0.5),
                  { power: 1.4, tint: [1.2, 0.4, 2.2] }
                ),
                  this.jolt(t.x, t.z, 1.1));
              },
            });
          for (let l = 0; l < 4; l++)
            this.ring(t.x, t.z, 4, 30 + l * 18, 0.9 + l * 0.3, 13656319, 1.7);
          (this.leaveRubble(t.x, t.z, t.r, 40, 1.4),
            this.scorch.add(this.game.terrain, t.x, t.z, t.r * 2));
        }
        this.corpses.length < 60 && this.corpses.push({ ...t, t: 0 });
        break;
      }
      case "down": {
        let a = e(t.x, t.z) + 3;
        this.blasts.boom(t.x, t.z, t.r * 1.5, { power: 0.8, shock: t.r > 5 });
        for (let c = 0; c < 9; c++)
          this.flame(
            t.x + (ft() - 0.5) * t.r,
            a + ft() * 3,
            t.z + (ft() - 0.5) * t.r,
            t.r,
            t.r * 2.2,
            0.5 + ft() * 0.4,
            [2.8, 1, 0.2],
            (ft() - 0.5) * 8,
            4 + ft() * 6,
            (ft() - 0.5) * 8
          );
        for (let c = 0; c < 6; c++)
          this.puff(
            t.x,
            a,
            t.z,
            t.r,
            t.r * 3,
            2 + ft() * 1.5,
            0.22,
            0.7,
            (ft() - 0.5) * 3,
            5 + c,
            (ft() - 0.5) * 3,
            0.15
          );
        (this.chunks_(t.x, t.z, 14, 17, 0.5, [8161694, 4410460, 1514017]),
          this.sparks(t.x, a, t.z, 16, 20, [1.4, 3.4, 5], 0.9),
          this.scorch.add(this.game.terrain, t.x, t.z, t.r * 1.7),
          this.jolt(t.x, t.z, 0.5));
        break;
      }
    }
  }
  deformed(t, e, n) {
    this.ground.refresh(t, e, n);
    for (let i of [this.scorch, this.magma, this.splats, this.soot])
      i.refresh(this.game.terrain, t, e, n);
  }
  crushRocks(t) {
    let e = new Kt().makeScale(0, 0, 0),
      n = new Set(),
      i = 0;
    for (let r of t) {
      let o = this.rockAt.get(r);
      if (!o) continue;
      let [a, c, l, u] = o;
      (a.setMatrixAt(c, e),
        n.add(a),
        this.rockAt.delete(r),
        i++ < 26 && this.chunks_(l, u, 1, 16, 0.7, [3948648, 2763848], 1.3));
    }
    for (let r of n) r.instanceMatrix.needsUpdate = !0;
  }
  impPush(M, y, gt) {
    const [Q, ph] = this.monClip(M),
      att = Q === "attack",
      fl = hiveStep(M, att ? "attack" : "walk", att ? ph : M.anim, this.time, gt),
      ang = fl?.angle ?? M.yaw,
      p = fl?.phase ?? (att ? ph : M.anim),
      q = ((p % 1) + 1) % 1;
    this.imp[M.type].push(
      M.x,
      y,
      M.z,
      ((Math.round(ang / (Ns / 16)) % 16) + 16) % 16,
      att ? 8 + Math.min(3, Math.floor(q * 4)) : Math.min(7, Math.floor(q * 8))
    );
  }
  pickLOD(t, e) {
    let n = [];
    for (let r of t) r.x > e[0] && r.x < e[1] && r.z > e[2] && r.z < e[3] && n.push(r);
    let i =
      this.lodMode === "all" ? 1e9 : this.lodMode === "none" || this.zoom < 3.7 ? 0 : this.budget;
    if (i >= 1e9) {
      for (let r of n) r.hi = !0;
    } else if (i === 0) {
      for (let r of n) r.hi = !1;
    } else {
      const cand = n.filter((r) => this.imp[r.type] && !Nt[r.type].big),
        W = (r) => this.baked[r.type]?.tris || 8e3,
        tb = i * (this.triPerSlot || 8e3);
      let c = 0;
      for (const r of cand) c += W(r);
      if (cand.length <= i && c <= tb) {
        for (const r of cand) r.hi = !0;
      } else if (this.frame % 6 === 0) {
        for (const r of cand) r.key = r.x - (r.attacking ? 1e3 : 0) - (r.hi ? 5 : 0);
        cand.sort((r, o) => r.key - o.key);
        let used = 0,
          cnt = 0;
        for (const r of cand) {
          const w = W(r);
          if (cnt < i && used + w <= tb) {
            r.hi = !0;
            used += w;
            cnt++;
          } else r.hi = !1;
        }
      }
    }
    return n;
  }
  unitClip(t, e) {
    let mov = t.state === "move" || t.walking > 0;
    if (t.type === "ban_tia" || t.type === "ong_phong" || t.type === "khien") {
      const length = t.type === "khien" ? 0.8 : 0.5;
      if (t.fire > 0) return ["fire", 1 - t.fire / length];
      if (t.target?.hp > 0) return ["ready", 1];
      if (t.cd > 0 && t.cd > ee[t.type].rof - length - 0.35)
        return ["ready", Math.min(1, (t.cd - ee[t.type].rof + length + 0.35) / 0.35)];
    }
    if (t.type === "cong_binh" && t.fire > 0) return ["fire", 1 - t.fire / 0.5];
    if (mov && t.type === "ten_lua" && t.salvo > 0) return ["fire", 1 - t.salvo / ee.ten_lua.salvo];
    if (mov && t.fire > 0 && ["xe_tang", "phong_khong", "phun_lua"].includes(t.type))
      return [
        "fire",
        t.type === "phun_lua" ? (e.time * 2) % 1 : 1 - t.fire / (t.type === "xe_tang" ? 0.5 : 0.15),
      ];
    if (t.type === "xa_thu") {
      let dt = e.time - (t.xrTime ?? -99);
      if (dt < 0.24) return ["fire", dt / 0.24];
      if (t.target?.hp > 0) {
        return ["aim", 0];
      }
      if (dt < 0.67) return ["aim", 0];
      if (t.state !== "move" && !(t.walking > 0)) {
        if (dt < 0.88) return ["raise", (0.88 - dt) / 0.21];
        if (dt < 2.25) return ["reload", (dt - 0.88) / 1.37];
      }
    }
    if (t.state === "board" && t.type === "phao")
      return ["pack", Math.min(1, (this.boarding?.get(t) || 0) / 1.5)];
    let n = t.state === "move" || t.walking > 0;
    return t.type === "phao"
      ? t.setup < 1
        ? t.state === "move" && t.setup <= 0
          ? ["walk", t.anim]
          : ["pack", 1 - t.setup]
        : t.fire > 0
          ? ["fire", 1 - t.fire / 0.9]
          : ["idle", t.anim]
      : n
        ? ["walk", t.anim]
        : t.type === "phao_thu"
          ? t.cd2 > 7.4
            ? ["fire", (8 - t.cd2) / 0.6]
            : t.spray > 0
              ? ["attack", e.time * 5 + t.id * 0.3]
              : ["idle", t.anim]
          : t.type === "ten_lua"
            ? t.salvo > 0
              ? ["fire", 1 - t.salvo / ee.ten_lua.salvo]
              : ["idle", t.anim]
            : t.type === "phun_lua"
              ? t.fire > 0
                ? ["fire", (e.time * 2) % 1]
                : ["idle", t.anim]
              : t.fire > 0
                ? [
                    "fire",
                    1 - t.fire / ({ xa_thu: 0.12, khien: 0.8, phong_khong: 0.15 }[t.type] || 0.5),
                  ]
                : ["idle", t.anim];
  }
  monClip(t) {
    let e = Nt[t.type];
    return e.legion
      ? t.cast
        ? ["attack", Ri(1 - t.cast.t / t.cast.dur, 0, 0.999)]
        : t.atk > 0
          ? ["attack", Ri(1 - t.atk / 0.8, 0, 0.999)]
          : e.static || e.spore
            ? ["idle", this.time * 0.5 + t.id * 0.13]
            : t.type === "s10" && t.spraying > 0
              ? ["attack", this.time * 0.5]
              : Math.abs(t.vx) + Math.abs(t.vz) > 0.6
                ? ["walk", t.anim]
                : ["idle", this.time * 0.3 + t.id * 0.17]
      : e.den
        ? ["idle", this.time * 0.42 + t.id * 0.13]
        : e.smash
          ? t.atk > 0
            ? ["attack", 1 - t.atk]
            : t.attacking
              ? ["idle", t.anim * 0.4]
              : ["walk", t.anim]
          : e.shoot
            ? t.attacking
              ? t.cd > e.rof - 0.5
                ? ["attack", (e.rof - t.cd) / 0.5]
                : ["idle", t.anim * 0.4]
              : ["walk", t.anim]
            : e.spit
              ? t.attacking
                ? t.cd > e.rof - 0.7
                  ? ["attack", (e.rof - t.cd) / 0.7]
                  : ["idle", t.anim * 0.4]
                : ["walk", t.anim]
              : [t.attacking && !e.fly ? "attack" : "walk", t.anim];
  }
  draw(t, e) {
    (t !== this.game && this.reset(t), this.frame++, (this.time += e));
    let n = t.terrain,
      i = this.camera,
      r = this.w / 2 / this.zoom,
      o = this.h / 2 / this.zoom;
    ((i.left = -r),
      (i.right = r),
      (i.top = o),
      (i.bottom = -o),
      i.updateProjectionMatrix(),
      tr && (this.shake = this.flash = 0));
    let a = (ft() - 0.5) * this.shake * 2.4,
      c = (ft() - 0.5) * this.shake * 2.4;
    ((this.shake = Math.max(0, this.shake - e * (2 + this.shake * 2.4))),
      (this.flash = Math.max(0, this.flash - e * 2.6)),
      i.position.set(this.cx + a, 400 * $e, this.cz + c + 400 * Oi),
      i.lookAt(this.cx + a, 0, this.cz + c));
    let l = this.bounds(),
      u = (M, et, Y = 0) => M > l[0] - Y && M < l[1] + Y && et > l[2] - Y && et < l[3] + Y;
    this.ground.ensure(l[0] - 20, l[1] + 20, l[2] - 20, l[3] + 20, this.renderer);
    let h = new Kt(),
      p = new an(),
      d = new nt(),
      f = new nt(),
      x = new nt(0, 1, 0),
      g = new Kt(),
      m = new Lt(),
      y = (M, et, Y, j, K) => h.compose(d.set(M, et, Y), p.setFromAxisAngle(x, j), f.setScalar(K)),
      b = (M, et, Y, j) =>
        h.compose(d.set(M, j ?? n.at(M, et) + 0.3, et), p.identity(), f.set(Y, 1, Y)),
      w = this.pickLOD(t.needSight ? t.mons.filter((M) => M.seen || M.known) : t.mons, l),
      k = 0,
      _ = 0;
    for (let M of w) {
      if (M.under) continue;
      let et = Nt[M.type].big,
        Y = this.rig[M.type],
        j = n.at(M.x, M.z),
        K = j + (M.alt || 0);
      if (
        (this.shadows.push(b(M.x, M.z, M.r * (M.r > 8 ? 1.15 : 1.35))),
        this.halos.push(
          b(M.x, M.z, Math.min(M.r, 13) * 1.6, j + 0.34),
          d22Palette[M.type]?.[2] > 0.85
            ? m.setRGB(0.57, 0.18, 0.025)
            : d22Palette[M.type]?.[2] > 0.75
              ? m.setRGB(0.025, 0.25, 0.32)
              : m.setRGB(0.13, 0.006, 0.06)
        ),
        Nt[M.type].den &&
          ft() < e * 5 &&
          this.light.emit({
            x: M.x + (ft() - 0.5) * 14,
            y: j + 3 + ft() * 6,
            z: M.z + (ft() - 0.5) * 14,
            s0: 1 + ft(),
            s1: 0.2,
            life: 1.6 + ft(),
            r: 3,
            gc: 0.5,
            b: 1.8,
            vy: 3 + ft() * 4,
          }),
        (M.hi || et || !this.imp[M.type]) && Y.n < Y.cap)
      ) {
        k++;
        let [Q, ot] = this.monClip(M),
          flow = hiveStep(M, Q, ot, this.time, t.time);
        Y.push(
          y(M.x, K, M.z, flow?.angle ?? M.yaw, this.baked[M.type].scale),
          flow?.kind ?? Q,
          flow?.phase ?? ot,
          null,
          null,
          flow
        );
      } else this.imp[M.type] && (_++, this.impPush(M, K, t.time));
    }
    for (let M of this.corpses) {
      M.t += e;
      let et = M.t / 0.55;
      u(M.x, M.z) &&
        this.rig[M.type].n < this.rig[M.type].cap &&
        (y(
          M.x,
          n.at(M.x, M.z) + Math.max(0, (M.alt || 0) * (1 - et * 1.6)) - et * 0.8,
          M.z,
          M.yaw,
          this.baked[M.type].scale
        ),
        h
          .multiply(kr.makeRotationZ(et * 1.1))
          .multiply(kr.makeScale(1 + et * 0.25, Math.max(0.05, 1 - et), 1 + et * 0.25)),
        this.rig[M.type].push(h, "idle", 0));
    }
    ((this.corpses = this.corpses.filter((M) => M.t < 0.55)),
      (this.stats.hi = k),
      (this.stats.lo = _),
      (this.boarding = new Map(t.stored.filter((M) => !M.sealed && M.u).map((M) => [M.u, M.t]))));
    this.bsShow = !1;
    for (let M of t.defs) {
      if (!u(M.x, M.z, 8)) continue;
      if (M.type === "bat_son") {
        this.bsDraw(M, t, e, n);
        continue;
      }
      if (M.hr) {
        this.hrDraw(M, t, e, n);
        continue;
      }
      let et = this.rig[M.type],
        Y = this.baked[M.type].scale,
        j = n.at(M.x, M.z) + py(this, M, e),
        K = ee[M.type];
      let [Q, ot] = this.unitClip(M, t),
        tt = K.turret || (M.type === "phao" && M.setup >= 0.999),
        N = null,
        X = !tt && M.state === "move" && Math.abs(Math.sin((M.aim - M.yaw) / 2)) > 0.02;
      if (tt || X) {
        let T = this.baked[M.type].pivot;
        N = g
          .makeTranslation(T.x, T.y, T.z)
          .multiply(kr.makeRotationY(M.aim - M.yaw))
          .multiply(new Kt().makeTranslation(-T.x, -T.y, -T.z));
      }
      let P =
          (M.state === "board" ? Ri(wr - 0.25 - (this.boarding.get(M) || 0), 0.06, 1) : 1) *
          (M.born !== void 0 ? Ri((t.time - M.born) / 0.35, 0.3, 1) : 1),
        L =
          M.state !== "move" || (M.type !== "khien" && M.type !== "phao_thu")
            ? null
            : M.type === "phao_thu" && M.spray > 0
              ? ["attack", t.time * 5 + M.id * 0.3]
              : M.fire > 0
                ? ["fire", 1 - M.fire / 0.8]
                : null;
      (M.type !== "phao" &&
        (M.state === "move" || M.walking > 0) &&
        Q !== "walk" &&
        Q !== "idle" &&
        ((L = [Q, ot]), (Q = "walk"), (ot = M.anim)),
        et.push(y(M.x, j, M.z, M.yaw, Y * P), Q, ot, N, L),
        M.hit > 0 && ft() < e * 8 && this.sparks(M.x, j + 3, M.z, 3, 12, [4, 1.4, 0.8], 0.7, 0.3));
    }
    (this.bsEnd(e, n), this.hrEnd(e, n));
    for (let M of t.works) {
      if (!u(M.x, M.z, 14)) continue;
      let et = n.at(M.x, M.z),
        Y = this.baked[M.type].scale;
      (this.shadows.push(b(M.x, M.z, M.r * 1.3)),
        this.halos.push(b(M.x, M.z, M.r * 1.35, et + 0.34), m.setRGB(0.008, 0.06, 0.11)));
      let j = t.time - M.spawned,
        K = M.type === "tru" || M.type === "sieu_phao",
        Q = M.type === "nha_linh" && j < 1.3 ? "open" : K && M.fire > 0 ? "fire" : "idle";
      if (
        (y(M.x, et, M.z, 0, Y),
        M.prog < 1 && h.scale(f.set(1, 0.08 + 0.92 * M.prog, 1)),
        M.packing !== void 0)
      ) {
        let X = Ri((M.packing - 0.8) / (wr - 1.2), 0, 1);
        (h.scale(f.set(1 - X * 0.55, Math.max(0.05, 1 - X), 1 - X * 0.55)),
          ft() < e * 8 &&
            this.sparks(
              M.x + (ft() - 0.5) * M.r,
              et + 2 + ft() * 5,
              M.z + (ft() - 0.5) * M.r,
              3,
              10,
              [1.2, 3.4, 4],
              0.6,
              0.3
            ));
      }
      let ot = { nha_may: 0.14, quan_sat: 0.09, sua_chua: 0.16 }[M.type] || 0.22,
        tt =
          Q === "open"
            ? j / 1.3
            : Q === "fire"
              ? 1 - M.fire / (M.type === "tru" ? 0.2 : 1)
              : (this.time * ot + M.id * 0.17) % 1,
        N = null;
      if (K) {
        let X = this.baked[M.type].pivot;
        N = g
          .makeTranslation(X.x, X.y, X.z)
          .multiply(kr.makeRotationY(M.aim))
          .multiply(new Kt().makeTranslation(-X.x, -X.y, -X.z));
      }
      (this.rig[M.type].push(h, Q, Ri(tt, 0, 0.999), N),
        M.prog < 1 &&
          (this.rings.push(
            b(M.x, M.z, M.r * (1.3 - 0.2 * M.prog), et + 0.6),
            m.setRGB(0.2, 0.9, 1.4)
          ),
          ft() < e * 14 &&
            this.sparks(
              M.x + (ft() - 0.5) * M.r * 1.6,
              et + 2 + M.prog * 7,
              M.z + (ft() - 0.5) * M.r * 1.6,
              5,
              14,
              [1.5, 3.4, 5],
              0.8,
              0.4
            )),
        M.prog >= 1 &&
          oe[M.type].res !== void 0 &&
          ft() < e * 1.6 &&
          this.puff(
            M.x + (ft() - 0.5) * 3,
            et + 8.5,
            M.z - 2,
            0.8,
            3.4,
            2.2,
            0.55,
            0.3,
            1.2,
            3.4,
            0
          ),
        M.hp < M.max * 0.55 &&
          ft() < e * 7 &&
          this.puff(
            M.x + (ft() - 0.5) * M.r,
            et + 6,
            M.z + (ft() - 0.5) * M.r,
            2,
            7,
            2.2,
            0.22,
            0.65,
            1,
            5,
            0
          ),
        M.hp < M.max * 0.28 &&
          ft() < e * 12 &&
          this.flame(
            M.x + (ft() - 0.5) * M.r,
            et + 5,
            M.z + (ft() - 0.5) * M.r,
            2,
            4,
            0.5,
            [2.6, 0.9, 0.2],
            0,
            5,
            0
          ),
        M.hit > 0 &&
          ft() < e * 10 &&
          this.sparks(
            M.x + (ft() - 0.5) * M.r,
            et + 4,
            M.z + (ft() - 0.5) * M.r,
            4,
            13,
            [4, 1.4, 0.8],
            0.7,
            0.3
          ));
    }
    let v = 26;
    for (let M of [w, t.defs])
      for (let et of M) {
        if (!(et.burnT > 0 || et.rad) || !u(et.x, et.z, 4)) continue;
        let Y = n.at(et.x, et.z) + (et.alt || 0);
        (et.burnT > 0 &&
          (this.halos.push(
            b(et.x, et.z, et.r * 2, n.at(et.x, et.z) + 0.4),
            m.setRGB(0.34, 0.11, 0.01)
          ),
          v > 0 &&
            ft() < e * 9 &&
            (v--,
            this.flame(
              et.x + (ft() - 0.5) * et.r,
              Y + 1 + ft() * et.r,
              et.z + (ft() - 0.5) * et.r,
              et.r * 0.55,
              et.r * 1.5,
              0.42,
              [2.8, 1, 0.14],
              0,
              6,
              0
            ))),
          et.rad &&
            (this.halos.push(
              b(et.x, et.z, et.r * 1.8, n.at(et.x, et.z) + 0.42),
              m.setRGB(0.05, 0.3, 0.02)
            ),
            ft() < e * 3 &&
              this.light.emit({
                x: et.x + (ft() - 0.5) * et.r,
                y: Y + 2,
                z: et.z + (ft() - 0.5) * et.r,
                s0: 1.1,
                s1: 0.2,
                life: 0.9,
                r: 0.8,
                gc: 3.4,
                b: 0.5,
                vy: 5,
              })));
      }
    for (let M of t.zones) {
      if (!u(M.x, M.z, M.r)) continue;
      let et = Math.min(1, (M.dur - M.t) / 3),
        Y = 2.6,
        j = 0.82 + 0.18 * Math.sin(this.time * 3 + M.x);
      (this.halos.push(
        b(M.x, M.z, M.r * 1.18, Y),
        m.setRGB(0.035, 0.12, 0.01).multiplyScalar(et * j)
      ),
        this.rings.push(
          b(M.x, M.z, M.r, Y + 0.2),
          m.setRGB(0.2, 0.7, 0.06).multiplyScalar(et * j * 0.6)
        ));
      let K = e * M.r * 0.9 * et;
      for (let Q = 0; Q < K && (Q < K - 1 || ft() < K - Q); Q++) {
        let ot = ft() * Ns,
          tt = Math.sqrt(ft()) * M.r * 0.95,
          N = M.x + Math.cos(ot) * tt,
          X = M.z + Math.sin(ot) * tt;
        this.light.emit({
          x: N,
          y: n.at(N, X) + 0.6,
          z: X,
          s0: 0.9 + ft() * 1.2,
          s1: 0.2,
          life: 1.3 + ft(),
          r: 0.7,
          gc: 3,
          b: 0.3,
          vy: 2.5 + ft() * 3,
          a: et,
        });
      }
    }
    for (let M of t.bases) {
      if (
        !u(M.x, M.z, 24) ||
        t.pods.some((tt) => !tt.done && tt.kind === "base" && tt.base === M.i)
      )
        continue;
      let et = n.at(M.x, M.z),
        Y = M.alt || 0;
      if (
        (this.shadows.push(b(M.x, M.z, (11.5 * _i) / (1 + Y * 0.015))),
        this.halos.push(
          b(M.x, M.z, 14 * _i, et + 0.34),
          M.alarm > 0 ? m.setRGB(0.32, 0.02, 0.06) : m.setRGB(0.008, 0.07, 0.13)
        ),
        M.state === "flying")
      )
        for (let tt = 0; tt < 4; tt++) {
          let N = (tt / 4) * Ns + 0.8,
            X = M.x + Math.cos(N) * 9,
            J = M.z + Math.sin(N) * 9;
          (this.flame(
            X + (ft() - 0.5) * 2,
            et + Y - 1,
            J + (ft() - 0.5) * 2,
            4,
            1,
            0.35,
            [2.6, 1.3, 0.4],
            0,
            -26,
            0
          ),
            ft() < e * 9 &&
              this.puff(X, Math.max(et + 1, et + Y - 12), J, 3, 11, 1.8, 0.2, 0.5, 0.6, -5, 0));
        }
      let j = M.state === "moving",
        K = M.state === "deployed" ? "idle" : j ? "walk" : "pack",
        Q =
          M.state === "packing"
            ? M.t / 5
            : M.state === "deploying"
              ? 1 - M.t / 3
              : M.state === "idle" || M.state === "flying"
                ? 1
                : this.time * (M.state === "deployed" ? 0.08 : 1),
        ot = Ri(M.state === "packing" ? M.t / 5 : M.state === "deploying" ? 1 - M.t / 3 : 1, 0, 1);
      (this.rig.base.push(
        y(M.x, et + Y, M.z, M.state === "deployed" ? 0 : M.yaw * ot, this.baked.base.scale),
        K,
        Q
      ),
        M.hp < 18e3 &&
          ft() < e * 7 &&
          this.puff(
            M.x + (ft() - 0.5) * 8,
            et + 5,
            M.z + (ft() - 0.5) * 8,
            2,
            8,
            2.4,
            0.22,
            0.65,
            1,
            5,
            0
          ),
        M.hp < 9e3 &&
          ft() < e * 12 &&
          this.flame(
            M.x + (ft() - 0.5) * 8,
            et + 4,
            M.z + (ft() - 0.5) * 8,
            2,
            4,
            0.5,
            [2.6, 0.9, 0.2],
            0,
            5,
            0
          ));
    }
    let R = 6.8;
    for (let M of t.pods) {
      let et = ki(M.type),
        Y = et.size,
        j = Y / R,
        K = Y * 0.33;
      if (M.t < 0 || !u(M.x, M.z, Y + 10)) continue;
      let Q = Math.min(1, M.t / M.dur),
        ot = n.at(M.x, M.z),
        tt = ot + (90 + Y * 1.6) * (1 - Q) * (1 - Q * 0.3),
        N = Ri((M.t - M.dur - 1.1) / 0.9, 0, 1);
      (M.t < M.dur
        ? (e > 0 &&
            M.t > 0 &&
            (this.blasts.tongue(
              M.x + (ft() - 0.5) * K * 0.3,
              tt + Y * 0.75,
              M.z,
              K * (1.5 + ft() * 0.5),
              0.2 + ft() * 0.12,
              -1e4,
              { heat: 1.25, a: 0.9 }
            ),
            ft() < e * 34 &&
              this.blasts.ball(
                M.x + (ft() - 0.5) * K * 0.5,
                tt + Y * 1.05,
                M.z + (ft() - 0.5) * K * 0.5,
                K * 0.7,
                K * (1.6 + ft()),
                0.9 + ft() * 0.6,
                -1e4,
                { vy: 9, heat: 0.75, a: 0.6 }
              ),
            this.sparks(M.x, tt + Y * 0.2, M.z, 1, 10, [5, 2.4, 0.6], 0.8, 0.4)),
          this.light.push(M.x, tt + Y * 0.12, M.z, K * (3.1 + ft() * 0.5), 3.4, 1.35, 0.28),
          this.flare.push(M.x, tt + 1, M.z, K * 1.9, 4, 3, 1.4, 1, ft() * 6),
          this.blasts.mark(M.x, M.z, et.blast, [1.4, 0.42, 0.08], 0.4 + Q * 0.6, this.time),
          this.blasts.mark(
            M.x,
            M.z,
            et.blast * (1 - Q) * 0.9 + K,
            [1.5, 1, 0.4],
            Q,
            -this.time * 2
          ),
          this.shadows.push(b(M.x, M.z, K * (0.25 + Q * 0.9))))
        : this.shadows.push(b(M.x, M.z, K * 1.3 * (1 - N))),
        this.rig.pod.push(
          y(M.x, tt - N * Y * 1.05, M.z, 0, this.baked.pod.scale * j),
          M.done ? "open" : "idle",
          M.done ? Ri((M.t - M.dur) / 0.7, 0, 1) : 0
        ));
    }
    for (let M of t.stored) {
      let et = ki(M.type).size,
        Y = et * 0.33;
      if (!u(M.x, M.z, et + 10) || this.rig.pod.n >= this.rig.pod.cap) continue;
      let j = n.at(M.x, M.z),
        K = M.sealed ? 1 : Ri(M.t / 0.7, 0.05, 1),
        Q = M.sealed ? 0 : M.t < 1 ? Ri(M.t - 0.3, 0, 1) : Ri((wr - M.t) / 0.7, 0, 1);
      (this.shadows.push(b(M.x, M.z, Y * 1.3 * Rs * K)),
        this.halos.push(b(M.x, M.z, Y * 1.6 * Rs, j + 0.34), m.setRGB(0.01, 0.1, 0.15)),
        this.rig.pod.push(
          y(M.x, j - (1 - K) * et * Rs * 0.7, M.z, 0, (this.baked.pod.scale * et * Rs) / R),
          Q > 0 ? "open" : "idle",
          Math.min(0.999, Q)
        ));
    }
    for (let M of t.rising) {
      let et = ki(M.type).size,
        Y = et * 0.33,
        j = Ri(M.t / fc, 0, 1);
      if (!u(M.x, M.z, et + 10) || this.rig.pod.n >= this.rig.pod.cap) continue;
      let K = n.at(M.x, M.z),
        Q = K + (90 + et * 1.6) * j * j;
      (this.rig.pod.push(
        y(M.x, Q, M.z, 0, (this.baked.pod.scale * et * (Rs + (1 - Rs) * j)) / R),
        "idle",
        0
      ),
        this.light.push(M.x, Q - et * 0.1, M.z, Y * (2.6 + ft() * 0.6), 3.2, 1.3, 0.3),
        e > 0 &&
          (this.flame(
            M.x + (ft() - 0.5) * Y * 0.4,
            Q - et * 0.15,
            M.z + (ft() - 0.5) * Y * 0.4,
            Y * 0.8,
            Y * 1.6,
            0.3,
            [2.8, 1.2, 0.3],
            0,
            -30,
            0
          ),
          ft() < e * 14 && this.puff(M.x, K + 1, M.z, Y, Y * 3.2, 1.2, 0.25, 0.5, 0, 3, 0)));
    }
    this.drawShells(t, e, u);
    for (let M of t.fires) {
      if (!u(M.x, M.z, M.r)) continue;
      let et = Math.min(1, (M.dur - M.t) / 1.2),
        Y = n.at(M.x, M.z);
      this.halos.push(
        b(M.x, M.z, M.r * 1.2, Y + 0.5),
        m.setRGB(0.55, 0.17, 0.02).multiplyScalar(et * (0.8 + ft() * 0.3))
      );
      let j = e * M.r * 2.2 * et;
      for (let K = 0; K < j * 0.5 || ft() < j * 0.5 - K; K++) {
        let Q = ft() * Ns,
          ot = Math.sqrt(ft()) * M.r * 0.9,
          tt = 4.5 + ft() * 4;
        if (
          (this.blasts.tongue(
            M.x + Math.cos(Q) * ot,
            Y,
            M.z + Math.sin(Q) * ot,
            tt,
            0.55 + ft() * 0.45,
            Y - tt,
            { a: et }
          ),
          K > j)
        )
          break;
      }
      ft() < e * 5 &&
        this.puff(
          M.x + (ft() - 0.5) * M.r,
          Y + 3,
          M.z + (ft() - 0.5) * M.r,
          3,
          8,
          2,
          0.2,
          0.4,
          1,
          5,
          0
        );
    }
    let S = 0;
    for (let M of this.embers) {
      if (((M.t += e), M.t >= M.dur || ((this.embers[S++] = M), M.t < 0 || !u(M.x, M.z, 4))))
        continue;
      let et = n.at(M.x, M.z),
        Y = 1 - M.t / M.dur;
      (this.light.push(M.x, et + 0.8, M.z, 3.4 + ft(), 1.5 * Y, 0.5 * Y, 0.08),
        ft() < e * 9 * Y &&
          this.flame(
            M.x + (ft() - 0.5),
            et + 0.8,
            M.z + (ft() - 0.5),
            0.8,
            2.2 * Y + 0.6,
            0.5,
            [2.6, 0.9, 0.14],
            0,
            4,
            0
          ),
        ft() < e * 1.6 && this.puff(M.x, et + 2, M.z, 1.4, 6, 2.6, 0.18, 0.45, 1.2, 4.5, 0));
    }
    this.embers.length = S;
    let E = new nt(0, 0, 1),
      V = new nt();
    for (let M of this.fx) {
      M.t += e;
      let et = Math.min(1, M.t / M.life),
        Y = 1 - et;
      if ((m.copy(M.color).multiplyScalar(Y), M.k === 1))
        this.streak(M.a, M.b, M.w * (1 - et * 0.5), m, h, d, p, f, E, V);
      else {
        let j = M.r0 + (M.r1 - M.r0) * (1 - Y * Y);
        this.rings.push(h.compose(d.set(M.x, M.y, M.z), p.identity(), f.set(j, 1, j)), m);
      }
    }
    ((this.fx = this.fx.filter((M) => M.t < M.life)),
      my(this, t, e, u),
      this.props.update(this, e, this.time, u),
      this.sites.update(this, e, this.time, u),
      this.debris.update(e, n),
      this.magma.update(n, e),
      this.blasts.update(e, u),
      this.glow.setWarp(tr ? [] : this.blasts.distortions(), this.w, this.h));
    for (let M of [this.fire, this.smoke, this.light, this.flare]) (M.update(e), M.flush());
    for (let M of Object.values(this.rig)) M.flush();
    for (let M of Object.values(this.imp)) M.flush();
    for (let M of [this.streaks, this.rings, this.halos, this.shadows]) M.flush();
    (this.fog.update(t, e),
      !this.skip &&
        (this.useGlow
          ? this.glow.render(this.scene, i, this.flash, this.outline)
          : (this.renderer.setRenderTarget(null),
            this.renderer.render(this.scene, i),
            this.fog.render(this.renderer, null, this, t))));
  }
  streak(t, e, n, i, r, o, a, c, l, u) {
    u.set(e[0] - t[0], e[1] - t[1], e[2] - t[2]);
    let h = u.length() || 0.001;
    this.streaks.push(
      r.compose(
        o.set((t[0] + e[0]) / 2, (t[1] + e[1]) / 2, (t[2] + e[2]) / 2),
        a.setFromUnitVectors(l, u.divideScalar(h)),
        c.set(n, n, h)
      ),
      i
    );
  }
  drawShells(t, e, n) {
    let i = t.terrain,
      r = new Kt(),
      o = new an(),
      a = new nt(),
      c = new nt(),
      l = new Lt(),
      u = new nt(0, 0, 1),
      h = new nt(),
      p = (d, f, x, g, m, y) => this.streak(d, f, x, l.setRGB(g, m, y), r, a, o, c, u, h);
    for (let d of t.shells) {
      let f = i.at(d.sx, d.sz),
        x =
          i.at(d.tx, d.tz) +
          (d.ty || (d.kind === "arty" || d.kind === "strike" || d.kind === "rocket" ? 0.5 : 2));
      if (d.lift === void 0 && ((d.lift = d.arc), d.arc > 1))
        for (let k = 0.08; k < 0.95; k += 0.06) {
          let _ =
            (i.at(d.sx + (d.tx - d.sx) * k, d.sz + (d.tz - d.sz) * k) +
              4 -
              ((d.sy + f) * (1 - k) + x * k)) /
            (4 * k * (1 - k));
          _ > d.lift && (d.lift = Math.min(_, d.arc + 40));
        }
      let g = (k) => [
          d.sx + (d.tx - d.sx) * k,
          (d.sy + f) * (1 - k) + x * k + d.lift * 4 * k * (1 - k),
          d.sz + (d.tz - d.sz) * k,
        ],
        m = Math.min(1, d.t / d.T),
        y = g(m),
        b = (k) => g(Math.max(0, m - k / Math.max(1, Math.hypot(d.tx - d.sx, d.tz - d.sz))));
      if (
        ((d.kind === "arty" || d.kind === "strike") &&
          this.rings.push(
            r.compose(
              a.set(d.tx, i.at(d.tx, d.tz) + 0.5, d.tz),
              o.identity(),
              c.set(d.splash * (1.25 - m * 0.25), 1, d.splash * (1.25 - m * 0.25))
            ),
            l.setRGB(0.5, 0.12, 0.05).multiplyScalar(0.5 + m)
          ),
        !n(y[0], y[2], 30))
      )
        continue;
      let w = e > 0;
      if (
        (d.ammo === "hat_nhan" &&
          (this.light.push(y[0], y[1], y[2], d.kind === "arty" ? 16 : 7, 1, 4, 0.6),
          this.flare.push(
            y[0],
            y[1],
            y[2],
            d.kind === "arty" ? 11 : 5,
            1.6,
            5,
            0.9,
            1,
            this.time * 6
          )),
        d.ammo === "chay" &&
          w &&
          ft() < 0.7 &&
          this.flame(y[0], y[1], y[2], d.kind === "arty" ? 4 : 2, 1, 0.35, [3.4, 1.2, 0.1]),
        d.kind === "arty")
      )
        (p(b(11), y, 1.5, 3, 1.3, 0.3),
          p(b(5), y, 0.8, 5, 4, 2),
          this.light.push(y[0], y[1], y[2], 9, 2.6, 1.1, 0.25),
          this.flare.push(y[0], y[1], y[2], 7, 4, 3, 1.6, 1, this.time * 9),
          w &&
            (this.flame(y[0], y[1], y[2], 2.4, 0.8, 0.25),
            this.puff(y[0], y[1], y[2], 1.6, 5, 1.1, 0.5, 0.45, 0, 1.5, 0)));
      else if (d.kind === "strike")
        (p(b(34), y, 2.2, 3.4, 1.2, 0.2),
          p(b(14), y, 0.9, 6, 4.5, 2),
          this.light.push(y[0], y[1], y[2], 12, 3, 1.2, 0.3),
          this.flare.push(y[0], y[1], y[2], 10, 5, 3.4, 1.6, 1, 0),
          w && this.puff(y[0], y[1], y[2], 2.5, 6, 0.8, 0.55, 0.5));
      else if (d.kind === "rocket" || d.kind === "mini") {
        let k = d.kind === "rocket" ? 1 : 0.7;
        (p(b(3.2 * k), y, 0.7 * k, 0.7, 0.75, 0.9),
          this.flare.push(...b(3.6 * k), 4.5 * k, 5, 2.4, 0.6, 1, ft() * 6),
          this.light.push(...b(3.6 * k), 3.6 * k, 3, 1.2, 0.2),
          w &&
            ft() < 0.8 &&
            this.puff(...b(4 * k), 1.1 * k, 3.4 * k, 0.8 + ft() * 0.5, 0.62, 0.5, 0, 1, 0));
      } else
        d.kind === "tank"
          ? (p(b(9), y, 0.9, 0.5, 1.8, 3.6),
            p(b(5), y, 0.42, 4, 5, 6),
            this.light.push(y[0], y[1], y[2], 5, 1, 2.6, 4))
          : d.kind === "plasma"
            ? (p(b(7), y, 0.7, 0.6, 1.6, 4),
              this.light.push(y[0], y[1], y[2], 6.5, 0.8, 2.4, 5),
              this.flare.push(y[0], y[1], y[2], 5, 2, 4, 5, 1, this.time * 12),
              w && this.flame(y[0], y[1], y[2], 2, 0.6, 0.2, [0.5, 1.4, 3.4]))
            : (this.light.push(y[0], y[1], y[2], 5, 3.4, 0.5, 2.4),
              this.flare.push(y[0], y[1], y[2], 2.6, 5, 2, 4, 1, this.time * 7),
              w && this.flame(y[0], y[1], y[2], 1.8, 0.5, 0.3, [2, 0.25, 1.4]));
    }
  }
};
