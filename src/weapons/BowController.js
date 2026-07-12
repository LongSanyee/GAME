import { BaseWeaponController } from "./BaseWeaponController.js";
import { ArrowProjectile } from "../projectiles/ArrowProjectile.js";
import { Events } from "../core/events.js";
import { normalize } from "../utils/vector2.js";

export class BowController extends BaseWeaponController {
  constructor(config) {
    super("bow", config);
    this.fireTimer = 0;
    this.angle = 0;
    this.drawTension = 0;
    this.aim = { x: 1, y: 0 };
  }

  update(dt, world, owner, enemy) {
    const toEnemy = normalize({ x: enemy.position.x - owner.position.x, y: enemy.position.y - owner.position.y });
    this.aim = normalize({
      x: this.aim.x * (1 - this.config.aimLerp) + toEnemy.x * this.config.aimLerp,
      y: this.aim.y * (1 - this.config.aimLerp) + toEnemy.y * this.config.aimLerp,
    });

    const spin = this.config.spinSpeed * owner.statBlock.spinSpeed;
    this.angle += spin * dt;
    const orbitPos = {
      x: owner.position.x + Math.cos(this.angle) * this.config.orbitRadius,
      y: owner.position.y + Math.sin(this.angle) * this.config.orbitRadius,
    };

    this.fireTimer -= dt;
    this.drawTension = Math.max(0, Math.min(1, 1 - this.fireTimer / this.getFireCooldown(owner)));
    if (this.fireTimer > 0) return;

    this.fireTimer = this.getFireCooldown(owner);
    this.drawTension = 0;

    const spawn = {
      x: orbitPos.x + this.aim.x * this.config.stringOffset,
      y: orbitPos.y + this.aim.y * this.config.stringOffset,
    };
    const arrow = new ArrowProjectile({
      id: world.nextId("arrow"),
      ownerId: owner.id,
      teamId: owner.team.id,
      position: spawn,
      velocity: { x: this.aim.x * this.config.speed, y: this.aim.y * this.config.speed },
      radius: this.config.radius,
      damage: this.config.damage * owner.statBlock.damage,
      knockback: this.config.knockback * owner.statBlock.knockbackScale,
      ttl: this.config.ttl,
      meta: {
        trailColor: "rgba(255,206,120,0.75)",
        arrowColor: "#ffdca8",
        angle: Math.atan2(this.aim.y, this.aim.x),
      },
    });
    world.projectiles.push(arrow);
    world.eventBus.emit(Events.ProjectileSpawnedEvent, {
      ownerId: owner.id,
      projectileId: arrow.id,
      weaponType: this.type,
      spawnPos: { ...arrow.position },
    });
  }

  getFireCooldown(owner) {
    return 1 / (this.config.fireRate * owner.statBlock.attackSpeed);
  }

  render(ctx, owner, world, layer) {
    const y = Math.sin(this.angle);
    const targetLayer = y < 0 ? "behind" : "front";
    if (layer !== "all" && layer !== targetLayer) return;

    const center = {
      x: owner.position.x + Math.cos(this.angle) * this.config.orbitRadius,
      y: owner.position.y + Math.sin(this.angle) * this.config.orbitRadius,
    };
    const tangent = { x: -this.aim.y, y: this.aim.x };
    const halfHeight = this.config.visualHeight / 2;
    const halfWidth = this.config.visualWidth / 2;
    const left = { x: center.x - tangent.x * halfWidth, y: center.y - tangent.y * halfWidth };
    const right = { x: center.x + tangent.x * halfWidth, y: center.y + tangent.y * halfWidth };

    const drawOffset = this.config.stringOffset * (0.35 + this.drawTension * 0.65);
    const stringAnchor = { x: center.x - this.aim.x * drawOffset, y: center.y - this.aim.y * drawOffset };

    ctx.save();
    ctx.strokeStyle = "rgba(255,210,145,0.92)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(left.x - this.aim.x * halfHeight, left.y - this.aim.y * halfHeight);
    ctx.quadraticCurveTo(center.x + this.aim.x * this.config.curveDepth, center.y + this.aim.y * this.config.curveDepth, right.x - this.aim.x * halfHeight, right.y - this.aim.y * halfHeight);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255,245,220,0.85)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(left.x - this.aim.x * halfHeight, left.y - this.aim.y * halfHeight);
    ctx.lineTo(stringAnchor.x, stringAnchor.y);
    ctx.lineTo(right.x - this.aim.x * halfHeight, right.y - this.aim.y * halfHeight);
    ctx.stroke();

    ctx.fillStyle = "rgba(255,220,165,0.2)";
    ctx.beginPath();
    ctx.arc(center.x, center.y, this.config.orbitRadius * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  getRuntimeStats() {
    return {
      damage: this.config.damage,
      attackSpeed: this.config.fireRate,
      spinSpeed: this.config.spinSpeed,
    };
  }
}
