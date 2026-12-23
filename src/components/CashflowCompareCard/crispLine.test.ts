// @vitest-environment node
import { describe, expect, it } from "vitest";
import { crispMiddle } from "./crispLine";

describe("crispMiddle", () => {
  it.each([
    1, 1.25, 1.5, 2, 3,
  ])("starts on a screen pixel at a ratio of %s", (ratio) => {
    for (let x = 0; x < 20; x += 0.13) {
      const middle = crispMiddle(x, 1.5, ratio);
      const edge = (middle - 0.75) * ratio;
      expect(edge).toBeCloseTo(Math.round(edge), 6);
      expect(Math.abs(middle - x)).toBeLessThanOrEqual(0.5 / ratio + 1e-9);
    }
  });
});
