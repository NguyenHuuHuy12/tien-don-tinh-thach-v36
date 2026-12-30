/**
 * Hai sĩ quan cầm cờ lệnh (V58): Chính Ủy (chinh_uy, lính thường, rẻ và mỏng) và Sĩ Quan SM (si_quan, trâu ngang siêu chiến binh).
 *  - Cờ lệnh: quân ta đứng trong vòng cờ bắn nhanh hơn và mạnh hơn (SQH.cap cho mọi người, SQH.ho cho tổ hộ vệ). Nhiều sĩ quan không cộng dồn, lấy mức cao nhất.
 *      Sĩ quan chết thì mất ngay trong bước mô phỏng đó. Xe, máy bay, Titan và chính các sĩ quan không được tăng. d.coK là hệ số của bước này (1 = không có cờ).
 *  - Tổ hộ vệ: sĩ quan gia nhập một tổ đội (sqVao). Từ đó d.sq của sĩ quan là số tổ, nên chọn một người là chọn cả tổ lẫn sĩ quan, ra lệnh là đi cùng nhau.
 *      Sĩ quan không chiếm chỗ của tổ và không nằm trong s.m; s.sqh là mã sĩ quan của tổ (command/squads.js dựng lại mỗi nửa giây).
 *      Tổ hộ vệ bắn con đang đe dọa sĩ quan trước (sqhGiu, gọi từ aiPick và SM), sĩ quan tụt lại khi rảnh thì tự về với tổ.
 *  - Bầy quái: chỉ huy bầy thấy sĩ quan thì giao phần lớn quân đi giết sĩ quan trước (swSiQuan trong swarm/swarm-runtime.js).
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const SQH = {
  cap: 1.15, // tốc độ bắn và sát thương của quân đứng trong vòng cờ
  ho: 1.25, // của tổ đang hộ vệ sĩ quan
  L: {
    chinh_uy: { vung: 30, max: 6, sm: 0 },
    si_quan: { vung: 40, max: 2, sm: 1 },
  },
  giu: 24, // quái tới gần sĩ quan chừng này ô thì tổ hộ vệ bắn nó trước
  xa: 14, // sĩ quan rảnh mà cách giữa tổ quá chừng này thì tự về
};
var SQH_LINH = new Set(["xa_thu", "ban_tia", "ong_phong", "cong_binh", "phao_thu"]);
var sqhLa = (d) => !!SQH.L[d.type];
/* sĩ quan loại s có tăng sức cho loại quân t không */
var sqhDuoc = (s, t) => SQH_LINH.has(t) || (SQH.L[s].sm > 0 && SM_TYPES.includes(t));
/* mỗi bước mô phỏng, trước khi quân đánh: tính lại hệ số cờ */
Ki.prototype.coStep = function (dt) {
  let Q = [];
  for (let d of this.defs) if (SQH.L[d.type] && d.hp > 0 && d.state !== "board") Q.push(d);
  if (!Q.length && !this.coCo) return;
  this.coCo = Q.length;
  for (let d of this.defs) {
    let k = 1;
    if (Q.length && !SQH.L[d.type] && d.hp > 0)
      for (let s of Q) {
        let v = SQH.L[s.type].vung;
        if (Math.abs(d.x - s.x) > v || Math.abs(d.z - s.z) > v || !sqhDuoc(s.type, d.type) || At(d.x - s.x, d.z - s.z) > v) continue;
        k = Math.max(k, s.sq && s.sq === d.sq ? SQH.ho : SQH.cap);
      }
    d.coK = k;
  }
  /* sĩ quan rảnh thì đi theo tổ của mình */
  if ((this.coAt = (this.coAt || 0) - dt) > 0) return;
  this.coAt = 0.5;
  for (let s of Q) {
    let q = s.sq && this.sqs && this.sqs.L[s.sq];
    if (!q || s.still || s.fall || s.rt || s.state === "move" || sqOut(s)) continue;
    let n = 0,
      x = 0,
      z = 0,
      di = 0;
    for (let d of this.defs) d.sq === s.sq && d !== s && d.hp > 0 && !sqOut(d) && (n++, (x += d.x), (z += d.z), d.state === "move" && di++);
    if (!n || At((x /= n) - s.x, (z /= n) - s.z) < SQH.xa || (di > n / 2 && At(x - s.x, z - s.z) < SQH.xa * 2)) continue;
    SQ_AI = 1;
    this.order(new Set([s.id]), x, z);
    SQ_AI = 0;
  }
};
/* sĩ quan của tổ mà quân d thuộc về */
Ki.prototype.sqhCua = function (d) {
  if (!d.sq || !this.coCo) return null;
  let s = this.sqs && this.sqs.L[d.sq];
  return (s && s.sqh && this.defs.find((q) => q.id === s.sqh && q.hp > 0)) || null;
};
/* con quái tổ hộ vệ phải bắn trước: đang cắn sĩ quan, rồi tới con gần sĩ quan nhất. R là tầm của quân d; null là không có con nào */
Ki.prototype.sqhGiu = function (d, R, eye, air) {
  let s = this.sqhCua(d);
  if (!s || s === d) return null;
  let b = null,
    bs = 1e9;
  this.mhash.each(s.x, s.z, SQH.giu, (m) => {
    if (!(m.hp > 0) || (!air && m.alt > 5) || !this.canSee(m)) return;
    let q = At(m.x - s.x, m.z - s.z) - m.r;
    if (q > SQH.giu || At(m.x - d.x, m.z - d.z) - m.r > R) return;
    m.tu === s && (q -= 30);
    q < bs && (!eye || this.shot(eye, m)) && ((bs = q), (b = m));
  });
  return b;
};
/* đang có, đang tới, đang chờ thả bao nhiêu sĩ quan loại t; trận chung thì đếm riêng từng người */
Ki.prototype.sqhDem = function (t) {
  let me = (u) => !this.dd || DD_CP < 0 || u.pl === DD_CP,
    n = 0;
  for (let u of this.everyUnit()) u.type === t && u.hp > 0 && !sqRain(u) && me(u) && n++;
  for (let p of this.pods) !p.done && p.kind === "unit" && !p.us && p.type === t && !sqRain(p) && me(p) && (n += khN(p));
  if (this.lg) for (let o of this.lg.q) o.paid && o.type === t && n++;
  return n;
};
Ki.prototype.sqhDay = function (t) {
  let c = SQH.L[t];
  return c && this.sqhDem(t) >= c.max ? `Tối đa ${c.max} ${ee[t].name}` : "";
};
/* vì sao sĩ quan s không vào được tổ của quân d; "" là được */
Ki.prototype.sqVaoWhy = function (s, d) {
  if (!s || !sqhLa(s) || !(s.hp > 0)) return "Chọn một sĩ quan trước";
  let q = d && this.sqGet(d);
  if (!q || sqhLa(d)) return "Bấm vào một tổ lính hoặc tổ siêu chiến binh";
  if (d.pl !== s.pl) return "Đó là quân của đồng đội";
  if (!sqhDuoc(s.type, d.type)) return `${ee[s.type].name} chỉ dẫn được tổ lính thường`;
  if (q.sqh && q.sqh !== s.id && this.defs.some((u) => u.id === q.sqh && u.hp > 0)) return "Tổ này đã có sĩ quan";
  return "";
};
/* sĩ quan trong ids vào tổ của quân số id (id = 0: rời tổ). Trả về {n, why, on} */
Ki.prototype.sqVao = function (ids, id) {
  let I = ids instanceof Set ? ids : new Set(ids),
    S = this.defs.filter((d) => I.has(d.id) && sqhLa(d) && d.hp > 0),
    d = id ? this.defs.find((u) => u.id === id && u.hp > 0) : null,
    n = 0,
    why = S.length ? "" : "Chọn một sĩ quan trước";
  for (let s of S) {
    if (!id) {
      let q = this.sqs && this.sqs.L[s.sq];
      q && q.sqh === s.id && (q.sqh = 0);
      s.sq && ((s.sq = 0), n++, this.rtsDrop(new Set([s.id])));
      continue;
    }
    let w = this.sqVaoWhy(s, d);
    if (w) {
      why = w;
      continue;
    }
    let c = this.sqs.L[s.sq];
    c && c.sqh === s.id && (c.sqh = 0);
    let q = this.sqGet(d);
    q.sqh = s.id;
    s.sq = q.id;
    /* nhận luôn lệnh, quân đoàn, công tắc của tổ rồi tới chỗ tổ */
    this.sqAdopt([s], d);
    n++;
    this.events.push({ k: "sqvao", x: s.x, z: s.z, id: s.id, t: d.type });
    break;
  }
  return { n, why, on: id ? 1 : 0 };
};
