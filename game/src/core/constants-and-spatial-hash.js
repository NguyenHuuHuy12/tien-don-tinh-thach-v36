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
/* lưới băm: mỗi ô là một danh sách móc xích các đơn vị. Dựng lại mỗi bước chỉ xóa các ô đã dùng lần trước (không quét cả bản đồ);
   vùng tìm rộng hơn số đơn vị đang có thì duyệt thẳng danh sách đơn vị theo ô, kết quả như nhau */
var Tf = class {
  constructor(t, e, n = 3) {
    ((this.s = n),
      (this.w = Math.ceil(t / n) + 1),
      (this.h = Math.ceil(e / n) + 1),
      (this.head = new Int32Array(this.w * this.h).fill(-1)),
      (this.next = new Int32Array(256)),
      (this.cx = new Int32Array(256)),
      (this.cz = new Int32Array(256)),
      (this.n = 0),
      (this.items = []));
  }
  build(t) {
    let head = this.head,
      w = this.w,
      n = t.length;
    for (let e = 0, cx = this.cx, cz = this.cz; e < this.n; e++) head[cz[e] * w + cx[e]] = -1;
    if (this.next.length < n) {
      let m = Math.ceil(n * 1.5);
      this.next = new Int32Array(m);
      this.cx = new Int32Array(m);
      this.cz = new Int32Array(m);
    }
    let next = this.next,
      cx = this.cx,
      cz = this.cz,
      s = this.s,
      wm = w - 1,
      hm_ = this.h - 1;
    for (let e = 0; e < n; e++) {
      let u = t[e],
        a = (u.x / s) | 0,
        b = (u.z / s) | 0;
      a = a < 0 ? 0 : a > wm ? wm : a;
      b = b < 0 ? 0 : b > hm_ ? hm_ : b;
      let k = b * w + a;
      cx[e] = a;
      cz[e] = b;
      next[e] = head[k];
      head[k] = e;
    }
    this.n = n;
    this.items = t;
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
      l = Math.min(this.h - 1, ((e + n) / r) | 0),
      items = this.items,
      m = this.n;
    if ((a - o + 1) * (l - c + 1) > m * 2 + 8) {
      let cx = this.cx,
        cz = this.cz;
      for (let p = 0; p < m; p++) {
        let x = cx[p],
          z = cz[p];
        x >= o && x <= a && z >= c && z <= l && i(items[p]);
      }
      return;
    }
    let head = this.head,
      next = this.next;
    for (let u = c; u <= l; u++)
      for (let h = u * this.w + o, q = u * this.w + a; h <= q; h++) for (let p = head[h]; p >= 0; p = next[p]) i(items[p]);
  }
};
