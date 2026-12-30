/**
 * Phòng thử: trận tự do để thử mọi quân, công trình, quái và Boss.
 * Không tốn tài nguyên, không chờ: quân và công trình hiện ngay tại chỗ bấm (công trình xây xong luôn),
 * đợt quái chỉ tới khi bấm "Gọi 1 đợt", căn cứ có thể bất tử, pháo kích / rải thảm không cần hồi.
 * Chiêu của Titan vẫn hồi đúng như trong trận (trước V42 công tắc "bỏ thời gian hồi" bật sẵn và xóa luôn hồi chiêu của T-35,
 * nên cú đấm plasma F lặp lại liên tục); ai cần xem chiêu dồn dập thì tự bật công tắc riêng.
 * Titan T-35 mỗi lúc chỉ có một, T-36 tối đa ba; Tổ Hợp SM gọi bao nhiêu tổ cũng được.
 */
var SB = null;
/* chọn bản đồ như Thử thách: cùng ô BẢN ĐỒ ở phần chuẩn bị, để Ngẫu nhiên thì bốc một bản đồ */
var sbStart = () => vaoTran(10, sbMo);
function sbMo() {
  mt.sandbox = { god: !0, nocd: !0, ttnocd: !1, freeze: !1, waves: !1 };
  mt.total = 999;
  SB = { sel: null, tab: "u", n: 1 };
  sbBuild();
  Pe(`Phòng thử trên bản đồ ${amTen(TT_BY[mt.data.tt])}: chọn một mục ở bảng bên phải rồi bấm lên bản đồ để triệu hồi. Không tốn tài nguyên, không chờ.`, !1, 8e3);
}
/* gọi đầu mỗi bước mô phỏng khi đang ở phòng thử */
function sbTick(g) {
  let o = g.sandbox;
  g.res[0] = g.res[1] = g.res[2] = 9e8;
  o.waves || (g.timeToWave > 0 && (g.timeToWave = 599));
  if (o.god) for (let b of g.bases) b.hp > 0 && (b.hp = b.max);
  if (o.nocd) {
    g.strike && (g.strike.charges = ao);
    g.carpet && !g.carpet.run && (g.carpet.charges = 1);
  }
  if (o.ttnocd)
    for (let d of g.defs) {
      let T = d.tt || d.t6;
      if (T && !T.act) for (let k in T.cd) k !== "S" && (T.cd[k] = Math.min(T.cd[k], 1));
    }
}
var SB_TABS = [
  ["u", "Quân"],
  ["b", "Công trình"],
  ["m", "Quái"],
  ["x", "Boss"],
];
function sbItems(tab) {
  if (tab === "u") return Object.keys(ee).filter((k) => !ee[k].hide || k === "tho_mo").map((k) => [k, ee[k].short || ee[k].name]);
  if (tab === "b") return Object.keys(oe).filter((k) => oe[k].enabled !== !1 && oe[k].name).map((k) => [k, oe[k].name]);
  let all = Object.keys(Nt).filter((k) => Nt[k].name && !Nt[k].static && !Nt[k].den && !Nt[k].hide);
  return tab === "x" ? all.filter((k) => Nt[k].boss).map((k) => [k, Nt[k].name]) : all.filter((k) => !Nt[k].boss).map((k) => [k, Nt[k].name + (Nt[k].special ? " ★" : "")]);
}
function sbBuild() {
  let d = xt("sbBox");
  if (!d) {
    d = document.createElement("div");
    d.id = "sbBox";
    d.className = "panel";
    xt("hud").append(d);
  }
  let o = mt.sandbox;
  d.innerHTML =
    `<div class="sb-h"><b>Phòng thử</b><button data-a="hide" title="Thu gọn">–</button></div>` +
    `<div class="sb-body"><div class="sb-tabs">${SB_TABS.map(([k, n]) => `<button data-t="${k}" class="${SB.tab === k ? "on" : ""}">${n}</button>`).join("")}</div>` +
    `<div class="sb-n">Số lượng mỗi lần bấm: ${[1, 5, 10, 50].map((n) => `<button data-n="${n}" class="${SB.n === n ? "on" : ""}">${n}</button>`).join("")}</div>` +
    `<div class="sb-list">${sbItems(SB.tab)
      .map(([k, n]) => `<button data-k="${k}" class="${SB.sel && SB.sel.type === k && SB.sel.tab === SB.tab ? "on" : ""}">${n}</button>`)
      .join("")}</div>` +
    `<div class="sb-tog">` +
    [
      ["god", "Căn cứ bất tử"],
      ["nocd", "Bỏ thời gian hồi pháo kích, rải thảm"],
      ["ttnocd", "Titan dùng chiêu liên tục, không hồi"],
      ["freeze", "Quái mới gọi đứng yên (bia tập)"],
      ["waves", "Đợt quái tự tới"],
    ]
      .map(([k, n]) => `<label><input type="checkbox" data-o="${k}" ${o[k] ? "checked" : ""}> ${n}</label>`)
      .join("") +
    `</div><div class="sb-act"><button data-a="wave">Gọi 1 đợt quái</button><button data-a="heal">Hồi đầy máu quân</button><button data-a="killm">Xoá hết quái</button><button data-a="killu">Xoá hết quân</button><button data-a="unsel">Bỏ chọn (chuột phải)</button></div>` +
    `<div class="sb-tip">${SB.sel ? "Đang chọn: <b>" + SB.sel.name + "</b>. Bấm lên bản đồ để triệu hồi." : "Chọn một mục rồi bấm lên bản đồ."}</div></div>`;
  d.classList.toggle("min", !!SB.min);
  d.onclick = (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    b.blur();
    if (b.dataset.t) SB.tab = b.dataset.t;
    else if (b.dataset.n) SB.n = +b.dataset.n;
    else if (b.dataset.k) {
      let k = b.dataset.k;
      /* tường không phải vật đặt một chấm: mở luôn công cụ vạch tường */
      if (SB.tab === "b" && oe[k].wall) return (SB.sel = null), sbBuild(), tgOn() || kc("b:" + k), n1();
      SB.sel = SB.sel && SB.sel.type === k && SB.sel.tab === SB.tab ? null : { tab: SB.tab, type: k, name: b.textContent };
      Te = null;
    } else if (b.dataset.a) sbAct(b.dataset.a);
    sbBuild();
  };
  d.onchange = (e) => {
    let k = e.target.dataset.o;
    k && (mt.sandbox[k] = e.target.checked);
    e.target.blur();
  };
}
function sbAct(a) {
  let g = mt;
  if (a === "hide") SB.min = !SB.min;
  else if (a === "unsel") SB.sel = null;
  else if (a === "wave") (g.launchWave(), Pe(`Đã gọi đợt ${g.wave}`, !1, 1800));
  else if (a === "heal") for (let d of g.defs) d.hp = d.max;
  else if (a === "killm") {
    for (let m of g.mons) m.den || (m.hp = 0);
    g.queue && (g.queue.length = 0);
  } else if (a === "killu") {
    for (let d of g.defs) d.hp = 0;
  }
}
/* bấm lên bản đồ khi đang chọn một mục */
function sbPlace(x, z) {
  let g = mt,
    s = SB.sel,
    n = s.tab === "x" ? 1 : SB.n,
    j = (r) => (g.rnd() - 0.5) * r;
  if (s.tab === "u") {
    let t = s.type;
    if (t === "sm") {
      /* nhiều tổ thì xếp thành vòng quanh chỗ bấm, mỗi tổ cách nhau 40 ô */
      n = Math.min(n, 12);
      for (let i = 0; i < n; i++) {
        let k = i ? 40 * Math.ceil(i / 6) : 0,
          a = i * 1.047;
        g.dropSquad("sm", x + Math.sin(a) * k, z + Math.cos(a) * k, 3);
      }
      return;
    }
    if (t === "titan36") {
      if (g.countUnit("titan36") >= 3) return Pe("Tối đa 3 Titan T-36", !0, 2e3);
      n = Math.min(n, 3 - g.countUnit("titan36"));
    }
    if (t === "titan") {
      if (g.defs.some((d) => d.type === "titan")) return Pe("Mỗi lúc chỉ có một Titan", !0, 2e3);
      n = 1;
    }
    let q = ee[t].squad || 1,
      spread = Math.min(60, 6 + Math.sqrt(n * q) * 4);
    for (let i = 0; i < n * q; i++) {
      let d = g.spawnDef(t, x + (i ? j(spread) : 0), z + (i ? j(spread) : 0));
      d && (d.born = g.time);
    }
    yn.ui(900, 260, 0.5, 0.12, "sine");
    return;
  }
  if (s.tab === "b") {
    let w = g.spot(s.type, Math.round(x), Math.round(z));
    if (w) return Pe(w, !0, 2e3);
    g.raise(s.type, Math.round(x), Math.round(z));
    let k = g.works[g.works.length - 1];
    k && ((k.prog = 1), (k.born = g.time));
    g.events.push({ k: "place", x, z, r: oe[s.type].r });
    return;
  }
  let bi = 0,
    bd = 1e9;
  g.bases.forEach((b, i) => {
    let d = At(b.x - x, b.z - z);
    d < bd && ((bd = d), (bi = i));
  });
  let spread = Math.min(70, 4 + Math.sqrt(n) * 5);
  for (let i = 0; i < n; i++) {
    let m = g.spawnMon(s.type, x + (i ? j(spread) : 0), z + (i ? j(spread) : 0), bi, 1, 1);
    m && g.sandbox.freeze && ((m.ttSlowK = 0), (m.ttSlowU = 1e12));
  }
}
/* hiện / ẩn bảng theo chế độ, cập nhật dòng đợt */
function sbHud() {
  let d = xt("sbBox");
  if (!mt || !mt.sandbox) {
    d && (d.hidden = !0);
    SB = null;
    return;
  }
  if (!d || !SB) return;
  d.hidden = !1;
  xt("wt").textContent = `Phòng thử · đã gọi ${mt.wave} đợt`;
}
