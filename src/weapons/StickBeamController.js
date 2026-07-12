import { BaseWeaponController } from "./BaseWeaponController.js";
import { BeamOrbProjectile } from "../projectiles/BeamOrbProjectile.js";
import { normalize } from "../utils/vector2.js";
import { Events } from "../core/events.js";

export class StickBeamController extends BaseWeaponController {
  constructor(config) {
    super("stick", config);
    this.fireTimer = 0;
  }

  update(dt, world, owner, enemy) {
    this.fireTimer -= dt;
    if (this.fireTimer > 0) return;
    this.fireTimer = 1 / (this.config.fireRate * owner.statBlock.attackSpeed);
    const dir = normalize({ x: enemy.position.x - owner.position.x, y: enemy.position.y - owner.position.y });
    const orb = new BeamOrbProjectile({
      id: world.nextId("beam"),
      ownerId: owner.id,
      teamId: owner.team.id,
      position: {
        x: owner.position.x + dir.x * (owner.physicsBody.radius + 2),
        y: owner.position.y + dir.y * (owner.physicsBody.radius + 2),
      },
      velocity: { x: dir.x * this.config.speed, y: dir.y * this.config.speed },
      radius: this.config.radius,
      damage: this.config.damage * owner.statBlock.damage,
      knockback: this.config.knockback,
      ttl: this.config.ttl,
      meta: { trailColor: "rgba(76,174,255,0.75)", homing: true },
    });
    world.projectiles.push(orb);
    world.eventBus.emit(Events.ProjectileSpawnedEvent, {
      ownerId: owner.id,
      projectileId: orb.id,
      weaponType: this.type,
      spawnPos: { ...orb.position },
    });
  }

  getRuntimeStats() {
    return {
      damage: this.config.damage,
      attackSpeed: this.config.fireRate,
    };
  }
}
