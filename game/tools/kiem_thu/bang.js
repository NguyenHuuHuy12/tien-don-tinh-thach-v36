/* Bảng kiểm thử nội bộ. CHỈ trang kiem_thu.html nạp tệp này; index.html và bản chơi trên web không có nó.
   Trang kiem_thu.html khai báo window.__moKiemThu trước khi game chạy, game gọi hàm đó một lần khi tải xong và trao bộ lệnh kiểm thử.
   Có: tua nhanh, hạ hết quái, sang đợt, tới đợt bất kỳ, thắng, thua, thêm quặng, căn cứ không mất máu, mở mọi màn (chỉ trong lần mở trang này,
   không ghi vào dữ liệu lưu), và chạy 16 bài thử tải T01–T16 với card đồ họa thật của máy đang mở trang. */
(() => {
  const $ = (h) => { const d = document.createElement("div"); d.innerHTML = h.trim(); return d.firstChild; };
  const here = document.currentScript ? document.currentScript.src.replace(/[^/]*$/, "") : "tools/kiem_thu/";
  window.__MO_HET_MAN = 0;
  window.__moKiemThu = (api) => {
    window.__td = api;
    /* nút thả 300 quái là công cụ thử tải: bản chơi giấu đi, ở đây mới hiện */
    { const q = document.getElementById("stress"); q && (q.hidden = false); }
    if (/[?&]an\b/.test(location.search)) return; /* kiem_thu.html?an: có bộ lệnh, không hiện bảng (cho máy chạy tự động) */
    const css = $(`<style>#ktb{position:fixed;left:8px;top:64px;z-index:9999;width:228px;background:#0b1118ee;border:1px solid #ffb02e;border-radius:6px;color:#e8eef5;font:12px/1.35 system-ui,sans-serif;user-select:none}
#ktb h6{margin:0;padding:6px 8px;font:700 12px system-ui;color:#ffb02e;cursor:pointer;display:flex;justify-content:space-between}#ktb.gon .than{display:none}#ktb .than{padding:0 8px 8px;display:grid;gap:6px}
#ktb .h{display:flex;flex-wrap:wrap;gap:4px;align-items:center}#ktb button{background:#1c2833;color:#e8eef5;border:1px solid #3a4b5c;border-radius:4px;padding:3px 7px;font:12px system-ui;cursor:pointer}#ktb button:hover{border-color:#ffb02e}
#ktb button.on{background:#ffb02e;color:#10151b}#ktb select,#ktb input{background:#10181f;color:#e8eef5;border:1px solid #3a4b5c;border-radius:4px;font:12px system-ui;padding:2px 4px;max-width:150px}#ktb input{width:44px}#ktb small{color:#9fb0c0}
#ktk{position:fixed;inset:6vh 8vw;z-index:10000;background:#0b1118f5;border:1px solid #ffb02e;color:#e8eef5;font:12px/1.5 ui-monospace,monospace;padding:14px;overflow:auto;white-space:pre}</style>`);
    const B = $(`<div id="ktb"><h6><span>BẢNG KIỂM THỬ</span><i>–</i></h6><div class="than">
<div class="h" data-n="toc"><small>Tua</small>${[1, 2, 4, 8, 16].map((k) => `<button data-k="${k}">×${k}</button>`).join("")}</div>
<div class="h"><button data-l="ha">Hạ hết quái</button><button data-l="ke">Sang đợt kế</button><span>Tới đợt <input type="number" min="1" max="60" value="5"></span><button data-l="toi">Tới</button></div>
<div class="h"><button data-l="thang">Thắng</button><button data-l="thua">Thua</button><button data-l="quang">+5.000 quặng</button></div>
<div class="h"><button data-l="god">Căn cứ không mất máu</button><button data-l="mo">Mở mọi màn</button></div>
<div class="h"><select>${"T01 50 quân, 100 quái|T02 100 quân, 300 quái|T03 200 quân, 500 quái|T04 200 quân, 1.000 quái|T05 200 quân, 2.000 quái|T06 bốn Boss|T07 T35 và T36|T08 60 pháo|T09 60 xe tên lửa|T10 không quân|T11 khe hẹp|T12 tám chỉ huy|T13 thiên tai|T14 camera liên tục|T16 tất cả".split("|").map((t) => `<option value="${t.slice(0, 3)}">${t}</option>`).join("")}</select><button data-l="do">Đo</button><button data-l="dohet">Đo hết</button></div>
<small data-n="tt">Trang này chỉ để kiểm thử.</small></div></div>`);
    document.head.append(css); document.body.append(B);
    const tt = (s) => (B.querySelector("[data-n=tt]").textContent = s), G = () => api.game;
    B.querySelector("h6").onclick = () => B.classList.toggle("gon");
    /* --- tua nhanh: chạy thêm bước mô phỏng giữa hai khung hình, tối đa 30 ms mỗi khung để máy không treo --- */
    let k = 1, last = 0, du = 0, bat = 0;
    const loop = (t) => {
      requestAnimationFrame(loop);
      const dt = Math.min(0.1, (t - last) / 1e3); last = t;
      if (bat && G().bases) for (const b of G().bases) b.hp > 0 && (b.hp = b.max);
      if (k > 1 && api.running) { du += (k - 1) * dt * 30; const t0 = performance.now(); while (du >= 1 && performance.now() - t0 < 30) { api.step(1); du--; } du = Math.min(du, 30); }
    };
    requestAnimationFrame(loop);
    const tocs = [...B.querySelectorAll("[data-n=toc] button")];
    const toc = (v) => { k = v; du = 0; tocs.forEach((b) => b.classList.toggle("on", +b.dataset.k === v)); };
    tocs.forEach((b) => (b.onclick = () => toc(+b.dataset.k))); toc(1);
    const ha = () => { const g = G(); for (const m of g.mons) !m.den && m.hp > 0 && (m.under && (m.under = !1), g.damage(m, m.max * 50 + 1e6)); g.queue && (g.queue.length = 0); };
    /* chiến dịch: chuyển thẳng sang đợt n (1 là đợt đầu); thử thách: gọi đợt */
    const toi = (n) => {
      const g = G(), C = g.camp;
      ha();
      if (!C) { g.wave = Math.max(0, n - 1); g.callWave(); return tt("Đã gọi đợt " + n); }
      if (C.phase === "intro") return tt("Hãy qua phần hội thoại trước.");
      const tong = api.tune.CAMP_DATA[C.mi].waves.length;
      if (n > tong) { g.state = "won"; return tt("Đã thắng màn."); }
      C.wi = n - 2; C.phase = "wave"; g.campNext(); tt("Đợt " + n + "/" + tong);
    };
    const lenh = {
      ha: () => (ha(), tt("Đã hạ hết quái trên sân.")),
      ke: () => toi((G().camp ? G().camp.wi + 1 : G().wave) + 1),
      toi: () => toi(Math.max(1, +B.querySelector("input").value || 1)),
      thang: () => { const g = G(); g.camp ? toi(1e9) : tt("Chế độ thử thách không có màn thắng: dùng Tới đợt."); },
      thua: () => { for (const b of G().bases) b.hp > 0 && G().hitBase(b, 1e9); tt("Căn cứ đã bị phá."); },
      quang: () => { const r = G().res; for (let i = 0; i < 3; i++) r[i] += 5e3; tt("Đã thêm 5.000 mỗi loại."); },
      god: (b) => { bat = bat ? 0 : 1; b.classList.toggle("on", !!bat); },
      mo: (b) => { window.__MO_HET_MAN = window.__MO_HET_MAN ? 0 : 1; b.classList.toggle("on", !!window.__MO_HET_MAN); tt("Mở lại màn chọn nhiệm vụ để thấy. Không ghi vào dữ liệu lưu."); },
      do: () => doBai([B.querySelector("select").value]),
      dohet: () => doBai([...B.querySelectorAll("option")].map((o) => o.value)),
    };
    B.querySelectorAll("[data-l]").forEach((b) => (b.onclick = () => lenh[b.dataset.l](b)));
    /* --- đo FPS thật: mỗi bài 3 giây khởi động và 12 giây đo, bằng đúng vòng lặp của game --- */
    const nap = () => new Promise((ok, no) => { if (window.__KT) return ok(); const s = document.createElement("script"); s.src = here + "kich_ban.js"; s.onload = ok; s.onerror = no; document.head.append(s); });
    let dang = 0;
    async function doBai(ds) {
      if (dang) return;
      dang = 1; toc(1);
      try {
        await nap(); tt("Đang tải mô hình Titan…"); await api.titan.load(); await api.titan36.load();
        const K = window.__KT, inf = api.view.renderer.info, gl = api.view.renderer.getContext(), e = gl.getExtension("WEBGL_debug_renderer_info"), kq = [];
        K.nullGL(!1);
        for (const id of ds) {
          tt("Đang đo " + id + "… (15 giây)");
          await new Promise((r) => setTimeout(r, 60));
          const moi = K.tests[id][1](); K.hook(); K.tm = {};
          kq.push(await new Promise((xong) => {
            let f = 0, t0 = 0, tr = 0, ds = [], ve = 0, tg = 0, n = 0; inf.autoReset = !1;
            const kh = (t) => {
              const g = G(); g.state = "play"; moi(f++, g);
              if (!t0) t0 = t;
              const s = (t - t0) / 1e3;
              if (s > 3 && tr) { ds.push(t - tr); ve += inf.render.calls; tg += inf.render.triangles; n++; } else if (s <= 3) K.tm = {};
              tr = t; inf.reset();
              if (s < 15) return void requestAnimationFrame(kh);
              inf.autoReset = !0;
              const a = [...ds].sort((x, y) => x - y), tb = a.reduce((x, y) => x + y, 0) / a.length, cham = a.slice(-Math.max(1, Math.ceil(a.length / 100))), S = K.tm.step || { t: 0, n: 1 }, M = K.tm.stepMons || { t: 0 }, D = K.tm.tim_duong || { t: 0 }, r = (x, q = 1) => +x.toFixed(q);
              xong({ id, ten: K.tests[id][0], fps: r(1e3 / tb), thap: r(1e3 / a[a.length - 1]), low1: r(1e3 / (cham.reduce((x, y) => x + y, 0) / cham.length)), tb: r(tb, 2), p95: r(a[Math.floor(a.length * 0.95)], 2), ve: Math.round(ve / n), tg: Math.round(tg / n / 1e3), buoc: r(S.t / S.n, 2), ai: r(M.t / S.n, 2), duong: r(D.t / S.n, 2), ram: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : "–" });
            };
            requestAnimationFrame(kh);
          }));
        }
        const cot = [["Bài", (q) => q.id], ["FPS tb", (q) => q.fps], ["1% thấp", (q) => q.low1], ["thấp nhất", (q) => q.thap], ["ms tb", (q) => q.tb], ["ms P95", (q) => q.p95], ["lần vẽ", (q) => q.ve], ["nghìn tam giác", (q) => q.tg], ["ms/bước", (q) => q.buoc], ["ms AI quái", (q) => q.ai], ["ms tìm đường", (q) => q.duong], ["RAM MB", (q) => q.ram], ["Nội dung", (q) => q.ten]];
        const dau = `${e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : "?"} · ${innerWidth}×${innerHeight} · tỉ lệ điểm ảnh ${api.view.renderer.getPixelRatio()}`;
        const chu = dau + "\n\n| " + cot.map((c) => c[0]).join(" | ") + " |\n|" + cot.map(() => "---").join("|") + "|\n" + kq.map((q) => "| " + cot.map((c) => c[1](q)).join(" | ") + " |").join("\n");
        window.__KQ = kq;
        const h = $(`<div id="ktk"><button data-c="1">Chép kết quả</button> <button data-c="0">Đóng</button>\n\n</div>`);
        h.append(chu); document.body.append(h);
        h.querySelectorAll("button").forEach((b) => (b.onclick = () => (b.dataset.c === "1" ? navigator.clipboard.writeText(chu).then(() => (b.textContent = "Đã chép")) : h.remove())));
        tt("Đo xong " + kq.length + " bài. Tải lại trang để chơi bình thường.");
      } catch (e) { console.error(e); tt("Lỗi khi đo: " + e.message); }
      dang = 0;
    }
  };
})();
