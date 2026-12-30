/**
 * Phòng chơi chung (V52): đường truyền. Trang nằm trên claude.ai nên dùng khả năng `room` của nền: ai đang mở trang (chủ trang và người được chủ trang mời) đều vào được phòng.
 *  - PH.mo(): lấy phòng chung của trang; null là trang này không nối mạng được (mở tệp trên máy, người xem không được mời…), game vẫn chơi một mình bình thường.
 *  - PH.vao(ma): vào phòng riêng theo mã. Mỗi máy chỉ giữ MỘT bản ghi trạng thái (presence) của mình, tối đa 4 KiB, nền gửi khoảng 30 lần mỗi giây và chỉ giữ bản mới nhất.
 *      Vì bản cũ có thể bị bỏ qua, mỗi bản ghi luôn mang đủ những gì bên kia chưa xác nhận (net/khoa-buoc.js), không bao giờ gửi phần chênh.
 *  - Mọi thứ nhận về là dữ liệu của người khác: chỉ đọc theo khuôn, tên người chỉ đưa vào trang bằng textContent.
 * Bài thử đặt window.__phongGia để thay phòng thật.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* đổi luật trận hoặc cách gửi thì tăng: hai máy khác bản không vào chung trận được */
const PH_BAN = "60.1";
const PH_CO = 3900; // byte tối đa của một bản ghi
var PH = {
  R: null, // phòng chung của trang
  thu: null,
  r: null, // phòng riêng đang ở
  ma: "",
  toi: {}, // bản ghi của mình
  id: "",
  gui: 0,
};
/* tên hiển thị: chữ người chơi gõ, cắt ngắn, bỏ ký tự điều khiển và ký tự ẩn */
var phTen = (s) =>
  String(s ?? "")
    .replace(/[\p{C}\p{Zl}\p{Zp}]/gu, "")
    .trim()
    .slice(0, 16);
/* mã riêng của lần mở trang này. Vào lại trận cũ thì lấy lại mã cũ từ thẻ vào lại (ui/phong-ui.js); không cất ở đây vì nhân đôi thẻ trình duyệt sẽ ra hai người trùng mã */
PH.id = Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => "abcdefghijkmnpqrstuvwxyz23456789"[b & 31]).join("");
PH.mo = function () {
  return (PH.thu ||= (async () => {
    let R = null;
    try {
      if (window.__phongGia) R = await window.__phongGia();
      else if (window.claude && window.claude.use) R = await Promise.race([window.claude.use("room"), new Promise((ok) => setTimeout(ok, 15000, null))]);
    } catch {}
    R || (PH.thu = null);
    return (PH.R = R);
  })());
};
PH.vao = async function (ma) {
  let R = await PH.mo();
  if (!R) throw new Error("Trang này chưa nối mạng được");
  await PH.roi();
  let r = await R.join("td-" + ma);
  PH.r = r;
  PH.ma = ma;
  PH.toi = {};
  phNghe(r);
  return r;
};
/* nền cắt phòng (nối lại mạng không vào lại được): tự vào lại đúng phòng đó và đặt lại bản ghi của mình */
function phNghe(r) {
  r.onPeers(
    /* có bản ghi mới thì đọc ngay, không chờ khung hình kế tiếp */
    () => PH.r === r && KB.on && khNhip(),
    async (e) => {
      if (PH.r !== r) return;
      console.info("Phòng chơi: phòng bị cắt (" + (e && e.code) + "), đang vào lại");
      for (let k = 0; k < 20 && PH.r === r; k++) {
        await new Promise((ok) => setTimeout(ok, 700 + k * 500));
        if (PH.r !== r) return;
        try {
          let m = await PH.R.join("td-" + PH.ma);
          if (PH.r !== r) return void m.leave();
          PH.r = m;
          phNghe(m);
          return void m.presence(PH.toi);
        } catch {}
      }
    }
  );
}
PH.roi = async function () {
  let r = PH.r;
  PH.r = null;
  PH.ma = "";
  PH.toi = {};
  try {
    r && (await r.leave());
  } catch {}
};
/* thay các trường trong bản ghi của mình (null: bỏ trường) */
PH.dat = function (p) {
  let r = PH.r;
  if (!r) return;
  for (let k of Object.keys(p)) p[k] === null ? delete PH.toi[k] : (PH.toi[k] = p[k]);
  PH.gui++;
  Promise.resolve(r.presence(p)).catch((e) => console.info("Phòng chơi: không gửi được (" + (e && (e.code || e.message)) + ")"));
};
/* mọi người khác đang trong phòng: {peer, p: bản ghi}. Bỏ người chưa đặt gì và các thẻ khác bản */
PH.nguoi = function () {
  let r = PH.r;
  if (!r) return [];
  let L = [];
  for (let q of r.peers()) {
    let p = q.presence;
    if (q.sameTab || !p || typeof p !== "object" || typeof p.id !== "string" || p.id === PH.id) continue;
    /* một người tải lại trang: bản ghi cũ còn nằm đó một lúc, lấy bản của lần mở mới nhất */
    let i = L.findIndex((x) => x.p.id === p.id);
    if (i < 0) L.push({ peer: q.peer, p });
    else if ((p.v0 || 0) > (L[i].p.v0 || 0)) L[i] = { peer: q.peer, p };
  }
  return L;
};
PH.noi = () => !!(PH.r && PH.r.connected());
/* ---------- đóng gói dữ liệu ---------- */
/* danh sách mã: số tăng dần liền nhau gộp thành đoạn, "12-19,25" */
function phMa(I) {
  let L = [...new Set(I)].filter((v) => Number.isInteger(v)).sort((a, b) => a - b),
    o = [];
  for (let i = 0; i < L.length; i++) {
    let j = i;
    while (j + 1 < L.length && L[j + 1] === L[j] + 1) j++;
    o.push(j > i ? `${L[i]}-${L[j]}` : `${L[i]}`);
    i = j;
  }
  return o.join();
}
function phGiai(s) {
  let o = [];
  if (typeof s !== "string") return o;
  for (let q of s.split(",")) {
    let [a, b] = q.split("-").map(Number);
    if (!Number.isInteger(a)) continue;
    b = Number.isInteger(b) ? Math.min(b, a + 4000) : a;
    for (let i = a; i <= b && o.length < 4000; i++) o.push(i);
  }
  return o;
}
var phSo = (v) => (typeof v === "number" ? Math.round(v * 100) / 100 : v);
var phDo = new TextEncoder();
var phDai = (o) => phDo.encode(JSON.stringify(o)).length;
var ph64 = (u) => {
  let s = "";
  for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
  return btoa(s);
};
var phTu64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
/* đồ thị dữ liệu (vòng tham chiếu, Map, Set, mảng số, NaN…) thành chuỗi JSON rồi nén. Số ghi đủ chữ số nên mở ra giống hệt */
const PH_MANG = { Uint8Array, Int8Array, Uint16Array, Int16Array, Uint32Array, Int32Array, Float32Array, Float64Array };
/* bảng đường (dist, dir) chiếm hơn chín phần mười bản chụp. dist của một ô = dist của ô mà dir chỉ tới + giá bước, nên chỉ cất dir và phần lệch so với giá bước thường:
 * hai mảng này gần như toàn số 0, nén còn khoảng một phần mười. Mở ra đúng từng số như cũ; bảng nào không ghép lại được thì trả null và cất thô */
var phLaBang = (o) => o.dist instanceof Uint16Array && o.dir instanceof Int8Array && o.w > 0 && o.dist.length === o.dir.length;
function phBang(dist, dir, w) {
  let n = dist.length,
    A = new Uint8Array(n * 3);
  for (let i = 0; i < n; i++) {
    let d = dir[i];
    if (d < -1 || d > 7) return null;
    A[i] = d === (i >= w ? dir[i - w] : -1) ? 0 : d + 2;
    let r;
    if (d < 0) r = 65535 - dist[i];
    else {
      let c = i + am[d] * w + om[d],
        x = (i % w) + om[d];
      if (c < 0 || c >= n || x < 0 || x >= w || dist[c] >= dist[i]) return null;
      r = (dist[i] - dist[c] - (d < 4 ? 10 : 14)) & 65535;
    }
    A[n + i] = r & 255;
    A[n * 2 + i] = r >> 8;
  }
  return A;
}
function phMoBang(A, w) {
  let n = A.length / 3,
    dir = new Int8Array(n),
    dist = new Uint16Array(n),
    da = new Uint8Array(n),
    S = [];
  for (let i = 0; i < n; i++) dir[i] = A[i] ? A[i] - 2 : i >= w ? dir[i - w] : -1;
  for (let i = 0; i < n; i++) {
    let c = i;
    while (!da[c]) {
      if (dir[c] < 0) {
        dist[c] = 65535 - (A[n + c] | (A[n * 2 + c] << 8));
        da[c] = 1;
        break;
      }
      S.push(c);
      c += am[dir[c]] * w + om[dir[c]];
    }
    while (S.length) {
      let q = S.pop(),
        d = dir[q];
      dist[q] = dist[q + am[d] * w + om[d]] + (d < 4 ? 10 : 14) + (A[n + q] | (A[n * 2 + q] << 8));
      da[q] = 1;
    }
  }
  return [dist, dir];
}
/* đóng gói cả một đồ thị đối tượng (có vòng, có Map, Set, mảng số). Gói: 4 byte độ dài phần chữ, phần chữ JSON, rồi các mảng số nối nhau; tất cả nén gzip */
async function phGoi(v) {
  let memo = new Map(),
    N = [],
    B = [],
    dai = 0,
    kho = (u) => {
      B.push(u);
      dai += u.length;
      return [dai - u.length, u.length];
    },
    put = (o) => {
      if (typeof o === "number") return Number.isFinite(o) && !Object.is(o, -0) ? o : { n: Object.is(o, -0) ? "-0" : String(o) };
      if (o === void 0) return { u: 1 };
      if (o === null || typeof o !== "object") return o;
      let i = memo.get(o);
      if (i !== void 0) return { r: i };
      i = N.length;
      memo.set(o, i);
      N.push(0);
      let q;
      if (ArrayBuffer.isView(o)) q = ["t", o.constructor.name, ...kho(new Uint8Array(o.buffer, o.byteOffset, o.byteLength).slice())];
      else if (Array.isArray(o)) {
        q = ["a"];
        for (let k = 0; k < o.length; k++) q.push(put(o[k]));
      } else if (o instanceof Map) {
        q = ["m"];
        for (let [k, w] of o) q.push(put(k), put(w));
      } else if (o instanceof Set) {
        q = ["s"];
        for (let w of o) q.push(put(w));
      } else {
        q = ["o"];
        /* hai mảng của một bảng đường luôn đi cùng nhau; mảng đã gặp ở chỗ khác thì cất như thường để vẫn là một mảng chung */
        let A = phLaBang(o) && !memo.has(o.dist) && !memo.has(o.dir) ? phBang(o.dist, o.dir, o.w) : null;
        if (A) {
          let a = N.length;
          memo.set(o.dist, a);
          memo.set(o.dir, a + 1);
          N.push(["b", ...kho(A), o.w], ["c", a]);
        }
        for (let k of Object.keys(o)) q.push(k, put(o[k]));
      }
      N[i] = q;
      return { r: i };
    },
    g = put(v),
    J = new TextEncoder().encode(JSON.stringify([g, N])),
    b = new Blob([new Uint32Array([J.length]), J, ...B]).stream().pipeThrough(new CompressionStream("gzip"));
  return new Uint8Array(await new Response(b).arrayBuffer());
}
async function phMoGoi(u) {
  let U = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),
    nj = new Uint32Array(U, 0, 1)[0],
    [g, N] = JSON.parse(new TextDecoder().decode(new Uint8Array(U, 4, nj))),
    lay = (a, n) => U.slice(4 + nj + a, 4 + nj + a + n),
    O = [];
  for (let q of N) {
    let o;
    if (q[0] === "t") o = new PH_MANG[q[1]](lay(q[2], q[3]));
    else if (q[0] === "b") {
      let [x, y] = phMoBang(new Uint8Array(lay(q[1], q[2])), q[3]);
      O.push(x, y);
      continue;
    } else if (q[0] === "c") continue;
    else o = q[0] === "a" ? [] : q[0] === "m" ? new Map() : q[0] === "s" ? new Set() : {};
    O.push(o);
  }
  let get = (v) => (v !== null && typeof v === "object" ? ("r" in v ? O[v.r] : "n" in v ? Number(v.n) : void 0) : v);
  N.forEach((q, i) => {
    let o = O[i];
    if (q[0] === "a") for (let k = 1; k < q.length; k++) o.push(get(q[k]));
    else if (q[0] === "m") for (let k = 1; k < q.length; k += 2) o.set(get(q[k]), get(q[k + 1]));
    else if (q[0] === "s") for (let k = 1; k < q.length; k++) o.add(get(q[k]));
    else if (q[0] === "o") for (let k = 1; k < q.length; k += 2) o[q[k]] = get(q[k + 1]);
  });
  return get(g);
}
/* hai máy có tính sin, cos, lũy thừa… ra cùng từng bit không. Khác nhau thì trận sẽ lệch dần: báo trước khi vào trận */
var phToan = (() => {
  let h = 0;
  return () => {
    if (h) return h;
    let F = new Float64Array(1),
      I = new Int32Array(F.buffer),
      v = 2166136261,
      f = (x) => ((F[0] = x), (v = Math.imul(v ^ I[0], 16777619)), (v = Math.imul(v ^ I[1], 16777619)));
    for (let i = 1; i < 600; i++) {
      let a = i * 0.37 + 1 / i,
        b = 700.3 / i - i * 0.011;
      for (let x of [Math.sin(a), Math.cos(a), Math.atan2(a, b), Math.exp(-a * 0.1), Math.pow(1.07, a), Math.log(a), Math.hypot(a, b), Math.sqrt(a), Math.tan(a), Math.pow(a, 0.37)]) f(x);
    }
    return (h = (v >>> 0) || 1);
  };
})();
