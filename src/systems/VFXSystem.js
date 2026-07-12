import { Events } from "../core/events.js";
import { randomIn } from "../utils/vector2.js";
import { vfxPresets } from "../data/vfxPresets.js";

export class VFXSystem {
  constructor(world) {
    this.world = world;
    this.floatingTexts = [];
    this.particles = [];

    world.eventBus.on(Events.DamageAppliedEvent, (evt) => {
      this.world.eventBus.emit(Events.FloatingTextEvent, {
        text: `${evt.finalDamage}`,
        worldPos: evt.hitPoint,
        color: "#f4f7ff",
        style: "damage",
      });
    });

    world.eventBus.on(Events.AxeCatchEvent, (evt) => {
      this.world.eventBus.emit(Events.FloatingTextEvent, {
        text: "+CATCH",
        worldPos: evt.catchPos,
        color: "#ffd166",
        style: "catch",
      });
    });

    world.eventBus.on(Events.FloatingTextEvent, (evt) => {
      this.floatingTexts.push({
        text: evt.text,
        pos: { ...evt.worldPos },
        color: evt.color,
        life: 0.85,
        maxLife: 0.85,
      });
    });

    world.eventBus.on(Events.ParticleBurstEvent, (evt) => {
      const preset = vfxPresets[evt.presetId] ?? { color: "#ffffff", size: 2, count: 10 };
      const count = evt.count ?? preset.count;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          pos: { ...evt.worldPos },
          vel: { x: randomIn(-140, 140), y: randomIn(-140, 140) },
          life: randomIn(0.25, 0.7),
          maxLife: 0.7,
          color: preset.color,
          size: randomIn(1, preset.size),
        });
      }
    });

    world.eventBus.on(Events.ScreenShakeEvent, (evt) => {
      world.cameraShake.time = Math.max(world.cameraShake.time, evt.duration);
      world.cameraShake.intensity = Math.max(world.cameraShake.intensity, evt.intensity);
    });
  }

  update(dt) {
    for (const t of this.floatingTexts) {
      t.life -= dt;
      t.pos.y -= 26 * dt;
    }
    this.floatingTexts = this.floatingTexts.filter((t) => t.life > 0);

    for (const p of this.particles) {
      p.life -= dt;
      p.pos.x += p.vel.x * dt;
      p.pos.y += p.vel.y * dt;
      p.vel.x *= 0.95;
      p.vel.y *= 0.95;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  render(ctx) {
    for (const p of this.particles) {
      const alpha = p.life / p.maxLife;
      ctx.fillStyle = `${p.color}${Math.floor(alpha * 255)
        .toString(16)
        .padStart(2, "0")}`;
      ctx.beginPath();
      ctx.arc(p.pos.x, p.pos.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const t of this.floatingTexts) {
      const alpha = Math.max(0, t.life / t.maxLife);
      ctx.fillStyle = `${t.color}${Math.floor(alpha * 255)
        .toString(16)
        .padStart(2, "0")}`;
      ctx.font = t.text === "+CATCH" ? "bold 16px Inter, Arial" : "bold 15px Inter, Arial";
      ctx.textAlign = "center";
      ctx.fillText(t.text, t.pos.x, t.pos.y);
    }
  }
}
