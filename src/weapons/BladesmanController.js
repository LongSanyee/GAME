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

  render(ctx, owner, world, layer) {
    const y = Math.sin(this.angle);
    const targetLayer = y < 0 ? "behind" : "front";
    if (layer !== "all" && layer !== targetLayer) return;

    ctx.save();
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

    const forward = { x: Math.cos(this.angle), y: Math.sin(this.angle) };
    const side = { x: -forward.y, y: forward.x };
    const bladeLen = this.config.hitRadius * 2.3;
    const handleLen = this.config.hitRadius * 1.05;
    const bladeWidth = this.config.hitRadius * 0.58;

    const hiltCenter = { x: swordX - forward.x * handleLen * 0.3, y: swordY - forward.y * handleLen * 0.3 };
    const tip = { x: swordX + forward.x * bladeLen, y: swordY + forward.y * bladeLen };
    const baseLeft = { x: swordX + side.x * bladeWidth, y: swordY + side.y * bladeWidth };
    const baseRight = { x: swordX - side.x * bladeWidth, y: swordY - side.y * bladeWidth };

    ctx.fillStyle = "#d8fff0";
    ctx.beginPath();
    ctx.moveTo(baseLeft.x, baseLeft.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.lineTo(baseRight.x, baseRight.y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(120,255,220,0.8)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(swordX, swordY);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();

    const guardHalf = this.config.hitRadius * 0.9;
    ctx.strokeStyle = "#79e8c7";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(hiltCenter.x + side.x * guardHalf, hiltCenter.y + side.y * guardHalf);
    ctx.lineTo(hiltCenter.x - side.x * guardHalf, hiltCenter.y - side.y * guardHalf);
    ctx.stroke();

    ctx.strokeStyle = "#5fbca2";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(hiltCenter.x, hiltCenter.y);
    ctx.lineTo(hiltCenter.x - forward.x * handleLen, hiltCenter.y - forward.y * handleLen);
    ctx.stroke();

    ctx.fillStyle = "#a6f7dd";
    ctx.beginPath();
    ctx.arc(swordX, swordY, this.config.hitRadius * 0.25, 0, Math.PI * 2);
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
