export class ArenaBounds {
  constructor(x, y, size) {
    this.x = x;
    this.y = y;
    this.size = size;
  }

  get left() {
    return this.x;
  }

  get right() {
    return this.x + this.size;
  }

  get top() {
    return this.y;
  }

  get bottom() {
    return this.y + this.size;
  }
}
