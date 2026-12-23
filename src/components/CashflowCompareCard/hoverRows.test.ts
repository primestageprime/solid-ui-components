// @vitest-environment node
import { describe, expect, it } from "vitest";
import { type ForecastLine, drawComparison } from "./comparedLines";
import { hoverRows } from "./hoverRows";
import { levelsOf } from "./levels";

const line = (id: string, ...balancesCents: number[]): ForecastLine => ({
  id,
  name: `Plan ${id}`,
  balancesCents,
});
const A = line("a", 100_00, 200_00, 300_00);
const B = line("b", 500_00, 400_00);
const pair = drawComparison({ kind: "pair", primary: A, secondary: B }).lines;
const idsOf = (day: number) => hoverRows(pair, [], day).map((row) => row.id);

describe("hoverRows", () => {
  it("lists the line that leads first, with its balance on the day", () => {
    const rows = hoverRows(pair, [], 1);
    expect(rows.map((r) => [r.name, r.balanceCents])).toEqual([
      ["Plan b", 400_00],
      ["Plan a", 200_00],
    ]);
  });

  it("has no row for a line with no balance on the day", () => {
    expect(idsOf(1)).toEqual(["b", "a"]);
    expect(idsOf(2)).toEqual(["a"]);
    expect(idsOf(3)).toEqual([]);
  });

  it("puts the levels last, and only those that were given", () => {
    const levels = levelsOf({ floorCents: 0, goalCents: 900_00 });
    expect(hoverRows(pair, levels, 0).map((r) => [r.name, r.balanceCents])).toEqual([
      ["Plan b", 500_00],
      ["Plan a", 100_00],
      ["Cash goal", 900_00],
      ["Cash floor", 0],
    ]);
  });

  it("draws the line that leads solid, and what it is compared with dashed", () => {
    const [lead, other] = hoverRows(pair, [], 0);
    expect(lead?.stroke["stroke-dasharray"]).toContain("none");
    expect(other?.stroke["stroke-dasharray"]).toContain("5 4");
  });
});
