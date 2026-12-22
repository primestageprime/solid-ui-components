import { describe, expect, it } from "vitest";
import { centsOf, formatCents } from "./cents";

describe("cents", () => {
  it.each([
    [123_400, "$1,234.00"],
    [-1_205, "-$12.05"],
    [0, "$0.00"],
    [-0, "$0.00"],
  ])("reads %d as %s", (cents, words) => {
    expect(formatCents(cents)).toBe(words);
  });

  it.each([
    [0.1 + 0.2, 30],
    [19.99, 1_999],
    [-1_234.56, -123_456],
    [-0.001, 0],
  ])("rounds $%d to %d whole cents", (dollars, cents) => {
    expect(centsOf(dollars)).toBe(cents);
  });
});
