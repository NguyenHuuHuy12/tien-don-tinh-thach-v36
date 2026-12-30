/* Người chơi giả cho trận chung: bấm mọi loại lệnh qua đúng cửa mà giao diện dùng (phương thức của trận, đi qua khGui), xen kẽ các việc chỉ có ở máy mình (đọc bảng, đổi camera, đổi lựa chọn). */
(() => {
  window.__bot = (seed) => {
    let s = (seed * 7919 + 17) | 0;
    const R = () => ((s = (Math.imul(s, 1664525) + 1013904223) | 0), (s >>> 0) / 4294967296),
      pick = (a) => a[Math.floor(R() * a.length)],
      C = __td.chung,
      { ee, oe, nghien, hau } = __td.bang,
      dem = (window.__dem = {}),
      quan = () => __td.game.defs.filter((d) => d.pl === C.ME && d.hp > 0 && !ee[d.type].worker),
      nhom = () => {
        const Q = quan();
        if (!Q.length) return [];
        const a = pick(Q),
          r = 20 + R() * 120;
        return Q.filter((d) => Math.hypot(d.x - a.x, d.z - a.z) < r).map((d) => d.id);
      },
      cho = (r = 160) => {
        const b = __td.game.bases[0];
        return [b.x + (R() - 0.5) * 2 * r, b.z + (R() - 0.5) * 2 * r];
      },
      THA = ["xa_thu", "xa_thu", "ong_phong", "ban_tia", "cong_binh", "phao_thu", "xe_tang", "phao", "ten_lua", "phong_khong", "phun_lua", "praetor", "inferno", "atlas", "typhon", "zephyr", "cong_thanh", "chinh_uy", "chinh_uy", "si_quan"].filter((k) => ee[k] || k === "sm"),
      XAY = Object.keys(oe).filter((k) => !oe[k].wall),
      V = {
        tha: () => __td.game.drop(pick(THA), ...cho(130)),
        vien_tro: () => {
          const g = __td.game,
            q = pick(g.dd.ten.map((_, i) => i).filter((i) => i !== C.ME && !g.dd.di[i]));
          return q === void 0 ? "" : g.vtGui(q, ...[0, 1, 2].map((r) => Math.floor(Math.max(0, g.res[r]) * R() * 0.4)));
        },
        lenh: () => {
          const g = __td.game,
            k = pick(["move", "attack", "attack", "hold", "zone", "retreat", "regroup", "patrol", "focus", "guard", "mute", "stop", "scout"]),
            [x, z] = cho(260),
            c = { k, ids: nhom(), x, z, q: R() < 0.25, src: "bot" };
          k === "zone" && (c.r = 30 + R() * 40);
          k === "patrol" && (c.pts = [cho(), cho(), cho()]);
          k === "focus" && g.mons.length && (c.tgt = { t: "m", id: pick(g.mons).id });
          k === "guard" && (c.tgt = { t: "d", id: pick(g.defs).id });
          R() < 0.2 && (c.fm = pick(["ngang", "doc", "nhon", "tron", "tan", "hop", "la"]));
          return g.issue(c);
        },
        di: () => __td.game.order(new Set(nhom()), ...cho(260)),
        doihinh: () => __td.game.rtsForm(new Set(nhom()), pick(["ngang", "doc", "nhon", "tron", "tan", "hop", "la"])),
        xay: () => __td.game.build(pick(XAY), ...cho(110)),
        tuong: () => {
          const a = cho(120);
          return __td.game.tgBuild(a[0], a[1], a[0] + (R() - 0.5) * 80, a[1] + (R() - 0.5) * 80);
        },
        thaotuong: () => __td.game.tg.length && __td.game.tgSell(new Set([pick(__td.game.tg).id])),
        nang: () => __td.game.upgrade(pick(__td.bang.nang)),
        nghien: () => __td.game.research(pick(nghien)),
        huynghien: () => R() < 0.3 && __td.game.cancelResearch(pick(nghien)),
        hau: () => __td.game.logistics(pick(hau)),
        lapti: () => __td.game.tyMake(pick(["titan", "titan36"])),
        huyti: () => R() < 0.2 && __td.game.tyCancel(0),
        phao: () => __td.game.strikeAt(...cho(300)),
        mua: () => __td.game.steelRain(...cho(200)),
        tia: () => __td.game.tiaBan(...cho(200)),
        tham: () => R() < 0.3 && __td.game.carpetAt(...cho(200)),
        dan: () => __td.game.setWarhead(new Set(nhom()), pick(["", "xuyen", "nhiet", "chum"])),
        goi: () => R() < 0.15 && __td.game.callWave(),
        dong: () => R() < 0.3 && __td.game.pack(new Set(nhom()), new Set()),
        phong: () => {
          const S = __td.game.stored.filter((q) => q.sealed);
          return S.length && __td.game.launchStored(new Set(S.slice(0, 6).map((q) => q.id)), ...cho(150));
        },
        nhom9: () => __td.game.grpSet(1 + Math.floor(R() * 9), new Set(nhom()), R() < 0.3),
        bienche: () => {
          const g = __td.game,
            n = 1 + Math.floor(R() * 9);
          return pick([() => g.rosTake(n), () => g.rosOn(n, R() < 0.7), () => g.rosSet(n, pick(["xa_thu", "xe_tang"]), 1 + Math.floor(R() * 4)), () => g.lgAdd(pick(["xa_thu", "xe_tang", "ong_phong"]), 1 + Math.floor(R() * 3), ...cho(120)), () => g.lgCancel(1 + Math.floor(R() * 6))])();
        },
        nghi: () => __td.game.fbSet(new Set(nhom())),
        vaoto: () => {
          const D = __td.game.defs.filter((d) => d.pl === C.ME && d.hp > 0),
            Q = D.filter((d) => d.type === "chinh_uy" || d.type === "si_quan");
          return Q.length && __td.game.sqVao(new Set([pick(Q).id]), R() < 0.15 ? 0 : pick(D).id);
        },
        san: () => __td.game.smSan(new Set(__td.game.defs.filter((d) => d.pl === C.ME && d.team && d.team.one).slice(0, 8).map((d) => d.id))),
        the: () => __td.game.card && __td.game.card.ask && __td.game.cardPick(pick(["khai", "vien", "huan", ""])),
        locot: () => {
          const L = __td.game.works.filter((w) => w.type === "lo_cot");
          return L.length && pick([() => __td.game.lcSend(nhom().slice(0, 6), pick(L).id), () => __td.game.lcCall(pick(L).id), () => __td.game.lcFree(pick(L).id)])();
        },
        nhalinh: () => {
          const L = __td.game.works.filter((w) => w.type === "nha_linh");
          return L.length && (R() < 0.3 ? __td.game.barrOn(pick(L).id) : __td.game.rpSet(pick(L).id, ...cho(150)));
        },
        ouu: () => __td.game.rtsPri && nhom().length && __td.game.rtsDrop(new Set(nhom().slice(0, 3))),
        o: () => {
          const D = __td.game.mons.filter((m) => m.den);
          return D.length && __td.game.attackDen(new Set(nhom()), pick(D));
        },
        /* việc riêng của máy này: không được để lại dấu vết trong trận */
        rieng1: () => (__td.updateUI(), __td.drawMini()),
        rieng2: () => {
          const g = __td.game;
          for (const k of THA) k !== "sm" && (g.canDrop(k), g.dropWhy(k, ...cho()));
          for (const k of XAY) g.canBuild(k), g.spot(k, ...cho());
          g.rainWhy(...cho());
          g.incomeOf(0);
          for (let n = 1; n < 10; n++) g.rosStat(n), g.grpGet(n);
        },
        rieng3: () => {
          __td.sel.clear();
          for (const i of nhom()) __td.sel.add(i);
          __td.view.cx += (R() - 0.5) * 200;
          __td.updateUI();
        },
        rieng4: () => __td.game.frStep && __td.game.frStep(),
        rieng5: () => __td.game.tgPlan(...cho(), ...cho()),
      },
      K = Object.keys(V);
    return () => {
      const k = pick(K);
      let r;
      try {
        r = V[k]();
      } catch (e) {
        (window.__botLoi ||= []).push(k + ": " + e.message + " " + (e.stack || "").split("\n")[1]);
        return;
      }
      const ok = r === "" || r === true || (r && r.ok) || typeof r === "number";
      (dem[k] ||= [0, 0])[0]++;
      ok && dem[k][1]++;
    };
  };
})();
