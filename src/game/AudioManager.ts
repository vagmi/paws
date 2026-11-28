// Tiny Web Audio retro synth: every jump, zap and wormhole fix makes a sound
// with zero audio files. (Freesound files can be layered in later.)

type Wave = OscillatorType;

class Synth {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicTimer: number | null = null;
  muted = false;

  constructor() {
    try {
      this.muted = localStorage.getItem("pnp-muted") === "1";
    } catch {
      /* storage blocked: default to sound on */
    }
  }

  private ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  unlock() {
    this.ensure();
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.5;
    try {
      localStorage.setItem("pnp-muted", m ? "1" : "0");
    } catch {
      /* ignore */
    }
  }

  private tone(freq: number, dur: number, type: Wave = "square", vol = 0.15, slideTo?: number, delay = 0) {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private noise(dur: number, vol = 0.2, cutoff = 1500) {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = cutoff;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(this.master);
    src.start();
  }

  jump() { this.tone(280, 0.14, "square", 0.12, 620); }
  doubleJump() { this.tone(420, 0.12, "square", 0.1, 900); }
  bark() { this.noise(0.14, 0.35, 1800); this.tone(200, 0.12, "sawtooth", 0.14, 90); }
  zap() { this.tone(1500, 0.12, "square", 0.08, 260); }
  enemyHit() { this.tone(520, 0.06, "square", 0.08, 260); }
  enemyDie() { this.noise(0.3, 0.3, 900); this.tone(300, 0.25, "triangle", 0.12, 60); }
  hurt() { this.tone(240, 0.3, "sawtooth", 0.16, 70); }
  ink() { this.tone(240, 0.12, "triangle", 0.08, 140); }
  shieldPop() { this.noise(0.2, 0.2, 4000); this.tone(900, 0.15, "sine", 0.12, 300); }
  power() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.1, "square", 0.1, undefined, i * 0.07)); }
  fix() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.14, "square", 0.1, undefined, i * 0.08)); }
  wrong() { this.tone(150, 0.3, "square", 0.12, 110); }
  click() { this.tone(660, 0.05, "square", 0.08); }
  open() { this.tone(200, 0.4, "sine", 0.12, 800); }
  boss() { this.noise(0.8, 0.4, 500); [196, 147, 98].forEach((f, i) => this.tone(f, 0.3, "sawtooth", 0.14, undefined, i * 0.2)); }
  win() { [523, 659, 784, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, "square", 0.12, undefined, i * 0.13)); }

  /** Simple looping chiptune. pattern 0 = junkyard, 1 = mothership */
  startMusic(pattern = 0) {
    this.stopMusic();
    const bass = pattern === 0 ? [110, 110, 165, 147, 131, 131, 165, 196] : [98, 98, 117, 110, 87, 87, 131, 117];
    const arp = pattern === 0 ? [440, 554, 659, 554] : [392, 466, 587, 466];
    let step = 0;
    const tick = () => {
      if (this.muted) { step++; return; }
      const b = bass[Math.floor(step / 2) % bass.length];
      if (step % 2 === 0) this.tone(b, 0.22, "triangle", 0.11);
      this.tone(arp[step % arp.length] * (Math.floor(step / 16) % 2 ? 1.5 : 1), 0.08, "square", 0.025);
      step++;
    };
    this.musicTimer = window.setInterval(tick, 160);
  }

  stopMusic() {
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
  }
}

export const sfx = new Synth();
