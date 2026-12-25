import { describe, expect, it } from "vitest";
import { categoryLookOf } from "./looks";

describe("categoryLookOf", () => {
  it("the first three: triangle, circle, diamond, each in its own theme colour", () => {
    expect([0, 1, 2].map(categoryLookOf)).toEqual([
      { shape: "triangle", color: "var(--sui-category-1)" },
      { shape: "circle", color: "var(--sui-category-2)" },
      { shape: "diamond", color: "var(--sui-category-3)" },
    ]);
  });
  it("a look paints with its theme variable, and the looks wrap", () => {
    expect(categoryLookOf(5).color).toBe("var(--sui-category-6)");
    expect(categoryLookOf(6)).toEqual(categoryLookOf(0));
  });
  it("later categories each get a look of their own, never one of the first three", () => {
    const seen = [0, 1, 2, 3, 4, 5].map(categoryLookOf);
    expect(new Set(seen.map((l) => l.shape)).size).toBe(6);
    expect(new Set(seen.map((l) => l.color)).size).toBe(6);
  });
});
