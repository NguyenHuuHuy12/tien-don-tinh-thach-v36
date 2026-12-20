/**
 * Bao lồi và hình học liên quan (từ Three.js addons), dùng cho khối đá.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Af = class extends Ni {
  constructor(t = null) {
    super();
    let e = new Wn();
    e.deleteAttribute("uv");
    let n = new jn({ side: li }),
      i = new jn(),
      r = 5;
    t !== null && t._useLegacyLights === !1 && (r = 900);
    let o = new ec(16777215, r, 28, 2);
    (o.position.set(0.418, 16.199, 0.3), this.add(o));
    let a = new Jt(e, n);
    (a.position.set(-0.757, 13.219, 0.717), a.scale.set(31.713, 28.305, 28.591), this.add(a));
    let c = new Jt(e, i);
    (c.position.set(-10.906, 2.009, 1.846),
      c.rotation.set(0, -0.195, 0),
      c.scale.set(2.328, 7.905, 4.651),
      this.add(c));
    let l = new Jt(e, i);
    (l.position.set(-5.607, -0.754, -0.758),
      l.rotation.set(0, 0.994, 0),
      l.scale.set(1.97, 1.534, 3.955),
      this.add(l));
    let u = new Jt(e, i);
    (u.position.set(6.167, 0.857, 7.803),
      u.rotation.set(0, 0.561, 0),
      u.scale.set(3.927, 6.285, 3.687),
      this.add(u));
    let h = new Jt(e, i);
    (h.position.set(-2.017, 0.018, 6.124),
      h.rotation.set(0, 0.333, 0),
      h.scale.set(2.002, 4.566, 2.064),
      this.add(h));
    let p = new Jt(e, i);
    (p.position.set(2.291, -0.756, -2.621),
      p.rotation.set(0, -0.286, 0),
      p.scale.set(1.546, 1.552, 1.496),
      this.add(p));
    let d = new Jt(e, i);
    (d.position.set(-2.193, -0.369, -5.547),
      d.rotation.set(0, 0.516, 0),
      d.scale.set(3.875, 3.487, 2.986),
      this.add(d));
    let f = new Jt(e, pc(50));
    (f.position.set(-16.116, 14.37, 8.208), f.scale.set(0.1, 2.428, 2.739), this.add(f));
    let x = new Jt(e, pc(50));
    (x.position.set(-16.109, 18.021, -8.207), x.scale.set(0.1, 2.425, 2.751), this.add(x));
    let g = new Jt(e, pc(17));
    (g.position.set(14.904, 12.198, -1.832), g.scale.set(0.15, 4.265, 6.331), this.add(g));
    let m = new Jt(e, pc(43));
    (m.position.set(-0.462, 8.89, 14.52), m.scale.set(4.38, 5.441, 0.088), this.add(m));
    let y = new Jt(e, pc(20));
    (y.position.set(3.235, 11.486, -12.541), y.scale.set(2.5, 2, 0.1), this.add(y));
    let b = new Jt(e, pc(100));
    (b.position.set(0, 20, 0), b.scale.set(1, 0.1, 1), this.add(b));
  }
  dispose() {
    let t = new Set();
    this.traverse((e) => {
      e.isMesh && (t.add(e.geometry), t.add(e.material));
    });
    for (let e of t) e.dispose();
  }
};
function pc(s) {
  let t = new Qe();
  return (t.color.setScalar(s), t);
}
var zf = 0;
var sS = 1;
var rS = new nt();
var Nx = new Uh();
var wm = new ns();
var Bx = new nt();
var kf = new _s();
var Rf = class {
  constructor() {
    ((this.tolerance = -1),
      (this.faces = []),
      (this.newFaces = []),
      (this.assigned = new Cf()),
      (this.unassigned = new Cf()),
      (this.vertices = []));
  }
  setFromPoints(t) {
    if (t.length >= 4) {
      this.makeEmpty();
      for (let e = 0, n = t.length; e < n; e++) this.vertices.push(new Sm(t[e]));
      this.compute();
    }
    return this;
  }
  setFromObject(t) {
    let e = [];
    return (
      t.updateMatrixWorld(!0),
      t.traverse(function (n) {
        let i = n.geometry;
        if (i !== void 0) {
          let r = i.attributes.position;
          if (r !== void 0)
            for (let o = 0, a = r.count; o < a; o++) {
              let c = new nt();
              (c.fromBufferAttribute(r, o).applyMatrix4(n.matrixWorld), e.push(c));
            }
        }
      }),
      this.setFromPoints(e)
    );
  }
  containsPoint(t) {
    let e = this.faces;
    for (let n = 0, i = e.length; n < i; n++)
      if (e[n].distanceToPoint(t) > this.tolerance) return !1;
    return !0;
  }
  intersectRay(t, e) {
    let n = this.faces,
      i = -1 / 0,
      r = 1 / 0;
    for (let o = 0, a = n.length; o < a; o++) {
      let c = n[o],
        l = c.distanceToPoint(t.origin),
        u = c.normal.dot(t.direction);
      if (l > 0 && u >= 0) return null;
      let h = u !== 0 ? -l / u : 0;
      if (!(h <= 0) && (u > 0 ? (r = Math.min(h, r)) : (i = Math.max(h, i)), i > r)) return null;
    }
    return (i !== -1 / 0 ? t.at(i, e) : t.at(r, e), e);
  }
  intersectsRay(t) {
    return this.intersectRay(t, rS) !== null;
  }
  makeEmpty() {
    return ((this.faces = []), (this.vertices = []), this);
  }
  addVertexToFace(t, e) {
    return (
      (t.face = e),
      e.outside === null ? this.assigned.append(t) : this.assigned.insertBefore(e.outside, t),
      (e.outside = t),
      this
    );
  }
  removeVertexFromFace(t, e) {
    return (
      t === e.outside &&
        (t.next !== null && t.next.face === e ? (e.outside = t.next) : (e.outside = null)),
      this.assigned.remove(t),
      this
    );
  }
  removeAllVerticesFromFace(t) {
    if (t.outside !== null) {
      let e = t.outside,
        n = t.outside;
      for (; n.next !== null && n.next.face === t;) n = n.next;
      return (this.assigned.removeSubList(e, n), (e.prev = n.next = null), (t.outside = null), e);
    }
  }
  deleteFaceVertices(t, e) {
    let n = this.removeAllVerticesFromFace(t);
    if (n !== void 0)
      if (e === void 0) this.unassigned.appendChain(n);
      else {
        let i = n;
        do {
          let r = i.next;
          (e.distanceToPoint(i.point) > this.tolerance
            ? this.addVertexToFace(i, e)
            : this.unassigned.append(i),
            (i = r));
        } while (i !== null);
      }
    return this;
  }
  resolveUnassignedPoints(t) {
    if (this.unassigned.isEmpty() === !1) {
      let e = this.unassigned.first();
      do {
        let n = e.next,
          i = this.tolerance,
          r = null;
        for (let o = 0; o < t.length; o++) {
          let a = t[o];
          if (a.mark === zf) {
            let c = a.distanceToPoint(e.point);
            if ((c > i && ((i = c), (r = a)), i > 1e3 * this.tolerance)) break;
          }
        }
        (r !== null && this.addVertexToFace(e, r), (e = n));
      } while (e !== null);
    }
    return this;
  }
  computeExtremes() {
    let t = new nt(),
      e = new nt(),
      n = [],
      i = [];
    for (let r = 0; r < 3; r++) n[r] = i[r] = this.vertices[0];
    (t.copy(this.vertices[0].point), e.copy(this.vertices[0].point));
    for (let r = 0, o = this.vertices.length; r < o; r++) {
      let a = this.vertices[r],
        c = a.point;
      for (let l = 0; l < 3; l++)
        c.getComponent(l) < t.getComponent(l) && (t.setComponent(l, c.getComponent(l)), (n[l] = a));
      for (let l = 0; l < 3; l++)
        c.getComponent(l) > e.getComponent(l) && (e.setComponent(l, c.getComponent(l)), (i[l] = a));
    }
    return (
      (this.tolerance =
        3 *
        Number.EPSILON *
        (Math.max(Math.abs(t.x), Math.abs(e.x)) +
          Math.max(Math.abs(t.y), Math.abs(e.y)) +
          Math.max(Math.abs(t.z), Math.abs(e.z)))),
      { min: n, max: i }
    );
  }
  computeInitialHull() {
    let t = this.vertices,
      e = this.computeExtremes(),
      n = e.min,
      i = e.max,
      r = 0,
      o = 0;
    for (let p = 0; p < 3; p++) {
      let d = i[p].point.getComponent(p) - n[p].point.getComponent(p);
      d > r && ((r = d), (o = p));
    }
    let a = n[o],
      c = i[o],
      l,
      u;
    ((r = 0), Nx.set(a.point, c.point));
    for (let p = 0, d = this.vertices.length; p < d; p++) {
      let f = t[p];
      if (f !== a && f !== c) {
        Nx.closestPointToPoint(f.point, !0, Bx);
        let x = Bx.distanceToSquared(f.point);
        x > r && ((r = x), (l = f));
      }
    }
    ((r = -1), wm.setFromCoplanarPoints(a.point, c.point, l.point));
    for (let p = 0, d = this.vertices.length; p < d; p++) {
      let f = t[p];
      if (f !== a && f !== c && f !== l) {
        let x = Math.abs(wm.distanceToPoint(f.point));
        x > r && ((r = x), (u = f));
      }
    }
    let h = [];
    if (wm.distanceToPoint(u.point) < 0) {
      h.push(Cs.create(a, c, l), Cs.create(u, c, a), Cs.create(u, l, c), Cs.create(u, a, l));
      for (let p = 0; p < 3; p++) {
        let d = (p + 1) % 3;
        (h[p + 1].getEdge(2).setTwin(h[0].getEdge(d)),
          h[p + 1].getEdge(1).setTwin(h[d + 1].getEdge(0)));
      }
    } else {
      h.push(Cs.create(a, l, c), Cs.create(u, a, c), Cs.create(u, c, l), Cs.create(u, l, a));
      for (let p = 0; p < 3; p++) {
        let d = (p + 1) % 3;
        (h[p + 1].getEdge(2).setTwin(h[0].getEdge((3 - p) % 3)),
          h[p + 1].getEdge(0).setTwin(h[d + 1].getEdge(1)));
      }
    }
    for (let p = 0; p < 4; p++) this.faces.push(h[p]);
    for (let p = 0, d = t.length; p < d; p++) {
      let f = t[p];
      if (f !== a && f !== c && f !== l && f !== u) {
        r = this.tolerance;
        let x = null;
        for (let g = 0; g < 4; g++) {
          let m = this.faces[g].distanceToPoint(f.point);
          m > r && ((r = m), (x = this.faces[g]));
        }
        x !== null && this.addVertexToFace(f, x);
      }
    }
    return this;
  }
  reindexFaces() {
    let t = [];
    for (let e = 0; e < this.faces.length; e++) {
      let n = this.faces[e];
      n.mark === zf && t.push(n);
    }
    return ((this.faces = t), this);
  }
  nextVertexToAdd() {
    if (this.assigned.isEmpty() === !1) {
      let t,
        e = 0,
        n = this.assigned.first().face,
        i = n.outside;
      do {
        let r = n.distanceToPoint(i.point);
        (r > e && ((e = r), (t = i)), (i = i.next));
      } while (i !== null && i.face === n);
      return t;
    }
  }
  computeHorizon(t, e, n, i) {
    (this.deleteFaceVertices(n), (n.mark = sS));
    let r;
    e === null ? (r = e = n.getEdge(0)) : (r = e.next);
    do {
      let o = r.twin,
        a = o.face;
      (a.mark === zf &&
        (a.distanceToPoint(t) > this.tolerance ? this.computeHorizon(t, o, a, i) : i.push(r)),
        (r = r.next));
    } while (r !== e);
    return this;
  }
  addAdjoiningFace(t, e) {
    let n = Cs.create(t, e.tail(), e.head());
    return (this.faces.push(n), n.getEdge(-1).setTwin(e.twin), n.getEdge(0));
  }
  addNewFaces(t, e) {
    this.newFaces = [];
    let n = null,
      i = null;
    for (let r = 0; r < e.length; r++) {
      let o = e[r],
        a = this.addAdjoiningFace(t, o);
      (n === null ? (n = a) : a.next.setTwin(i), this.newFaces.push(a.face), (i = a));
    }
    return (n.next.setTwin(i), this);
  }
  addVertexToHull(t) {
    let e = [];
    return (
      this.unassigned.clear(),
      this.removeVertexFromFace(t, t.face),
      this.computeHorizon(t.point, null, t.face, e),
      this.addNewFaces(t, e),
      this.resolveUnassignedPoints(this.newFaces),
      this
    );
  }
  cleanup() {
    return (this.assigned.clear(), this.unassigned.clear(), (this.newFaces = []), this);
  }
  compute() {
    let t;
    for (this.computeInitialHull(); (t = this.nextVertexToAdd()) !== void 0;)
      this.addVertexToHull(t);
    return (this.reindexFaces(), this.cleanup(), this);
  }
};
var Cs = class s {
  constructor() {
    ((this.normal = new nt()),
      (this.midpoint = new nt()),
      (this.area = 0),
      (this.constant = 0),
      (this.outside = null),
      (this.mark = zf),
      (this.edge = null));
  }
  static create(t, e, n) {
    let i = new s(),
      r = new qh(t, i),
      o = new qh(e, i),
      a = new qh(n, i);
    return (
      (r.next = a.prev = o),
      (o.next = r.prev = a),
      (a.next = o.prev = r),
      (i.edge = r),
      i.compute()
    );
  }
  getEdge(t) {
    let e = this.edge;
    for (; t > 0;) ((e = e.next), t--);
    for (; t < 0;) ((e = e.prev), t++);
    return e;
  }
  compute() {
    let t = this.edge.tail(),
      e = this.edge.head(),
      n = this.edge.next.head();
    return (
      kf.set(t.point, e.point, n.point),
      kf.getNormal(this.normal),
      kf.getMidpoint(this.midpoint),
      (this.area = kf.getArea()),
      (this.constant = this.normal.dot(this.midpoint)),
      this
    );
  }
  distanceToPoint(t) {
    return this.normal.dot(t) - this.constant;
  }
};
var qh = class {
  constructor(t, e) {
    ((this.vertex = t),
      (this.prev = null),
      (this.next = null),
      (this.twin = null),
      (this.face = e));
  }
  head() {
    return this.vertex;
  }
  tail() {
    return this.prev ? this.prev.vertex : null;
  }
  length() {
    let t = this.head(),
      e = this.tail();
    return e !== null ? e.point.distanceTo(t.point) : -1;
  }
  lengthSquared() {
    let t = this.head(),
      e = this.tail();
    return e !== null ? e.point.distanceToSquared(t.point) : -1;
  }
  setTwin(t) {
    return ((this.twin = t), (t.twin = this), this);
  }
};
var Sm = class {
  constructor(t) {
    ((this.point = t), (this.prev = null), (this.next = null), (this.face = null));
  }
};
var Cf = class {
  constructor() {
    ((this.head = null), (this.tail = null));
  }
  first() {
    return this.head;
  }
  last() {
    return this.tail;
  }
  clear() {
    return ((this.head = this.tail = null), this);
  }
  insertBefore(t, e) {
    return (
      (e.prev = t.prev),
      (e.next = t),
      e.prev === null ? (this.head = e) : (e.prev.next = e),
      (t.prev = e),
      this
    );
  }
  insertAfter(t, e) {
    return (
      (e.prev = t),
      (e.next = t.next),
      e.next === null ? (this.tail = e) : (e.next.prev = e),
      (t.next = e),
      this
    );
  }
  append(t) {
    return (
      this.head === null ? (this.head = t) : (this.tail.next = t),
      (t.prev = this.tail),
      (t.next = null),
      (this.tail = t),
      this
    );
  }
  appendChain(t) {
    for (
      this.head === null ? (this.head = t) : (this.tail.next = t), t.prev = this.tail;
      t.next !== null;
    )
      t = t.next;
    return ((this.tail = t), this);
  }
  remove(t) {
    return (
      t.prev === null ? (this.head = t.next) : (t.prev.next = t.next),
      t.next === null ? (this.tail = t.prev) : (t.next.prev = t.prev),
      this
    );
  }
  removeSubList(t, e) {
    return (
      t.prev === null ? (this.head = e.next) : (t.prev.next = e.next),
      e.next === null ? (this.tail = t.prev) : (e.next.prev = t.prev),
      this
    );
  }
  isEmpty() {
    return this.head === null;
  }
};
var Qo = class extends se {
  constructor(t = []) {
    super();
    let e = [],
      n = [],
      r = new Rf().setFromPoints(t).faces;
    for (let o = 0; o < r.length; o++) {
      let a = r[o],
        c = a.edge;
      do {
        let l = c.head().point;
        (e.push(l.x, l.y, l.z), n.push(a.normal.x, a.normal.y, a.normal.z), (c = c.next));
      } while (c !== a.edge);
    }
    (this.setAttribute("position", new Ft(e, 3)), this.setAttribute("normal", new Ft(n, 3)));
  }
};
