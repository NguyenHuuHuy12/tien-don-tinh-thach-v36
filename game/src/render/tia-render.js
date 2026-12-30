/**
 * Hình chiêu Tia Năng Lượng của Tướng Công trình (V57). Luật ở app/cong-trinh.js; ở đây CHỈ LÀ HÌNH, không đụng tới trận.
 *  - Lúc chờ (4 giây): vòng ngắm sáng dần trên đất, hoa văn xoay, ba vòng co vào tâm, một tia dẫn mảnh từ trên trời; mỗi công trình đã xây xong gửi hạt sáng bay lên,
 *      nên nhìn là thấy tia lấy sức từ công trình.
 *  - Lúc đánh: cột sáng ba lớp (lõi trắng, thân, quầng) bung ra trong 0,1 giây, rung, rồi khép lại; sóng đất, bụi, tia điện quanh chân cột, đất cháy xém.
 *  - Sau đó: Trụ, Lô Cốt, Pháo Siêu Trọng có quầng sáng dưới chân trong lúc bắn nhanh.
 * Cột sáng là ba ống tròn dùng chung một bộ tô riêng (TIA_FS), chỉ bật khi có tia.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const TIA_M = [0.16, 0.95, 0.78]; // màu thân tia
const TIA_CAO = 190;
const TIA_VS = `
varying vec3 vP; varying vec2 vU; varying float vF;
void main() {
  vU = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vP = w.xyz;
  /* góc nhìn tính trên mặt bằng: nhìn từ trên xuống cột vẫn sáng đều từ chân tới đỉnh */
  vec2 v = normalize(cameraPosition.xz - w.xz), n = normalize(position.xz);
  vF = max(0.0, dot(v, n));
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const TIA_FS = `
varying vec3 vP; varying vec2 vU; varying float vF;
uniform vec3 mau; uniform float loi, t, a, mem, soi;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
/* nhiễu nối liền quanh ống: ngang lặp lại sau 18 ô */
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float a = mod(i.x, 18.0), b = mod(i.x + 1.0, 18.0);
  return mix(mix(h(vec2(a, i.y)), h(vec2(b, i.y)), f.x), mix(h(vec2(a, i.y + 1.0)), h(vec2(b, i.y + 1.0)), f.x), f.y); }
void main() {
  float g = vU.x * 18.0;
  float s = n(vec2(g, vP.y * 0.055 + t * 11.0)) * 0.65 + n(vec2(g * 2.0, vP.y * 0.13 + t * 19.0 + 40.0)) * 0.35;
  float e = pow(vF, mem);
  float day = smoothstep(0.0, 0.03, vU.y), dinh = 1.0 - smoothstep(0.55, 1.0, vU.y);
  float I = e * mix(1.0, 0.35 + 1.3 * s, soi) * dinh * (0.6 + 0.4 * day) * a;
  vec3 c = mix(mau, vec3(1.0), clamp(pow(vF, 3.0) * loi, 0.0, 1.0));
  gl_FragColor = vec4(c * I, 1.0);
}`;
/* bộ ống của một cột sáng */
function tiaOng(s) {
  if (s.tiaL) return s.tiaL;
  const g = new Bi(1, 1, 1, 40, 1, !0).translate(0, 0.5, 0),
    L = [
      { r: 0.3, loi: 1.1, mem: 0.8, soi: 0.45, k: 1.9 },
      { r: 0.62, loi: 0.3, mem: 1.6, soi: 1, k: 0.8 },
      { r: 1, loi: 0, mem: 2.4, soi: 1, k: 0.36 },
    ].map((q, i) => {
      const m = new Je({
          uniforms: { mau: { value: new Lt(...TIA_M) }, loi: { value: q.loi }, t: { value: 0 }, a: { value: 0 }, mem: { value: q.mem }, soi: { value: q.soi } },
          vertexShader: TIA_VS,
          fragmentShader: TIA_FS,
          transparent: !0,
          depthWrite: !1,
          blending: Fn,
          side: vn,
        }),
        o = new Jt(g, m);
      o.frustumCulled = !1;
      o.visible = !1;
      o.renderOrder = 7 + i;
      s.scene.add(o);
      return { ...q, o, m };
    });
  return (s.tiaL = L);
}
/* đặt cột: tâm, bán kính ngoài cùng, độ sáng */
function tiaCot(s, x, y, z, R, a) {
  for (const q of tiaOng(s)) {
    q.o.visible = a > 0.004;
    q.o.position.set(x, y - 2, z);
    q.o.scale.set(R * q.r, TIA_CAO, R * q.r);
    q.m.uniforms.t.value = s.time;
    q.m.uniforms.a.value = a * q.k * (0.92 + 0.08 * Math.sin(s.time * 61 + q.r * 9));
  }
}
var tiaMau = (k) => je(TIA_M, k);
Gf.prototype.tiaVe = function (g, dt, seen) {
  const i = this.legion,
    y = (x, z) => this.heightAt(x, z),
    o = this.time,
    P = CT_F.prepareSec;
  let co = 0;
  for (const q of g.tias || []) {
    const R = CT_F.radius,
      h = y(q.x, q.z);
    if (q.t < P) {
      /* chờ */
      const f = q.t / P,
        nh = 0.72 + 0.28 * Math.sin(o * (8 + 14 * f));
      co = 1;
      tiaCot(this, q.x, h, q.z, 1.5 + 3.4 * f * f, (0.1 + 0.5 * f * f) * nh);
      this.skills.rune.push(we(q.x, h + 0.8, q.z, R, 1, void 0, -o * 0.22), be(TIA_M, (0.35 + 0.55 * f) * nh));
      i.thin.push(un(q.x, h + 0.9, q.z, R * 1.04), tiaMau(0.9 * nh));
      i.fill.push(un(q.x, h + 0.7, q.z, R * Math.max(0.05, f)), tiaMau(0.09 + 0.12 * f));
      for (let k = 0; k < 3; k++) {
        const m = (o * (0.45 + 0.5 * f) + k / 3) % 1;
        i.thin.push(un(q.x, h + 1 + m, q.z, R * (1 - m * 0.92)), tiaMau(1.3 * m * (0.4 + f)));
      }
      this.skills.rune.push(we(q.x, h + 1, q.z, R * 0.55, 1, void 0, o * 0.8), be(TIA_M, 0.45 + 0.9 * f));
      this.skills.rune.push(we(q.x, h + 1.1, q.z, R * 0.27, 1, void 0, -o * 1.6), be(TIA_M, 0.4 + 1.2 * f));
      this.flare.push(q.x, h + 6, q.z, 5 + 16 * f * f, 0.2 + f * 1.2, 2.6 * f + 0.6, 2.2 * f + 0.5, 1, o);
      for (let k = 0; k < dt * (30 + 90 * f); k++) {
        const a = Zt() * Jo,
          r = R * (0.35 + 0.65 * Math.sqrt(Zt())),
          x = q.x + Math.cos(a) * r,
          z = q.z + Math.sin(a) * r;
        seen(x, z, 4) && this.light.emit({ x, y: y(x, z) + 1, z, s0: 0.7 + Zt(), s1: 0.15, life: 0.7, r: 0.5, gc: 3.4, b: 2.8, vx: -Math.cos(a) * r * 0.9 - Math.sin(a) * 9, vy: 6 + 9 * f, vz: -Math.sin(a) * r * 0.9 + Math.cos(a) * 9 });
      }
      /* công trình góp sức: hạt sáng bay lên trời */
      for (const w of g.works) {
        if (!(w.hp > 0) || w.prog < 1 || w.packing !== void 0 || !seen(w.x, w.z, w.r + 4)) continue;
        i.thin.push(un(w.x, y(w.x, w.z) + 0.8, w.z, w.r * (1.25 + 0.12 * Math.sin(o * 6 + w.id))), tiaMau(0.35 + 0.5 * f));
        if (Zt() < dt * (6 + 14 * f)) {
          const a = Zt() * Jo;
          this.light.emit({ x: w.x + Math.cos(a) * w.r * 0.7, y: y(w.x, w.z) + oe[w.type].h * 0.7, z: w.z + Math.sin(a) * w.r * 0.7, s0: 1.1, s1: 0.3, life: 1, r: 0.5, gc: 3.6, b: 3, vx: (q.x - w.x) * 0.12, vy: 42, vz: (q.z - w.z) * 0.12 });
        }
      }
    } else {
      /* đánh */
      const b = (q.t - P) / CT_F.beamSec,
        mo = Math.min(1, (q.t - P) / 0.1),
        ra = b > 0.6 ? Math.max(0, 1 - (b - 0.6) / 0.4) : 1,
        k = mo * ra;
      co = 1;
      tiaCot(this, q.x, h, q.z, R * (0.42 + 0.06 * Math.sin(o * 37)) * mo * (0.15 + 0.85 * ra), k);
      i.fill.push(un(q.x, h + 0.8, q.z, R), tiaMau(0.22 * k));
      i.fill.push(un(q.x, h + 0.9, q.z, R * 0.5), je([0.7, 1, 0.95], 0.2 * k));
      this.skills.rune.push(we(q.x, h + 1, q.z, R, 1, void 0, -o * 0.22), be(TIA_M, 1.6 * k));
      i.thin.push(un(q.x, h + 0.9, q.z, R * 1.04), tiaMau(1.4 * k));
      this.flare.push(q.x, h + 7, q.z, R * 0.62 * k, 0.5 * k, 1.7 * k, 1.45 * k, 1, o * 0.7);
      for (let n = 0; n < 7; n++) {
        const a = Zt() * Jo,
          r = R * (0.35 + 0.6 * Zt()),
          x = q.x + Math.cos(a) * r,
          z = q.z + Math.sin(a) * r;
        k > 0.2 && i.zig.push($h(q.x + Math.cos(a) * R * 0.2, h + 8 + Zt() * 26, q.z + Math.sin(a) * R * 0.2, x, y(x, z) + 1, z, 0.5), je([0.5, 1.5, 1.35], 0.8 * k));
      }
      for (let n = 0; n < dt * 150 * k; n++) {
        const a = Zt() * Jo,
          r = R * 0.95 * Math.sqrt(Zt()),
          x = q.x + Math.cos(a) * r,
          z = q.z + Math.sin(a) * r;
        this.light.emit({ x, y: y(x, z) + 1, z, s0: 1 + Zt() * 1.6, s1: 0.2, life: 0.5 + Zt() * 0.5, r: 1, gc: 4, b: 3.4, vx: Math.cos(a) * 10, vy: 18 + Zt() * 36, vz: Math.sin(a) * 10 });
      }
    }
  }
  if (!co && this.tiaL && this.tiaL[0].o.visible) for (const q of this.tiaL) q.o.visible = !1;
  /* công trình đang bắn nhanh */
  if (ctNhanh(g)) {
    const f = Math.min(1, (g.ctU - g.time) / 1.5);
    for (const w of g.works) {
      if (!CT_C.armed.includes(w.type) || !(w.hp > 0) || w.prog < 1 || w.packing !== void 0 || !seen(w.x, w.z, w.r + 4)) continue;
      const h = y(w.x, w.z);
      i.thin.push(un(w.x, h + 0.8, w.z, w.r * (1.22 + 0.1 * Math.sin(o * 13 + w.id))), tiaMau(1.1 * f));
      const m = (o * 1.4 + w.id * 0.37) % 1;
      i.thin.push(un(w.x, h + 1 + m * oe[w.type].h * 0.8, w.z, w.r * 1.05), tiaMau(0.8 * f * (1 - m)));
      Zt() < dt * 7 && this.light.emit({ x: w.x + (Zt() - 0.5) * w.r * 1.4, y: h + 2, z: w.z + (Zt() - 0.5) * w.r * 1.4, s0: 0.9, s1: 0.2, life: 0.8, r: 0.4, gc: 3, b: 2.5, vy: 14 });
    }
  }
};
/* lúc bấm: chớp nhẹ ở tâm */
Gf.prototype.tiaMo = function (t) {
  const h = this.heightAt(t.x, t.z);
  this.flash1(t.x, h + 5, t.z, 26, [0.5, 3.4, 2.8], 0.35);
  this.ring(t.x, t.z, 4, t.r, 0.6, 3006632, 1.6);
};
/* lúc tia chạm đất */
Gf.prototype.tiaCham = function (t) {
  const h = this.heightAt(t.x, t.z);
  this.flash1(t.x, h + 10, t.z, t.r * 1.15, [0.9, 2.6, 2.3], 0.16);
  this.ring(t.x, t.z, 6, t.r * 1.1, 0.55, 12582895, 2.4);
  this.ring(t.x, t.z, 2, t.r * 1.5, 1.2, 3006632, 1.1);
  this.dustRing(t.x, t.z, t.r * 0.55, 26, 0.5);
  this.dustRing(t.x, t.z, t.r * 0.9, 30, 0.36);
  this.sparks(t.x, h + 4, t.z, 60, 70, [1.2, 4.4, 3.8], 1.3, 1);
  this.chunks_(t.x, t.z, 26, 34, 1.7, [3815994, 5921370, 2829099]);
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Jo + Zt() * 0.3,
      r = t.r * (0.15 + 0.7 * Zt()),
      x = t.x + Math.cos(a) * r,
      z = t.z + Math.sin(a) * r;
    this.puff(x, this.heightAt(x, z) + 2, z, 5, 17, 2.6, 0.34, 0.5, 1.6, 5, 0);
  }
  this.jolt(t.x, t.z, 1.8);
  tr || (this.flash = Math.max(this.flash, 0.35));
};
