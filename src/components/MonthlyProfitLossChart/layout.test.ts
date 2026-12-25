// The chart's layout rules. Money is cents throughout.
import { describe, expect, it } from "vitest";
import {
  barLayoutOf,
  domainOf,
  extentOf,
  monthLabelStepOf,
  seasonMarksOf,
  segmentsOf,
  tickLabelStepOf,
} from "./layout";
import type { ProfitLossMonth } from "./types";

const month = (
  revenueCents: number,
  expenseCents: number,
): ProfitLossMonth => ({
  month: "2026-11",
  revenueCents,
  expenseCents,
  netCents: revenueCents - expenseCents,
});

describe("extentOf", () => {
  const flat = [
    month(10_000_00, 4_000_00),
    month(5_000_00, 9_000_00),
    month(0, 0),
    month(2_000_00, 1_000_00),
  ];
  it("revenue and expense shown: the tallest revenue above, the deepest expense below", () => {
    expect(extentOf(flat, "full")).toEqual({ up: 10_000_00, down: 9_000_00 });
  });
  it("P&L only: the range of the net figures", () => {
    expect(extentOf(flat, "pnl")).toEqual({ up: 6_000_00, down: 4_000_00 });
  });
  it("never under $1k either side, so an empty chart still has an axis", () => {
    expect(extentOf([], "full")).toEqual({ up: 1_000_00, down: 1_000_00 });
    expect(extentOf([month(50_00, 10_00)], "pnl")).toEqual({
      up: 1_000_00,
      down: 1_000_00,
    });
  });
});

describe("domainOf", () => {
  it("rounds both ends out to a nice step, about six steps in all, with $0 on a tick", () => {
    const d = domainOf({ up: 68_200_00, down: 37_600_00 });
    expect(d.step).toBe(20_000_00);
    expect(d.lo).toBe(-40_000_00);
    expect(d.hi).toBe(80_000_00);
    expect(d.ticks).toEqual([
      -40_000_00, -20_000_00, 0, 20_000_00, 40_000_00, 60_000_00, 80_000_00,
    ]);
  });
  it("the P&L-only range is its own, smaller domain", () => {
    const d = domainOf({ up: 30_600_00, down: 6_200_00 });
    expect(d.step).toBe(10_000_00);
    expect(d.lo).toBe(-10_000_00);
    expect(d.hi).toBe(40_000_00);
  });
  it("the floor of $1k either side gives a $500 step", () => {
    expect(domainOf({ up: 1_000_00, down: 1_000_00 })).toMatchObject({
      lo: -1_000_00,
      hi: 1_000_00,
      step: 500_00,
    });
  });
});

describe("tickLabelStepOf", () => {
  const domain = domainOf({ up: 68_200_00, down: 37_600_00 }); // seven ticks, six steps
  it("every tick is written while they stand a line of type apart", () => {
    expect(tickLabelStepOf(domain, 180)).toBe(1); // 30 px a step
    expect(tickLabelStepOf(domain, 66)).toBe(1); // 11 px a step
  });
  it("a short plot (a phone) writes every second or third, counted from $0 so $0 is always written", () => {
    expect(tickLabelStepOf(domain, 49)).toBe(2); // about 8 px a step
    expect(tickLabelStepOf(domain, 24)).toBe(3); // 4 px a step
  });
  it("a plot with no height still has a step", () => {
    expect(tickLabelStepOf(domain, 0)).toBe(6);
  });
});

describe("segmentsOf", () => {
  it("a profit month: the profit slice on $0, grey revenue above it, grey expense below $0", () => {
    expect(
      segmentsOf({ revenueCents: 50, expenseCents: 34, netCents: 16 }, "full"),
    ).toEqual([
      { kind: "profit", from: 0, to: 16 },
      { kind: "revenue", from: 16, to: 50 },
      { kind: "expense", from: -34, to: 0 },
    ]);
  });
  it("a loss month: grey revenue above $0, the loss slice under $0, grey expense under that", () => {
    expect(
      segmentsOf({ revenueCents: 30, expenseCents: 46, netCents: -16 }, "full"),
    ).toEqual([
      { kind: "revenue", from: 0, to: 30 },
      { kind: "loss", from: -16, to: 0 },
      { kind: "expense", from: -46, to: -16 },
    ]);
  });
  it("P&L only keeps the slice at $0 and drops the grey", () => {
    expect(
      segmentsOf({ revenueCents: 50, expenseCents: 34, netCents: 16 }, "pnl"),
    ).toEqual([{ kind: "profit", from: 0, to: 16 }]);
    expect(
      segmentsOf({ revenueCents: 30, expenseCents: 46, netCents: -16 }, "pnl"),
    ).toEqual([{ kind: "loss", from: -16, to: 0 }]);
  });
  it("an empty part is not a segment", () => {
    expect(
      segmentsOf({ revenueCents: 0, expenseCents: 0, netCents: 0 }, "full"),
    ).toEqual([]);
    expect(
      segmentsOf({ revenueCents: 20, expenseCents: 20, netCents: 0 }, "full"),
    ).toEqual([
      { kind: "revenue", from: 0, to: 20 },
      { kind: "expense", from: -20, to: 0 },
    ]);
  });
});

describe("seasonMarksOf", () => {
  const year = [
    "2026-11",
    "2026-12",
    "2027-01",
    "2027-02",
    "2027-03",
    "2027-04",
    "2027-05",
    "2027-06",
    "2027-07",
    "2027-08",
    "2027-09",
    "2027-10",
  ];
  it("a stronger line where Dec, Mar, Jun and Sep start, each with its season", () => {
    expect(seasonMarksOf(year).filter((m) => m.line)).toEqual([
      { month: "2026-12", label: "Winter", line: true },
      { month: "2027-03", label: "Spring", line: true },
      { month: "2027-06", label: "Summer", line: true },
      { month: "2027-09", label: "Fall", line: true },
    ]);
  });
  it("the first month carries the label of the season it falls in, with no line", () => {
    expect(seasonMarksOf(year)[0]).toEqual({
      month: "2026-11",
      label: "Fall",
      line: false,
    });
    expect(seasonMarksOf(["2027-01", "2027-02"])).toEqual([
      { month: "2027-01", label: "Winter", line: false },
    ]);
  });
  it("a window that opens on a season's first month labels it once, without a line at the plot's edge", () => {
    expect(seasonMarksOf(["2027-03", "2027-04"])).toEqual([
      { month: "2027-03", label: "Spring", line: false },
    ]);
  });
  it("no months, no marks", () => {
    expect(seasonMarksOf([])).toEqual([]);
  });
});

describe("barLayoutOf", () => {
  it("the bars fill the month, with a 3 px margin between them and at both edges", () => {
    // 102 px less four 3 px margins leaves 90: three bars of 30
    expect(barLayoutOf(102, 3)).toEqual({
      barWidth: 30,
      margin: 3,
      centres: [18, 51, 84],
    });
  });
  it("a wide month gives wide bars: there is no cap", () => {
    expect(barLayoutOf(400, 2)).toEqual({
      barWidth: 195.5,
      margin: 3,
      centres: [100.75, 299.25],
    });
  });
  it("one category takes the whole month less its edges", () => {
    expect(barLayoutOf(100, 1)).toEqual({
      barWidth: 94,
      margin: 3,
      centres: [50],
    });
  });
  it("a narrow month (a phone) thins the margins to 1 px", () => {
    // 20 px less four 3 px margins would leave bars under 4 px; with 1 px margins they get 16 / 3
    const l = barLayoutOf(20, 3);
    expect(l.margin).toBe(1);
    expect(l.barWidth).toBeCloseTo(16 / 3, 12);
  });
  it("a month too narrow for any margin still draws every bar, side by side", () => {
    expect(barLayoutOf(3, 3)).toEqual({
      barWidth: 1,
      margin: 0,
      centres: [0.5, 1.5, 2.5],
    });
  });
  it("at any width the bars have width, stay inside the month and never overlap", () => {
    for (const count of [1, 2, 3, 5, 8]) {
      for (let band = 0.5; band <= 240; band += 0.5) {
        const l = barLayoutOf(band, count);
        expect(l.barWidth).toBeGreaterThan(0);
        expect(l.centres).toHaveLength(count);
        const edges = l.centres.map(
          (c) => [c - l.barWidth / 2, c + l.barWidth / 2] as const,
        );
        expect(edges[0]?.[0] ?? -1).toBeGreaterThanOrEqual(-1e-9);
        expect(edges.at(-1)?.[1] ?? Infinity).toBeLessThanOrEqual(band + 1e-9);
        edges.slice(1).forEach(([from], i) => {
          expect(from).toBeGreaterThanOrEqual((edges[i]?.[1] ?? 0) - 1e-9);
        });
        // the margins and the bars account for the whole month
        expect(l.barWidth * count + l.margin * (count + 1)).toBeCloseTo(
          band,
          9,
        );
      }
    }
  });
  it("no categories, no bars", () => {
    expect(barLayoutOf(100, 0).centres).toEqual([]);
  });
});

describe("monthLabelStepOf", () => {
  it("every month is named while a month is wide enough for its name", () => {
    expect(monthLabelStepOf(190)).toBe(1);
    expect(monthLabelStepOf(24)).toBe(1);
  });
  it("a phone names every second or third month, so the names never run together", () => {
    expect(monthLabelStepOf(20)).toBe(2);
    expect(monthLabelStepOf(10)).toBe(3);
  });
  it("a wider name needs more room", () => {
    expect(monthLabelStepOf(40, 48)).toBe(2);
    expect(monthLabelStepOf(48, 48)).toBe(1);
  });
  it("a plot with no width still has a step", () => {
    expect(monthLabelStepOf(0)).toBe(12);
  });
});
