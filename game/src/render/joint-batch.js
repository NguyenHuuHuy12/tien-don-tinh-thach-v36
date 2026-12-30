/**
 * Lô vẽ gộp khớp: mỗi loại quân, quái, công trình là MỘT lưới duy nhất, vẽ bằng một lệnh cho mọi con cùng loại.
 *  - bakeOne: gộp lưới của mọi khớp, nhập các đỉnh trùng nhau (có bảng chỉ số), mỗi đỉnh mang số thứ tự khớp (aJ).
 *  - jointMat: bản sao của vật liệu gốc, đọc ma trận khớp từ một ảnh dữ liệu (mỗi con một hàng, mỗi khớp 3 điểm ảnh = 3 hàng ma trận).
 *    Mã đổ bóng gốc giữ nguyên: biến instanceMatrix chỉ đổi nguồn từ thuộc tính sang ảnh.
 *  - Tam giác khuất: data/mo_hinh/khuat.js đánh dấu tam giác luôn bị phần khác của mô hình che kín (mọi tư thế, mọi hướng). Bỏ chúng, hình không đổi.
 *  - Mức chi tiết rút gọn (LOD): data/mo_hinh/lod.js có sẵn các bảng chỉ số rút gọn kèm sai số lớn nhất (theo đơn vị mô hình); mỗi khung chọn mức ít tam giác nhất
 *    mà sai số trên màn hình vẫn dưới ngưỡng. "đẹp nhất": ngưỡng 0,6 điểm ảnh, mắt không phân biệt được (con bọ cao 50 điểm ảnh không cần 14 nghìn tam giác);
 *    "nhẹ máy": 0,95 điểm ảnh. Phóng gần thì vẽ đủ lưới gốc. Không có tệp hoặc lưới đã đổi (số đỉnh, dấu vết không khớp) thì luôn vẽ lưới gốc.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const BK_SIZE = { position: 3, normal: 3, uv: 2, color: 3, emis: 3, tx: 1, occl: 1, restPos: 3, restNormal: 3 };
/* sai số cho phép trên màn hình (điểm ảnh thật) và số điểm ảnh trên một ô của khung đang vẽ (0 = vẽ đủ chi tiết) */
const lodErr = () => (HINH_NHE ? 0.95 : 0.6);
var LOD_PX = 0;
/* các thuộc tính mà vật liệu thật sự đọc: bỏ phần thừa cho nhẹ bộ nhớ */
function bkNames(mat, has) {
  let n = ["position", "normal", "uv"];
  if (mat && mat.isShaderMaterial) for (let m of mat.vertexShader.matchAll(/attribute\s+\w+\s+(\w+)/g)) n.includes(m[1]) || n.push(m[1]);
  else if (!mat || !mat.userData.art) n.push("color", "emis", "tx");
  return n.filter((k) => has[k]);
}
/* dấu vết của lưới: để biết bảng LOD có đúng là của lưới này không */
function bkMark(P, n) {
  let h = 2166136261 ^ n;
  for (let i = 0; i < 97; i++) {
    let k = Math.floor((i * n) / 97) * 3;
    h = Math.imul(h ^ Math.round(P[k] * 50), 16777619) ^ Math.round(P[k + 1] * 50);
    h = Math.imul(h ^ Math.round(P[k + 2] * 50), 16777619);
  }
  return h >>> 0;
}
/* bảng chỉ số rút gọn: số nguyên độ dài thay đổi, mỗi số là hiệu so với số trước (zigzag) */
function lodRead(q) {
  let u = new Uint8Array(Fh(q.i)),
    o = new Uint32Array(q.c),
    p = 0,
    k = 0;
  for (let i = 0; i < q.c; i++) {
    let d = 0,
      m = 1,
      b;
    do {
      b = u[k++];
      d += (b & 127) * m;
      m *= 128;
    } while (b > 127);
    p += d & 1 ? -((d + 1) / 2) : d / 2;
    o[i] = p;
  }
  return o;
}
/* tải bảng mô hình rút gọn, trước khi dựng lưới */
function lodLoad() {
  return new Promise((ok) => {
    let s = document.createElement("script");
    s.src = "data/mo_hinh/lod.js";
    s.onload = s.onerror = () => ok();
    document.head.appendChild(s);
  });
}
/* danh sách góc của những tam giác không bị che kín (mỗi tam giác một bit) */
function khuatRead(b, total) {
  let u = new Uint8Array(Fh(b)),
    o = new Uint32Array(total),
    k = 0;
  for (let q = 0, n = total / 3; q < n; q++) (u[q >> 3] >> (q & 7)) & 1 && ((o[k] = q * 3), (o[k + 1] = q * 3 + 1), (o[k + 2] = q * 3 + 2), (k += 3));
  return o.subarray(0, k);
}
/* gộp các khớp thành một lưới có chỉ số; trả về null nếu không có gì */
/* tach: khớp → [khớp mới, cao độ]: đỉnh nằm dưới cao độ đó (hệ của khớp) theo khớp mới. Thứ tự đỉnh giữ nguyên nên bảng LOD, tam giác khuất vẫn dùng được */
function bkMerge(list, use, names, lod, tach) {
  let total = 0;
  for (let j of use) list[j] && (total += list[j].attributes.position.count);
  if (!total) return null;
  let src = {},
    joint = new Uint16Array(total),
    o = 0;
  for (let n of names) src[n] = new Float32Array(total * BK_SIZE[n]);
  use.forEach((j, q) => {
    let g = list[j];
    if (!g) return;
    let c = g.attributes.position.count;
    for (let n of names) {
      let a = g.attributes[n];
      a && src[n].set(a.array.length === c * BK_SIZE[n] ? a.array : a.array.subarray(0, c * BK_SIZE[n]), o * BK_SIZE[n]);
    }
    joint.fill(q, o, o + c);
    const t = tach && tach.get(j);
    if (t) {
      const moi = use.indexOf(t[0]),
        P = g.attributes.position.array;
      for (let i = 0; i < c; i++) P[i * 3 + 1] < t[1] && (joint[o + i] = moi);
    }
    o += c;
  });
  let mark = bkMark(src.position, total),
    /* pháp tuyến về số nguyên 8 bit (nguồn vốn là 8 bit) */
    pack = (a) => {
      let v = new Int8Array(total * 4);
      for (let i = 0, k = 0; i < total; i++, k += 3) {
        let x = a[k],
          y = a[k + 1],
          z = a[k + 2],
          l = 127 / (Math.sqrt(x * x + y * y + z * z) || 1);
        v[i * 4] = Math.round(x * l);
        v[i * 4 + 1] = Math.round(y * l);
        v[i * 4 + 2] = Math.round(z * l);
      }
      return v;
    },
    keys = [],
    out = {};
  for (let n of names) {
    if (n === "normal" || n === "restNormal") {
      let v = pack(src[n]);
      out[n] = [v, 4, !0];
      keys.push([new Int32Array(v.buffer), 1]);
    } else {
      let v = src[n];
      for (let i = 0; i < v.length; i++) v[i] += 0; /* -0 thành 0 để so khớp theo bit */
      out[n] = [v, BK_SIZE[n], !1];
      keys.push([new Int32Array(v.buffer), BK_SIZE[n]]);
    }
  }
  src = null;
  /* nhập đỉnh trùng: bảng băm địa chỉ mở, so theo bit của mọi thuộc tính và số khớp */
  let cap = 1;
  for (; cap < total * 2;) cap <<= 1;
  let tab = new Int32Array(cap).fill(-1),
    remap = new Uint32Array(total),
    first = new Uint32Array(total),
    nu = 0,
    nk = keys.length;
  for (let i = 0; i < total; i++) {
    let h = Math.imul(joint[i] + 1, 0x9e3779b1);
    for (let k = 0; k < nk; k++) {
      let a = keys[k][0],
        s = keys[k][1];
      for (let c = i * s, e = c + s; c < e; c++) (h = Math.imul(h ^ a[c], 16777619)), (h ^= h >>> 13);
    }
    h = (h ^ (h >>> 16)) & (cap - 1);
    for (;;) {
      let u = tab[h];
      if (u < 0) {
        tab[h] = nu;
        first[nu] = i;
        remap[i] = nu++;
        break;
      }
      let f = first[u],
        ok = joint[f] === joint[i];
      for (let k = 0; ok && k < nk; k++) {
        let a = keys[k][0],
          s = keys[k][1];
        for (let c = 0; c < s; c++)
          if (a[f * s + c] !== a[i * s + c]) {
            ok = !1;
            break;
          }
      }
      if (ok) {
        remap[i] = u;
        break;
      }
      h = (h + 1) & (cap - 1);
    }
  }
  let g = new se(),
    J = new Float32Array(nu);
  for (let i = 0; i < nu; i++) J[i] = joint[first[i]];
  for (let n of names) {
    let [a, s, norm] = out[n],
      v = new a.constructor(nu * s);
    for (let i = 0; i < nu; i++) for (let c = 0, f = first[i] * s; c < s; c++) v[i * s + c] = a[f + c];
    if (n === "uv") {
      /* toạ độ ảnh trong [0, 1] vốn là số nguyên 16 bit: trả về đúng dạng đó */
      let fit = !0;
      for (let i = 0; i < v.length && fit; i++) {
        let q = v[i] * 65535;
        (v[i] < 0 || v[i] > 1 || Math.abs(q - Math.round(q)) > 0.01) && (fit = !1);
      }
      if (fit) (v = Uint16Array.from(v, (q) => Math.round(q * 65535))), (norm = !0);
    }
    g.setAttribute(n, new ae(v, s, norm));
  }
  g.setAttribute("aJ", new ae(J, 1));
  /* bảng chỉ số: lưới gốc rồi tới các mức rút gọn nối đuôi */
  let L = (lod && window.__LOD && window.__LOD[lod]) || null,
    lv = [{ at: 0, n: total, err: 0 }],
    K = (lod && window.__KHUAT && window.__KHUAT[lod]) || null;
  L && (L.n !== total || L.h !== mark) && (L = null);
  K && (K.n !== total || K.h !== mark) && (K = null);
  /* mức 1 (sai số 0): lưới gốc trừ tam giác khuất */
  let extra = (K ? [khuatRead(K.b, total)] : []).concat(L ? L.lv.map((q) => lodRead(q)) : []),
    all = new (nu > 65535 ? Uint32Array : Uint16Array)(total + extra.reduce((s, q) => s + q.length, 0)),
    at = total;
  for (let i = 0; i < total; i++) all[i] = remap[i];
  extra.forEach((q, k) => {
    for (let i = 0; i < q.length; i++) all[at + i] = remap[q[i]];
    lv.push({ at, n: q.length, err: K && !k ? 0 : L.lv[k - (K ? 1 : 0)].e });
    at += q.length;
  });
  L && (window.__LOD[lod] = null); // đã giải mã, bỏ bản chữ
  K && (window.__KHUAT[lod] = null);
  g.setIndex(new ae(all, 1));
  g.userData = { lv, mark, total };
  return g;
}
/* dựng (một lần) lưới gộp của một mô hình đã nướng; bỏ lưới rời của từng khớp để nhẹ bộ nhớ */
function bakeOne(b) {
  if (b.one) return b.one;
  let use = [];
  for (let j = 0; j < b.joints; j++) (b.geos[j] || b.glass[j]) && use.push(j);
  if (b.tach) for (let [j] of b.tach.values()) use.push(j);
  let has = (use.map((j) => b.geos[j]).find(Boolean) || { attributes: {} }).attributes;
  b.one = {
    use: Int16Array.from(use),
    solid: bkMerge(b.geos, use, bkNames(b.art, has), b.key, b.tach),
    glass: bkMerge(b.glass, use, ["position", "color"]),
  };
  b.geos = b.glass = null;
  if (b.one.solid) {
    const v = b.one.solid.userData.lv;
    b.trisV = (v[1] && v[1].err === 0 ? v[1].n : v[0].n) / 3; // số mặt thật sự phải vẽ
  }
  return b.one;
}
/* bản sao vật liệu đọc ma trận khớp từ ảnh dữ liệu */
const JB_HEAD = `#define USE_INSTANCING
uniform highp sampler2D jTex;
attribute float aJ;
mat4 instanceMatrix;
`;
const JB_MAIN = ` { int jx = int(aJ + 0.5) * 3;
  vec4 ja = texelFetch(jTex, ivec2(jx, gl_InstanceID), 0), jb = texelFetch(jTex, ivec2(jx + 1, gl_InstanceID), 0), jc = texelFetch(jTex, ivec2(jx + 2, gl_InstanceID), 0);
  instanceMatrix = mat4(ja.x, jb.x, jc.x, 0.0, ja.y, jb.y, jc.y, 0.0, ja.z, jb.z, jc.z, 0.0, ja.w, jb.w, jc.w, 1.0); }
`;
/* da hai khớp (linh-moi.js): aS = khớp thứ nhất, khớp thứ hai, phần của khớp thứ nhất (0..255). Đỉnh nằm ở tư thế gốc của cả người, jGoc = chỗ của từng khớp ở tư thế ấy: ma trận vẫn tính theo gốc khớp như lưới thường nên trộn hai động tác không làm tay văng ra */
const JB_HEAD2 = `#define USE_INSTANCING
uniform highp sampler2D jTex;
attribute vec4 aS;
uniform vec3 jGoc[21];
mat4 instanceMatrix;
mat4 jbLay(float j) { int ji = int(j + 0.5), jx = ji * 3; vec4 jg = vec4(-jGoc[ji], 1.0);
  vec4 ja = texelFetch(jTex, ivec2(jx, gl_InstanceID), 0), jb = texelFetch(jTex, ivec2(jx + 1, gl_InstanceID), 0), jc = texelFetch(jTex, ivec2(jx + 2, gl_InstanceID), 0);
  return mat4(ja.x, jb.x, jc.x, 0.0, ja.y, jb.y, jc.y, 0.0, ja.z, jb.z, jc.z, 0.0, dot(ja, jg), dot(jb, jg), dot(jc, jg), 1.0); }
`;
const JB_MAIN2 = ` instanceMatrix = jbLay(aS.x);
  if (aS.z < 254.5) { float jw = aS.z / 255.0; instanceMatrix = instanceMatrix * jw + jbLay(aS.y) * (1.0 - jw); }
`;
var jbVert = (v, hai) => (hai ? JB_HEAD2 : JB_HEAD) + v.replace(/void\s+main\s*\(\s*\)\s*\{/, (q) => q + (hai ? JB_MAIN2 : JB_MAIN));
/* hai: lưới có da hai khớp, là chỗ của các khớp ở tư thế gốc (jGoc) */
function jointMat(src, tex, hai = null) {
  let m = src.clone(),
    U = { value: tex },
    H = hai && { value: hai };
  if (src.isShaderMaterial) {
    m.uniforms = { ...src.uniforms, jTex: U };
    H && (m.uniforms.jGoc = H);
    /* thân đặc: đánh dấu điểm ảnh của thân (xem thanDau trong mau-quan.js) để viền không tô lên thân */
    if (!src.transparent && src.blending === 1) {
      const k = m.fragmentShader.lastIndexOf("}");
      m.uniforms.thanA = THAN;
      m.fragmentShader = "uniform float thanA;\n" + m.fragmentShader.slice(0, k) + " gl_FragColor.a = thanA;\n}\n";
    }
    m.vertexShader = jbVert(src.vertexShader, hai);
  } else {
    let f = src.onBeforeCompile,
      key = src.customProgramCacheKey();
    m.onBeforeCompile = (o, r) => {
      f.call(src, o, r);
      thanDau(o);
      o.uniforms.jTex = U;
      H && (o.uniforms.jGoc = H);
      o.vertexShader = jbVert(o.vertexShader, hai);
    };
    m.customProgramCacheKey = () => key + (hai ? "|jb2" : "|jb");
  }
  return m;
}
/* ảnh dữ liệu chứa ma trận khớp: rộng = 3 điểm ảnh mỗi khớp, cao = số con tối đa; mỗi khung chỉ gửi đúng số hàng đang dùng */
const JT_ALL = new Set();
class JointTex {
  constructor(nj, cap) {
    JT_ALL.add(this);
    this.w = nj * 12;
    this.cap = cap;
    this.data = new Float32Array(this.w * cap);
    let t = (this.tex = new Ln(this.data, nj * 3, cap, 1023, 1015)); /* RGBA, số thực 32 bit, lọc điểm gần nhất */
    this.up = !1;
    t.onUpdate = () => (this.up = !0);
    t.needsUpdate = !0;
  }
  /* nới lên cap hàng, giữ nguyên các hàng đã ghi trong khung này */
  lon(cap) {
    let d = new Float32Array(this.w * cap);
    d.set(this.data);
    this.data = d;
    this.cap = cap;
    this.tex.dispose();
    this.tex.image = { data: d, width: this.w / 4, height: cap };
    this.up = !1;
    this.tex.needsUpdate = !0;
  }
  send(n) {
    /* lần đầu gửi trọn để cấp phát đủ chiều cao, các lần sau chỉ gửi n hàng */
    this.tex.image.height = this.up ? Math.max(1, Math.min(n, this.cap)) : this.cap;
    this.tex.needsUpdate = !0;
  }
}
/* đặt mức chi tiết cho lưới g theo số điểm ảnh trên một đơn vị mô hình */
function lodPick(g, lv, px) {
  let k = lv[1] && lv[1].err === 0 ? 1 : 0,
    E = px > 0 ? lodErr() / px : 0;
  for (let i = k + 1; i < lv.length; i++) lv[i].err < E && lv[i].n < lv[k].n && (k = i);
  g.setDrawRange(lv[k].at, lv[k].n);
  return k;
}
/* một lưới vẽ theo lô dùng chung thuộc tính với lưới gốc */
function jbMesh(geo, mat, order) {
  let g = new as();
  for (let k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
  g.setIndex(geo.index);
  g.instanceCount = 0;
  let m = new Jt(g, mat);
  m.frustumCulled = !1;
  m.visible = !1;
  m.matrixAutoUpdate = !1;
  m.matrixWorldAutoUpdate = !1;
  order && (m.renderOrder = order);
  return m;
}
