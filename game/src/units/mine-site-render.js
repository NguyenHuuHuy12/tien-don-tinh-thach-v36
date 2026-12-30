/**
 * Mỏ phụ M-02: phần dựng hình (gắn thêm vào lớp dựng hình Gf) và phần vẽ đè lên màn hình (vòng chiếm, chữ, thanh tiến độ).
 * Mỗi lưới của mỏ là một lượt vẽ cho mọi mỏ đang nhìn thấy: đá, thân máy, mũi khoan, ba tinh thể; mỗi mỏ có đồng hồ riêng.
 *  - chưa khai thác: tư thế mặc định; đang thiết lập: máy thử từng nhịp, tia hàn; đang khai thác: clip Mining lặp 4 giây;
 *  - mất vào tay quái: clip Depleted một lần 2 giây (máy dừng, tinh thể vỡ xuống) rồi giữ khung cuối, đèn đỏ nháy; chiếm lại thì tinh thể mọc
 *    lại dần theo tiến độ thiết lập;
 *  - đèn tam giác: vàng khi chưa chiếm, chuyển dần sang xanh theo tiến độ chiếm, nháy khi thiết lập, sáng đều khi khai thác.
 */
const MS_CAP = 24;
function msMat(map) {
  let m = new jn({ map, vertexColors: !0, roughness: 1, metalness: 1, side: 2 });
  m.onBeforeCompile = (t) => {
    t.vertexShader =
      `attribute vec3 mrx; attribute vec3 em; attribute vec4 iLamp; varying vec3 vMrx; varying vec3 vEm; varying vec4 vLamp;
` + t.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vMrx = mrx; vEm = em; vLamp = iLamp;");
    /* mrx.z: 0 = chỉ màu đỉnh, 1 = nhân ảnh màu, 2 = đèn tín hiệu */
    t.fragmentShader =
      ky +
      `varying vec3 vMrx; varying vec3 vEm; varying vec4 vLamp;
` +
      t.fragmentShader
        .replace("#include <map_fragment>", "diffuseColor.rgb *= mix(vec3(1.0), texture2D(map, vMapUv).rgb, 1.0 - step(0.5, abs(vMrx.z - 1.0))) * vLamp.a;")
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor = vMrx.y;")
        .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vMrx.x;")
        .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vMrx.z > 1.5 ? vLamp.rgb : vEm * 0.8 * vLamp.a;")
        .replace("#include <tonemapping_fragment>", "gl_FragColor.rgb = acesFit(gl_FragColor.rgb);");
  };
  m.customProgramCacheKey = () => "mine-m02";
  return m;
}
class SiteRig {
  constructor(scene, A) {
    this.A = A;
    this.n = 0;
    this.st = new Map();
    this.lamp = new ni(new Float32Array(MS_CAP * 4), 4);
    this.lamp.setUsage(Kn);
    let geo = (g) => {
        let o = new se();
        o.setAttribute("position", new ae(g.pos, 3));
        o.setAttribute("normal", new ae(g.nor, 3));
        o.setAttribute("uv", new ae(g.uv, 2));
        o.setAttribute("color", new ae(g.col, 3));
        o.setAttribute("em", new ae(g.em, 3));
        o.setAttribute("mrx", new ae(g.mrx, 3));
        o.setAttribute("iLamp", this.lamp);
        o.setIndex(new ae(g.idx, 1));
        return o;
      },
      mat = msMat(A.amberTex),
      rock = Of(new jn({ map: A.rockTex, color: new Lt(0.86, 0.84, 0.98), roughness: 0.82, metalness: 0.06, side: 2 })),
      mk = (g, m) => {
        let o = new $n(geo(g), m, MS_CAP);
        o.instanceMatrix.setUsage(Kn);
        o.frustumCulled = !1;
        o.count = 0;
        o.visible = !1;
        scene.add(o);
        return o;
      };
    this.rock = mk(A.rock, rock);
    this.body = mk(A.body, mat);
    this.auger = mk(A.auger, mat);
    this.cr = A.cr.map((g) => mk(g, mat));
    this.all = [this.rock, this.body, this.auger, ...this.cr];
    this.q = A.crT.map((c) => new an(...c.r));
    this.M = new Kt();
    this.L = new Kt();
    this.X = new Kt();
  }
  /* p: x, y, z, yaw; pose: { y, a, s: [3] }; lamp: [r, g, b, sáng tối của thân] */
  push(x, y, z, yaw, pose, lamp) {
    if (this.n >= MS_CAP) return;
    let i = this.n++,
      A = this.A,
      S = MN_S,
      M = this.M.makeRotationY(yaw).scale(new nt(S, S, S)).setPosition(x, y, z);
    this.rock.setMatrixAt(i, M);
    this.body.setMatrixAt(i, M);
    this.L.makeRotationY(pose.a).setPosition(A.augT[0], pose.y, A.augT[2]);
    this.auger.setMatrixAt(i, this.X.multiplyMatrices(M, this.L));
    this.cr.forEach((c, k) => {
      let v = Math.max(1e-4, pose.s[k]);
      this.L.compose(new nt(...A.crT[k].t), this.q[k], new nt(v, v, v));
      c.setMatrixAt(i, this.X.multiplyMatrices(M, this.L));
    });
    this.lamp.array.set(lamp, i * 4);
  }
  flush() {
    for (let m of this.all) {
      m.count = this.n;
      m.visible = this.n > 0;
      this.n && (m.instanceMatrix.needsUpdate = !0);
    }
    this.n && (this.lamp.needsUpdate = !0);
    this.n = 0;
  }
}
/* đọc một dãy khung (30 khung/giây) tại t giây */
function msRead(L, t, n) {
  let f = Math.max(0, Math.min(n - 1, t * 30)),
    a = Math.floor(f),
    b = Math.min(n - 1, a + 1);
  return L[a] + (L[b] - L[a]) * (f - a);
}
Gf.prototype.msDraw = function (g, dt, terr, seen) {
  if (!MSA || !g.mines) return;
  let R = this.msRig || (this.msRig = new SiteRig(this.scene, MSA)),
    A = MSA;
  if (R.g !== g) (R.st.clear(), (R.g = g));
  dt = Math.min(dt, 0.1);
  for (let m of g.mines) {
    if (!seen(m.x, m.z, 22)) continue;
    let S = R.st.get(m.id),
      gone = !m.held && !!m.lost,
      now = this.time;
    if (!S) R.st.set(m.id, (S = { clk: 0, off: 0, a: 0, w: 0, y: A.augT[1], dep: gone ? 9 : -1, on: !1 }));
    let s = [1, 1, 1],
      k = terr.at(m.x, m.z) - 0.2,
      at = (p) => {
        let [x, z] = mnAt(m.x, m.z, m.yaw, [p[0], p[2]]);
        return [x, k + p[1] * MN_S, z];
      };
    if (gone) {
      /* quái chiếm: Depleted một lần, giữ khung cuối */
      S.dep < 0 && ((S.dep = 0), (S.off = S.a), (S.on = !1));
      S.dep = Math.min(9, S.dep + dt);
      let D = A.depleted;
      s = D.s.map((L) => msRead(L, S.dep, D.n));
      S.dep < 2 && (S.a = S.off + msRead(D.a, S.dep, D.n));
      S.y += (A.augT[1] - S.y) * Math.min(1, dt * 4);
    } else {
      /* vừa giành lại: tinh thể mọc lại theo tiến độ thiết lập */
      if (S.dep >= 0) {
        let D = A.depleted;
        m.on || !m.held ? (S.dep = -1) : (s = D.s.map((L) => msRead(L, Math.min(S.dep, 2) * (1 - m.set), D.n)));
      }
      if (m.on || (m.relic && g.camp && g.camp.well > 0)) {
        S.on || ((S.on = !0), (S.clk = 0), (S.off = S.a));
        let old = S.clk,
          Q = A.mining;
        S.clk = (S.clk + dt) % 4;
        S.clk < old && (S.off += Q.a[Q.n - 1]);
        S.a = S.off + msRead(Q.a, S.clk, Q.n);
        S.y = msRead(Q.y, S.clk, Q.n);
        s = Q.s.map((L) => msRead(L, S.clk, Q.n));
        S.w = -12.5;
        /* bụi và mảnh tím ở chân mũi khoan, đậm hơn lúc ép xuống */
        let [x, y, z] = at([0, 0.98, 0.284]),
          p = (A.augT[1] - S.y) / 0.12;
        if (!oi) {
          ft() < dt * (2 + 5 * p) && this.puff(x + (ft() - 0.5) * 2, y, z + (ft() - 0.5) * 2, 0.8, 4, 1.1 + ft() * 0.8, 0.34, 0.42, (ft() - 0.5) * 4, 3, (ft() - 0.5) * 4);
          ft() < dt * 9 * p && this.sparks(x, y + 0.4, z, 1, 13, ft() < 0.45 ? [4.2, 2, 0.6] : [2.4, 0.7, 4.6], 0.46, 0.4);
          if (ft() < dt * 0.9) {
            let [ex, ey, ez] = at([0, 2.72, -0.95]);
            this.puff(ex, ey, ez, 0.8, 3.4, 2.2, 0.55, 0.26, 1.2, 3.4, 0);
          }
        }
      } else {
        S.on = !1;
        /* thiết lập: quay thử từng nhịp, nhanh dần theo tiến độ; còn lại: quay chậm rồi dừng */
        let set = m.held && m.set < 1 && (m.nw > 0 || (!g.camp && !g.mnOn)),
          beat = set ? Math.max(0, Math.sin(now * 3.1 + m.x)) : 0,
          want = set ? -(1.5 + 10 * m.set * m.set) * beat : 0;
        S.w += (want - S.w) * Math.min(1, dt * (set ? 7 : 1.6));
        S.a += S.w * dt;
        S.y += (A.augT[1] - 0.09 * beat * m.set - S.y) * Math.min(1, dt * 6);
        if (set && !oi) {
          if (ft() < dt * 5) {
            let [x, y, z] = at([(ft() - 0.5) * 0.9, 1.15 + ft() * 1.4, 0.55 - ft() * 1.7]);
            this.sparks(x, y, z, 4, 11, [2.4, 3.6, 5.2], 0.5, 0.35);
            this.flash1(x, y, z, 4.5, [1.6, 2.6, 4], 0.07);
          }
        }
      }
    }
    /* đèn tam giác và độ sáng thân máy */
    let bl = 0.5 + 0.5 * Math.sin(now * 7 + m.z),
      c =
        gone ? [0.25 + 2.1 * bl, 0.05 + 0.12 * bl, 0.05 + 0.1 * bl]
        : m.on ? [0.1, 2.3, 2.7]
        : m.held ? [0.06 + 0.1 * bl, 0.5 + 1.5 * bl, 0.6 + 1.8 * bl]
        : m.cap > 0 ? [1.9 * (1 - m.cap) * (0.5 + 0.5 * bl), 0.8 + 1 * m.cap * bl, 0.1 + 2.1 * m.cap * bl]
        : [1.25, 0.6, 0.07],
      br = gone ? 0.6 : m.on ? 1 : m.held ? 0.92 : 0.8;
    R.push(m.x, k, m.z, m.yaw, { y: S.y, a: S.a, s }, [...c, br]);
    let [lx, ly, lz] = at([0, 2.52, 0.8]);
    this.light.push(lx, ly, lz, m.on ? 6.5 : 4.5, c[0] * 0.5, c[1] * 0.5, c[2] * 0.5);
  }
  R.flush();
};
/* ---------- vẽ đè lên màn hình: vòng chiếm trên đất, chữ và thanh tiến độ ---------- */
const MS_COL = { free: "#ffcf7a", cap: "#ffd65a", fight: "#ff8a96", wait: "#8ff5e0", set: "#5fe1ff", on: "#8ff5e0", lose: "#ff6f86", gone: "#ff8a96" };
/* dấu mỏ trên bản đồ nhỏ và bản đồ toàn cảnh: ô vuông viền tối, màu theo tình hình; bản đồ toàn cảnh ghi thêm tên và số thợ.
   Cam: chưa chiếm. Xanh dương: đã chiếm, chưa ra quặng. Xanh ngọc: đang ra quặng. Đỏ nháy: đang bị nhắm, đang bị giành hoặc đã mất. */
function mineMark(a, x, y, q, big, aimed) {
  let [k, , p] = mt.msSay(q),
    now = performance.now(),
    hot = aimed || k === "lose" || k === "fight",
    c = k === "on" ? "#35f0d0" : k === "set" || k === "wait" ? "#5fb8ff" : k === "gone" ? "#a02840" : "#ffb84a",
    r = big ? 6 : aimed ? 4 : 3.4;
  hot && now % 500 < 250 && (c = "#ff3d5e");
  k === "gone" && now % 1000 < 500 && (c = "#ff3d5e");
  k === "cap" && now % 600 < 300 && (c = "#fff2c0");
  /* trận chung: viền theo màu người giữ mỏ */
  a.fillStyle = mt.dd && q.held && q.pl >= 0 ? DD_CFG.mau[q.pl] : "#05070e";
  a.fillRect(x - r - 1.5, y - r - 1.5, 2 * r + 3, 2 * r + 3);
  a.fillStyle = c;
  a.fillRect(x - r, y - r, 2 * r, 2 * r);
  if (!big) return;
  let per = p == null ? "" : ` ${Math.round(p * 100)}%`,
    say = {
      cap: " · đang chiếm" + per,
      fight: " · còn quái",
      set: " · thiết lập" + per,
      wait: " · chờ thợ",
      on: q.drill ? ` · ${q.drill}/${Math.min(MNK.perMine, q.slots.length)} thợ` : "",
      lose: " · sắp mất",
      gone: " · đã mất",
    };
  Mi(q.id + (say[k] || ""), x, y + r + 14, MS_COL[k], 11, a);
}
/* cung tròn nằm trên mặt đất, bắt đầu từ phía trên màn hình, đi theo chiều kim đồng hồ */
function msArc(x, z, r, from, to, col, w, dash) {
  let n = Math.max(3, Math.ceil(72 * (to - from))),
    a0 = Math.atan2(-CDx, -CDz);
  Wt.beginPath();
  for (let i = 0; i <= n; i++) {
    let a = a0 - (from + ((to - from) * i) / n) * us,
      px = x + Math.sin(a) * r,
      pz = z + Math.cos(a) * r,
      [sx, sy] = vt.toScreen(px, vt.heightAt(px, pz) + 0.3, pz);
    i ? Wt.lineTo(sx, sy) : Wt.moveTo(sx, sy);
  }
  Wt.strokeStyle = col;
  Wt.lineWidth = w;
  Wt.setLineDash(dash || []);
  Wt.stroke();
  Wt.setLineDash([]);
}
/* mỏ phụ đang là đích của bài hướng dẫn chiến dịch (nếu có) */
function msFocus() {
  let C = mt && mt.camp;
  if (!C || C.wi < 0 || CAMP_HOLD || C.phase === "done" || C.phase === "intro") return null;
  let F = campFoc();
  return mt.mines.find((m) => !m.relic && At(m.x - F.x, m.z - F.z) < 3) || null;
}
function msMarks(inside, zoom) {
  let foc = msFocus();
  for (let n of mt.mines) {
    let [x, y] = vt.toScreen(n.x, vt.heightAt(n.x, n.z) + 21, n.z);
    if (!inside(x, y)) continue;
    /* bầy đang kéo tới mỏ này: báo đỏ ở mọi mức phóng */
    let g = !mt.camp && mt.goals.length ? mt.goals.find((q) => q.mine === n) : null;
    if (g && g.m > 0 && (n.held || n.cap > 0.05)) {
      let t = performance.now() / 1e3;
      msArc(n.x, n.z, MSK.r + 8 + 3 * Math.sin(t * 5), 0, 1, "#ff4d6d", 3, [12, 8]);
      Mi(`${g.m} quái đang kéo tới mỏ ${n.id}`, x, y - 26, Math.sin(t * 7) > 0 ? "#ffd3da" : "#ff6a80", 12.5);
    }
    if (zoom <= 3.2) continue;
    /* giàn khoan lạ ở Miệng Giếng: không phải mỏ của ta, không chiếm được */
    if (n.relic) {
      Mi("Giàn khoan số 9 · không rõ của ai", x, y, "#ffb08a", 12);
      continue;
    }
    let [k, say, p] = mt.msSay(n),
      c = MS_COL[k],
      now = performance.now() / 1e3;
    /* chưa có quân tới: bảng hướng dẫn đã chỉ mũi tên vào mỏ này */
    if (n === foc && k === "free") continue;
    if (k === "cap" || k === "fight" || k === "lose" || k === "set") {
      msArc(n.x, n.z, MSK.r, 0, 1, c + "55", 2, [6, 7]);
      p > 0.005 && msArc(n.x, n.z, MSK.r, 0, p, c, 4.5);
    } else k === "free" && zoom > 5 && msArc(n.x, n.z, MSK.r, 0, 1, c + "40", 1.5, [3, 8]);
    /* chữ và thanh nhỏ phía trên máy khoan */
    let big = p != null && (k === "cap" || k === "set" || k === "lose" || k === "fight");
    Mi(say, x, y - (big ? 9 : 0), k === "lose" && Math.sin(now * 9) > 0.3 ? "#ffffff" : c, big ? 12.5 : 11);
    if (big) {
      let w = 108,
        l = x - w / 2;
      Wt.fillStyle = "rgba(4,7,14,.86)";
      Wt.fillRect(l - 1.5, y - 2.5, w + 3, 8);
      Wt.fillStyle = c;
      Wt.fillRect(l, y - 1, w * Math.max(0.01, p), 5);
    }
  }
}
