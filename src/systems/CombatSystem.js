import { Events } from "../core/events.js";

export class CombatSystem {
  constructor(world) {
    this.world = world;
    this.hitRegistry = new Map();
    world.eventBus.on(Events.HitEvent, (evt) => this.onHit(evt));
  }

  onHit(evt) {
    const key = `${evt.sourceId}:${evt.targetId}`;
    const current = this.world.time;
    const last = this.hitRegistry.get(key) ?? -999;
    if (current - last < (evt.tickCooldown ?? 0)) return;
    this.hitRegistry.set(key, current);

    const target = this.world.orbs.find((o) => o.id === evt.targetId);
    const attacker = this.world.orbs.find((o) => o.id === evt.attackerId);
    if (!target || !attacker || target.health.current <= 0) return;

    const oldHealth = target.health.current;
    const finalDamage = Math.max(1, Math.round(evt.baseDamage));
    target.health.current = Math.max(0, target.health.current - finalDamage);
    target.physicsBody.velocity.x += evt.normal.x * evt.knockback;
    target.physicsBody.velocity.y += evt.normal.y * evt.knockback;

    this.world.eventBus.emit(Events.DamageAppliedEvent, {
      targetId: target.id,
      finalDamage,
      newHealth: target.health.current,
      hitPoint: evt.hitPoint,
      weaponType: evt.weaponType,
      knockback: evt.knockback,
    });
    this.world.eventBus.emit(Events.OrbHealthChangedEvent, {
      orbId: target.id,
      oldHealth,
      newHealth: target.health.current,
    });
    this.world.eventBus.emit(Events.ParticleBurstEvent, {
      presetId: evt.weaponType,
      worldPos: evt.hitPoint,
      normal: evt.normal,
      count: evt.heavy ? 22 : 10,
    });
    if (evt.heavy || evt.weaponType === "axe") {
      this.world.eventBus.emit(Events.ScreenShakeEvent, {
        intensity: 5,
        duration: 0.12,
        sourcePos: evt.hitPoint,
        reason: "axe_impact",
      });
    }
  }
}
