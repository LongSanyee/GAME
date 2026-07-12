import { ProjectileEntity } from "../entities/ProjectileEntity.js";

export class ArrowProjectile extends ProjectileEntity {
  constructor(args) {
    super({ ...args, weaponType: "bow" });
  }
}
