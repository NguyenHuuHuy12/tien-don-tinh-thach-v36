/* Phòng mạng giả cho các bài thử chơi chung: thay khả năng room của claude.ai bằng BroadcastChannel giữa các thẻ cùng trình duyệt.
 * Giữ đúng luật của nền: bản ghi gộp theo trường, chỉ gửi bản mới nhất khoảng 30 lần mỗi giây, tối đa 4 KiB, người mới vào được phát lại, không báo khi rớt.
 * window.__mang: tre (ms một chiều), rung (ms thêm ngẫu nhiên), mat (tỷ lệ gói phải gửi lại sau 120 ms), dut (true: rút dây mạng), mu (true: lúc đứt nền vẫn tưởng là còn nối). */
(() => {
  const M = (window.__mang = { tre: 40, rung: 30, mat: 0, dut: false, n: 0, b: 0, max: 0, qua: 0, ...(window.__mang || {}) });
  const TOI = "p" + Math.random().toString(36).slice(2, 12);
  const E = new TextEncoder();
  const vao = (ten) => {
    const bc = new BroadcastChannel("gia_" + ten),
      P = new Map(),
      nghe = [];
    let pres = {},
      seq = 0,
      hen = 0,
      last = -1e9,
      roi = false,
      anh = null;
    const doi = () => ((anh = null), nghe.forEach((f) => f({ peers: R.peers(), joined: [], left: [], updated: [] }))),
      phat = () => {
        hen = 0;
        last = performance.now();
        if (roi || M.dut) return;
        const s = JSON.stringify(pres);
        M.n++;
        M.b += s.length;
        if (Math.random() < M.mat) return void (hen = setTimeout(phat, 120));
        bc.postMessage({ k: "p", peer: TOI, seq: ++seq, s });
      },
      gui = () => hen || (hen = setTimeout(phat, Math.max(0, 33 - (performance.now() - last))));
    bc.onmessage = (e) => {
      const d = e.data;
      setTimeout(
        () => {
          if (roi || M.dut) return;
          if (d.k === "p") {
            const o = P.get(d.peer);
            if (o && o.seq >= d.seq) return;
            P.set(d.peer, { seq: d.seq, at: performance.now(), presence: Object.freeze(JSON.parse(d.s)) });
            doi();
          } else if (d.k === "hi") gui();
          else if (d.k === "bye") P.delete(d.peer) && doi();
        },
        M.tre + Math.random() * M.rung
      );
    };
    const nhip = setInterval(() => {
      if (roi) return clearInterval(nhip);
      gui();
      if (!M.dut) for (const [k, v] of P) performance.now() - v.at > 9000 && P.delete(k) && doi();
    }, 2500);
    bc.postMessage({ k: "hi", peer: TOI });
    addEventListener("pagehide", () => bc.postMessage({ k: "bye", peer: TOI }));
    const R = {
      name: ten,
      emit: async () => {},
      on: () => () => {},
      presence: async (p) => {
        const q = { ...pres };
        for (const k in p) p[k] === null ? delete q[k] : (q[k] = p[k]);
        const n = E.encode(JSON.stringify(q)).length;
        M.max = Math.max(M.max, n);
        if (n > 4096) {
          M.qua++;
          throw Object.assign(new Error("quá 4 KiB: " + n), { code: "invalid_argument" });
        }
        pres = JSON.parse(JSON.stringify(q));
        anh = null;
        gui();
      },
      peers: () => (anh ||= Object.freeze([{ peer: TOI, by: null, isMe: true, sameTab: true, kind: "viewer", guest: false, presence: pres, updatedAt: Date.now() }, ...[...P].map(([peer, v]) => ({ peer, by: null, isMe: false, sameTab: false, kind: "viewer", guest: false, presence: v.presence, updatedAt: Date.now() }))])),
      onPeers: (f) => (nghe.push(f), () => {}),
      connected: () => !M.dut || !!M.mu, // mu: đứt mà nền chưa biết
      onConnection: () => () => {},
      leave: async () => {
        roi = true;
        bc.postMessage({ k: "bye", peer: TOI });
      },
    };
    return R;
  };
  let sanh = null;
  window.__phongGia = async () => {
    await new Promise((ok) => setTimeout(ok, 50));
    if (M.dut) return null;
    if (!sanh) {
      sanh = vao("sanh");
      sanh.join = async (ten) => (await new Promise((ok) => setTimeout(ok, M.tre * 2)), vao(ten));
    }
    return sanh;
  };
})();
