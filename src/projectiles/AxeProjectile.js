import { ProjectileEntity } from "../entities/ProjectileEntity.js";

export class AxeProjectile extends ProjectileEntity {
  constructor(args) {
    super({ ...args, weaponType: "axe" });
  }
}
