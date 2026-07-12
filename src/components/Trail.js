export class Trail {
  constructor(maxPoints = 20, color = "rgba(120,200,255,0.35)") {
    this.maxPoints = maxPoints;
    this.color = color;
    this.points = [];
  }
}
