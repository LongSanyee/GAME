export class HealthSystem {
  update(world) {
    const dead = world.orbs.find((orb) => orb.health.current <= 0);
    if (!dead) return null;
    const winner = world.orbs.find((orb) => orb.id !== dead.id);
    return { winner, loser: dead };
  }
}
