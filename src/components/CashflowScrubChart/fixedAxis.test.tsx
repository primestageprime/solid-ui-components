// FixedAxisFramedCashflowScrubChart: the framed chart with its y-axis column
// fixed at 56px, whatever the data.
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { createPlotLock } from "../Chart/plotLock";
import { dailyCells } from "../DateAxis";
import {
  type CashflowCell,
  FramedCashflowScrubChart,
} from "./CashflowScrubChart";
import {
  CASHFLOW_FIXED_Y_AXIS_WIDTH,
  FixedAxisFramedCashflowScrubChart,
  UpperFixedAxisFramedCashflowScrubChart,
} from "./fixedAxis";

const cellsAt = (scale: number): CashflowCell[] =>
  dailyCells(
    new Date("2026-05-01T00:00:00Z"),
    new Date("2026-05-10T00:00:00Z"),
  ).map((cell, i) => ({
    ...cell,
    cashflowCents: 100,
    balanceCents: scale * (i + 1),
  }));

const plotLeft = (container: HTMLElement): number =>
  Number(
    container
      .querySelector(".sui-cashflow-scrub-chart__zero-line")
      ?.getAttribute("x1"),
  );

describe("FixedAxisFramedCashflowScrubChart", () => {
  it("draws the framed chart with its axis column at 56px", () => {
    const fixed = render(() => (
      <FixedAxisFramedCashflowScrubChart cells={cellsAt(100)} scrub={false} />
    ));
    const stated = render(() => (
      <FramedCashflowScrubChart
        cells={cellsAt(100)}
        scrub={false}
        yAxisWidth={CASHFLOW_FIXED_Y_AXIS_WIDTH}
      />
    ));
    expect(CASHFLOW_FIXED_Y_AXIS_WIDTH).toBe(56);
    expect(plotLeft(fixed.container)).toBeGreaterThan(0);
    expect(plotLeft(fixed.container)).toBe(plotLeft(stated.container));
  });

  it("keeps the axis in one place for small and large balances", () => {
    const small = render(() => (
      <FixedAxisFramedCashflowScrubChart cells={cellsAt(100)} scrub={false} />
    ));
    const large = render(() => (
      <FixedAxisFramedCashflowScrubChart
        cells={cellsAt(1_000_000_000)}
        scrub={false}
      />
    ));
    expect(plotLeft(small.container)).toBeGreaterThan(0);
    expect(plotLeft(small.container)).toBe(plotLeft(large.container));
  });
});

describe("UpperFixedAxisFramedCashflowScrubChart", () => {
  const xLabels = (container: HTMLElement): number =>
    container.querySelectorAll(".sui-scrub-chart__label--x").length;
  /** The x tick marks: the vertical ones, as (x, top, bottom). */
  const xTicks = (container: HTMLElement): readonly number[][] =>
    [...container.querySelectorAll(".sui-scrub-chart__tick")]
      .map((line) =>
        ["x1", "x2", "y1", "y2"].map((name) => Number(line.getAttribute(name))),
      )
      .filter(([x1, x2]) => x1 === x2);

  it("draws the tick marks without labels and gives the row to the plot", () => {
    const labelled = render(() => (
      <FixedAxisFramedCashflowScrubChart cells={cellsAt(100)} scrub={false} />
    ));
    const upper = render(() => (
      <UpperFixedAxisFramedCashflowScrubChart
        cells={cellsAt(100)}
        scrub={false}
      />
    ));
    expect(xLabels(labelled.container)).toBeGreaterThan(0);
    expect(xLabels(upper.container)).toBe(0);
    const before = xTicks(labelled.container);
    const after = xTicks(upper.container);
    expect(after.map(([x]) => x)).toEqual(before.map(([x]) => x));
    expect(plotLeft(upper.container)).toBe(plotLeft(labelled.container));
    // 22px of label row becomes the 4px of the tick marks.
    expect((after[0]?.[2] ?? 0) - (before[0]?.[2] ?? 0)).toBe(18);
  });

  it("still publishes its labelled ticks to the lock", () => {
    const lock = createPlotLock();
    render(() => (
      <UpperFixedAxisFramedCashflowScrubChart
        cells={cellsAt(100)}
        scrub={false}
        plotLock={lock}
      />
    ));
    expect(lock.ticks()?.some((tick) => tick.label !== "")).toBe(true);
  });
});
