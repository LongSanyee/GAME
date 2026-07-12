export class SoundSystem {
  constructor(world) {
    this.world = world;
    this.ctx = null;
    this.last = new Map();
    this.gates = {
      bladesman: 0,
      axe: 0,
      stasis: 0,
      orbPulse: 0,
    };

    this.tryUnlock = this.tryUnlock.bind(this);
    window.addEventListener("pointerdown", this.tryUnlock, { passive: true });
    window.addEventListener("keydown", this.tryUnlock, { passive: true });

    this.world.eventBus.on?.("tick", () => {});

    const originalEmit = this.world.eventBus.emit.bind(this.world.eventBus);
    this.world.eventBus.emit = (eventType, payload) => {
      this.onEvent(eventType, payload);
      return originalEmit(eventType, payload);
    };
  }

  tryUnlock() {
    if (!this.ctx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
  }

  onEvent(eventType) {
    this.tryUnlock();
    const t = this.world.time;
    if (!this.ctx || this.ctx.state !== "running") return;

    if (eventType?.includes("Damage") || eventType?.includes("Hit")) {
      this.soundOrbPulse();
      return;
    }

    if (eventType?.includes("Axe")) {
      if (t - this.gates.axe > 0.12) {
        this.gates.axe = t;
        this.soundAxe();
      }
      return;
    }

    if (eventType?.includes("Stasis") || eventType?.includes("Beam")) {
      if (t - this.gates.stasis > 0.2) {
        this.gates.stasis = t;
        this.soundBow();
      }
      return;
    }

    if (eventType?.includes("WeaponState")) {
      if (t - this.gates.bladesman > 0.08) {
        this.gates.bladesman = t;
        this.soundSword();
      }
    }
  }

  tone({ type = "sine", freq = 440, dur = 0.1, gain = 0.05, glideTo = null }) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gain, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  noise({ dur = 0.06, gain = 0.03, hp = 700 }) {
    if (!this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = hp;

    const g = this.ctx.createGain();
    const now = this.ctx.currentTime;
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter).connect(g).connect(this.ctx.destination);
    src.start(now);
    src.stop(now + dur);
  }

  soundSword() {
    this.noise({ dur: 0.045, gain: 0.012, hp: 1800 });
    this.tone({ type: "triangle", freq: 820, glideTo: 560, dur: 0.08, gain: 0.03 });
  }

  soundAxe() {
    this.noise({ dur: 0.07, gain: 0.022, hp: 520 });
    this.tone({ type: "sawtooth", freq: 220, glideTo: 130, dur: 0.1, gain: 0.04 });
  }

  soundBow() {
    this.tone({ type: "square", freq: 540, glideTo: 760, dur: 0.06, gain: 0.025 });
    this.tone({ type: "sine", freq: 980, glideTo: 760, dur: 0.08, gain: 0.015 });
  }

  soundOrbPulse() {
    this.tone({ type: "sine", freq: 300, glideTo: 420, dur: 0.07, gain: 0.02 });
  }
}
