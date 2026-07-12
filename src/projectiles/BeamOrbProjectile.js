import { ProjectileEntity } from "../entities/ProjectileEntity.js";

export class BeamOrbProjectile extends ProjectileEntity {
  constructor(args) {
    super({ ...args, weaponType: "stick" });
  }
}
