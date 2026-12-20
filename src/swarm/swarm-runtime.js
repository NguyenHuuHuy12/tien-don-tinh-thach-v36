/**
 * Chạy bầy quái trong trận: ghi nhận trúng đòn, tiếp quản chỉ huy, kế hoạch đợt, lệnh, điều hướng, móc nối wx/Sx/Ex.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
function swHit(s, t, e, n) {
  let g = SWG[n.src.type];
  if (!g || !(t.tb >= 0 && t.tb < 3)) return;
  let S = swS(s),
    w = t.swv | 0,
    real = t.hp >= 0 ? e : e + t.hp,
    fe = S.fe[t.tb];
  if (real > 0) {
    let o = swEv(s, t.tb, w);
    o.tot += real;
    if (g === "p" || g === "v" || g === "t") {
      o.hit[g]++;
      o.dmg[g] += real;
    }
    fe[g === "t" ? "tw" : g === "a" ? "aa" : g === "p" ? "art" : "x"] = s.time;
  }
  swMark(s, t.tb, w, n.src);
  if (t.hp <= 0 && !t.swK) {
    t.swK = 1;
    n.direct || swEv(s, t.tb, w).d++;
  }
}

function swMine(s, m, kind) {
  let h = null;
  if (kind === "k") h = s.heads.get(m.owner);
  else {
    let bd = 1e9;
    for (let x of s.heads.values())
      if (x.type === "s09") {
        let d = At(x.x - m.x, x.z - m.z);
        d < bd && ((bd = d), (h = x));
      }
  }
  let tb = h ? h.tb : m.tb,
    w = h ? h.swv | 0 : m.swv | 0;
  if (!(tb >= 0 && tb < 3)) return;
  swEv(s, tb, w)[kind]++;
  swS(s).fe[tb].mine = s.time;
}

function swCast(s, t) {
  let S = swS(s);
  t.tb >= 0 && t.tb < 3 && (S.fe[t.tb].cast = s.time);
  let ow = t.tok && S.own.get(t.tok);
  ow && (ow.castN = (ow.castN || 0) + 1);
}

function swMiss(s, t) {
  let ow = t.tok && swS(s).own.get(t.tok);
  ow && (ow.missAt = s.time);
}

function swTun(s, m) {
  if (m.landed) return;
  for (let ow of swS(s).own.values()) ow.mon && ow.mon.id === m.owner && (ow.tunLost = s.time);
}

function swClus(s, q, o) {
  let M = swS(s).mk.get(q.tb * 1000 + q.w);
  if (!M) return;
  let P = { b: [], p: [], v: [], t: [], h: [], a: [] };
  for (let [id, m] of M) {
    let e = m.e;
    if (e.hp <= 0 || s.time - m.t > 3) {
      s.time - m.t > 3 && M.delete(id);
      continue;
    }
    let g = SWG[e.type];
    if (!g) continue;
    if (e.build && e.type === "sua_chua" && !(e.prog >= 1 && e.on !== !1)) continue;
    P[g].push(m);
  }
  for (let g in P) {
    let a = P[g],
      b = 0;
    for (let i of a) {
      let c = 0;
      for (let j of a) At(i.x - j.x, i.z - j.z) <= 25 && c++;
      c > b && (b = c);
    }
    b > o.mx[g] && (o.mx[g] = b);
  }
}

function swVec(o) {
  let pc = (g) => (o.hit[g] < 3 ? 0 : (100 * o.dmg[g]) / Math.max(1e-9, o.tot));
  return [o.mx.b, o.mx.p, o.mx.v, o.mx.t, o.mx.h, pc("p"), pc("v"), pc("t"), o.mx.a, o.k, o.l, o.d];
}

function swSample(S, tb, w) {
  let q = S.win.get(tb * 1000 + w);
  if (!q || q.done.length < 2) return null;
  let a = swScore(swVec(q.done[1])),
    b = swScore(swVec(q.done[0]));
  return a.map((v, k) => Math.min(v, b[k]));
}

function swSweep(s) {
  if (!s.mons.length) return;
  let R = 50,
    seen = new Set();
  for (let L of [s.defs, s.works])
    for (let e of L) {
      if (e.hp <= 0 || e.state === "board" || (L === s.works && !(e.prog >= 1))) continue;
      s.mhash.each(e.x, e.z, R, (m) => {
        if (
          m.hp <= 0 ||
          !(m.tb >= 0 && m.tb < 3) ||
          Nt[m.type].den ||
          At(m.x - e.x, m.z - e.z) >= R
        )
          return;
        let k = (m.tb * 1000 + (m.swv | 0)) * 1e6 + e.id;
        seen.has(k) || (seen.add(k), swMark(s, m.tb, m.swv | 0, e));
      });
    }
}

function swTick(s) {
  let S = swS(s);
  swSweep(s);
  for (let q of S.win.values()) {
    let o = q.open;
    if (!o) continue;
    swClus(s, q, o);
    if (s.time - o.t0 >= 12) {
      o.t1 = s.time;
      q.done.push(o);
      q.done.length > 2 && q.done.shift();
      q.open = null;
    }
  }
  swOwners(s);
}

/* ---- lập kế hoạch ngay trước khi sắp hàng đợi N+1 ---- */
function swPlan(s, t) {
  let S = swS(s),
    Q = s.queue.filter((e) => e.w === t),
    base = swBase(t, s.total),
    cap = SWD.cap,
    fronts = [[], [], []],
    own = [[], [], []];
  for (let e of Q) {
    if (SWNORM.has(e.type)) fronts[e.tb].push(e);
    else if (SWC.includes(e.type)) {
      let tok = (e.tok = ++S.tok);
      S.own.set(tok, {
        tok,
        type: e.type,
        i: SWC.indexOf(e.type),
        tb: e.tb,
        w: t,
        state: "pending",
        mon: null,
        id: 0,
        pk: t + ":" + e.tb,
        nAt: 0,
        fb: 0,
      });
      own[e.tb].push(tok);
    }
  }
  for (let tb = 0; tb < 3; tb++) {
    let toks = own[tb];
    if (!toks.length) continue;
    let pk = t + ":" + tb;
    if (S.pl.has(pk)) continue;
    let ows = toks.map((k) => S.own.get(k)),
      B = swSample(S, tb, t - 1),
      Bz = B || [0, 0, 0, 0, 0, 0],
      fs = ows.map((o) => {
        let f = swBuild(o.i, Bz, base, cap),
          sm = f.reduce((a, b) => a + b, 0);
        return Math.abs(sm - 1) > 1e-6 ? f.map((x) => x / sm) : f;
      }),
      picks = ows.map((o) => swPick(o.i, Bz)),
      evid = picks.some((p) => p[1] >= 0),
      wts = swWts(ows.length),
      slots = fronts[tb].slice().sort((a, b) => a.t - b.t),
      n = slots.length,
      mix,
      counts;
    if (evid) {
      mix = base.map((_, k) => fs.reduce((a, f, o) => a + wts[o] * f[k], 0));
      counts = swCnt(mix, n);
    } else {
      counts = Array(12).fill(0);
      for (let e of slots) counts[SWN.indexOf(e.type)]++;
      fs = ows.map(() => base.slice());
      mix = base.slice();
    }
    if (evid && n) {
      let have = Array(12).fill(0),
        rest = [];
      for (let e of slots) {
        let k = SWN.indexOf(e.type);
        have[k] < counts[k] ? have[k]++ : rest.push(e);
      }
      let ri = 0;
      for (let k = 0; k < 12; k++)
        while (have[k] < counts[k] && ri < rest.length) {
          rest[ri++].type = SWN[k];
          have[k]++;
        }
    }
    let del = swDeleg(counts, fs, wts, mix, n),
      rem = del.map((a) => a.slice());
    for (let e of slots) {
      let k = SWN.indexOf(e.type),
        o = 0,
        bo = -1;
      for (let x = 0; x < ows.length; x++)
        if (rem[x][k] > bo) {
          bo = rem[x][k];
          o = x;
        }
      if (bo > 0) rem[o][k]--;
      e.tok = ows[o].tok;
      e.sk = k;
    }
    let cuO =
      ows.find((o, x) => picks[x][1] >= 0 && SWD.P3[6 * o.i + picks[x][0]].includes(4)) || ows[0];
    for (let e of Q)
      if (e.tb === tb && e.type === "cu") {
        e.tok = cuO.tok;
        e.sk = 4;
      }
    for (let x = 0; x < ows.length; x++) {
      let o = ows[x];
      o.pk = pk;
      for (let k = 0; k < 12; k++) {
        let cn =
          del[x][k] +
          (k === 4 ? Q.filter((e) => e.tb === tb && e.type === "cu" && e.tok === o.tok).length : 0);
        if (cn > 0) {
          let id = o.tok * 16 + k,
            st =
              (picks[x][1] >= 0 &&
                SWD.OP[o.i * 6 + picks[x][0]] &&
                SWD.OP[o.i * 6 + picks[x][0]][k]) ||
              SWD.OR[o.i][k];
          S.sq.set(id, {
            id,
            tok: o.tok,
            k,
            steps: swFin(st[0]),
            seq: 1,
            n0: cn,
            fb: st[1],
            lk: 0,
          });
        }
      }
    }
    S.pl.set(pk, { w: t, tb, B, picks, evid, counts, del, owners: toks, wts, locked: !0 });
    S.log.push({
      w: t,
      tb,
      B,
      picks: picks.map((p) => p.slice()),
      evid,
      counts: counts.slice(),
      n,
      owners: ows.map((o) => o.type),
      wts,
    });
  }
  for (let k of S.win.keys()) k % 1000 < t - 4 && S.win.delete(k);
  for (let k of S.mk.keys()) k % 1000 < t - 4 && S.mk.delete(k);
}

function swFin(st) {
  let a = st.map((x) => x.slice()),
    l = a[a.length - 1];
  l[0] !== "P" && a.push(["P", null, null, null]);
  return a;
}

/* ---- lệnh ---- */
function swMk(s, r, sq) {
  let ow = swS(s).own.get(sq.tok);
  return {
    waveId: ow ? ow.w : 0,
    frontId: r.tb,
    ownerId: sq.tok,
    squadId: sq.id,
    seq: sq.seq,
    verb: sq.steps[0][0],
    targetId: 0,
    lastSeen: null,
    anchor: [r.x, r.z],
    fallback: sq.fb || null,
    stunUntil: 0,
    steps: sq.steps,
    st: 0,
    t0: s.time,
    tg: null,
    cap: 30,
    sT: 0,
  };
}

function swIssue(s, sq, steps, why) {
  sq.seq++;
  sq.steps = swFin(steps);
  sq.fb = why || sq.fb;
  for (let r of s.mons) r.sqd === sq.id && r.hp > 0 && (r.ord = swMk(s, r, sq));
}

function swOwn(s, m) {
  let S = swS(s),
    ow = m.tok && S.own.get(m.tok);
  if (ow) return ow;
  let tok = (m.tok = ++S.tok);
  ow = {
    tok,
    type: m.type,
    i: SWC.indexOf(m.type),
    tb: m.tb,
    w: m.swv | 0,
    state: "alive",
    mon: m,
    id: m.id,
    pk: "",
    nAt: 0,
    fb: 0,
  };
  S.own.set(tok, ow);
  return ow;
}

function swSq(s, ow, k) {
  let S = swS(s),
    id = ow.tok * 16 + k,
    q = S.sq.get(id);
  if (!q) {
    let st = SWD.OR[ow.i][k];
    S.sq.set(
      id,
      (q = { id, tok: ow.tok, k, steps: swFin(st[0]), seq: 1, n0: 0, fb: st[1], lk: 0 })
    );
  }
  return q;
}

function swSpawn(s, d, e) {
  d.swv = e.w || s.wave;
  if (!e.tok) return;
  let S = swS(s);
  if (SWC.includes(d.type)) {
    let ow = S.own.get(e.tok);
    ow && ((ow.mon = d), (ow.state = "alive"), (ow.id = d.id));
    d.tok = e.tok;
    return;
  }
  let sq = S.sq.get(e.tok * 16 + e.sk);
  if (!sq) return;
  d.own = e.tok;
  d.sqd = sq.id;
  d.ord = swMk(s, d, sq);
}

function swLink(s, heads) {
  for (let n of s.mons) {
    if (n.hp <= 0 || n.own || n.final || n.stunU > s.time) continue;
    let i = Nt[n.type];
    if (!Tw(i) || i.boss || n.type === "chua") continue;
    let k = SWN.indexOf(n.type);
    if (k < 0) continue;
    let r = Ew(i),
      c = null,
      l = -1e9;
    for (let u of heads) {
      let h = ls(n.x - u.x, n.z - u.z);
      if (h > u.radius) continue;
      let p = _x(u, n, r, h);
      (p > l + 1e-9 || (c && Math.abs(p - l) <= 1e-9 && u.id < c.id)) && ((l = p), (c = u));
    }
    if (!c) continue;
    let ow = swOwn(s, c),
      sq = swSq(s, ow, k);
    n.own = ow.tok;
    n.cmd = c.id;
    n.cohort = 0;
    n.sqd = sq.id;
    n.ord = swMk(s, n, sq);
  }
}

function swOwners(s) {
  let S = swS(s);
  for (let ow of S.own.values()) {
    if (ow.state === "dead") continue;
    let m = ow.mon;
    if (!m) continue;
    ow.state = m.hp <= 0 ? "dead" : m.under ? "dig" : "alive";
  }
  if (S.orph.length) {
    let keep = [];
    for (let o of S.orph) {
      if (s.time < o.at) {
        keep.push(o);
        continue;
      }
      swTake(s, o);
    }
    S.orph = keep;
  }
  let slow = s.time >= (S.slowAt || 0);
  slow && (S.slowAt = s.time + 6);
  for (let ow of S.own.values()) ow.state !== "dead" && ow.mon && swTactics(s, ow, slow);
}

function swTake(s, o) {
  let S = swS(s),
    ow = S.own.get(o.tok);
  if (!ow) return;
  let cand = [...S.own.values()].filter(
    (h) => h.tok !== o.tok && h.state === "alive" && h.mon && h.tb === ow.tb
  );
  for (let sq of S.sq.values()) {
    if (sq.tok !== o.tok) continue;
    let ms = s.mons.filter((r) => r.sqd === sq.id && r.hp > 0);
    if (!ms.length) continue;
    let cx = 0,
      cz = 0;
    for (let r of ms) ((cx += r.x), (cz += r.z));
    cx /= ms.length;
    cz /= ms.length;
    let b = null,
      bd = 1e9;
    for (let h of cand) {
      let d = ls(cx - h.mon.x, cz - h.mon.z),
        R = h.mon.radius || s.mon[h.type].command;
      d <= R && d < bd && ((bd = d), (b = h));
    }
    if (!b) continue;
    let nq = swSq(s, b, sq.k),
      st = SWD.OR[b.i][sq.k];
    for (let r of ms) {
      r.own = b.tok;
      r.cmd = b.mon.id;
      r.sqd = nq.id;
      nq.seq++;
      nq.steps = swFin(st[0]);
      r.ord = swMk(s, r, nq);
      r.ord.seq = nq.seq;
    }
    S.log.push({ k: "takeover", from: o.tok, to: b.tok, sq: sq.k, n: ms.length, t: s.time });
  }
}

function swDeath(s, t) {
  let S = swS(s),
    ow = t.tok && S.own.get(t.tok);
  ow && ((ow.state = "dead"), (ow.mon = null));
  let n = 0,
    r = s.mon[t.type].command;
  for (let i of s.mons) {
    if (i.hp <= 0 || !ow || i.own !== ow.tok) continue;
    t.type === "s04" && ls(i.x - t.x, i.z - t.z) <= r && (i.auraEnd = 0);
    i.cmd = 0;
    if (i.ord && i.ord.stunUntil > s.time) continue;
    i.ord && (i.ord.stunUntil = s.time + 2);
    i.stunU > s.time + 2 || (i.stunU = s.time + 2);
    i.atk = 0;
    i.leap = null;
    i.tu = null;
    i.attacking = !1;
    n++;
  }
  ow && n && S.orph.push({ tok: ow.tok, at: s.time + 2 });
  s.heads.delete(t.id);
  n && s.events.push({ k: "cmdlost", x: t.x, z: t.z, r, n });
}

/* ---- chiến thuật của chủ: sự kiện 0,5 giây, chiến thuật 6 giây ---- */
function swTactics(s, ow, slow) {
  if (ow.fb || !ow.mon) return;
  let S = swS(s),
    pl = S.pl.get(ow.pk);
  if (!pl) return;
  let ix = pl.owners.indexOf(ow.tok),
    pk = pl.picks[ix];
  if (!pk || pk[1] < 0) return;
  /* mối đe dọa khác vượt quá 15 điểm trong số liệu của chính đợt này: chỉ đổi chiến thuật trên sân (lệnh mới, seq+1), không xếp lại quân */
  if (slow && !ow.re) {
    let B2 = swSample(S, ow.tb, ow.w);
    if (B2) {
      let p2 = swPick(ow.i, B2);
      if (p2[1] >= 0 && p2[0] !== pk[0] && B2[p2[0]] > B2[pk[0]] + 15) {
        ow.re = 1;
        ow.nAt = s.time;
        let ch = 0;
        for (let sq of S.sq.values()) {
          if (sq.tok !== ow.tok) continue;
          let st = SWD.OP[ow.i * 6 + p2[0]] && SWD.OP[ow.i * 6 + p2[0]][sq.k];
          if (st) {
            swIssue(s, sq, st[0], "đổi chiến thuật: " + st[1]);
            ch++;
          }
        }
        S.log.push({
          k: "retactic",
          tok: ow.tok,
          type: ow.type,
          from: pk[0],
          to: p2[0],
          n: ch,
          t: s.time,
        });
        return;
      }
    }
  }
  let cond = SWD.FB[ow.i * 6 + pk[0]][0],
    f = S.fe[ow.tb] || {},
    go = !1;
  if (cond === "miss" && ow.type !== "s06") cond = "lost";
  if (cond === "miss") go = (ow.missAt || 0) > ow.nAt;
  else if (cond === "aa") go = s.time - (f.aa || -99) < 4;
  else if (cond === "tun") go = (ow.tunLost || 0) > 0;
  else if (slow) {
    if (cond === "hurt") go = ow.mon.hp < ow.mon.max * 0.7;
    else if (cond === "half") {
      for (let sq of S.sq.values())
        if (sq.tok === ow.tok && sq.n0 >= 4) {
          let a = 0;
          for (let r of s.mons) r.sqd === sq.id && r.hp > 0 && a++;
          a < sq.n0 * 0.5 && (go = !0);
        }
    } else {
      let K = S.K[ow.tb];
      for (let sq of S.sq.values()) {
        if (sq.tok !== ow.tok) continue;
        let cl = (sq.steps.find((x) => x[1]) || [])[1];
        if (!cl) continue;
        let any = !1;
        for (let m of K.values())
          if (m.e.hp > 0 && swIs(m.e, cl)) {
            any = !0;
            break;
          }
        let al = 0;
        for (let r of s.mons) r.sqd === sq.id && r.hp > 0 && al++;
        if (!any && al >= 3) sq.lk++;
        else sq.lk = 0;
        sq.lk >= 2 && (go = !0);
      }
    }
  }
  go && swFallback(s, ow, cond, pk);
}

function swFallback(s, ow, cond, pk) {
  let S = swS(s),
    txt = SWD.FB[ow.i * 6 + pk[0]][1];
  ow.fb = 1;
  ow.nAt = s.time;
  for (let sq of S.sq.values()) {
    if (sq.tok !== ow.tok) continue;
    let k = sq.k,
      ns;
    if (cond === "aa") ns = k === 3 || k === 11 ? [["C", null, null, null]] : null;
    else if (cond === "hurt") ns = [["C", null, null, null]];
    else if (cond === "tun") ns = k === 0 ? [["S", "sua", null, null]] : [["P", null, null, null]];
    else {
      let c0 = (sq.steps.find((x) => x[1]) || [])[1];
      ns = [["S", c0 === "tw" ? "in" : "tw", null, null]];
    }
    ns && swIssue(s, sq, ns, cond + ": " + txt);
  }
  S.log.push({ k: "fallback", tok: ow.tok, type: ow.type, cond, t: s.time });
}

/* ---- thi hành lệnh của từng con ---- */
function swSig(s, r, q, sg) {
  let S = s.swm,
    f = S.fe[r.tb] || {},
    n = s.time;
  switch (sg) {
    case "tw":
      return n - (f.tw || -99) < 3;
    case "cast":
      return n - (f.cast || -99) < 5;
    case "aa":
      return n - (f.aa || -99) < 4;
    case "mine":
      return n - (f.mine || -99) < 6;
    case "time":
      return n - q.t0 > 10;
    case "stop": {
      for (let m of S.K[r.tb].values()) {
        let e = m.e;
        if (e.hp > 0 && (swIs(e, "vh") || swIs(e, "art")) && e.state !== "move" && !e.walking)
          return !0;
      }
      return !1;
    }
    case "clump": {
      let a = [];
      for (let m of S.K[r.tb].values()) m.e.hp > 0 && swIs(m.e, "in") && a.push(m);
      for (let i of a) {
        let c = 0;
        for (let j of a) At(i.x - j.x, i.z - j.z) <= 10 && c++;
        if (c >= 3) return !0;
      }
      return !1;
    }
    default:
      return n - q.t0 > 10;
  }
}

function swTg(s, r, q, cl) {
  let K = s.swm.K[r.tb],
    n = s.time;
  if (q.tg && q.tg.hp > 0 && swIs(q.tg, cl)) return q.tg;
  if (n < q.sT) return null;
  q.sT = n + 0.5 + (r.id % 5) * 0.07;
  let b = null,
    bd = 1e9;
  for (let [id, m] of K) {
    let e = m.e;
    if (e.hp <= 0) {
      K.delete(id);
      continue;
    }
    if (!swIs(e, cl)) continue;
    let d = At(m.x - r.x, m.z - r.z);
    d < bd && ((bd = d), (b = e));
  }
  q.tg = b;
  b && (q.targetId = b.id);
  return b;
}

function swNav(s, r, o, c) {
  let q = r.ord;
  if (!q) return null;
  let S = s.swm,
    n = s.time,
    a = s.bases[r.tb],
    look = [a.x, a.z],
    ow = S.own.get(q.ownerId),
    om = ow && ow.mon && ow.state === "alive" ? ow.mon : null,
    dg = ow && ow.state === "dig";
  const adv = () => {
    q.st < q.steps.length - 1 &&
      (q.st++, (q.t0 = n), (q.tg = null), (q.targetId = 0), (q.hAt = 0), (q.t1 = 0));
  };
  for (let g = 0; g < 4; g++) {
    let sp = q.steps[q.st],
      v = sp[0];
    q.verb = v;
    if (v === "H") {
      if (swSig(s, r, q, sp[3]) || n - q.t0 > q.cap) {
        adv();
        continue;
      }
      return { wp: q.anchor, look };
    }
    if (v === "S" || v === "P" || v === "B") {
      let cl = sp[1];
      if (!cl) {
        if (v === "P" && sp[2]) {
          let dx = a.x - r.x,
            dz = a.z - r.z,
            d = ls(dx, dz) || 1;
          if (d > 70) {
            let l = sp[2] === "L" ? 1 : -1;
            return {
              wp: [
                r.x + (dx / d) * 24 - (dz / d) * 14 * l,
                r.z + (dz / d) * 24 + (dx / d) * 14 * l,
              ],
              look,
            };
          }
        }
        return null;
      }
      let tg = swTg(s, r, q, cl);
      if (tg) {
        let m = S.K[r.tb].get(tg.id),
          fresh = m && n - m.t <= 8;
        if (fresh) {
          q.lastSeen = [m.x, m.z];
          return v === "B" || ls(tg.x - r.x, tg.z - r.z) < 60
            ? { u: tg }
            : { wp: [tg.x, tg.z], look: [tg.x, tg.z] };
        }
        if (m) {
          q.lastSeen = [m.x, m.z];
          if (At(m.x - r.x, m.z - r.z) > 8) return { wp: q.lastSeen, look: q.lastSeen };
          q.tg = null;
        }
      }
      if (q.lastSeen && At(q.lastSeen[0] - r.x, q.lastSeen[1] - r.z) > 8 && n - q.t0 < 25)
        return { wp: q.lastSeen, look: q.lastSeen };
      return null;
    }
    if (v === "F" || v === "D") {
      let cl = sp[1] || "any",
        tg = swTg(s, r, q, cl),
        m = tg && S.K[r.tb].get(tg.id),
        px = m ? m.x : a.x,
        pz = m ? m.z : a.z,
        dx = px - r.x,
        dz = pz - r.z,
        d = ls(dx, dz) || 1;
      if (v === "F") {
        if (d < 40) {
          adv();
          continue;
        }
        let sd = sp[2] === "*" || !sp[2] ? (r.id & 1 ? "L" : "R") : sp[2],
          l = sd === "L" ? 1 : -1,
          wp = [px - (dz / d) * 36 * l - (dx / d) * 6, pz + (dx / d) * 36 * l - (dz / d) * 6];
        if (At(wp[0] - r.x, wp[1] - r.z) < 8) {
          adv();
          continue;
        }
        return { wp, look: [px, pz] };
      }
      let rg = 40;
      if (tg) {
        let u = ee[tg.type] || oe[tg.type];
        rg = Math.max(36, ((u && u.range) || 50) + 12);
      }
      if (d > rg + 4) return { wp: [px - (dx / d) * rg, pz - (dz / d) * rg], look: [px, pz] };
      q.t1 || (q.t1 = n);
      if (n - q.t1 > 8) {
        adv();
        continue;
      }
      return { wp: [r.x, r.z], look: [px, pz] };
    }
    if (v === "W" || v === "C" || v === "M") {
      if (dg) return { wp: [r.x, r.z], look };
      if (!om) return null;
      let f = v === "C" ? om.r + 12 : v === "W" ? -(om.r + 6) : -(om.r + 14),
        yy = om.yaw || 0,
        lat = (((r.id * 37) % 17) - 8) * 1.5;
      return {
        wp: [
          om.x + Math.sin(yy) * f + Math.cos(yy) * lat,
          om.z + Math.cos(yy) * f - Math.sin(yy) * lat,
        ],
        look,
      };
    }
    if (v === "E") {
      if (n >= q.sT) {
        q.sT = n + 0.8;
        let b = null,
          bf = 2;
        s.mhash.each(r.x, r.z, 60, (m) => {
          if (m === r || m.hp <= 0 || m.own !== r.own || m.type === "te" || m.type === "me") return;
          let f = m.hp / m.max;
          f < bf && ((bf = f), (b = m));
        });
        q.al = b;
      }
      let al = q.al && q.al.hp > 0 ? q.al : om;
      if (!al) return dg ? { wp: [r.x, r.z], look } : null;
      return { wp: [al.x, al.z], look };
    }
    return null;
  }
  return null;
}

if (typeof window < "u")
  window.__sw = {
    score: swScore,
    pick: swPick,
    build: swBuild,
    cnt: swCnt,
    base: swBase,
    wts: swWts,
    quota: swQuota,
    deleg: swDeleg,
    data: SWD,
    state: (s) => swS(s),
    is: swIs,
    vec: swVec,
    sample: swSample,
    ev: swEv,
    mark: swMark,
    nav: swNav,
    tick: swTick,
    N: { SWN, SWC },
  };

/* ===== hết bầy đàn ===== */
function wx(s, t) {
  if (((s.cmdT -= t), s.cmdT > 0)) return;
  s.cmdT = 0.5;
  swTick(s);
  let e = [];
  for (let n of s.mons) n.hp > 0 && to[n.type] && !n.under && e.push(n);
  if (!(!e.length && !s.heads.size)) {
    s.heads = new Map(e.map((n) => [n.id, n]));
    for (let n of e) ((n.radius = s.mon[n.type].command), (n.count = to[n.type].plan.map(() => 0)));
    for (let n of s.mons)
      if (n.cmd) {
        let i = s.heads.get(n.cmd);
        i ? i.count[n.cohort]++ : s.mons.some((r) => r.id === n.cmd) || (n.cmd = 0);
      }
    for (let n of e)
      (!n.intent || s.time >= n.intentAt || (n.intent.ref && !(n.intent.ref.hp > 0))) && kw(s, n);
    e.length && swLink(s, e);
  }
}
function Sx(s, t, e, n) {
  let i = s.heads.get(t.cmd);
  if (!i || i.hp <= 0 || !i.intent) return null;
  let r = to[i.type].plan[t.cohort][0];
  (i.hp < i.max * 0.3 && (r === "press" || r.startsWith("flank")) && (r = "screen"),
    r.startsWith("flank") && i.noFlank > s.time && (r = "press"));
  let o = n && ls(n.x - t.x, n.z - t.z) - n.r - t.r < (r === "screen" || r === "reserve" ? 16 : 30),
    a = i.focus && i.focus.until > s.time && i.focus.ref.hp > 0 ? i.focus.ref : null;
  if (r === "strike" && a) return { u: a };
  if (o || (!i.intent.ref && ls(i.intent.x - i.x, i.intent.z - i.z) < 180)) return null;
  let c = i.intent.ref && i.intent.ref.hp > 0 ? i.intent.ref : i.intent,
    l = c.x - i.x,
    u = c.z - i.z,
    h = ls(l, u) || 1,
    p = l / h,
    d = u / h,
    f = -d,
    x = p,
    g = ((t.id * 37) % 17) - 8,
    m = ls(c.x - t.x, c.z - t.z),
    y = i.radius,
    b,
    w;
  switch (r) {
    case "press":
      if (m < 45 && i.intent.ref?.hp > 0) return { u: i.intent.ref };
      ((b = c.x + f * g * 1.5), (w = c.z + x * g * 1.5));
      break;
    case "flankL":
    case "flankR": {
      if (m < 34 && i.intent.ref?.hp > 0) return { u: i.intent.ref };
      let R = (r === "flankL" ? 1 : -1) * Math.max(14, Math.min(46, m * 0.5));
      ((b = c.x + f * R - p * 8), (w = c.z + x * R - d * 8));
      break;
    }
    case "screen":
      ((b = i.x + p * (i.r + 12) + f * g * 2.2), (w = i.z + d * (i.r + 12) + x * g * 2.2));
      break;
    case "reserve":
      ((b = i.x - p * (i.r + 9) + f * g * 1.8), (w = i.z - d * (i.r + 9) + x * g * 1.8));
      break;
    case "disperse": {
      let R = t.id * 2.39996;
      ((b = c.x + Math.cos(R) * 20), (w = c.z + Math.sin(R) * 20));
      break;
    }
    default:
      (i.type === "s05" && i.sk.stun < 6) || (i.type === "s06" && i.sk.hook < 6)
        ? ((b = i.x + p * (i.r + 8) + f * g * 1.6), (w = i.z + d * (i.r + 8) + x * g * 1.6))
        : ((b = c.x + f * g * 1.5), (w = c.z + x * g * 1.5));
  }
  let k = b - i.x,
    _ = w - i.z,
    v = ls(k, _);
  return (
    v > y * 0.85 && ((b = i.x + (k / v) * y * 0.85), (w = i.z + (_ / v) * y * 0.85)),
    { wp: [b, w], look: [c.x, c.z], role: r }
  );
}
function Ex(s, t) {
  swDeath(s, t);
}
