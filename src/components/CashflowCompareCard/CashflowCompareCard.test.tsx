import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { dailyCells } from "../DateAxis";
import { drawComparison } from "./comparedLines";
import {
  CashflowCompareCard,
  type ComparedLines,
  type ForecastLine,
} from "./index";

const DAYS = dailyCells(
  new Date("2026-05-01T00:00:00Z"),
  new Date("2026-05-10T00:00:00Z"),
);
const line = (id: string, cents: number): ForecastLine => ({
  id,
  name: `Plan ${id}`,
  balancesCents: DAYS.map((_, i) => cents * (i + 1)),
});
const [A, B, C] = [line("a", 1000), line("b", 2000), line("c", 3000)];

describe("drawComparison", () => {
  const colorsOf = (drawn: ReturnType<typeof drawComparison>) => [
    drawn.main.line.color,
    ...drawn.beside.map((s) => s.color),
  ];
  const tonesOf = (drawn: ReturnType<typeof drawComparison>) => [
    drawn.main.tone,
    ...drawn.beside.map((s) => s.tone),
  ];
  const [RED, BLUE, TAN] = [
    { ...A, color: "red" },
    { ...B, color: "blue" },
    { ...C, color: "tan" },
  ];

  it.each(["none", "all"] as const)("draws every line grey for %s", (kind) => {
    const drawn = drawComparison({ kind, lines: [RED, BLUE, TAN] });
    expect(tonesOf(drawn)).toEqual(["faint", "faint", "faint"]);
    expect(colorsOf(drawn)).toEqual([undefined, undefined, undefined]);
    expect(drawn.selected).toEqual([]);
  });

  it("colours only the selected line, and both of a pair", () => {
    const one = drawComparison({ kind: "one", line: BLUE, others: [RED, TAN] });
    expect(colorsOf(one)).toEqual(["blue", undefined, undefined]);
    const pair = drawComparison({ kind: "pair", primary: RED, secondary: TAN });
    expect(colorsOf(pair)).toEqual(["red", "tan"]);
  });

  it("draws three or more alike, and keeps room for the names of the others", () => {
    const drawn = drawComparison({
      kind: "many",
      lines: [RED, BLUE, TAN],
      others: [line("d", 1)],
    });
    expect(tonesOf(drawn)).toEqual(["focus", "focus", "focus"]);
    expect(colorsOf(drawn)).toEqual(["red", "blue", "tan"]);
    expect(drawn.hiddenNames).toEqual(["Plan d"]);
    expect(drawn.subject).toBe("3 of 4 scenarios");
  });

  it("puts one line in front of the others", () => {
    const drawn = drawComparison({ kind: "one", line: B, others: [A, C] });
    expect(drawn.main.line.id).toBe("b");
    expect(drawn.beside.map((s) => s.tone)).toEqual(["faint", "faint"]);
  });

  const ranged: ForecastLine = {
    ...B,
    rangeCents: DAYS.map((_, i) => ({
      low: 2000 * (i + 1) - 500,
      high: 2000 * (i + 1) + 500,
    })),
  };

  it("draws the range of the one line that leads, and shades no gap", () => {
    const drawn = drawComparison({ kind: "one", line: ranged, others: [A] });
    expect(drawn.beside.map((s) => [s.id, s.tone, s.fill?.tone])).toEqual([
      ["b:low", "edge", undefined],
      ["b:high", "edge", "focus"],
      ["a", "faint", undefined],
    ]);
  });

  it("draws no range for none or for a pair", () => {
    const all = drawComparison({ kind: "all", lines: [ranged, A] });
    const pair = drawComparison({
      kind: "pair",
      primary: A,
      secondary: ranged,
    });
    expect(all.beside.map((s) => s.id)).toEqual(["a"]);
    expect(pair.beside.map((s) => [s.id, s.fill?.tone])).toEqual([
      ["b", "gap"],
    ]);
  });

  it("measures the secondary against the primary", () => {
    const drawn = drawComparison({ kind: "pair", primary: A, secondary: B });
    expect(drawn.main.line.id).toBe("a");
    expect(drawn.beside).toMatchObject([
      { id: "b", tone: "focus", fill: { tone: "gap" } },
    ]);
  });
});

describe("CashflowCompareCard", () => {
  const mount = (primary: ForecastLine, secondary: ForecastLine) =>
    render(() => (
      <CashflowCompareCard
        days={DAYS}
        shown={{ kind: "pair", primary, secondary }}
        floorCents={500}
      />
    )).container;

  it("holds a panel under the chart, built once", () => {
    let built = 0;
    const Cards = () => {
      built += 1;
      return <p>cards</p>;
    };
    const { container } = render(() => (
      <CashflowCompareCard
        days={DAYS}
        shown={{ kind: "all", lines: [A, B] }}
        lower={{ title: "Pinned", body: <Cards /> }}
      />
    ));
    const at = (name: string) =>
      container.querySelector(`[data-stacked-${name}]`)?.textContent;
    expect(at('title="upper"')).toBe("Cash Flow · All 2 scenarios");
    expect(at('title="lower"')).toBe("Pinned");
    expect(at('body="lower"')).toBe("cards");
    expect(built).toBe(1);
  });

  it("names what is compared in its title", () => {
    const titleOf = (shown: ComparedLines) =>
      render(() => (
        <CashflowCompareCard days={DAYS} shown={shown} />
      )).container.querySelector('[data-stacked-title="upper"]')?.textContent;
    expect(titleOf({ kind: "one", line: B, others: [A] })).toBe(
      "Cash Flow · Plan b",
    );
    expect(titleOf({ kind: "pair", primary: A, secondary: B })).toBe(
      "Cash Flow · Plan b against Plan a",
    );
  });

  it("writes the name of each line and each level that was given", () => {
    const { container } = render(() => (
      <CashflowCompareCard
        days={DAYS}
        shown={{ kind: "one", line: A, others: [B] }}
        goalCents={90_000}
        floorCents={-40_000}
      />
    ));
    const names = [
      ...container.querySelectorAll(".sui-cashflow-scrub-chart__label-group"),
    ].map((el) => el.textContent);
    expect(names.sort()).toEqual([
      "Cash floor",
      "Cash goal",
      "Plan a",
      "Plan b",
    ]);
  });

  it("fits the y-axis to the lines and the floor, not to zero", () => {
    const high = (l: ForecastLine): ForecastLine => ({
      ...l,
      balancesCents: l.balancesCents.map((cents) => (cents ?? 0) + 50_000),
    });
    const { container } = render(() => (
      <CashflowCompareCard
        days={DAYS}
        shown={{ kind: "pair", primary: high(A), secondary: high(B) }}
        floorCents={40_000}
      />
    ));
    const labels = [...container.querySelectorAll("svg text")].map(
      (el) => el.textContent,
    );
    expect(labels).toContain("$400");
    expect(labels).not.toContain("$0");
  });

  it("stripes the gap only where the secondary has less cash", () => {
    const striped = (root: HTMLElement) =>
      root.querySelectorAll(
        '.sui-cashflow-scrub-chart__band--negative[fill^="url(#"]',
      ).length;
    expect(striped(mount(A, B))).toBe(0);
    expect(striped(mount(B, A))).toBeGreaterThan(0);
  });

  it("stops the chart's own line, and the gap, on its last day", () => {
    const short: ForecastLine = {
      ...A,
      balancesCents: A.balancesCents.slice(0, 4),
    };
    const root = mount(short, B);
    const points = root
      .querySelector("[data-primary-line]")
      ?.getAttribute("points");
    expect(points?.split(" ")).toHaveLength(4);
    // The line is drawn from its end.
    const lastX = Number(points?.split(" ")[0]?.split(",")[0]);
    const band = root.querySelector(".sui-cashflow-scrub-chart__band");
    const xs = [
      ...(band?.outerHTML.matchAll(/(-?[\d.]+),(-?[\d.]+)/g) ?? []),
    ].map((m) => Number(m[1]));
    expect(xs.length).toBeGreaterThan(0);
    expect(Math.max(...xs)).toBeCloseTo(lastX, 0);
  });
});
