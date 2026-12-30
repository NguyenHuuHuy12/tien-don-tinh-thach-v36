/* Theo dõi cấp phát bộ nhớ card đồ họa (chỉ dùng khi kiểm thử): ghi số byte của từng ảnh, bộ đệm, đích vẽ theo lệnh WebGL. */
(() => {
  const P = WebGL2RenderingContext.prototype, G = (window.__GM = { tex: new Map(), buf: new Map(), rb: new Map() });
  let bt = {}, unit = 0, bb = {}, vao = null, ebo = new Map(), brb = null;
  const bpp = (f) => ({ 0x8058: 4, 0x8c43: 4, 0x881a: 8, 0x8814: 16, 0x822e: 4, 0x8230: 8, 0x822d: 2, 0x822f: 4, 0x8229: 1, 0x822b: 2, 0x1908: 4, 0x1907: 4, 0x1903: 1, 0x81a6: 4, 0x88f0: 4, 0x81a5: 2, 0x8cac: 4, 0x8cad: 8, 0x8c3a: 4, 0x8056: 2, 0x8d62: 2, 0x8236: 4, 0x8231: 1, 0x8d7c: 4, 0x83f3: 1, 0x83f1: 0.5 })[f] || 4;
  const wrap = (n, f) => { const o = P[n]; o && (P[n] = function (...a) { const r = o.apply(this, a); try { f(this, a, r); } catch {} return r; }); };
  const T = (t) => (t >= 0x8515 && t <= 0x851a ? 0x8513 : t), cur = (t) => bt[unit + ":" + T(t)];
  const put = (t, lv, w, h, d, f) => { const x = cur(t); if (!x) return; const m = G.tex.get(x) || {}; m[(t !== T(t) ? t : 0) + ":" + lv] = w * h * (d || 1) * bpp(f); G.tex.set(x, m); };
  wrap("activeTexture", (g, [u]) => (unit = u)); wrap("bindTexture", (g, [t, x]) => (bt[unit + ":" + t] = x)); wrap("deleteTexture", (g, [x]) => G.tex.delete(x));
  wrap("texImage2D", (g, a) => { if (a.length >= 9) put(a[0], a[1], a[3], a[4], 1, a[2]); else { const s = a[5]; s && put(a[0], a[1], s.width || 0, s.height || 0, 1, a[2]); } });
  wrap("texStorage2D", (g, [t, lv, f, w, h]) => { for (let i = 0; i < lv; i++) for (const q of t === 0x8513 ? [0x8515, 0x8516, 0x8517, 0x8518, 0x8519, 0x851a] : [t]) put(q, i, Math.max(1, w >> i), Math.max(1, h >> i), 1, f); });
  wrap("texStorage3D", (g, [t, lv, f, w, h, d]) => { for (let i = 0; i < lv; i++) put(t, i, Math.max(1, w >> i), Math.max(1, h >> i), d, f); });
  wrap("generateMipmap", (g, [t]) => { const x = cur(t), m = x && G.tex.get(x); if (m && !m.mip && Object.keys(m).length <= 6) m.mip = Object.values(m).reduce((a, b) => a + b, 0) / 3; });
  wrap("bindBuffer", (g, [t, b]) => { bb[t] = b; t === 0x8893 && ebo.set(vao, b); }); wrap("bindVertexArray", (g, [v]) => { vao = v; bb[0x8893] = ebo.get(v); }); wrap("deleteBuffer", (g, [b]) => G.buf.delete(b));
  wrap("bufferData", (g, [t, d]) => { const b = bb[t]; b && G.buf.set(b, typeof d === "number" ? d : d ? d.byteLength : 0); });
  wrap("bindRenderbuffer", (g, [t, r]) => (brb = r)); wrap("deleteRenderbuffer", (g, [r]) => G.rb.delete(r));
  wrap("renderbufferStorage", (g, [t, f, w, h]) => brb && G.rb.set(brb, w * h * bpp(f))); wrap("renderbufferStorageMultisample", (g, [t, s, f, w, h]) => brb && G.rb.set(brb, w * h * bpp(f) * Math.max(1, s)));
})();
