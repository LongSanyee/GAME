import { BaseWeaponController } from "./BaseWeaponController.js";

export class BladesmanController extends BaseWeaponController {
  constructor(config) {
    super("bladesman", config);
    this.angle = 0;
    this.angleTrail = [];
  }

  update(dt, world, owner) {
    const spin = this.config.spinSpeed * owner.statBlock.spinSpeed;
    this.angle += spin * dt;
    this.angleTrail.push(this.angle);
    if (this.angleTrail.length > 16) this.angleTrail.shift();
    const swordRadius = this.config.orbitRadius;
    const tip = {
      x: owner.position.x + Math.cos(this.angle) * swordRadius,
      y: owner.position.y + Math.sin(this.angle) * swordRadius,
    };

    world.hitboxes.push({
      sourceId: `${owner.id}-blade`,
      ownerId: owner.id,
      teamId: owner.team.id,
      weaponType: "bladesman",
      position: tip,
      radius: this.config.hitRadius,
      damage: this.config.damage * owner.statBlock.damage,
      knockback: this.config.knockback * owner.statBlock.knockbackScale,
      tickCooldown: this.config.tickInterval,
      heavy: false,
      color: "#7fffd4",
    });
  }

  render(ctx, owner) {
    ctx.save();
    ctx.fillStyle = "rgba(127,255,212,0.16)";
    const r = this.config.orbitRadius;
    for (let i = 0; i < this.angleTrail.length; i++) {
      const a = this.angleTrail[i];
      const alpha = (i + 1) / this.angleTrail.length;
      ctx.fillStyle = `rgba(127,255,212,${0.03 + alpha * 0.08})`;
      ctx.beginPath();
      ctx.moveTo(owner.position.x, owner.position.y);
      ctx.arc(owner.position.x, owner.position.y, r, a - 0.18, a + 0.18);
      ctx.closePath();
      ctx.fill();
    }
    const swordX = owner.position.x + Math.cos(this.angle) * r;
    const swordY = owner.position.y + Math.sin(this.angle) * r;
    ctx.fillStyle = "#9bf7d9";
    ctx.beginPath();
    ctx.arc(swordX, swordY, this.config.hitRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  getRuntimeStats() {
    return {
      damage: this.config.damage,
      spinSpeed: this.config.spinSpeed,
      attackSpeed: 1 / this.config.tickInterval,
    };
  }
}
