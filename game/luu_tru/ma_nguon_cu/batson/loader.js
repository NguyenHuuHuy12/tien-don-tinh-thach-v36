/* ---- Bạt Sơn: bộ nạp GLB tối giản (game không có GLTFLoader) + lấy mẫu hoạt ảnh xương 60 Hz ---- */
function bsGlb(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('không phải GLB');
  const jl = dv.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jl)));
  const bo = 20 + jl + 8, bl = dv.getUint32(20 + jl, true);
  return { json, bin: bytes.subarray(bo, bo + bl) };
}
const BS_COMP = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const BS_NUM = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
/* đọc accessor thành mảng liền (tôn trọng byteStride, chuẩn hóa nếu cần); trả về Float32Array hoặc kiểu gốc */
function bsAcc(g, i) {
  const a = g.json.accessors[i], bv = g.json.bufferViews[a.bufferView], C = BS_COMP[a.componentType], n = BS_NUM[a.type];
  const base = g.bin.byteOffset + (bv.byteOffset || 0) + (a.byteOffset || 0), sz = C.BYTES_PER_ELEMENT, stride = bv.byteStride || n * sz;
  const out = new C(a.count * n);
  if (stride === n * sz && base % sz === 0) { out.set(new C(g.bin.buffer, base, a.count * n)); return out; }
  const dv = new DataView(g.bin.buffer);
  const get = { 5126: 'getFloat32', 5123: 'getUint16', 5121: 'getUint8', 5125: 'getUint32', 5122: 'getInt16', 5120: 'getInt8' }[a.componentType];
  for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) out[k * n + c] = dv[get](base + k * stride + c * sz, true);
  return out;
}
/* sao chép dữ liệu hoạt ảnh thành bảng dày: frames*nb*10 số (T3, Q4, S3), 60 Hz */
function bsClips(g, nodeJoint, rest, nb) {
  const out = {};
  for (const an of g.json.animations) {
    let dur = 0; const tracks = [];
    for (const ch of an.channels) {
      const j = nodeJoint.get(ch.target.node); if (j === undefined) continue;
      const s = an.samplers[ch.sampler], t = bsAcc(g, s.input), v = bsAcc(g, s.output);
      dur = Math.max(dur, t[t.length - 1]); tracks.push({ j, path: ch.target.path, t, v, step: s.interpolation === 'STEP' });
    }
    const nf = Math.round(dur * 60) + 1, data = new Float32Array(nf * nb * 10);
    for (let f = 0; f < nf; f++) for (let j = 0; j < nb; j++) data.set(rest[j], (f * nb + j) * 10);
    for (const tr of tracks) {
      const w = tr.path === 'translation' ? 3 : tr.path === 'rotation' ? 4 : 3, off = tr.path === 'translation' ? 0 : tr.path === 'rotation' ? 3 : 7;
      let k = 0;
      for (let f = 0; f < nf; f++) {
        const time = f / 60; while (k < tr.t.length - 2 && tr.t[k + 1] <= time) k++;
        const t0 = tr.t[k], t1 = tr.t[Math.min(k + 1, tr.t.length - 1)], u = tr.step || t1 <= t0 ? 0 : Math.min(1, Math.max(0, (time - t0) / (t1 - t0)));
        const a0 = k * w, a1 = Math.min(k + 1, tr.t.length - 1) * w, o = (f * nb + tr.j) * 10 + off;
        if (w === 4) {
          let ax = tr.v[a0], ay = tr.v[a0 + 1], az = tr.v[a0 + 2], aw = tr.v[a0 + 3], bx = tr.v[a1], by = tr.v[a1 + 1], bz = tr.v[a1 + 2], bw = tr.v[a1 + 3];
          bsSlerp(data, o, ax, ay, az, aw, bx, by, bz, bw, u);
        } else for (let c = 0; c < 3; c++) data[o + c] = tr.v[a0 + c] + (tr.v[a1 + c] - tr.v[a0 + c]) * u;
      }
    }
    out[an.name] = { n: nf, dur, nb, data, extras: an.extras || null };
  }
  return out;
}
function bsSlerp(out, o, ax, ay, az, aw, bx, by, bz, bw, u) {
  let d = ax * bx + ay * by + az * bz + aw * bw;
  if (d < 0) { bx = -bx; by = -by; bz = -bz; bw = -bw; d = -d; }
  let s0, s1;
  if (d > .9995) { s0 = 1 - u; s1 = u; } else { const th = Math.acos(d), sn = Math.sin(th); s0 = Math.sin((1 - u) * th) / sn; s1 = Math.sin(u * th) / sn; }
  const x = s0 * ax + s1 * bx, y = s0 * ay + s1 * by, z = s0 * az + s1 * bz, w = s0 * aw + s1 * bw, l = Math.hypot(x, y, z, w) || 1;
  out[o] = x / l; out[o + 1] = y / l; out[o + 2] = z / l; out[o + 3] = w / l;
}
/* lấy mẫu tư thế của clip tại thời điểm t (giây), ghi vào pose (nb*10); lặp nếu loop */
function bsSample(clip, t, pose, loop, lo, hi) {
  const nb = clip.nb; let f;
  if (loop) { const L = hi - lo; f = lo + (((t * 60 - lo) % L) + L) % L; } else f = Math.min(clip.n - 1, Math.max(0, t * 60));
  const f0 = Math.floor(f), f1 = Math.min(clip.n - 1, f0 + 1), u = f - f0, d = clip.data;
  const f1w = loop && f0 + 1 >= hi ? lo : f1;
  for (let j = 0; j < nb; j++) {
    const a = (f0 * nb + j) * 10, b = (f1w * nb + j) * 10, o = j * 10;
    for (let c = 0; c < 3; c++) { pose[o + c] = d[a + c] + (d[b + c] - d[a + c]) * u; pose[o + 7 + c] = d[a + 7 + c] + (d[b + 7 + c] - d[a + 7 + c]) * u; }
    bsSlerp(pose, o + 3, d[a + 3], d[a + 4], d[a + 5], d[a + 6], d[b + 3], d[b + 4], d[b + 5], d[b + 6], u);
  }
}
/* hòa hai tư thế: out = a*(1-u)+b*u */
function bsMix(out, a, b, u, nb) {
  for (let j = 0; j < nb; j++) {
    const o = j * 10;
    for (let c = 0; c < 3; c++) { out[o + c] = a[o + c] + (b[o + c] - a[o + c]) * u; out[o + 7 + c] = a[o + 7 + c] + (b[o + 7 + c] - a[o + 7 + c]) * u; }
    bsSlerp(out, o + 3, a[o + 3], a[o + 4], a[o + 5], a[o + 6], b[o + 3], b[o + 4], b[o + 5], b[o + 6], u);
  }
}
/* dựng nhân vật: T là các lớp three (Bone, Object3D, Skeleton, SkinnedMesh, BufferGeometry, BufferAttribute, Matrix4, MeshStandardMaterial, Texture, Group) */
async function bsBuild(T, bytes, wrapMat) {
  const g = bsGlb(bytes), J = g.json, skin = J.skins[0], nodes = J.nodes;
  const joints = skin.joints, nb = joints.length, nodeJoint = new Map(joints.map((n, i) => [n, i]));
  const objs = nodes.map((nd, i) => { const o = nodeJoint.has(i) ? new T.Bone() : new T.Object3D(); o.name = nd.name || ('n' + i); if (nd.translation) o.position.fromArray(nd.translation); if (nd.rotation) o.quaternion.fromArray(nd.rotation); if (nd.scale) o.scale.fromArray(nd.scale); return o; });
  nodes.forEach((nd, i) => (nd.children || []).forEach(c => { if (!('mesh' in nodes[c])) objs[i].add(objs[c]); }));
  const root = new T.Group(), rootIdx = J.scenes[0].nodes[0]; root.add(objs[rootIdx]);
  const rest = joints.map(n => { const nd = nodes[n], t = nd.translation || [0, 0, 0], q = nd.rotation || [0, 0, 0, 1], s = nd.scale || [1, 1, 1]; return [...t, ...q, ...s]; });
  const ibm = bsAcc(g, skin.inverseBindMatrices), inv = joints.map((_, i) => new T.Matrix4().fromArray(ibm, i * 16));
  const bones = joints.map(n => objs[n]);
  const skeleton = new T.Skeleton(bones, inv);
  // ảnh vật liệu
  const imgs = await Promise.all(J.images.map(async im => { const bv = J.bufferViews[im.bufferView], o = g.bin.byteOffset + (bv.byteOffset || 0); const url = URL.createObjectURL(new Blob([g.bin.buffer.slice(o, o + bv.byteLength)], { type: im.mimeType })); const img = new Image(); img.src = url; await img.decode(); URL.revokeObjectURL(url); return img; }));
  const texs = (J.textures || []).map(tx => { const t = new T.Texture(imgs[tx.source]); t.flipY = false; t.colorSpace = 'srgb'; t.wrapS = t.wrapT = 1000; t.anisotropy = 4; t.needsUpdate = true; return t; });
  const mats = J.materials.map(m => {
    const p = m.pbrMetallicRoughness || {}, bc = p.baseColorFactor || [1, 1, 1, 1], es = m.extensions?.KHR_materials_emissive_strength?.emissiveStrength ?? 1, em = m.emissiveFactor || [0, 0, 0];
    const mat = new T.MeshStandardMaterial({ color: new T.Color(bc[0], bc[1], bc[2]), metalness: p.metallicFactor ?? 1, roughness: p.roughnessFactor ?? 1, envMapIntensity: 1 });
    if (p.baseColorTexture) mat.map = texs[p.baseColorTexture.index];
    mat.emissive = new T.Color(em[0], em[1], em[2]); mat.emissiveIntensity = es; mat.name = m.name || '';
    return wrapMat ? wrapMat(mat) : mat;
  });
  // gộp mọi lưới theo vật liệu: mỗi vật liệu một SkinnedMesh
  const buckets = mats.map(() => []);
  nodes.forEach(nd => { if ('mesh' in nd) for (const p of J.meshes[nd.mesh].primitives) buckets[p.material ?? 0].push(p); });
  const meshes = [];
  buckets.forEach((prims, mi) => {
    if (!prims.length) return;
    let nv = 0, ni = 0; const pa = prims.map(p => { const pos = bsAcc(g, p.attributes.POSITION), idx = bsAcc(g, p.indices); nv += pos.length / 3; ni += idx.length; return { pos, idx, nor: bsAcc(g, p.attributes.NORMAL), uv: p.attributes.TEXCOORD_0 !== undefined ? bsAcc(g, p.attributes.TEXCOORD_0) : null, jt: bsAcc(g, p.attributes.JOINTS_0), wt: bsAcc(g, p.attributes.WEIGHTS_0) }; });
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), JI = new Uint16Array(nv * 4), W = new Float32Array(nv * 4), I = new Uint32Array(ni);
    let vo = 0, io = 0;
    for (const a of pa) {
      const cnt = a.pos.length / 3; P.set(a.pos, vo * 3); N.set(a.nor, vo * 3); if (a.uv) U.set(a.uv, vo * 2); JI.set(a.jt, vo * 4); W.set(a.wt, vo * 4);
      for (let k = 0; k < a.idx.length; k++) I[io + k] = a.idx[k] + vo;
      vo += cnt; io += a.idx.length;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('normal', new T.BufferAttribute(N, 3)); geo.setAttribute('uv', new T.BufferAttribute(U, 2));
    geo.setAttribute('skinIndex', new T.BufferAttribute(JI, 4)); geo.setAttribute('skinWeight', new T.BufferAttribute(W, 4)); geo.setIndex(new T.BufferAttribute(I, 1));
    const sm = new T.SkinnedMesh(geo, mats[mi]); sm.name = mats[mi].name; sm.frustumCulled = false;
    root.add(sm); meshes.push(sm); sm.userData.tris = ni / 3;
  });
  root.updateMatrixWorld(true);
  for (const sm of meshes) sm.bind(skeleton, new T.Matrix4());
  const clips = bsClips(g, nodeJoint, rest, nb);
  const names = joints.map(n => nodes[n].name), boneIndex = {}; names.forEach((n, i) => boneIndex[n] = i);
  return { root, bones, skeleton, meshes, mats, texs, clips, nb, boneIndex, tris: meshes.reduce((s, m) => s + m.userData.tris, 0), rest };
}
/* ghi tư thế (nb*10) vào xương rồi cập nhật ma trận */
function bsApply(model, pose) {
  const B = model.bones, nb = model.nb;
  for (let j = 0; j < nb; j++) { const o = j * 10, b = B[j]; b.position.set(pose[o], pose[o + 1], pose[o + 2]); b.quaternion.set(pose[o + 3], pose[o + 4], pose[o + 5], pose[o + 6]); b.scale.set(pose[o + 7], pose[o + 8], pose[o + 9]); }
}
