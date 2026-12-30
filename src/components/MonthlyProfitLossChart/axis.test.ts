// THE Y-AXIS GROWS TO FIT AND COMES DOWN ONLY ON THE FIT BUTTON, so bars that
// shrink read as bars, not as an axis that moved. It holds one domain per
// mode. The page owns where a held figure lives; `hold` here is the least one:
// kept by name, it takes the first figure and then only rises.
import { createRenderEffect, createRoot, type Signal } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { beforeEach, describe, expect, it } from "vitest";
import { createHeldProfitLossDomain, type HoldReach } from "./axis";
import type { ProfitLossMode, ProfitLossMonth } from "./types";

const kept = new Map<string, Signal<number | null>>();
beforeEach(() => kept.clear());
const hold: HoldReach = (name, ask) => {
  const [top, setTop] = kept.get(name) ?? createSignal<number | null>(null);
  kept.set(name, [top, setTop]);
  createRenderEffect(ask, (next) => {
    if (next !== null)
      setTop((now) => (now === null ? next : Math.max(now, next)));
  });
  return { top, refit: () => setTop(ask()) };
};

const cell = (revenueCents: number, expenseCents: number): ProfitLossMonth => ({
  month: "2026-11",
  revenueCents,
  expenseCents,
  netCents: revenueCents - expenseCents,
});

/** The axis as a page mounts it, over one category's one month. */
const panel = (first: ProfitLossMonth | null) =>
  createRoot((dispose) => {
    const [cells, setCells] = createSignal<readonly ProfitLossMonth[]>(
      first === null ? [] : [first],
    );
    const [mode, setMode] = createSignal<ProfitLossMode>("full");
    const axis = createHeldProfitLossDomain(cells, mode, hold);
    const ends = (): readonly [number, number] => [
      axis.domain().lo,
      axis.domain().hi,
    ];
    return {
      axis,
      ends,
      bars: (c: ProfitLossMonth) => setCells([c]),
      mode: setMode,
      unmount: dispose,
    };
  });

describe("the chart's y-axis", () => {
  it("takes the bars' reach both ways when the page loads", () => {
    const p = panel(cell(68_200_00, 37_600_00));
    expect(p.ends()).toEqual([-40_000_00, 80_000_00]);
    p.unmount();
  });

  it("waits for the first figure, on a small axis of its own", () => {
    const p = panel(null);
    expect(p.ends()).toEqual([-1_000_00, 1_000_00]);
    p.bars(cell(68_200_00, 37_600_00));
    expect(p.ends()).toEqual([-40_000_00, 80_000_00]);
    p.unmount();
  });

  it("grows when a category's bars outgrow it, above or below $0", () => {
    const p = panel(cell(68_200_00, 37_600_00));
    p.bars(cell(110_000_00, 37_600_00));
    expect(p.ends()).toEqual([-50_000_00, 125_000_00]);
    p.bars(cell(110_000_00, 90_000_00));
    expect(p.ends()).toEqual([-100_000_00, 150_000_00]);
    p.unmount();
  });

  it("holds when they shrink, so toggling a category reads as bars rising and falling", () => {
    const p = panel(cell(68_200_00, 37_600_00));
    const ends = [
      cell(10_000_00, 5_000_00),
      cell(68_200_00, 37_600_00),
      cell(0, 0),
    ].map((c) => {
      p.bars(c);
      return p.ends();
    });
    expect(ends).toEqual([
      [-40_000_00, 80_000_00],
      [-40_000_00, 80_000_00],
      [-40_000_00, 80_000_00],
    ]);
    p.unmount();
  });

  it("comes down to the bars on Fit", () => {
    const p = panel(cell(68_200_00, 37_600_00));
    p.bars(cell(10_000_00, 5_000_00));
    p.axis.refit();
    expect(p.ends()).toEqual([-5_000_00, 10_000_00]);
    p.unmount();
  });

  it("P&L only rescales to the net figures, and back again", () => {
    const p = panel(cell(68_200_00, 37_600_00));
    p.mode("pnl");
    expect(p.ends()).toEqual([-10_000_00, 40_000_00]);
    p.mode("full");
    expect(p.ends()).toEqual([-40_000_00, 80_000_00]);
    p.unmount();
  });

  it("each toggle state holds its own domain while the bars shrink", () => {
    const p = panel(cell(68_200_00, 37_600_00));
    p.bars(cell(10_000_00, 5_000_00));
    p.mode("pnl");
    expect(p.ends()).toEqual([-10_000_00, 40_000_00]);
    p.unmount();
  });

  it("keeps its domain through another tab and back", () => {
    const first = panel(cell(68_200_00, 37_600_00));
    first.unmount();
    const again = panel(cell(10_000_00, 5_000_00));
    expect(again.ends()).toEqual([-40_000_00, 80_000_00]);
    again.unmount();
  });
});
