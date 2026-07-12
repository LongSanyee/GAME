export class TrailRenderer {
  renderOrbTrails(ctx, world) {
    for (const orb of world.orbs) {
      if (orb.trail.points.length < 2) continue;
      ctx.strokeStyle = orb.trail.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      const [head, ...rest] = orb.trail.points;
      ctx.moveTo(head.x, head.y);
      for (const p of rest) ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
  }

  renderProjectileTrails(ctx, world) {
    for (const p of world.projectiles) {
      if (!p.prev) continue;
      ctx.strokeStyle = p.meta.trailColor ?? "rgba(255,255,255,0.3)";
      ctx.lineWidth = p.weaponType === "axe" ? 5 : 2;
      ctx.beginPath();
      ctx.moveTo(p.prev.x, p.prev.y);
      ctx.lineTo(p.position.x, p.position.y);
      ctx.stroke();
    }
  }
}
