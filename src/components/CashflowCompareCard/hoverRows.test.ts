// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  type ComparedLines,
  type ForecastLine,
  drawComparison,
} from "./comparedLines";
import { hoverRows } from "./hoverRows";

const line = (id: string, ...balancesCents: number[]): ForecastLine => ({
  id,
  name: `Plan ${id}`,
  balancesCents,
});
const A = line("a", 100_00, 200_00, 300_00);
const B = line("b", 500_00, 400_00);
const C = line("c", 300_00, 900_00, 100_00);
const rowsOf = (shown: ComparedLines, day: number) =>
  hoverRows(drawComparison(shown).selected, day);
const idsOf = (shown: ComparedLines, day: number) =>
  rowsOf(shown, day).map((r) => r.id);

describe("hoverRows", () => {
  it("lists only the selected lines", () => {
    expect(idsOf({ kind: "none", lines: [A, B] }, 0)).toEqual([]);
    expect(idsOf({ kind: "one", line: A, others: [B, C] }, 0)).toEqual(["a"]);
    expect(
      idsOf({ kind: "many", lines: [A, B, C], others: [line("d", 1)] }, 0),
    ).toEqual(["b", "c", "a"]);
  });

  it("puts the solid line of a pair first on every day, solid then dashed", () => {
    const pair = { kind: "pair", primary: A, secondary: C } as const;
    expect([0, 1, 2].map((day) => idsOf(pair, day))).toEqual([
      ["c", "a"],
      ["c", "a"],
      ["c", "a"],
    ]);
    const [lead, other] = rowsOf(pair, 0);
    expect(lead?.stroke["stroke-dasharray"]).toContain("none");
    expect(other?.stroke["stroke-dasharray"]).toContain("5 4");
  });

  it("puts the most cash first with three or more, and leaves out a line that has ended", () => {
    const many = { kind: "many", lines: [A, B, C], others: [] } as const;
    expect(idsOf(many, 1)).toEqual(["c", "b", "a"]);
    expect(idsOf(many, 2)).toEqual(["a", "c"]);
  });

  it("states a range only for the one that is selected, on the days that have one", () => {
    const range = { low: 90_00, high: 110_00 };
    const ranged: ForecastLine = { ...A, rangeCents: [range, null, range] };
    const rangesOf = (shown: ComparedLines, day: number) =>
      rowsOf(shown, day).map((r) => r.rangeCents);
    const one = { kind: "one", line: ranged, others: [B] } as const;
    expect([0, 1].map((day) => rangesOf(one, day))).toEqual([[range], [null]]);
    expect(
      rangesOf({ kind: "pair", primary: B, secondary: ranged }, 0),
    ).toEqual([null, null]);
  });
});
