import { randomIn } from "../utils/vector2.js";

export class CameraShakeController {
  constructor(world) {
    this.world = world;
  }

  apply(dt) {
    const c = this.world.cameraShake;
    if (c.time <= 0) {
      c.offsetX = 0;
      c.offsetY = 0;
      return;
    }
    c.time -= dt;
    const scale = c.time > 0 ? c.time / 0.2 : 0;
    c.offsetX = randomIn(-1, 1) * c.intensity * scale;
    c.offsetY = randomIn(-1, 1) * c.intensity * scale;
    c.intensity *= 0.9;
  }
}
