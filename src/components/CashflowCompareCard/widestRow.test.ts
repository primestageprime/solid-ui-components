// @vitest-environment node
import { describe, expect, it } from "vitest";
import { drawComparison } from "./comparedLines";
import { levelsOf } from "./levels";
import { widestRow } from "./widestRow";

const line = {
  id: "a",
  name: "Plan a",
  balancesCents: [999_00, 1_000_00, -50_00],
  rangeCents: [{ low: -1_000_00, high: 2_000_00 }, null, null],
};
const linesOf = (shown: Parameters<typeof drawComparison>[0]) =>
  drawComparison(shown).lines;

describe("widestRow", () => {
  it("has every name, and the longest amount of any day", () => {
    const lines = linesOf({ kind: "all", lines: [line] });
    expect(widestRow(lines, [])).toEqual({
      names: ["Plan a"],
      amount: "$1,000",
      range: null,
    });
    expect(widestRow(lines, levelsOf({ goalCents: 10_000_00 }))).toMatchObject({
      names: ["Plan a", "Cash goal"],
      amount: "$10,000",
    });
  });

  it("takes a negative amount when its sign makes it longer", () => {
    const deep = { ...line, balancesCents: [1_000_00, -1_000_00] };
    expect(widestRow(linesOf({ kind: "all", lines: [deep] }), []).amount).toBe(
      "−$1,000",
    );
  });

  it("has the longest range only where the chart draws one", () => {
    const one = linesOf({ kind: "one", line, others: [] });
    expect(widestRow(one, []).range).toBe("range −$1,000 – $2,000");
  });
});
