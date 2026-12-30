/**
 * Mốc lưu giữa màn chiến dịch: chụp cả trận, giữ qua lần tải lại trang, mở lại đúng như lúc chụp.
 *  - cpPack(g, label): đổi trận thành một khối dữ liệu thuần (không hàm, không lớp) mà IndexedDB cất được nguyên vẹn, kể cả vòng tham chiếu.
 *      Bảng cấu hình (Nt, CAMP_S…) ghi bằng đường dẫn, không chép; bản đồ ghi bằng nhật ký tường và đá vỡ; mặt đất ghi phần chênh so với đầu màn.
 *  - cpOpen(rec): dựng lại màn từ đầu bằng campMake với đúng hạt giống cũ, chạy lại nhật ký bản đồ rồi trả từng con số về chỗ.
 *      Vì bản đồ được dựng mới nên tường, hố đạn sinh ra SAU mốc không còn sót lại khi quay về mốc.
 *  - cpSave, cpLoad, cpDrop, cpInit: kho IndexedDB "tdtt" ("moc" cất trận, "ds" cất tên mốc cho danh sách màn), mỗi màn giữ một mốc mới nhất.
 *      Trình duyệt không cho ghi thì mốc chỉ sống tới khi đóng trang, game vẫn chạy bình thường.
 * Đổi cách ghi hoặc đổi ý nghĩa trạng thái trận thì tăng CP_VER: mốc cũ sẽ được báo là của bản trước thay vì mở sai.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const CP_VER = 1;
/* đời luật lúc cất. Mốc cũ hơn 43 còn Vệ Binh Khiên: vẫn mở được, cpOld đổi sang Xe Tăng trên một bản chép, bản trong kho giữ nguyên */
const CP_MOD = 43;
/* phần dựng lại được từ bản đồ gốc, không ghi vào mốc */
const CP_ROOT = ["map", "terrain", "data", "altCost", "mhash", "dhash"];
const CP_CLS = { M: MonU, D: DefU, S: ShellU, W: _f };
var CP_LIST = {};
var CP_MEM = {};
var CP_REG = null;
/* bảng cấu hình: đối tượng (hoặc hàm) -> đường dẫn. Trận giữ tham chiếu tới các bảng này nên phải trả lại đúng tham chiếu */
function cpCfg() {
  return { Nt, ee, oe, CAMP_DATA, CAMP_S };
}
function cpReg() {
  if (CP_REG) return CP_REG;
  let R = new Map(),
    walk = (o, p) => {
      if (o === null || (typeof o !== "object" && typeof o !== "function") || R.has(o)) return;
      R.set(o, p);
      if (typeof o === "function") return;
      let P = Object.getPrototypeOf(o);
      if (P !== Object.prototype && P !== Array.prototype) return;
      for (let k of Object.keys(o)) walk(o[k], [...p, k]);
    };
  for (let [k, v] of Object.entries(cpCfg())) walk(v, [k]);
  return (CP_REG = R);
}
/* gọi ở cuối campMake: nhớ mặt đất lúc đầu màn để lúc lưu chỉ ghi phần chênh */
function cpBase(g, seed) {
  let T = g.terrain;
  g.camp.cp0 = { seed, log: g.map.log.length };
  T.h0 = T.h.slice();
  T.b0 = T.base.slice();
}
function cpDiff(a, b) {
  let at = [],
    v = [];
  for (let i = 0; i < a.length; i++) a[i] !== b[i] && (at.push(i), v.push(a[i]));
  return [Uint32Array.from(at), Float32Array.from(v)];
}
/* đổi trạng thái trận sang dữ liệu thuần. bad: chỗ không ghi được (hàm lạ, lớp lạ); có chỗ nào thì không được dùng mốc này */
function cpPut(g, bad) {
  let R = cpReg(),
    root = new Map(CP_ROOT.map((k) => [g[k], k])),
    memo = new Map(),
    blank = { M: new MonU(), D: new DefU(), S: new ShellU() },
    put = (o, p) => {
      if (o === null || (typeof o !== "object" && typeof o !== "function")) return o;
      if (memo.has(o)) return memo.get(o);
      if (o === g) return { "~g": 1 };
      if (root.has(o)) return { "~r": root.get(o) };
      if (R.has(o)) return { "~k": R.get(o) };
      let r;
      if (typeof o === "function") return p.length === 1 ? { "~f": p[0] } : (bad.push("hàm " + p.join(".")), null);
      if (ArrayBuffer.isView(o)) return memo.set(o, (r = o.slice())), r;
      if (o instanceof Map) {
        memo.set(o, (r = new Map()));
        for (let [k, v] of o) r.set(put(k, [...p, "khóa"]), put(v, [...p, String(k)]));
        return r;
      }
      if (o instanceof Set) {
        memo.set(o, (r = new Set()));
        for (let v of o) r.add(put(v, [...p, "phần tử"]));
        return r;
      }
      if (Array.isArray(o)) {
        memo.set(o, (r = new Array(o.length)));
        for (let i = 0; i < o.length; i++) r[i] = put(o[i], [...p, i]);
        return r;
      }
      let P = Object.getPrototypeOf(o),
        c = P === Object.prototype || P === null ? "" : Object.keys(CP_CLS).find((k) => CP_CLS[k].prototype === P);
      if (c === void 0) return bad.push(`lớp ${o.constructor?.name} ở ${p.join(".")}`), null;
      memo.set(o, (r = c ? { "~c": c } : {}));
      let d = blank[c];
      for (let k of Object.keys(o)) {
        if (d && k in d && Object.is(d[k], o[k])) continue;
        /* chiêu Boss đang gồng là một hàm chờ nổ, không cất được: mở lại thì con đó chọn chiêu lại từ đầu. Nơi gọi đã đợi cho gồng xong nếu có thể (cpBusy) */
        if (c === "M" && k === "cast") continue;
        r[k] = put(o[k], [...p, k]);
      }
      return r;
    },
    out = {};
  for (let k of Object.keys(g)) out[k] = put(g[k], [k]);
  return out;
}
/* chiều ngược lại, đặt vào trận g vừa dựng mới. Luôn chép ra bản mới để một mốc mở lại được nhiều lần */
function cpGet(g, src) {
  let memo = new Map(),
    cfg = cpCfg(),
    get = (o) => {
      if (o === null || typeof o !== "object") return o;
      if (memo.has(o)) return memo.get(o);
      let r;
      if (ArrayBuffer.isView(o)) return memo.set(o, (r = o.slice())), r;
      if (o instanceof Map) {
        memo.set(o, (r = new Map()));
        for (let [k, v] of o) r.set(get(k), get(v));
        return r;
      }
      if (o instanceof Set) {
        memo.set(o, (r = new Set()));
        for (let v of o) r.add(get(v));
        return r;
      }
      if (Array.isArray(o)) {
        memo.set(o, (r = new Array(o.length)));
        for (let i = 0; i < o.length; i++) r[i] = get(o[i]);
        return r;
      }
      if (o["~g"]) return g;
      if (o["~r"]) return g[o["~r"]];
      if (o["~f"]) return g[o["~f"]];
      if (o["~k"]) {
        r = o["~k"].reduce((q, k) => q?.[k], cfg);
        if (r === void 0) throw new Error("Mốc lưu nhắc tới cấu hình không còn: " + o["~k"].join("."));
        return r;
      }
      let c = o["~c"];
      r = c ? (c === "W" ? Object.create(_f.prototype) : new CP_CLS[c]()) : {};
      memo.set(o, r);
      for (let k of Object.keys(o)) k !== "~c" && (r[k] = get(o[k]));
      return r;
    },
    out = {};
  for (let k of Object.keys(src)) out[k] = get(src[k]);
  for (let k of Object.keys(g)) k in out || delete g[k];
  Object.assign(g, out);
  /* bản nhớ tạm theo đồng hồ của trang cũ */
  g.rainWC = null;
}
/* còn con nào đang gồng chiêu */
var cpBusy = (g) => g.mons.some((m) => m.cast && m.hp > 0);
function cpPack(g, label) {
  /* g.free: trận Thử thách (freeMake), chỉ cất khi phải tải lại trang giữa trận */
  let C = g.camp || g.free,
    T = g.terrain,
    bad = [];
  /* việc tính đường đang dở không lưu được: trả nó về hàng chờ */
  g.fjob && (g.want.add(g.fjob.t), (g.fjob = null));
  let rec = {
    ver: CP_VER,
    mod: CP_MOD,
    id: C.id,
    mi: C.mi,
    cmd: C.cmd,
    label,
    at: Date.now(),
    log: g.map.log.slice(C.cp0.log).map((q) => q.slice()),
    h: cpDiff(T.h, T.h0),
    b: cpDiff(T.base, T.b0),
    g: cpPut(g, bad),
  };
  bad.length && console.error("Mốc lưu thiếu dữ liệu: " + bad.slice(0, 6).join("; "));
  rec.bad = bad.length;
  return rec;
}
/* mốc của bản trước V43: Vệ Binh Khiên thành Xe Tăng (quân, khoang, hàng chờ, quân đoàn, đếm theo loại), nghiên cứu Giáp tầng giữ nguyên công đã bỏ ra.
 * Trả về [mốc mới, mã các quân đã đổi]; không đụng vào mốc gốc */
function cpOld(rec) {
  rec = structuredClone(rec);
  let ids = [],
    seen = new Set(),
    val = (v) => (v === "khien" ? "xe_tang" : v === "d_khien" ? "d_xe_tang" : v),
    G = rec.g;
  for (let e of G.lab || []) e.id === "khien" && (e.id = "giap_tang");
  delete G.cmdC; // bản nhớ tạm chỉ số theo loại, tính lại được
  G.tech && "khien" in G.tech && ((G.tech.giap_tang = G.tech.khien), delete G.tech.khien);
  let walk = (o) => {
    if (o === null || typeof o !== "object" || seen.has(o) || ArrayBuffer.isView(o)) return;
    seen.add(o);
    if (o instanceof Map) {
      for (let [k, v] of [...o]) {
        if (val(k) !== k) {
          o.delete(k);
          let w = o.get(val(k));
          o.set(val(k), typeof v === "number" && typeof w === "number" ? v + w : (w ?? v));
        } else val(v) !== v && o.set(k, val(v));
        walk(k), walk(o.get(val(k)));
      }
      return;
    }
    if (o instanceof Set) {
      for (let v of [...o]) val(v) !== v ? (o.delete(v), o.add(val(v))) : walk(v);
      return;
    }
    if (o["~c"] === "D" && o.type === "khien") ids.push(o.id), (o.r = ee.xe_tang.r), (o.cls = ee.xe_tang.cls);
    for (let k of Object.keys(o)) {
      let v = o[k],
        n = val(k);
      if (n !== k) {
        delete o[k];
        o[n] = typeof v === "number" && typeof o[n] === "number" ? v + o[n] : (o[n] ?? v);
      } else val(v) !== v && (o[k] = val(v));
      walk(o[n]);
    }
  };
  walk(G);
  return [rec, ids];
}
function cpOpen(rec) {
  let old = [],
    moi = (rec.mod || 0) < 43 && rec.ver === CP_VER && !!rec.g;
  moi && ([rec, old] = cpOld(rec));
  let F = rec.mi < 0 ? rec.g.free : null;
  if (rec.ver !== CP_VER || (F ? F.id : CAMP_DATA[rec.mi]?.id) !== (rec.goc || rec.id) || rec.bad) throw new Error("Mốc lưu không hợp với bản này");
  let g = F ? freeMake(F) : campMake(rec.mi, rec.cmd, rec.g.camp.cp0.seed),
    T = g.terrain;
  if (g.map.log.length !== (F || rec.g.camp).cp0.log) throw new Error("Mốc lưu không khớp bản đồ của màn");
  for (let q of rec.log) typeof q[1] === "boolean" ? g.map.block(q[0].slice(), q[1]) : g.map.crush(q[0], q[1], q[2]);
  rec.h[0].forEach((i, k) => (T.h[i] = rec.h[1][k]));
  rec.b[0].forEach((i, k) => (T.base[i] = rec.b[1][k]));
  cpGet(g, rec.g);
  g.dd && ddGan(g);
  khOld(g);
  tgOld(g);
  for (let d of g.defs) {
    if (!old.includes(d.id)) {
      /* Giáp tầng nay cộng máu cho cả Xe Tăng đang có */
      moi && d.type === "xe_tang" && g.tech.giap_tang && ((d.max *= 1.15), (d.hp *= 1.15));
      continue;
    }
    /* giữ tỷ lệ máu; xe to hơn người nên phải đứng ở chỗ xe đứng được */
    let k = Math.max(0, Math.min(1, d.hp / d.max)) || 0,
      p = g.map.nearestOk(d.x, d.z, d.cls) || [d.x, d.z];
    d.max = ee.xe_tang.hp * g.mul("xe_tang", "hp") * (g.cmd ? cmdOf(g, "xe_tang").hp : 1);
    d.hp = d.max * k;
    [d.x, d.z] = p;
    d.post = [p[0], p[1]];
    d.field = d.slot = d.target = null;
    d.state === "move" && (d.state = "idle");
  }
  return g;
}
/* ---------- kho trên máy người chơi ---------- */
var CP_DB = null;
function cpDb() {
  return (CP_DB ||= new Promise((ok, no) => {
    let q = indexedDB.open("tdtt", 1);
    q.onupgradeneeded = () => {
      for (let s of ["moc", "ds"]) q.result.objectStoreNames.contains(s) || q.result.createObjectStore(s);
    };
    q.onsuccess = () => {
      /* mở game ở hai thẻ, thẻ kia cần nâng kho: nhường */
      q.result.onversionchange = () => (q.result.close(), (CP_DB = null));
      ok(q.result);
    };
    q.onerror = () => no(q.error);
    q.onblocked = () => no(new Error("Kho lưu đang bận"));
  }).catch((e) => {
    CP_DB = null;
    throw e;
  }));
}
/* chạy f trong một giao dịch gồm cả hai kho: hoặc ghi đủ, hoặc mốc cũ còn nguyên */
async function cpTx(mode, f) {
  let db = await cpDb();
  return new Promise((ok, no) => {
    let t = db.transaction(["moc", "ds"], mode),
      r = f(t.objectStore("moc"), t.objectStore("ds"));
    t.oncomplete = () => ok(r && r.result);
    t.onerror = t.onabort = () => no(t.error || new Error("Giao dịch lưu bị hủy"));
  });
}
/* mốc mở lại được của một màn: {label, at…} hoặc undefined. Mốc của bản khác vẫn nằm trong kho nhưng không mời chơi tiếp */
var cpInfo = (id) => (CP_LIST[id]?.ver === CP_VER ? CP_LIST[id] : void 0);
/* trận chiến dịch cất lúc mất kết nối card đồ họa (app/context-guard.js), của màn thứ mi */
var cpNoi = (mi) => (cpInfo("noi")?.mi === mi ? cpInfo("noi") : void 0);
async function cpInit() {
  try {
    let all = await cpTx("readonly", (m, d) => d.getAll());
    for (let q of all || []) CP_LIST[q.id] ||= q;
    campList();
    freeList();
  } catch (e) {
    console.info("Không đọc được mốc lưu cũ: " + (e && e.message));
  }
}
/* trả về true khi mốc đã nằm trong kho trên máy; chưa ghi được thì giữ trong bộ nhớ (CP_MEM) tới lúc đóng trang */
async function cpSave(rec) {
  let info = { ver: rec.ver, id: rec.id, mi: rec.mi, cmd: rec.cmd, label: rec.label, at: rec.at };
  CP_MEM[rec.id] = rec;
  CP_LIST[rec.id] = info;
  try {
    await cpTx("readwrite", (m, d) => (m.put(rec, rec.id), d.put(info, rec.id)));
    CP_MEM[rec.id] === rec && delete CP_MEM[rec.id];
    return !0;
  } catch (e) {
    console.info("Không ghi được mốc lưu: " + (e && e.message));
    return !1;
  }
}
async function cpLoad(id) {
  return CP_MEM[id] || cpTx("readonly", (m) => m.get(id));
}
function cpDrop(id) {
  if (!cpInfo(id)) return;
  delete CP_LIST[id];
  delete CP_MEM[id];
  cpTx("readwrite", (m, d) => (m.delete(id), d.delete(id))).catch((e) => console.info("Không xóa được mốc lưu: " + (e && e.message)));
}
