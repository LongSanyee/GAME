export class FixedStepLoop {
  constructor(step, render, fixedDt = 1 / 60) {
    this.step = step;
    this.render = render;
    this.fixedDt = fixedDt;
    this.accumulator = 0;
    this.last = 0;
    this.running = false;
    this.boundFrame = (ts) => this.frame(ts);
  }

  start() {
    this.running = true;
    requestAnimationFrame(this.boundFrame);
  }

  stop() {
    this.running = false;
  }

  frame(timestampMs) {
    if (!this.running) return;
    const now = timestampMs / 1000;
    if (!this.last) this.last = now;
    const delta = Math.min(0.1, now - this.last);
    this.last = now;
    this.accumulator += delta;

    while (this.accumulator >= this.fixedDt) {
      this.step(this.fixedDt);
      this.accumulator -= this.fixedDt;
    }

    this.render(this.accumulator / this.fixedDt);
    requestAnimationFrame(this.boundFrame);
  }
}
