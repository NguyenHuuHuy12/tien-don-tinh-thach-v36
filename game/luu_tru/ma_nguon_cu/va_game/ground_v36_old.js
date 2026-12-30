// Bản đồ V33 trong game: giải mã dữ liệu, mặt đất, hình dán và khối đá 3D.
// Được nạp trước game.js. Hàm chính: __V36.ground(THREE, data, map, noise, tactical) -> {group, dispose, reset, ensure, refresh}
(function () {
  'use strict';
  const SH = /*SHADERS*/ null;
  const M = window.__MAP;
  const D = { ready: false };
  window.__MAPD = D;

  // ---- chất lượng mặt đất: tự chỉnh / đầy đủ / nhẹ ----
  let mode = 'auto', lite = false, slow = 0, ema = 16, lastT = 0, seen = 0;
  try { mode = localStorage.getItem('tdtt_gq') || 'auto'; } catch (e) {}
  if (mode !== 'auto' && mode !== 'full' && mode !== 'lite') mode = 'auto';
  lite = mode === 'lite';
  const live = new Set();
  let btn = null;
  const paint = () => { if (btn) btn.textContent = 'Mặt đất: ' + (mode === 'auto' ? 'tự chỉnh' + (lite ? ' (nhẹ)' : '') : mode === 'full' ? 'đầy đủ' : 'nhẹ'); };
  const setLite = (v) => { if (v === lite) return; lite = v; for (const g of live) g.setLite(v); paint(); };
  const perf = document.getElementById('perf');
  if (perf) {
    btn = document.createElement('button'); btn.id = 'gq';
    btn.onclick = () => {
      mode = mode === 'auto' ? 'full' : mode === 'full' ? 'lite' : 'auto';
      try { localStorage.setItem('tdtt_gq', mode); } catch (e) {}
      slow = 0; setLite(mode === 'lite'); paint();
    };
    perf.appendChild(btn); paint();
  }
  // gọi mỗi khung hình: nếu máy chậm kéo dài thì tự chuyển sang mặt đất nhẹ
  const tick = () => {
    const now = performance.now(), dt = Math.min(100, now - lastT); lastT = now;
    if (document.hidden || dt <= 0) return;
    seen++; ema += (dt - ema) * 0.05;
    if (mode !== 'auto' || lite || seen < 240) return;
    slow = ema > 30 ? slow + 1 : 0;
    if (slow > 150) setLite(true);
  };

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
      sc: { value: new T.Vector2(0.77, 0.64) },
    };
    const mat = (vs, fs, extra = {}) => new T.ShaderMaterial({ uniforms: shared, vertexShader: vs, fragmentShader: fs, ...extra });
    const matGround = mat(SH.vertTerrain, SH.fragTerrain, { defines: lite ? { LITE: '' } : {} });
    const matSprite = mat(SH.vertSprite, SH.fragSprite, { side: T.DoubleSide });
    const matRock = mat(SH.vertRock, SH.fragRock, { side: T.DoubleSide, defines: lite ? { LITE: '' } : {} });

    // cập nhật thông số theo camera trước khi vẽ
    const upd = (renderer, scene, camera) => {
      const e = camera.matrixWorld.elements;     // trục z của camera = hướng về phía camera
      const zx = e[8], zy = e[9], zz = e[10];
      shared.Vdir.value.set(zx, zz, zy);          // đổi sang (x, z, cao) như shader V33
      const si = Math.max(0.05, zy), co = Math.sqrt(Math.max(0, 1 - zy * zy));
      shared.sc.value.set(si, co);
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
    for (let z0 = 0; z0 < H; z0 += CH) for (let x0 = 0; x0 < W; x0 += CH) chunks.push({ mesh: null, x0, z0, dirty: true, used: 0 });
    let terr = null, frame = 0;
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
      c.dirty = false;
    };
    const drop = (c) => { if (c.mesh) { group.remove(c.mesh); c.mesh.geometry.dispose(); c.mesh = null; } c.dirty = true; };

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

    const self = {
      group,
      setLite(v) { for (const m of [matGround, matRock]) { m.defines = v ? { LITE: '' } : {}; m.needsUpdate = true; } },
      dispose() {
        live.delete(self);
        for (const c of chunks) c.mesh && c.mesh.geometry.dispose();
        sprGeo.dispose(); for (const r of rocks) r.g.dispose();
        matGround.dispose(); matSprite.dispose(); matRock.dispose(); terrainTex.dispose(); grainTex.dispose(); artTex.dispose();
        under.geometry.dispose(); under.material.dispose();
      },
      reset(tr) { terr = tr; for (const c of chunks) c.dirty = true; lastKey = ''; },
      ensure(x0, x1, z0, z1) {
        frame++; tick();
        const key = [x0, x1, z0, z1].map((v) => Math.round(v / 2)).join(',');
        if (key !== lastKey) { lastKey = key; select(x0, x1, z0, z1); }
        let near = null, live = 0;
        for (const c of chunks) {
          if (c.mesh) live++;
          if (!c.dirty) { if (c.mesh && !(c.x0 + CH < x0 || c.x0 > x1 || c.z0 + CH < z0 || c.z0 > z1)) c.used = frame; continue; }
          if (c.x0 + CH < x0 || c.x0 > x1 || c.z0 + CH < z0 || c.z0 > z1) {
            if (!near && c.x0 + CH > x0 - CH && c.x0 < x1 + CH) near = c;
            continue;
          }
          build(c); c.used = frame; live++;
        }
        if (near) { build(near); near.used = frame - 30; live++; }
        // giữ tối đa 40 mảnh: bỏ mảnh lâu không dùng nhất
        while (live > 40) {
          let w = null; for (const c of chunks) if (c.mesh && (!w || c.used < w.used)) w = c;
          if (!w || w.used >= frame - 2) break; drop(w); live--;
        }
      },
      refresh(x, z, r) {
        for (const c of chunks) {
          if (c.dirty || !c.mesh || x + r < c.x0 || x - r > c.x0 + CH || z + r < c.z0 || z - r > c.z0 + CH) continue;
          const cl = (v) => (v < 0 ? 0 : v > SEG ? SEG : v);
          fillRange(c, cl(Math.floor(x - r - c.x0)), cl(Math.ceil(x + r - c.x0)), cl(Math.floor(z - r - c.z0)), cl(Math.ceil(z + r - c.z0)));
        }
      },
    };
    live.add(self);
    return self;
  }

  window.__V36 = { ground: makeGround, data: D };
})();
