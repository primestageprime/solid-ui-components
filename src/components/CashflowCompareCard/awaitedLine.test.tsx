// A scenario that changes: its state is in the title, and the plot stays in place.
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { dailyCells } from "../DateAxis";
import {
  CashflowCompareCard,
  type CashflowCompareCardProps,
} from "./CashflowCompareCard";
import {
  type ForecastLine,
  comparedWith,
  drawComparison,
} from "./comparedLines";

const DAYS = dailyCells(new Date(2026, 0, 1), new Date(2026, 0, 4));
const BASE = { id: "base", name: "Baseline", balancesCents: [9, 9, 9] };
const SAVED: ForecastLine = {
  id: "a",
  name: "Hire two technicians",
  balancesCents: [9, 8, 7],
};
const CHANGED: ForecastLine = { ...SAVED, state: "unsaved" };
const AWAITED = { id: "a", name: SAVED.name, state: "unsaved" };
const one = (line: ForecastLine) =>
  ({ shown: { kind: "one", line, others: [] }, baseline: BASE }) as const;
const awaited = { shown: null, baseline: BASE, awaited: AWAITED } as const;

const drawn = (given: Parameters<typeof comparedWith>[0]) =>
  drawComparison(comparedWith(given), given.baseline, given.awaited);
const card = (given: Pick<CashflowCompareCardProps, "shown" | "baseline">) => {
  const props = { days: DAYS, ...given } as CashflowCompareCardProps;
  return render(() => <CashflowCompareCard {...props} />).container;
};

describe("a line's state", () => {
  it("is in the title, and not in the name at the line's end", () => {
    const { subject, main } = drawn(one(CHANGED));
    expect(subject).toBe("Hire two technicians (unsaved)");
    expect(main.line.name).toBe("Hire two technicians");
    expect(drawn(one(SAVED)).subject).toBe("Hire two technicians");
  });
});

describe("a scenario whose figures are awaited", () => {
  it("is named in the title, and only the baseline is drawn, in its own look", () => {
    const root = card(awaited);
    expect(root.textContent).toContain("Hire two technicians (unsaved)");
    const lines = root.querySelectorAll(".sui-cashflow-scrub-chart__line");
    expect([...lines].map((line) => line.getAttribute("data-tone"))).toEqual([
      "baseline",
    ]);
    expect(drawn(awaited).selected).toEqual([]);
  });

  it("gets no reading at rest: a reading of the baseline would flash", () => {
    const spans = (given: Parameters<typeof card>[0]) =>
      card(given).querySelectorAll(".sui-readout__span").length;
    expect(spans(one(SAVED))).toBeGreaterThan(0);
    expect(spans(awaited)).toBe(0);
  });

  it("keeps the plot's width and the y-axis from the saved line to the changed one", () => {
    const keys = [one(SAVED), awaited, one(CHANGED)].map((g) => drawn(g).key);
    expect(new Set(keys).size).toBe(1);
    const ends = [one(SAVED), awaited, one(CHANGED)].map((given) =>
      card(given)
        .querySelector('.sui-cashflow-scrub-chart__line[data-tone="baseline"]')
        ?.getAttribute("points")
        ?.split(" ")
        .map((point) => point.split(",")[0]),
    );
    expect(ends[0]).toBeDefined();
    expect(ends[1]).toEqual(ends[0]);
    expect(ends[2]).toEqual(ends[0]);
  });
});
