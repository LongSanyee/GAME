export class BaseWeaponController {
  constructor(type, config) {
    this.type = type;
    this.config = config;
  }

  update() {}

  render() {}

  getRuntimeStats() {
    return {};
  }
}
