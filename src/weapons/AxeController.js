import { BaseWeaponController } from "./BaseWeaponController.js";
import { AxeProjectile } from "../projectiles/AxeProjectile.js";
import { Events } from "../core/events.js";
import { normalize, distance, lerpVec } from "../utils/vector2.js";

export class AxeController extends BaseWeaponController {
  constructor(config) {
    super("axe", config);
    this.state = "READY";
    this.cooldown = 0;
    this.projectileId = null;
    this.remainingBounces = config.maxBounces;
    this.flightTimer = 0;
    this.returnTimer = 0;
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

  projectile(world) {
    return world.projectiles.find((p) => p.id === this.projectileId && p.alive);
  }

  throw(world, owner, enemy) {
    const dir = normalize({ x: enemy.position.x - owner.position.x, y: enemy.position.y - owner.position.y });
    const axe = new AxeProjectile({
      id: world.nextId("axe"),
      ownerId: owner.id,
      teamId: owner.team.id,
      position: {
        x: owner.position.x + dir.x * (owner.physicsBody.radius + 10),
        y: owner.position.y + dir.y * (owner.physicsBody.radius + 10),
      },
      velocity: { x: dir.x * this.config.throwSpeed, y: dir.y * this.config.throwSpeed },
      radius: 12,
      damage: this.config.damage * owner.statBlock.damage,
      knockback: this.config.knockback,
      ttl: 20,
      meta: {
        state: "THROWN_OUTBOUND",
        trailColor: "rgba(160,160,160,0.7)",
        heavy: true,
        bouncesRemaining: this.config.maxBounces,
      },
    });
    world.projectiles.push(axe);
    this.projectileId = axe.id;
    this.remainingBounces = this.config.maxBounces;
    this.flightTimer = 0;
    this.returnTimer = 0;
    this.transition(world, owner, "THROWN_OUTBOUND");
  }

  startReturn(world, owner, reason) {
    const axe = this.projectile(world);
    if (!axe) return;
    if (this.state === "RETURNING") return;
    axe.meta.state = "RETURNING";
    this.transition(world, owner, "RETURNING");
    world.eventBus.emit(Events.AxeReturnStartedEvent, {
      axeId: axe.id,
      ownerId: owner.id,
      reason,
    });
  }

  update(dt, world, owner, enemy) {
    if (this.state === "READY") {
      this.throw(world, owner, enemy);
      return;
    }

    const axe = this.projectile(world);
    if (!axe) {
      if (this.state !== "COOLDOWN" && this.state !== "READY") {
        this.transition(world, owner, "COOLDOWN");
        this.cooldown = this.config.cooldown * (1 - owner.statBlock.axeCooldownReduction);
      }
      return;
    }

    if (this.state === "THROWN_OUTBOUND" || this.state === "BOUNCING") {
      this.flightTimer += dt;
      if (this.flightTimer >= this.config.maxFlightTime) this.startReturn(world, owner, "timer");
      if (this.remainingBounces <= 0) this.startReturn(world, owner, "bounces_depleted");
    }

    if (this.state === "RETURNING") {
      this.returnTimer += dt;
      const desired = normalize({ x: owner.position.x - axe.position.x, y: owner.position.y - axe.position.y });
      const targetVel = { x: desired.x * this.config.returnSpeed, y: desired.y * this.config.returnSpeed };
      axe.velocity = lerpVec(axe.velocity, targetVel, Math.min(1, dt * this.config.homingStrength));
      if (distance(owner.position, axe.position) <= this.config.catchRadius) {
        axe.alive = false;
        this.transition(world, owner, "CAUGHT");
        world.eventBus.emit(Events.AxeCatchEvent, { ownerId: owner.id, axeId: axe.id, catchPos: { ...owner.position } });
        this.cooldown = this.config.cooldown * (1 - owner.statBlock.axeCooldownReduction);
      } else if (this.returnTimer > this.config.returnTimeout) {
        axe.alive = false;
        this.transition(world, owner, "CAUGHT");
        world.eventBus.emit(Events.AxeCatchEvent, { ownerId: owner.id, axeId: axe.id, catchPos: { ...owner.position } });
        this.cooldown = this.config.cooldown * (1 - owner.statBlock.axeCooldownReduction);
      }
    }

    if (this.state === "CAUGHT") this.transition(world, owner, "COOLDOWN");

    if (this.state === "COOLDOWN") {
      this.cooldown -= dt;
      if (this.cooldown <= 0) {
        this.transition(world, owner, "READY");
      }
    }
  }

  onWallBounce(world, owner, bouncePoint) {
    if (this.state !== "THROWN_OUTBOUND" && this.state !== "BOUNCING") return;
    this.remainingBounces -= 1;
    const axe = this.projectile(world);
    if (!axe) return;
    axe.meta.bouncesRemaining = this.remainingBounces;
    this.transition(world, owner, "BOUNCING");
    world.eventBus.emit(Events.AxeBounceEvent, {
      axeId: axe.id,
      remainingBounces: this.remainingBounces,
      bouncePoint,
    });
    if (this.remainingBounces <= 0) this.startReturn(world, owner, "bounces_depleted");
  }

  getRuntimeStats() {
    return {
      damage: this.config.damage,
      axeCooldown: Math.max(0, this.cooldown),
      bounces: this.remainingBounces,
      state: this.state,
    };
  }
}
