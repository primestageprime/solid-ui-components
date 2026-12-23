import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { dailyCells } from "../DateAxis";
import { type CashflowCell, CashflowScrubChart } from "./CashflowScrubChart";
import type { CashflowSeriesFill } from "./types";

const day = (iso: string): Date => new Date(`${iso}T00:00:00.000Z`);
const cells: CashflowCell[] = dailyCells(day("2026-05-01"), day("2026-05-20")).map(
  (cell) => ({ ...cell, cashflowCents: 0, balanceCents: 10_000 }),
);

/** Two charts, each with a line that starts above the balance and ends below. */
const draw = (fill: CashflowSeriesFill) =>
  render(() => (
    <>
      {[1, 2].map(() => (
        <CashflowScrubChart
          cells={cells}
          selected={3}
          onScrub={() => {}}
          balanceSeries={[
            { id: "other", balanceCents: (_, i) => 20_000 - i * 1_000, fill },
          ]}
        />
      ))}
    </>
  )).container;
const fills = (root: Element, sign: string) =>
  [...root.querySelectorAll(`.sui-cashflow-scrub-chart__band--${sign}`)].map((b) => b.getAttribute("fill"));

describe("the gap between two lines", () => {
  it("is solid above and striped below, with each chart's own stripes", () => {
    const root = draw({ tone: "gap" });
    const ids = [...root.querySelectorAll("pattern")].map((p) => p.id);
    expect(new Set(ids).size).toBe(2);
    expect(fills(root, "negative")).toEqual(ids.map((id) => `url(#${id})`));
    for (const fill of fills(root, "positive")) expect(fill).toContain("--sui-success");
  });

  it("leaves a band with no tone as it was, with no pattern", () => {
    const root = draw({});
    expect(root.querySelector("pattern")).toBeNull();
    expect(fills(root, "negative")[0]).toContain("--sui-cashflow-band-negative");
  });
});
