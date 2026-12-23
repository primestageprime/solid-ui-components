// A line without a balance on some days: it is absent there, and never $0.
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { cashflowFitCents } from "../CashflowScrubChart/helpers";
import { dailyCells } from "../DateAxis";
import { CashflowCompareCard } from "./CashflowCompareCard";
import {
  type ComparedLines,
  type ForecastLine,
  drawComparison,
} from "./comparedLines";
import { hoverRows } from "./hoverRows";
import { dayReading, hoveredReading, wholeRange } from "./readings";
import { hoverReadout } from "./readout";
import { spreadOf } from "./spread";
import { widestRow } from "./widestRow";

const DAYS = dailyCells(
  new Date("2026-05-01T00:00:00Z"),
  new Date("2026-05-05T00:00:00Z"),
);
const line = (
  id: string,
  balancesCents: readonly (number | null)[],
): ForecastLine => ({ id, name: `Plan ${id}`, balancesCents });
const ACTUAL = line("actual", [50_000, 51_000, 52_000, 53_000, 54_000]);
const OLDER = line("older", [null, null, 52_000, 56_000, 57_000]);
const PAIR: ComparedLines = {
  kind: "pair",
  primary: OLDER,
  secondary: ACTUAL,
};
const pointsOf = (root: Element, selector: string) =>
  [...root.querySelectorAll(selector)].map(
    (el) => el.getAttribute("points")?.trim().split(" ").length,
  );
const MAIN = "[data-primary-line]";

describe("a line that starts late", () => {
  it("is drawn only on its own days, when it is the dashed line", () => {
    const { container } = render(() => (
      <CashflowCompareCard days={DAYS} shown={PAIR} />
    ));
    expect(pointsOf(container, MAIN)).toEqual([3]);
    expect(
      container.querySelector(MAIN)?.getAttribute("data-tone"),
    ).toBe("context");
    expect(pointsOf(container, '[data-series-id="actual"]')).toEqual([5]);
  });

  it("breaks at a gap in its middle", () => {
    const gap = line("gap", [1, 2, null, 4, 5]);
    const { container } = render(() => (
      <CashflowCompareCard
        days={DAYS}
        shown={{ kind: "one", line: gap, others: [] }}
      />
    ));
    expect(pointsOf(container, MAIN)).toEqual([2, 2]);
  });

  it("does not pull the y-axis to $0", () => {
    const cells = DAYS.map((day) => ({
      ...day,
      balanceCents: 0,
      cashflowCents: 0,
    }));
    expect(
      cashflowFitCents(
        {
          cells,
          balanceLineCells: [
            null,
            null,
            ...[52_000, 56_000, 57_000].map((balanceCents, i) => ({
              ...cells[i + 2],
              balanceCents,
            })),
          ],
        },
        false,
      ),
    ).toEqual({ min: 52_000, max: 57_000 });
  });

  it("shades the gap only where both have a balance, green where the solid line has more", () => {
    const band = (primary: ForecastLine, sign: string) =>
      render(() => (
        <CashflowCompareCard
          days={DAYS}
          shown={{ kind: "pair", primary, secondary: ACTUAL }}
        />
      )).container.querySelectorAll(
        `.sui-cashflow-scrub-chart__band--${sign}`,
      ).length;
    const less = line("less", [null, null, 10_000, 10_000, 10_000]);
    expect([band(less, "positive"), band(less, "negative")]).toEqual([1, 0]);
    const more = line("more", [null, null, 90_000, 90_000, 90_000]);
    expect([band(more, "positive"), band(more, "negative")]).toEqual([0, 1]);
  });
});

describe("a day without a balance", () => {
  it("is in no reading", () => {
    expect(dayReading(PAIR, 0)).toBeNull();
    expect(wholeRange({ kind: "none", lines: [OLDER, ACTUAL] })?.low).toEqual({
      name: "Plan actual",
      cents: 50_000,
      day: 0,
    });
    const drawn = drawComparison({ kind: "none", lines: [OLDER, ACTUAL] });
    expect(spreadOf(drawn.unselected)?.(0)).toBeNull();
    expect(widestRow(drawComparison(PAIR).selected).amount).toBe("$570");
  });

  it("has no row in the hover card", () => {
    const { selected } = drawComparison(PAIR);
    expect(hoverRows(selected, 0).map((row) => row.id)).toEqual(["actual"]);
    expect(hoverRows(selected, 3).map((row) => row.id)).toEqual([
      "actual",
      "older",
    ]);
  });

  it("leaves the other one of a pair to be read alone", () => {
    expect(hoveredReading(PAIR, 0)).toEqual({
      kind: "place",
      own: { name: "Plan actual", cents: 50_000 },
      others: null,
    });
    const readout = hoverReadout(PAIR, 0, "2026-05-01", {
      plotLeft: 0,
      plotRight: 100,
      xOf: (day) => day,
      yOf: (cents) => cents,
    });
    expect(readout.amount?.text).toBe("$500");
    expect(readout.spans[0]?.labels).toEqual([]);
    expect(hoveredReading(PAIR, 3)?.kind).toBe("gap");
  });
});
