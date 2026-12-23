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
  it("lists the highest balance first", () => {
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

  it("puts each level that was given at its place among the balances", () => {
    const levels = levelsOf({ floorCents: 0, goalCents: 900_00 });
    expect(hoverRows(pair, levels, 0).map((r) => [r.name, r.balanceCents])).toEqual([
      ["Cash goal", 900_00],
      ["Plan b", 500_00],
      ["Plan a", 100_00],
      ["Cash floor", 0],
    ]);
  });

  it("states a range only where the chart draws one", () => {
    const range = { low: 90_00, high: 110_00 };
    const ranged: ForecastLine = {
      ...A,
      rangeCents: [range, null, range, range],
    };
    const rangesOf = (shown: Parameters<typeof drawComparison>[0], day: number) =>
      hoverRows(drawComparison(shown).lines, [], day).map((r) => r.rangeCents);
    const one = { kind: "one", line: ranged, others: [B] } as const;
    // Plan b has the higher balance, so its row is first.
    expect(rangesOf(one, 0)).toEqual([null, range]);
    expect(rangesOf(one, 1)).toEqual([null, null]);
    // The line has no balance on day 3, so its range is not drawn either.
    expect(rangesOf(one, 3)).toEqual([]);
    expect(rangesOf({ kind: "all", lines: [ranged, B] }, 0)).toEqual([null, null]);
    expect(rangesOf({ kind: "pair", primary: B, secondary: ranged }, 0)).toEqual([
      null,
      null,
    ]);
    expect(rangesOf({ kind: "one", line: B, others: [ranged] }, 0)).toEqual([
      null,
      null,
    ]);
  });

  it("draws the line that leads solid, and what it is compared with dashed", () => {
    const [lead, other] = hoverRows(pair, [], 0);
    expect(lead?.stroke["stroke-dasharray"]).toContain("none");
    expect(other?.stroke["stroke-dasharray"]).toContain("5 4");
  });
});
