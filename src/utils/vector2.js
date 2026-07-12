export const vec2 = (x = 0, y = 0) => ({ x, y });

export const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
export const scale = (v, s) => ({ x: v.x * s, y: v.y * s });
export const length = (v) => Math.hypot(v.x, v.y);
export const normalize = (v) => {
  const len = length(v) || 1;
  return { x: v.x / len, y: v.y / len };
};
export const dot = (a, b) => a.x * b.x + a.y * b.y;
export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerpVec = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
export const distance = (a, b) => length(sub(a, b));
export const reflect = (v, n) => {
  const twice = 2 * dot(v, n);
  return { x: v.x - twice * n.x, y: v.y - twice * n.y };
};
export const randomIn = (min, max) => min + Math.random() * (max - min);
