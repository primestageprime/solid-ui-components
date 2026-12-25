// A pair with the range of its primary: a model beside what happened.
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { pointer } from "../../test-utils/pointer";
import { cashflowFitCents } from "../CashflowScrubChart/helpers";
import { dailyCells } from "../DateAxis";
import { CashflowCompareCard } from "./CashflowCompareCard";
import {
  type ComparedLines,
  type ForecastLine,
  comparedWith,
  drawComparison,
} from "./comparedLines";

const DAYS = dailyCells(new Date(2026, 0, 1), new Date(2026, 0, 4));
const line = (id: string, cents: number): ForecastLine => ({
  id,
  name: `Plan ${id}`,
  balancesCents: DAYS.map(() => cents),
});
const ACTUAL = line("actual", 2_000_000);
const MODEL: ForecastLine = {
  ...line("model", 3_000_000),
  rangeCents: DAYS.map(() => ({ low: 1_000_000, high: 9_000_000 })),
};
const PLAIN = { kind: "pair", primary: MODEL, secondary: ACTUAL } as const;
const RANGED = { ...PLAIN, range: "primary" } as const;

const drawn = (shown: ComparedLines, baseline?: ForecastLine) =>
  drawComparison(
    comparedWith(baseline ? { shown, baseline } : { shown }),
    baseline,
  );
const drawnIds = (shown: ComparedLines, baseline?: ForecastLine) =>
  drawn(shown, baseline).beside.map((s) => [s.id, s.fill?.tone]);

describe("a pair's range", () => {
  it("is not drawn unless the pair asks for it", () => {
    expect(drawnIds(PLAIN)).toEqual([["actual", "gap"]]);
  });

  it("is under the shaded gap, and only the primary has one", () => {
    const both = { ...RANGED, secondary: { ...ACTUAL, rangeCents: MODEL.rangeCents } };
    expect(drawnIds(both)).toEqual([
      ["model:low", undefined],
      ["model:high", "focus"],
      ["actual", "gap"],
    ]);
  });

  it("stays with a line that is always drawn, in the pair or beside it", () => {
    expect(drawnIds(RANGED, line("base", 1)).map(([id]) => id)).toEqual([
      "model:low",
      "model:high",
      "base",
      "actual",
    ]);
    const pair = drawn(RANGED, MODEL);
    expect(pair.main).toMatchObject({ tone: "focus", withRange: true });
    expect(pair.beside.map((s) => s.id)).toEqual([
      "model:low",
      "model:high",
      "actual",
    ]);
  });

  it("is on the y-axis", () => {
    const fit = (shown: ComparedLines) => {
      const cells = DAYS.map((day, i) => ({
        ...day,
        cashflowCents: 0,
        balanceCents: MODEL.balancesCents[i] ?? 0,
      }));
      return cashflowFitCents(
        { cells, balanceSeries: [...drawn(shown).beside] },
        false,
      );
    };
    expect(fit(PLAIN)).toMatchObject({ min: 2_000_000 });
    expect(fit(RANGED)).toMatchObject({ min: 1_000_000 });
    expect(fit(RANGED)?.max).toBeGreaterThanOrEqual(9_000_000);
  });

  it("is in the hover card, on the primary's row", () => {
    const textOf = (shown: ComparedLines) => {
      const { container } = render(() => (
        <CashflowCompareCard days={DAYS} shown={shown} />
      ));
      const frame = container.querySelector(".sui-scrub-chart__frame");
      if (!frame) throw new Error("no chart");
      pointer(frame).move({ clientX: 200, clientY: 60 });
      return container.textContent;
    };
    expect(textOf(PLAIN)).not.toContain("$90,000");
    expect(textOf(RANGED)).toMatch(/\$10,000\D+\$90,000/);
  });
});
