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
    this.orbitAngle = 0;
    this.spinAngle = 0;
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
    this.orbitAngle += dt * 2.8 * owner.statBlock.spinSpeed;
    this.spinAngle += dt * 10;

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

  render(ctx, owner, world, layer) {
    if (this.state === "THROWN_OUTBOUND" || this.state === "BOUNCING" || this.state === "RETURNING") return;
    const y = Math.sin(this.orbitAngle);
    const targetLayer = y < 0 ? "behind" : "front";
    if (layer !== "all" && layer !== targetLayer) return;

    const center = {
      x: owner.position.x + Math.cos(this.orbitAngle) * 44,
      y: owner.position.y + Math.sin(this.orbitAngle) * 44,
    };

    this.drawAxe(ctx, center, this.spinAngle, 0.86);
  }

  drawAxe(ctx, center, angle = 0, alpha = 1) {
    const dir = { x: Math.cos(angle), y: Math.sin(angle) };
    const side = { x: -dir.y, y: dir.x };

    const handleStart = { x: center.x - dir.x * 14, y: center.y - dir.y * 14 };
    const handleEnd = { x: center.x + dir.x * 14, y: center.y + dir.y * 14 };

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#7f6751";
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(handleStart.x, handleStart.y);
    ctx.lineTo(handleEnd.x, handleEnd.y);
    ctx.stroke();

    const headBase = { x: handleEnd.x + dir.x * 3, y: handleEnd.y + dir.y * 3 };
    const headOuter = { x: headBase.x + dir.x * 13, y: headBase.y + dir.y * 13 };
    const headTop = { x: headBase.x + side.x * 11, y: headBase.y + side.y * 11 };
    const headBottom = { x: headBase.x - side.x * 11, y: headBase.y - side.y * 11 };

    ctx.fillStyle = "#d7d9de";
    ctx.beginPath();
    ctx.moveTo(headBase.x, headBase.y);
    ctx.lineTo(headTop.x, headTop.y);
    ctx.lineTo(headOuter.x, headOuter.y);
    ctx.lineTo(headBottom.x, headBottom.y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#a6abb4";
    ctx.beginPath();
    ctx.moveTo(headBase.x, headBase.y);
    ctx.lineTo(headOuter.x, headOuter.y);
    ctx.lineTo(headBase.x + dir.x * 5 - side.x * 3, headBase.y + dir.y * 5 - side.y * 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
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
