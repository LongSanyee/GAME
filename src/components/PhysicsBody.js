import { vec2 } from "../utils/vector2.js";

export class PhysicsBody {
  constructor({ radius, mass = 1, restitution = 0.98, drag = 0.02, velocity = vec2() }) {
    this.radius = radius;
    this.mass = mass;
    this.restitution = restitution;
    this.drag = drag;
    this.velocity = velocity;
  }
}
