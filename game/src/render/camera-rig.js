/**
 * Góc nhìn trận đấu. Hai kiểu, đổi được giữa trận (Cài đặt, bảng ⚙):
 *  - "phoi": phối cảnh, camera chếch 42 độ so với mặt đất, nhìn chéo 45 độ; vật ở xa nhỏ dần như phim chiến trường (mặc định từ V42).
 *  - "thang": chiếu song song, chếch 50 độ như các bản trước V42.
 * vt.zoom giữ nguyên nghĩa: số điểm ảnh của một ô tại tâm màn hình. Phối cảnh thêm khoảng cách D từ camera tới tâm nhìn; tỉ lệ tại một điểm là
 * zoom * k với k = D / (độ sâu của điểm). toScreenK trả thêm k ở vị trí thứ ba để lớp phủ (vòng chọn, thanh máu, vùng bấm) co giãn đúng chỗ.
 * Trục màn hình: a sang phải, b về phía người xem trên mặt đất (CR, CD ở terrain-fog-shaders.js), y là độ cao.
 */
const GOC = { on: !0, fov: 32, t: Math.tan((16 * Math.PI) / 180), gan: 112 };
function gocLuu() {
  try {
    return localStorage.getItem("tdtt_goc") !== "thang";
  } catch {
    return !0;
  }
}
function gocPitch() {
  let a = ((GOC.on ? 42 : 50) * Math.PI) / 180;
  $e = Math.sin(a);
  Oi = Math.cos(a);
}
GOC.on = gocLuu();
gocPitch();
/* giới hạn phóng to: camera phối cảnh không lại gần hơn GOC.gan ô, nếu không sẽ chui vào Titan và nhà cao */
var camZoomMax = () => (GOC.on ? Math.min(36, vt.h / 2 / GOC.t / GOC.gan) : 36);
var camZoomMin = () => Math.max(2.6, Ge / 560);
/* mức phóng lúc mở trận: phối cảnh lùi ra hơn để thấy cả phần xa */
var camZoomStart = (z) => (GOC.on ? Math.min(camZoomMax(), z * 0.72) : z);
function gocDat(on, luu = !0) {
  if (luu)
    try {
      localStorage.setItem("tdtt_goc", on ? "phoi" : "thang");
    } catch {}
  for (let id of ["goc", "goc2"]) xt(id) && (xt(id).value = on ? "phoi" : "thang");
  if (GOC.on === on) return;
  GOC.on = on;
  gocPitch();
  /* ảnh chụp sẵn của quái xa phải chụp lại theo góc mới */
  for (let k in vt.imp) vt.imp[k] && vt.imp[k].drop && vt.imp[k].drop();
  vt.impQ = null;
  vt.zoom = Math.max(camZoomMin(), Math.min(camZoomMax(), on ? vt.zoom * 0.8 : vt.zoom / 0.8));
  camYawSet(camYawFor(vt.zoom));
  rl();
}
Object.assign(Gf.prototype, {
  /* khoảng cách camera tới tâm nhìn; 0 = chiếu song song */
  camD() {
    return GOC.on ? this.h / 2 / this.zoom / GOC.t : 0;
  },
  /* đặt máy quay cho khung này; dx, dz: rung. Rung dời cả hình theo số điểm ảnh nguyên, camera đứng yên tại chỗ: lớp nền tĩnh (nen-tinh.js) không phải vẽ lại */
  camPlace(dx, dz) {
    let c = this.camDat(),
      s = this.zoom * this.ratio,
      x = (this.rungX = Math.round((dx * CRx + dz * CRz) * s)),
      y = (this.rungY = Math.round((dx * CDx + dz * CDz) * $e * s)),
      W = Math.round(this.w * this.ratio),
      H = Math.round(this.h * this.ratio);
    x || y ? c.setViewOffset(W, H, x, y, W, H) : c.view && c.view.enabled && c.clearViewOffset();
    return c;
  },
  camDat() {
    let D = this.camD();
    if (D) {
      let c = this.camP || (this.camP = new Gn(GOC.fov, 1, 1, 2e3));
      c.aspect = this.w / this.h;
      c.near = D * 0.14;
      c.far = D * 2.3 + 260;
      c.updateProjectionMatrix();
      c.position.set(this.cx + D * Oi * CDx, D * $e, this.cz + D * Oi * CDz);
      c.lookAt(this.cx, 0, this.cz);
      return (this.camera = c);
    }
    let i = this.camO,
      r = this.w / 2 / this.zoom,
      o = this.h / 2 / this.zoom;
    i.left = -r;
    i.right = r;
    i.top = o;
    i.bottom = -o;
    i.updateProjectionMatrix();
    i.position.set(this.cx + 400 * Oi * CDx, 400 * $e, this.cz + 400 * Oi * CDz);
    i.lookAt(this.cx, 0, this.cz);
    return (this.camera = i);
  },
  /* cho phần mặt đất: 6 mặt phẳng của khung nhìn, và số điểm ảnh thật trên một ô ở chỗ gần camera nhất của một mảnh đất */
  camInfo() {
    let c = this.camera,
      I =
        this.camI ||
        (this.camI = {
          bong: !1,
          vatTim: (q) => this.vatTim(q),
          vatVe: (L, cam) => this.vatVe(L, cam),
          fru: new Oo(),
          m: new Kt(),
          ppc: (q) => {
            let D = this.camD(),
              s = this.zoom * this.ratio;
            if (!D) return s;
            let b = Math.max(0, CDx) * 100 + Math.max(0, CDz) * 100 + (q.x0 - this.cx) * CDx + (q.z0 - this.cz) * CDz;
            return (s * D) / Math.max(D * 0.3, D - Math.min(b, I.b) * Oi - (q.h1 || 0) * 0.6 * $e);
          },
        });
    I.bong = BONG.on && this.canGlow && GOC.on;
    I.kx = (Oi / $e) * CDx;
    I.kz = (Oi / $e) * CDz;
    /* đang chọn mảnh đất cho lớp nền: khung nhìn nới thêm dải dư (nen-tinh.js) */
    let L = this.le;
    L && c.setViewOffset(this.w, this.h, -L[0], -L[1], this.w + 2 * L[0], this.h + 2 * L[1]);
    c.updateMatrixWorld();
    I.fru.setFromProjectionMatrix(I.m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse));
    L && c.clearViewOffset();
    let p = this.planeAt(this.w / 2, this.h + (L ? L[1] : 0), 0);
    I.b = (p[0] - this.cx) * CDx + (p[1] - this.cz) * CDz;
    return I;
  },
  /* [x, y] trên màn hình; toScreenK thêm tỉ lệ k ở vị trí thứ ba */
  toScreen(t, e, n) {
    let p = this.toScreenK(t, e, n);
    p.length = 2;
    return p;
  },
  toScreenK(t, e, n) {
    let dx = t - this.cx,
      dz = n - this.cz,
      b = dx * CDx + dz * CDz,
      D = this.camD(),
      k = D ? D / Math.max(D * 0.12, D - b * Oi - e * $e) : 1,
      s = this.zoom * k;
    return [this.w / 2 + (dx * CRx + dz * CRz) * s, this.h / 2 + (b * $e - e * Oi) * s, k];
  },
  /* điểm trên mặt phẳng nằm ngang ở độ cao o ứng với một điểm màn hình */
  planeAt(t, e, o = 0) {
    let a = (t - this.w / 2) / this.zoom,
      s = (e - this.h / 2) / this.zoom,
      D = this.camD(),
      b;
    if (D) {
      b = (s * (D - o * $e) + o * Oi * D) / Math.max(D * 0.08, D * $e + s * Oi);
      a *= (D - b * Oi - o * $e) / D;
    } else b = (s + o * Oi) / $e;
    return [this.cx + a * CRx + b * CDx, this.cz + a * CRz + b * CDz];
  },
  toGround(t, e) {
    if (this.game)
      for (let o = 40; o > -5; o -= 0.4) {
        let p = this.planeAt(t, e, o);
        if (this.game.terrain.at(p[0], p[1]) < o) continue;
        for (let k = 0.2, h = o + k; k > 0.02; k /= 2) {
          let q = this.planeAt(t, e, h);
          this.game.terrain.at(q[0], q[1]) >= h ? ((p = q), (h += k / 2)) : (h -= k / 2);
        }
        return p;
      }
    return this.planeAt(t, e, 0);
  },
  /* 4 góc vùng nhìn trên mặt đất (trên trái, trên phải, dưới phải, dưới trái) */
  viewQuad() {
    return [
      [0, 0],
      [this.w, 0],
      [this.w, this.h],
      [0, this.h],
    ].map(([a, b]) => this.planeAt(a, b, 0));
  },
  /* khung bao (theo trục bản đồ) của vùng nhìn, nới thêm t; tính cả vật cao mà gốc nằm ngoài mép dưới màn hình */
  bounds(t = 6) {
    let x0 = 1e9,
      x1 = -1e9,
      z0 = 1e9,
      z1 = -1e9,
      add = (x, z) => {
        (x < x0 && (x0 = x), x > x1 && (x1 = x), z < z0 && (z0 = z), z > z1 && (z1 = z));
      };
    if (GOC.on) {
      let [p, q] = this.le || [0, 0];
      for (let o of [0, 45]) for (let a of [-p, this.w + p]) for (let b of [-q, this.h + q]) add(...this.planeAt(a, b, o));
      return [x0 - t, x1 + t, z0 - t, z1 + t];
    }
    let e = this.w / 2 / this.zoom + t,
      n = this.h / 2 / (this.zoom * $e);
    for (let a of [-e, e]) for (let b of [-n - t, n + t * 2.5 + 22]) add(this.cx + a * CRx + b * CDx, this.cz + a * CRz + b * CDz);
    return [x0, x1, z0, z1];
  },
  /* quả cầu tâm (x, y, z) bán kính r có chạm khung nhìn không */
  sees(x, y, z, r) {
    let dx = x - this.cx,
      dz = z - this.cz,
      a = Math.abs(dx * CRx + dz * CRz),
      b = dx * CDx + dz * CDz,
      v = Math.abs(b * $e - y * Oi),
      w = (this.w / 2 + (this.le ? this.le[0] : 0)) / this.zoom,
      h = (this.h / 2 + (this.le ? this.le[1] : 0)) / this.zoom,
      D = this.camD();
    if (!D) return a < w + r && v < h + r;
    let q = D - b * Oi - y * $e,
      tx = w / D,
      ty = h / D;
    return q > -r && a < q * tx + r * Math.sqrt(1 + tx * tx) && v < q * ty + r * Math.sqrt(1 + ty * ty);
  },
  /* hướng (quanh trục đứng) từ một điểm nhìn về camera, để chọn đúng ảnh chụp sẵn trong 16 hướng */
  lookYaw(x, z) {
    let D = this.camD() * Oi;
    return D ? Math.atan2(this.cx + D * CDx - x, this.cz + D * CDz - z) : CAM_YAW;
  },
  stillView() {
    let o = this.sceneView.children,
      n = 0,
      k = 0,
      i = 0;
    for (let q of this.still) {
      i++;
      /* thùng vật tư vừa bị nhặt hoặc vừa hiện: bóng của nó nằm sẵn trong ảnh đất */
      q.v !== q.m.visible && (q.v !== void 0 && this.ground.vatDoi && this.ground.vatDoi(q.x, q.z, q.r), (q.v = q.m.visible));
      (q.nhin = this.sees(q.x, q.y, q.z, q.r + 3)) && ((o[n++] = q.m), (k = (Math.imul(k, 31) + i) | 0));
    }
    o.length = n;
    this.stillK = k;
  },
});
/* nắm mặt đất mà kéo: điểm dưới con trỏ đi theo con trỏ */
function camDrag(x0, y0, x1, y1) {
  let a = vt.planeAt(x0, y0),
    b = vt.planeAt(x1, y1);
  vt.cx += a[0] - b[0];
  vt.cz += a[1] - b[1];
}
/* tìm chỗ đặt tâm camera sao cho cụm điểm pts [x, z, độ cao?] nằm giữa khung (x0, y0)–(x1, y1) của màn hình ở mức phóng z.
   Trả về {x, z, w, h}: tâm camera và bề rộng, bề cao của cụm tính bằng điểm ảnh. Không đổi camera đang dùng. */
function camCenter(pts, z, x0, y0, x1, y1) {
  let S = [vt.cx, vt.cz, vt.zoom, CAM_YAW],
    w = 0,
    h = 0;
  vt.zoom = z;
  camYawSet(camYawFor(z));
  vt.cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
  vt.cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  let y = Math.min(...pts.map((p) => p[2] ?? 0));
  for (let i = 0; i < 5; i++) {
    let P = pts.map((p) => vt.toScreen(p[0], p[2] ?? 0, p[1])),
      u0 = Math.min(...P.map((p) => p[0])),
      u1 = Math.max(...P.map((p) => p[0])),
      v0 = Math.min(...P.map((p) => p[1])),
      v1 = Math.max(...P.map((p) => p[1]));
    w = u1 - u0;
    h = v1 - v0;
    /* cụm quá lớn so với khung thì chỉ dời từng phần để không văng qua chân trời */
    let a = vt.planeAt(Math.max(-vt.w, Math.min(vt.w * 2, (u0 + u1) / 2)), Math.max(0, Math.min(vt.h, (v0 + v1) / 2)), y),
      b = vt.planeAt((x0 + x1) / 2, (y0 + y1) / 2, y);
    vt.cx += a[0] - b[0];
    vt.cz += a[1] - b[1];
  }
  let R = { x: vt.cx, z: vt.cz, w, h };
  [vt.cx, vt.cz, vt.zoom] = S;
  camYawSet(S[3]);
  return R;
}
