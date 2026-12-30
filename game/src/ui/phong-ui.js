/**
 * Phòng thủ 3 người (V52): sảnh chờ, vào trận chung, bảng đồng đội và các lời báo trong trận.
 *  - Màn hình vào game, bước "chung": tên, tạo phòng, vào phòng bằng mã, danh sách phòng đang chờ. Vào phòng rồi thì dùng lại phần chuẩn bị của Thử thách
 *      (#start.st-chung): chủ phòng chọn bản đồ, số đợt, độ khó; ai cũng chọn chỉ huy riêng.
 *  - Bắt đầu: chủ phòng gửi một thẻ trận {tr, F, N}; mỗi máy tự dựng trận từ thẻ đó (core/dong-doi.js) rồi chạy theo net/khoa-buoc.js. Thẻ nằm trong bản ghi của mọi người để người rớt mạng vào lại được.
 *  - Trong trận: bảng đồng đội cạnh trái, dấu màu trên quân đồng đội, Alt + bấm trái để đánh dấu một chỗ cho cả đội.
 *  - Chữ người khác gửi tới chỉ đi qua phTen và textContent.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var PU = { on: !1, chu: !1, ghe: [], cfg: null, san: 0, bat: null, tm: 0, thay: 0, daVao: "", v0: Date.now(), mat: {}, dau: [], dauN: 0, s: "" };
const PU_KHO = "tdtt_phong";
/* thẻ vào lại trận: của riêng thẻ trình duyệt này trước, không có mới dùng bản chung của máy (trình duyệt vừa bị đóng hẳn) */
var puDoc1 = (kho) => {
  try {
    let v = JSON.parse(window[kho].getItem(PU_KHO) || "null");
    return v && typeof v.ma === "string" && typeof v.tr === "string" && typeof v.id === "string" && Date.now() - v.t < 36e5 ? v : null;
  } catch {
    return null;
  }
};
var puDoc = () => puDoc1("sessionStorage") || puDoc1("localStorage");
var puGhi = (v) => {
  let cu = puDoc(),
    chung = puDoc1("localStorage");
  try {
    v ? sessionStorage.setItem(PU_KHO, JSON.stringify(v)) : sessionStorage.removeItem(PU_KHO);
  } catch {}
  try {
    if (v) localStorage.setItem(PU_KHO, JSON.stringify(v));
    else if (!chung || !cu || chung.id === cu.id) localStorage.removeItem(PU_KHO);
  } catch {}
};
var puTen = () => phTen(xt("phTen").value) || "Chỉ huy";
var puMa = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 6);
var puSay = (s, bad) => {
  let e = xt("phSay");
  e.textContent = s || "";
  e.classList.toggle("bad", !!bad);
};
function puInit() {
  PU.chuThoat = xt("quit").textContent;
  let t = "";
  try {
    t = localStorage.getItem("tdtt_ten") || "";
  } catch {}
  xt("phTen").value = phTen(t);
  xt("phTen").oninput = () => {
    try {
      localStorage.setItem("tdtt_ten", phTen(xt("phTen").value));
    } catch {}
  };
  xt("goChung").disabled = !1;
  xt("goChung").onclick = puMo;
  xt("phTao").onclick = () => puVao(Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join(""), !0);
  xt("phVao").onsubmit = (e) => {
    e.preventDefault();
    let m = puMa(xt("phMa").value);
    m.length < 4 ? puSay("Mã phòng có 4 chữ và số, chủ phòng nhìn thấy mã ở sảnh.", !0) : puVao(m, !1);
  };
  xt("phLai").onclick = puLai;
  xt("phThu").onclick = puMo;
  xt("phRa").onclick = puRa;
  xt("phBd").onclick = cbNut;
  xt("phChep").onclick = () => navigator.clipboard?.writeText(PH.ma.toUpperCase()).then(() => puSay("Đã chép mã phòng."), () => {});
}
/* mở bước Chơi chung */
async function puMo() {
  stShow("chung");
  xt("phCo").hidden = !0;
  xt("phThu").hidden = !0;
  puSay("Đang nối mạng…");
  let R = await PH.mo();
  if (xt("start").dataset.step !== "chung") return;
  if (!R) {
    xt("phThu").hidden = !1;
    puSay("Trang này chưa nối mạng được. Chơi chung cần mở game trên claude.ai và đăng nhập; người được mời phải được chủ trang thêm vào phần Chia sẻ.", !0);
    return;
  }
  xt("phCo").hidden = !1;
  puSay("");
  let L = puDoc();
  xt("phLai").hidden = !L;
  L && (xt("phLai").querySelector("small").textContent = `Phòng ${L.ma.toUpperCase()} · bắt đầu lúc ${new Date(L.t0 || L.t).toLocaleTimeString("vi", { hour: "2-digit", minute: "2-digit" })}`);
  puDs();
}
/* phòng đang chờ người của những ai cùng mở trang */
function puDs() {
  if (!PH.R || xt("start").dataset.step !== "chung") return;
  let L = [];
  for (let q of PH.R.peers()) {
    let p = q.presence && q.presence.phong;
    if (!p || q.sameTab || typeof p !== "object" || !/^[a-z0-9]{4,6}$/.test(p.ma) || L.some((x) => x.ma === p.ma)) continue;
    L.push({ ma: p.ma, ten: phTen(p.ten), n: khNguyen(p.n, 1, 3), map: amMap(p.map) ? amMap(p.map).ten : "?" });
  }
  let s = JSON.stringify(L),
    B = xt("phDs");
  if (s !== PU.dsS) {
    PU.dsS = s;
    B.textContent = "";
    for (let p of L) {
      let b = document.createElement("button"),
        t = document.createElement("b"),
        m = document.createElement("small");
      t.textContent = `Phòng của ${p.ten || "?"}`;
      m.textContent = `${p.n}/3 người · bản đồ ${p.map}`;
      b.append(t, m);
      b.disabled = p.n >= 3;
      b.onclick = () => puVao(p.ma, !1);
      B.append(b);
    }
    xt("phKo").hidden = L.length > 0;
  }
  clearTimeout(PU.dsT);
  PU.dsT = setTimeout(puDs, 700);
}
async function puVao(ma, chu) {
  if (PU.ban) return;
  PU.ban = 1;
  puSay(chu ? "Đang tạo phòng…" : "Đang vào phòng…");
  try {
    await PH.vao(ma);
    Object.assign(PU, { on: !0, chu, ghe: chu ? [PH.id] : [], cfg: null, san: 0, bat: null, daVao: "", thay: performance.now(), mat: {}, s: "" });
    PH.dat({ v0: PU.v0, id: PH.id, ten: puTen(), ban: PH_BAN, toan: phToan(), cmd: CmdSel, san: 0 });
    puSay("");
    stShow("chal");
    xt("start").classList.add("st-chung");
    xt("start").classList.toggle("st-khach", !chu);
    puNhip();
  } catch (e) {
    console.warn(e);
    puSay("Không vào được phòng: " + ((e && e.message) || "lỗi mạng") + ". Thử lại sau vài giây.", !0);
  } finally {
    PU.ban = 0;
  }
}
/* rời phòng, về bước Chơi chung */
function puRa() {
  puDong();
  puMo();
}
function puDong() {
  clearTimeout(PU.tm);
  PU.on = !1;
  PU.bat = null;
  xt("start").classList.remove("st-chung", "st-khach");
  xt("play").querySelector("span").textContent = "VÀO TRẬN";
  xt("play").disabled = !1;
  PH.R && Promise.resolve(PH.R.presence({ phong: null })).catch(() => {});
  PH.roi();
}
/* người đang ở sảnh, không tính người khác bản */
var puNguoi = () => PH.nguoi().filter((q) => q.p.ban === PH_BAN);
/* nhịp sảnh: 4 lần mỗi giây khi chưa vào trận */
function puNhip() {
  clearTimeout(PU.tm);
  if (!PU.on || KB.on || !PH.r) return;
  PU.tm = setTimeout(puNhip, 250);
  let t = performance.now(),
    L = puNguoi(),
    co = (id) => L.find((q) => q.p.id === id),
    cu = PU.gui || "";
  if (PU.chu) {
    /* giữ chỗ người vắng thoáng qua 8 giây */
    for (let id of PU.ghe) id === PH.id || (co(id) ? (PU.mat[id] = t) : (PU.mat[id] ||= t));
    PU.ghe = PU.ghe.filter((id) => id === PH.id || t - PU.mat[id] < 8000);
    for (let q of L) PU.ghe.length < DD_CFG.max && !PU.ghe.includes(q.p.id) && !q.p.ph && (PU.ghe.push(q.p.id), (PU.mat[q.p.id] = t));
    PU.cfg = { map: cbMa(), n: puDot(), k: Cc };
  } else {
    let C = L.find((q) => q.p.ph && Array.isArray(q.p.ph.ghe));
    if (C) {
      PU.thay = t;
      PU.ghe = C.p.ph.ghe.filter((x) => typeof x === "string").slice(0, 3);
      PU.cfg = C.p.ph.cfg || null;
      PU.chuId = C.p.id;
    } else if (t - PU.thay > 7000) {
      if (!PU.chuId) return puDong(), puMo().then(() => puSay("Không thấy phòng này. Kiểm tra lại mã, hoặc nhờ chủ phòng mở lại.", !0));
      /* chủ phòng đi mất: người ngồi trên cùng thay */
      let g = PU.ghe.filter((id) => id !== PU.chuId && (id === PH.id || co(id)));
      if (g[0] === PH.id) (PU.chu = !0), (PU.ghe = g), xt("start").classList.remove("st-khach");
      PU.thay = t;
    }
    /* trận bắt đầu, hoặc đang chạy mà mình có tên trong đó */
    let B = L.map((q) => q.p.bat).find((b) => puHop(b) && b.tr !== PU.daVao && b.tr !== PU.boTr);
    if (B) return void puTran(B, !!L.find((q) => q.p.tr === B.tr && q.p.x > 20));
    /* tải sẵn bản đồ chủ phòng đang chọn */
    PU.cfg && amMap(PU.cfg.map) && PU.san_ !== PU.cfg.map && ((PU.san_ = PU.cfg.map), amLoad(PU.cfg.map).catch(() => {}));
  }
  let g = { v0: PU.v0, id: PH.id, ten: puTen(), ban: PH_BAN, toan: phToan(), cmd: CmdSel, san: PU.san, ph: PU.chu ? { ghe: PU.ghe, cfg: PU.cfg } : null, bat: null, tr: null };
  if (JSON.stringify(g) !== cu) {
    PU.gui = JSON.stringify(g);
    PH.dat(g);
    PU.chu && PH.R && Promise.resolve(PH.R.presence({ phong: { ma: PH.ma, ten: puTen(), n: PU.ghe.length, map: PU.cfg.map } })).catch(() => {});
  }
  puVe(L);
}
var puDot = () => +(document.querySelector('#modes button[aria-checked="true"]')?.dataset.n || 10);
/* thẻ trận nhận về có đúng khuôn và có tên mình không */
function puHop(b) {
  return !!(
    b &&
    typeof b.tr === "string" &&
    b.F &&
    bgTach(b.F.map) &&
    [10, 15, 20].includes(b.F.s) &&
    Number.isInteger(b.F.seed) &&
    b.F.opt &&
    Array.isArray(b.N) &&
    b.N.length >= 2 &&
    b.N.length <= DD_CFG.max &&
    b.N.every((q) => q && typeof q.id === "string" && CMD_CFG[q.cmd]) &&
    b.N.some((q) => q.id === PH.id)
  );
}
/* vẽ sảnh */
function puVe(L) {
  let N = PU.ghe.map((id) => {
      if (id === PH.id) return { id, ten: puTen(), cmd: CmdSel, san: PU.chu || PU.san, toi: 1, toan: phToan(), co: 1 };
      let q = L.find((q) => q.p.id === id);
      return q ? { id, ten: phTen(q.p.ten) || "Chỉ huy", cmd: CMD_CFG[q.p.cmd] ? q.p.cmd : "artillery", san: q.p.san || !!q.p.ph, toan: q.p.toan, co: 1 } : { id, ten: "Đang nối lại…", cmd: "", san: 0, co: 0 };
    }),
    dong = N.length && !PU.ghe.includes(PH.id),
    khac = L.length + 1 > N.length && PU.chu,
    lech = N.filter((q) => q.co && q.toan !== phToan()),
    du = N.length > 1 && N.every((q) => q.co && q.san) && !lech.length,
    C = PU.cfg || {},
    s = JSON.stringify([N, C, dong, khac, PU.chu, PH.noi()]);
  if (s === PU.s) return;
  PU.s = s;
  xt("phMaSo").textContent = PH.ma.toUpperCase();
  cbVe(C.map, PU.chu);
  let B = xt("phGhe");
  B.textContent = "";
  for (let i = 0; i < DD_CFG.max; i++) {
    let q = N[i],
      d = document.createElement("div"),
      a = document.createElement("i"),
      b = document.createElement("b"),
      m = document.createElement("small");
    d.className = q ? (q.san ? "co san" : "co") : "trong";
    a.style.background = DD_CFG.mau[i];
    b.textContent = q ? q.ten + (q.toi ? " (bạn)" : "") : "Còn trống";
    m.textContent = q ? (q.cmd ? CMD_CFG[q.cmd].name.replace("Tướng ", "") + " · " : "") + `mỏ ${BGK.tenKhu[i]} · ` + (i === 0 ? "chủ phòng" : q.san ? "sẵn sàng" : "chưa sẵn sàng") : "Gửi mã phòng cho bạn mình";
    d.append(a, b, m);
    B.append(d);
  }
  let P = xt("play");
  P.disabled = PU.chu ? !du : !!dong || !PU.cfg;
  P.querySelector("span").textContent = PU.chu ? "BẮT ĐẦU TRẬN CHUNG" : PU.san ? "THÔI, CHỜ ĐÃ" : "SẴN SÀNG";
  xt("phCfg").textContent = PU.chu ? "" : PU.cfg ? `Chủ phòng chọn: ${khNguyen(C.n, 10, 20)} đợt, ${C.k > 1 ? "độ khó Châu Á" : "độ khó thường"}.` : "Đang chờ chủ phòng…";
  xt("phLoi").textContent = dong
    ? "Phòng đã đủ ba người."
    : lech.length
      ? `Trình duyệt của ${lech.map((q) => q.ten).join(", ")} tính số khác các máy còn lại nên trận sẽ lệch. Cả đội hãy cùng dùng Chrome hoặc Edge bản mới.`
      : PU.chu && N.length < 2
        ? "Cần ít nhất hai người. Mỗi người một đội quân và một khu mỏ, chung một Siêu Căn Cứ."
        : PU.chu && !du
          ? "Chờ mọi người bấm Sẵn sàng."
          : "";
}
/* nút lớn ở sảnh. Trả true nếu đã xử lý (đang ở trong phòng) */
function puNut(n) {
  if (!PU.on) return !1;
  if (!PU.chu) return (PU.san = PU.san ? 0 : 1), (PU.s = ""), puNhip(), !0;
  let L = puNguoi(),
    N = PU.ghe.map((id) => {
      let p = id === PH.id ? { ten: puTen(), cmd: CmdSel } : L.find((q) => q.p.id === id)?.p || {};
      return { id, ten: phTen(p.ten) || "Chỉ huy", cmd: CMD_CFG[p.cmd] ? p.cmd : "artillery" };
    }),
    bat = {
      tr: PH.ma + Date.now().toString(36),
      F: { s: n, map: cbMa(), seed: (Date.now() % 1e6) + 1, spW: rtsSpWave(), opt: { sight: xt("fog").checked, weather: xt("wxLevel").value, stock: xt("stockLevel").value, diff: Cc, clearOnBoss: !0 } },
      N,
    };
  if (N.length < 2) return !0;
  puTran(bat, !1);
  return !0;
}
/* vào trận theo thẻ bat. dang: trận đã chạy, phải nhận bản chụp */
async function puTran(bat, dang) {
  PU.daVao = bat.tr;
  clearTimeout(PU.tm);
  PH.dat({ bat, ph: null, san: null });
  PH.R && Promise.resolve(PH.R.presence({ phong: null })).catch(() => {});
  let L = xt("load"),
    toi = bat.N.findIndex((q) => q.id === PH.id),
    N = bat.N.map((q) => ({ id: q.id, ten: phTen(q.ten) || "Chỉ huy", cmd: q.cmd }));
  xt("play").disabled = !0;
  L.textContent = `Đang mở bản đồ ${amTen(amMap(bat.F.map))}…`;
  try {
    await amLoad(bat.F.map);
  } catch (e) {
    console.error(e);
    L.textContent = "Không tải được bản đồ. Kiểm tra mạng rồi vào lại phòng.";
    PU.boTr = bat.tr;
    puRa();
    return;
  }
  L.textContent = "";
  if (Rn || $t || pe || !PH.r) return;
  /* đóng khung lại các tham số: không dùng trường lạ do máy khác gửi */
  let o = bat.F.opt,
    F = {
      s: bat.F.s,
      map: bat.F.map,
      seed: bat.F.seed,
      spW: khNguyen(bat.F.spW, 0, 99),
      opt: { sight: !!o.sight, weather: ["off", "easy", "normal", "hard"].includes(o.weather) ? o.weather : String(xt("wxLevel").options[0].value), stock: ["thap", "vua", "cao"].includes(o.stock) ? o.stock : "vua", diff: o.diff > 1 ? 2 : 1, clearOnBoss: !0 },
    };
  PU.bat = bat;
  khMoi(bat.tr, N, toi, 0);
  KB.bao = puBao;
  KB.moChup = puMoChup;
  puGhi({ ma: PH.ma, id: PH.id, tr: bat.tr, t: Date.now(), t0: Date.now() });
  puDong2();
  if (dang) {
    KB.trang = 1;
    PU.F = F;
    puCho("Đang nhận trận từ đồng đội…");
  } else {
    campWorld(F.map);
    amVao(F.map);
    $t = null;
    xt("demo").hidden = !0;
    hn.reset();
    mt = ddMake(F, N);
    puVaoHinh();
    Pe(`Trận chung ${N.length} người trên bản đồ ${amTen(amMap(F.map))}. Bạn giữ khu mỏ ${BGK.tenKhu[toi]}: quặng ở đó vào kho của bạn. Bấm Gửi ở bảng đồng đội để chở quặng cho bạn mình. Alt + bấm trái để chỉ một chỗ cho đồng đội.`, !1, 12e3);
  }
  puDongHo();
  khNhip();
}
/* phần sảnh nghỉ trong lúc trận chạy */
function puDong2() {
  xt("start").classList.remove("st-chung", "st-khach");
  xt("play").querySelector("span").textContent = "VÀO TRẬN";
  xt("play").disabled = !1;
}
function puVaoHinh() {
  planReset();
  freeHud();
  DD_CP = DD_ME;
  document.body.classList.add("chung");
  vt.zoom = camZoomStart(Math.max(6, Math.min(12, Ge / 150)));
  camNha();
  n1();
  puBang(!0);
}
/* mở bản chụp trận nhận từ đồng đội */
async function puMoChup(rec, C) {
  let K = KB,
    moi = !mt.dd || !Rn;
  await amLoad0(rec.g.free.map);
  if (KB !== K) return;
  let cx = vt.cx,
    cz = vt.cz,
    zo = vt.zoom,
    chon = [...Ne];
  moi && campWorld(rec.g.free.map);
  let g = cpOpen(rec);
  DD_CP = DD_ME;
  mt = g;
  khNoiChup(C);
  if (moi) puVaoHinh();
  else {
    vt.reset(g);
    vt.zoom = zo;
    sl(cx, cz);
    Ne.clear();
    let co = new Set(g.defs.map((d) => d.id));
    for (let i of chon) co.has(i) && Ne.add(i);
    n1();
  }
  puCho("");
  Pe(moi ? "Đã vào lại trận." : "Trận trên máy bạn vừa được đồng bộ lại với đồng đội.", !1, 4000);
}
/* vào lại trận cũ sau khi tải lại trang hoặc rớt mạng */
async function puLai() {
  let L = puDoc();
  if (!L || PU.ban) return;
  PU.ban = 1;
  puSay("Đang tìm lại trận…");
  try {
    PU.idMoi = PH.id;
    PH.id = L.id;
    await PH.vao(L.ma);
    PH.dat({ v0: PU.v0, id: PH.id, ten: puTen(), ban: PH_BAN, toan: phToan() });
    let nhipCu,
      yen = 0;
    for (let i = 0; i < 44; i++) {
      /* bản ghi cũ của chính mình còn nằm lại một lúc sau khi tải lại trang thì đứng yên; nó còn đổi nhịp nghĩa là một thẻ khác đang ngồi chỗ này */
      let cu = PH.r && PH.r.peers().find((q) => !q.sameTab && q.presence && q.presence.id === L.id && q.presence.tr === L.tr);
      if (!cu || cu.presence.s === nhipCu) yen++;
      else {
        if (nhipCu !== void 0) {
          PH.id = PU.idMoi;
          PH.roi();
          return void puSay("Chỗ của bạn trong trận đó đang được một thẻ khác giữ.", !0);
        }
        nhipCu = cu.presence.s;
        yen = 0;
      }
      if (cu && yen < 5) {
        await new Promise((ok) => setTimeout(ok, 300));
        continue;
      }
      let b = puNguoi()
        .map((q) => q.p.bat)
        .find((b) => puHop(b) && b.tr === L.tr);
      if (b) {
        PU.on = !0;
        PU.chu = !1;
        puSay("");
        return void (await puTran(b, !0));
      }
      await new Promise((ok) => setTimeout(ok, 300));
    }
    puGhi(null);
    PH.roi();
    xt("phLai").hidden = !0;
    puSay("Trận đó đã kết thúc hoặc không còn ai trong phòng.", !0);
  } catch (e) {
    puSay("Không vào lại được: " + ((e && e.message) || "lỗi mạng"), !0);
  } finally {
    PU.ban = 0;
  }
}
/* đồng hồ riêng cho phần mạng: chạy đều cả khi khung hình chậm; dùng Worker để không bị trình duyệt hãm khi thẻ ẩn */
function puDongHo() {
  if (PU.ho) return;
  let nhip = () => {
    if (!KB.on) return;
    khNhip();
    puXem();
    if (document.hidden && KB.on && !KB.trang && mt.dd) {
      let t = performance.now(),
        s = Math.min(1, (t - (PU.anAt || t)) / 1000);
      PU.anAt = t;
      khKhung(mt, s);
      mt.events.length = 0;
    } else PU.anAt = 0;
  };
  try {
    let u = URL.createObjectURL(new Blob(["setInterval(()=>postMessage(0),40)"], { type: "text/javascript" })),
      w = new Worker(u),
      co = 0;
    w.onmessage = () => ((co = 1), nhip());
    w.onerror = () => co || (PU.ho = setInterval(nhip, 40));
    PU.ho = w;
    setTimeout(() => co || (PU.ho === w && (PU.ho = setInterval(nhip, 40))), 2500);
  } catch {
    PU.ho = setInterval(nhip, 40);
  }
}
/* mỗi khung: bỏ quân đồng đội khỏi vùng đang chọn */
function puLoc() {
  if (!Ne.size) return;
  for (let d of mt.defs) d.pl >= 0 && d.pl !== DD_ME && Ne.has(d.id) && Ne.delete(d.id);
}
/* đang chạy đuổi thì bỏ bớt lời báo và tiếng nổ dồn lại */
function puSuKien() {
  if (KB.T - KB.x > 25) mt.events = mt.events.filter((e) => ["won", "lost", "wave", "bdown", "den", "mine", "minelost", "vtden", "vtmat"].includes(e.k));
}
/* ---------- lời báo ---------- */
var puAi = (i) => (KB.N[i] ? KB.N[i].ten : "Đồng đội");
function puBao(k, i, x) {
  if (k === "tuchoi") return Pe(x, !0, 2600);
  if (k === "bat") return Pe("Đủ người, trận bắt đầu.", !1, 3000);
  let s = {
    mat: [`${puAi(i)} mất kết nối. Trận chạy tiếp, họ vào lại được bằng nút Vào lại trận.`, !0],
    noi: [`${puAi(i)} đã nối lại.`, !1],
    roi: [`${puAi(i)} đã rời trận. Quân và quặng của họ chia cho người còn lại.`, !0],
    ve: [`${puAi(i)} đã trở lại, bắt đầu nhận quặng từ lúc này.`, !1],
    chu: ["Máy của bạn đang giữ nhịp trận thay chủ phòng.", !1],
    treo: [`Máy của ${puAi(i)} chạy chậm, trận không chờ nữa và sẽ đồng bộ lại cho họ.`, !0],
  }[k];
  s && Pe(s[0], s[1], 5000);
  (k === "lech" || k === "gui") && console.info("Chơi chung:", k, i, x || "");
}
function puCho(s) {
  let e = xt("phCho");
  e.hidden = !s;
  e.firstElementChild.textContent = s || "";
}
/* mỗi nhịp mạng: dòng chờ, dấu đồng đội gửi, bảng đồng đội */
function puXem() {
  let K = KB,
    t = performance.now(),
    s = "";
  if (K.trang) s = K.nhanChup && K.nhanChup.n ? `Đang nhận trận từ đồng đội… ${Math.round((K.nhanChup.co / K.nhanChup.n) * 100)}%` : "Đang nhận trận từ đồng đội…";
  else if (mt.state !== "play") s = "";
  else if (K.dungAll) s = K.dungAll - 1 === K.toi ? "Bạn đang tạm dừng cả đội" : `${puAi(K.dungAll - 1)} đang tạm dừng trận`;
  else if (khLaChu() && !K.mo) s = `Đang chờ ${puAi(Math.max(0, K.cho))} tải bản đồ…`;
  else if (khLaChu() && K.cham >= 0) s = `Đang chờ máy của ${puAi(K.cham)}…`;
  else if (khLaChu() && ((K.noiMat && t - K.noiMat > 2500) || (K.im && t - K.im < 15000))) s = "Mất mạng, đang nối lại…";
  else if (!khLaChu() && K.dungLau > 0.6) s = K.T === 0 ? "Đang chờ đồng đội tải bản đồ…" : PH.noi() ? `Đang chờ ${puAi(K.chu)}…` : "Mất mạng, đang nối lại…";
  let e = xt("phCho");
  (e.hidden ? "" : e.firstElementChild.textContent) !== s && puCho(s);
  xt("phTiep").hidden = !(K.toiDung && K.dungAll);
  /* dấu chỉ chỗ */
  for (let { p } of PH.nguoi()) {
    let i = K.N.findIndex((q) => q.id === p.id),
      d = p.dau;
    if (i < 0 || !Array.isArray(d) || !(d[0] > (PU.dauCu?.[i] || 0))) continue;
    (PU.dauCu ||= {})[i] = d[0];
    if (t - K.t0 > 1500 && Number.isFinite(d[1]) && Number.isFinite(d[2])) puDau(i, d[1], d[2]);
  }
  if (!(t - (PU.bangAt || 0) < 400)) (PU.bangAt = t), puBang();
  /* trận xong thì thẻ vào lại không còn ý nghĩa */
  if (!K.trang && mt.dd && mt.state !== "play") puGhi(null);
  else if (!(t - (PU.luuAt || 0) < 20000)) {
    PU.luuAt = t;
    let v = puDoc();
    v && v.tr === K.ma && puGhi({ ...v, t: Date.now() });
  }
}
/* ---------- chỉ chỗ cho đồng đội ---------- */
function puDau(i, x, z) {
  PU.dau.push({ i, x: Math.max(0, Math.min(ue.w, x)), z: Math.max(0, Math.min(ue.h, z)), t: performance.now() });
  PU.dau.length > 8 && PU.dau.shift();
  yn.ui(880, 1320, 0.16, 0.1);
  i !== DD_ME && Pe(`${puAi(i)} chỉ một chỗ trên bản đồ (vòng ${DD_CFG.tenMau[i]}).`, !1, 2500);
}
function puChi(x, z) {
  if (!KB.on || KB.trang) return !1;
  PH.dat({ dau: [++PU.dauN, Math.round(x), Math.round(z)] });
  puDau(DD_ME, x, z);
  return !0;
}
/* vẽ trên chiến trường: dấu màu của quân đồng đội và các vòng chỉ chỗ */
function puVeTren() {
  let t = performance.now(),
    nhom = new Set();
  for (let d of mt.defs) {
    if (!(d.pl >= 0) || d.pl === DD_ME || d.hp <= 0) continue;
    let k = d.sq || d.team || 0;
    if (k && nhom.has(k)) continue;
    k && nhom.add(k);
    let [x, y, q] = vt.toScreenK(d.x, vt.heightAt(d.x, d.z) + (d.alt || 0) + 3 + d.r * 1.9, d.z);
    if (q <= 0 || x < -20 || y < -20 || x > Ge + 20 || y > pi + 20) continue;
    let r = Math.max(4, Math.min(8, vt.zoom * q * 0.75));
    Wt.beginPath();
    Wt.moveTo(x - r, y - r);
    Wt.lineTo(x + r, y - r);
    Wt.lineTo(x, y + r * 0.6);
    Wt.closePath();
    Wt.fillStyle = DD_CFG.mau[d.pl];
    Wt.fill();
    Wt.lineWidth = 1.5;
    Wt.strokeStyle = "rgba(4,6,12,.85)";
    Wt.stroke();
  }
  vtVeTren();
  PU.dau = PU.dau.filter((q) => t - q.t < 6000);
  for (let q of PU.dau) {
    let k = ((t - q.t) % 1200) / 1200;
    pn(q.x, q.z, 3, DD_CFG.mau[q.i], 3);
    pn(q.x, q.z, 3 + k * 16, DD_CFG.mau[q.i], 2.5 * (1 - k) + 0.3);
  }
}
function puVeNho(a, p, d) {
  vtVeNho(a, p, d);
  let t = performance.now();
  for (let q of PU.dau) {
    let k = ((t - q.t) % 1200) / 1200;
    a.beginPath();
    a.arc(p(q.x), d(q.z), 3 + k * 9, 0, 7);
    a.strokeStyle = DD_CFG.mau[q.i];
    a.lineWidth = 2;
    a.stroke();
  }
}
/* ---------- bảng đồng đội ---------- */
function puBang(moi) {
  let B = xt("phDoi");
  if (!KB.on || !mt.dd) return void (B.hidden = !0);
  B.hidden = !1;
  if (moi || B.childElementCount !== KB.n) {
    B.textContent = "";
    KB.N.forEach((q, i) => {
      let h = document.createElement("div"),
        b = document.createElement("button"),
        a = document.createElement("i"),
        t = document.createElement("b"),
        m = document.createElement("small"),
        x = document.createElement("small");
      a.style.background = DD_CFG.mau[i];
      t.textContent = q.ten;
      b.append(a, t, m, x);
      b.title = i === KB.toi ? "Bấm để về khu mỏ của bạn" : "Bấm để tới chỗ quân của " + q.ten;
      b.onclick = () => (i === KB.toi ? camNha() : puToi(i), b.blur());
      h.append(b);
      if (i !== KB.toi && mt.dd.xc) {
        let g = document.createElement("button");
        g.className = "gui";
        g.innerHTML = VT_XE + "<span>Gửi</span>";
        g.title = "Gửi quặng cho " + q.ten;
        g.onclick = () => (vtMo(i), g.blur());
        h.append(g);
      }
      B.append(h);
    });
  }
  /* nằm ngay dưới danh sách hướng, danh sách này dài ngắn tùy bản đồ */
  let F = RU.live && xt("rtFr").getBoundingClientRect();
  B.style.top = F && F.height > 0 ? F.bottom + 8 + "px" : "";
  vtVe();
  KB.nguoi.forEach((S, i) => {
    let b = B.children[i].firstElementChild,
      m = b.children[2],
      n = ddDem(mt, i, !1),
      s =
        i === KB.toi
          ? khLaChu()
            ? "giữ nhịp"
            : "bạn"
          : mt.dd.di[i]
            ? "đã rời"
            : !S.co || performance.now() - S.at > KB_CFG.mat * 1000
              ? "mất nối"
              : S.vao
                ? "đang đồng bộ"
                : S.h
                  ? "đang ẩn trang"
                  : S.ping
                    ? Math.round(S.ping) + " ms"
                    : "…",
      c = i === KB.toi ? `${n}/${mt.dd.cap} quân · ${s}` : `${n} quân · ${s}`;
    m.textContent !== c && (m.textContent = c);
    /* xe đang chạy hoặc đang chờ làm lại thì thêm một dòng */
    let x = mt.dd.xc && !mt.dd.di[i] ? vtSay(mt, i) : "";
    campSet(b.children[3], x === "xe sẵn sàng" ? "" : x);
    B.children[i].classList.toggle("mat", s === "mất nối" || s === "đã rời");
  });
}
/* đưa camera tới chỗ đông quân nhất của người i */
function puToi(i) {
  let D = mt.defs.filter((d) => d.pl === i && !ee[d.type].worker);
  if (!D.length) return ue.khu ? sl(ue.khu[i].x, ue.khu[i].z) : Pe(`${puAi(i)} chưa có quân nào.`, !1, 2000);
  let best = D[0],
    nb = -1;
  for (let a of D.slice(0, 60)) {
    let n = 0;
    for (let b of D) At(a.x - b.x, a.z - b.z) < 40 && n++;
    n > nb && ((nb = n), (best = a));
  }
  sl(best.x, best.z);
}
/* ---------- dừng và thoát ---------- */
function puDung(v) {
  if (!KB.on) return;
  KB.toiDung = v ? 1 : 0;
  KB.doi = 1;
  khNhip(!0);
}
/* chữ trên bảng Dừng: chơi chung thì mở bảng này trận vẫn chạy */
function puBangDung() {
  let c = KB.on;
  xt("paused").querySelector("h2").textContent = c ? "Trận chung vẫn đang chạy" : "Đang tạm dừng";
  xt("phDung").hidden = !c;
  xt("phDung").textContent = KB.toiDung ? "Cho cả đội chạy tiếp" : "Tạm dừng cả đội";
  xt("quit").dataset.hoi = "";
  xt("quit").textContent = c ? "Rời trận" : PU.chuThoat;
}
/* bấm Thoát hoặc Chơi lại khi đang ở trận chung. Trả true nếu cả phòng về lại sảnh */
function puThoat() {
  let xong = mt.dd && mt.state !== "play",
    r = PH.r;
  document.body.classList.remove("chung");
  xt("phDoi").hidden = !0;
  vtDong();
  puCho("");
  PU.dau = [];
  PU.dauCu = null;
  PU.boTr = KB.ma;
  if (xong) {
    khTat();
    puGhi(null);
    PH.dat({ bat: null, tr: null, T: null, L: null, F: null, c: null, z: null, a: null, k: null, x: null, r: null, e: null, zr: null, di: null, dau: null });
    PU.gui = "";
    PU.s = "";
    PU.san = 0;
    PU.thay = performance.now();
    PU.on = !!r;
    return PU.on;
  }
  /* rời giữa trận: báo để đồng đội nhận quân ngay, rồi mới đóng đường truyền */
  PH.dat({ di: 1, T: null, L: null, F: null });
  khTat();
  PU.on = !1;
  setTimeout(() => PH.r === r && !KB.on && !PU.on && PH.roi(), 2500);
  return !1;
}
function puVeSanh() {
  stShow("chal");
  xt("start").classList.add("st-chung");
  xt("start").classList.toggle("st-khach", !PU.chu);
  puNhip();
}
xt("phDung").onclick = () => (puDung(!KB.toiDung), cd(!1));
xt("phTiep").onclick = () => puDung(!1);
puInit();
