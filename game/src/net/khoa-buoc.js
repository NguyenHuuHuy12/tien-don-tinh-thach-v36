/**
 * Khóa bước (V52): ba máy cùng tính một trận từ cùng hạt giống, mạng chỉ chở lệnh.
 *  - Thời gian trận chia thành LƯỢT, mỗi lượt KB_CFG.buoc bước mô phỏng (1/10 giây). Máy chủ phòng gom lệnh của mọi người, xếp vào lượt kế rồi "đóng" lượt đó.
 *      Máy nào cũng chỉ chạy tới lượt đã đóng, lệnh thi hành ở đầu lượt theo đúng một thứ tự, nên mọi máy ra cùng một trận dù FPS khác nhau.
 *  - Bản ghi của chủ phòng: T lượt đã đóng, F lượt mà danh sách L bắt đầu sau đó, L các lệnh [lượt, chỗ, số thứ tự, hàm, tham số], a số lệnh đã nhận của từng chỗ.
 *      Bản ghi của mọi người: x lượt đã chạy, r lượt đã nhận đủ, c các lệnh chủ phòng chưa nhận, k [lượt, tổng kiểm], h 1 là thẻ đang ẩn, p 1 là xin tạm dừng.
 *  - Mỗi máy chạy sau lượt mới nhất một quãng nhỏ để mạng chập chờn không làm giật; phần dư tối thiểu (KB.tre) tự dài ra khi hụt, tự ngắn lại khi êm.
 *  - Tổng kiểm lệch: chủ phòng chụp trận gửi cho máy đó mở lại. Chủ phòng rời: người đã nhận nhiều lượt nhất lên thay, không mất lệnh nào.
 *  - Phần này không đụng vào giao diện; ui/phong-ui.js đọc KB để hiện.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const KB_CFG = {
  buoc: 3, // bước mô phỏng trong một lượt
  gui: 45, // mili giây tối thiểu giữa hai lần gửi
  du: 0.3, // số lượt để dành ít nhất lúc mạng êm (0,03 giây), tự tăng mỗi lần hụt
  duMax: 6,
  kiem: 10, // bao nhiêu lượt so tổng kiểm một lần
  cham: 14, // máy chậm nhất tụt quá ngần này lượt thì chủ phòng đóng lượt chậm lại
  dung: 32, // tụt quá ngần này thì chờ hẳn
  bo: 15, // chờ một người tối đa ngần này giây, sau đó chơi tiếp, người đó đồng bộ lại sau
  mat: 4, // không thấy người đó ngần này giây thì coi như rớt mạng
  roi: 75, // rớt quá ngần này giây thì chia quân của họ cho người còn lại
  manh: 2600, // ký tự một mảnh khi gửi bản chụp trận
};
var KB = { on: !1 };
/* bắt đầu một trận chung. N: [{id, ten, cmd}] theo chỗ ngồi; toi: chỗ của mình; chu: chỗ của chủ phòng; ma: mã trận */
function khMoi(ma, N, toi, chu, T0 = 0) {
  KB = {
    on: !0,
    ma,
    N,
    n: N.length,
    toi,
    chu,
    ky: 1, // đời chủ phòng, tăng mỗi lần đổi người
    T: T0, // lượt cuối đã nhận đủ
    x: T0, // lượt đang chạy tới
    b: 0, // bước đã chạy trong lượt hiện tại (0: đang ở ranh giới)
    L: new Map(), // lượt -> [[chỗ, số thứ tự, hàm, tham số]]
    ra: [], // lệnh của mình chưa được chủ phòng nhận
    raN: 0,
    nhan: N.map(() => 0), // số thứ tự lệnh lớn nhất đã nhận, theo chỗ
    xep: N.map(() => 0), // số thứ tự lệnh lớn nhất đã nằm trong lượt đóng rồi
    cho_: [], // (chủ phòng) lệnh sẽ vào lượt kế
    tk: new Map(), // lượt -> tổng kiểm của máy mình
    tre: KB_CFG.du, // số lượt muốn còn dư ở lúc sát nhất, ngay trước khi lượt mới tới
    duMin: 99, // phần dư ít nhất đo được trong nửa giây gần đây
    duAt: performance.now(),
    toc: 1,
    acc: 0, // thời gian chờ chạy
    dong: 0, // (chủ phòng) thời gian chờ đóng lượt
    dungLau: 0, // đã hụt lượt bao lâu
    trang: 0, // 1: chưa có trận (vừa vào lại) hoặc trận của mình đã hỏng, đang chờ bản chụp
    mo: 0, // (chủ phòng) mọi người đã tải xong
    cho: "", // đang chờ ai
    nguoi: N.map(() => ({ at: performance.now(), x: T0, r: T0, h: 0, p: 0, ping: 0, co: 1, treo: 0, lech: 0 })),
    chup: null, // đang gửi hoặc nhận bản chụp
    guiAt: 0,
    doi: 1, // có gì mới cần gửi
    dem: { lech: 0, chup: 0, hut: 0, lenh: 0, tre: [] },
    luc: performance.now(),
    t0: performance.now(),
  };
  DD_ME = toi;
  DD_CP = toi;
  return KB;
}
function khTat() {
  KB = { on: !1 };
  DD_CP = -1;
}
var DD_ME = 0;
/* nhật ký ngắn của phần mạng (60 việc gần nhất), để dò lỗi */
function khGhi(...a) {
  let L = (KB.nk ||= []);
  L.push([Math.round(performance.now()), KB.x, KB.T, ...a]);
  L.length > 60 && L.shift();
}
var khLaChu = () => KB.on && KB.chu === KB.toi;
/* ---------- gửi một lệnh từ giao diện ---------- */
function khGui(g, k, a) {
  if (g.state !== "play") return k === "issue" || k === "rtsForm" ? { ok: !1, n: 0, skip: 0, why: "Trận đã kết thúc" } : k === "strikeAt" || k === "carpetAt" ? !1 : "Trận đã kết thúc";
  let why = DD_XET[k] ? DD_XET[k](g, ...a) : "";
  if (why) return why;
  let tra = DD_TRA[k] ? DD_TRA[k](g, ...a) : "",
    b = [];
  if (tra === !1 || tra === null || (tra && tra.ok === !1)) return tra;
  let kieu = DD_LENH[k];
  for (let i = 0; i < kieu.length; i++) {
    let v = a[i],
      t = kieu[i];
    if ("ulpwi".includes(t)) v = phMa(v || []);
    else if (t === "m") v = v ? v.id : 0;
    else if (t === "c") {
      v = { ...v, ids: phMa(v.ids || []) };
      for (let q of ["x", "z", "r"]) v[q] === void 0 ? delete v[q] : (v[q] = phSo(v[q]));
      v.pts && (v.pts = v.pts.map((p) => [phSo(p[0]), phSo(p[1])]));
    } else v = v === void 0 ? null : Array.isArray(v) ? v.map(phSo) : phSo(v);
    b.push(v);
  }
  while (b.length && b[b.length - 1] === null) b.pop();
  /* lệnh rtsDrop luôn đi ngay trước một lệnh khác của cùng nhóm: vẫn gửi, thứ tự giữ nguyên */
  KB.ra.push([++KB.raN, k, b, performance.now()]);
  KB.dem.lenh++;
  KB.doi = 1;
  khNhip(!0);
  return tra;
}
function khMoLenh(k, b) {
  let kieu = DD_LENH[k];
  if (kieu === void 0 || !Array.isArray(b)) return null;
  return [...kieu].map((t, i) => {
    let v = b[i];
    if ("ulpwi".includes(t)) return phGiai(v);
    if (t === "c") return v && typeof v === "object" && typeof v.k === "string" ? { ...v, ids: phGiai(v.ids) } : { k: "", ids: [] };
    return v;
  });
}
/* ---------- chạy trận ---------- */
/* thi hành các lệnh của lượt t */
function khLam(g, t) {
  let L = KB.L.get(t);
  if (!L) return;
  for (let [p, n, k, b] of L) {
    if (k === "@chup") {
      ddDon(g);
      khChup(g, t, b);
      continue;
    }
    if (k === "@roi") {
      ddRoi(g, b[0]);
      KB.bao && KB.bao("roi", b[0]);
      continue;
    }
    if (k === "@ve") {
      ddVe(g, b[0]);
      KB.bao && KB.bao("ve", b[0]);
      continue;
    }
    let a = khMoLenh(k, b),
      r = a ? ddLam(g, p, k, a) : "Lệnh lạ";
    if (p !== KB.toi) continue;
    let q = KB.ra0 && KB.ra0.get(n);
    if (q) {
      KB.dem.tre.push(performance.now() - q);
      KB.dem.tre.length > 200 && KB.dem.tre.shift();
      KB.ra0.delete(n);
    }
    let why = typeof r === "string" ? r : r && r.ok === !1 ? r.why : "";
    why && KB.bao && KB.bao("tuchoi", k, why);
  }
}
/* một bước mô phỏng nếu được phép; false là phải chờ mạng */
function khBuoc1(g) {
  if (KB.b === 0) {
    if (KB.x >= KB.T) return !1;
    /* lượt của bản chụp vừa mở: lệnh của lượt đó đã nằm trong bản chụp */
    KB.boLuot === KB.x + 1 ? (KB.boLuot = 0) : khLam(g, KB.x + 1);
    if (!KB.on) return !1;
  }
  g.step(ca);
  if (++KB.b >= KB_CFG.buoc) {
    KB.b = 0;
    KB.x++;
    if (KB.x % KB_CFG.kiem === 0) {
      KB.tk.set(KB.x, ddTong(g));
      KB.tk.delete(KB.x - KB_CFG.kiem * 40);
      for (let q of KB.L.keys())
        if (q < KB.x - 900) KB.L.delete(q);
        else break;
      KB.doi = 1;
    }
  }
  return !0;
}
/* gọi mỗi khung thay cho vòng chạy bước của trận một mình. s: số giây của khung. Trả về phần lẻ để vẽ mượt */
function khKhung(g, s) {
  let K = KB;
  khNhip();
  if (!K.on || K.trang) return 0;
  let chu = khLaChu(),
    du = K.T - K.x - (K.b + K.acc / ca) / KB_CFG.buoc, // số lượt đã nhận mà chưa chạy
    toc = K.dungAll || chu ? (du > 3 ? 4 : 1) : du > 32 ? 12 : du > 10 + K.tre ? 4 : du > 4.5 + K.tre ? 1.6 : K.toc;
  K.acc += Math.min(s, 0.25) * toc;
  let e = 0,
    M = toc > 3 ? 30 : 9,
    het = performance.now() + (toc > 3 ? 60 : 1e9);
  while (K.acc >= ca && e < M && performance.now() < het) {
    if (!khBuoc1(g)) {
      /* hụt lượt: đứng chờ, không chạy bù phần đã đứng */
      K.acc = Math.min(K.acc, ca);
      if (!K.dungAll && !chu) {
        K.dungLau === 0 && khHut(K);
        K.dungLau += s;
      }
      break;
    }
    K.dungLau = 0;
    K.acc -= ca;
    e++;
  }
  e === M && (K.acc = Math.min(K.acc, ca * 2));
  /* Lượt mới tới từng đợt nên phần dư lên xuống như răng cưa; chỉ đáy răng cưa mới là quãng chờ thừa. Cứ nửa giây xem đáy: còn thừa thì chạy nhanh hơn vài phần trăm, thiếu thì chậm lại */
  let t = performance.now();
  K.duMin = Math.min(K.duMin, K.T - K.x - (K.b + K.acc / ca) / KB_CFG.buoc);
  if (t - K.duAt > 500) {
    let q = K.duMin - K.tre;
    K.toc = q > 0.15 ? 1 + Math.min(0.12, q * 0.08) : q < -0.15 ? 0.96 : 1;
    K.duMin = 99;
    K.duAt = t;
  }
  /* êm lâu thì rút ngắn quãng chờ */
  if (t - (K.hutAt || K.t0) > 6000 && K.tre > KB_CFG.du) (K.tre = Math.max(KB_CFG.du, K.tre * 0.75 - 0.05)), (K.hutAt = t);
  return Math.min(1, K.acc / ca);
}
function khHut(K) {
  /* trận vừa mở hoặc vừa hết tạm dừng thì không tính là mạng chập chờn */
  if (performance.now() - K.t0 < 3000) return;
  K.dem.hut++;
  K.hutAt = performance.now();
  K.tre = Math.min(KB_CFG.duMax, K.tre + 0.35);
}
/* ---------- nhịp mạng: đọc bản ghi của mọi người, đóng lượt nếu mình là chủ phòng, gửi bản ghi của mình ---------- */
function khNhip(gap) {
  let K = KB;
  if (!K.on || K.dangNhip) return;
  let t = performance.now(),
    dt = Math.min(2, (t - K.luc) / 1000);
  K.luc = t;
  K.dangNhip = 1;
  try {
    khDoc(t);
    khLaChu() ? khDong(t, dt) : khXem(t);
    if ((K.doi || t - K.guiAt > 600) && (t - K.guiAt >= KB_CFG.gui || (gap && t - K.guiAt >= 12))) khGoi(t);
  } finally {
    K.dangNhip = 0;
  }
}
var khNguyen = (v, a = 0, b = 1e9) => (Number.isInteger(v) && v >= a && v <= b ? v : a);
function khDoc(t) {
  let K = KB,
    P = PH.nguoi().filter((q) => q.p.tr === K.ma),
    co = new Set();
  for (let { p } of P) {
    let i = K.N.findIndex((q) => q.id === p.id);
    if (i < 0 || i === K.toi) continue;
    let S = K.nguoi[i];
    co.add(i);
    /* bản ghi đổi thì người đó còn sống. Nền giữ bản ghi của người vừa rớt thêm một lúc nên phải nhìn nhịp tim (s) */
    if (p.v0 !== S.v0) Object.assign(S, { v0: p.v0, s: void 0, k: 0, kDa: 0, lech: 0, chupAt: 0, xong: 0, zr: 0, eCu: void 0 });
    if (p.s !== S.s) (S.s = p.s), (S.at = t);
    S.di = p.di ? 1 : 0;
    S.co = 1;
    S.x = khNguyen(p.x);
    S.r = khNguyen(p.r);
    S.h = p.h ? 1 : 0;
    S.p = p.p ? 1 : 0;
    S.vao = p.vao ? 1 : 0;
    S.ky = khNguyen(p.ky);
    S.chu = khNguyen(p.chu, -1, 2);
    Array.isArray(p.k) && (S.k = p.k);
    S.zr = p.zr;
    S.T = khNguyen(p.T);
    /* có người khác nhận là chủ phòng, hoặc chủ phòng của mình đã qua đời khác */
    if (S.chu === i && (i !== K.chu || S.ky !== K.ky) && khTheo(i, t)) {
      /* mình đã đi quá chỗ người đó nhận bàn giao: phần đi quá không ai có, phải mở lại từ bản chụp */
      if (K.T > khNguyen(p.goc) && !K.trang) (K.trang = 1), (K.dem.lech++), K.bao && K.bao("lech", K.toi);
      khGhi("chủ mới", i, S.ky, p.goc);
      /* mình đang là chủ phòng: lệnh của mình chưa xếp vào lượt nào thì gửi lại cho người mới */
      if (khLaChu()) (K.ra = K.cho_.filter((q) => q[0] === K.toi).map((q) => [q[1], q[2], q[3], t])), (K.cho_ = []), (K.goi = K.gui = null);
      (K.ky = S.ky), (K.chu = i), (K.doi = 1), (K.nhuong = -1), (K.t0 = t), (K.lac = 0);
      if (K.trang) (K.nhanChup = null), (K.xongChup = 0);
    }
    if (khLaChu()) khNhanLenh(i, p.c);
    else if (i === K.chu) khNhanLuot(p);
    p.z && khNhanManh(p.z);
    /* thời gian đi về: họ chép lại nhịp gần nhất họ thấy ở mình (e), mình nhớ lúc gửi nhịp đó */
    let e = p.e && p.e[K.toi],
      g = K.nhip && K.nhip.get(e);
    if (g && e !== S.eCu) (S.eCu = e), (S.ping = S.ping ? S.ping * 0.8 + (t - g) * 0.2 : t - g);
  }
  K.nguoi.forEach((S, i) => {
    if (i === K.toi) return;
    if (!co.has(i) && S.co) S.co = 0;
  });
}
/* Người i nhận là chủ phòng, có theo không. Hai nhóm mất liên lạc với nhau rồi nối lại thì theo bên đã chơi xa hơn (hơn 2 giây);
 * ngang nhau thì đời cao hơn, rồi tới chỗ nhỏ hơn. Bên thua mở lại từ bản chụp của bên thắng */
function khTheo(i, t) {
  let K = KB,
    S = K.nguoi[i],
    C = K.nguoi[K.chu],
    toi = khLaChu();
  if (i === K.chu || K.trang) return !0;
  if (!toi && !(C.co && !C.di && C.chu === K.chu && t - C.at < KB_CFG.mat * 1000)) return !0;
  let d = S.T - (toi ? K.T : C.T || 0);
  return Math.abs(d) > 20 ? d > 0 : S.ky !== K.ky ? S.ky > K.ky : i < K.chu;
}
/* (chủ phòng) lệnh mới của chỗ i */
function khNhanLenh(i, c) {
  if (!Array.isArray(c)) return;
  let K = KB;
  for (let q of c) {
    if (!Array.isArray(q) || !(q[0] > K.nhan[i]) || typeof q[1] !== "string" || DD_LENH[q[1]] === void 0) continue;
    K.nhan[i] = q[0];
    K.cho_.push([i, q[0], q[1], q[2]]);
  }
}
/* (khách) các lượt chủ phòng đã đóng */
function khNhanLuot(p) {
  let K = KB,
    T = khNguyen(p.T),
    F = khNguyen(p.F);
  /* máy đang chờ bản chụp: số thứ tự lệnh của mình nối tiếp số chủ phòng đã nhận */
  if (K.trang && Array.isArray(p.a)) (K.raN = khNguyen(p.a[K.toi])), (K.ra = []);
  /* Vừa nối lại thì vài bản ghi đầu còn bỏ qua những lượt mình thiếu, vì chủ phòng chưa thấy mình về. Quá vài giây vẫn vậy mới là không còn ai giữ: xin bản chụp */
  if (T <= K.T || F <= K.T || K.trang) K.thieuTu = 0;
  else if (performance.now() - (K.thieuTu ||= performance.now()) > 3000) khGhi("thiếu lượt", F, T), (K.thieuTu = 0), (K.trang = 1), (K.nhanChup = null), (K.xongChup = 0), (K.doi = 1);
  if (T <= K.T || F > K.T || !Array.isArray(p.L) || (K.trang && !K.nhanChup)) return;
  for (let q of p.L) {
    if (!Array.isArray(q) || !(q[0] > K.T) || q[0] > T) continue;
    K.L.has(q[0]) || K.L.set(q[0], []);
    K.L.get(q[0]).push(q.slice(1));
    q[1] >= 0 && (K.nhan[q[1]] = K.xep[q[1]] = Math.max(K.nhan[q[1]] || 0, q[2]));
  }
  K.T = T;
  K.doi = 1;
  if (Array.isArray(p.a)) {
    for (let i = 0; i < K.n; i++) K.nhan[i] = K.xep[i] = Math.max(K.xep[i], khNguyen(p.a[i]));
    let n = khNguyen(p.a[K.toi]);
    while (K.ra.length && K.ra[0][0] <= n) khNho(K.ra.shift());
  }
}
/* nhớ lúc bấm của lệnh đã gửi để đo độ trễ khi nó thi hành */
function khNho(q) {
  (KB.ra0 ||= new Map()).set(q[0], q[3]);
}
/* (chủ phòng) đóng lượt theo đồng hồ của mình, chờ người chậm trong giới hạn */
function khDong(t, dt) {
  let K = KB;
  /* chờ mọi người tải xong bản đồ */
  if (!K.mo) {
    let thieu = K.nguoi.findIndex((S, i) => i !== K.toi && S.s === void 0);
    K.cho = thieu;
    if (thieu >= 0 && t - K.t0 < 90000) return;
    K.nguoi.forEach((S) => (S.at = t));
    (K.mo = 1), (K.cho = -1), (K.t0 = t);
    K.bao && K.bao("bat");
  }
  /* lệnh của chính mình */
  while (K.ra.length) {
    let q = K.ra.shift();
    K.nhan[K.toi] = q[0];
    khNho(q);
    K.cho_.push([K.toi, q[0], q[1], q[2]]);
  }
  let xmin = K.x,
    ai = -1,
    dung = K.toiDung ? K.toi : -1;
  K.nguoi.forEach((S, i) => {
    if (i === K.toi || (mt.dd && mt.dd.di[i])) {
      if (i !== K.toi && S.co && !S.di && t - S.at < 3000 && mt.dd && mt.dd.di[i] && !S.veXin) (S.veXin = 1), K.cho_.push([-1, 0, "@ve", [i]]);
      return;
    }
    /* người đó bấm Rời trận: chia quân ngay */
    if (S.di) return void (S.chia || ((S.chia = 1), (S.veXin = 0), K.cho_.push([-1, 0, "@roi", [i]])));
    let vang = (t - S.at) / 1000;
    if (!S.co || vang > (S.h ? 70 : KB_CFG.mat)) {
      S.mat || ((S.mat = t), KB.bao && KB.bao("mat", i));
      if ((t - S.mat) / 1000 > KB_CFG.roi && !S.chia) (S.chia = 1), (S.veXin = 0), K.cho_.push([-1, 0, "@roi", [i]]);
      return;
    }
    if (S.mat) (S.mat = 0), (S.chia = 0), KB.bao && KB.bao("noi", i);
    if (S.p) dung = i;
    /* máy lệch hoặc vừa vào lại: gửi bản chụp */
    if (S.vao || S.lech) return void khXinChup(i);
    if (S.h || S.treo) {
      S.treo && K.T - S.x < KB_CFG.cham && (S.treo = 0);
      return;
    }
    S.x < xmin && ((xmin = S.x), (ai = i));
    /* so tổng kiểm */
    if (S.k && K.tk.has(S.k[0]) && S.kDa !== S.k[0]) {
      S.kDa = S.k[0];
      if (K.tk.get(S.k[0]) !== S.k[1]) (S.lech = 1), K.dem.lech++, KB.bao && KB.bao("lech", i);
    }
  });
  let tut = K.T - xmin,
    nhip = 1;
  if (tut > KB_CFG.dung) {
    nhip = 0;
    S_treo(K, ai, dt);
  } else if (tut > KB_CFG.cham) nhip = 0.6;
  else K.choT = 0;
  K.cham = tut > KB_CFG.dung ? ai : -1;
  if (dung >= 0) nhip = 0;
  if (K.dungAll !== (dung >= 0 ? dung + 1 : 0)) (K.dungAll = dung >= 0 ? dung + 1 : 0), (K.doi = 1), (K.t0 = t);
  /* mất nối thì không đóng lượt một mình: nối lại sẽ lệch với những người đang chơi */
  if (PH.noi()) K.noiMat = 0;
  else if (t - (K.noiMat ||= t) > 2500) nhip = 0;
  /* mọi người cùng im một lúc mà nền chưa báo ai rời: nhiều khả năng chính mình rớt. Đứng chờ một lát thay vì chơi một mình rồi lệch */
  let C = K.nguoi.filter((S, i) => i !== K.toi && S.co && !S.di && !S.chia);
  if (C.length && C.every((S) => t - S.at > 3000)) t - (K.im ||= t) < 15000 && (nhip = 0);
  else K.im = 0;
  /* thẻ của mình đang ẩn thì đồng hồ bị trình duyệt hãm: nhường cho người đang mở trang */
  let len = document.hidden && !window.__phongGia ? K.nguoi.findIndex((S, i) => i !== K.toi && S.co && !S.h && !S.vao && !S.mat) : K.epNhuong ?? -1;
  K.nhuong = len;
  if (len >= 0) nhip = 0;
  K.dong += dt * nhip;
  let l = KB_CFG.buoc * ca,
    n = 0;
  while (K.dong >= l && n++ < 40) {
    K.dong -= l;
    K.T++;
    if (K.cho_.length) {
      /* chụp trận luôn là việc cuối của lượt, để bản chụp gồm mọi lệnh của lượt đó */
      K.cho_.sort((a, b) => (a[2] === "@chup") - (b[2] === "@chup"));
      /* một lượt không chở quá sức một bản ghi, phần dư sang lượt sau */
      let m = 0,
        d = 0;
      while (m < K.cho_.length && (m === 0 || d + (K.cho_[m].d ||= phDai(K.cho_[m])) < 1300)) d += K.cho_[m].d ||= phDai(K.cho_[m]), m++;
      let A = K.cho_.splice(0, m);
      K.L.set(K.T, A);
      for (let q of A) q[0] >= 0 && (K.xep[q[0]] = q[1]);
    }
    K.doi = 1;
  }
  n >= 40 && (K.dong = 0);
}
function S_treo(K, i, dt) {
  K.choT = (K.choT || 0) + dt;
  if (K.choT > KB_CFG.bo && i >= 0 && i !== K.toi) (K.nguoi[i].treo = 1), (K.choT = 0), K.bao && K.bao("treo", i);
}
/* (khách) chủ phòng biến mất: người nhận nhiều lượt nhất lên thay */
function khXem(t) {
  let K = KB,
    C = K.nguoi[K.chu];
  K.dungAll = 0;
  let q = PH.nguoi().find((q) => q.p.tr === K.ma && q.p.id === K.N[K.chu].id);
  q && (K.dungAll = khNguyen(q.p.d, 0, 3));
  /* chủ phòng nhường và mình đã nhận đủ */
  if (q && q.p.nh === K.toi && khNguyen(q.p.T) === K.T && !K.trang) return khLen(t);
  /* chủ phòng cũng đang theo người khác (hai bên cùng nhường nhau): chỗ nhỏ hơn nhận lại */
  if (C.co && C.chu !== K.chu && t - C.at < 2000) {
    if (t - (K.lac ||= t) > 3000 && C.chu === K.toi && K.toi < K.chu && !K.nhanChup) (K.trang = 0), khLen(t);
    return;
  }
  K.lac = 0;
  /* Mình còn nối mạng và nền báo chủ phòng đã rời, hoặc người khác vẫn nghe được mà chủ phòng im: chủ phòng rớt thật.
     Mọi người cùng im thì chưa biết ai rớt, chờ lâu hơn hẳn */
  let nghe = K.nguoi.some((S, i) => i !== K.toi && i !== K.chu && S.co && !S.di && t - S.at < 2500);
  if (!C.di && (!PH.noi() || (C.co && t - C.at < (nghe ? KB_CFG.mat : 20) * 1000))) return void (K.chuMat = 0);
  K.chuMat ||= t;
  if (t - K.chuMat < (C.di ? 200 : 1500)) return;
  let best = K.toi,
    r = K.T;
  K.nguoi.forEach((S, i) => {
    if (i === K.toi || i === K.chu || !S.co || S.di || t - S.at > KB_CFG.mat * 1000 || S.vao) return;
    if (S.r > r || (S.r === r && i < best)) (best = i), (r = S.r);
  });
  if (best !== K.toi || K.trang) return;
  khLen(t);
}
/* mình lên làm chủ phòng */
function khLen(t) {
  let K = KB;
  khGhi("mình lên làm chủ", K.chu, K.ky);
  K.chu = K.toi;
  K.ky++;
  K.goc = K.T;
  K.mo = 1;
  K.cho_ = [];
  K.dong = 0;
  K.chuMat = 0;
  K.nhuong = -1;
  K.epNhuong = void 0;
  K.goi = K.gui = null;
  K.doi = 1;
  K.nguoi.forEach((S) => ((S.kDa = 0), (S.chupAt = 0)));
  K.bao && K.bao("chu", K.toi);
}
/* bản ghi của mình */
function khGoi(t) {
  let K = KB,
    s = (K.s = (K.s || 0) + 1),
    o = { id: PH.id, tr: K.ma, s, x: K.x, r: K.T, ky: K.ky, chu: K.chu, h: document.hidden && !window.__phongGia ? 1 : 0, p: K.toiDung ? 1 : 0, vao: K.trang ? 1 : null, e: K.nguoi.map((S) => S.s || 0) };
  (K.nhip ||= new Map()).set(s, t);
  K.nhip.delete(s - 200);
  let k = K.x - (K.x % KB_CFG.kiem);
  o.k = K.tk.has(k) ? [k, K.tk.get(k)] : null;
  o.zr = K.nhanChup && K.nhanChup.i ? [K.nhanChup.i, khThieu(K.nhanChup)] : K.xongChup ? [K.xongChup, "xong"] : null;
  if (khLaChu()) {
    /* những lượt còn người chưa nhận */
    let F = K.T;
    K.nguoi.forEach((S, i) => i !== K.toi && S.co && t - S.at < 20000 && (!S.vao || S.r > 0) && (F = Math.min(F, S.r)));
    let L = [],
      T = K.T,
      dai = 0,
      /* chỗ còn trống trong bản ghi 4 KiB sau khi trừ các trường khác (thẻ trận, tên, tổng kiểm…) */
      con = PH_CO - phDai({ ...PH.toi, ...o, L: null, z: null, c: null }) - 120,
      tran = K.gui && K.gui.length ? Math.max(500, con - KB_CFG.manh - 80) : con;
    for (let q = F + 1; q <= K.T; q++) {
      let A = K.L.get(q);
      if (!A) continue;
      let m = A.map((c) => [q, ...c]),
        d = phDai(m);
      if (dai + d > tran && L.length) {
        T = q - 1;
        break;
      }
      dai += d;
      L.push(...m);
    }
    let a = K.xep.slice();
    /* bản ghi không chở hết: số đã nhận chỉ tính tới lượt T */
    if (T < K.T) for (let q = K.T; q > T; q--) for (let c of K.L.get(q) || []) c[0] >= 0 && (a[c[0]] = Math.min(a[c[0]], c[1] - 1));
    Object.assign(o, { T, F, L, a, d: K.dungAll || 0, goc: K.goc || 0, nh: K.nhuong >= 0 ? K.nhuong : null, c: null, z: con - dai < KB_CFG.manh + 80 ? null : khManhKe(t) });
  } else {
    let c = [],
      dai = 0;
    for (let q of K.ra) {
      let m = [q[0], q[1], q[2]],
        d = phDai(m);
      if (dai + d > 2600 && c.length) break;
      dai += d;
      c.push(m);
    }
    Object.assign(o, { c: c.length ? c : null, T: null, F: null, L: null, a: null, d: null, goc: null, nh: null, z: null });
  }
  K.guiAt = t;
  K.doi = khLaChu() && K.gui && K.gui.length ? 1 : 0;
  PH.dat(o);
}
/* ---------- bản chụp trận: cho máy bị lệch hoặc vừa vào lại ---------- */
function khXinChup(i) {
  let K = KB,
    t = performance.now();
  if (K.chupAt && t - K.chupAt < 2500) return;
  if (K.gui && K.gui.length) return;
  let S = K.nguoi[i];
  if (S.chupAt && t - S.chupAt < 45000 && !S.xong) return;
  /* Boss đang gồng chiêu thì đợi một chút: chiêu dở không cất được */
  if (cpBusy(mt) && (K.busy ||= t) && t - K.busy < 6000) return;
  K.busy = 0;
  K.chupAt = S.chupAt = t;
  S.xong = 0;
  S.lech = 0;
  K.cho_.push([-1, 0, "@chup", [i]]);
  khGhi("xin chụp", i, S.vao, S.x);
  K.dem.chup++;
}
/* mọi máy tới đúng lượt chụp; chủ phòng đóng gói và gửi */
function khChup(g, t, b) {
  let K = KB;
  /* quái còn cầm bảng đường cũ (bảng đã được thay, điểm ngắm hết hạn) thì bỏ ra cho gói nhẹ. Máy nào cũng làm ở đúng lượt này nên trận vẫn khớp */
  let F = new Set([...g.fields.values()].map((q) => q.f));
  for (let m of g.mons) m.skF && !(m.skT > g.time) && !F.has(m.skF) && (m.skF = null);
  if (!khLaChu()) return;
  let rec = cpPack(g, "chơi chung");
  rec.luot = t;
  phGoi(rec)
    .then((u) => {
      if (KB !== K) return;
      let s = ph64(u),
        M = [];
      for (let i = 0; i < s.length; i += KB_CFG.manh) M.push(s.slice(i, i + KB_CFG.manh));
      K.chupN = (K.chupN || 0) + 1;
      K.goi = { i: K.ma + "." + K.ky + "." + K.chupN, M, ai: b[0], t };
      K.gui = M.map((_, i) => i);
      K.guiTu = performance.now();
      khGhi("gửi chụp", b[0], M.length);
      K.doi = 1;
      K.bao && K.bao("gui", b[0], u.length);
    })
    .catch((e) => console.error("Không chụp được trận: " + e.message));
}
/* mảnh kế tiếp để kèm vào bản ghi của chủ phòng */
function khManhKe(t) {
  let K = KB,
    G = K.goi;
  if (!G) return null;
  let S = K.nguoi[G.ai];
  if (Array.isArray(S.zr) && S.zr[0] === G.i) {
    if (S.zr[1] === "xong") {
      S.xong = 1;
      S.lech = 0;
      khGhi("họ nhận xong", G.ai);
      K.goi = null;
      K.gui = null;
      return null;
    }
    /* đã gửi một vòng: gửi lại những mảnh họ còn thiếu */
    if (!K.gui.length && t - (K.vongAt || 0) > 700) (K.gui = phGiai(S.zr[1]).filter((i) => i < G.M.length)), (K.vongAt = t);
  } else if (!K.gui.length && t - (K.vongAt || 0) > 2500) (K.gui = [0]), (K.vongAt = t);
  if (t - K.guiTu > 90000 || !S.co) return khGhi("bỏ gửi", G.ai), (K.goi = null), (K.gui = null), null;
  if (!K.gui.length) return null;
  let i = K.gui.shift();
  K.gui.length || (K.vongAt = t);
  return [G.i, G.M.length, i, G.M[i], G.ai, G.t];
}
function khNhanManh(z) {
  let K = KB;
  if (!Array.isArray(z) || z[4] !== K.toi || typeof z[3] !== "string" || z[0] === K.daMo) return;
  let C = K.nhanChup;
  if (!C || C.i !== z[0]) {
    C = K.nhanChup = { i: z[0], n: khNguyen(z[1], 1, 4000), M: [], t: khNguyen(z[5]), co: 0 };
    khGhi("bắt đầu nhận", z[0], z[1], C.t);
    /* chưa có trận: bắt đầu ghi lệnh từ lượt của bản chụp */
    if (K.trang) (K.T = K.x = C.t - 1), (K.b = 0), K.L.clear();
  }
  if (C.M[z[2]] === void 0 && z[2] < C.n) (C.M[z[2]] = z[3]), C.co++, (K.doi = 1);
  if (C.co === C.n && !C.mo) {
    C.mo = 1;
    phMoGoi(phTu64(C.M.join("")))
      .then((rec) => KB === K && K.moChup && K.moChup(rec, C))
      .catch((e) => {
        console.error("Không mở được bản chụp trận: " + e.message);
        K.nhanChup = { i: 0, n: 0, M: [], co: 0 };
      });
  }
}
/* đã dựng xong trận từ bản chụp: nối vào lượt đó rồi chạy đuổi */
function khNoiChup(C) {
  let K = KB;
  khGhi("mở bản chụp", C.t);
  K.x = C.t - 1;
  K.b = 0;
  K.boLuot = C.t;
  K.daMo = C.i;
  K.nhanChup = null;
  K.trang = 0;
  K.acc = 0;
  K.tk.clear();
  K.xongChup = C.i;
  K.t0 = performance.now();
  K.doi = 1;
}
function khThieu(C) {
  let L = [];
  for (let i = 0; i < C.n && L.length < 400; i++) C.M[i] === void 0 && L.push(i);
  return phMa(L);
}
