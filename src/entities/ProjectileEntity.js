export class ProjectileEntity {
  constructor({ id, ownerId, teamId, weaponType, position, velocity, radius, damage, knockback = 0, ttl = 2, meta = {} }) {
    this.id = id;
    this.ownerId = ownerId;
    this.teamId = teamId;
    this.weaponType = weaponType;
    this.position = { ...position };
    this.prev = { ...position };
    this.velocity = { ...velocity };
    this.radius = radius;
    this.damage = damage;
    this.knockback = knockback;
    this.ttl = ttl;
    this.alive = true;
    this.meta = meta;
  }
}
