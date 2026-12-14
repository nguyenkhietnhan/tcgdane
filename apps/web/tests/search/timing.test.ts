import { describe, expect, it } from "vitest";
import { percentile } from "@/lib/search/timing";

describe("percentile", () => {
  it("uses the nearest rank", () => {
    const samples = Array.from({ length: 100 }, (_, i) => i + 1);
    expect(percentile(samples, 50)).toBe(50);
    expect(percentile(samples, 95)).toBe(95);
    expect(percentile(samples, 100)).toBe(100);
  });

  it("does not need sorted input and handles one sample", () => {
    expect(percentile([5, 1, 3], 50)).toBe(3);
    expect(percentile([7], 95)).toBe(7);
  });

  it("gives 0 for no samples", () => {
    expect(percentile([], 95)).toBe(0);
  });
});
