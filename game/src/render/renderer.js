/**
 * BỘ DỰNG HÌNH CHÍNH (Gf): renderer WebGL, cảnh, camera, sương mù, hiệu ứng, chuyển tọa độ màn hình.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Gf = class {
  constructor(t, e) {
    let n = (this.renderer = new Xa({
      canvas: t,
      /* cảnh được khử răng cưa trong ảnh riêng (Nf.scene, 4 mẫu) rồi mới chép ra đây, khử thêm lần nữa ở khung canvas chỉ tốn bộ nhớ và băng thông */
      antialias: !1,
      powerPreference: "high-performance",
    }));
    ((n.toneMapping = ws), n.setClearColor(460816));
    /* không đọc nhật ký biên dịch shader mỗi lần (đọc là chặn luồng chờ GPU biên dịch xong): bớt giật khi hiệu ứng mới xuất hiện */
    n.debug.checkShaderErrors = !1;
    let i = (this.scene = new Ni());
    ((this.camera = this.camO = new Ui(-1, 1, 1, -1, 1, 900)),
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
    {
      /* cảnh trí (vòm, cột, xác tàu): góc phối cảnh có nắng trung tính nên phần sơn xanh tím ngả về xám đá; mảng cam, đỏ, phát sáng giữ nguyên */
      let h = this.matSite.onBeforeCompile,
        k = (this.siteXam = { value: 0 });
      this.matSite.onBeforeCompile = (p) => {
        h(p);
        p.uniforms.xam = k;
        p.fragmentShader = "uniform float xam;\n" + p.fragmentShader.replace(
          "#include <color_fragment>",
          "#include <color_fragment>\n { vec3 q = diffuseColor.rgb; float l = dot(q, vec3(0.33, 0.5, 0.17)); diffuseColor.rgb = mix(q, l * vec3(1.42, 1.32, 1.2), xam * smoothstep(0.0, 0.25, (q.b - max(q.r, q.g * 0.96)) / max(0.02, q.b)) * smoothstep(-0.12, 0.0, (q.g - q.r) / max(0.02, q.b))); }"
        );
      };
      this.matSite.customProgramCacheKey = () => "unit-site";
    }
    let c = this.kit.models;
    this.baked = {};
    for (let h of Object.keys(c)) ((this.baked[h] = Um(c[h]())), (this.baked[h].key = h), GN[h] && gnBake(this.baked[h], GN[h]));
    lmThemMau(this.baked);
    sqhThemMau(this.baked);
    xeThemMau(this.baked);
    this.rig = {};
    for (let h of Object.keys(this.baked))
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
    /* lượt vẽ viền: một cảnh riêng chỉ chứa lưới viền (công trình xanh, quái hồng, quái dạng ảnh hồng), không phải duyệt lại cả cảnh chính */
    let mk = (this.maskScene = new Ni()),
      red = [0.72, 0.03, 0.34];
    mk.matrixAutoUpdate = mk.matrixWorldAutoUpdate = !1;
    for (let [h, p] of Object.entries(this.rig))
      Nt[h]
        ? this.imp[h]
          ? p.buildMask(mk, red, 1, 0.6, 1500, 1 / 0, 10)
          : p.buildMask(mk, red, 1, 0.6, 6e3, 1.2, 16)
        : ee[h] || h === "tuong" || h === "tuong_tru" || h === "thung_xe" || h === "titan_tay" || h === "titan_cau" || p.buildMask(mk, [0.03, 0.5, 0.78], 0, 0, 0, 0, 0, h === "nha_titan" ? yardMask() : null);
    for (let h of Object.values(this.imp)) {
      let p = h.mesh.material,
        d = new Jt(
          h.mesh.geometry,
          new Je({
            uniforms: p.uniforms,
            vertexShader: p.vertexShader,
            fragmentShader:
              "uniform sampler2D atlas; varying vec2 vUv; void main(){ if (texture2D(atlas, vUv).a < 0.45) discard; gl_FragColor = vec4(0.72, 0.03, 0.34, 1.0); }",
          })
        );
      d.frustumCulled = d.matrixAutoUpdate = d.matrixWorldAutoUpdate = !1;
      d.renderOrder = 2;
      mk.add(d);
    }
    ((this.outline = [mk]),
      this.buildFx(),
      cy(this),
      (this.noise = My()),
      (this.ground = null),
      (this.fog = null),
      (this.blasts = new If(this, this.noise, new nt(-CDx * $e, Oi, -CDz * $e))),
      (this.game = null),
      (this.shake = 0),
      (this.flash = 0),
      (this.time = 0),
      (this.budget = QUAI_3D),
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
        this.ground.groupSong && this.scene.remove(this.ground.groupSong),
        this.nen && (this.nen.q && this.scene.remove(this.nen.q), this.nenBo()),
        this.ground.dispose(),
        (this.hazeLevel = this.fog.level),
        this.scene.remove(this.fog.to),
        this.fog.dispose()),
      (this.data = t),
      (this.ground = null),
      (this.fog = null),
      (this.game = null));
  }
  buildScenery(t) {
    if (this.scenery) {
      /* dọn cảnh trận trước: bỏ cả lưới của từng lô đá, xác tàu; vật liệu và lưới đá dùng chung thì giữ lại (khỏi biên dịch lại, không rò bộ nhớ) */
      let keep = new Set([this.rockMat, this.matDef, this.matSite, this.rockGeo, this.padGeo]);
      this.scene.remove(this.sceneView, this.props.group);
      for (let q of [this.scenery, this.props.group])
        q.traverse((m) => {
          if (!m.isMesh) return;
          m.isInstancedMesh && m.dispose();
          keep.has(m.geometry) || m.geometry.dispose();
          keep.has(m.material) || (m.material.uniforms?.mask?.value.dispose(), m.material.dispose());
        });
    }
    let e = (this.scenery = new te());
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
    /* Siêu Căn Cứ: một bệ đáp duy nhất, đứng yên cả trận; mạch quặng quanh bệ do units/miner-render.js vẽ */
    if (t.sup) {
      let G = (this.padGeo ||= Um({ root: this.kit.basePad(), clips: {}, reset: () => {}, apply: () => {}, scale: 1 }).geos[0]);
      for (let m of t.points) {
        let q = new Jt(G, this.matDef);
        q.position.set(m.x, t.terrain.at(m.x, m.z), m.z);
        q.scale.setScalar(kn / 18);
        e.add(q);
      }
    }
    ((t.sup ? [] : n.points || n.bases).forEach((m, y) => {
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
        datMoi(t.data) &&
        window.__MAPD &&
        window.__MAPD.ready
      )),
      (this.sites = Ty(t, this.kit, Um, this.matSite)),
      e.add(this.sites.group));
    this.stillInit();
  }
  /* cảnh trí đứng yên: ma trận tính một lần; mỗi khung chỉ gắn vào cảnh những vật nằm trong khung nhìn (xem stillView) */
  stillInit() {
    let e = this.scenery,
      P = this.props.group,
      v = (this.sceneView = new te()),
      L = (this.still = []),
      s = new ti();
    e.updateMatrixWorld(!0);
    v.matrixAutoUpdate = v.matrixWorldAutoUpdate = !1;
    for (let m of [...e.children, ...this.sites.group.children]) {
      if (!m.isMesh) continue;
      m.isInstancedMesh ? m.boundingSphere || m.computeBoundingSphere() : m.geometry.boundingSphere || m.geometry.computeBoundingSphere();
      s.copy(m.isInstancedMesh ? m.boundingSphere : m.geometry.boundingSphere).applyMatrix4(m.matrixWorld);
      m.frustumCulled = !1;
      L.push({ m, x: s.center.x, y: s.center.y, z: s.center.z, r: s.radius });
    }
    this.scene.add(v);
    /* cây, nước, dung nham của sân tập nhỏ: có chuyển động nên để nguyên cách cũ; bản đồ lớn không dùng tới */
    P.visible && this.scene.add(P);
    this.ground.group.updateMatrixWorld(!0);
    datMoi(this.data) && (this.ground.group.matrixWorldAutoUpdate = !1);
    this.ground.groupSong && (this.ground.groupSong.matrixWorldAutoUpdate = !1);
  }
  buildFx() {
    let t = this.scene,
      e = (this.tex = by()),
      n = new nt(-CDx * $e, Oi, -CDz * $e),
      i = (u) => new Qe({ transparent: !0, blending: Fn, depthWrite: !1, ...u });
    ((this.fire = new ea(t, e.fire, Fn, 1600, n, 6)),
      (this.smoke = new ea(t, e.smoke, qi, 1100, n, 5)),
      (this.light = new ea(t, e.soft, Fn, 2600, n, 7)),
      (this.flare = new ea(t, e.flare, Fn, 300, n, 8)));
    for (let u of [this.fire, this.smoke, this.light, this.flare])
      u.mesh.material.vertexShader = u.mesh.material.vertexShader.replace(
        "vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) * p.y, 1.0)",
        "vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) * p.y + vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) * iPar.x * 0.5, 1.0)"
      );
    this.streaks = new mc(t, new Wn(1, 1, 1), i(), 1400, 6);
    let r = new $s(0.86, 1, 64);
    (r.rotateX(-Math.PI / 2), (this.rings = new mc(t, r, i({ side: vn }), 260, 3)));
    let o = new bi(2, 2);
    (o.rotateX(-Math.PI / 2), (this.halos = new mc(t, o, i({ map: e.soft }), 2600, 2)));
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
    this.mnRig && ((this.mnRig.dead = []), this.mnRig.st.clear());
    ((this.game = t),
      (this.fx = []),
      (this.corpses = []),
      (this.gtLinh = []),
      (this.shake = 0),
      (this.flash = 0),
      hy(this));
    /* trận mới: bỏ bảng ảnh chụp của những loài trận trước, loài nào xuất hiện thì chụp lại */
    this.impQ = null;
    for (let e of Object.values(this.imp)) e.drop();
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
        this.ground.groupSong && this.scene.add(this.ground.groupSong),
        (this.fog = new Bf(this.data, t.map, this.noise, $e, Oi)),
        this.hazeLevel !== void 0 && (this.fog.level = this.hazeLevel),
        this.scene.add(this.fog.to)),
      this.ground.reset(t.terrain, t.map),
      this.nenBo(),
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
  /* toScreen, toGround, viewQuad, bounds, stillView, sees, camPlace: xem render/camera-rig.js */
  heightAt(t, e) {
    return this.game ? this.game.terrain.at(t, e) : 0;
  }
  icon(t, e = 112, n = !1, cv = !1) {
    if (t === "sm") return this.smIcon(e, cv);
    if (t === "praetor" && PRA) return this.prIcon(e, cv);
    if (SQH_M[t]) return this.sqhIcon(t, e, cv);
    if (t === "inferno" && INFA) return this.infIcon(e, cv);
    if (t === "atlas" && ATLA) return this.atIcon(e, cv);
    if (t === "tho_mo" && MNA) return this.mnIcon(e, cv);
    if (t === "titan") return TTA ? this.ttIcon(e, cv) : ttIconWait(e, cv);
    if (t === "titan36") return T6M ? this.t6Icon(e, cv) : ttIconWait(e, cv, "T-36");
    let i = this.renderer,
      r = this.baked[t],
      o = new Ni();
    o.environment = this.env;
    for (let Y of this.lights) o.add(Y.clone());
    let a = new jh(o, r, 1, r.art || (Nt[t] ? this.matMon : this.matDef), this.matGlass),
      c = r.scale,
      l = XS[t] ?? 0.75,
      u = new Kt().makeRotationY(l).scale(new nt(c, c, c));
    (a.push(u, "idle", 0), a.flush(0));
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
    a.dispose();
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
    if ((k.putImageData(_, 0, 0), !n)) return cv ? w : w.toDataURL("image/png");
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
      (et.filter = r.hai ? "brightness(1.16) contrast(1.05)" : "brightness(1.45) contrast(1.05)"),
      et.drawImage(w, (v + S - V) / 2, (R + E - V) / 2, V, V, 0, 0, e, e),
      (cv ? M : M.toDataURL("image/png"))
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
      (o.position.set(h, a.at(h, p) + vucHinh(h, p) + d * 0.3, p),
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
    if (!this.game || gy(this, t) || tgEv(this, t) || this.gtEv(t)) return;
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
        this.gtBan(t, !1);
        break;
      }
      /* súng lục của sĩ quan (V58): một phát, đanh hơn súng trường; Sĩ Quan SM dùng súng nặng */
      case "sungluc": {
        this.sqBan(t);
        break;
      }
      case "snipe": {
        let l = lmDiem(this, LM_NONG.ban_tia, t.x, t.z, Math.atan2(t.tx - t.x, t.tz - t.z)),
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
        /* một súng quay nòng: hai viên nối nhau từ cùng một miệng nòng */
        this.gtBan(t, !0);
        break;
      }
      case "plasma": {
        let [a, l, c] = lmDiem(this, LM_NONG.ong_phong, t.x, t.z, t.aim);
        (this.flash1(a, l, c, 8, [1.4, 3, 5], 0.14),
          this.sparks(a, l, c, 10, 14, [1, 3, 5], 0.8, 0.35));
        /* luồng phụt sau ống */
        let [u, p, h] = lmDiem(this, LM_NONG.dui, t.x, t.z, t.aim);
        (this.puff(u, p, h, 2, 6, 0.9, 0.45, 0.6), this.flame(u, p, h, 2, 5, 0.2, [0.6, 1.8, 3]));
        break;
      }
      case "tankfire": {
        let [u, c, h] = xeDiem(this, "xe_tang", t.x, t.z, t.aim);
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
        (this.dustRing(t.x, t.z, 7, 10), this.jolt(t.x, t.z, 0.5));
        break;
      }
      case "cannon": {
        let [c, a, l] = xeDiem(this, "phao", t.x, t.z, t.aim),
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
        let [x, a, z] = ddDiem(this, "ten_lua", t.x, t.z, 0, t.x, t.z, xeDo("ten_lua")[1]);
        this.flash1(x, a, z, 9, [4, 2, 0.6], 0.12);
        for (let c = 0; c < 5; c++)
          this.puff(x + (ft() - 0.5) * 5, a, z + (ft() - 0.5) * 5, 2, 6, 1, 0.5, 0.55);
        break;
      }
      case "rocket": {
        /* luồng phụt ở miệng sau, chớp lửa ở miệng trước giàn phóng */
        let [a, l, c] = xeDiem(this, "ten_lua", t.x, t.z, t.aim, 0, "sau"),
          N = xeDiem(this, "ten_lua", t.x, t.z, t.aim);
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
        (this.flash1(...N, 7, [5, 2.6, 0.8], 0.1), this.flame(...N, 2, 6, 0.25));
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
        let a = t.unit ? lmDiem(this, LM_NONG.cong_binh, t.x, t.z, Math.atan2(t.tx - t.x, t.tz - t.z)) : [t.x, e(t.x, t.z) + 6.6 * i, t.z],
          c = [t.tx, e(t.tx, t.tz) + 4, t.tz];
        (this.beam(a, c, 0.22, 0.4, 4259760, 1.3), this.sparks(...c, 5, 6, [1, 4, 2.4], 0.8, 0.6));
        break;
      }
      case "cat": {
        /* tia đèn cắt của Thợ Sửa bắn quái: cam nóng, khác tia vá màu xanh */
        let a = lmDiem(this, LM_NONG.cong_binh, t.x, t.z, Math.atan2(t.tx - t.x, t.tz - t.z)),
          c = [t.tx, e(t.tx, t.tz) + 2 + (t.ty || 0), t.tz];
        (this.beam(a, c, 0.3, 0.12, 16748605, 2.6), this.beam(a, c, 0.1, 0.16, 16777215, 3));
        (this.flash1(...a, 3.4, [5, 2.7, 0.9], 0.08), this.sparks(...c, 7, 15, [5, 2.6, 0.8], 0.8, 0.35));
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
          /* hai vòi: mỗi lưỡi lửa ra từ một miệng */
          V = [0, 1].map((q) => xeDiem(this, "phun_lua", t.x, t.z, t.aim, q)),
          [u, p, h] = V[0],
          l = xeDo("phun_lua")[2],
          doc = (p - xeDiem(this, "phun_lua", t.x, t.z, t.aim, 0, "nong", -l)[1]) / l, // lửa đi theo mặt dốc
          d = a - 12;
        for (let f = 0; f < 8; f++) {
          [u, p, h] = V[f & 1];
          let x = t.aim + ((f + ft()) / 8 - 0.5) * c * 1.2,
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
            (ft() - 0.5) * 5 + doc * g,
            Math.cos(x) * g
          );
        }
        for (let f = 0; f < 28; f++) {
          [u, p, h] = V[f & 1];
          let x = Math.sqrt((f + ft()) / 28),
            g = t.aim + ((((f * 11) % 28) + ft()) / 28 - 0.5) * c * 1.85,
            m = x * d * 0.9,
            y = 4 + x * 8,
            b = 12 + ft() * 24;
          this.flame(
            u + Math.sin(g) * m,
            p - x * 3.6 + doc * m,
            h + Math.cos(g) * m,
            y,
            y * 1.7,
            0.3 + ft() * 0.22,
            x < 0.4 ? [2.6, 1.25, 0.26] : x < 0.75 ? [2.1, 0.7, 0.08] : [1.5, 0.36, 0.05],
            Math.sin(g) * b,
            1 + ft() * 6 + doc * b,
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
        let c = [t.tx + (ft() - 0.5) * 2, e(t.tx, t.tz) + 2 + (t.ty || 0), t.tz + (ft() - 0.5) * 2];
        for (let l of [0, 1]) {
          let p = xeDiem(this, "phong_khong", t.x, t.z, t.aim, l);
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
      case "tia":
        this.tiaMo(t);
        break;
      case "tiano":
        this.tiaCham(t);
        break;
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
          (t.ammo === "hat_nhan"
            ? this.nuke(t.x, t.z, t.r)
            : t.lite && !ttBoomOk(this, t.x, t.z)
              ? (this.ring(t.x, t.z, 1, t.r * 1.2, 0.25, 10149119, 0.45), ft() < 0.3 && this.puff(t.x, this.heightAt(t.x, t.z) + 1, t.z, 2, 6, 0.8, 0.4, 0.55))
              : this.explode(t.x, t.z, t.r, t.kind),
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
      case "level":
        this.deformed(t.x, t.z, t.r);
        break;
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
      case "mineset":
      case "minelost": {
        let a = t.k !== "minelost";
        (this.ring(t.x, t.z, 6, 24, 0.8, a ? 4249855 : 16728160, 1.6),
          this.ring(t.x, t.z, 4, 17, 0.6, a ? 8454096 : 16744512, 1.2),
          this.flash1(t.x, e(t.x, t.z) + 15, t.z, 16, a ? [1.4, 3.6, 5] : [5, 1.2, 1], 0.3));
        t.k === "mineset" && this.dustRing(t.x, t.z, 9, 12, 0.36);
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
        this.gtXac(t);
        break;
      }
      case "down": {
        /* máy bay: phát Crash, rơi xuống rồi mới nổ (vẽ trong vòng quân) */
        if (ee[t.type]?.aircraft) {
          (this.acWrecks || (this.acWrecks = [])).push({ ...t, t: 0 });
          break;
        }
        /* thợ mỏ: gục ngã theo clip Death, không nổ */
        if (t.type === "tho_mo" && this.mnFall(t)) break;
        /* lính: ngã xuống, nằm lại (giao-tranh.js); chỉ xe và siêu chiến binh mới nổ */
        if (SQH_M[t.type]) {
          this.sqhNgaMoi(t);
          break;
        }
        if (GT_CFG.danh[t.type] && this.gtNga(t)) break;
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
    if (n.size && this.ground.vatDoi) for (let r of n) for (let q of this.still) q.m === r && this.ground.vatDoi(q.x, q.z, q.r);
  }
  /* chụp dần bảng ảnh của những loài đang có trong trận, mỗi khung một hàng, mỗi lúc một loài */
  impStep(g) {
    if (this.impQ && !this.impQ.ok) return this.impQ.bake(this.env, 1);
    this.impQ = null;
    if (this.frame % 10) return;
    for (const M of g.mons) {
      const I = this.imp[M.type];
      if (I && !I.ok && M.hp > 0) return void (this.impQ = I);
    }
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
      ((Math.round((ang - this.lookYaw(M.x, M.z)) / (Ns / 16)) % 16) + 16) % 16,
      att ? 8 + Math.min(3, Math.floor(q * 4)) : Math.min(7, Math.floor(q * 8))
    );
  }
  pickLOD(t, e) {
    let n = [];
    for (let r of t) r.x > e[0] && r.x < e[1] && r.z > e[2] && r.z < e[3] && this.sees(r.x, (r.alt || 0) + 14, r.z, 28 + (Nt[r.type].big ? 90 : r.r)) && n.push(r);
    let i =
      this.lodMode === "all" ? 1e9 : this.lodMode === "none" || this.zoom < 3.7 ? 0 : this.budget;
    if (i >= 1e9) {
      for (let r of n) r.hi = !0;
    } else if (i === 0) {
      for (let r of n) r.hi = !1;
    } else {
      const cand = n.filter((r) => this.imp[r.type] && !Nt[r.type].big),
        W = (r) => this.baked[r.type]?.trisV || this.baked[r.type]?.tris || 8e3,
        /* phóng gần thì ảnh chụp sẵn nhòe hơn 3D thấy rõ: không giới hạn theo số tam giác, đủ QUAI_3D con. Ở xa hai thứ nhìn như nhau */
        tb = !HINH_NHE && this.zoom >= 6.5 ? 1 / 0 : i * (this.triPerSlot || 8e3);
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
    if (t.mlT > 0) return ["danh", Math.min(1, (e.time - t.mlA) / GT_CFG.vung)];
    let mov = t.state === "move" || t.walking > 0;
    if (t.type === "ban_tia" || t.type === "ong_phong") {
      const length = 0.5;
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
                    1 - t.fire / ({ xa_thu: 0.12, phong_khong: 0.15 }[t.type] || 0.5),
                  ]
                : ["idle", t.anim];
  }
  monClip(t) {
    let e = Nt[t.type];
    /* quái bay GLB: đòn theo đồng hồ của đòn, bay = Fly, đứng = Hover */
    if (e.fa)
      return t.fz
        ? ["attack", Math.min(0.999, t.fz.t / e.fa.dur)]
        : Math.abs(t.vx) + Math.abs(t.vz) > 0.6
          ? ["walk", t.anim]
          : ["idle", this.time * 0.5 + t.id * 0.13];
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
    this.frame % 30 === 1 && bigNeed(t, performance.now() / 1e3);
    this.impStep(t);
    camYawSet(camYawFor(this.zoom));
    GOC.on && (this.zoom = Math.min(this.zoom, camZoomMax()));
    let n = t.terrain;
    tr && (this.shake = this.flash = 0);
    let a = (ft() - 0.5) * this.shake * 2.4,
      c = (ft() - 0.5) * this.shake * 2.4;
    ((this.shake = Math.max(0, this.shake - e * (2 + this.shake * 2.4))), (this.flash = Math.max(0, this.flash - e * 2.6)));
    /* mảnh đất, khối đá, vật đứng yên: chọn theo chỗ nhìn của lớp nền đang vẽ (nen-tinh.js); vẽ thẳng thì theo camera lúc này */
    let nn = this.skip ? null : this.nenXep();
    this.nenNhin(nn || { x: this.cx, z: this.cz, zoom: this.zoom, yaw: CAM_YAW }, function () {
      this.stillView();
      let q = this.camInfo(),
        b = this.bounds();
      nn && (nn.hop = this.sunHop(nn.le));
      this.ground.di = !!nn && this.nen.di;
      this.ground.ensure(b[0] - 20, b[1] + 20, b[2] - 20, b[3] + 20, this.renderer, this.zoom * this.renderer.getPixelRatio(), q);
    });
    this.camPlace(a, c);
    /* nhóm đang ẩn (Titan, siêu chiến binh ngoài khung hình) thì không tính ma trận cho cả nghìn nút con */
    for (let q of this.scene.children) q.type === "Group" && q !== this.sceneView && q !== this.ground.group && q !== this.ground.groupSong && (q.matrixWorldAutoUpdate = q.visible);
    /* số điểm ảnh trên một ô ở mép dưới màn hình (chỗ gần máy quay nhất): mô hình rút gọn phải khít mắt cả ở đó */
    let gan = this.camInfo(),
      xaD = this.camD();
    LOD_PX = this.zoom * this.ratio * (xaD ? xaD / Math.max(xaD * 0.3, xaD - gan.b * Oi) : 1);
    let l = this.bounds(),
      /* Y: vật to thì nới thêm. Khung bao loại nhanh, sau đó xét đúng khung nhìn (chéo, phối cảnh) */
      u = (M, et, Y = 0) => M > l[0] - Y && M < l[1] + Y && et > l[2] - Y && et < l[3] + Y && this.sees(M, n.at(M, et) + 14, et, Y + 30);
    let h = new Kt(),
      p = new an(),
      d = new nt(),
      f = new nt(),
      x = new nt(0, 1, 0),
      g = new Kt(),
      m = new Lt(),
      /* D: độ nghiêng theo mặt dốc (dung-doc.js) */
      y = (M, et, Y, j, K, D) => h.compose(d.set(M, et + (D ? D.u : 0), Y), D ? ddQuay(D, j, p) : p.setFromAxisAngle(x, j), f.setScalar(K)),
      /* quầng, bóng tròn dưới chân nằm theo mặt đất */
      b = (M, et, Y, j, D) => (
        D ? p.setFromUnitVectors(x, f.set(-D.gx, 1, -D.gz).normalize()) : p.identity(),
        h.compose(d.set(M, j ?? n.at(M, et) + 0.3, et), p, f.set(Y, 1, Y))
      ),
      w = this.pickLOD(t.needSight ? t.mons.filter((M) => M.seen || M.known) : t.mons, l),
      k = 0,
      _ = 0;
    for (let M of w) {
      if (M.under) continue;
      let et = Nt[M.type].big,
        Y = this.rig[M.type],
        j = n.at(M.x, M.z),
        K = j + (M.alt || 0),
        gan = (M.hi || et || !this.imp[M.type]?.ok) && (Y.n < Y.cap || !this.imp[M.type]) /* loài không có ảnh chụp sẵn thì lô tự nới, không để con nào vô hình */,
        D = gan ? ddCon(this, M, M.yaw, e) : null;
      if (
        (this.shadows.push(b(M.x, M.z, M.r * (M.r > 8 ? 1.15 : 1.35))),
        this.halos.push(
          b(M.x, M.z, Math.min(M.r, 13) * 1.6, j + 0.34, D),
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
        gan)
      ) {
        k++;
        let [Q, ot] = this.monClip(M),
          flow = hiveStep(M, Q, ot, this.time, t.time),
          H = y(M.x, K, M.z, flow?.angle ?? M.yaw, this.baked[M.type].scale, D),
          nga = et ? 0 : gtGiat(M, t.time);
        /* vừa trúng đạn: con nhỏ giật ngửa ra sau (giao-tranh.js) */
        nga && H.multiply(kr.makeRotationX(-nga));
        Y.push(
          H,
          flow?.kind ?? Q,
          flow?.phase ?? ot,
          null,
          null,
          flow
        );
      } else this.imp[M.type]?.ok && (_++, this.impPush(M, K, t.time), this.sunAdd(M.x, K, M.z, M.r));
    }
    this.gtVe(t, e, n, u);
    for (let M of this.corpses) {
      if (M.dich !== void 0) continue;
      M.t += e;
      /* quái bay GLB: phát Death 1,2 giây, rơi từ độ cao bay xuống đất rồi xóa */
      if (Nt[M.type]?.fa) {
        let k = Math.min(1, M.t / 1.2);
        u(M.x, M.z) &&
          this.rig[M.type].n < this.rig[M.type].cap &&
          this.rig[M.type].push(y(M.x, n.at(M.x, M.z) + vucHinh(M.x, M.z) * k * k + Math.max(0, (M.alt || 0) * (1 - k * k)) + 1, M.z, M.yaw, this.baked[M.type].scale), "die", k);
        continue;
      }
      let et = M.t / 0.55;
      u(M.x, M.z) &&
        this.rig[M.type].n < this.rig[M.type].cap &&
        (y(
          M.x,
          n.at(M.x, M.z) + vucHinh(M.x, M.z) * et + Math.max(0, (M.alt || 0) * (1 - et * 1.6)) - et * 0.8,
          M.z,
          M.yaw,
          this.baked[M.type].scale,
          ddCon(this, M, M.yaw, e)
        ),
        h
          .multiply(kr.makeRotationZ(et * 1.1))
          .multiply(kr.makeScale(1 + et * 0.25, Math.max(0.05, 1 - et), 1 + et * 0.25)),
        this.rig[M.type].push(h, "idle", 0));
    }
    ((this.corpses = this.corpses.filter((M) => M.dich !== void 0 || M.t < (Nt[M.type]?.fa ? 1.2 : 0.55))),
      (this.stats.hi = k),
      (this.stats.lo = _),
      (this.boarding = new Map(t.stored.flatMap((M) => (!M.sealed && M.us ? M.us.map((d) => [d, M.t]) : [])))));
    this.tgDraw(t, e, n, u);
    for (let M of t.defs) {
      /* đang trong Lô Cốt (units/bunker.js) */
      if (M.lc) continue;
      if (M.type === "titan") {
        u(M.x, M.z, 70) && this.ttDraw(M, t, e, n);
        continue;
      }
      if (M.type === "titan36") {
        u(M.x, M.z, 45) && this.t6Draw(M, t, e, n);
        continue;
      }
      /* máy bay to và bay cao: chừa rộng quanh khung hình để không biến mất khi thân còn ở trong hình */
      if (!u(M.x, M.z, ee[M.type].aircraft ? acBody(M.type).size * 0.6 + (M.alt || 0) : 8)) continue;
      if (M.type === "atlas" && ATLA) {
        this.atDraw(M, t, e, n);
        continue;
      }
      if (M.type === "tho_mo" && MNA) {
        this.mnDraw(M, t, e, n);
        continue;
      }
      if (M.type === "inferno" && INFA) {
        this.infDraw(M, t, e, n);
        continue;
      }
      if (M.type === "praetor" && PRA) {
        this.prDraw(M, t, e, n);
        continue;
      }
      if (SQH_M[M.type]) {
        this.sqhDraw(M, t, e, n);
        continue;
      }
      if (ee[M.type].aircraft) {
        /* máy bay: độ cao riêng, clip theo trạng thái (đòn, trúng đòn, nghiêng khi rẽ, bay, lơ lửng) */
        let A = AC[M.type],
          bk = M.acBank || 0,
          c =
            M.ac && A
              ? ["attack", Math.min(0.999, M.ac.t / A.dur)]
              : M.hit > 0.05
                ? ["hurt", 1 - M.hit / 0.25]
                : Math.abs(bk) > 0.3
                  ? [bk > 0 ? "bankL" : "bankR", Math.min(0.5, Math.abs(bk) * 0.5)]
                  : M.walking > 0
                    ? ["walk", M.anim || 0]
                    : ["idle", this.time / 2.4 + M.id * 0.13],
          P = M.born !== void 0 ? Ri((t.time - M.born) / 0.35, 0.3, 1) : 1;
        (this.shadows.push(b(M.x, M.z, M.r * 1.6)),
          this.rig[M.type].push(y(M.x, n.at(M.x, M.z) + (M.alt || 0), M.z, M.yaw, this.baked[M.type].scale * P), c[0], c[1]));
        continue;
      }
      let et = this.rig[M.type],
        Y = this.baked[M.type].scale,
        j = n.at(M.x, M.z) + py(this, M, e),
        K = ee[M.type],
        xe = XE.L[M.type],
        yw = xe ? xeHuong(M, e) : M.yaw,
        D = ddCon(this, M, yw, e);
      let [Q, ot] = this.unitClip(M, t);
      if (et.b.gn) {
        /* lính, Pháo Thủ Nặng: dáng đi giáp nặng (giap-nang.js) */
        let P = (M.state === "board" ? Ri(wr - 0.25 - (this.boarding.get(M) || 0), 0.06, 1) : 1) * (M.born !== void 0 ? Ri((t.time - M.born) / 0.35, 0.3, 1) : 1);
        this.gnDraw(M, e, n, P, D, Q, ot);
        M.hit > 0 && ft() < e * 8 && this.sparks(M.x, j + 3, M.z, 3, 12, [4, 1.4, 0.8], 0.7, 0.3);
        continue;
      }
      let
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
          M.state !== "move" || M.type !== "phao_thu"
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
        M.type === "cong_thanh" ? this.ctDraw(M, y(M.x, j, M.z, yw, Y * P, D), N, Q, ot, D, t, e) : et.push(y(M.x, j, M.z, yw, Y * P, D), Q, ot, N, L, null, D),
        xe && xeSau(et, M, yw, this.time),
        M.type === "phao" && this.pbDraw(et, M, y(M.x, j, M.z, yw, Y * P, D), yw, Y * P, n, j - n.at(M.x, M.z)),
        M.xe && this.vtDraw(M, y(M.x, j, M.z, yw, Y * P, D)),
        M.hit > 0 && ft() < e * 8 && this.sparks(M.x, j + 3, M.z, 3, 12, [4, 1.4, 0.8], 0.7, 0.3));
    }
    /* xác máy bay: Crash 2 giây, rơi theo cao độ thật, chạm đất thì nổ */
    if (this.acWrecks && this.acWrecks.length) {
      for (let W of this.acWrecks) {
        W.t += e;
        let k = Math.min(1, W.t / 2),
          gy = n.at(W.x, W.z);
        this.rig[W.type] &&
          this.rig[W.type].n < this.rig[W.type].cap &&
          this.rig[W.type].push(y(W.x, gy + acBody(W.type).hy * 0.5 + Math.max(0, (W.alt || 0) - acBody(W.type).hy * 0.5) * (1 - k * k), W.z, W.yaw, this.baked[W.type].scale), "die", k);
        if (k >= 1 && !W.boom) {
          W.boom = 1;
          this.blasts.boom(W.x, W.z, W.r * 2.2 * AC_SIZE, { power: 1.2, shock: !0 });
          /* thân dài: thêm hai vụ nổ ở mũi và đuôi */
          let L = Math.max(acBody(W.type).hx, acBody(W.type).hz) * 0.6,
            side = acBody(W.type).hx > acBody(W.type).hz ? Math.PI / 2 : 0;
          for (let q of [-1, 1]) this.blasts.later.push({ t: 0.12 + 0.1 * (q + 1), run: () => this.blasts.boom(W.x + Math.sin(W.yaw + side) * L * q, W.z + Math.cos(W.yaw + side) * L * q, W.r * 1.5 * AC_SIZE, { power: 0.9 }) });
          this.scorch.add(this.game.terrain, W.x, W.z, W.r * 2 * AC_SIZE);
          this.chunks_(W.x, W.z, 26, 24, 0.8, [8161694, 4410460, 1514017]);
          this.jolt(W.x, W.z, 0.9);
        }
      }
      this.acWrecks = this.acWrecks.filter((W) => W.t < 2.05);
    }
    this.yardTitan(t, e, n, u);
    (this.ctEnd(t), this.vtEnd(), this.prEnd(), this.sqhNgaVe(e, n, u), sqhXong(), this.infEnd(), this.atEnd(), this.ttEnd(), this.t6End(), this.msDraw(t, e, n, u), this.mnEnd(t, e, n, u));
    for (let M of t.works) {
      if (!u(M.x, M.z, 14)) continue;
      let et = n.at(M.x, M.z),
        Y = this.baked[M.type].scale;
      (this.shadows.push(b(M.x, M.z, M.r * 1.3)),
        this.halos.push(b(M.x, M.z, M.r * 1.35, et + 0.34), m.setRGB(0.008, 0.06, 0.11)));
      let j = t.time - M.spawned,
        K = M.type === "tru" || M.type === "sieu_phao" || M.type === "lo_cot",
        hold = M.door ? M.door[0].o : 0,
        Q = M.type === "nha_linh" && hold > 0 ? "open" : K && M.fire > 0 ? "fire" : "idle",
        yb = et;
      if (
        (y(M.x, yb, M.z, 0, Y),
        BIG_Y[M.type] && h.scale(f.set(1, BIG_Y[M.type], 1)),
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
            ? hold * 0.5
            : Q === "fire"
              ? 1 - M.fire / (M.type === "tru" ? 0.2 : M.type === "lo_cot" ? 0.12 : 1)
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
        LEVEL[M.type] && M.prog >= 1 && M.packing === void 0 && this.yardParts(t, M, yb, e, y, (H, q) => H.scale(f.set(1, q, 1))),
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
            b(et.x, et.z, et.r * 2, n.at(et.x, et.z) + 0.4, et.alt ? null : DD_CON.get(et)),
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
              b(et.x, et.z, et.r * 1.8, n.at(et.x, et.z) + 0.42, et.alt ? null : DD_CON.get(et)),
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
    /* cỡ căn cứ so với bản gốc: Siêu Căn Cứ to gấp ba (core/super-base.js) */
    const bk = kn / (8 * _i);
    if (window.__MAPD) {
      window.__MAPD.sup = t.sup;
      /* đá và hình dán nằm dưới chân nhà to thì ẩn đi; nhà sập hoặc dời đi thì hiện lại */
      let k = 0;
      for (let M of t.works) LEVEL[M.type] && (k = (k * 31 + M.id) % 1e9);
      if (window.__MAPD.nhaK !== k) {
        window.__MAPD.nhaK = k;
        window.__MAPD.nha = t.works.filter((M) => LEVEL[M.type]).map((M) => [M.x, M.z, M.r + 3, DOOR[M.type] ? DOOR[M.type].out : 0]);
      }
    }
    for (let M of t.bases) {
      if (
        !u(M.x, M.z, 24 * bk) ||
        t.pods.some((tt) => !tt.done && tt.kind === "base" && tt.base === M.i)
      )
        continue;
      let et = n.at(M.x, M.z),
        Y = M.alt || 0;
      if (
        (this.shadows.push(b(M.x, M.z, (11.5 * _i * bk) / (1 + Y * 0.015))),
        this.halos.push(
          b(M.x, M.z, 14 * _i * bk, et + 0.34),
          M.alarm > 0 ? m.setRGB(0.32, 0.02, 0.06) : m.setRGB(0.008, 0.07, 0.13)
        ),
        M.state === "flying")
      )
        for (let tt = 0; tt < 4; tt++) {
          let N = (tt / 4) * Ns + 0.8,
            X = M.x + Math.cos(N) * 9 * bk,
            J = M.z + Math.sin(N) * 9 * bk;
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
        y(M.x, et + Y, M.z, M.state === "deployed" ? 0 : M.yaw * ot, this.baked.base.scale * bk),
        K,
        Q
      ),
        M.hp < M.max * 0.56 &&
          ft() < e * 7 * bk &&
          this.puff(
            M.x + (ft() - 0.5) * 8 * bk,
            et + 5 * bk,
            M.z + (ft() - 0.5) * 8 * bk,
            1 + bk,
            4 + 4 * bk,
            2.4,
            0.22,
            0.65,
            1,
            5,
            0
          ),
        M.hp < M.max * 0.28 &&
          ft() < e * 12 * bk &&
          this.flame(
            M.x + (ft() - 0.5) * 8 * bk,
            et + 4 * bk,
            M.z + (ft() - 0.5) * 8 * bk,
            1 + bk,
            2 + 2 * bk,
            0.5,
            [2.6, 0.9, 0.2],
            0,
            5,
            0
          ));
    }
    let R = 6.8,
      /* khoang đang lún xuống đất: vẽ sau cùng, không có viền sáng (viền nhìn xuyên đất, phần đã chìm sẽ hiện thành một vùng lạ) */
      sunk = [];
    for (let M of t.pods) {
      let et = kiP(M),
        Y = et.size,
        j = Y / R,
        K = Y * 0.33;
      if (M.t < 0 || !u(M.x, M.z, Y + 10)) continue;
      let Q = Math.min(1, M.t / M.dur),
        ot = n.at(M.x, M.z),
        tt = ot + (90 + Y * 1.6) * (1 - Q) * (1 - Q * 0.3),
        N = Ri((M.t - M.dur - khDung(M)) / 0.9, 0, 1);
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
        N > 0
          ? sunk.push(M.x, tt - N * Y * 1.05, M.z, this.baked.pod.scale * j)
          : this.rig.pod.push(
              y(M.x, tt, M.z, 0, this.baked.pod.scale * j),
              M.done ? "open" : "idle",
              M.done ? Ri((M.t - M.dur) / 0.7, 0, 1) : 0
            ));
    }
    for (let M of t.stored) {
      let et = kiP(M).size,
        Y = et * 0.33;
      if (!u(M.x, M.z, et + 10)) continue;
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
      let et = kiP(M).size,
        Y = et * 0.33,
        j = Ri(M.t / fc, 0, 1);
      if (!u(M.x, M.z, et + 10)) continue;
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
    this.rig.pod.noMask = 0;
    for (let k = 0; k < sunk.length; k += 4) {
      this.rig.pod.push(y(sunk[k], sunk[k + 1], sunk[k + 2], 0, sunk[k + 3]), "open", 1);
      this.rig.pod.noMask++;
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
      if (M.k === 3) this.gtBay(M, (A, B, w) => this.streak(A, B, w, M.color, h, d, p, f, E, V));
      else if ((m.copy(M.color).multiplyScalar(Y), M.k === 1))
        this.streak(M.a, M.b, M.w * (1 - et * 0.5), m, h, d, p, f, E, V);
      else {
        let j = M.r0 + (M.r1 - M.r0) * (1 - Y * Y);
        this.rings.push(h.compose(d.set(M.x, M.y, M.z), p.identity(), f.set(j, 1, j)), m);
      }
    }
    ((this.fx = this.fx.filter((M) => M.t < M.life)),
      this.tiaVe(t, e, u),
      my(this, t, e, u),
      this.props.update(this, e, this.time, u),
      this.sites.update(this, e, this.time, u),
      this.debris.update(e, n),
      this.magma.update(n, e));
    for (let M of [this.scorch, this.magma, this.splats, this.soot]) M.settle(n, 6, u);
    (this.blasts.update(e, u),
      this.glow.setWarp(tr ? [] : this.blasts.distortions(), this.w, this.h));
    for (let M of [this.fire, this.smoke, this.light, this.flare]) (M.update(e), M.flush());
    for (let M of Object.values(this.rig)) M.flush();
    for (let M of Object.values(this.imp)) M.flush();
    for (let M of [this.streaks, this.rings, this.halos, this.shadows]) M.flush();
    this.skip ? (this.sunN = 0) : (this.sunLight(), this.sunCast(), this.nenBuoc());
    (this.fog.update(t, e),
      !this.skip &&
        (this.fog.render(this.renderer, this, t),
        this.canGlow
          ? this.glow.render(this.scene, this.camera, this.flash, this.useGlow ? this.outline : null)
          : (this.renderer.setRenderTarget(null), this.renderer.render(this.scene, this.camera))));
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
      let g = (k) =>
          xeDan(d, lmDan(d, [d.sx + (d.tx - d.sx) * k, (d.sy + f) * (1 - k) + x * k + d.lift * 4 * k * (1 - k), d.sz + (d.tz - d.sz) * k], k), k, f),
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
          ? d.tt
            ? (p(b(9), y, 0.7, 0.25, 0.8, 1.6), p(b(5), y, 0.34, 1.6, 2, 2.4), ft() < 0.35 && this.light.push(y[0], y[1], y[2], 2.6, 0.4, 0.9, 1.5))
            : (p(b(9), y, 0.9, 0.5, 1.8, 3.6),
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
/* Biên dịch sẵn chương trình đổ bóng của mọi vật đang có trong cảnh, kể cả vật còn ẩn (vụ nổ, tường, quái bay, cầu lửa…), rồi đẩy dần ảnh chưa nạp lên card.
   Gọi lúc người chơi còn ở sảnh: lần đầu thứ gì đó xuất hiện giữa trận thì không phải dừng hình để biên dịch.
   Phải đặt đúng đích vẽ của cảnh chính, vì chương trình được phân biệt theo không gian màu của đích. */
Gf.prototype.warm = function () {
  const r = this.renderer,
    old = r.getRenderTarget(),
    seen = new Set(),
    q = [];
  try {
    r.setRenderTarget(this.canGlow && this.glow ? this.glow.scene : null);
    this.scene.traverse((o) => {
      for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : [])
        for (const k in m) {
          const t = m[k];
          t && t.isTexture && !t.isRenderTargetTexture && !seen.has(t) && t.image && (seen.add(t), r.properties.get(t).__webglTexture || q.push(t));
        }
    });
    /* không dùng compileAsync: nó thăm dò lại sau, gặp lúc ván cũ vừa bị dọn thì ném lỗi; compile cũng không chặn khung hình */
    r.compile(this.scene, this.camera);
    /* bản vật liệu dùng khi Titan đang được lắp (render/yard-render.js) */
    for (const o of [TTA && TTA.root, T6M && T6M.inst[0] && T6M.inst[0].root])
      if (o && !o.userData.ycOn) {
        ycSwap(o, !0);
        r.compile(o, this.camera, this.scene);
        ycSwap(o, !1);
      }
  } finally {
    r.setRenderTarget(old);
  }
  const next = () => {
    const t = q.shift();
    if (!t) return;
    r.initTexture(t);
    setTimeout(next, 60);
  };
  setTimeout(next, 500);
};
