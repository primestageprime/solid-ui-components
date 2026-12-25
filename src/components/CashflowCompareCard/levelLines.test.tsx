// How a level is drawn: one weight and dash, over the axis, at its full thickness.
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { dailyCells } from "../DateAxis";
import { CashflowCompareCard } from "./CashflowCompareCard";
import type { CashLevels } from "./levels";

const DAYS = dailyCells(new Date(2026, 0, 1), new Date(2026, 0, 4));
const mount = (levels: CashLevels) =>
  render(() => (
    <CashflowCompareCard
      days={DAYS}
      shown={{
        kind: "none",
        lines: [{ id: "a", name: "Plan a", balancesCents: [900, 700, 800] }],
      }}
      {...levels}
    />
  )).container;
const levelOf = (root: Element, tone: string) => {
  const line = root.querySelector(`[data-series-id="level:${tone}"]`);
  if (!line) throw new Error(`no ${tone}`);
  return line;
};

describe("a level", () => {
  const all = { goalCents: 1000, startingBalanceCents: 850, floorCents: 200 };

  it("is 1px with 4-3 dashes, whichever level it is", () => {
    const root = mount(all);
    for (const tone of ["goal", "opening", "floor"])
      expect(
        ["stroke-width", "stroke-dasharray"].map((name) =>
          levelOf(root, tone).getAttribute(name),
        ),
      ).toEqual(["1", "4 3"]);
  });

  it("comes after the axis lines in the page and before the balance lines", () => {
    const root = mount(all);
    const floor = levelOf(root, "floor");
    const isBefore = (a: Element | null, b: Element | null) =>
      a !== null &&
      b !== null &&
      (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    for (const axis of root.querySelectorAll(".sui-scrub-chart__axis-line"))
      expect(isBefore(axis, floor)).toBe(true);
    expect(isBefore(floor, root.querySelector("[data-primary-line]"))).toBe(
      true,
    );
  });

  it("is not in the clip that ends at the middle of a line on the plot's edge", () => {
    const root = mount(all);
    const clipOf = (el: Element | null) =>
      el?.closest("[clip-path]")?.getAttribute("clip-path");
    expect(clipOf(levelOf(root, "floor"))).toBeTruthy();
    expect(clipOf(levelOf(root, "floor"))).not.toBe(
      clipOf(root.querySelector("[data-primary-line]")),
    );
  });

  it("has the balance name that it is given, else Starting balance", () => {
    expect(mount(all).textContent).toContain("Starting balance");
    expect(
      mount({ ...all, startingBalanceName: "Current balance" }).textContent,
    ).toContain("Current balance");
  });
});
