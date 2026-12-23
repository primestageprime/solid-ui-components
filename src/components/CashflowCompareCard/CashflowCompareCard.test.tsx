import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { dailyCells } from "../DateAxis";
import { drawComparison } from "./comparedLines";
import { CashflowCompareCard, type ForecastLine } from "./index";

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
  it("draws every line alike when nothing is chosen", () => {
    const drawn = drawComparison({ kind: "all", lines: [A, B, C] });
    expect([drawn.mainTone, ...drawn.beside.map((s) => s.tone)]).toEqual([
      "focus",
      "focus",
      "focus",
    ]);
  });

  it("puts one line in front of the others", () => {
    const drawn = drawComparison({ kind: "one", line: B, others: [A, C] });
    expect(drawn.main.id).toBe("b");
    expect(drawn.beside.map((s) => s.tone)).toEqual(["context", "context"]);
  });

  it("measures the secondary against the primary", () => {
    const drawn = drawComparison({ kind: "pair", primary: A, secondary: B });
    expect(drawn.main.id).toBe("a");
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
    expect(at('title="upper"')).toBe("Cash Flow");
    expect(at('title="lower"')).toBe("Pinned");
    expect(at('body="lower"')).toBe("cards");
    expect(built).toBe(1);
  });

  it("stripes the gap only where the secondary has less cash", () => {
    const striped = (root: HTMLElement) =>
      root.querySelectorAll('.sui-cashflow-scrub-chart__band--negative[fill^="url(#"]').length;
    expect(striped(mount(A, B))).toBe(0);
    expect(striped(mount(B, A))).toBeGreaterThan(0);
  });
});
