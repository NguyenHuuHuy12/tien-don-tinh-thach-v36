// Bản đồ V33 trong game: giải mã dữ liệu, mặt đất, hình dán và khối đá 3D.
// Được nạp trước game.js. Hàm chính: __V36.ground(THREE, data, map, noise, tactical) -> {group, dispose, reset, ensure, refresh}
(function () {
  'use strict';
  const SH = /*SHADERS*/ null;
  const M = window.__MAP;
  const D = { ready: false };
  window.__MAPD = D;

  // ---- độ sáng mặt đất, đá và hình dán: thường / sáng / rất sáng ----
  const TONES = [[1, 1], [0.80, 1.10], [0.66, 1.16]], TONE_NAMES = ['thường', 'sáng', 'rất sáng'];
  let level = 1;
  try { const v = parseInt(localStorage.getItem('tdtt_gb'), 10); if (v >= 0 && v <= 2) level = v; } catch (e) {}
  const live = new Set();
  let btn = null;
  const paint = () => { if (btn) btn.textContent = 'Độ sáng đất: ' + TONE_NAMES[level]; };
  const setLevel = (v) => { level = v; for (const g of live) g.setTone(TONES[level]); paint(); };
  const perf = document.getElementById('perf');
  if (perf) {
    btn = document.createElement('button'); btn.id = 'gq';
    btn.onclick = () => { const v = (level + 1) % 3; try { localStorage.setItem('tdtt_gb', String(v)); } catch (e) {} setLevel(v); };
    perf.appendChild(btn); paint();
  }
  // góc nhìn cố định của game: 50 độ so với mặt đất, camera trực giao
  const SIN = Math.sin(50 * Math.PI / 180), COS = Math.cos(50 * Math.PI / 180);

  const b64 = (s) => { const t = atob(s), n = t.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = t.charCodeAt(i); return u; };
  const f32 = (s) => { const u = b64(s); return new Float32Array(u.buffer, 0, u.byteLength >> 2); };

  async function inflate(bytes) {
    const ds = new DecompressionStream('deflate');
    const w = ds.writable.getWriter(); w.write(bytes); w.close();
    const buf = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(buf);
  }

  window.__MAPREADY = (async () => {
    const W = 5400, H = 600, N = W * H;
    const planes = await inflate(b64(M.z));
    const Bp = planes.subarray(0, N), Gp = planes.subarray(N, 2 * N), Ap = planes.subarray(2 * N, 3 * N);
    const rgba = new Uint8Array(2700 * 1200 * 4);
    for (let z = 0; z < H; z++) {
      for (let x = 0; x < W; x++) {
        const k = z * W + x, ty = z + 600 * (x >= 2700 ? 1 : 0), tx = x >= 2700 ? x - 2700 : x, o = (ty * 2700 + tx) * 4;
        rgba[o + 1] = Gp[k]; rgba[o + 2] = Bp[k]; rgba[o + 3] = Ap[k];
      }
    }
    D.B = Bp; D.rgba = rgba;
    D.grain = b64(M.grain);
    const geo = f32(M.geo), objs = f32(M.objs);
    D.geo = geo; D.objs = objs;
    const img = new Image(); img.src = M.art; await img.decode(); D.art = img;
    D.ready = true;
  })();

  // độ cao ở ô (x,z): byte * 0.25 - 3
  const hAt = (x, z) => { x = x < 0 ? 0 : x > 5399 ? 5399 : x; z = z < 0 ? 0 : z > 599 ? 599 : z; return D.B[z * 5400 + x] * 0.25 - 3; };
  D.hAt = hAt;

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
    const matRock = mat(SH.vertRock, SH.fragRock, { side: T.DoubleSide, defines: { LITE: '' } });   // đá dùng nhiễu rút gọn cho nhẹ
    let tiltOK = true, forceLive = false;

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
    for (let z0 = 0; z0 < H; z0 += CH) for (let x0 = 0; x0 < W; x0 += CH) chunks.push({ mesh: null, x0, z0, dirty: true, used: 0, baked: false, stale: false, lastBake: 0, rt: null, mat: null, dens: 0, bytes: 0 });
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
      c.dirty = true; c.baked = false; c.stale = false; c.dens = 0; c.bytes = 0;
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
    const szTmp = new T.Vector2();
    const bake = (c, renderer, TEX) => {
      if (self.dbg) self.dbg.push([c.x0, c.z0, c.baked ? 1 : 0, c.stale ? 1 : 0, c.dens, TEX]);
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
      if (!c.rt || c.rt.height !== rh || c.rt.width !== rw) {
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
      c.baked = true; c.stale = false; c.lastBake = performance.now(); bakeTotal++; c.dens = TEX; c.bytes = rw * rh * 5.4;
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
      stats() { let m = 0, b = 0, by = 0; for (const c of chunks) { if (c.mesh) { m++; if (c.baked) b++; } by += c.bytes; } return { meshes: m, baked: b, bakes: bakeTotal, MB: Math.round(by / 1e5) / 10, want: self.want }; },
      v: [0, 0, 0, 0],
      debugLive(v) { forceLive = !!v; },
      info() { return chunks.filter((c) => c.mesh).map((c) => [c.x0, c.z0, c.baked ? 1 : 0, c.stale ? 1 : 0, c.dens]); },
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
        if (near && liveN < 32) { build(near); near.used = frame - 30; liveN++; }
        // giữ tối đa 36 mảnh: bỏ mảnh lâu không dùng nhất
        let bytes = 0; for (const c of chunks) bytes += c.bytes;
        while (liveN > 36 || bytes > 90e6) {
          let w = null; for (const c of chunks) if (c.mesh && (!w || c.used < w.used)) w = c;
          if (!w || w.used >= frame - 2) break; if (w.baked) bakedCount--; bytes -= w.bytes; drop(w); liveN--;
        }
        // nếu góc nhìn khác 50 độ thì dùng cách tính từng điểm ảnh
        const useB = tiltOK && !forceLive;
        if (useB !== lastTilt) { lastTilt = useB; for (const c of chunks) if (c.mesh) c.mesh.material = (c.baked && useB) ? c.mat : matGround; }
        // tính sẵn các mảnh còn thiếu hoặc đã bị hố đạn làm đổi địa hình
        if (renderer && useB) {
          const now = performance.now(), cand = [];
          renderer.getDrawingBufferSize(szTmp);
          const ppu = szTmp.x / Math.max(40, x1 - x0 - 40);           // số điểm ảnh màn hình trên mỗi ô đất
          const want = Math.max(2, Math.min(8, Math.ceil(ppu * 0.65)));  // mật độ ảnh tính sẵn cần có
          self.want = want;
          for (const c of chunks) {
            if (!c.mesh || c.dirty) continue;
            if (!c.baked) cand.push(c);
            else if (c.stale && now - c.lastBake > 350) cand.push(c);
            else if (c.dens < want && now - c.lastBake > 600 && inView(c, x0, x1, z0, z1)) cand.push(c);   // phóng to: tính lại sắc nét hơn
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
              bake(c, renderer, Math.max(want, c.dens && c.stale ? c.dens : 0)); done++;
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

  window.__V36 = { ground: makeGround, data: D };
})();
