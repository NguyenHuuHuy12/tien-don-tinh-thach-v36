/**
 * Hằng số chung và lưới băm không gian Tf.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var tS = 300;
var eS = 90;
var nS = 60;
var Lx = 30;
var gm = 1.5;
var Vh = 1200;
var xm = 1500;
var Ix = 0.03;
var ao = 3;
var Mm = 90;
var Zo = 66;
var ym = 30;
var At = Math.hypot;
var us = Math.PI * 2;
var iS = new Set(["gun", "arty", "rocket", "flame"]);
var Tf = class {
  constructor(t, e, n = 3) {
    ((this.s = n),
      (this.w = Math.ceil(t / n) + 1),
      (this.h = Math.ceil(e / n) + 1),
      (this.head = new Int32Array(this.w * this.h)),
      (this.next = []),
      (this.items = []));
  }
  build(t) {
    (this.head.fill(-1), (this.items = t));
    for (let e = 0; e < t.length; e++) {
      let n = t[e],
        i = this.key(n.x, n.z);
      ((this.next[e] = this.head[i]), (this.head[i] = e));
    }
  }
  key(t, e) {
    let n = Math.max(0, Math.min(this.w - 1, (t / this.s) | 0));
    return Math.max(0, Math.min(this.h - 1, (e / this.s) | 0)) * this.w + n;
  }
  each(t, e, n, i) {
    let r = this.s,
      o = Math.max(0, ((t - n) / r) | 0),
      a = Math.min(this.w - 1, ((t + n) / r) | 0),
      c = Math.max(0, ((e - n) / r) | 0),
      l = Math.min(this.h - 1, ((e + n) / r) | 0);
    for (let u = c; u <= l; u++)
      for (let h = o; h <= a; h++)
        for (let p = this.head[u * this.w + h]; p >= 0; p = this.next[p]) i(this.items[p]);
  }
};
