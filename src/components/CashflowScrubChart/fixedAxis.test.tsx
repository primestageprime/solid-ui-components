// FixedAxisFramedCashflowScrubChart: the framed chart with its y-axis column
// fixed at 56px, whatever the data.
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { dailyCells } from "../DateAxis";
import {
  type CashflowCell,
  FramedCashflowScrubChart,
} from "./CashflowScrubChart";
import {
  CASHFLOW_FIXED_Y_AXIS_WIDTH,
  FixedAxisFramedCashflowScrubChart,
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
