export class UISystem {
  render(ctx, world) {
    const panelY = world.height - 132;
    const panelH = 132;

    ctx.save();
    const panelGradient = ctx.createLinearGradient(0, panelY, 0, panelY + panelH);
    panelGradient.addColorStop(0, "rgba(10, 18, 34, 0.90)");
    panelGradient.addColorStop(1, "rgba(4, 8, 16, 0.95)");
    ctx.fillStyle = panelGradient;
    this.roundRect(ctx, 14, panelY + 8, world.width - 28, panelH - 14, 14, true, false);

    ctx.strokeStyle = "rgba(120, 168, 255, 0.45)";
    this.roundRect(ctx, 14, panelY + 8, world.width - 28, panelH - 14, 14, false, true);

    const orbA = world.orbs[0];
    const orbB = world.orbs[1];
    this.renderOrbStats(ctx, orbA, 38, panelY + 34);
    this.renderOrbStats(ctx, orbB, world.width / 2 + 26, panelY + 34);
    ctx.restore();
  }

  renderOrbStats(ctx, orb, x, y) {
    if (!orb) return;

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";

    ctx.fillStyle = orb.color;
    ctx.font = "700 18px Inter, Arial";
    ctx.fillText(`${orb.name} · HP ${Math.round(orb.health.current)}`, x, y);

    ctx.font = "500 12px Inter, Arial";
    const subtitle = orb.weaponLoadout.controllers
      .map((w) => this.prettyType(w.type))
      .join("  •  ");
    ctx.fillStyle = "rgba(216,231,255,0.75)";
    ctx.fillText(`Loadout: ${subtitle}`, x, y + 20);

    ctx.font = "500 13px Inter, Arial";
    let lineY = y + 42;
    for (const weapon of orb.weaponLoadout.controllers.slice(0, 2)) {
      const stats = weapon.getRuntimeStats();
      const pieces = [
        `${this.prettyType(weapon.type)} DMG ${this.f(stats.damage, 1)}`,
        `ATK ${this.f(stats.attackSpeed, 2)}`,
        `SPIN ${this.f(stats.spinSpeed, 2)}`,
        `CD ${this.f(stats.axeCooldown, 2)}`,
        `CHG ${stats.charge ?? 0}%`,
        `BNC ${stats.bounces ?? 0}`,
      ];
      ctx.fillStyle = "rgba(226, 236, 255, 0.95)";
      ctx.fillText(pieces.join("   "), x, lineY);
      lineY += 19;
    }
  }

  prettyType(type) {
    if (type === "bladesman") return "Sword";
    if (type === "axe") return "Axe";
    if (type === "stasis") return "Bow";
    return type[0].toUpperCase() + type.slice(1);
  }

  f(value, digits) {
    if (typeof value !== "number") return (0).toFixed(digits);
    return value.toFixed(digits);
  }

  roundRect(ctx, x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  }
}
