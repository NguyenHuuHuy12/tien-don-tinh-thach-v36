/**
 * Âm thanh (Web Audio): tiếng súng, nổ, giọng, môi trường.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
var Ry = (s, t, e) => (s < t ? t : s > e ? e : s);
var si = Math.random;
var Wf = class {
  constructor() {
    ((this.ctx = null),
      (this.muted = !1),
      (this.last = {}),
      (this.voices = 0),
      (this.lx = 0),
      (this.lz = 0),
      (this.half = 80),
      (this.zoom = 12));
  }
  start() {
    if (this.ctx) {
      this.ctx.state === "suspended" && this.ctx.resume();
      return;
    }
    let t = window.AudioContext || window.webkitAudioContext;
    if (!t) return;
    let e = (this.ctx = new t()),
      n = e.createDynamicsCompressor();
    ((n.threshold.value = -16),
      (n.knee.value = 8),
      (n.ratio.value = 7),
      (n.attack.value = 0.003),
      (n.release.value = 0.28),
      (this.master = e.createGain()),
      (this.master.gain.value = this.muted ? 0 : 0.9),
      this.master.connect(n).connect(e.destination),
      (this.noise = e.createBuffer(1, e.sampleRate * 2, e.sampleRate)));
    let i = this.noise.getChannelData(0);
    for (let l = 0; l < i.length; l++) i[l] = si() * 2 - 1;
    this.drive = e.createWaveShaper();
    let r = new Float32Array(1025);
    for (let l = 0; l < 1025; l++) {
      let u = l / 512 - 1;
      r[l] = Math.tanh(u * 2.6);
    }
    ((this.drive.curve = r), this.drive.connect(this.master));
    let o = (e.sampleRate * 2.4) | 0,
      a = e.createBuffer(2, o, e.sampleRate);
    for (let l = 0; l < 2; l++) {
      let u = a.getChannelData(l),
        h = 0;
      for (let p = 0; p < o; p++)
        ((h += (si() * 2 - 1 - h) * 0.22), (u[p] = h * Math.pow(1 - p / o, 3.2)));
    }
    ((this.verb = e.createConvolver()), (this.verb.buffer = a));
    let c = e.createGain();
    ((c.gain.value = 0.55), this.verb.connect(c).connect(this.master));
  }
  setMuted(t) {
    ((this.muted = t), this.master && (this.master.gain.value = t ? 0 : 0.9));
  }
  listen(t, e, n) {
    ((this.lx = t), (this.lz = e), (this.half = Math.max(30, n)));
  }
  voice(t, e, n, i, r, o, a = 0.22) {
    let c = this.ctx;
    if (!c || this.muted || c.state !== "running") return null;
    let l = c.currentTime;
    if (l - (this.last[t] ?? -9) < e) return null;
    let u = r,
      h = 0;
    if (n !== void 0) {
      let d = n - this.lx,
        f = i - this.lz,
        x = Math.hypot(d, f * 1.4);
      ((u *= Ry(1 - (x - this.half * 0.7) / (this.half * 3), a, 1)),
        (h = Ry(d / (this.half * 1.3), -0.85, 0.85)));
    }
    if (u < 0.012 || (this.voices > 46 && r < 0.5)) return null;
    ((this.last[t] = l), this.voices++, setTimeout(() => this.voices--, o * 1e3));
    let p = c.createGain();
    if (((p.gain.value = u), c.createStereoPanner)) {
      let d = c.createStereoPanner();
      ((d.pan.value = h), p.connect(d).connect(this.master));
    } else p.connect(this.master);
    return { out: p, t: l };
  }
  env(t, e, n, i, r) {
    let o = this.ctx.createGain();
    return (
      o.gain.setValueAtTime(1e-4, e),
      o.gain.exponentialRampToValueAtTime(n, e + i),
      o.gain.exponentialRampToValueAtTime(1e-4, e + r),
      t.connect(o),
      o
    );
  }
  osc(t, e, n, i, r, o = 1, a = 0, c = 0.004) {
    let l = this.ctx,
      u = l.createOscillator(),
      h = t.t + a;
    ((u.type = e),
      u.frequency.setValueAtTime(n, h),
      u.frequency.exponentialRampToValueAtTime(Math.max(20, i), h + r),
      this.env(u, h, o, c, r).connect(t.out),
      u.start(h),
      u.stop(h + r + 0.05));
  }
  hiss(t, e, n, i, r, o = 1, a = 0, c = 0.003, l = 0.8, u = 0) {
    let h = this.ctx,
      p = h.createBufferSource(),
      d = h.createBiquadFilter(),
      f = t.t + a;
    ((p.buffer = this.noise),
      (p.loop = !0),
      (p.playbackRate.value = 0.8 + si() * 0.4),
      (d.type = e),
      (d.Q.value = l),
      d.frequency.setValueAtTime(n, f),
      d.frequency.exponentialRampToValueAtTime(Math.max(30, i), f + r),
      p.connect(d));
    let x = this.env(d, f, o, c, r);
    if ((x.connect(t.out), u)) {
      let g = h.createGain();
      ((g.gain.value = u * t.out.gain.value), x.connect(g).connect(this.verb));
    }
    (p.start(f, si() * 1.5), p.stop(f + r + 0.05));
  }
  thump(t, e, n, i, r, o = 0) {
    let a = this.ctx,
      c = a.createOscillator(),
      l = t.t + o,
      u = a.createGain(),
      h = t.out.gain.value;
    ((c.type = "sine"),
      c.frequency.setValueAtTime(e, l),
      c.frequency.exponentialRampToValueAtTime(n, l + i * 0.7),
      u.gain.setValueAtTime(1e-4, l),
      u.gain.exponentialRampToValueAtTime(Math.max(0.001, r * h), l + 0.008),
      u.gain.exponentialRampToValueAtTime(1e-4, l + i),
      c.connect(u).connect(this.drive),
      c.start(l),
      c.stop(l + i + 0.05));
  }
  rifle(t, e) {
    /* đạn nổ hạng nặng: tiếng đập trầm lúc rời nòng, tiếng nổ nhỏ theo sau */
    let n = this.voice("rifle", 0.055, t, e, 0.4, 0.26, 0.08);
    n &&
      (this.hiss(n, "bandpass", 1900, 340, 0.12, 1.7),
      this.osc(n, "square", 210, 46, 0.1, 0.55),
      this.thump(n, 150, 42, 0.13, 0.6),
      this.hiss(n, "highpass", 4e3, 3e3, 0.035, 0.6),
      this.hiss(n, "lowpass", 1300, 160, 0.13, 0.8, 0.065));
  }
  gatling(t, e) {
    let n = this.voice("gat", 0.06, t, e, 0.34, 0.2, 0.06);
    n &&
      (this.hiss(n, "bandpass", 1500, 300, 0.09, 2), this.osc(n, "sawtooth", 150, 50, 0.08, 0.7));
  }
  snipe(t, e) {
    let n = this.voice("snipe", 0.12, t, e, 0.55, 1.1);
    n &&
      (this.hiss(n, "highpass", 6e3, 1200, 0.09, 1.5),
      this.osc(n, "sawtooth", 1900, 90, 0.32, 0.6),
      this.osc(n, "sine", 3200, 400, 0.5, 0.25, 0.02),
      this.thump(n, 190, 45, 0.35, 0.6),
      this.hiss(n, "lowpass", 2400, 200, 0.8, 0.5, 0.03, 0.005, 0.5, 0.7));
  }
  plasma(t, e) {
    let n = this.voice("plasma", 0.1, t, e, 0.45, 0.8);
    n &&
      (this.osc(n, "sawtooth", 140, 900, 0.14, 0.5),
      this.osc(n, "square", 900, 80, 0.42, 0.35, 0.1),
      this.hiss(n, "bandpass", 500, 2600, 0.34, 0.9, 0.05, 0.03, 2, 0.3),
      this.thump(n, 150, 40, 0.4, 0.5, 0.1));
  }
  tank(t, e) {
    let n = this.voice("tank", 0.1, t, e, 0.75, 1.6);
    n &&
      (this.thump(n, 170, 32, 0.75, 1.3),
      this.hiss(n, "lowpass", 3800, 140, 0.7, 1.3, 0, 0.002, 0.7, 0.8),
      this.hiss(n, "highpass", 3e3, 2e3, 0.06, 0.9),
      this.osc(n, "square", 320, 45, 0.2, 0.4),
      this.hiss(n, "bandpass", 900, 700, 0.09, 0.4, 0.42, 0.005, 6));
  }
  cannon(t, e) {
    let n = this.voice("cannon", 0.18, t, e, 1, 3.2, 0.45);
    n &&
      (this.hiss(n, "highpass", 2500, 1500, 0.08, 1.3),
      this.thump(n, 140, 24, 1.7, 1.7),
      this.thump(n, 72, 20, 2.4, 1.2, 0.04),
      this.thump(n, 230, 40, 0.35, 0.9),
      this.hiss(n, "lowpass", 5200, 70, 2.1, 1.6, 0, 0.002, 0.6, 1.2),
      this.hiss(n, "bandpass", 420, 90, 1.5, 0.8, 0.1, 0.02, 0.9, 0.9),
      this.osc(n, "sawtooth", 90, 28, 0.9, 0.5));
  }
  incoming(t, e, n) {
    let i = this.voice("whistle", 0.25, t, e, 0.2, n, 0.2);
    i &&
      (this.osc(i, "sine", 1700, 380, n, 0.7, 0, n * 0.7),
      this.hiss(i, "bandpass", 2600, 500, n, 0.5, 0, n * 0.8, 5));
  }
  flamer(t, e) {
    let n = this.voice("flame", 0.09, t, e, 0.3, 0.45, 0.06);
    n &&
      (this.hiss(n, "bandpass", 420 + si() * 260, 1500, 0.34, 0.7, 0, 0.06, 0.8, 0.2),
      this.hiss(n, "lowpass", 700, 220, 0.4, 1.1, 0, 0.05),
      this.hiss(n, "highpass", 3200, 2200, 0.16, 0.18, 0.05, 0.02));
  }
  flak(t, e) {
    let n = this.voice("flak", 0.075, t, e, 0.36, 0.3, 0.1);
    n &&
      (this.hiss(n, "bandpass", 3200, 700, 0.08, 1.8),
      this.osc(n, "square", 420, 70, 0.1, 0.65),
      this.thump(n, 170, 60, 0.12, 0.6));
  }
  nuke(t, e) {
    let n = this.voice("nuke", 0.7, t, e, 1, 5.5, 0.7);
    if (n) {
      (this.thump(n, 140, 16, 3.6, 2),
        this.thump(n, 62, 17, 4.6, 1.6, 0.12),
        this.thump(n, 300, 40, 0.35, 1.2),
        this.hiss(n, "lowpass", 7e3, 40, 4.4, 2, 0, 0.004, 0.5, 1.6),
        this.hiss(n, "bandpass", 190, 90, 4.2, 1.6, 0.25, 0.7, 1.2, 1.2),
        this.osc(n, "sawtooth", 320, 34, 2.4, 0.4, 0.05, 0.02));
      for (let i = 0; i < 14; i++)
        this.hiss(
          n,
          "bandpass",
          600 + si() * 2200,
          250,
          0.12 + si() * 0.25,
          0.5 * si() + 0.15,
          0.4 + si() * 2.6,
          0.004,
          2.5,
          0.5
        );
    }
  }
  clank(t, e, n) {
    let i = this.voice("clank", 0.08, t, e, 0.4, 0.9, 0.2);
    i &&
      (this.thump(i, 160, 45, 0.3, 0.9),
      this.osc(i, "square", n ? 520 : 240, n ? 780 : 190, 0.2, 0.28, 0.06),
      this.osc(i, "triangle", n ? 780 : 360, n ? 1040 : 300, 0.3, 0.35, 0.2),
      this.hiss(i, "bandpass", 3e3, 1800, 0.12, 0.5, 0, 0.002, 6));
  }
  explosion(t, e, n) {
    if (n >= 3) {
      let i = this.voice("boomXL", 0.09, t, e, 1, 3.4, 0.4);
      if (!i) return;
      (this.thump(i, 118, 20, 2.2, 1.9),
        this.thump(i, 58, 19, 2.9, 1.3, 0.06),
        this.thump(i, 260, 44, 0.3, 1.1),
        this.hiss(i, "lowpass", 6e3, 55, 2.7, 1.9, 0, 0.002, 0.5, 1.4),
        this.hiss(i, "highpass", 1800, 900, 0.16, 1.3));
      for (let r = 0; r < 9; r++)
        this.hiss(
          i,
          "bandpass",
          700 + si() * 2400,
          300,
          0.12 + si() * 0.2,
          0.55 * si() + 0.2,
          0.22 + si() * 1.3,
          0.004,
          2.5,
          0.4
        );
    } else {
      let i = n === 2,
        r = this.voice(
          i ? "boomM" : "boomS",
          i ? 0.07 : 0.06,
          t,
          e,
          i ? 0.6 : 0.42,
          i ? 1.4 : 1,
          0.15
        );
      if (!r) return;
      (this.thump(r, i ? 150 : 190, i ? 28 : 40, i ? 0.8 : 0.45, i ? 1.3 : 1),
        this.hiss(
          r,
          "lowpass",
          i ? 3600 : 4200,
          100,
          i ? 1 : 0.6,
          1.3,
          0,
          0.002,
          0.6,
          i ? 0.8 : 0.4
        ),
        this.hiss(r, "bandpass", 1400, 400, 0.25, 0.5, 0.1, 0.004, 1.4));
    }
  }
  rocket(t, e) {
    let n = this.voice("rocket", 0.09, t, e, 0.34, 0.9);
    n &&
      (this.hiss(n, "bandpass", 350, 3400, 0.5, 1.5, 0, 0.04, 1.1, 0.3),
      this.hiss(n, "lowpass", 900, 200, 0.6, 0.9),
      this.thump(n, 120, 50, 0.22, 0.5));
  }
  volley(t, e) {
    for (let n = 0; n < 4; n++) setTimeout(() => this.rocket(t, e), n * 115);
  }
  drill(t, e) {
    let n = this.voice("drill", 0.12, t, e, 0.24, 0.3, 0.08);
    n &&
      (this.osc(n, "sawtooth", 90, 340, 0.2, 0.8, 0, 0.05),
      this.hiss(n, "bandpass", 2400, 3800, 0.18, 1, 0, 0.02, 4));
  }
  hammer(t, e) {
    let n = this.voice("hammer", 0.14, t, e, 0.7, 1.2, 0.15);
    n &&
      (this.thump(n, 200, 30, 0.8, 1.4),
      this.osc(n, "sawtooth", 700, 60, 0.3, 0.45),
      this.hiss(n, "lowpass", 2800, 120, 0.65, 1.2, 0, 0.002, 0.7, 0.5),
      this.osc(n, "sine", 1250, 800, 0.5, 0.18));
  }
  /* đèn cắt plasma của Thợ Sửa bắn quái */
  denCat(t, e) {
    let n = this.voice("cat", 0.09, t, e, 0.2, 0.3, 0.08);
    n && (this.osc(n, "sawtooth", 1250, 240, 0.11, 0.42), this.hiss(n, "bandpass", 3200, 900, 0.1, 0.9));
  }
  heal(t, e) {
    let n = this.voice("heal", 0.45, t, e, 0.09, 0.5, 0.05);
    n &&
      (this.osc(n, "sine", 620, 930, 0.3, 0.8, 0, 0.06),
      this.osc(n, "sine", 930, 1240, 0.26, 0.4, 0.08, 0.05));
  }
  spit(t, e) {
    let n = this.voice("spit", 0.12, t, e, 0.28, 0.4, 0.08);
    n &&
      (this.hiss(n, "bandpass", 900, 220, 0.24, 1.8, 0, 0.02, 3),
      this.osc(n, "sine", 420, 130, 0.2, 0.5));
  }
  splash(t, e) {
    let n = this.voice("splash", 0.1, t, e, 0.3, 0.6, 0.08);
    n &&
      (this.hiss(n, "bandpass", 1900, 260, 0.4, 1.6, 0, 0.005, 1.8),
      this.thump(n, 130, 45, 0.25, 0.5));
  }
  growl(t, e) {
    let n = this.voice("growl", 0.5, t, e, 0.17, 0.6, 0.05);
    n &&
      (this.osc(n, "sawtooth", 150 + si() * 70, 60, 0.3, 0.8, 0, 0.03),
      this.hiss(n, "bandpass", 700, 250, 0.28, 0.7, 0, 0.03, 3));
  }
  die(t, e, n) {
    if (n) {
      let r = this.voice("diebig", 0.2, t, e, 0.8, 2.2, 0.3);
      if (!r) return;
      (this.osc(r, "sawtooth", 190, 30, 1.6, 0.7, 0, 0.04),
        this.osc(r, "square", 143, 27, 1.4, 0.4, 0.08),
        this.thump(r, 110, 24, 1.4, 1.3, 0.25),
        this.hiss(r, "lowpass", 2400, 80, 1.8, 1.2, 0.1, 0.01, 0.8, 1));
      return;
    }
    let i = this.voice("die", 0.07, t, e, 0.22, 0.25, 0.04);
    i &&
      (this.hiss(i, "bandpass", 1500 + si() * 1200, 250, 0.16, 1.6, 0, 0.003, 2),
      this.osc(i, "triangle", 700 + si() * 400, 120, 0.14, 0.5));
  }
  roar(t, e) {
    let n = this.voice("roar", 1, t, e, 0.9, 3, 0.6);
    if (n) {
      for (let [i, r] of [
        [74, 0],
        [111, 0.03],
        [52, 0.1],
      ])
        this.osc(n, "sawtooth", i * 1.5, i * 0.7, 2.4, 0.5, r, 0.35);
      (this.hiss(n, "bandpass", 260, 520, 2.2, 1.4, 0, 0.5, 2.5, 1.4),
        this.thump(n, 70, 25, 2, 1.1, 0.2));
    }
  }
  smash(t, e, n) {
    let i = this.voice("smash", 0.12, t, e, n ? 0.95 : 0.7, 1.8, 0.2);
    i &&
      (this.thump(i, n ? 100 : 140, 22, n ? 1.4 : 0.8, 1.6),
      this.hiss(i, "lowpass", 2e3, 60, n ? 1.5 : 0.9, 1.4, 0, 0.003, 0.7, 0.8));
  }
  land(t, e) {
    let n = this.voice("land", 0.1, t, e, 0.55, 1.2, 0.15);
    n &&
      (this.thump(n, 130, 30, 0.6, 1.3),
      this.hiss(n, "lowpass", 3e3, 120, 0.7, 1, 0, 0.002, 0.7, 0.5),
      this.hiss(n, "highpass", 2e3, 5e3, 0.5, 0.35, 0.25, 0.06));
  }
  lost(t, e) {
    let n = this.voice("lostunit", 0.2, t, e, 0.5, 1.4, 0.25);
    n &&
      (this.thump(n, 140, 30, 0.9, 1.3),
      this.hiss(n, "lowpass", 3400, 90, 1.1, 1.3, 0, 0.002, 0.6, 0.8),
      this.osc(n, "square", 520, 90, 0.6, 0.25, 0.1));
  }
  thunder(t, e) {
    let n = this.voice("thunder", 0.12, t, e, 0.95, 2.8, 0.45);
    n &&
      (this.hiss(n, "highpass", 5200, 1800, 0.12, 2.2),
      this.hiss(n, "bandpass", 2600, 240, 0.34, 1.8, 0.02, 0.002, 1.2, 0.6),
      this.thump(n, 150, 26, 0.9, 1.6, 0.03),
      this.hiss(n, "lowpass", 1400, 50, 2.3, 1.3, 0.08, 0.05, 0.7, 1.3));
  }
  zap(t, e) {
    let n = this.voice("zap", 0.25, t, e, 0.5, 1, 0.3);
    n &&
      (this.osc(n, "square", 2400, 90, 0.35, 0.45),
      this.hiss(n, "bandpass", 3400, 500, 0.5, 1.3, 0, 0.002, 5, 0.4),
      this.osc(n, "sawtooth", 58, 52, 0.8, 0.6, 0.05, 0.05));
  }
  warp(t, e, n) {
    let i = this.voice("warp", 0.4, t, e, 0.6, 1.8, 0.35);
    i &&
      (this.osc(i, "sine", n ? 90 : 520, n ? 620 : 46, 1.3, 0.9, 0, 0.25),
      this.osc(i, "triangle", n ? 135 : 780, n ? 930 : 69, 1.3, 0.5, 0.04, 0.25),
      this.hiss(i, "bandpass", n ? 300 : 1800, n ? 2200 : 140, 1.4, 0.8, 0, 0.3, 4, 0.8));
  }
  lash(t, e) {
    let n = this.voice("lash", 0.15, t, e, 0.5, 0.6, 0.15);
    n &&
      (this.hiss(n, "bandpass", 400, 3600, 0.18, 1.6, 0, 0.08, 2.5),
      this.hiss(n, "highpass", 3e3, 1500, 0.06, 1.4, 0.18),
      this.thump(n, 170, 45, 0.25, 0.8, 0.18));
  }
  mind(t, e) {
    let n = this.voice("mind", 0.5, t, e, 0.5, 1.6, 0.3);
    if (n) {
      for (let [i, r] of [
        [466, 0],
        [494, 0.02],
        [699, 0.05],
      ])
        this.osc(n, "sine", i, i * 0.7, 1.2, 0.5, r, 0.3);
      this.hiss(n, "bandpass", 1200, 2400, 1, 0.35, 0, 0.5, 8, 0.9);
    }
  }
  stone(t, e, n) {
    let i = this.voice("stone", 0.1, t, e, 0.55, 1.4, 0.2);
    if (i) {
      (this.thump(i, n ? 90 : 150, 28, 0.7, 1.2),
        this.hiss(
          i,
          "lowpass",
          n ? 500 : 2400,
          n ? 1600 : 90,
          0.9,
          1.2,
          0,
          n ? 0.2 : 0.004,
          1,
          0.4
        ));
      for (let r = 0; r < 5; r++)
        this.hiss(i, "bandpass", 700 + si() * 1600, 260, 0.1, 0.5, 0.1 + si() * 0.7, 0.003, 3);
    }
  }
  gust(t) {
    let e = this.voice("gust" + t, 4, void 0, void 0, 0.3, 3.4);
    e &&
      (this.hiss(e, "bandpass", 260, 1100, 3.2, 1.4, 0, 1.4, 1.6, 0.7),
      t === "W02" || t === "W03"
        ? this.hiss(e, "highpass", 3600, 2600, 3, 0.5, 0.3, 1)
        : t === "W05" || t === "W06"
          ? (this.osc(e, "sawtooth", 55, 70, 2.6, 0.5, 0.2, 1),
            this.hiss(e, "highpass", 5e3, 2e3, 0.1, 0.8, 1.4))
          : t === "W07"
            ? this.osc(e, "sine", 190, 240, 3, 0.35, 0.2, 1.4)
            : this.hiss(e, "lowpass", 500, 200, 3, 0.9, 0.2, 1.2));
  }
  fall(t, e) {
    (this.roar(t, e), this.nuke(t, e));
  }
  chime() {
    (this.ui(523, 523, 0.14, 0.11, "triangle"),
      this.ui(659, 659, 0.14, 0.11, "triangle", 0.13),
      this.ui(784, 1046, 0.5, 0.12, "triangle", 0.26));
  }
  ui(t, e, n, i = 0.1, r = "square", o = 0) {
    let a = this.voice("ui" + t + o, 0, void 0, void 0, i, n + o);
    a && this.osc(a, r, t, e, n, 1, o, 0.01);
  }
  siren() {
    let t = this.ctx;
    !t ||
      t.currentTime - (this.lastSiren || -9) < 3.5 ||
      ((this.lastSiren = t.currentTime),
      this.ui(520, 880, 0.35),
      this.ui(520, 880, 0.35, 0.1, "square", 0.45));
  }
  horn() {
    (this.ui(110, 165, 1.3, 0.16, "sawtooth"), this.ui(82, 124, 1.5, 0.14, "sawtooth", 0.05));
  }
  event(t) {
    if (!this.ctx) return;
    let e = t.x,
      n = t.z;
    switch (t.k) {
      case "shot":
        this.rifle(e, n);
        break;
      case "sungluc":
        t.sm ? this.gatling(e, n) : this.rifle(e, n);
        break;
      case "gat":
        this.gatling(e, n);
        break;
      case "snipe":
        this.snipe(e, n);
        break;
      case "mlee": {
        /* báng súng, giáp đập vào vỏ quái */
        let v = this.voice("mlee", 0.09, e, n, t.type === "phao_thu" ? 0.75 : 0.5, 0.6, 0.12);
        v && (this.thump(v, 170, 40, 0.24, 1.2), this.hiss(v, "bandpass", 2200, 420, 0.12, 1.5, 0, 0.002, 2), this.osc(v, "square", 330, 90, 0.09, 0.35));
        break;
      }
      case "xung":
        this.growl(e, n);
        break;
      case "xungno":
        this.smash(e, n, 1);
        break;
      case "plasma":
        this.plasma(e, n);
        break;
      case "tankfire":
        this.tank(e, n);
        break;
      case "tt_gat":
        t.q ? this.gatling(e, n) : this.tank(e, n);
        break;
      case "tt_aa":
      case "t6_flak":
        this.flak(e, n);
        break;
      case "t6_fire":
        t.big ? this.cannon(e, n) : this.tank(e, n);
        break;
      case "t6_hunt":
        this.cannon(e, n);
        break;
      case "t6_launch":
        this.rocket(e, n);
        break;
      case "t6_mboom":
      case "t6_boom":
        this.explosion(e, n, 1);
        break;
      case "t6_land":
      case "t6_pulse":
        this.explosion(e, n, 2);
        break;
      case "tt_pl":
        {
          this.plasma(e, n);
          let v = this.voice("ttpl", 0.5, e, n, 0.8, 1.4);
          v && this.thump(v, 90, 30, 0.9, 1.2);
        }
        break;
      case "tt_plboom":
      case "tt_fboom":
      case "tt_wstomp":
        this.explosion(e, n, 3);
        break;
      case "tt_mboom":
        this.explosion(e, n, 1);
        break;
      case "tt_sam":
        this.rocket(e, n);
        break;
      case "tt_stomp":
        this.explosion(e, n, 2);
      case "tt_step":
      case "tt_quake": {
        let v = this.voice("ttstep", 0.25, e, n, t.k === "tt_quake" ? 1 : 0.85, 1.6, 0.3);
        v && (this.thump(v, 70, 22, 1.4, 1.5), this.thump(v, 140, 40, 0.3, 0.6), this.hiss(v, "lowpass", 700, 80, 0.9, 0.6, 0, 0.004, 0.5));
        break;
      }
      case "tt_fimp":
        this.smash(e, n, 1);
        break;
      case "tt_charge":
      case "tt_rcharge":
        this.warp(e, n, 1);
        break;
      case "cannon":
        (this.cannon(e, n), this.incoming(t.tx, t.tz, t.T));
        break;
      case "incoming":
        this.incoming(t.tx, t.tz, t.T);
        break;
      case "rocket":
        this.rocket(e, n);
        break;
      case "volley":
        this.volley(e, n);
        break;
      case "slash":
        this.drill(e, n);
        break;
      case "hammer":
        this.hammer(e, n);
        break;
      case "cat":
        this.denCat(e, n);
        break;
      case "heal":
        this.heal(e, n);
        break;
      case "spit":
        this.spit(e, n);
        break;
      case "smash":
        this.smash(e, n, t.boss);
        break;
      case "leap":
        this.growl(e, n);
        break;
      case "roar":
        this.roar(e, n);
        break;
      case "land":
        (this.land(e, n), this.explosion(e, n, t.r > 22 ? 3 : t.r > 14 ? 2 : 1));
        break;
      case "die":
        this.die(e, n, t.type === "cu" || t.type === "chua");
        break;
      case "at_shot":
        this.plasma(e, n);
        break;
      case "at_wave":
        this.land(e, n);
        break;
      case "at_boom":
        this.explosion(e, n, 2);
        break;
      case "at_charge":
        this.warp(e, n, 1);
        break;
      case "at_beam":
        (this.plasma(e, n), this.thunder(e, n));
        break;
      case "inf_fire":
        this.flamer(e, n);
        break;
      case "inf_cast":
        t.s === "F" ? this.roar(e, n) : this.flamer(e, n);
        break;
      case "pr_slash":
        this.drill(e, n);
        break;
      case "pr_hit":
        this.clank(e, n, 1);
        break;
      case "pr_bash":
        t.big ? this.smash(e, n, !1) : this.hammer(e, n);
        break;
      case "pr_thrust":
        t.big ? this.hammer(e, n) : this.drill(e, n);
        break;
      case "pr_cast":
        t.s === "F" ? this.warp(e, n, 1) : t.s === "A" && this.growl(e, n);
        break;
      case "pr_block":
        this.zap(e, n);
        break;
      case "ct_charge":
        this.warp(e, n, 1);
        break;
      case "ct_beam":
        (this.plasma(e, n), this.thunder(e, n), this.explosion(e, n, 2));
        break;
      case "down":
        this.lost(e, n);
        break;
      case "flame":
        this.flamer(e, n);
        break;
      case "aa":
        this.flak(e, n);
        break;
      case "place":
        this.clank(e, n, !1);
        break;
      case "mine":
        (this.ui(392, 587, 0.22, 0.1, "triangle"), this.clank(e, n, !0));
        break;
      case "mineset":
        (this.clank(e, n, !0), this.drill(e, n), this.ui(392, 784, 0.35, 0.1, "triangle", 0.12));
        break;
      case "minelost":
        (this.ui(330, 165, 0.4, 0.12, "sawtooth"), this.lost(e, n));
        break;
      case "pack":
        (this.clank(e, n, !0), this.ui(220, 520, 0.5, 0.12, "sawtooth"));
        break;
      case "sealed":
        (this.sealT || 0) < performance.now() &&
          ((this.sealT = performance.now() + 160), this.clank(e, n, !1));
        break;
      case "relaunch":
        (this.ui(90, 700, 1.1, 0.18, "sawtooth"), this.ui(60, 320, 1.2, 0.16, "square", 0.1));
        break;
      case "tgplace":
        (this.clank(e, n, !0), this.ui(196, 262, 0.2, 0.08, "triangle"));
        break;
      case "tgup":
      case "tgsell":
      case "lcin":
        (this.tgT || 0) < performance.now() && ((this.tgT = performance.now() + 90), this.clank(e, n, !1));
        break;
      case "tghit":
        this.smash(e, n, !1);
        break;
      case "tgdown":
        this.explosion(e, n, 1);
        this.clank(e, n, !0);
        break;
      case "lcgun":
        this.gatling(e, n);
        break;
      case "tjob":
        (this.clank(e, n, !0), this.drill(e, n));
        break;
      case "tdone":
        (this.clank(e, n, !0), this.ui(196, 392, 0.5, 0.14, "triangle"), this.ui(294, 587, 0.5, 0.12, "triangle", 0.22));
        break;
      case "built":
      case "spawn":
        this.clank(e, n, !0);
        break;
      case "bdown":
        this.explosion(e, n, 3);
        break;
      case "wipe":
        this.nuke(e, n);
        break;
      case "tia":
        (this.ui(70, 640, 3.9, 0.13, "sawtooth"), this.ui(140, 1280, 3.8, 0.05, "triangle", 0.1), this.zap(e, n));
        break;
      case "tiano":
        (this.nuke(e, n), this.thunder(e, n), this.ui(1400, 60, 1.5, 0.16, "sawtooth"));
        break;
      case "upgrade":
        (this.ui(440, 880, 0.18, 0.14, "triangle"),
          this.ui(660, 1320, 0.3, 0.12, "triangle", 0.14));
        break;
      case "bigslam":
        this.smash(e, n, !0);
        break;
      case "spike":
      case "burst":
      case "crush":
        this.smash(e, n, !1);
        break;
      case "brood":
        this.roar(e, n);
        break;
      case "pounce":
        this.growl(e, n);
        break;
      case "lightning":
        this.thunder(e, n);
        break;
      case "emp":
      case "chain":
        this.zap(e, n);
        break;
      case "singularity":
        this.warp(e, n, !1);
        break;
      case "gravity":
      case "mirror":
      case "dome":
        this.warp(e, n, !0);
        break;
      case "invert":
        this.warp(e, n, !1);
        break;
      case "hook":
        this.lash(e, n);
        break;
      case "venom":
        this.spit(e, n);
        break;
      case "psy":
        this.mind(e, n);
        break;
      case "wallup":
        this.stone(e, n, !0);
        break;
      case "walldown":
      case "dirt":
      case "slam":
        this.stone(e, n, !1);
        break;
      case "weather":
        t.phase === "active" && this.gust(t.id);
        break;
      case "bossdown":
        this.fall(e, n);
        break;
      case "researched":
        this.chime();
        break;
      case "boom":
        t.ammo === "hat_nhan" && t.kind === "arty"
          ? this.nuke(e, n)
          : t.kind === "arty" || t.kind === "strike"
            ? this.explosion(e, n, 3)
            : t.kind === "tank"
              ? this.explosion(e, n, 2)
              : t.kind === "acid"
                ? this.splash(e, n)
                : this.explosion(e, n, 1);
        break;
    }
  }
};
