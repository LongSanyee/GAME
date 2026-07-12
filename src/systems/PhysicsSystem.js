import { Events } from "../core/events.js";
import { clamp, reflect, normalize, sub, add, scale, length, distance } from "../utils/vector2.js";

export class PhysicsSystem {
  update(dt, world) {
    for (const orb of world.orbs) {
      const body = orb.physicsBody;
      orb.position.x += body.velocity.x * dt;
      orb.position.y += body.velocity.y * dt;
      body.velocity.x *= 1 - body.drag;
      body.velocity.y *= 1 - body.drag;
      this.resolveWallBounce(world, orb.position, body.radius, body.velocity, body.restitution);
      orb.trail.points.push({ x: orb.position.x, y: orb.position.y });
      if (orb.trail.points.length > orb.trail.maxPoints) orb.trail.points.shift();
    }

    for (const p of world.projectiles) {
      if (!p.alive) continue;
      p.prev = { ...p.position };
      p.position.x += p.velocity.x * dt;
      p.position.y += p.velocity.y * dt;
      p.ttl -= dt;
      if (p.ttl <= 0) p.alive = false;

      if (p.meta.homing) {
        const enemy = world.orbs.find((orb) => orb.team.id !== p.teamId);
        if (enemy) {
          const desired = normalize(sub(enemy.position, p.position));
          p.velocity = add(scale(p.velocity, 0.94), scale(desired, length(p.velocity) * 0.06));
        }
      }

      const normal = this.resolveWallBounce(world, p.position, p.radius, p.velocity, 1);
      if (normal && p.weaponType === "axe") {
        const owner = world.orbs.find((o) => o.id === p.ownerId);
        const axeCtrl = owner?.weaponLoadout.controllers.find((w) => w.type === "axe");
        axeCtrl?.onWallBounce(world, owner, { ...p.position });
        world.eventBus.emit(Events.ParticleBurstEvent, {
          presetId: "axe",
          worldPos: { ...p.position },
          normal,
          count: 16,
        });
      }
    }

    world.projectiles = world.projectiles.filter((p) => p.alive);

    const [a, b] = world.orbs;
    const dist = distance(a.position, b.position);
    const minDist = a.physicsBody.radius + b.physicsBody.radius;
    if (dist > 0 && dist < minDist) {
      const n = normalize(sub(b.position, a.position));
      const overlap = minDist - dist;
      a.position.x -= n.x * overlap * 0.5;
      a.position.y -= n.y * overlap * 0.5;
      b.position.x += n.x * overlap * 0.5;
      b.position.y += n.y * overlap * 0.5;

      const rv = sub(b.physicsBody.velocity, a.physicsBody.velocity);
      const velAlongNormal = rv.x * n.x + rv.y * n.y;
      if (velAlongNormal < 0) {
        const impulse = (-1.2 * velAlongNormal) / (1 / a.physicsBody.mass + 1 / b.physicsBody.mass);
        const impulseV = scale(n, impulse);
        a.physicsBody.velocity.x -= impulseV.x / a.physicsBody.mass;
        a.physicsBody.velocity.y -= impulseV.y / a.physicsBody.mass;
        b.physicsBody.velocity.x += impulseV.x / b.physicsBody.mass;
        b.physicsBody.velocity.y += impulseV.y / b.physicsBody.mass;
      }
    }

    this.addFloatingForce(world, dt);
  }

  addFloatingForce(world, dt) {
    for (const orb of world.orbs) {
      const enemy = world.orbs.find((x) => x.id !== orb.id);
      const dir = normalize(sub(enemy.position, orb.position));
      const tangent = { x: -dir.y, y: dir.x };
      orb.physicsBody.velocity.x += (tangent.x * 35 + dir.x * 12) * dt;
      orb.physicsBody.velocity.y += (tangent.y * 35 + dir.y * 12) * dt;
      const speed = length(orb.physicsBody.velocity);
      const max = 185;
      if (speed > max) {
        orb.physicsBody.velocity.x = (orb.physicsBody.velocity.x / speed) * max;
        orb.physicsBody.velocity.y = (orb.physicsBody.velocity.y / speed) * max;
      }
    }
  }

  resolveWallBounce(world, position, radius, velocity, restitution) {
    const a = world.arena;
    let normal = null;
    if (position.x - radius < a.left) {
      position.x = a.left + radius;
      velocity.x = Math.abs(velocity.x) * restitution;
      normal = { x: 1, y: 0 };
    } else if (position.x + radius > a.right) {
      position.x = a.right - radius;
      velocity.x = -Math.abs(velocity.x) * restitution;
      normal = { x: -1, y: 0 };
    }
    if (position.y - radius < a.top) {
      position.y = a.top + radius;
      velocity.y = Math.abs(velocity.y) * restitution;
      normal = { x: 0, y: 1 };
    } else if (position.y + radius > a.bottom) {
      position.y = a.bottom - radius;
      velocity.y = -Math.abs(velocity.y) * restitution;
      normal = { x: 0, y: -1 };
    }

    if (normal && velocity && velocity.x !== undefined && velocity.y !== undefined) {
      velocity.x = clamp(velocity.x, -600, 600);
      velocity.y = clamp(velocity.y, -600, 600);
    }
    return normal;
  }
}
