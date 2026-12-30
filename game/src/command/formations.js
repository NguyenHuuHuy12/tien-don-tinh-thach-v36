/**
 * Đội hình: xếp chỗ đứng cho một nhóm theo hướng đi, kích thước và vai trò từng loại quân.
 * rtsLay chỉ tính hình trên giấy (tọa độ tương đối: fwd = về phía trước, lat = sang phải); rtsSlots đặt hình đó xuống bản đồ,
 * chỗ nào vướng đá, nhà, người khác hoặc nằm bên kia vách thì dời sang chỗ trống gần nhất cùng phía.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
/* bán kính một chỗ: cả Tổ Hợp SM tính là một khối */
var rtsR = (d) => (d.team && !d.team.one ? 13 : d.r);
var rtsRole = (d) => RTS_ROLE[d.type] ?? 1;
/* trả về Map: quân -> [fwd, lat] */
function rtsLay(L, fm) {
  let gap = fm === "tan" ? RTS_CFG.spread : RTS_CFG.gap,
    w = (d) => rtsR(d) * 2 + gap,
    P = new Map(),
    rows = [],
    /* xếp một danh sách thành các hàng rộng tối đa W */
    fill = (A, W) => {
      let row = [],
        s = 0;
      for (let d of A) {
        if (row.length && s + w(d) > W) (rows.push(row), (row = []), (s = 0));
        (row.push(d), (s += w(d)));
      }
      row.length && rows.push(row);
    },
    /* người cùng tổ đứng liền nhau */
    by = (a, b) => rtsRole(a) % 3 - rtsRole(b) % 3 || b.r - a.r || (a.type < b.type ? -1 : a.type > b.type ? 1 : 0) || (a.sq || 0) - (b.sq || 0) || a.id - b.id,
    S = L.slice().sort(by),
    area = Math.sqrt(L.reduce((s, d) => s + w(d) ** 2, 0));
  if (fm === "tron") {
    /* vòng ngoài: hàng trước và hàng giữa; bên trong: pháo, sửa chữa, phòng không */
    let out = S.filter((d) => rtsRole(d) < 2),
      inn = S.filter((d) => rtsRole(d) >= 2);
    out.length || ((out = inn), (inn = []));
    let ring = (A, R0) => {
      let C = A.reduce((s, d) => s + w(d), 0),
        R = Math.max(R0, C / us, Math.max(...A.map(rtsR)) + 2),
        a = 0;
      for (let d of A) {
        let k = (w(d) / C) * us;
        (P.set(d, [Math.cos(a + k / 2) * R, Math.sin(a + k / 2) * R]), (a += k));
      }
      return R;
    };
    let Ri = inn.length > 1 ? ring(inn, 0) + Math.max(...inn.map(rtsR)) : inn.length ? (P.set(inn[0], [0, 0]), rtsR(inn[0])) : 0;
    ring(out, Ri + Math.max(...out.map(rtsR)) + gap);
    return P;
  }
  if (fm === "doc") {
    /* xe to đi một, lính đi hai */
    let i = 0;
    for (; i < S.length; ) {
      let n = rtsR(S[i]) > 3.2 || !S[i + 1] || rtsR(S[i + 1]) > 3.2 ? 1 : 2;
      (rows.push(S.slice(i, i + n)), (i += n));
    }
  } else if (fm === "nhon") {
    /* hàng sau rộng hơn hàng trước một người */
    for (let i = 0, n = 1; i < S.length; n++) (rows.push(S.slice(i, i + n)), (i += n));
  } else if (fm === "ngang") {
    let W = Math.max(area * 2.4, w(S[0]));
    fill(S, Math.min(130, W));
  } else {
    /* hỗn hợp và phân tán: hàng trước, giữa, sau; phòng không ra hai cánh của hàng giữa */
    let W = Math.max(34, Math.min(fm === "tan" ? 190 : 120, area * 1.35)),
      wing = S.filter((d) => rtsRole(d) === 3),
      n0 = 0;
    for (let k of [0, 1, 2]) {
      k === 1 && (n0 = rows.length);
      fill(S.filter((d) => rtsRole(d) === k), W);
    }
    wing.forEach((d, i) => {
      let r = Math.min(rows.length - 1, n0 + (i >> 1));
      if (r < 0) return void rows.push([d]);
      i % 2 ? rows[r].push(d) : rows[r].unshift(d);
    });
  }
  let depth = rows.map((r) => Math.max(...r.map(rtsR)) * 2 + gap),
    y = depth.reduce((a, b) => a + b, 0) / 2;
  rows.forEach((r, i) => {
    let W = r.reduce((s, d) => s + w(d), 0),
      x = -W / 2;
    y -= depth[i] / 2;
    for (let d of r) {
      let lat = x + w(d) / 2;
      /* mũi nhọn: hai cánh lùi về sau; phân tán: so le để không thẳng hàng */
      P.set(d, [y - (fm === "nhon" ? Math.abs(lat) * 0.45 : 0) + (fm === "tan" && r.indexOf(d) % 2 ? gap * 0.5 : 0), lat]);
      x += w(d);
    }
    y -= depth[i] / 2;
  });
  return P;
}
/* trong cùng một hàng, ai đang ở bên nào thì đứng bên đó: đường đi đỡ cắt nhau. Xếp theo tổ trước, trong tổ mới tới từng người */
function rtsUncross(P, fx, fz) {
  let G = new Map();
  for (let [d, [f, l]] of P) {
    let k = rtsRole(d) + "|" + d.type + "|" + Math.round(f);
    G.has(k) || G.set(k, []);
    G.get(k).push([d, l]);
  }
  for (let A of G.values()) {
    if (A.length < 2) continue;
    let side = (d) => d.x * fz - d.z * fx,
      S = new Map();
    for (let [d] of A) {
      if (!d.sq) continue;
      let s = S.get(d.sq) || [0, 0];
      (s[0] += side(d)), s[1]++;
      S.set(d.sq, s);
    }
    let at = (d) => (d.sq ? S.get(d.sq)[0] / S.get(d.sq)[1] : side(d)),
      D = A.map((q) => q[0]).sort((a, b) => at(a) - at(b) || (a.sq || 0) - (b.sq || 0) || side(a) - side(b) || a.id - b.id),
      X = A.map((q) => q[1]).sort((a, b) => a - b);
    D.forEach((d, i) => (P.get(d)[1] = X[i]));
  }
}
/* đặt đội hình xuống đất quanh (cx, cz), mặt quay theo (fx, fz). F: loại chân -> đường đi đã tính. Trả về Map: quân -> [x, z] */
Ki.prototype.rtsSlots = function (L, cx, cz, fx, fz, fm, F) {
  let P = rtsLay(L, fm),
    M = this.map,
    used = [],
    ids = new Set(L.map((d) => d.id)),
    xa = 60 + Math.sqrt(L.length) * 14,
    out = new Map();
  rtsUncross(P, fx, fz);
  for (let q of this.defs)
    q.hp > 0 && !ids.has(q.id) && q.state !== "board" && !ee[q.type].aircraft && !ee[q.type].worker && !(q.team && L.some((d) => d.team === q.team)) && At(q.x - cx, q.z - cz) < xa &&
      (q.state === "move" ? q.slot && used.push([q.slot[0], q.slot[1], q.r]) : used.push([q.x, q.z, q.r]));
  for (let q of this.works) At(q.x - cx, q.z - cz) < xa + q.r && used.push([q.x, q.z, q.r * 0.85]);
  for (let q of this.bases) q.state !== "flying" && At(q.x - cx, q.z - cz) < xa + kn && used.push([q.x, q.z, kn * 0.9]);
  /* xe to chọn chỗ trước */
  for (let [d, [f, l]] of [...P].sort((a, b) => rtsR(b[0]) - rtsR(a[0]) || a[0].id - b[0].id)) {
    let p = F.get(d.cls);
    if (!p) continue;
    let x = cx + fx * f + fz * l,
      z = cz + fz * f - fx * l,
      R = rtsR(d),
      g = Math.max(1, R * 0.9),
      far = At(x - p.x, z - p.z),
      best = null;
    /* phân tán: ô bị vách hay công trình chiếm thì tìm ô khác vẫn còn thưa, hết chỗ thưa mới chịu đứng sát */
    for (let gap of fm === "tan" ? [RTS_CFG.spread * 0.6, 0.3] : [0.3])
    for (let y = 0; y < (gap > 1 ? 16 : 34) && !best; y++) {
      let b = y * g,
        w = y ? Math.ceil((us * b) / g) : 1,
        k = 1e18;
      for (let _ = 0; _ < w; _++) {
        let v = (_ / w) * us,
          X = x + Math.cos(v) * b,
          Z = z + Math.sin(v) * b,
          E = (X - p.x) ** 2 + (Z - p.z) ** 2;
        E >= k ||
          !M.ok(X, Z, d.cls) ||
          used.some((V) => At(X - V[0], Z - V[1]) < R + V[2] + gap) ||
          /* cùng phía với điểm đến: đường đi thật (5 đơn vị mỗi ô) không dài hơn đường chim bay quá nhiều, hoặc đi thẳng tới được */
          (M.distAt(p, X, Z) > (far + b) * 9 + 120 && !M.line(p.x, p.z, X, Z, d.cls)) ||
          ((k = E), (best = [X, Z]));
      }
    }
    best = best || [p.x, p.z];
    used.push([best[0], best[1], R]);
    out.set(d, best);
  }
  return out;
};
