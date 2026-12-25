// The chart's marks in pixels: bars, average lines, series lines and the
// popover's keep-clear boxes. Money is cents throughout.
import { describe, expect, it } from "vitest";
import { categoryLookOf } from "../CategoryMark";
import { averagesOf, barsOf, popoverBlocksOf, tracesOf } from "./marks";
import type { ProfitLossCategory, ProfitLossMonth } from "./types";

const month = (
  name: string,
  revenueCents: number,
  expenseCents: number,
): ProfitLossMonth => ({
  month: name,
  revenueCents,
  expenseCents,
  netCents: revenueCents - expenseCents,
});
const category = (
  id: string,
  label: string,
  averageCents: number,
  months: readonly ProfitLossMonth[],
): ProfitLossCategory => ({
  id,
  label,
  look: categoryLookOf(id === "a" ? 0 : 1),
  averageCents,
  months,
});

const MONTHS = ["2026-01", "2026-02"];
/** Two 100 px months, side by side. */
const monthX = (month: string) => {
  const i = MONTHS.indexOf(month);
  return { x0: i * 100, x1: (i + 1) * 100 };
};
/** $0 at 100 px, 1 px a dollar, up is up. */
const y = (cents: number): number => 100 - cents / 100;

const CATEGORIES = [
  category("a", "Alpha", 0, [
    month("2026-01", 5_000, 2_000),
    month("2026-02", 1_000, 4_000),
  ]),
  category("b", "Beta", 2_000, [
    month("2026-01", 3_000, 1_000),
    month("2026-02", 3_000, 1_000),
  ]),
];

describe("barsOf", () => {
  const bars = barsOf(CATEGORIES, "pnl", monthX, y);

  it("draws one bar per category per month, inside its month", () => {
    expect(bars).toHaveLength(4);
    bars.forEach((b) => {
      const band = monthX(b.month.month);
      expect(b.x).toBeGreaterThanOrEqual(band.x0);
      expect(b.x + b.w).toBeLessThanOrEqual(band.x1);
    });
  });

  it("stands the marker at the month's net", () => {
    const loss = bars.find(
      (b) => b.category.id === "a" && b.month.month === "2026-02",
    );
    expect(loss?.my).toBe(y(-3_000));
  });

  it("draws nothing in a month with no width", () => {
    expect(barsOf(CATEGORIES, "pnl", () => ({ x0: 10, x1: 10.5 }), y)).toEqual(
      [],
    );
  });
});

describe("tracesOf", () => {
  it("joins each category's markers month to month", () => {
    const bars = barsOf(CATEGORIES, "pnl", monthX, y);
    const traces = tracesOf(CATEGORIES, bars);
    expect(traces.map((t) => t.id)).toEqual(["a", "b"]);
    expect(traces[0]?.pts).toHaveLength(2);
  });

  it("draws no line for a category with one marker", () => {
    const one = [category("a", "Alpha", 1_000, [month("2026-01", 1_000, 0)])];
    expect(tracesOf(one, barsOf(one, "pnl", monthX, y))).toEqual([]);
  });
});

describe("averagesOf", () => {
  const names = [
    { name: "Alpha", short: "Alpha", abbreviation: "A" },
    { name: "Beta", short: "Beta", abbreviation: "B" },
  ];
  const layout = {
    outside: true,
    room: 120,
    top: 30,
    plotH: 200,
    bottom: 22,
    format: (cents: number) => `$${cents / 100}`,
  };

  it("draws each category's average at its figure, its label naming the category", () => {
    const lines = averagesOf(CATEGORIES, names, y, layout);
    expect(lines.map((l) => l.id)).toEqual(["a", "b"]);
    expect(lines[1]?.avg).toBe(2_000);
    expect(lines[1]?.y).toBe(y(2_000));
    expect(lines[0]?.words[0]).toBe("Alpha");
  });

  it("writes one line inside the plot, two in the gutter", () => {
    expect(averagesOf(CATEGORIES, names, y, layout)[0]?.words).toHaveLength(2);
    expect(
      averagesOf(CATEGORIES, names, y, { ...layout, outside: false })[0]?.words,
    ).toHaveLength(1);
  });
});

describe("popoverBlocksOf", () => {
  it("keeps the hovered bar's hit area clear, last", () => {
    const bars = barsOf(CATEGORIES, "pnl", monthX, y);
    const hovered = bars[0]!;
    const blocks = popoverBlocksOf(hovered, {
      bars,
      averages: [],
      traces: [],
      left: 0,
      right: 200,
      labelRect: () => ({ x: 0, y: 0, w: 0, h: 0 }),
    });
    expect(blocks.at(-1)).toEqual(hovered.hit);
    // Every bar's marker is kept clear.
    expect(blocks.filter((r) => r.w === 14 && r.h === 14)).toHaveLength(
      bars.length,
    );
  });
});
