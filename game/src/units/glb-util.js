/**
 * Tiện ích đọc GLB dùng chung: tách JSON và khối nhị phân, đọc accessor, giải nén chuỗi base64 + gzip.
 * Dùng cho mô hình nhúng trong data/ (Pháo Công Thành).
 * Thuộc bundle game: không có import/export, dùng chung phạm vi theo thứ tự trong src/manifest.json.
 */
async function gzUnpack(b64) {
  const bin = atob(b64),
    n = bin.length,
    u = new Uint8Array(n);
  for (let i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
  const ab = await new Response(
    new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))
  ).arrayBuffer();
  return new Uint8Array(ab);
}

function glbRead(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error("không phải GLB");
  const jl = dv.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jl)));
  const bo = 20 + jl + 8,
    bl = dv.getUint32(20 + jl, true);
  return { json, bin: bytes.subarray(bo, bo + bl) };
}

const GLB_COMP = {
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array,
};

const GLB_NUM = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

/* đọc accessor thành mảng liền (tôn trọng byteStride, chuẩn hóa nếu cần); trả về Float32Array hoặc kiểu gốc */
function glbAcc(g, i) {
  const a = g.json.accessors[i],
    bv = g.json.bufferViews[a.bufferView],
    C = GLB_COMP[a.componentType],
    n = GLB_NUM[a.type];
  const base = g.bin.byteOffset + (bv.byteOffset || 0) + (a.byteOffset || 0),
    sz = C.BYTES_PER_ELEMENT,
    stride = bv.byteStride || n * sz;
  const out = new C(a.count * n);
  if (stride === n * sz && base % sz === 0) {
    out.set(new C(g.bin.buffer, base, a.count * n));
    return out;
  }
  const dv = new DataView(g.bin.buffer);
  const get = {
    5126: "getFloat32",
    5123: "getUint16",
    5121: "getUint8",
    5125: "getUint32",
    5122: "getInt16",
    5120: "getInt8",
  }[a.componentType];
  for (let k = 0; k < a.count; k++)
    for (let c = 0; c < n; c++) out[k * n + c] = dv[get](base + k * stride + c * sz, true);
  return out;
}

/* ---------- ảnh bề mặt rất lớn (4096) của hai Titan ----------
   Mỗi ảnh 4096 chiếm 85 MB bộ nhớ card, hai Titan cần 341 MB. Lúc chưa có Titan trong trận thì chỉ để bản 1024 trên card (5 MB);
   khi xưởng bắt đầu lắp hoặc Titan có mặt thì giải mã bản gốc và thay vào, nên Titan nhìn thấy trong trận vẫn đúng ảnh gốc.
   st: 0 = đang dùng bản nhỏ, 1 = đang giải mã, 2 = đang dùng bản gốc. */
const BIG_NHO = 1024;
var BIG_Q = Promise.resolve();
/* đổi ảnh của một texture: phải bỏ bản cũ trên card trước vì kích thước khác nhau */
function bigSet(t, im) {
  t.dispose();
  t.onUpdate = null;
  t.image = im;
  t.needsUpdate = !0;
}
/* đưa bản gốc lên card. Lần lượt từng ảnh, mỗi ảnh một khung hình, để không khựng */
function bigWake(m) {
  for (const t of (m && m.big) || []) {
    const B = t.userData.big;
    if (B.st) continue;
    B.st = 1;
    BIG_Q = BIG_Q.then(async () => {
      if (B.st !== 1) return;
      try {
        /* máy ít bộ nhớ (từ 4 GB trở xuống) hoặc điện thoại: ảnh gốc thu còn một nửa mỗi chiều */
        const k = B.w > 2048 && glbLowMem() ? 2 : 1,
          im = await createImageBitmap(B.blob, k > 1 ? { resizeWidth: B.w / k, resizeHeight: B.h / k, resizeQuality: "high" } : {});
        if (B.st !== 1) return im.close();
        bigSet(t, im);
        /* đã lên card thì bỏ bản giải mã trong RAM (64 MB mỗi ảnh) */
        t.onUpdate = () => setTimeout(() => im.close(), 0);
        B.st = 2;
        vt.renderer.initTexture(t);
      } catch (e) {
        /* thiếu bộ nhớ để giải mã: dùng tiếp bản nhỏ, không làm hỏng trận */
        console.warn("Không giải mã được ảnh gốc của Titan, dùng bản nhỏ: " + (e && e.message));
        B.st === 2 && bigSet(t, B.nho);
        B.st = 3;
      }
      await new Promise((ok) => setTimeout(ok, 40));
    });
  }
}
/* trả bộ nhớ card: về bản nhỏ */
function bigRest(m) {
  for (const t of (m && m.big) || []) {
    const B = t.userData.big;
    if (!B.st) continue;
    B.st === 2 && bigSet(t, B.nho);
    B.st = 0;
  }
}
/* mỗi giây một lần: trận có Titan (hoặc xưởng đang lắp) thì thức, lâu không còn chiếc nào thì ngủ */
function bigNeed(g, now) {
  for (const [m, type] of [[TTA, "titan"], [T6M, "titan36"]]) {
    if (!m || !m.big) continue;
    if (g.defs.some((d) => d.type === type) || g.works.some((w) => w.jobs && w.jobs[0] && w.jobs[0].type === type)) m.bigT = now;
    if (now - (m.bigT ?? -99) < 1) bigWake(m);
    else if (now - (m.bigT ?? -99) > 20) bigRest(m);
  }
}

var glbLowMem = () => (navigator.deviceMemory || 8) <= 4 || matchMedia("(pointer: coarse)").matches;
/* ảnh và vật liệu của một GLB (map, normalMap, roughness/metalness, emissive) */
async function glbMats(g, wrap = (m) => m, opt = {}) {
  const J = g.json;
  const imgs = await Promise.all(
    (J.images || []).map(async (im) => {
      const bv = J.bufferViews[im.bufferView],
        o = g.bin.byteOffset + (bv.byteOffset || 0);
      /* opt.bitmap: giải mã thành ImageBitmap và giải phóng bản trong RAM ngay sau khi đã đưa lên GPU (ảnh rất lớn) */
      if (opt.bitmap && typeof createImageBitmap === "function") {
        const blob = new Blob([g.bin.buffer.slice(o, o + bv.byteLength)], { type: im.mimeType });
        try {
          const b = await createImageBitmap(blob);
          if (b.width <= BIG_NHO) return b;
          /* ảnh rất lớn: giữ tệp nén và một bản nhỏ; bản gốc chỉ giải mã khi trong trận thật sự có Titan (bigNeed) */
          const s = await createImageBitmap(b, { resizeWidth: BIG_NHO, resizeHeight: Math.round((b.height / b.width) * BIG_NHO), resizeQuality: "high" });
          s.big = { blob, w: b.width, h: b.height };
          b.close();
          return s;
        } catch (e) {}
      }
      const url = URL.createObjectURL(
        new Blob([g.bin.buffer.slice(o, o + bv.byteLength)], { type: im.mimeType })
      );
      const img = new Image();
      img.src = url;
      await img.decode();
      URL.revokeObjectURL(url);
      return img;
    })
  );
  const tex = (i, srgb) => {
    const t = new In(imgs[J.textures[i].source]);
    t.flipY = !1;
    t.colorSpace = srgb ? "srgb" : "";
    t.wrapS = t.wrapT = 1e3;
    t.anisotropy = 4;
    t.needsUpdate = !0;
    if (t.image && t.image.big) {
      t.userData.big = { ...t.image.big, nho: t.image, st: 0 };
      (opt.big ||= []).includes(t) || opt.big.push(t);
    }
    return t;
  };
  return J.materials.map((m) => {
    const p = m.pbrMetallicRoughness || {},
      bc = p.baseColorFactor || [1, 1, 1, 1],
      em = m.emissiveFactor || [0, 0, 0],
      es = m.extensions?.KHR_materials_emissive_strength?.emissiveStrength ?? 1;
    const mat = new jn({
      color: new Lt(bc[0], bc[1], bc[2]),
      metalness: p.metallicFactor ?? 1,
      roughness: p.roughnessFactor ?? 1,
    });
    if (p.baseColorTexture) mat.map = tex(p.baseColorTexture.index, !0);
    if (p.metallicRoughnessTexture)
      mat.roughnessMap = mat.metalnessMap = tex(p.metallicRoughnessTexture.index, !1);
    if (m.normalTexture) mat.normalMap = tex(m.normalTexture.index, !1);
    if (m.emissiveTexture) mat.emissiveMap = tex(m.emissiveTexture.index, !0);
    mat.emissive = new Lt(em[0], em[1], em[2]);
    mat.emissiveIntensity = Math.min(es, 3);
    mat.side = m.doubleSided ? 2 : 0;
    mat.name = m.name || "";
    mat.envMapIntensity = 0.9;
    return wrap(mat);
  });
}

/* dựng cả cảnh GLB có xương: nút (xương hoặc Object3D), lưới da (SkinnedMesh) và lưới thường gắn vào nút,
   cùng các clip hoạt ảnh (AnimationClip của three). Tên nút không được chứa . : / [ ] */
async function glbScene(bytes, wrap, opt = {}) {
  opt.big = [];
  const g = glbRead(bytes),
    J = g.json,
    N = J.nodes,
    jointSet = new Set((J.skins || []).flatMap((k) => k.joints)),
    mats = await glbMats(g, wrap, opt);
  const objs = N.map((nd, i) => {
    const o = jointSet.has(i) ? new bh() : new Ue();
    o.name = nd.name || "n" + i;
    nd.translation && o.position.fromArray(nd.translation);
    nd.rotation && o.quaternion.fromArray(nd.rotation);
    nd.scale && o.scale.fromArray(nd.scale);
    return o;
  });
  N.forEach((nd, i) => (nd.children || []).forEach((c) => objs[i].add(objs[c])));
  const root = new te();
  for (const i of J.scenes[J.scene || 0].nodes) root.add(objs[i]);
  root.updateMatrixWorld(!0);
  const geoOf = (p) => {
    const geo = new se();
    geo.setAttribute("position", new ae(glbAcc(g, p.attributes.POSITION), 3));
    p.attributes.NORMAL !== void 0 && geo.setAttribute("normal", new ae(glbAcc(g, p.attributes.NORMAL), 3));
    p.attributes.TEXCOORD_0 !== void 0 && geo.setAttribute("uv", new ae(glbAcc(g, p.attributes.TEXCOORD_0), 2));
    if (p.attributes.JOINTS_0 !== void 0) {
      geo.setAttribute("skinIndex", new ae(new Uint16Array(glbAcc(g, p.attributes.JOINTS_0)), 4));
      let w = glbAcc(g, p.attributes.WEIGHTS_0);
      w instanceof Float32Array || (w = Float32Array.from(w, (x) => x / 255));
      geo.setAttribute("skinWeight", new ae(w, 4));
    }
    p.indices !== void 0 && geo.setIndex(new ae(glbAcc(g, p.indices), 1));
    p.attributes.NORMAL === void 0 && geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return geo;
  };
  /* thường chỉ một bộ xương; sĩ quan cầm cờ (V58) có thêm bộ xương riêng của lá cờ */
  const skeletons = (J.skins || []).map((skin) => {
      const ibm = glbAcc(g, skin.inverseBindMatrices);
      return new Mu(
        skin.joints.map((n) => objs[n]),
        skin.joints.map((_, i) => new Kt().fromArray(ibm, i * 16))
      );
    }),
    skeleton = skeletons[0] || null;
  let tris = 0;
  const meshes = [];
  N.forEach((nd, i) => {
    if (!("mesh" in nd)) return;
    for (const p of J.meshes[nd.mesh].primitives) {
      const geo = geoOf(p),
        sk = "skin" in nd && geo.attributes.skinIndex,
        m = sk ? new _u(geo, mats[p.material ?? 0]) : new Jt(geo, mats[p.material ?? 0]);
      m.frustumCulled = !1;
      tris += (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
      if (sk) {
        m.name = nd.name || "";
        root.add(m);
        m.bind(skeletons[nd.skin], new Kt());
      } else objs[i].add(m);
      meshes.push(m);
    }
  });
  const clips = {};
  for (const a of J.animations || []) {
    const tracks = [];
    for (const c of a.channels) {
      const s = a.samplers[c.sampler],
        nm = N[c.target.node].name,
        t = glbAcc(g, s.input),
        v = glbAcc(g, s.output);
      if (c.target.path === "rotation") tracks.push(new Kr(nm + ".quaternion", t, v));
      else if (c.target.path === "translation") tracks.push(new Xo(nm + ".position", t, v));
      else if (c.target.path === "scale") tracks.push(new Xo(nm + ".scale", t, v));
    }
    clips[a.name] = new $o(a.name, -1, tracks);
  }
  const by = {};
  objs.forEach((o) => (by[o.name] = o));
  return { root, objs, by, meshes, mats, skeleton, clips, tris, big: opt.big };
}
/* Mô hình hàng nghìn mảnh (Titan): mỗi khung chỉ tính vị trí cho nhánh đang hiện, và chỉ dựng lại ma trận riêng của mảnh có hoạt ảnh
   hoặc được mã chỉnh tư thế (live: tập tên các mảnh đó). Cần vị trí của một mảnh đang ẩn thì gọi getWorldPosition: hàm đó tự tính lên tới gốc. */
function glbLean(root, live) {
  const upd = function (f) {
    if (!this.visible) return;
    this.matrixAutoUpdate && this.updateMatrix();
    if (this.matrixWorldNeedsUpdate || f) {
      this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
      this.matrixWorldNeedsUpdate = !1;
      f = !0;
    }
    const L = this.children;
    for (let i = 0; i < L.length; i++) L[i].updateMatrixWorld(f);
  };
  root.traverse((o) => {
    if (o === root) return;
    live.has(o.name) || (o.updateMatrix(), (o.matrixAutoUpdate = !1));
    o.isSkinnedMesh || (o.updateMatrixWorld = upd);
  });
}

/* ---------- nhiều đơn vị cùng một mô hình có xương ---------- */
/* Bản sao của mô hình m: lưới, ảnh và clip dùng chung, còn khung xương, bộ trộn hoạt ảnh và trạng thái là riêng.
   own: tên các vật liệu phải tách riêng vì độ sáng đổi theo từng đơn vị. */
function glbTwin(m, own) {
  const root = m.root.clone(!0),
    a = [],
    b = [],
    mats = new Map();
  m.root.traverse((o) => a.push(o));
  root.traverse((o) => b.push(o));
  const at = new Map(a.map((o, i) => [o, b[i]]));
  const sk = new Map();
  a.forEach((o, i) => {
    const q = b[i];
    if (!o.isMesh) return;
    q.frustumCulled = !1;
    if (own.includes(o.material.name)) {
      mats.has(o.material.name) || mats.set(o.material.name, mqMat(o.material.clone()));
      q.material = mats.get(o.material.name);
    }
    if (!o.isSkinnedMesh) return;
    sk.has(o.skeleton) || sk.set(o.skeleton, new Mu(o.skeleton.bones.map((x) => at.get(x)), o.skeleton.boneInverses));
    q.bind(sk.get(o.skeleton), o.bindMatrix);
  });
  const t = { root, act: {}, by: {}, own: mats, mixer: new yp(root), st: null };
  root.visible = !1;
  for (const k in m.by) t.by[k] = at.get(m.by[k]);
  for (const k in m.clips) {
    const c = t.mixer.clipAction(m.clips[k]);
    c.play();
    c.setEffectiveWeight(0);
    t.act[k] = c;
  }
  return t;
}
/* Mượn một bản mô hình cho đơn vị M trong khung hình này. Bản gốc cho đơn vị đầu tiên, thiếu thì nhân thêm; đơn vị rời màn hình hoặc
   chết thì bản của nó về kho để đơn vị khác dùng lại (glbFree gọi ở cuối mỗi khung). prep: việc phải làm một lần cho mỗi bản. */
function glbBody(m, M, scene, prep, own = []) {
  const P = (m.pool ||= { use: new Map(), free: [], n: 0 });
  let t = P.use.get(M);
  if (!t) {
    t = P.free.pop();
    if (!t) {
      t = P.n++ ? glbTwin(m, own) : m;
      scene.add(t.root);
      prep && prep(t);
    }
    t.st = { key: "", from: "", fade: 1, fromT: 0, ph: (M.id * 0.37) % 1 };
    P.use.set(M, t);
  }
  t.seen = !0;
  t.root.visible = !0;
  return t;
}
function glbFree(m, hide) {
  if (!m || !m.pool) return;
  for (const [M, t] of m.pool.use) {
    if (!t.seen) {
      t.root.visible = !1;
      hide && hide(t);
      m.pool.use.delete(M);
      m.pool.free.push(t);
    }
    t.seen = !1;
  }
}
