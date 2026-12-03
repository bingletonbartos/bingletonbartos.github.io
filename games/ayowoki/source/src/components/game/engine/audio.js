export class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuf = null;
    this.ambientOn = false;
    this.voiceUrl = null;
  }

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.6;
    this.master.connect(this.ctx.destination);
  }

  resume() {
    this.init();
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }

  setVoice(url) {
    this.voiceUrl = url;
  }

  noise() {
    if (!this.noiseBuf) {
      const len = Math.floor(this.ctx.sampleRate);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    return src;
  }

  // His laugh: the uploaded hee hee, pitch-shifted per use.
  laugh(rate = 1, vol = 0.85, pan = 0) {
    if (!this.voiceUrl) {
      this.giggle(false);
      return;
    }
    try {
      const clip = new Audio(this.voiceUrl);
      clip.volume = Math.max(0, Math.min(1, vol));
      clip.playbackRate = rate;
      if (window.location.protocol !== "file:" && this.ctx && this.master && typeof this.ctx.createMediaElementSource === "function") {
        const source = this.ctx.createMediaElementSource(clip);
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-1, Math.min(1, pan));
        source.connect(panner);
        panner.connect(this.master);
      }
      clip.play().catch(() => this.giggle(false));
    } catch (e) {
      this.giggle(false);
    }
  }

  step(vol = 1) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const src = this.noise();
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 640;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.05 * vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t);
    src.stop(t + 0.15);
  }

  scream() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;

    [880, 1180, 1490].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.7, t + 0.16);
      osc.frequency.exponentialRampToValueAtTime(f * 0.45, t + 1.1);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.15 - i * 0.03, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 1.25);
    });

    const n = this.noise();
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2400, t);
    bp.frequency.exponentialRampToValueAtTime(900, t + 0.9);
    bp.Q.value = 0.8;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.26, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
    n.connect(bp);
    bp.connect(ng);
    ng.connect(this.master);
    n.start(t);
    n.stop(t + 1.05);

    this.laugh(1.4, 1);
  }

  giggle(close = false) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime;
    const vol = close ? 0.2 : 0.1;
    for (let i = 0; i < 3; i++) {
      const t = t0 + i * 0.17;
      const osc = this.ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(540 - i * 45, t);
      osc.frequency.exponentialRampToValueAtTime(300 - i * 20, t + 0.12);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(close ? 0.2 : 0.1, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.15);
    }
  }

  whistle() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.linearRampToValueAtTime(1520, t + 0.12);
    osc.frequency.linearRampToValueAtTime(1120, t + 0.3);
    osc.frequency.linearRampToValueAtTime(1680, t + 0.44);
    osc.frequency.linearRampToValueAtTime(880, t + 0.62);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.14, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.64);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.66);
  }

  pickup() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [880, 1320].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      const start = t + i * 0.09;
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.13, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.4);
      osc.connect(g);
      g.connect(this.master);
      osc.start(start);
      osc.stop(start + 0.42);
    });
  }

  locked() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "square";
    osc.frequency.value = 150;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  crash() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const n = this.noise();
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1200;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    n.connect(hp);
    hp.connect(g);
    g.connect(this.master);
    n.start(t);
    n.stop(t + 0.52);

    const thump = this.ctx.createOscillator();
    thump.type = "sine";
    thump.frequency.setValueAtTime(120, t);
    thump.frequency.exponentialRampToValueAtTime(45, t + 0.3);
    const tg = this.ctx.createGain();
    tg.gain.setValueAtTime(0.2, t);
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    thump.connect(tg);
    tg.connect(this.master);
    thump.start(t);
    thump.stop(t + 0.36);
  }

  sting() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [660, 700, 940].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.4, t + 0.9);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.07, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + i * 0.01);
      osc.stop(t + 1);
    });
  }

  heart(intensity = 0.5) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [0, 0.17].forEach((offset) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(62, t + offset);
      osc.frequency.exponentialRampToValueAtTime(38, t + offset + 0.12);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t + offset);
      g.gain.exponentialRampToValueAtTime(0.05 + intensity * 0.1, t + offset + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.2);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + offset);
      osc.stop(t + offset + 0.22);
    });
  }

  crash() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const n = this.noise();
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1200;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    n.connect(hp);
    hp.connect(g);
    g.connect(this.master);
    n.start(t);
    n.stop(t + 0.52);

    const thump = this.ctx.createOscillator();
    thump.type = "sine";
    thump.frequency.setValueAtTime(120, t);
    thump.frequency.exponentialRampToValueAtTime(45, t + 0.3);
    const tg = this.ctx.createGain();
    tg.gain.setValueAtTime(0.2, t);
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    thump.connect(tg);
    tg.connect(this.master);
    thump.start(t);
    thump.stop(t + 0.36);
  }

  sting() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [660, 700, 940].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.4, t + 0.9);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.07, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + i * 0.01);
      osc.stop(t + 1);
    });
  }

  heart(intensity = 0.5) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [0, 0.17].forEach((offset) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(62, t + offset);
      osc.frequency.exponentialRampToValueAtTime(38, t + offset + 0.12);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t + offset);
      g.gain.exponentialRampToValueAtTime(0.05 + intensity * 0.1, t + offset + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.2);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + offset);
      osc.stop(t + offset + 0.22);
    });
  }

  caught() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 1.4);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.2, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 1.7);

    const n = this.noise();
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(2200, t);
    lp.frequency.exponentialRampToValueAtTime(180, t + 1.2);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.2, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
    n.connect(lp);
    lp.connect(ng);
    ng.connect(this.master);
    n.start(t);
    n.stop(t + 1.4);
  }

  win() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [440, 554, 659, 880].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      const start = t + i * 0.13;
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.11, start + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.7);
      osc.connect(g);
      g.connect(this.master);
      osc.start(start);
      osc.stop(start + 0.72);
    });
  }

  ambient() {
    if (!this.ctx || this.ambientOn) return;
    this.ambientOn = true;
    const t = this.ctx.currentTime;

    const drone = this.ctx.createGain();
    drone.gain.value = 0.035;
    drone.connect(this.master);

    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 220;
    lp.connect(drone);

    [55, 55.6, 82.5].forEach((f) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.value = 0.5;
      osc.connect(g);
      g.connect(lp);
      osc.start(t);
    });

    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.018;
    lfo.connect(lfoGain);
    lfoGain.connect(drone.gain);
    lfo.start(t);
  }


  drawer(opening = true) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const n = this.noise();
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(opening ? 620 : 420, t);
    lp.frequency.exponentialRampToValueAtTime(170, t + 0.32);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(opening ? 0.12 : 0.08, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
    n.connect(lp);
    lp.connect(g);
    g.connect(this.master);
    n.start(t);
    n.stop(t + 0.38);
  }

  door(opening = true) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(opening ? 180 : 250, t);
    osc.frequency.exponentialRampToValueAtTime(opening ? 72 : 115, t + 0.62);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.035);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.68);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.7);
    if (opening) this.crash();
  }

  creak(intensity = 0.4) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(95 + Math.random() * 30, t);
    osc.frequency.exponentialRampToValueAtTime(260 + Math.random() * 80, t + 0.18);
    osc.frequency.exponentialRampToValueAtTime(58 + Math.random() * 18, t + 0.72);
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 620;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.035 + intensity * 0.055, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.78);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.8);
  }

  enemyStep(intensity = 0.3, pan = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(72, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + 0.18);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.025 + intensity * 0.05, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    const panner = this.ctx.createStereoPanner();
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    osc.connect(gain);
    gain.connect(panner);
    panner.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  distantFootsteps(intensity = 0.25) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [0, 0.32, 0.67].forEach((offset, index) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(64 - index * 5, t + offset);
      osc.frequency.exponentialRampToValueAtTime(31, t + offset + 0.16);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t + offset);
      g.gain.exponentialRampToValueAtTime(0.018 + intensity * 0.04, t + offset + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.2);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t + offset);
      osc.stop(t + offset + 0.22);
    });
  }

  distant(intensity = 0.25) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(310, t);
    osc.frequency.exponentialRampToValueAtTime(95, t + 1.15);
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 460;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.025 + intensity * 0.04, t + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 1.25);
  }

  stun() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "square";
    osc.frequency.setValueAtTime(920, t);
    osc.frequency.exponentialRampToValueAtTime(210, t + 0.22);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.28);
    const n = this.noise();
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2400;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.11, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    n.connect(hp);
    hp.connect(ng);
    ng.connect(this.master);
    n.start(t);
    n.stop(t + 0.2);
  }
}