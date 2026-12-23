// @vitest-environment node
import { describe, expect, it } from "vitest";
import { drawComparison } from "./comparedLines";
import { widestRow } from "./widestRow";

const line = {
  id: "a",
  name: "Plan a",
  balancesCents: [999_00, 1_000_00, -50_00],
  rangeCents: [{ low: -1_000_00, high: 2_000_00 }, null, null],
};
const linesOf = (shown: Parameters<typeof drawComparison>[0]) =>
  drawComparison(shown).selected;

describe("widestRow", () => {
  it("has every name, and the longest amount of any day", () => {
    const other = { ...line, id: "b", name: "Plan b" };
    const lines = linesOf({ kind: "pair", primary: line, secondary: other });
    expect(widestRow(lines)).toEqual({
      names: ["Plan b", "Plan a"],
      amount: "$1,000",
      extra: [],
      range: null,
    });
  });

  it("has every row that the page adds to a day", () => {
    const rows = [{ date: new Date(0), label: "Truck repair", cents: -5_00 }];
    expect(
      widestRow(linesOf({ kind: "one", line, others: [] }), rows).extra,
    ).toEqual([{ label: "Truck repair", amount: "−$5" }]);
  });

  it("takes a negative amount when its sign makes it longer", () => {
    const deep = { ...line, balancesCents: [1_000_00, -1_000_00] };
    expect(
      widestRow(linesOf({ kind: "one", line: deep, others: [] })).amount,
    ).toBe("−$1,000");
  });

  it("has the longest range only where the chart draws one", () => {
    const one = linesOf({ kind: "one", line, others: [] });
    expect(widestRow(one).range).toBe("range −$1,000 – $2,000");
  });
});
