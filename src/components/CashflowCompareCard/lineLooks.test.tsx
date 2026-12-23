// How the lines are drawn: which have an edge, what is shaded behind them.
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { dailyCells } from "../DateAxis";
import { CashflowCompareCard } from "./CashflowCompareCard";
import type { ComparedLines, ForecastLine } from "./comparedLines";
import { drawComparison } from "./comparedLines";
import { spreadOf } from "./spread";

const DAYS = dailyCells(new Date(2026, 0, 1), new Date(2026, 0, 4));
const line = (id: string, balancesCents: readonly number[]): ForecastLine => ({
  id,
  name: `Plan ${id}`,
  balancesCents,
});
const A = line("a", [100, 400, 100]);
const B = line("b", [200, 100, 300]);
const D = line("d", [300, 200]);
const SHOWN = {
  none: { kind: "none", lines: [A, B, D] },
  one: { kind: "one", line: A, others: [B, D] },
  pair: { kind: "pair", primary: A, secondary: B, others: [D] },
  many: { kind: "many", lines: [A, B, D], others: [] },
} as const satisfies Record<string, ComparedLines>;

const LINE = "sui-cashflow-scrub-chart__line";
const OUTLINE = "sui-cashflow-scrub-chart__outline";
const mount = (shown: ComparedLines) =>
  render(() => <CashflowCompareCard days={DAYS} shown={shown} />).container;

// `outline.test.tsx` has the pair.
describe("the edge around a selected line", () => {
  it.each([
    ["none", 0],
    ["one", 1],
    ["many", 3],
  ] as const)("with %s: %i edges, each directly under its own line", (kind, n) => {
    const edges = [...mount(SHOWN[kind]).querySelectorAll(`.${OUTLINE}`)];
    expect(edges).toHaveLength(n);
    for (const edge of edges) {
      const above = edge.nextElementSibling;
      expect(above?.classList.contains(LINE)).toBe(true);
      expect(above?.getAttribute("points")?.split(" ").sort()).toEqual(
        edge.getAttribute("points")?.split(" ").sort(),
      );
    }
  });
});

describe("a dash", () => {
  it("is only on the line that a pair is compared with", () => {
    const dashed = (kind: keyof typeof SHOWN) =>
      mount(SHOWN[kind]).querySelectorAll(
        '[data-tone="context"]:not([class*="outline"])',
      ).length;
    expect([
      dashed("none"),
      dashed("one"),
      dashed("pair"),
      dashed("many"),
    ]).toEqual([0, 0, 1, 0]);
  });
});

describe("the shade behind the lines", () => {
  it("runs from the lowest to the highest of the lines that are not selected", () => {
    const on = (kind: keyof typeof SHOWN) =>
      spreadOf(drawComparison(SHOWN[kind]).unselected);
    expect([0, 1, 2].map((d) => on("none")?.(d))).toEqual([
      { low: 100, high: 300 },
      { low: 100, high: 400 },
      { low: 100, high: 300 },
    ]);
    // On the third day only one of the others has a balance.
    expect([0, 1, 2].map((d) => on("one")?.(d))).toEqual([
      { low: 200, high: 300 },
      { low: 100, high: 200 },
      null,
    ]);
    expect(on("pair")).toBeUndefined();
    expect(on("many")).toBeUndefined();
  });

  it("is painted before every line", () => {
    const root = mount(SHOWN.none);
    const shade = root.querySelector(".sui-cashflow-scrub-chart__spread");
    const first = root.querySelector(`.${LINE}`);
    if (!shade || !first) throw new Error("not drawn");
    expect(
      shade.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      mount(SHOWN.pair).querySelector(".sui-cashflow-scrub-chart__spread"),
    ).toBeNull();
  });
});
