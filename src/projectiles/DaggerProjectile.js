import { ProjectileEntity } from "../entities/ProjectileEntity.js";

export class DaggerProjectile extends ProjectileEntity {
  constructor(args) {
    super({ ...args, weaponType: "stasis" });
  }
}
