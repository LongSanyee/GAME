import { BaseWeaponController } from "./BaseWeaponController.js";
import { DaggerProjectile } from "../projectiles/DaggerProjectile.js";
import { Events } from "../core/events.js";
import { normalize } from "../utils/vector2.js";

export class StasisController extends BaseWeaponController {
  constructor(config) {
    super("stasis", config);
    this.state = "Charge";
    this.timer = config.chargeTime;
    this.batch = [];
    this.didMultiply = false;
  }

  transition(world, owner, to) {
    world.eventBus.emit(Events.WeaponStateChangedEvent, {
      ownerId: owner.id,
      weaponType: this.type,
      fromState: this.state,
      toState: to,
    });
    this.state = to;
  }

  spawnDaggers(world, owner, enemy, count) {
    const spread = Math.PI / 2;
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const angle = -spread / 2 + spread * t;
      const base = normalize({ x: enemy.position.x - owner.position.x, y: enemy.position.y - owner.position.y });
      const rotated = {
        x: base.x * Math.cos(angle) - base.y * Math.sin(angle),
        y: base.x * Math.sin(angle) + base.y * Math.cos(angle),
      };
      const dagger = new DaggerProjectile({
        id: world.nextId("dagger"),
        ownerId: owner.id,
        teamId: owner.team.id,
        position: { ...owner.position },
        velocity: { x: rotated.x * this.config.initialSpeed, y: rotated.y * this.config.initialSpeed },
        radius: 6,
        damage: this.config.damage * owner.statBlock.damage,
        ttl: 5,
        knockback: 55,
        meta: { phase: "outbound", trailColor: "#ff66e0" },
      });
      world.projectiles.push(dagger);
      this.batch.push(dagger.id);
      world.eventBus.emit(Events.ProjectileSpawnedEvent, {
        ownerId: owner.id,
        projectileId: dagger.id,
        weaponType: this.type,
        spawnPos: { ...dagger.position },
      });
    }
  }

  update(dt, world, owner, enemy) {
    this.timer -= dt;
    if (this.state === "Charge" && this.timer <= 0) {
      this.transition(world, owner, "FireBurst");
      this.spawnDaggers(world, owner, enemy, this.config.count);
      this.timer = this.config.fireTime;
    } else if (this.state === "FireBurst" && this.timer <= 0) {
      this.transition(world, owner, "StasisHold");
      this.timer = this.config.stasisTime;
      this.didMultiply = false;
      for (const p of world.projectiles) {
        if (this.batch.includes(p.id) && p.alive) {
          p.meta.phase = "stasis";
          p.velocity.x = 0;
          p.velocity.y = 0;
        }
      }
    } else if (this.state === "StasisHold") {
      if (!this.didMultiply && this.timer <= this.config.stasisTime * 0.5) {
        this.didMultiply = true;
        const extras = [];
        for (const id of this.batch) {
          const p = world.projectiles.find((proj) => proj.id === id && proj.alive);
          if (!p) continue;
          const offset = 14;
          for (const side of [-1, 1]) {
            extras.push(
              new DaggerProjectile({
                id: world.nextId("dagger"),
                ownerId: owner.id,
                teamId: owner.team.id,
                position: { x: p.position.x + side * offset, y: p.position.y + side * offset },
                velocity: { x: 0, y: 0 },
                radius: 5,
                damage: this.config.damage * 0.7 * owner.statBlock.damage,
                ttl: 4,
                knockback: 45,
                meta: { phase: "stasis", trailColor: "#ff99ee" },
              }),
            );
          }
        }
        for (const e of extras) {
          world.projectiles.push(e);
          this.batch.push(e.id);
        }
      }

      if (this.timer <= 0) {
        this.transition(world, owner, "TrackRelease");
        this.timer = this.config.releaseTime;
        for (const p of world.projectiles) {
          if (!this.batch.includes(p.id) || !p.alive) continue;
          p.meta.phase = "release";
        }
      }
    } else if (this.state === "TrackRelease") {
      for (const p of world.projectiles) {
        if (!this.batch.includes(p.id) || !p.alive) continue;
        const dir = normalize({ x: enemy.position.x - p.position.x, y: enemy.position.y - p.position.y });
        p.velocity.x = dir.x * this.config.releaseSpeed;
        p.velocity.y = dir.y * this.config.releaseSpeed;
      }
      if (this.timer <= 0) {
        this.transition(world, owner, "Recover");
        this.timer = this.config.recoverTime / owner.statBlock.attackSpeed;
      }
    } else if (this.state === "Recover" && this.timer <= 0) {
      this.batch.length = 0;
      this.transition(world, owner, "Charge");
      this.timer = this.config.chargeTime / owner.statBlock.attackSpeed;
    }
  }

  getRuntimeStats() {
    const cycle = this.config.chargeTime + this.config.fireTime + this.config.stasisTime + this.config.releaseTime + this.config.recoverTime;
    const elapsed = Math.max(0, cycle - this.timer);
    const pct = Math.min(100, Math.round((elapsed / cycle) * 100));
    return {
      damage: this.config.damage,
      attackSpeed: this.config.count / cycle,
      charge: pct,
      state: this.state,
    };
  }
}
