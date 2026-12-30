/**
 * Lớp nền cho góc nhìn phối cảnh. Đất, vách, khối đá, đá vụn, cỏ khô, xác tàu là phần nặng nhất của khung hình mà lại gần như không đổi, nên không vẽ lại mỗi khung.
 *  - Có hai lớp, mỗi lớp là một ảnh (màu, chiều sâu, "chỗ này tối đi bao nhiêu nếu bị quân che nắng") rộng hơn màn hình một dải mỗi bên (NEN.le), vẽ bằng đúng shader và
 *    bộ khử răng cưa của cảnh chính, và nhớ chỗ đứng của camera lúc vẽ.
 *  - Camera đứng yên: chép thẳng lớp vẽ đúng chỗ đó, hình ra giống hệt cách vẽ thẳng.
 *  - Camera đang chạy: mỗi khung dò lại từng điểm ảnh từ lớp gần nhất theo chiều sâu của nó (shader ghep, js/mat-dat-net.js), trong lúc lớp kế tiếp được vẽ dần, mỗi khung
 *    một mảnh, ở chỗ camera sắp tới. Không khung nào phải vẽ cả nền nên lia chuột không khựng. Dừng lại thì lớp đúng chỗ cũng được vẽ dần rồi mới thay.
 *  - Nhảy thật xa (bấm bản đồ nhỏ) hoặc kéo nhanh hơn dải dư: vẽ cả nền trong một khung như trước.
 *  - Hố đạn mới, ảnh đất vừa nét hơn: chỉ vẽ lại đúng mảnh màn hình có chỗ đổi (sổ G.nk của js/mat-dat.js), nhiều nhất một lần mỗi NEN.gap / NEN.nhe mili giây.
 *  - Màn hình rung vì nổ: dời cả lớp theo số điểm ảnh nguyên (camPlace), không phải vẽ lại.
 * Chỉ là hình, không đụng tới mô phỏng. Card không chép được chiều sâu khử răng cưa thì tự tắt, quay về vẽ thẳng.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* le: dải dư mỗi bên trái phải, trên dưới (phần của màn hình); manh: số mảnh nhiều nhất của một lớp; yen: số mảnh khi camera vừa dừng */
const NEN = { on: !0, gap: 90, nhe: 240, dung: 0, le: [0.2, 0.2], manh: 10, yen: 6 };
Object.assign(Gf.prototype, {
  /* bỏ mọi lớp đã vẽ: đổi bản đồ, đổi cỡ màn hình, card vừa nối lại */
  nenBo() {
    let N = this.nen;
    if (!N) return;
    for (let L of N.L) L.tam = L.vien = !1;
    N.hien = N.viec = N.nhin = null;
    N.co = !1;
  },
  /* chạy fn khi camera tạm đặt ở V {x, z, zoom, le}: để chọn mảnh đất, khối đá, vật đứng yên cho lớp đang vẽ. Xong thì trả lại số cũ (gọi trước camPlace) */
  nenNhin(V, fn) {
    let o = [this.cx, this.cz, this.zoom],
      y = CAM_YAW;
    this.cx = V.x;
    this.cz = V.z;
    this.zoom = V.zoom;
    this.le = V.le || 0;
    camYawSet(V.yaw);
    this.camDat();
    try {
      return fn.call(this);
    } finally {
      [this.cx, this.cz, this.zoom] = o;
      this.le = 0;
      camYawSet(y);
    }
  },
  /* khung nhìn đặt ở (x, z, mức phóng, hướng) còn cách mép phần đã vẽ của lớp L bao nhiêu điểm ảnh; âm là thò ra ngoài. ca: coi như L đã vẽ đủ cả dải dư */
  nenDu(L, x, z, zoom, yaw, ca) {
    let N = this.nen,
      [mx, my] = N.m,
      ra = ca || L.vien ? 0 : 1,
      x0 = mx * ra,
      y0 = my * ra,
      x1 = L.w - x0,
      y1 = L.h - y0,
      e = L.P.elements,
      /* độ cao thấp nhất, cao nhất của mặt đất đang thấy: cao nguyên sát mép khung cũng phải nằm trong lớp */
      ca2 = this.ground.cao || [-6, 48],
      cc = [Math.max(-14, Math.min(-6, ca2[0])), Math.max(10, Math.min(50, ca2[1] + 2))],
      du = 1e9;
    this.nenNhin({ x, z, zoom, yaw }, function () {
      for (let y of cc)
        for (let a of [0, this.w])
          for (let b of [0, this.h]) {
            let p = this.planeAt(a, b, y),
              X = p[0] - L.p.x,
              Y = y - L.p.y,
              Z = p[1] - L.p.z,
              w = e[3] * X + e[7] * Y + e[11] * Z + e[15];
            if (w <= 0) return void (du = -1e9);
            let u = ((e[0] * X + e[4] * Y + e[8] * Z + e[12]) / w / 2 + 0.5) * L.w,
              v = ((e[1] * X + e[5] * Y + e[9] * Z + e[13]) / w / 2 + 0.5) * L.h;
            du = Math.min(du, u - x0, x1 - u, v - y0, y1 - v);
          }
    });
    return du;
  },
  /* đặt lớp L vào chỗ camera V, chưa vẽ gì */
  nenDat(L, V) {
    let N = this.nen,
      [w, h] = N.co_,
      [mx, my] = N.m;
    L.x = V.x;
    L.z = V.z;
    L.zoom = V.zoom;
    L.yaw = V.yaw;
    L.tam = L.vien = !1;
    L.so = ++N.dem;
    this.nenNhin(V, function () {
      let c = this.camera;
      L.cam.copy(c);
      L.truc = [CRx, CRz, CDx, CDz];
    });
    let c = L.cam;
    c.setViewOffset(w, h, -mx, -my, w + 2 * mx, h + 2 * my);
    c.updateMatrixWorld();
    L.p.copy(c.position);
    L.P.copy(c.matrixWorldInverse);
    let e = L.P.elements;
    e[12] = e[13] = e[14] = 0;
    L.P.premultiply(c.projectionMatrix);
    L.I.copy(L.P).invert();
  },
  /* đầu mỗi khung, trước khi chọn mảnh đất: camera đang chạy hay đứng, dùng lớp nào, vẽ thêm lớp nào. Trả về chỗ nhìn dùng để chọn mảnh đất, hoặc null khi vẽ thẳng */
  nenXep() {
    let G = this.ground,
      net = G && G.net && G.net(),
      N =
        this.nen ||
        (this.nen = { L: [], hien: null, viec: null, nhin: null, co: !1, yen: 0, di: !1, dem: 0, at: 0, fm: new Kt(), fv: new nt(), fs: new ti(), v: [0, 0], p: null, k: [], m: [0, 0], co_: [0, 0] }),
      [w, h] = this.glow.size || [0, 0];
    N.bat = !!(NEN.on && !N.hong && net && net.ready() && this.canGlow && GOC.on && w > 4);
    let k = [N.bat, net, G, w, h, this.w, this.h, Pr ? 1 : 0, BONG.on];
    k.every((v, i) => v === N.k[i]) || ((N.k = k), this.nenBo());
    let q = [this.cx, this.cz, this.zoom],
      p = N.p || q;
    N.di = q.some((v, i) => v !== p[i]);
    N.yen = N.di ? 0 : N.yen + 1;
    /* vận tốc camera: khung đầu và lúc đổi hướng lấy ngay, còn lại làm mượt */
    let dx = q[0] - p[0],
      dz = q[1] - p[1],
      lay = !N.diT || dx * N.v[0] + dz * N.v[1] < 0.8 * Math.hypot(dx, dz) * Math.hypot(...N.v) ? 1 : 0.6;
    N.v = N.di ? [N.v[0] * (1 - lay) + dx * lay, N.v[1] * (1 - lay) + dz * lay] : [0, 0];
    N.diT = N.di;
    N.p = q;
    if (!N.bat) return ((N.co = !1), null);
    N.co_ = [w, h];
    /* dải dư là số chẵn điểm ảnh */
    let mx = (N.m[0] = 2 * Math.round((w * NEN.le[0]) / 2)),
      my = (N.m[1] = 2 * Math.round((h * NEN.le[1]) / 2));
    if (!N.L.length)
      for (let i = 0; i < 2; i++) N.L.push({ cam: new Gn(GOC.fov, 1, 1, 2e3), p: new nt(), P: new Kt(), I: new Kt(), rt: null, w: 0, h: 0, seq: 0, tam: !1, vien: !1 });
    for (let L of N.L) ((L.w = w + 2 * mx), (L.h = h + 2 * my));
    let yaw = CAM_YAW,
      le = [mx / this.ratio, my / this.ratio],
      ay = { x: this.cx, z: this.cz, zoom: this.zoom, yaw, le },
      dung = (L) => L.x === ay.x && L.z === ay.z && L.zoom === ay.zoom && L.yaw === yaw,
      gan = (L) => L.zoom / ay.zoom > 0.72 && L.zoom / ay.zoom < 1.4,
      xa = (L) => Math.hypot(L.x - ay.x, L.z - ay.z) * ay.zoom * this.ratio + Math.abs(Math.log(L.zoom / ay.zoom)) * w;
    /* lớp để hiện: đúng chỗ thì tốt nhất, không thì lớp mới nhất trong những lớp phủ hết màn hình */
    let H = null,
      bs = 1e18;
    for (let L of N.L) {
      if (!L.tam || !gan(L)) continue;
      let d = dung(L) ? -1e18 : this.nenDu(L, ay.x, ay.z, ay.zoom, yaw) > 0 ? -L.so : 1e18;
      d < bs && ((bs = d), (H = L));
    }
    bs = H ? xa(H) : 0;
    let V = N.viec,
      /* tốc độ camera trên màn hình (điểm ảnh một khung) và bề dày dải dư theo đúng hướng đang đi */
      tx = Math.abs(N.v[0] * CRx + N.v[1] * CRz) * ay.zoom * this.ratio,
      ty = Math.abs(N.v[0] * CDx + N.v[1] * CDz) * $e * ay.zoom * this.ratio,
      toc = Math.hypot(tx, ty),
      m = toc > 0.01 ? toc / Math.max(tx / mx, ty / my) : Math.min(mx, my),
      di = N.di && toc < 0.6 * m,
      /* đặt lớp L sao cho sau k khung nữa camera nằm gần mép sau của nó: đi được xa nhất trước khi phải thay lớp */
      don = (L, k) => {
        for (let t = Math.min(NEN.manh * 1.2, (0.8 * m) / Math.max(toc, 0.01)); ; t *= 0.8) {
          let e = t < 0.4 ? 0 : t;
          this.nenDat(L, { x: ay.x + N.v[0] * (k + e), z: ay.z + N.v[1] * (k + e), zoom: ay.zoom, yaw, le });
          if (!e || this.nenDu(L, ay.x + N.v[0] * k, ay.z + N.v[1] * k, ay.zoom, yaw, !0) > 3) return;
        }
      },
      xong = () => (V.o.length - V.i) / (V.c || 1);
    /* lớp mới đang vẽ dở mà camera đã đi hướng khác, hoặc đã dừng ở chỗ khác: bỏ, xếp lại */
    if (V && V.moi) {
      let c = xong(),
        L = V.L;
      if (!gan(L) || (!N.di ? !dung(L) && N.yen > 0 : this.nenDu(L, ay.x + N.v[0] * c, ay.z + N.v[1] * c, ay.zoom, yaw, !0) <= 0)) V = N.viec = null;
    }
    /* bắt đầu lia thì gác việc vẽ lại chỗ vừa đổi hình trên lớp cũ: lớp mới sẽ có sẵn */
    if (V && V.sua && N.di) ((V.L.seq = V.cu), (V = N.viec = null));
    if (!H) {
      /* chưa có lớp nào dùng được: vẽ ngay trong khung này */
      if (V && V.moi && V.i > 0 && this.nenDu(V.L, ay.x, ay.z, ay.zoom, yaw, V.ca) > 0) {
        /* lớp đang vẽ dở phủ được: vẽ nốt */
        H = V.L;
        N.gap_ = V;
      } else {
        /* đang lia vừa phải thì vẽ cả dải dư, dời tới trước, để các khung sau nhẹ; nhảy xa thì chỉ vẽ đúng màn hình */
        H = N.L[0];
        di ? don(H, 0) : this.nenDat(H, ay);
        N.gap_ = { L: H, ca: di, o: di ? this.nenManh(2, 2, 0, 0, H.w, H.h) : this.nenManh(1, 1, mx, my, w, h), i: 0, moi: !0 };
      }
      V = N.viec = null;
    } else if (!V) {
      let L = N.L.find((q) => q !== H);
      if (N.di) {
        /* còn mấy khung nữa thì ra khỏi lớp đang hiện; vẽ lớp kế trong chừng ấy khung */
        let T = 0;
        for (; T < NEN.manh * 1.6 && this.nenDu(H, ay.x + N.v[0] * (T + 1), ay.z + N.v[1] * (T + 1), ay.zoom, yaw) > 0; T++);
        let K = Math.max(1, Math.min(NEN.manh, T));
        if (di && (bs > 0.35 * m || T < NEN.manh * 1.6 || H.zoom !== ay.zoom)) {
          /* mảnh nào cũng phải lọt trong khung vẽ của màn hình (lớp rộng hơn màn hình): luôn chia đôi bề ngang, ít nhất hai hàng */
          K > 3 && (K &= -2);
          if (K > 1) {
            don(L, K - 1);
            V = N.viec = { L, o: this.nenManh(2, K > 3 ? K / 2 : Math.max(2, K), 0, 0, L.w, L.h), i: 0, moi: !0, ca: !0, c: K > 3 ? 1 : 2 };
          }
        }
      } else if (!dung(H)) {
        this.nenDat(L, ay);
        V = N.viec = { L, o: this.nenManh(2, NEN.yen / 2, mx, my, w, h), i: 0, moi: !0 };
      } else if (!H.vien) {
        /* camera đang yên: vẽ nốt dải dư quanh màn hình để lúc bắt đầu lia đã có sẵn */
        let W = H.w,
          Q = H.h;
        V = N.viec = { L: H, vien: !0, i: 0, o: [[0, 0, W >> 1, my], [W >> 1, 0, W - (W >> 1), my], [0, my, mx, h], [mx + w, my, mx, h], [0, Q - my, W >> 1, my], [W >> 1, Q - my, W - (W >> 1), my]] };
      }
    }
    N.hien = H;
    N.lech = dung(H) ? 0 : 1;
    let L = V ? V.L : H;
    return (N.nhin = { x: L.x, z: L.z, zoom: L.zoom, yaw: L.yaw, le, so: L.so });
  },
  /* chia hình chữ nhật thành c × r mảnh [x, y, rộng, cao], tính từ góc dưới trái của lớp */
  nenManh(c, r, x, y, w, h) {
    let o = [],
      a = (i) => Math.round((w * i) / c),
      b = (j) => Math.round((h * j) / r);
    for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) o.push([x + a(i), y + b(j), a(i + 1) - a(i), b(j + 1) - b(j)]);
    return o;
  },
  /* chỗ vừa đổi hình trên lớp L kể từ lần vẽ trước: danh sách mảnh cần vẽ lại, hoặc null */
  nenDoi(L, t) {
    let G = this.ground,
      N = this.nen;
    if (L.seq >= G.seq || t - N.at < NEN.gap) return null;
    let e = L.P.elements,
      cu = L.seq,
      O = [],
      gap = !1,
      [w, h] = N.co_,
      [mx, my] = N.m,
      X0 = L.vien ? 0 : mx,
      Y0 = L.vien ? 0 : my,
      X1 = L.w - X0,
      Y1 = L.h - Y0;
    for (let q of G.nk.values()) q.v > L.seq && q.g && (gap = !0);
    if (!gap && t - N.at < NEN.nhe) return null;
    for (let q of G.nk.values()) {
      if (q.v <= L.seq) continue;
      if (!q.b) {
        O = [[X0, Y0, X1, Y1]];
        break;
      }
      let x0 = 1e9,
        x1 = -1e9,
        y0 = 1e9,
        y1 = -1e9;
      for (let i = 0; i < 8; i++) {
        let X = q.b[i & 1] - L.p.x,
          Z = q.b[2 + ((i >> 1) & 1)] - L.p.z,
          Y = q.b[4 + (i >> 2)] - L.p.y,
          c = Math.max(1, e[3] * X + e[7] * Y + e[11] * Z + e[15]),
          u = ((e[0] * X + e[4] * Y + e[8] * Z + e[12]) / c / 2 + 0.5) * L.w,
          v = ((e[1] * X + e[5] * Y + e[9] * Z + e[13]) / c / 2 + 0.5) * L.h;
        x0 = Math.min(x0, u);
        x1 = Math.max(x1, u);
        y0 = Math.min(y0, v);
        y1 = Math.max(y1, v);
      }
      x0 = Math.max(X0, Math.floor(x0) - 2);
      y0 = Math.max(Y0, Math.floor(y0) - 2);
      x1 = Math.min(X1, Math.ceil(x1) + 2);
      y1 = Math.min(Y1, Math.ceil(y1) + 2);
      x1 > x0 && y1 > y0 && O.push([x0, y0, x1, y1]);
    }
    L.seq = G.seq;
    /* gộp các hình đè lên nhau */
    for (let i = 0; i < O.length; i++)
      for (let j = i + 1; j < O.length; j++) {
        let a = O[i],
          b = O[j],
          c = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])],
          s = (r) => (r[2] - r[0]) * (r[3] - r[1]);
        if (s(c) <= (s(a) + s(b)) * 1.15) {
          O[i] = c;
          O.splice(j, 1);
          i = -1;
          break;
        }
      }
    let o = [],
      cw = w * 0.5,
      ch = h * 0.34;
    for (let [a, b, c, d] of O) o.push(...this.nenManh(Math.ceil((c - a) / cw), Math.ceil((d - b) / ch), a, b, c - a, d - b));
    return o.length ? { L, o, i: 0, cu } : null;
  },
  /* sau khi mọi thứ đã sẵn sàng, trước khi vẽ cảnh: vẽ thêm mảnh của lớp nền, rồi đặt lượt ghép */
  nenBuoc() {
    let N = this.nen,
      G = this.ground;
    if (!N || !N.bat) {
      G.group.visible = this.sceneView.visible = !0;
      /* sân tập, phòng trình diễn dùng mặt đất kiểu cũ: không có phần này */
      G.groupSong && (G.groupSong.visible = !1);
      N && N.q && (N.q.visible = !1);
      return;
    }
    let net = G.net(),
      t = performance.now(),
      [w, h] = N.co_,
      lam = (V, het) => {
        /* mỗi khung khoảng một phần sáu màn hình; mảnh nhỏ thì làm nhiều mảnh */
        let quy = het ? 1e18 : w * h * 0.2,
          L = V.L,
          c = V.c || 1;
        V.i === 0 && !V.vien && !V.sua && (L.seq = G.seq);
        do {
          let o = V.o[V.i++];
          this.nenVe(G, net, N, L, o);
          quy -= o[2] * o[3];
        } while (V.i < V.o.length && (--c > 0 || quy >= V.o[V.i][2] * V.o[V.i][3]) && !N.hong);
        return V.i >= V.o.length;
      };
    if (N.gap_) {
      let V = N.gap_;
      N.gap_ = null;
      lam(V, !0);
      V.L.tam = !0;
      V.L.vien = !!V.ca;
      N.at = t;
      NEN.dung++;
    } else {
      let V = N.viec;
      if (!V && (V = this.nenDoi(N.hien, t))) {
        V.sua = !0;
        N.viec = V;
        N.at = t;
      }
      if (V) {
        N.di || NEN.dung++;
        if (lam(V)) {
          N.viec = null;
          N.at = t;
          V.vien ? (V.L.vien = !0) : V.moi && ((V.L.tam = !0), V.ca && (V.L.vien = !0), this.nenDoiLop(N, V.L));
        }
      }
    }
    if (N.hong) {
      N.bat = !1;
      return void this.nenBuoc();
    }
    N.co = !0;
    G.group.visible = this.sceneView.visible = !1;
    G.groupSong.visible = !0;
    this.nenGhep(net, N, N.hien, w, h);
  },
  /* lớp vừa vẽ xong có tốt hơn lớp đang hiện không */
  nenDoiLop(N, L) {
    if (L === N.hien) return;
    let y = L.x === this.cx && L.z === this.cz && L.zoom === this.zoom;
    if (y || this.nenDu(L, this.cx, this.cz, this.zoom, CAM_YAW) > 0) ((N.hien = L), (N.lech = y ? 0 : 1));
  },
  /* bảng độ cao cao nhất, thấp nhất theo ô của lớp L: tính lại khi lớp vừa đổi hình */
  nenCao(net, N, L, B) {
    if (L.hz && L.hzK === L.ve && L.hzV === L.vien) return;
    let R = this.renderer,
      a = Math.ceil(L.w / 32),
      b = Math.ceil(L.h / 32),
      M = net.M.cao,
      U = M.uniforms,
      old = R.getRenderTarget(),
      ac = R.autoClear;
    L.hz ? (L.hz.width !== a || L.hz.height !== b) && L.hz.setSize(a, b) : (L.hz = new On(a, b, { type: ss, minFilter: 1003, magFilter: 1003, depthBuffer: !1 }));
    N.hq || ((N.hq = new Jt(new bi(2, 2), M)), (N.hq.frustumCulled = N.hq.matrixAutoUpdate = N.hq.matrixWorldAutoUpdate = !1));
    N.hq.material = M;
    U.nenZ.value = L.rt.depthTexture;
    U.nenI.value.copy(L.I);
    U.nenB.value.copy(B);
    U.nenY.value = L.p.y;
    R.autoClear = !1;
    R.setRenderTarget(L.hz);
    R.render(N.hq, L.cam);
    R.setRenderTarget(old);
    R.autoClear = ac;
    L.hzK = L.ve;
    L.hzV = L.vien;
  },
  /* số liệu cho shader ghép */
  nenGhep(net, N, L, w, h) {
    let c = this.camera,
      U = N.q.material.uniforms,
      [mx, my] = N.m,
      V = net.M.song;
    N.q.visible = !0;
    U.nenC.value = L.rt.texture;
    U.nenZ.value = L.rt.depthTexture;
    U.nenI.value.copy(L.I);
    U.nenR.value.set(w, h);
    L.vien ? U.nenB.value.set(0, 0, L.w, L.h) : U.nenB.value.set(mx, my, mx + w, my + h);
    U.nenS.value.set(mx + (this.rungX || 0), my - (this.rungY || 0));
    /* đang dò từ lớp cũ thì chiều sâu lệch chút xíu: dung nham, axit nhích ra trước thêm để không lẫn với nền */
    V.polygonOffsetUnits = N.lech ? -40 : -6;
    if (!N.lech) return void U.nenK.value.set(0, 0, 0);
    this.nenCao(net, N, L, U.nenB.value);
    U.nenH.value = L.hz.texture;
    c.updateMatrixWorld();
    let a = U.nenP1.value.copy(c.matrixWorldInverse);
    a.elements[12] = a.elements[13] = a.elements[14] = 0;
    a.premultiply(c.projectionMatrix);
    U.nenI1.value.copy(a).invert();
    U.nenP.value.copy(L.P);
    U.nenG.value.set(L.cam.near, L.cam.far);
    U.nenD.value.copy(c.position).sub(L.p);
    /* số bước dò: đủ để mỗi bước chỉ nhích vài điểm ảnh trên lớp cũ */
    let [thap, cao] = this.ground.cao || [-12, 53],
      hi = cao + 14 - c.position.y,
      lo = thap - 3 - c.position.y,
      f = new nt(0, 0, 0),
      x = (y) => {
        let r = this.planeAt(this.w / 2, this.h, y),
          e = L.P.elements,
          X = r[0] - L.p.x,
          Y = y - L.p.y,
          Z = r[1] - L.p.z,
          q = e[3] * X + e[7] * Y + e[11] * Z + e[15];
        return f.set(((e[0] * X + e[4] * Y + e[8] * Z + e[12]) / q / 2) * L.w, ((e[1] * X + e[5] * Y + e[9] * Z + e[13]) / q / 2) * L.h, 0).clone();
      },
      s = x(40).distanceTo(x(-6));
    U.nenK.value.set(Math.max(2, Math.min(12, Math.ceil((s * (hi - lo)) / 46 / 4.5) + 1)), hi, lo);
  },
  /* vật đứng yên của cảnh trí có thể đổ bóng vào mảnh đất c */
  vatTim(c) {
    let L = this.still.filter((q) => q.m.visible && q.x + q.r + 60 > c.x0 && q.x - q.r < c.x0 + 100 && q.z + q.r + 26 > c.z0 && q.z - q.r < c.z0 + 100).map((q) => q.m);
    return L.length ? L : null;
  },
  /* ghi độ cao của các lưới L (đứng yên) vào ảnh bóng đang đặt làm đích */
  vatVe(L, cam) {
    let s = this.vatSc || ((this.vatSc = new Ni()), (this.vatSc.matrixAutoUpdate = this.vatSc.matrixWorldAutoUpdate = !1), this.vatSc);
    this.sunRT || this.sunInit();
    s.overrideMaterial = this.sunMat;
    s.children = L;
    this.renderer.render(s, cam);
  },
  /* vẽ một mảnh [x, y, rộng, cao] của lớp L: vẽ vào góc của khung khử răng cưa của cảnh chính, gộp mẫu sang N.tam, rồi chép về đúng chỗ trong lớp (màu và chiều sâu) */
  nenVe(G, net, N, L, [x, y, tw, th]) {
    let R = this.renderer,
      gl = R.getContext(),
      S = this.glow.scene,
      c = L.cam,
      old = R.getRenderTarget(),
      [w, h] = N.co_,
      [mx, my] = N.m,
      M = net.M.ghep,
      U = net.uni,
      anh = (a, b, f) => new On(a, b, { type: ss, minFilter: f, magFilter: f, depthTexture: new mh(a, b, ur) }),
      co = (r, a, b, f) => (!r ? anh(a, b, f) : (r.width !== a || r.height !== b) && r.setSize(a, b), r);
    N.tam ? co(N.tam, w, h) : (N.tam = anh(w, h, 1003));
    if (!N.q) {
      N.q = new Jt(new bi(2, 2), M);
      N.q.frustumCulled = N.q.matrixAutoUpdate = N.q.matrixWorldAutoUpdate = !1;
      N.q.renderOrder = 3;
    }
    N.q.material = M;
    N.q.parent || this.scene.add(N.q);
    /* cả ba khung phải được cấp phát trước khi lấy số hiệu */
    R.setRenderTarget(N.tam);
    L.rt ? co(L.rt, L.w, L.h) : (L.rt = anh(L.w, L.h, 1006));
    R.setRenderTarget(L.rt);
    M.uniforms.nenC.value = M.uniforms.nenZ.value = null;
    c.setViewOffset(w, h, x - mx, L.h - y - th - my, tw, th);
    U.nen.value = 1;
    U.truc.value.set(...L.truc);
    G.group.visible = !0;
    S.viewport.set(0, 0, tw, th);
    S.scissor.set(0, 0, tw, th);
    S.scissorTest = !0;
    R.setRenderTarget(S);
    /* tự gộp mẫu ở dưới, three không phải gộp */
    let n = S.samples;
    S.samples = 0;
    /* chỉ gửi cho card những khối đá, cảnh trí nằm trong khung của mảnh đang vẽ */
    let fr = N.fr || (N.fr = new Oo());
    c.updateMatrixWorld();
    fr.setFromProjectionMatrix(N.fm.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse));
    G.locDa(fr);
    R.render(G.group, c);
    G.locDa(null);
    /* tháp, xác tàu, đá nhỏ… đứng yên: cùng đèn với cảnh chính. Độ đục 2 đánh dấu "thân vật" cho lượt ghép */
    let V = N.sc || ((N.sc = new Ni()), (N.sc.matrixAutoUpdate = N.sc.matrixWorldAutoUpdate = !1), N.sc);
    V.environment = this.scene.environment;
    V.children = this.lights.slice();
    for (let q of this.still) q.nhin && fr.intersectsSphere(N.fs.set(N.fv.set(q.x, q.y, q.z), q.r + 1)) && V.children.push(q.m);
    let ac = R.autoClear;
    R.autoClear = !1;
    THAN.value = 2;
    R.render(V, c);
    THAN.value = 1;
    R.autoClear = ac;
    S.samples = n;
    S.viewport.set(0, 0, w, h);
    S.scissor.set(0, 0, w, h);
    S.scissorTest = !1;
    U.nen.value = 0;
    U.truc.value.set(CRx, CRz, CDx, CDz);
    let P = R.properties,
      a = P.get(S).__webglMultisampledFramebuffer,
      b = P.get(N.tam).__webglFramebuffer,
      d = P.get(L.rt).__webglFramebuffer,
      B = gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT;
    if (N.thu === void 0) for (let i = 0; i < 8 && gl.getError(); i++);
    gl.disable(gl.SCISSOR_TEST);
    R.state.bindFramebuffer(gl.READ_FRAMEBUFFER, a);
    R.state.bindFramebuffer(gl.DRAW_FRAMEBUFFER, b);
    gl.blitFramebuffer(0, 0, tw, th, 0, 0, tw, th, B, gl.NEAREST);
    R.state.bindFramebuffer(gl.READ_FRAMEBUFFER, b);
    R.state.bindFramebuffer(gl.DRAW_FRAMEBUFFER, d);
    gl.blitFramebuffer(0, 0, tw, th, x, y, x + tw, y + th, B, gl.NEAREST);
    R.state.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    R.state.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
    R.setRenderTarget(old);
    L.ve = (L.ve || 0) + 1;
    if (N.thu === void 0 && ((N.thu = gl.getError()), N.thu)) {
      N.hong = !0;
      console.warn("Lớp nền tĩnh: card không chép được chiều sâu, vẽ thẳng như trước (" + N.thu + ")");
    }
  },
});
