import { Events } from "../core/events.js";
import { distance, normalize, sub } from "../utils/vector2.js";

export class CollisionSystem {
  update(world) {
    for (const hit of world.hitboxes) {
      for (const orb of world.orbs) {
        if (orb.team.id === hit.teamId) continue;
        const d = distance(hit.position, orb.position);
        if (d <= hit.radius + orb.hurtbox.radius) {
          const normal = normalize(sub(orb.position, hit.position));
          world.eventBus.emit(Events.HitEvent, {
            attackerId: hit.ownerId,
            targetId: orb.id,
            weaponType: hit.weaponType,
            hitPoint: { ...hit.position },
            normal,
            baseDamage: hit.damage,
            knockback: hit.knockback,
            tickCooldown: hit.tickCooldown ?? 0,
            sourceId: hit.sourceId,
            heavy: hit.heavy ?? false,
            color: hit.color,
            tickIndex: world.tick,
          });
        }
      }
    }

    for (const p of world.projectiles) {
      for (const orb of world.orbs) {
        if (!p.alive || p.teamId === orb.team.id) continue;
        const d = distance(p.position, orb.position);
        if (d <= p.radius + orb.hurtbox.radius) {
          const normal = normalize(sub(orb.position, p.position));
          world.eventBus.emit(Events.HitEvent, {
            attackerId: p.ownerId,
            targetId: orb.id,
            weaponType: p.weaponType,
            hitPoint: { ...p.position },
            normal,
            baseDamage: p.damage,
            knockback: p.knockback,
            tickCooldown: p.weaponType === "stick" ? 0.03 : 0,
            sourceId: p.id,
            heavy: Boolean(p.meta.heavy),
            color: p.meta.trailColor,
            tickIndex: world.tick,
          });
          if (p.weaponType !== "axe") p.alive = false;
        }
      }
    }
  }
}
