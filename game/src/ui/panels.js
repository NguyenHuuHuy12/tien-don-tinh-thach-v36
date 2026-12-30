/**
 * Dựng phần tử DOM và bảng nâng cấp (Vy).
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Hi = (s) => document.getElementById(s);
var dn = (s, t, e) => {
  let n = document.createElement(s);
  return (t && (n.className = t), e !== void 0 && (n.textContent = e), n);
};
var iE = ["#cdd8f5", "#ff86b4", "#6affb0"];
var Zh = (s) =>
  s
    .map((t, e) => (t ? `<span style="color:${iE[e]}">${t} ${co[e].split(" ").pop()}</span>` : ""))
    .filter(Boolean)
    .join(" · ");
var Gm = (s) => String(+s.toFixed(2)).replace(".", ",");
var sE = [
  ["army", "Toàn quân & hậu cần"],
  ["boss", "Khắc chế Boss"],
  ["unit", "Chuyên môn"],
];
var Vm = { b01: ["N01", "N02"], b02: ["N03", "N04"], b03: ["N05", "N04"], b04: ["N06", "N04"] };
var Hy = { s09: ["N08"], s07: ["N09", "N11"], s05: ["N10"] };
var rE = {
  N01: ["xe_tang", "phao"],
  N02: ["xe_tang"],
  N03: ["*"],
  N04: ["phao", "ten_lua"],
  N05: ["phao_thu", "xe_tang", "phao", "ten_lua", "phong_khong", "phun_lua", "cong_thanh"],
  N06: ["phao", "sieu_phao"],
  N07: ["xe_tang"],
  N08: ["phong_khong"],
  N09: ["*"],
  N10: ["*"],
  N11: ["xa_thu", "ban_tia", "ong_phong", "cong_binh"],
};
var oE = {
  N03: "Ảnh phản chiếu lộ lõi khi ở gần Xạ Thủ hoặc Trạm Quan Sát.",
  N09: "Báo sớm khi có Thợ Sửa hoặc Trạm Quan Sát ở gần.",
};
/* đề tài chuyên môn mang mã của quân được lợi; riêng đề tài thứ hai của Xe Tăng có mã riêng */
var labOf = (s) => (s === "giap_tang" ? "xe_tang" : s);
var Gy = (s) => ((s = labOf(s)), ee[s] || oe[s]).short;
var aE = {
  W01: ["radar", "quan_sat"],
  W02: ["mai_che"],
  W03: ["mai_che"],
  W04: [],
  W05: ["cach_ly"],
  W06: ["thu_loi"],
  W07: ["tan_nhiet"],
  W08: ["loc_khi"],
};
var cE = {
  W01: "rgba(120,110,200,.22)",
  W02: "rgba(110,200,40,.14)",
  W03: "rgba(40,80,160,.20)",
  W04: "rgba(160,100,50,.20)",
  W05: "rgba(40,190,220,.13)",
  W06: "rgba(70,50,130,.24)",
  W07: "rgba(255,110,20,.13)",
  W08: "rgba(130,170,30,.14)",
};
function Vy({ getGame: s, toast: t, sfx: e, isTut: n, portrait: i }) {
  let r = "army",
    o = [],
    a = null,
    c = 0,
    l = 0,
    u = !1,
    h = null,
    p = Hi("lab"),
    d = Hi("mod"),
    f = Hi("wx"),
    x = Hi("wxTint"),
    g = Hi("boss"),
    m = Hi("labPause");
  function y(N) {
    let X = dn("div", "lc"),
      J = dn("div", "lh"),
      P = dn("b"),
      L = dn("span", "lv"),
      T = dn("span", "tag", "gợi ý");
    J.append(P, T, L);
    let z = dn("p"),
      C = dn("div", "meta"),
      H = dn("div", "prog"),
      G = dn("u"),
      U = dn("button"),
      st = dn("div", "who");
    return (
      (st.hidden = !0),
      H.append(G),
      X.append(st, J, z, C, H, U),
      N.append(X),
      { c: X, who: st, name: P, lv: L, tag: T, desc: z, meta: C, prog: H, bar: G, btn: U }
    );
  }
  function b(N, X, J) {
    ((N.hidden = !1),
      (N.className =
        "who" + (X.length > 2 ? " many" : X.length === 1 && X[0] !== "*" ? " one" : "")));
    for (let P of X) {
      let L = dn("span");
      for (let T of P === "*" ? ["xa_thu", "xe_tang", "phao"] : [P]) {
        let z = dn("img");
        ((z.src = i(T)), (z.alt = ""), L.append(z));
      }
      (L.append(dn("em", "", P === "*" ? "Toàn quân" : Gy(P))), N.append(L));
    }
    J && N.append(dn("small", "", J));
  }
  function w(N, X, J) {
    N["_" + X] !== J && ((N["_" + X] = J), (N[X] = J));
  }
  function k(N, X) {
    (w(N.name, "textContent", X.name),
      w(N.lv, "textContent", X.lv),
      w(N.desc, "innerHTML", X.desc),
      w(N.meta, "innerHTML", X.meta),
      (N.tag.hidden = !X.tag),
      (N.prog.hidden = X.progress === void 0),
      X.progress !== void 0 && (N.bar.style.width = Math.round(X.progress * 100) + "%"),
      w(N.btn, "textContent", X.action),
      (N.btn.disabled = !!X.disabled),
      N.c.classList.toggle("done", !!X.done));
  }
  function _() {
    let N = Hi("labList");
    ((N.textContent = ""), (o = []));
    for (let J of Hi("labTabs").children) J.classList.toggle("on", J.dataset.p === r);
    let X = (J, P, L, T) => {
      let z = y(N);
      (L && b(z.who, L, T),
        (z.btn.onclick = () => {
          let C = P();
          (C && t(C, !0, 2500), R());
        }),
        o.push([z, J]));
    };
    if (r === "army") {
      for (let J of Object.keys(zs))
        X(
          () => {
            let P = s(),
              L = P.upgradeInfo(J),
              T = L.level >= L.max,
              z = Math.min(L.max, L.level + 1),
              C = wf[J];
            return {
              name: `${L.name} toàn quân`,
              lv: `cấp ${L.level}/${L.max}`,
              done: T,
              desc: T
                ? `Đang ở ×${Gm(C[L.level])} so với gốc`
                : `Hệ số <b>×${Gm(C[L.level])}</b> → <b>×${Gm(C[z])}</b> cho cả bộ binh lẫn cơ giới`,
              meta: T
                ? ""
                : `${Zh(L.cost)}${hc[z] ? ` · ${hc[z]} giây` : " · xong ngay"}${cc[z] > 1 ? ` · bậc ${oo[cc[z]]}` : ""}`,
              progress: P.job?.kind === J ? P.job.t / P.job.dur : void 0,
              action: T ? "Đã tối đa" : L.why || "Nâng cấp",
              disabled: !!L.why,
            };
          },
          () => s().upgrade(J)
        );
      for (let J of Object.keys(lc))
        X(
          () => {
            let P = s().logiInfo(J),
              L = P.level >= P.max;
            return {
              name: P.name,
              lv: P.max > 1 ? `cấp ${P.level}/${P.max}` : L ? "đã lắp" : "",
              desc: P.desc,
              done: L,
              meta: L ? "" : `${Zh(P.cost)} · bậc ${oo[P.tier]}`,
              action: L ? "Đã có" : P.why || "Mua",
              disabled: !!P.why,
            };
          },
          () => s().logistics(J)
        );
    } else
      for (let J of Ef.filter((P) => P.tab === r))
        X(
          () => {
            let P = s(),
              L = P.researchInfo(J.id),
              T = L.level >= L.max,
              z = P.lab.find((C) => C.id === J.id);
            return {
              name: L.name,
              lv: L.max > 1 ? `bậc ${L.level}/${L.max}` : T ? "đã xong" : "",
              desc: L.desc,
              done: T,
              tag: !T && v().has(J.id),
              meta: T ? "" : `${Zh(L.cost)} · ${L.time} giây · cần bậc ${oo[L.tier]}`,
              progress: L.queued ? L.progress : void 0,
              action: T
                ? "Đã nghiên cứu"
                : L.queued
                  ? `${L.running ? "Đang làm" : "Đang chờ"} · bấm để hủy (hoàn ${z.t / z.dur < 0.5 ? 80 : 40}%)`
                  : L.why || "Nghiên cứu",
              disabled: T || (!L.queued && !!L.why),
            };
          },
          () => {
            let P = s();
            return P.lab.some((L) => L.id === J.id) ? P.cancelResearch(J.id) : P.research(J.id);
          },
          J.tab === "unit" ? [labOf(J.id)] : rE[J.id],
          oE[J.id]
        );
    N.scrollTop = 0;
  }
  function v() {
    let N = s(),
      X = new Set(),
      J = N.weather;
    for (let T of [J.now?.id, ...J.queue.map((z) => z.id), ...(J.history || []).slice(-2)])
      T && X.add("E" + T.slice(1));
    let P = Math.floor(N.wave / 5),
      L = Gh[P];
    L && (P + 1) * 5 - N.wave <= 3 && Vm[L].forEach((T) => X.add(T));
    for (let T of N.mons)
      (Vm[T.type] && Vm[T.type].forEach((z) => X.add(z)),
        Hy[T.type] && Hy[T.type].forEach((z) => X.add(z)));
    return X;
  }
  function R() {
    if (p.hidden) return;
    let N = s();
    for (let [L, T] of o) k(L, T());
    let X = [];
    (r === "army" &&
      !N.ready("nha_may") &&
      X.push("Xây <b>Nhà Máy Quân Sự</b> (thẻ Công trình) để mua được các mục này."),
      r !== "army" &&
        !N.ready("vien_cong_nghe") &&
        X.push("Xây <b>Viện Nghiên Cứu Công Nghệ</b> (thẻ Bảo hộ) để nghiên cứu."));
    let J = N.lab.map(
        (L, T) => `${ro[L.id].name} ${T < so ? Math.ceil(L.dur - L.t) + "s" : "(chờ)"}`
      ),
      P = `${X.join(" ")} Tài nguyên: ${Zh(N.res.map(Math.floor)) || "0"} · Bậc công nghệ <b>${oo[N.tier]}</b> (hạ Boss đợt 5, 10, 15 để lên bậc)${r === "army" ? "" : ` · Hàng nghiên cứu ${N.lab.length}/${so + Sf}${J.length ? ": " + J.join(", ") : ""}`}`;
    w(Hi("labHead"), "innerHTML", P);
  }
  for (let [N, X] of sE) {
    let J = dn("button", "", X);
    ((J.dataset.p = N),
      (J.onclick = () => {
        ((r = N), _(), R(), J.blur());
      }),
      Hi("labTabs").append(J));
  }
  function S(N) {
    if (n()) {
      t("Bảng nghiên cứu mở trong trận thật. Sân tập chưa dạy phần này.", !1, 3e3);
      return;
    }
    (tyClose(), M(), (r = N || r), (p.hidden = !1), _(), R());
  }
  let E = () => {
    p.hidden = !0;
  };
  ((Hi("labClose").onclick = E),
    p.addEventListener("pointerdown", (N) => {
      N.target === p && E();
    }));
  function V(N) {
    (tyClose(), (a = N.id), (d.hidden = !1), et());
  }
  let M = () => {
    ((a = null), (d.hidden = !0));
  };
  function et() {
    let N = s(),
      X = N.works.find((P) => P.id === a);
    if (!X) return M();
    ((d.textContent = ""),
      d.append(dn("b", "", `Gắn mô-đun: ${oe[X.type].name} (${X.mods?.length || 0}/2)`)),
      d.append(dn("small", "", "Trạm mang thêm khả năng che chở của công trình bảo hộ.")));
    for (let [P, L] of Object.entries(oe)) {
      if (!L.shield) continue;
      let T = dn("button"),
        z = X.mods?.includes(P);
      ((T.innerHTML = `${L.short}<small>${z ? "đã gắn" : Zh(giaCT(P, N)) + " · che " + Mf[P] + " ô"}</small>`),
        (T.disabled = z || (X.mods?.length || 0) >= 2 || !N.afford(giaCT(P, N)) || X.prog < 1),
        (T.onclick = () => {
          let C = N.addModule(X.id, P);
          (C ? t(C, !0, 2500) : e.ui(600, 900, 0.2, 0.12), et());
        }),
        d.append(T));
    }
    let J = dn("button", "x", "Đóng");
    ((J.onclick = M), d.append(J));
  }
  f.onclick = () => {
    let N = s().weather.now;
    if ((f.blur(), !N)) return;
    let X = ks[N.id];
    t(`${X.name}: ${X.tip}`, !1, 6e3);
  };
  function Y() {
    let N = s(),
      X = N.weather.now,
      J = X && X.phase !== "recover";
    if (((f.hidden = !J), J)) {
      let z = ks[X.id];
      ((f.textContent = `${z.icon} ${z.name} · ${X.phase === "warn" ? "tới sau" : "còn"} ${Math.max(0, Math.ceil(X.t))}s`),
        (f.style.borderColor = z.color),
        f.classList.toggle("warn", X.phase === "warn"));
    }
    let P = X?.phase === "active" ? cE[X.id] : "transparent";
    x._bg !== P && ((x._bg = P), (x.style.backgroundColor = P));
    let L = N.mons.filter((z) => z.hp > 0 && (Nt[z.type].boss || Nt[z.type].titan)).slice(0, 3);
    for (g.hidden = !L.length; g.children.length > L.length;) g.lastChild.remove();
    L.forEach((z, C) => {
      let H = g.children[C];
      (H ||
        ((H = dn("div")),
        H.append(dn("span"), dn("i")),
        H.lastChild.append(dn("u"), dn("s")),
        g.append(H)),
        w(
          H.firstChild,
          "textContent",
          `${Nt[z.type].name} · ${Math.ceil(z.hp / 1e3)}k/${Math.round(z.max / 1e3)}k${z.reflect > 0 ? " · ĐANG PHẢN CHIẾU" : ""}${N.canSee(z) ? "" : " · ngoài tầm nhìn"}`
        ),
        (H.lastChild.firstChild.style.width = Math.max(0, (z.hp / z.max) * 100) + "%"),
        (H.lastChild.lastChild.style.width =
          (z.shield > 0 ? (z.shield / z.shieldMax) * 100 : 0) + "%"));
    });
    let T = L.length ? Math.max(76, g.offsetTop + g.offsetHeight + 8) + "px" : "";
    if ((Hi("toast").style.top !== T && (Hi("toast").style.top = T), !d.hidden)) {
      let z = N.works.find((C) => C.id === a);
      z
        ? d.querySelectorAll("button:not(.x)").forEach((C, H) => {
            let G = Object.keys(oe).filter((U) => oe[U].shield)[H];
            C.disabled =
              z.mods?.includes(G) ||
              (z.mods?.length || 0) >= 2 ||
              !N.afford(giaCT(G, N)) ||
              z.prog < 1;
          })
        : M();
    }
    R();
  }
  function j(N) {
    let X = s();
    switch (N.k) {
      case "boss":
        (t(`BOSS: ${N.name} đã xuất hiện! Để ý vòng cảnh báo dưới chân và né đòn.`, !0, 6e3),
          e.horn());
        break;
      case "bossdown":
        t(
          `Đã hạ ${N.name}! Thưởng ${N.reward.join(" · ")} tài nguyên. Công nghệ bậc ${oo[N.tier]} đã mở.${N.rest ? ` Quái còn lại trên bản đồ tan biến, nghỉ ${N.rest / 60} phút trước đợt ${N.next}.` : ""}`,
          !1,
          1e4
        );
        break;
      case "skill":
        (Nt[N.type].boss || Nt[N.type].titan) &&
          X.time - c > 3 &&
          ((c = X.time), t(`${Nt[N.type].name}: ${N.name}!`, !0, 2500));
        break;
      case "weak":
        t(N.name, !1, 4e3);
        break;
      case "weather":
        N.phase === "warn"
          ? (t(
              `${ks[N.id].icon} ${N.name} sẽ tới sau ${Math.round(N.warn)} giây. ${N.tip}`,
              !0,
              5e3
            ),
            e.ui(520, 390, 0.5, 0.13, "triangle"))
          : N.phase === "end" && t(`${N.name} đã tan.`, !1, 2500);
        break;
      case "researched":
        t(
          `Nghiên cứu xong: ${ro[N.id].tab === "unit" ? Gy(N.id) + " · " : ""}${N.name}${ro[N.id].max > 1 ? ` (bậc ${oo[N.level]})` : ""}.`,
          !1,
          4e3
        );
        break;
      case "upgrade": {
        let J = zs[N.kind]
          ? `${zs[N.kind].name} toàn quân lên cấp ${N.level}`
          : lc[N.kind]
            ? `${lc[N.kind].name}: xong`
            : Mr[N.kind]
              ? `${Mr[N.kind].name}: đã mở`
              : "";
        J && t(J + ".", !1, 2800);
        break;
      }
      case "cmdlost":
        X.time - l > 8 &&
          N.n > 2 &&
          ((l = X.time), t(`Chỉ huy quái gục: ${N.n} con quanh nó tê liệt 2 giây!`, !1, 2800));
        break;
    }
    !u &&
      N.k === "wave" &&
      N.n >= 5 &&
      ((u = !0),
      t(
        "Từ đợt này có đơn vị đặc biệt chỉ huy bầy (vòng sáng quanh nó). Hạ chỉ huy thì quái quanh nó tê liệt 2 giây.",
        !0,
        9e3
      ));
  }
  function K(N, X, J, P = X) {
    let L = s(),
      T = L.weather,
      z = (C, H, G = 0) => {
        (N.beginPath(),
          N.ellipse(C.x * X, C.z * P, Math.max(G, H * X), Math.max(G, H * P), 0, 0, Math.PI * 2));
      };
    for (let C of T.clouds) ((N.fillStyle = "rgba(170,220,50,.3)"), z(C, C.r), N.fill());
    for (let C of T.strikes)
      ((N.strokeStyle = J ? "#fff27a" : "#ffb000"), (N.lineWidth = 1.5), z(C, C.r, 2), N.stroke());
    for (let C of L.heads.values())
      (!L.needSight || C.seen) &&
        ((N.strokeStyle = "#c77bff"), (N.lineWidth = 1), z(C, C.radius, 2.5), N.stroke());
    for (let C of L.mons)
      (Nt[C.type].boss || Nt[C.type].titan) &&
        /* bố cục RTS: Boss chưa phát hiện thì không hiện; bố cục Cổ điển giữ như cũ */
        (!RU.live || L.canSee(C)) &&
        ((N.fillStyle = J ? "#fff" : "#ff30c0"),
        N.beginPath(),
        N.arc(C.x * X, C.z * P, 4, 0, Math.PI * 2),
        N.fill());
  }
  function Q(N, X) {
    let J = s().weather.now;
    if (!J || J.phase !== "active" || (J.id !== "W04" && J.id !== "W08")) return;
    let P = X / 2,
      L = 122,
      [T, z] = J.wind,
      C = Math.atan2(z, T);
    (N.save(),
      N.translate(P, L),
      N.rotate(C),
      (N.strokeStyle = N.fillStyle = "#ffe0a0"),
      (N.lineWidth = 3),
      N.beginPath(),
      N.moveTo(-20, 0),
      N.lineTo(14, 0),
      N.stroke(),
      N.beginPath(),
      N.moveTo(22, 0),
      N.lineTo(11, -7),
      N.lineTo(11, 7),
      N.closePath(),
      N.fill(),
      N.restore(),
      (N.font = "600 11px BV, sans-serif"),
      (N.textAlign = "center"),
      (N.fillStyle = "#ffe0a0"),
      N.fillText("hướng gió", P, L + 27));
  }
  function ot(N, X, J, P, L) {
    let T = s(),
      z = X.zoom,
      C = (H, G) => H > -80 && H < P + 80 && G > -80 && G < L + 80;
    for (let H of T.mons) {
      let G = Nt[H.type];
      let rankD = d22Palette[H.type]?.[2] || 0;
      if (
        !(rankD > 0.75 || G.boss || G.titan || (G.special && z > 4.5)) ||
        H.under ||
        H.hp <= 0 ||
        !T.canSee(H)
      )
        continue;
      let [U, st] = X.toScreen(H.x, X.heightAt(H.x, H.z) + (H.alt || 0) + G.h + 7, H.z);
      if (C(U, st)) {
        if (rankD > 0.75) {
          const bossD = rankD > 0.85,
            mark = bossD ? "#ffd478" : "#6bf4ff",
            rad = bossD ? 10 : 6;
          N.save();
          N.translate(U, st - 3);
          N.beginPath();
          let pts = bossD
            ? [
                [-1, -0.45],
                [-0.42, -0.08],
                [0, -0.85],
                [0.42, -0.08],
                [1, -0.45],
                [0.74, 0.44],
                [-0.74, 0.44],
              ]
            : [
                [0, -1],
                [0.82, 0],
                [0, 1],
                [-0.82, 0],
              ];
          for (let pt of pts) N.lineTo(pt[0] * rad, pt[1] * rad);
          N.closePath();
          N.lineWidth = 3;
          N.strokeStyle = "#0d1022";
          N.stroke();
          N.fillStyle = mark;
          N.fill();
          N.beginPath();
          N.arc(0, 0, 2, 0, 6.284);
          N.fillStyle = "#101327";
          N.fill();
          N.restore();
          if (bossD || z > 4.5)
            J((bossD ? "BOSS  ·  " : "") + G.name, U, st - 18, mark, bossD ? 14 : 11);
        } else
          J(
            G.name,
            U,
            st - 6,
            G.boss || G.titan ? "#ff8ad8" : "#d9a8ff",
            G.boss || G.titan ? 14 : 11
          );
      }
    }
    for (let H of T.works) {
      if (!H.mods?.length) continue;
      let [G, U] = X.toScreen(H.x, X.heightAt(H.x, H.z) + 1, H.z);
      C(G, U) &&
        z > 4.5 &&
        J("◈ " + H.mods.map((st) => oe[st].short).join(" + "), G, U + 16, "#8fe8ff", 11);
    }
    Q(N, P);
  }
  function tt() {
    (E(),
      M(),
      (f.hidden = !0),
      (g.hidden = !0),
      (Hi("toast").style.top = ""),
      (x._bg = "transparent"),
      (x.style.backgroundColor = "transparent"),
      (u = !1),
      (c = l = -99));
  }
  return {
    openLab: S,
    closeLab: E,
    openModules: V,
    closeMod: M,
    update: Y,
    event: j,
    drawMini: K,
    overlay: ot,
    reset: tt,
    get labOpen() {
      return !p.hidden;
    },
    get modOpen() {
      return !d.hidden;
    },
    get holding() {
      return !p.hidden && m.checked;
    },
  };
}
