  function makeGround(T, s, t, noise, tactical) {
    const W = s.w, H = s.h;
    const mk = (data, w, h, opts = {}) => {
      const tx = new T.DataTexture(data, w, h, T.RGBAFormat, T.UnsignedByteType);
      tx.magFilter = tx.minFilter = opts.linear ? T.LinearFilter : T.NearestFilter;
      if (opts.repeat) tx.wrapS = tx.wrapT = T.RepeatWrapping;
      tx.generateMipmaps = false; tx.flipY = false; tx.unpackAlignment = 1; tx.needsUpdate = true; return tx;
    };
    const terrainTex = mk(D.rgba, 2700, 1200);
    const grainTex = mk(D.grain, 256, 256, { linear: true, repeat: true });
    const artTex = new T.Texture(D.art);
    artTex.flipY = false; artTex.generateMipmaps = true; artTex.minFilter = T.LinearMipmapLinearFilter; artTex.magFilter = T.LinearFilter; artTex.anisotropy = 4; artTex.needsUpdate = true;

    const shared = {
      terrain: { value: terrainTex }, grain: { value: grainTex }, art: { value: artTex },
      Vdir: { value: new T.Vector3(0, -0.6, 0.8) }, res: { value: new T.Vector2(1280, 720) }, tact30: { value: 0 },
      sc: { value: new T.Vector2(SIN, COS) }, tone: { value: new T.Vector2(TONES[level][0], TONES[level][1]) },
    };
    const mat = (vs, fs, extra = {}) => new T.ShaderMaterial({ uniforms: shared, vertexShader: vs, fragmentShader: fs, ...extra });
    const matGround = mat(SH.vertTerrain, SH.fragTerrain);                     // đầy đủ, tính từng điểm ảnh (dự phòng khi mảnh chưa tính sẵn)
    const matBake = mat(SH.vertTerrain, SH.fragTerrain, { defines: { BAKE: '' }, depthTest: false, depthWrite: false });
    const matSprite = mat(SH.vertSprite, SH.fragSprite, { side: T.DoubleSide });
    const matRock = mat(SH.vertRock, SH.fragRock, { side: T.DoubleSide });
    let tiltOK = true;

    // cập nhật thông số theo camera trước khi vẽ
    const upd = (renderer, scene, camera) => {
      const e = camera.matrixWorld.elements;     // trục z của camera = hướng về phía camera
      const zx = e[8], zy = e[9], zz = e[10];
      shared.Vdir.value.set(zx, zz, zy);          // đổi sang (x, z, cao) như shader V33
      const si = Math.max(0.05, zy), co = Math.sqrt(Math.max(0, 1 - zy * zy));
      shared.sc.value.set(si, co);
      tiltOK = Math.abs(zy - SIN) < 0.004 && Math.abs(zz - COS) < 0.004 && !camera.isPerspectiveCamera;
      renderer.getDrawingBufferSize(shared.res.value);
      shared.tact30.value = tactical() ? 1 : 0;
    };

    const group = new T.Group();
    // nền tối dưới cùng (hố sâu bên ngoài bản đồ)
    const under = new T.Mesh(new T.PlaneGeometry(W + 900, H + 700), new T.MeshBasicMaterial({ color: 0x050810 }));
    under.rotation.x = -Math.PI / 2; under.position.set(W / 2, -8, H / 2); group.add(under);

    // ---- mặt đất theo mảnh 100x100 ô, 1 ô một đỉnh ----
    const CH = 100, SEG = 100, NV = (SEG + 1) * (SEG + 1);
    const tpl = new T.PlaneGeometry(CH, CH, SEG, SEG);
    const sharedIndex = tpl.index; tpl.dispose();
    const chunks = [];
    for (let z0 = 0; z0 < H; z0 += CH) for (let x0 = 0; x0 < W; x0 += CH) chunks.push({ mesh: null, x0, z0, dirty: true, used: 0, baked: false, stale: false, lastBake: 0, rt: null, mat: null });
    let terr = null, frame = 0, lastTilt = true;
    const fillRange = (c, k0, k1, j0, j1) => {
      const g = c.mesh.geometry, pos = g.attributes.position.array;
      for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) {
        const q = (j * (SEG + 1) + k) * 3, x = c.x0 + k, z = c.z0 + j;
        pos[q] = x; pos[q + 2] = z; pos[q + 1] = hAt(x, z) + (terr ? terr.dent(x, z) : 0);
      }
      g.attributes.position.needsUpdate = true;
    };
    const build = (c) => {
      if (!c.mesh) {
        const g = new T.BufferGeometry();
        g.setIndex(sharedIndex);
        g.setAttribute('position', new T.BufferAttribute(new Float32Array(NV * 3), 3));
        c.mesh = new T.Mesh(g, matGround); c.mesh.frustumCulled = true; c.mesh.onBeforeRender = upd; group.add(c.mesh);
      }
      fillRange(c, 0, SEG, 0, SEG);
      c.mesh.geometry.computeBoundingSphere(); c.mesh.geometry.boundingSphere.radius += 30;
      c.dirty = false; c.baked = false; c.stale = false; c.mesh.material = matGround;
    };
    const drop = (c) => {
      if (c.mesh) { group.remove(c.mesh); c.mesh.geometry.dispose(); c.mesh = null; }
      if (c.rt) { c.rt.dispose(); c.rt = null; }
      if (c.mat) { c.mat.dispose(); c.mat = null; }
      c.dirty = true; c.baked = false; c.stale = false;
    };

    // ---- tính sẵn mặt đất của mỗi mảnh thành ảnh, đúng góc nhìn của game ----
    // Camera game là trực giao và cố định góc, nên điểm (x, cao, z) luôn hiện ở (x, cao*cos50 - z*sin50) trên màn hình.
    // Ta vẽ mảnh đất (rộng thêm 1 ô mỗi phía) bằng cùng góc nhìn đó vào một ảnh, từ xa tới gần (không cần bộ nhớ chiều sâu),
    // rồi khi chơi chỉ dán lại ảnh theo cùng công thức. Vách đá, bóng, độ cao vẫn đúng như tính từng điểm ảnh.
    const NS = SEG + 2, NSV = (NS + 1) * (NS + 1);
    const bakeGeo = new T.BufferGeometry();
    {
      const idx = new Uint16Array(NS * NS * 6); let q = 0;
      for (let j = 0; j < NS; j++) for (let k = 0; k < NS; k++) {
        const a = k + (NS + 1) * j, b = k + (NS + 1) * (j + 1), c = (k + 1) + (NS + 1) * (j + 1), d = (k + 1) + (NS + 1) * j;
        idx[q++] = a; idx[q++] = b; idx[q++] = d; idx[q++] = b; idx[q++] = c; idx[q++] = d;
      }
      bakeGeo.setIndex(new T.BufferAttribute(idx, 1));
      bakeGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(NSV * 3), 3));
    }
    const bakeMesh = new T.Mesh(bakeGeo, matBake); bakeMesh.frustumCulled = false;
    const bakeScene = new T.Scene(); bakeScene.add(bakeMesh);
    const bakeCam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000);
    bakeCam.position.set(0, 1500 * SIN, 1500 * COS); bakeCam.lookAt(0, 0, 0); bakeCam.updateMatrixWorld(true);
    const rtOpts = { depthBuffer: false, stencilBuffer: false, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true };
    let bakedCount = 0, bakeTotal = 0;
    const bake = (c, renderer) => {
      const pos = bakeGeo.attributes.position.array;
      let hmin = 1e9, hmax = -1e9;
      for (let j = 0; j <= NS; j++) for (let k = 0; k <= NS; k++) {
        const x = c.x0 - 1 + k, z = c.z0 - 1 + j, h = hAt(x, z) + (terr ? terr.dent(x, z) : 0), q = (j * (NS + 1) + k) * 3;
        pos[q] = x; pos[q + 1] = h; pos[q + 2] = z;
        if (h < hmin) hmin = h; if (h > hmax) hmax = h;
      }
      bakeGeo.attributes.position.needsUpdate = true;
      const px0 = c.x0 - 1, pyMin = hmin * COS - (c.z0 + NS - 1) * SIN - 0.5, pyMax = hmax * COS - (c.z0 - 1) * SIN + 0.5;
      const rw = NS * TEX, rh = Math.ceil((pyMax - pyMin) * TEX), ph = rh / TEX;
      if (!c.rt || c.rt.height !== rh) {
        if (c.rt) c.rt.dispose();
        c.rt = new T.WebGLRenderTarget(rw, rh, rtOpts);
        if (c.mat) c.mat.uniforms.tile.value = c.rt.texture;
      }
      if (!c.mat) {
        c.mat = new T.ShaderMaterial({ uniforms: { ...shared, tile: { value: c.rt.texture }, rect: { value: new T.Vector4() } }, vertexShader: SH.vertBaked, fragmentShader: SH.fragBaked });
      }
      c.mat.uniforms.rect.value.set(px0, pyMin, NS, ph);
      bakeCam.left = px0; bakeCam.right = px0 + NS; bakeCam.bottom = pyMin; bakeCam.top = pyMin + ph; bakeCam.updateProjectionMatrix();
      const prev = renderer.getRenderTarget();
      renderer.setRenderTarget(c.rt);
      renderer.render(bakeScene, bakeCam);
      renderer.setRenderTarget(prev);
      if (!c.baked) bakedCount++;
      c.baked = true; c.stale = false; c.lastBake = performance.now(); bakeTotal++;
      if (c.mesh) c.mesh.material = c.mat;
    };

    // ---- hình dán (billboard) và khối đá 3D, chọn theo vùng nhìn ----
    const SPR_KEEP = new Set([1, 2, 5, 8]);   // bỏ 6 (căn cứ) và 7 (ổ quái): game tự vẽ
    const so = D.objs;
    const sprIdx = [];
    for (let i = 0; i < 4095; i++) if (SPR_KEEP.has(so[i * 6 + 4])) sprIdx.push(i);
    sprIdx.sort((a, b) => so[a * 6] - so[b * 6]);
    const spr = { n: sprIdx.length, x: new Float32Array(sprIdx.length) };
    spr.data = new Float32Array(sprIdx.length * 6);
    sprIdx.forEach((s0, i) => { spr.data.set(so.subarray(s0 * 6, s0 * 6 + 6), i * 6); spr.x[i] = so[s0 * 6]; });
    const CAP_S = 1800, CAP_R = 1400;
    const mkInst = (cap) => ({ item: new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4), kind: new T.InstancedBufferAttribute(new Float32Array(cap * 2), 2) });
    const sprGeo = new T.InstancedBufferGeometry();
    sprGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(12), 3));
    sprGeo.setAttribute('corner', new T.BufferAttribute(new Float32Array([0, 0, 0, 1, 1, 0, 1, 1]), 2));   // (0,0) (0,1) (1,0) (1,1)
    sprGeo.setIndex([0, 1, 2, 2, 1, 3]);
    const sprI = mkInst(CAP_S);
    sprGeo.setAttribute('item', sprI.item); sprGeo.setAttribute('kind', sprI.kind);
    sprGeo.instanceCount = 0;
    const sprMesh = new T.Mesh(sprGeo, matSprite); sprMesh.frustumCulled = false; sprMesh.onBeforeRender = upd; group.add(sprMesh);

    // các bộ đá: [đỉnh đầu, số đỉnh, vị trí đầu trong objs, số bản]
    const SETS = [[0, 5364, 4095, 195], [5364, 4464, 4290, 213], [9828, 3996, 4503, 187], [13824, 621, 4690, 1139], [14445, 621, 5829, 2535]];
    const rocks = SETS.map(([first, count, off, num]) => {
      const g = new T.InstancedBufferGeometry();
      const P = new Float32Array(count * 3), A = new Float32Array(count);
      for (let i = 0; i < count; i++) { const o = (first + i) * 4; P[i * 3] = D.geo[o]; P[i * 3 + 1] = D.geo[o + 1]; P[i * 3 + 2] = D.geo[o + 2]; A[i] = D.geo[o + 3]; }
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aw', new T.BufferAttribute(A, 1));
      const inst = mkInst(CAP_R); g.setAttribute('item', inst.item); g.setAttribute('kind', inst.kind); g.instanceCount = 0;
      const mesh = new T.Mesh(g, matRock); mesh.frustumCulled = false; mesh.onBeforeRender = upd; group.add(mesh);
      return { off, num, mesh, g, inst };
    });
    const lower = (arr, stride, start, end, v) => { while (start < end) { const m = (start + end) >> 1; if (arr[m * stride] < v) start = m + 1; else end = m; } return start; };
    let lastKey = '';
    const select = (x0, x1, z0, z1) => {
      // hình dán
      const lo = lower(spr.data, 6, 0, spr.n, x0 - 20), hi = lower(spr.data, 6, lo, spr.n, x1 + 20);
      let n = 0;
      for (let i = lo; i < hi && n < CAP_S; i++) {
        const o = i * 6, z = spr.data[o + 1];
        if (z < z0 - 20 || z > z1 + 24) continue;
        sprI.item.array.set(spr.data.subarray(o, o + 4), n * 4); sprI.kind.array.set(spr.data.subarray(o + 4, o + 6), n * 2); n++;
      }
      sprGeo.instanceCount = n; sprI.item.needsUpdate = sprI.kind.needsUpdate = true;
      // khối đá
      for (const r of rocks) {
        const a = lower(so, 6, r.off, r.off + r.num, x0 - 30), b = lower(so, 6, a, r.off + r.num, x1 + 30);
        let m = 0;
        for (let i = a; i < b && m < CAP_R; i++) {
          const o = i * 6, z = so[o + 1];
          if (z < z0 - 30 || z > z1 + 40) continue;
          r.inst.item.array.set(so.subarray(o, o + 4), m * 4); r.inst.kind.array.set(so.subarray(o + 4, o + 6), m * 2); m++;
        }
        r.g.instanceCount = m; r.inst.item.needsUpdate = r.inst.kind.needsUpdate = true;
      }
    };

    const inView = (c, x0, x1, z0, z1) => !(c.x0 + CH < x0 || c.x0 > x1 || c.z0 + CH < z0 || c.z0 > z1);
    const self = {
      group,
      setTone(v) { shared.tone.value.set(v[0], v[1]); },
      // số mảnh đang nhìn thấy mà chưa tính sẵn xong (để kiểm tra)
      pending() { let n = 0; for (const c of chunks) if (c.mesh && !c.baked && inView(c, self.v[0], self.v[1], self.v[2], self.v[3])) n++; return n; },
      stats() { let m = 0, b = 0; for (const c of chunks) if (c.mesh) { m++; if (c.baked) b++; } return { meshes: m, baked: b, bakes: bakeTotal }; },
      v: [0, 0, 0, 0],
      dispose() {
        live.delete(self);
        for (const c of chunks) drop(c);
        sprGeo.dispose(); for (const r of rocks) r.g.dispose();
        bakeGeo.dispose();
        matGround.dispose(); matBake.dispose(); matSprite.dispose(); matRock.dispose(); terrainTex.dispose(); grainTex.dispose(); artTex.dispose();
        under.geometry.dispose(); under.material.dispose();
      },
      reset(tr) { terr = tr; for (const c of chunks) { c.dirty = true; c.baked = false; if (c.mesh) c.mesh.material = matGround; } bakedCount = 0; lastKey = ''; },
      ensure(x0, x1, z0, z1, renderer) {
        frame++;
        self.v = [x0, x1, z0, z1];
        const key = [x0, x1, z0, z1].map((v) => Math.round(v / 2)).join(',');
        if (key !== lastKey) { lastKey = key; select(x0, x1, z0, z1); }
        let near = null, liveN = 0;
        for (const c of chunks) {
          if (c.mesh) liveN++;
          if (!c.dirty) { if (c.mesh && inView(c, x0, x1, z0, z1)) c.used = frame; continue; }
          if (!inView(c, x0, x1, z0, z1)) {
            if (!near && c.x0 + CH > x0 - CH && c.x0 < x1 + CH) near = c;
            continue;
          }
          build(c); c.used = frame; liveN++;
        }
        if (near) { build(near); near.used = frame - 30; liveN++; }
        // giữ tối đa 36 mảnh: bỏ mảnh lâu không dùng nhất
        while (liveN > 36) {
          let w = null; for (const c of chunks) if (c.mesh && (!w || c.used < w.used)) w = c;
          if (!w || w.used >= frame - 2) break; if (w.baked) bakedCount--; drop(w); liveN--;
        }
        // nếu góc nhìn khác 50 độ thì dùng cách tính từng điểm ảnh
        if (tiltOK !== lastTilt) { lastTilt = tiltOK; for (const c of chunks) if (c.mesh) c.mesh.material = (c.baked && tiltOK) ? c.mat : matGround; }
        // tính sẵn các mảnh còn thiếu hoặc đã bị hố đạn làm đổi địa hình
        if (renderer && tiltOK) {
          const now = performance.now(), cand = [];
          for (const c of chunks) {
            if (!c.mesh || c.dirty) continue;
            if (!c.baked) cand.push(c);
            else if (c.stale && now - c.lastBake > 350) cand.push(c);
          }
          if (cand.length) {
            const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
            const sc = (c) => (inView(c, x0, x1, z0, z1) ? 0 : 1e6) + (c.baked ? 1e4 : 0) + Math.abs(c.x0 + 50 - mx) + Math.abs(c.z0 + 50 - mz);
            cand.sort((a, b) => sc(a) - sc(b));
            const missing = cand.filter((c) => !c.baked && inView(c, x0, x1, z0, z1)).length;
            const nb = bakedCount < 4 ? 99 : missing > 8 ? 4 : 2;     // lần đầu thì tính hết một lượt
            let done = 0;
            for (const c of cand) {
              const vis = inView(c, x0, x1, z0, z1);
              if (!vis && (done > 0 || !c.mesh)) break;       // mảnh ngoài tầm nhìn: chỉ làm khi rảnh
              bake(c, renderer); done++;
              if (done >= nb || (!vis && done >= 1)) break;
            }
          }
        }
      },
      refresh(x, z, r) {
        for (const c of chunks) {
          if (c.dirty || !c.mesh || x + r < c.x0 || x - r > c.x0 + CH || z + r < c.z0 || z - r > c.z0 + CH) continue;
          const cl = (v) => (v < 0 ? 0 : v > SEG ? SEG : v);
          fillRange(c, cl(Math.floor(x - r - c.x0)), cl(Math.ceil(x + r - c.x0)), cl(Math.floor(z - r - c.z0)), cl(Math.ceil(z + r - c.z0)));
          if (c.baked) c.stale = true;
        }
      },
    };
    live.add(self);
    window.__V36.cur = self;
    return self;
  }

