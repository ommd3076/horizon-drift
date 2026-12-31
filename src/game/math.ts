export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function damp(current: number, target: number, lambda: number, dt: number): number {
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}

/** Wrap normalized spline parameter into [0, 1). */
export function wrapT(t: number): number {
  const m = t % 1;
  return m < 0 ? m + 1 : m;
}

/** Shortest signed distance on a periodic [0, 1) ring. */
export function ringDelta(from: number, to: number): number {
  let d = wrapT(to) - wrapT(from);
  if (d > 0.5) d -= 1;
  if (d < -0.5) d += 1;
  return d;
}
