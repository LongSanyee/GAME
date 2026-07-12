export class FloatingTextManager {
  constructor(vfxSystem) {
    this.vfxSystem = vfxSystem;
  }

  get items() {
    return this.vfxSystem.floatingTexts;
  }
}
