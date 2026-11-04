import { describe, expect, it } from "vitest";
import { springProgress } from "@/lib/khithoon/motion";

describe("Touch release physics", () => {
  it("releases from a 0.97 press, overshoots about 1.5%, and settles at rest", () => {
    const samples = Array.from({ length: 1001 }, (_, i) => 0.97 + 0.03 * springProgress(i / 1000));
    expect(samples[0]).toBe(0.97);
    expect(Math.max(...samples)).toBeGreaterThan(1.014);
    expect(Math.max(...samples)).toBeLessThan(1.016);
    expect(samples[1000]).toBe(1);
  });
});