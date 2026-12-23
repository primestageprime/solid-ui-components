import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { pointer } from "../../test-utils/pointer";
import { dailyCells } from "../DateAxis";
import { CashHoverCard } from "./CashHoverCard";
import { CashflowCompareCard } from "./CashflowCompareCard";
import type { ComparedLines, ForecastLine } from "./comparedLines";
import { hoverRows } from "./hoverRows";
import { levelsOf } from "./levels";

const DAYS = dailyCells(
  new Date("2026-05-01T00:00:00Z"),
  new Date("2026-05-10T00:00:00Z"),
);
const line = (id: string, cents: number): ForecastLine => ({
  id,
  name: `Plan ${id}`,
  balancesCents: DAYS.map((_, i) => cents * (i + 1)),
});
const [A, B] = [line("a", 1_234_500), line("b", -2_000_000)];
const [TEAL, PLUM] = [
  { ...A, color: "teal" },
  { ...B, color: "plum" },
];

/** The chart with the pointer over the middle of it. */
const hovered = (shown: ComparedLines): HTMLElement => {
  const { container } = render(() => (
    <CashflowCompareCard
      days={DAYS}
      shown={shown}
      goalCents={9_000_000}
      startingBalanceCents={1_000_000}
      floorCents={500_000}
    />
  ));
  const frame = container.querySelector(".sui-scrub-chart__frame");
  if (!frame) throw new Error("no chart");
  pointer(frame).move({ clientX: 200, clientY: 60 });
  return container;
};
const cardOf = (root: HTMLElement) =>
  root.querySelector(".sui-cashflow-scrub-chart__hover-tooltip");
const lookOf = (el: Element | null | undefined) =>
  ["stroke", "stroke-dasharray"].map((name) => el?.getAttribute(name) ?? null);

describe("CashHoverCard", () => {
  it("shows the day, then a name and full dollars for each row", () => {
    const { container } = render(() => (
      <CashHoverCard
        day={DAYS[2].start}
        rows={hoverRows([], levelsOf({ floorCents: 3_000_000 }), 2)}
      />
    ));
    expect(container.textContent).toBe("2026-05-03Cash floor$30,000");
  });
});

describe("a row with a range", () => {
  it("puts the range under the balance", () => {
    const ranged = {
      ...A,
      rangeCents: DAYS.map(() => ({ low: -1_000_000, high: 2_000_000 })),
    };
    const root = hovered({ kind: "one", line: ranged, others: [B] });
    const row = cardOf(root)?.querySelector('[data-hover-row="a"]');
    expect(row?.textContent).toMatch(/^Plan a\$[\d,]+range −\$10,000 – \$20,000$/);
  });
});

describe("a pointer on the name of a line", () => {
  it("keeps that line's range at full strength, and fades the others", () => {
    const ranged = {
      ...A,
      rangeCents: DAYS.map(() => ({ low: 0, high: 2_000_000 })),
    };
    // The chart emphasises only a line that paints, and jsdom resolves no token.
    const { container } = render(() => (
      <>
        <style>{".sui-cashflow-scrub-chart__line { stroke: rgb(1, 2, 3); }"}</style>
        <CashflowCompareCard
          days={DAYS}
          shown={{ kind: "one", line: ranged, others: [B] }}
        />
      </>
    ));
    const name = [
      ...container.querySelectorAll(".sui-cashflow-scrub-chart__label-group"),
    ].find((g) => g.textContent === "Plan a");
    if (!name) throw new Error("no name on the line");
    name.dispatchEvent(new MouseEvent("pointerenter"));
    const faded = (id: string) =>
      container
        .querySelector(`[data-series-id="${id}"]`)
        ?.classList.contains("sui-cashflow-scrub-chart__line--muted");
    expect([faded("a:low"), faded("a:high"), faded("b")]).toEqual([
      false,
      false,
      true,
    ]);
    expect(
      container.querySelector(".sui-cashflow-scrub-chart__band--muted"),
    ).toBeNull();
  });
});

describe("the hover card on CashflowCompareCard", () => {
  it("is not there until the pointer is on the chart", () => {
    const { container } = render(() => (
      <CashflowCompareCard days={DAYS} shown={{ kind: "all", lines: [A, B] }} />
    ));
    expect(cardOf(container)).toBeNull();
  });

  it.each<ComparedLines>([
    { kind: "all", lines: [A, B] },
    { kind: "one", line: A, others: [B] },
    { kind: "pair", primary: A, secondary: B },
    { kind: "pair", primary: TEAL, secondary: PLUM },
  ])("draws each swatch as its line is drawn ($kind)", (shown) => {
    const root = hovered(shown);
    const rows = [...(cardOf(root)?.querySelectorAll("[data-hover-row]") ?? [])];
    expect(rows).toHaveLength(5);
    const mainId = shown.kind === "pair" ? shown.primary.id : "a";
    for (const row of rows) {
      const id = row.getAttribute("data-hover-row");
      const drawn = root.querySelector(
        id === mainId ? "[data-primary-line]" : `[data-series-id="${id}"]`,
      );
      expect(drawn).not.toBeNull();
      expect(lookOf(row.querySelector("svg line"))).toEqual(lookOf(drawn));
    }
  });

  it("puts the levels last", () => {
    const text = cardOf(hovered({ kind: "one", line: A, others: [B] }))?.textContent;
    expect(text).toMatch(
      /^2026-05-\d\dPlan a\$[\d,]+Plan b−\$[\d,]+Cash goal\$90,000Starting balance\$10,000Cash floor\$5,000$/,
    );
  });
});
