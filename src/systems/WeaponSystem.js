import { BladesmanController } from "../weapons/BladesmanController.js";
import { StasisController } from "../weapons/StasisController.js";
import { AxeController } from "../weapons/AxeController.js";
import { StickBeamController } from "../weapons/StickBeamController.js";

export class WeaponSystem {
  constructor(configs) {
    this.configs = configs;
  }

  createController(type) {
    if (type === "bladesman") return new BladesmanController(this.configs.bladesman);
    if (type === "stasis") return new StasisController(this.configs.stasis);
    if (type === "axe") return new AxeController(this.configs.axe);
    if (type === "stick") return new StickBeamController(this.configs.stick);
    throw new Error(`Unknown weapon: ${type}`);
  }

  update(dt, world) {
    world.hitboxes.length = 0;
    for (const orb of world.orbs) {
      const enemy = world.orbs.find((x) => x.team.id !== orb.team.id);
      for (const controller of orb.weaponLoadout.controllers) {
        controller.update(dt, world, orb, enemy);
      }
    }
  }

  render(ctx, world) {
    for (const orb of world.orbs) {
      for (const controller of orb.weaponLoadout.controllers) {
        controller.render(ctx, orb, world);
      }
    }
  }
}
