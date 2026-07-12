export class StatBlock {
  constructor({
    damage = 1,
    spinSpeed = 1,
    attackSpeed = 1,
    knockbackScale = 1,
    axeCooldownReduction = 0,
  }) {
    this.damage = damage;
    this.spinSpeed = spinSpeed;
    this.attackSpeed = attackSpeed;
    this.knockbackScale = knockbackScale;
    this.axeCooldownReduction = axeCooldownReduction;
  }
}
