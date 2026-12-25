// The line that is always drawn, whatever is selected.
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { pointer } from "../../test-utils/pointer";
import { dailyCells } from "../DateAxis";
import { CashflowCompareCard } from "./CashflowCompareCard";
import {
  type ComparedLines,
  type DrawnComparison,
  type ForecastLine,
  behindSelected,
  comparedWith,
  drawComparison,
} from "./comparedLines";
import { dayReading } from "./readings";
import { spreadOf } from "./spread";

const DAYS = dailyCells(new Date(2026, 0, 1), new Date(2026, 0, 4));
const line = (id: string, cents: number, color?: string): ForecastLine => ({
  id,
  name: `Plan ${id}`,
  balancesCents: [cents, cents, cents],
  color,
});
const BASE = line("base", 90_000, "teal");
const [A, B, C, D] = [
  line("a", 10_000, "red"),
  line("b", 20_000, "blue"),
  line("c", 30_000, "tan"),
  line("d", 40_000, "plum"),
];
const SHOWN = {
  nothing: null,
  none: { kind: "none", lines: [A, B] },
  one: { kind: "one", line: A, others: [B, C] },
  pair: { kind: "pair", primary: A, secondary: B, others: [C, D] },
  many: { kind: "many", lines: [A, B, C], others: [D] },
} as const satisfies Record<string, ComparedLines | null>;
const KINDS = ["nothing", "none", "one", "pair", "many"] as const;

const draw = (shown: ComparedLines | null): DrawnComparison =>
  drawComparison(comparedWith({ shown, baseline: BASE }), BASE);
/** Every line as "id tone", in the order that the chart paints them. */
const painted = ({ main, beside }: DrawnComparison): string[] => [
  ...beside.map(({ id, tone }) => `${id} ${tone}`),
  `${main.line.id} ${main.tone}`,
];
const hovered = (shown: ComparedLines | null): HTMLElement => {
  const root = render(() => (
    <CashflowCompareCard days={DAYS} shown={shown} baseline={BASE} />
  )).container;
  const frame = root.querySelector(".sui-scrub-chart__frame");
  if (!frame) throw new Error("no chart");
  pointer(frame).move({ clientX: 200, clientY: 60 });
  return root;
};

describe("two grey lines that are equal at first", () => {
  it("dash together: each one starts on the first day", () => {
    const { container } = render(() => (
      <CashflowCompareCard days={DAYS} shown={SHOWN.one} baseline={BASE} />
    ));
    const firstX = (tone: string) => {
      const points = container
        .querySelector(`.sui-cashflow-scrub-chart__line[data-tone="${tone}"]`)
        ?.getAttribute("points")
        ?.split(" ")
        .map((point) => Number(point.split(",")[0]));
      return points && points[0] < points[points.length - 1];
    };
    expect(firstX("faint")).toBe(true);
    expect(firstX("focus")).toBe(false);
  });
});

describe("the baseline", () => {
  it("is over the grey lines and under the selected ones", () => {
    expect(painted(draw(SHOWN.nothing))).toEqual(["base baseline"]);
    expect(painted(draw(SHOWN.none))).toEqual([
      "a faint",
      "b faint",
      "base baseline",
    ]);
    expect(painted(draw(SHOWN.one))).toEqual([
      "b faint",
      "c faint",
      "base baseline",
      "a focus",
    ]);
    expect(painted(draw(SHOWN.pair))).toEqual([
      "base baseline",
      "b focus",
      "a context",
    ]);
    expect(painted(draw(SHOWN.many))).toEqual([
      "base baseline",
      "b focus",
      "c focus",
      "a focus",
    ]);
  });

  it("is drawn once when it is among the lines too", () => {
    expect(painted(draw({ kind: "none", lines: [BASE, A] }))).toEqual([
      "a faint",
      "base baseline",
    ]);
    const pair = draw({ ...SHOWN.pair, others: [BASE, C] });
    expect(pair.hiddenNames).toEqual(["Plan c"]);
  });

  it("takes no color, is not a selection and has no edge", () => {
    const { baseline, selected } = draw(SHOWN.one);
    expect(baseline?.line.color).toBeUndefined();
    expect(selected.map((drawn) => drawn.line.id)).toEqual(["a"]);
    const root = hovered(SHOWN.none);
    expect(
      root.querySelectorAll(".sui-cashflow-scrub-chart__outline"),
    ).toHaveLength(0);
  });

  it("is drawn as the selected line when the reader selects it", () => {
    const one = draw({ kind: "one", line: BASE, others: [A] });
    expect(painted(one)).toEqual(["a faint", "base focus"]);
    expect(one.main.line.color).toBe("teal");
    expect(one.baseline).toBeNull();
  });

  it("is never dashed, and neither is the line beside it in a pair", () => {
    const first = draw({ kind: "pair", primary: BASE, secondary: A });
    const second = draw({ kind: "pair", primary: A, secondary: BASE });
    expect(painted(first)).toEqual(["a focus", "base focus"]);
    expect(painted(second)).toEqual(["base focus", "a focus"]);
  });

  it("keeps its name when there are too many names", () => {
    const many = Array.from({ length: 30 }, (_, i) => line(`n${i}`, 50_000 + i));
    const shown = { kind: "one", line: A, others: many } as const;
    const root = render(() => (
      <CashflowCompareCard days={DAYS} shown={shown} baseline={line("base", 50_010)} />
    )).container;
    const names = [
      ...root.querySelectorAll(".sui-cashflow-scrub-chart__label"),
    ].map((el) => el.textContent);
    expect(names).toContain("Plan base");
    expect(names.length).toBeLessThan(32);
  });

  it("does not count as a scenario in the title", () => {
    expect(KINDS.map((kind) => draw(SHOWN[kind]).subject)).toEqual([
      "Plan base",
      "All 2 scenarios",
      "Plan a",
      "Plan b against Plan a",
      "3 of 4 scenarios",
    ]);
    expect(draw({ kind: "none", lines: [A] }).subject).toBe(
      "Plan a and Plan base",
    );
  });

  it("is in the readings with none or one selected, and not with more", () => {
    const readsIt = (shown: ComparedLines | null) =>
      JSON.stringify(
        dayReading(comparedWith({ shown, baseline: BASE }), 0),
      ).includes("Plan base");
    expect(KINDS.map((kind) => readsIt(SHOWN[kind]))).toEqual([
      true,
      true,
      true,
      false,
      false,
    ]);
    const shade = (shown: ComparedLines) =>
      spreadOf(behindSelected(draw(shown)))?.(0);
    expect(shade(SHOWN.none)).toEqual({ low: 10_000, high: 90_000 });
    expect(shade(SHOWN.one)).toEqual({ low: 20_000, high: 90_000 });
    expect(shade(SHOWN.pair)).toBeUndefined();
    expect(shade(SHOWN.many)).toBeUndefined();
  });

  it("is last on the hover card, whatever is selected", () => {
    const idsOn = (kind: (typeof KINDS)[number]) =>
      [...hovered(SHOWN[kind]).querySelectorAll("[data-hover-row]")].map((el) =>
        el.getAttribute("data-hover-row"),
      );
    expect(KINDS.map(idsOn)).toEqual([
      ["base"],
      ["base"],
      ["a", "base"],
      ["b", "a", "base"],
      ["c", "b", "a", "base"],
    ]);
  });
});
