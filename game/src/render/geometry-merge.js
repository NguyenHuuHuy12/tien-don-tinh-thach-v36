/**
 * Gộp hình học (BufferGeometry).
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
function Wh(s, t = !1) {
  let e = s[0].index !== null,
    n = new Set(Object.keys(s[0].attributes)),
    i = new Set(Object.keys(s[0].morphAttributes)),
    r = {},
    o = {},
    a = s[0].morphTargetsRelative,
    c = new se(),
    l = 0;
  for (let u = 0; u < s.length; ++u) {
    let h = s[u],
      p = 0;
    if (e !== (h.index !== null))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            u +
            ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."
        ),
        null
      );
    for (let d in h.attributes) {
      if (!n.has(d))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              u +
              '. All geometries must have compatible attributes; make sure "' +
              d +
              '" attribute exists among all geometries, or in none of them.'
          ),
          null
        );
      (r[d] === void 0 && (r[d] = []), r[d].push(h.attributes[d]), p++);
    }
    if (p !== n.size)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            u +
            ". Make sure all geometries have the same number of attributes."
        ),
        null
      );
    if (a !== h.morphTargetsRelative)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            u +
            ". .morphTargetsRelative must be consistent throughout all geometries."
        ),
        null
      );
    for (let d in h.morphAttributes) {
      if (!i.has(d))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              u +
              ".  .morphAttributes must be consistent throughout all geometries."
          ),
          null
        );
      (o[d] === void 0 && (o[d] = []), o[d].push(h.morphAttributes[d]));
    }
    if (t) {
      let d;
      if (e) d = h.index.count;
      else if (h.attributes.position !== void 0) d = h.attributes.position.count;
      else
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              u +
              ". The geometry must have either an index or a position attribute"
          ),
          null
        );
      (c.addGroup(l, d, u), (l += d));
    }
  }
  if (e) {
    let u = 0,
      h = [];
    for (let p = 0; p < s.length; ++p) {
      let d = s[p].index;
      for (let f = 0; f < d.count; ++f) h.push(d.getX(f) + u);
      u += s[p].attributes.position.count;
    }
    c.setIndex(h);
  }
  for (let u in r) {
    let h = Ux(r[u]);
    if (!h)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " +
            u +
            " attribute."
        ),
        null
      );
    c.setAttribute(u, h);
  }
  for (let u in o) {
    let h = o[u][0].length;
    if (h === 0) break;
    ((c.morphAttributes = c.morphAttributes || {}), (c.morphAttributes[u] = []));
    for (let p = 0; p < h; ++p) {
      let d = [];
      for (let x = 0; x < o[u].length; ++x) d.push(o[u][x][p]);
      let f = Ux(d);
      if (!f)
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " +
              u +
              " morphAttribute."
          ),
          null
        );
      c.morphAttributes[u].push(f);
    }
  }
  return c;
}
function Ux(s) {
  let t,
    e,
    n,
    i = -1,
    r = 0;
  for (let l = 0; l < s.length; ++l) {
    let u = s[l];
    if (u.isInterleavedBufferAttribute)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. InterleavedBufferAttributes are not supported."
        ),
        null
      );
    if ((t === void 0 && (t = u.array.constructor), t !== u.array.constructor))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."
        ),
        null
      );
    if ((e === void 0 && (e = u.itemSize), e !== u.itemSize))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."
        ),
        null
      );
    if ((n === void 0 && (n = u.normalized), n !== u.normalized))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."
        ),
        null
      );
    if ((i === -1 && (i = u.gpuType), i !== u.gpuType))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."
        ),
        null
      );
    r += u.array.length;
  }
  let o = new t(r),
    a = 0;
  for (let l = 0; l < s.length; ++l) (o.set(s[l].array, a), (a += s[l].array.length));
  let c = new ae(o, e, n);
  return (i !== void 0 && (c.gpuType = i), c);
}
