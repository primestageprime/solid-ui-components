import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { pointer } from "../../test-utils/pointer";
import { dailyCells } from "../DateAxis";
import { CashHoverCard } from "./CashHoverCard";
import { CashflowCompareCard } from "./CashflowCompareCard";
import {
  type ComparedLines,
  type ForecastLine,
  drawComparison,
} from "./comparedLines";
import { hoverRows } from "./hoverRows";

const DAYS = dailyCells(
  new Date("2026-05-01T00:00:00Z"),
  new Date("2026-05-10T00:00:00Z"),
);
const line = (id: string, cents: number, color?: string): ForecastLine => ({
  id,
  name: `Plan ${id}`,
  balancesCents: DAYS.map((_, i) => cents * (i + 1)),
  color,
});
const [A, B, C] = [
  line("a", 1_234_500, "teal"),
  line("b", -2_000_000, "plum"),
  line("c", 700_000),
];

const chart = (shown: ComparedLines): HTMLElement =>
  render(() => (
    <CashflowCompareCard
      days={DAYS}
      shown={shown}
      goalCents={9_000_000}
      floorCents={500_000}
    />
  )).container;
/** The chart with the pointer over the middle of it. */
const hovered = (shown: ComparedLines): HTMLElement => {
  const root = chart(shown);
  const frame = root.querySelector(".sui-scrub-chart__frame");
  if (!frame) throw new Error("no chart");
  pointer(frame).move({ clientX: 200, clientY: 60 });
  return root;
};
const cardOf = (root: HTMLElement) =>
  root.querySelector(".sui-cashflow-scrub-chart__hover-tooltip");
const lookOf = (el: Element | null | undefined) =>
  ["stroke", "stroke-dasharray"].map((name) => el?.getAttribute(name) ?? null);
const chipsOf = (root: HTMLElement) =>
  [...root.querySelectorAll(".sui-readout__chip")].map((el) => el.textContent);
const labelsOf = (root: HTMLElement) =>
  [...root.querySelectorAll("[data-readout-label]")].map(
    (el) => el.textContent,
  );

const NONE = { kind: "none", lines: [A, B, C] } as const;
const ONE = { kind: "one", line: A, others: [B, C] } as const;
const PAIR = { kind: "pair", primary: A, secondary: B } as const;
const MANY = { kind: "many", lines: [A, B, C], others: [] } as const;

describe("CashHoverCard", () => {
  it("shows the day, then a name and full dollars for each row", () => {
    const { container } = render(() => (
      <CashHoverCard
        day="2026-05-03"
        rows={hoverRows(drawComparison(ONE).selected, 2)}
        room={{ heightPx: 300, pointerY: () => null, yOf: () => 0 }}
        widest={{ names: [], amount: "", range: null }}
      />
    ));
    expect(container.textContent).toBe("2026-05-03Plan a$37,035");
  });
});

describe("the hover card on CashflowCompareCard", () => {
  it("is there only with the pointer on the chart and a line selected", () => {
    expect(cardOf(chart(ONE))).toBeNull();
    expect(cardOf(hovered(NONE))).toBeNull();
    expect(cardOf(hovered(ONE))).not.toBeNull();
  });

  it.each<ComparedLines>([
    ONE,
    PAIR,
    MANY,
  ])("draws each swatch as its line is drawn ($kind)", (shown) => {
    const root = hovered(shown);
    const rows = [
      ...(cardOf(root)?.querySelectorAll("[data-hover-row]") ?? []),
    ];
    expect(rows).toHaveLength(
      { one: 1, pair: 2, many: 3, none: 0, all: 0 }[shown.kind],
    );
    for (const row of rows) {
      const id = row.getAttribute("data-hover-row");
      const drawn = root.querySelector(
        id === "a" ? "[data-primary-line]" : `[data-series-id="${id}"]`,
      );
      expect(lookOf(row.querySelector("svg line"))).toEqual(lookOf(drawn));
    }
  });

  it("puts the range under the balance", () => {
    const ranged = {
      ...A,
      rangeCents: DAYS.map(() => ({ low: -1_000_000, high: 2_000_000 })),
    };
    const root = hovered({ kind: "one", line: ranged, others: [B] });
    const row = cardOf(root)?.querySelector('[data-hover-row="a"]');
    expect(row?.textContent).toMatch(
      /^Plan a\$[\d,]+range −\$10,000 – \$20,000$/,
    );
  });

  it("leaves out the rows that do not fit, and says how many", () => {
    const lines = Array.from({ length: 30 }, (_, i) => line(`${i}`, i * 1000));
    const [first, second, third, ...rest] = lines;
    const card = cardOf(
      hovered({
        kind: "many",
        lines: [first, second, third, ...rest],
        others: [],
      }),
    );
    const shown = card?.querySelectorAll("[data-hover-row]").length ?? 0;
    expect(shown).toBeGreaterThan(3);
    expect(card?.textContent).toContain(`and ${30 - shown} more`);
  });
});

describe("the reading on CashflowCompareCard", () => {
  it("has a day chip while the pointer is on the chart, and an amount chip only for one", () => {
    expect(chipsOf(chart(ONE))).toEqual([]);
    expect(chipsOf(hovered(ONE))).toEqual([
      expect.stringMatching(/^\$[\d,]+$/),
      expect.stringMatching(/^2026-05-\d\d$/),
    ]);
    for (const shown of [NONE, PAIR, MANY])
      expect(chipsOf(hovered(shown))).toEqual([
        expect.stringMatching(/^2026-05-/),
      ]);
  });

  it("reads the last day at rest, and all the days where lines are compared", () => {
    expect(labelsOf(chart(ONE))).toEqual([
      "−$53,450 Plan c",
      "−$323,450 Plan b",
    ]);
    expect(labelsOf(chart(PAIR))).toEqual(["$323,450 apart"]);
    expect(labelsOf(chart(NONE))).toEqual([
      "$123,450 Plan a",
      "−$200,000 Plan b",
      "$323,450 apart",
      "Highest $123,450 Plan a, 2026-05-10",
      "Lowest −$200,000 Plan b, 2026-05-10",
      "$323,450 apart",
    ]);
  });

  it("takes the place of the hover rule and its dots", () => {
    const root = hovered(NONE);
    expect(
      root.querySelector(".sui-cashflow-scrub-chart__hover-rule"),
    ).toBeNull();
    expect(
      root.querySelector(".sui-cashflow-scrub-chart__hover-dot"),
    ).toBeNull();
    expect(root.querySelectorAll(".sui-readout__span")).toHaveLength(1);
    expect(root.querySelectorAll(".sui-readout__rule--drop")).toHaveLength(1);
  });

  it("fades no line for a pointer on a name", () => {
    // The chart emphasises only a line that paints, and jsdom resolves no token.
    const { container } = render(() => (
      <>
        <style>
          {".sui-cashflow-scrub-chart__line { stroke: rgb(1, 2, 3); }"}
        </style>
        <CashflowCompareCard days={DAYS} shown={ONE} />
      </>
    ));
    const name = [
      ...container.querySelectorAll(".sui-cashflow-scrub-chart__label-group"),
    ].find((g) => g.textContent === "Plan a");
    if (!name) throw new Error("no name on the line");
    name.dispatchEvent(new MouseEvent("pointerenter"));
    expect(
      container.querySelector(".sui-cashflow-scrub-chart__line--muted"),
    ).toBeNull();
  });
});
