/**
 * Bản đồ chiến thuật của bố cục RTS (phím M). Mở ra không dừng trận, đóng lại không mất lựa chọn.
 *  - Quân đoàn, bảng lệnh, thẻ mặt trận vẫn dùng như ngoài trận vì bản đồ chừa chỗ cho chúng.
 *  - Trái: chọn quân hoặc xác nhận chỗ đang ngắm; kéo trái: quét chọn; trái vào chỗ trống: chuyển camera (bản đồ vẫn mở). Phải: ra lệnh.
 *  - Bảy lớp bật tắt được, có chú giải. Lớp hỏa lực tính cả tầm tối thiểu và vách chắn đạn thật (clearShot). Chỉ vẽ thứ người chơi đã thấy.
 *  - Vẽ và nhận chuột dùng chung mapXf (input/rts-input.js).
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const TM_LAY = {
  quan: ["Quân", "#5fe8ff", "quân ta, khoang, quái đang nhìn thấy"],
  hau: ["Hậu cần", "#ffd070", "mỏ, công trình, thợ mỏ, kho tiếp tế"],
  hoa: ["Hỏa lực", "#ff9a3c", "đất mà súng của ta bắn tới được: đã trừ tầm tối thiểu và chỗ khuất sau vách, càng đậm càng mạnh"],
  kk: ["Phòng không", "#7fa8ff", "vùng trời mà súng của ta bắn tới"],
  nguy: ["Nguy cơ", "#ff5c7a", "điểm nguy cơ từng mặt trận; sọc xám là chưa trinh sát"],
  cao: ["Cao điểm", "#ffe066", "đất cao cấp 1, 2 (nhìn và bắn xa hơn), khe, lối đất"],
  dich: ["Mục tiêu", "#ff7ad0", "ổ quái đã biết, Boss, chỉ huy bầy đàn, việc của chiến dịch"],
  cua: ["Cửa quái", "#ff5d6a", "mũi tên đỏ là cửa quái ra quân (gạch chéo: đã bịt), vòng tím đứt nét là chỗ quái có thể nấp"],
};
var TMAP = { on: { quan: 1, hau: 1, hoa: 0, kk: 0, nguy: 1, cao: 0, dich: 1, cua: 1 }, at: null, drag: null, cov: null, job: null, hi: null };
try {
  Object.assign(TMAP.on, JSON.parse(localStorage.getItem("tdtt_lopbd") || "{}"));
} catch {}
function tmBuild() {
  if (xt("tmBar")) return;
  let bar = rtsEl("div", "rto", `<div class="a"><button data-t="line" title="Chọn quân rồi bấm hai đầu mút: quân chia đều giữ tuyến">╱ Tuyến phòng thủ</button><button data-t="patrol" title="Chọn quân rồi bấm từng mốc">⟲ Tuần tra</button><button data-t="rally" title="Lính mới từ Nhà Lính sẽ tới đứng ở đây">⚑ Điểm tập kết</button><button data-t="skill"></button><button data-t="carpet"></button></div><div class="l" role="group" aria-label="Lớp bản đồ"></div>`);
  bar.id = "tmBar";
  let L = bar.querySelector(".l");
  for (let [k, [n, c, tip]] of Object.entries(TM_LAY)) {
    let b = rtsEl("button", "", `<i style="background:${c}"></i>${n}`);
    b.dataset.l = k;
    b.title = tip;
    L.append(b);
  }
  bar.onclick = (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    b.blur();
    if (b.dataset.l) {
      TMAP.on[b.dataset.l] = TMAP.on[b.dataset.l] ? 0 : 1;
      try {
        localStorage.setItem("tdtt_lopbd", JSON.stringify(TMAP.on));
      } catch {}
      return tmBar(), hd();
    }
    let t = b.dataset.t;
    if (t === "line") return Ne.size ? rtsAim("line") : Pe("Chọn quân trước rồi vẽ tuyến phòng thủ.", !0, 2e3);
    if (t === "patrol") return rtsOrdBtn("patrol", !1);
    if (t === "rally") {
      let H = mt.works.filter((w) => w.type === "nha_linh");
      return H.length ? rtsAim("rally", { w: zn.size === 1 && H.some((w) => zn.has(w.id)) ? [...zn][0] : 0 }) : Pe("Chưa có Nhà Lính nào để đặt điểm tập kết.", !0, 2400);
    }
    if (t === "skill") return (RU.aim = null), kc(cmdKey());
    if (t === "carpet") return carpetGo();
  };
  Lr.insertBefore(bar, $m);
  let lg = rtsEl("div", "rto");
  lg.id = "tmLeg";
  Lr.append(lg);
  $m.addEventListener("pointermove", (e) => {
    if (!RU.live) return;
    let X = mapXf($m, atlas30.range());
    TMAP.at = X.at(e.clientX, e.clientY);
    if (TMAP.drag) {
      TMAP.drag.x1 = e.clientX;
      TMAP.drag.y1 = e.clientY;
      Math.hypot(TMAP.drag.x1 - TMAP.drag.x0, TMAP.drag.y1 - TMAP.drag.y0) > 6 && (TMAP.drag.mv = 1);
    }
    (TMAP.drag || RU.aim || Te) && tmDraw();
  });
  $m.addEventListener("pointerleave", () => (TMAP.at = null));
  $m.addEventListener("pointerup", tmUp);
  $m.addEventListener("pointercancel", () => (TMAP.drag = null));
}
/* nút lớp, kỹ năng và dòng chú giải */
function tmBar() {
  let bar = xt("tmBar");
  if (!bar) return;
  for (let b of bar.querySelectorAll("[data-l]")) b.setAttribute("aria-pressed", String(!!TMAP.on[b.dataset.l]));
  bar.querySelector('[data-l="cua"]').hidden = !ue.tt;
  tmTt();
  let s = bar.querySelector('[data-t="skill"]'),
    k = cmdKey();
  campSet(s, k === "tia" ? `☄ ${CT_F.name} · ${mt.tiaCd > 0 ? Math.ceil(mt.tiaCd) + " giây" : "sẵn sàng"}` : k === "rain" ? `☄ Mưa Thép · ${mt.rainCd > 0 ? Math.ceil(mt.rainCd) + " giây" : "sẵn sàng"}` : `☄ Pháo kích ${mt.strike.charges}/${ao}`);
  s.title = `Kỹ năng chỉ huy: bấm rồi bấm trái lên bản đồ. Bán kính ${cmdR(k)} ô, không tốn tài nguyên, có hồi chiêu.`;
  let c = bar.querySelector('[data-t="carpet"]');
  c.hidden = xt("carpet").hidden;
  campSet(c, `✈ Rải thảm ${mt.carpet.charges ? "sẵn sàng" : "đang hồi"}`);
  campSet(
    xt("tmLeg"),
    Object.entries(TM_LAY)
      .filter(([q]) => TMAP.on[q] && (q !== "cua" || ue.tt))
      .map(([, q]) => `<span><i style="background:${q[1]}"></i>${q[0]}: ${q[2]}</span>`)
      .join("") || "Bật một lớp ở hàng trên để xem.",
    "innerHTML"
  );
}
function tmOpen() {
  tmBuild();
  TMAP.drag = null;
  TMAP.at = null;
  rtsPanel(null, !0);
  let t = Lr.querySelector("#bmTop span");
  t && (t.innerHTML = `Trái: chọn quân, chuyển camera · Kéo trái: quét chọn · Phải: ra lệnh, Ctrl + phải: tiến công, Shift: nối hàng · <i class="kb">${rtsKeyName(RTS_KB.map)} hoặc Esc để trở về</i>`);
  campSet(xt("bmX"), "Trở về ✕");
  tmBar();
  tmSize();
}
/* khung vẽ đúng tỷ lệ đất trong chỗ trống giữa thanh trên, cột thẻ và quân đoàn */
function tmSize() {
  let [a, b] = atlas30.range(),
    k = (b - a) / ue.h,
    R = Lr.getBoundingClientRect(),
    M = $m.getBoundingClientRect(),
    B = xt("rtBR").getBoundingClientRect(),
    /* chú thích nằm bên trái cụm lệnh; mọi thứ dưới bản đồ (tọa độ, chú thích, viền) phải nằm trên thanh quân đoàn */
    lw = Math.floor(B.left - R.left - 20) + "px";
  xt("tmLeg").style.maxWidth !== lw && (xt("tmLeg").style.maxWidth = lw);
  let duoi = Math.max(40, Lr.getBoundingClientRect().bottom - $m.getBoundingClientRect().bottom),
    w = Lr.clientWidth - 16,
    h = Math.max(140, xt("rtMid").getBoundingClientRect().top - M.top - duoi - 4);
  w / k > h ? (w = h * k) : (h = w / k);
  /* góc dưới phải chạm cụm lệnh thì thu lại vừa đủ */
  if (B.width && M.left + w > B.left - 6 && M.top + h > B.top - 6) {
    let h1 = Math.max(140, B.top - 6 - M.top, (B.left - 6 - M.left) / k);
    h1 < h && ((h = h1), (w = h * k));
  }
  let W = Math.floor(w) + "px",
    H = Math.floor(h) + "px";
  ($m.style.width !== W || $m.style.height !== H) && (($m.style.width = W), ($m.style.height = H));
  let t = xt("tmTt"),
    tx = $m.offsetLeft + Math.floor(w) + 16,
    tw = Lr.clientWidth - tx - 10;
  if (t && ue.tt) {
    t.hidden = tw < 250;
    let S = `left:${tx}px;top:${$m.offsetTop}px;width:${Math.min(tw, 560)}px;height:${Math.floor(h)}px`;
    t.dataset.s !== S && ((t.dataset.s = S), (t.style.cssText = S));
  }
}
/* bản đồ Thử thách: chỗ trống bên phải ghi tên bản đồ, thế trận và ghi chú từng cao điểm */
function tmTt() {
  let t = xt("tmTt"),
    m = !mt.camp && TT_BY[ue.tt];
  if (!m) return void (t && (t.hidden = !0));
  t || ((t = rtsEl("div", "rto")), (t.id = "tmTt"), Lr.append(t));
  if (t.dataset.m === m.id) return;
  t.dataset.m = m.id;
  let dong = (q) => `<li><b>${q.name}</b> ${q.note}</li>`;
  t.innerHTML = `<h3>${m.ten}<small>${amCo(m)} ô</small></h3><p>${m.y}</p><h4>Cao điểm</h4><ul>${m.marks.filter((q) => q.kind === "H").map(dong).join("")}</ul><h4>Khe và lối hẹp</h4><p>${m.marks
    .filter((q) => q.kind === "K")
    .map((q) => `<b>${q.name}</b> ${(q.note.match(/\d+ ô/) || [""])[0]}`)
    .join(" · ")}</p><h4>Mỏ</h4><ul>${m.marks
    .filter((q) => q.kind === "M")
    .map((q) => `<li><b>${q.id}</b> ${q.note}</li>`)
    .join("")}</ul>`;
}
/* ---------- chuột ---------- */
function tmDown(s) {
  s.preventDefault();
  let X = mapXf($m, atlas30.range()),
    [x, z] = X.at(s.clientX, s.clientY);
  if (s.button === 2) return void rtsMapHit(x, z, !0, s.shiftKey, s.ctrlKey || s.metaKey, "bản đồ chiến thuật", X.kx), void tmDraw();
  if (s.button) return;
  if (Te || RU.aim) return void rtsMapHit(x, z, !1, s.shiftKey, !1, "bản đồ chiến thuật", X.kx), void tmDraw();
  try {
    $m.setPointerCapture(s.pointerId);
  } catch {}
  TMAP.drag = { x0: s.clientX, y0: s.clientY, x1: s.clientX, y1: s.clientY, mv: 0, sh: s.shiftKey };
}
function tmUp(s) {
  let D = TMAP.drag;
  if (!D || !RU.live) return;
  TMAP.drag = null;
  let X = mapXf($m, atlas30.range()),
    [xa, za] = X.at(D.x0, D.y0),
    [xb, zb] = X.at(D.x1, D.y1);
  if (D.mv) {
    let F = [],
      W = [];
    for (let d of mt.defs) if (d.state !== "board" && !d.lc && d.x >= Math.min(xa, xb) && d.x <= Math.max(xa, xb) && d.z >= Math.min(za, zb) && d.z <= Math.max(za, zb)) (ee[d.type].worker ? W : F).push(d.id);
    D.sh || (Ne.clear(), Oe.clear());
    zn.clear();
    mn = -1;
    for (let i of F.length || (D.sh && Ne.size) ? F : W) Ne.add(i);
    return n1(), tmDraw();
  }
  let P = rtsNearPick(xa, za, 8 / X.kx);
  if (P.d) {
    mn = -1;
    zn.clear();
    Oe.clear();
    /* trên bản đồ, một chấm thường là cả tốp: lấy mọi quân chiến đấu trong 14 ô quanh nó */
    let L = ee[P.d.type].worker ? [P.d] : mt.defs.filter((d) => d.state !== "board" && !ee[d.type].worker && At(d.x - P.d.x, d.z - P.d.z) < 14);
    D.sh || Ne.clear();
    let all = D.sh && L.every((d) => Ne.has(d.id));
    for (let d of L) all ? Ne.delete(d.id) : Ne.add(d.id);
    return n1(), tmDraw();
  }
  if (P.w) return D.sh || (Ne.clear(), Oe.clear(), zn.clear()), zn.add(P.w.id), n1(), tmDraw();
  ad(xa, za);
  tmDraw();
}
/* ---------- lớp hỏa lực: tính dần, mỗi nhịp tối đa vài nghìn phép xét đường đạn ---------- */
const TM_C = 10;
function tmCover() {
  let [a, b] = atlas30.range(),
    now = performance.now(),
    J = TMAP.job;
  if (!J) {
    if (TMAP.cov && TMAP.cov.g === mt && TMAP.cov.a === a && now - TMAP.cov.t < 1500) return;
    let G = new Map(),
      put = (x, z, y, R, mn0, los, g, s, v) => {
        let k = [(x / TM_C) | 0, (z / TM_C) | 0, R | 0, los ? 1 : 0, g, s].join();
        G.has(k) ? (G.get(k).v += v) : G.set(k, { x, z, y, R, mn0, los, g, s, v });
      };
    for (let d of mt.defs) {
      let K = ee[d.type];
      if (K.worker || d.state === "board") continue;
      let [g, s] = frCan(d);
      if (!g && !s) continue;
      let far = K.kind === "arty" || K.kind === "rocket" || K.aircraft || K.kind === "titan" || K.kind === "beam" || d.team;
      put(d.x, d.z, mt.eyeY(d.type, d.x, d.z), (d.team ? 60 : mt.rangeOf(d) || K.range || 10) + d.r, K.minRange || 0, !far, g, s, frGun(K, d.type));
    }
    for (let w of mt.works) {
      let K = oe[w.type];
      K.dmg && w.prog >= 1 && put(w.x, w.z, mt.eyeY(w.type, w.x, w.z), mt.rangeAt(w.type, w.x, w.z), K.minRange || 0, w.type === "tru", 1, w.type === "tru" ? 1 : 0, frGun(K, w.type));
    }
    let W = Math.ceil((b - a) / TM_C),
      H = Math.ceil(ue.h / TM_C);
    J = TMAP.job = { g: mt, a, W, H, L: [...G.values()], i: 0, c: 0, G: new Float32Array(W * H), A: new Float32Array(W * H) };
  }
  if (J.g !== mt || J.a !== a) return void (TMAP.job = null);
  let t0 = performance.now();
  for (; J.i < J.L.length && performance.now() - t0 < 5; J.i++) {
    let q = J.L[J.i],
      x0 = Math.max(0, ((q.x - q.R - a) / TM_C) | 0),
      x1 = Math.min(J.W - 1, ((q.x + q.R - a) / TM_C) | 0),
      z0 = Math.max(0, ((q.z - q.R) / TM_C) | 0),
      z1 = Math.min(J.H - 1, ((q.z + q.R) / TM_C) | 0);
    for (let j = z0; j <= z1; j++)
      for (let i = x0; i <= x1; i++) {
        let x = a + (i + 0.5) * TM_C,
          z = (j + 0.5) * TM_C,
          d = At(x - q.x, z - q.z);
        if (d > q.R || d < q.mn0) continue;
        q.s && (J.A[j * J.W + i] += q.v);
        /* đường đạn tới tầm ngang thân quái đứng ở ô đó */
        q.g && (!q.los || d < 6 || mt.map.clearShot(q.x, q.z, q.y, x, z, mt.terrain.at(x, z) + 4)) && (J.G[j * J.W + i] += q.v);
      }
  }
  if (J.i < J.L.length) return;
  TMAP.job = null;
  let mk = (V, [r, g, b_]) => {
    let c = document.createElement("canvas");
    c.width = J.W;
    c.height = J.H;
    let x = c.getContext("2d"),
      I = x.createImageData(J.W, J.H);
    for (let i = 0; i < V.length; i++) {
      if (!V[i]) continue;
      I.data[i * 4] = r;
      I.data[i * 4 + 1] = g;
      I.data[i * 4 + 2] = b_;
      I.data[i * 4 + 3] = Math.min(190, 40 + 26 * Math.log2(1 + V[i] / 60));
    }
    x.putImageData(I, 0, 0);
    return c;
  };
  TMAP.cov = { g: mt, a, t: performance.now(), W: J.W, H: J.H, V: J.G, VA: J.A, hoa: mk(J.G, [255, 138, 40]), kk: mk(J.A, [110, 150, 255]) };
}
/* đất cao của lát bản đồ đang mở: tính một lần */
function tmHigh(a, b) {
  if (TMAP.hi && TMAP.hi.u === ue && TMAP.hi.a === a) return TMAP.hi.c;
  let s = 6,
    W = Math.ceil((b - a) / s),
    H = Math.ceil(ue.h / s),
    c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  let x = c.getContext("2d");
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      let l = mt.level(a + (i + 0.5) * s, (j + 0.5) * s);
      l && ((x.fillStyle = l > 1 ? "rgba(255,214,70,.62)" : "rgba(255,224,102,.34)"), x.fillRect(i, j, 1, 1));
    }
  TMAP.hi = { u: ue, a, c };
  return c;
}
/* ---------- vẽ ---------- */
function tmDraw() {
  if (Lr.hidden) return;
  tmSize();
  let cv = $m,
    w = cv.clientWidth,
    h = cv.clientHeight;
  if (!w || !h) return;
  let dpr = Math.min(2, devicePixelRatio || 1),
    c = cv.getContext("2d"),
    [x0, x1] = atlas30.range(),
    k = w / (x1 - x0),
    kz = h / ue.h,
    p = (x) => (x - x0) * k,
    d = (z) => z * kz,
    f = ha.width / ue.w,
    on = TMAP.on,
    now = performance.now();
  (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) && ((cv.width = Math.round(w * dpr)), (cv.height = Math.round(h * dpr)));
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.drawImage(ha, x0 * f, 0, (x1 - x0) * f, ha.height, 0, 0, w, h);
  c.imageSmoothingEnabled = !0;
  on.cao && c.drawImage(tmHigh(x0, x1), 0, 0, w, h);
  PE(c, p(0), k, kz);
  if (on.hoa || on.kk) {
    tmCover();
    if (TMAP.cov && TMAP.cov.g === mt && TMAP.cov.a === x0) {
      on.hoa && c.drawImage(TMAP.cov.hoa, 0, 0, w, h);
      on.kk && c.drawImage(TMAP.cov.kk, 0, 0, w, h);
    }
  }
  /* mặt trận: nền theo mức nguy cơ, sọc xám khi chưa rõ */
  let D = frDef(mt),
    F = mt.fr;
  if (on.nguy && D && F) {
    let col = ["127,217,164", "207,224,122", "255,207,90", "255,154,60", "255,77,109"];
    for (let pass = 0; pass < 2; pass++)
      D.forEach((f, i) => {
        let S = F.S[i],
          unk = S.unk && !S.lv;
        if (!S.show) return;
        if (!pass) {
          c.save();
          c.beginPath();
          /* bản đồ dài: chỉ tô đoạn quanh nơi cần giữ, không nhuộm cả phía quái chưa tới */
          if (f.r)
            for (let q of f.r) {
              let l = Math.max(q[0], f.view[0] - 420),
                r = Math.min(q[2], Math.max(f.view[0], S.hot ? S.hot[0] : 0) + 300);
              r > l && c.rect(p(l), d(q[1]), (r - l) * k, (q[3] - q[1]) * kz);
            }
          else if (D.lab) frPath(D, i, c, p, d);
          else {
            let [sx, sz, dir] = f.sec,
              e = 320,
              a = { T: [-e, -e, -e, e], D: [e, -e, e, e], B: [-e, -e, e, -e], N: [-e, e, e, e] }[dir];
            c.moveTo(p(sx), d(sz));
            c.lineTo(p(sx + a[0]), d(sz + a[1]));
            c.lineTo(p(sx + a[2]), d(sz + a[3]));
            c.closePath();
          }
          if (unk) {
            c.clip();
            c.strokeStyle = "rgba(170,185,205,.2)";
            c.lineWidth = 2;
            c.beginPath();
            for (let x = -h; x < w; x += 16) c.moveTo(x, h), c.lineTo(x + h, 0);
            c.stroke();
          } else {
            c.fillStyle = `rgba(${col[S.lv]},${0.05 + S.lv * 0.05})`;
            c.fill();
            c.strokeStyle = `rgba(${col[S.lv]},.5)`;
            c.lineWidth = 1;
            D.lab && (c.beginPath(), frPath(D, i, c, p, d, !0));
            c.stroke();
          }
          c.restore();
        } else {
          let lx = Rc(p(f.view[0]), 70, w - 70),
            ly = d(f.box[1]) + (i % 2 && !f.r ? 26 : 16);
          /* tránh chữ đè lên mốc mỏ (M1, M3…) */
          for (let n = 0; n < 3 && mt.mines.some((m) => !m.relic && Math.abs(p(m.x) - lx) < 74 && ly - d(m.z) > -14 && ly - d(m.z) < 24); n++) ly += 14;
          Mi(`${f.n} · ${unk ? "Chưa rõ" : FR_LV[S.lv] + " " + S.score}`, lx, ly, unk ? "#b9c6d6" : `rgb(${col[S.lv]})`, 12, c);
        }
      });
  }
  on.cao && ue.zones && atlas30.paint(c, x0, x1, w, h, !0);
  let sq = (x, z, s, col) => ((c.fillStyle = col), c.fillRect(p(x) - s / 2, d(z) - s / 2, s, s)),
    dia = (x, z, s, col, ln) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(p(x), d(z) - s);
      c.lineTo(p(x) + s, d(z));
      c.lineTo(p(x), d(z) + s);
      c.lineTo(p(x) - s, d(z));
      c.closePath();
      c.fill();
      ln && ((c.strokeStyle = ln), (c.lineWidth = 1.5), c.stroke());
    };
  if (on.hau) {
    for (let v of mt.caches) (!mt.needSight || mt.explored(v.x, v.z)) && dia(v.x, v.z, 4, "#8fe8ff", "#05070e");
    for (let v of mt.works) {
      sq(v.x, v.z, 9, "#05070e");
      sq(v.x, v.z, 7, v.hp < v.max * 0.4 ? "#ff5c7a" : "#ffd070");
      w > 760 && Mi(oe[v.type].short, p(v.x), d(v.z) - 7, "#ffe3a8", 10, c);
    }
    for (let v of mt.mines) v.relic || mineMark(c, p(v.x), d(v.z), v, w > 700, !1);
    for (let v of mt.defs) ee[v.type].worker && sq(v.x, v.z, 3, "#ffb84a");
  }
  if (on.cua && ue.tt) {
    c.lineWidth = 1.4;
    for (let v of ue.an) {
      c.setLineDash([4, 3]);
      c.strokeStyle = "#d58cff";
      c.fillStyle = "rgba(213,140,255,.13)";
      c.beginPath();
      c.arc(p(v.x), d(v.z), Math.max(7, v.r * k), 0, Qh);
      c.fill();
      c.stroke();
      w > 520 && Mi(v.id, p(v.x), d(v.z) + 4, "#dcb4ff", 10, c);
    }
    c.setLineDash([]);
    ue.cua.forEach((v, g) => {
      let mo = mt.ttMo(g),
        x = Rc(p(v.x), 9, w - 9),
        y = Rc(d(v.z), 11, h - 11);
      c.save();
      c.translate(x, y);
      c.rotate((v.g * Math.PI) / 180);
      c.beginPath();
      c.moveTo(-7, -10);
      c.lineTo(10, 0);
      c.lineTo(-7, 10);
      c.closePath();
      c.fillStyle = mo ? "#ff4d5e" : "#4b5566";
      c.strokeStyle = "#12040a";
      c.lineWidth = 2;
      c.fill();
      c.stroke();
      c.restore();
      if (!mo) {
        c.strokeStyle = "#ff8a96";
        c.beginPath();
        c.moveTo(x - 9, y - 9);
        c.lineTo(x + 9, y + 9);
        c.moveTo(x + 9, y - 9);
        c.lineTo(x - 9, y + 9);
        c.stroke();
      }
      c.font = "700 11px BV, sans-serif";
      let tw = c.measureText(v.ten).width / 2 + 6;
      Mi(v.ten + (mo ? "" : " (đã bịt)"), Rc(x, tw, w - tw - (mo ? 0 : 42)), y > h - 30 ? y - 16 : y + 25, mo ? "#ff9aa4" : "#aab4c4", 11, c);
    });
  }
  tgMini(c, p, d, !0);
  for (let v of mt.bases) sq(v.x, v.z, 13, "#05070e"), sq(v.x, v.z, 10, v.alarm > 0 && now % 500 < 250 ? "#ff2a4a" : v.color), Mi(v.name, Rc(p(v.x) + 4, 42, w - 42), d(v.z) + 22, v.color, 11, c);
  if (on.quan) {
    for (let v of mt.mons) v.den || (mt.needSight && !v.seen) || v.under || sq(v.x, v.z, Nt[v.type].big ? 6 : 3.4, "#ff3d7a");
    for (let v of mt.defs) if (!ee[v.type].worker && v.state !== "board") sq(v.x, v.z, v.r > 5 ? 6 : 4, ee[v.type].aircraft ? "#b9c8ff" : "#5fe8ff");
    for (let v of mt.stored) v.sealed && dia(v.x, v.z, 4, Oe.has(v.id) ? "#fff" : "#7dffb0");
  }
  if (on.dich) {
    for (let v of mt.mons) {
      if (v.den) {
        if (mt.needSight && !v.known) continue;
        dia(v.x, v.z, 8, "#7a1050", now % 700 < 350 ? "#ff7ad0" : "#c050ff");
        Mi(`Ổ ${v.den}${v.hp < v.max ? ` ${Math.ceil((v.hp / v.max) * 100)}%` : ""}`, p(v.x), d(v.z) + 21, "#ff9fd8", 11, c);
      } else if (focBig(v) && mt.canSee(v)) {
        c.strokeStyle = "#ff7ad0";
        c.lineWidth = 2;
        c.beginPath();
        c.arc(p(v.x), d(v.z), 9, 0, Qh);
        c.stroke();
        Mi((campIsBoss(v.type) ? "☠ " : "♛ ") + Nt[v.type].name, p(v.x), d(v.z) - 13, "#ffb3e2", 12, c);
      }
    }
    mt.camp && campMini(c, p, d, !0);
  }
  for (let v of mt.zones) (c.fillStyle = "rgba(130,255,70,.3)"), c.beginPath(), c.ellipse(p(v.x), d(v.z), v.r * k, v.r * kz, 0, 0, Qh), c.fill();
  c.save();
  c.translate(-x0 * k, 0);
  hn.drawMini(c, k, ((now / 250) | 0) % 2, kz);
  c.restore();
  rtsMini(c, p, d, !0, k);
  frMini(c, p, d, !0);
  /* điểm tập kết của nhà lính */
  for (let v of mt.works) v.rp && (sq(v.rp[0], v.rp[1], 5, "#7dffb0"), Mi("⚑ tập kết", p(v.rp[0]), d(v.rp[1]) - 7, "#7dffb0", 10, c));
  /* đang ngắm, đang đặt: phạm vi và chi phí ngay dưới con trỏ */
  if (TMAP.at && (RU.aim || Te)) {
    let [x, z] = TMAP.at,
      r = 0,
      s = "",
      bad = "";
    if (RU.aim) {
      let a = RU.aim;
      r = a.k === "zone" ? RTS_CFG.zoneR : 0;
      s = a.k === "line" ? (a.pts.length ? "đầu mút thứ hai" : "đầu mút thứ nhất") : a.k === "rally" ? "điểm tập kết" : RTS_ORD[a.k].n;
      if (a.pts.length) {
        let q = a.pts[a.pts.length - 1];
        c.strokeStyle = "#9fd4ff";
        c.setLineDash([6, 5]);
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(p(q[0]), d(q[1]));
        c.lineTo(p(x), d(z));
        c.stroke();
        c.setLineDash([]);
        a.k === "line" && (s += ` · dài ${Math.round(At(q[0] - x, q[1] - z))} ô`);
      }
    } else if (Te === "strike") (r = Zo), (s = `Pháo kích · còn ${mt.strike.charges} lượt`), (bad = mt.strike.charges < 1 ? "đang hồi" : "");
    else if (Te === "tia") (r = CT_F.radius), (s = tiaSay()), (bad = mt.tiaWhy(x, z));
    else if (Te === "rain") (r = CMD_RAIN.radius), (s = `Mưa Thép Đổ Bộ · ${RAIN_KH.length} khoang lớn`), (bad = mt.rainWhy(x, z));
    else if (Te === "tpl") s = "Mẫu xây: đặt ngoài chiến trường để xem từng chỗ";
    else if (tgOn()) {
      let P = TGU.a && mt.tgPlan(TGU.a[0], TGU.a[1], x, z);
      (r = 2), (s = P ? `${P.n} đoạn tường · ${P.cost[0]}` : "Tường: bấm đầu thứ nhất"), (bad = P ? (P.n ? P.S.find((q) => q.why)?.why || "" : P.why) : "");
      if (P) (c.strokeStyle = P.n ? "#7dffb0" : "#ff5c7a"), (c.lineWidth = 3), c.beginPath(), c.moveTo(p(P.x0), d(P.z0)), c.lineTo(p(P.x1), d(P.z1)), c.stroke();
    } else if (Te.startsWith("b:")) (r = oe[Te.slice(2)].r), (s = `${oe[Te.slice(2)].short} · ${giaCT(Te.slice(2)).join(" / ")}`), (bad = mt.canBuild(Te.slice(2)) || mt.spot(Te.slice(2), x, z));
    else (r = 6), (s = `Thả ${dropName(Te)} · ${ee[Te].cost.join(" / ")}`), (bad = mt.canDrop(Te) || mt.dropWhy(Te, x, z));
    let col = bad ? "#ff5c7a" : "#ffd070";
    c.strokeStyle = col;
    c.lineWidth = 1.8;
    c.fillStyle = col + "22";
    c.beginPath();
    c.arc(p(x), d(z), Math.max(5, r * k), 0, Qh);
    c.fill();
    c.stroke();
    Mi(s + (bad ? ` · ${bad}` : ""), Rc(p(x), 120, w - 120), Math.max(14, d(z) - Math.max(5, r * k) - 8), col, 12, c);
  }
  /* khung camera */
  c.strokeStyle = "rgba(255,214,10,.95)";
  c.lineWidth = 1.5;
  c.beginPath();
  vt.viewQuad().forEach(([qx, qz], i) => (i ? c.lineTo(p(qx), d(qz)) : c.moveTo(p(qx), d(qz))));
  c.closePath();
  c.stroke();
  if (TMAP.drag?.mv) {
    let r = cv.getBoundingClientRect(),
      D_ = TMAP.drag;
    c.strokeStyle = "#5fe1ff";
    c.fillStyle = "rgba(95,225,255,.12)";
    let q = [Math.min(D_.x0, D_.x1) - r.left - cv.clientLeft, Math.min(D_.y0, D_.y1) - r.top - cv.clientTop, Math.abs(D_.x1 - D_.x0), Math.abs(D_.y1 - D_.y0)];
    c.fillRect(...q);
    c.strokeRect(...q);
  }
}
