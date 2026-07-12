export class UISystem {
  render(ctx, world) {
    const panelY = world.height - 120;
    ctx.fillStyle = "rgba(4, 8, 16, 0.88)";
    ctx.fillRect(0, panelY, world.width, 120);
    ctx.strokeStyle = "rgba(95, 135, 255, 0.55)";
    ctx.beginPath();
    ctx.moveTo(0, panelY);
    ctx.lineTo(world.width, panelY);
    ctx.stroke();

    const orbA = world.orbs[0];
    const orbB = world.orbs[1];
    this.renderOrbStats(ctx, orbA, 30, panelY + 28);
    this.renderOrbStats(ctx, orbB, world.width / 2 + 20, panelY + 28);
  }

  renderOrbStats(ctx, orb, x, y) {
    const lines = [];
    lines.push(`${orb.name} HP:${orb.health.current}`);
    for (const weapon of orb.weaponLoadout.controllers) {
      const stats = weapon.getRuntimeStats();
      lines.push(
        `${weapon.type.toUpperCase()} DMG:${(stats.damage ?? 0).toFixed(1)} ` +
          `SPIN:${(stats.spinSpeed ?? 0).toFixed(2)} ATK:${(stats.attackSpeed ?? 0).toFixed(2)} ` +
          `AXE CD:${(stats.axeCooldown ?? 0).toFixed(2)} CHG:${stats.charge ?? 0}% BNC:${stats.bounces ?? 0}`,
      );
    }

    ctx.textAlign = "left";
    ctx.font = "12px Inter, Arial";
    ctx.fillStyle = orb.color;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], x, y + i * 20);
    }
  }
}
