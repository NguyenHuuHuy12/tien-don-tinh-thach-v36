/**
 * Bản đồ khu (atlas), nút bật tắt hiệu năng, lệnh khởi động cuối cùng.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const demo30 = false;

xt("toggle30").onclick = () => {
  xt("toggle30").textContent = xt("perf").classList.toggle("show30") ? "Đồ họa ▴" : "Đồ họa ▾";
};

const atlas30 = (() => {
  const palette = ["#91eaff", "#51d7ff", "#bb97ff", "#ff8851", "#b9eb63", "#ff6a9e"],
    layers = {
      H: ["▲", "Cao điểm", "#ffda75"],
      K: ["⧖", "Khe hẹp", "#91edff"],
      L: ["═", "Lối đất", "#ff9d61"],
      M: ["■", "Mỏ phụ", "#35f0d0"],
      G: ["⬢", "Cửa quái", "#ff5d6a"],
      U: ["◌", "Chỗ khuất", "#d58cff"],
    },
    on = new Set(["H", "K", "L", "M", "G", "U"]),
    zones = xt("zones30"),
    keys = xt("keys30"),
    read = xt("read30");
  let sector = 0,
    hover = null;
  function range() {
    let z = ue.zones?.[sector - 1];
    return z ? [z.x0, z.x1] : M5();
  }
  /* bản đồ toàn cảnh đang phóng to một lát hẹp: khu được chọn, hoặc khu của màn chiến dịch */
  let close = () => !!sector || !!(mt && mt.camp);
  function choose(k) {
    sector = k;
    hover = null;
    Lr.classList.toggle("detail30", close());
    Array.from(zones.children).forEach((b, j) => b.setAttribute("aria-pressed", j === k));
    hint();
    hd();
  }
  function hint() {
    let [a, b] = range();
    read.textContent =
      "X " +
      a +
      " – " +
      b +
      "   /   Z 0 – " +
      ue.h +
      "     •     " +
      (demo30
        ? "Chọn một ô để đọc hiệu ứng địa hình."
        : "Bấm để chuyển góc nhìn. Trận đấu vẫn tiếp diễn khi chưa tạm dừng.");
  }
  function button(parent, name, color, fn) {
    let b = document.createElement("button");
    b.type = "button";
    b.textContent = name;
    b.style.setProperty("--ink", color);
    b.onclick = () => {
      fn(b);
      b.blur();
    };
    parent.appendChild(b);
    return b;
  }
  function reset() {
    sector = 0;
    hover = null;
    Lr.classList.toggle("detail30", close());
    zones.replaceChildren();
    /* chỉ hiện nút của những lớp bản đồ này có */
    Array.from(keys.children).forEach((b, i) => (b.hidden = !ue.marks.some((m) => m.kind === Object.keys(layers)[i])));
    if (!ue.zones) return;
    /* trận chỉ diễn ra trong một khu (Thử thách, chiến dịch): không cần hàng nút chọn khu */
    zones.hidden = !!fieldSpan() || !!(mt && mt.camp);
    if (zones.hidden) return hint();
    ["Toàn tuyến", ...ue.zones.map((z) => z.name)].forEach((name, k) => {
      let b = button(zones, (k ? "0" + k + "   " : "") + name, palette[k], () => choose(k));
      b.setAttribute("aria-pressed", !k);
    });
    hint();
  }
  for (let [k, [sym, name, col]] of Object.entries(layers)) {
    let b = button(keys, sym + "  " + name, col, (b) => {
      on.has(k) ? on.delete(k) : on.add(k);
      b.setAttribute("aria-pressed", on.has(k));
      hd();
    });
    b.setAttribute("aria-pressed", on.has(k));
  }
  function locate() {
    if (!ue.zones) return;
    let j = ue.zones.findIndex((z) => z.x1 > vt.cx);
    if (j < 0) j = ue.zones.length - 1;
    let el = xt("pos30");
    if (el) {
      el.style.color = palette[j + 1];
      el.textContent =
        ue.zones[j].name + "    /    " + Math.floor(vt.cx) + " · " + Math.floor(vt.cz);
    }
  }
  function paint(ctx, a, b, w, h, big) {
    ctx.save();
    let X = (x) => ((x - a) * w) / (b - a),
      Y = (z) => (z * h) / ue.h;
    if (big) {
      ctx.fillStyle = "#03101e22";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#c4f1ff24";
      let step = close() ? 100 : 300;
      for (let j = a + step; j < b; j += step) ctx.fillRect(Math.round(X(j)), 0, 1, h);
      for (let j = 100; j < ue.h; j += 100) ctx.fillRect(0, Math.round(Y(j)), w, 1);
      ue.zones.forEach((z, j) => {
        if (z.x1 <= a || z.x0 >= b) return;
        ctx.fillStyle = palette[j + 1];
        ctx.fillRect(X(z.x0), 0, X(z.x1) - X(z.x0), 3);
        ctx.fillRect(X(z.x0), 0, 1, h);
      });
    }
    if (big || Pr)
      for (let m of ue.marks) {
        if (!on.has(m.kind) || m.x < a || m.x >= b || (!big && m.kind !== "H" && m.kind !== "L"))
          continue;
        /* mỏ của trận đang chơi do mineMark vẽ, kèm trạng thái */
        if (m.kind === "M" && mt.mines.some((q) => q.id === m.id)) continue;
        let x = X(m.x),
          y = Y(m.z),
          r = big ? (close() ? 9 : w > 800 ? 6 : 3) : 2.3;
        ctx.save();
        ctx.translate(x, y);
        ctx.lineJoin = "round";
        ctx.lineWidth = big ? 1.7 : 1;
        ctx.strokeStyle = layers[m.kind][2];
        ctx.fillStyle = "#061422";
        ctx.beginPath();
        if (m.kind === "H") {
          ctx.moveTo(0, -r);
          ctx.lineTo(r, r * 0.8);
          ctx.lineTo(-r, r * 0.8);
        }
        if (m.kind === "K") {
          ctx.moveTo(-r, -r);
          ctx.lineTo(r, -r);
          ctx.lineTo(0.34 * r, 0);
          ctx.lineTo(r, r);
          ctx.lineTo(-r, r);
          ctx.lineTo(-0.34 * r, 0);
        }
        if (m.kind === "L") ctx.rect(-r, -r * 0.66, 2 * r, r * 1.32);
        if (m.kind === "M") {
          ctx.moveTo(0, -r);
          ctx.lineTo(r, 0);
          ctx.lineTo(0, r);
          ctx.lineTo(-r, 0);
        }
        if (m.kind === "G") for (let q = 0; q < 6; q++) ctx.lineTo(r * Math.cos((q * Math.PI) / 3), r * Math.sin((q * Math.PI) / 3));
        /* chỗ khuất: vòng đứt nét đúng bằng khoảng quái nấp */
        if (m.kind === "U") {
          ctx.setLineDash([4, 3]);
          ctx.arc(0, 0, Math.max(6, X(m.x + m.r) - X(m.x)), 0, Math.PI * 2);
          ctx.fillStyle = "#d58cff22";
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = ctx.strokeStyle;
        ctx.fillRect(-1, -0.5, 2, 2);
        if (big && close() && w > 720 && m.kind !== "U") {
          ctx.font = "bold 11px BV, sans-serif";
          ctx.textAlign = "center";
          ctx.lineWidth = 3;
          ctx.strokeStyle = "#020914";
          ctx.strokeText(m.id, 0, r + 13);
          ctx.fillText(m.id, 0, r + 13);
        }
        ctx.restore();
      }
    if (big && hover) {
      let [x, y] = hover;
      ctx.strokeStyle = "#e2fcff";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(X(x), Y(y), 12, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  let pending30 = false;
  function draw30() {
    pending30 = false;
    hd();
  }
  function inspect(e) {
    if (!ue.zones) return;
    let rect = $m.getBoundingClientRect(),
      [a, b] = range(),
      x = Math.min(
        b - 1,
        Math.max(a, Math.floor(a + ((e.clientX - rect.left) * (b - a)) / rect.width))
      ),
      z = Math.max(
        0,
        Math.min(ue.h - 1, Math.floor(((e.clientY - rect.top) * ue.h) / rect.height))
      );
    let v = ui[demo30 ? ue.grid.charCodeAt(z * ue.w + x) - 48 : mt.map.codeAt(x, z)],
      dist = close() ? 13 : 7;
    for (let m of ue.marks)
      if (on.has(m.kind) && m.x >= a && m.x < b) {
        let q = m.kind === "M" && mt.mines.find((q) => q.id === m.id);
        let dd = Math.hypot(((x - m.x) * rect.width) / (b - a), ((z - m.z) * rect.height) / ue.h);
        if (dd < dist) {
          dist = dd;
          v = q ? { name: mt.msSay(q)[1], note: q.kho[0] >= 1 ? "kho đang có " + oreSay(q.kho) : m.note } : m;
        }
      }
    hover = [x, z];
    read.textContent =
      "X " +
      x +
      "   /   Z " +
      z +
      "     •     " +
      (v.id ? v.id + "  ·  " : "") +
      v.name +
      "   —   " +
      v.note;
    if (demo30 && !pending30) {
      pending30 = true;
      requestAnimationFrame(draw30);
    }
  }
  $m.addEventListener("pointermove", inspect);
  $m.addEventListener("pointerleave", () => {
    if (ue.zones && !demo30) {
      hover = null;
      hint();
    }
  });
  if (demo30) $m.addEventListener("pointerdown", inspect);
  return { reset, range, locate, paint, shows: (k) => on.has(k) };
})();

fE();
