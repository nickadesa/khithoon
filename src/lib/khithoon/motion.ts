/** A damped oscillator sampled for native, interruptible CSS/WAAPI easing. */
export function springProgress(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const damping = 0.215;
  const frequency = 27;
  const damped = frequency * Math.sqrt(1 - damping * damping);
  return 1 - Math.exp(-damping * frequency * t) *
    (Math.cos(damped * t) + damping / Math.sqrt(1 - damping * damping) * Math.sin(damped * t));
}

export const springEasing = `linear(${Array.from({ length: 101 }, (_, i) => springProgress(i / 100).toFixed(5)).join(", ")})`;
export const surfaceSpringEasing = "cubic-bezier(0.34, 1.56, 0.64, 1)";