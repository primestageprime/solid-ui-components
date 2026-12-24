// The panel under the chart: as tall as its content, or sharing the card's height.
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { dailyCells } from "../DateAxis";
import {
  CashflowCompareCard,
  type CashflowCompareCardProps,
} from "./CashflowCompareCard";

const CHART = {
  days: dailyCells(new Date(2026, 0, 1), new Date(2026, 0, 4)),
  shown: {
    kind: "one",
    line: { id: "a", name: "Plan a", balancesCents: [1, 2, 3] },
    others: [],
  },
} as const satisfies CashflowCompareCardProps;
const PANEL = { title: "Pay levels", body: <p>levels</p> };

const draw = (props: CashflowCompareCardProps): HTMLElement =>
  render(() => <CashflowCompareCard {...props} />).container;
const part = (root: HTMLElement, selector: string): HTMLElement => {
  const found = root.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`no ${selector}`);
  return found;
};
const grow = (root: HTMLElement, kind: "body" | "card") =>
  ["upper", "lower"].map(
    (at) => part(root, `[data-stacked-${kind}="${at}"]`).style.flexGrow,
  );

describe("the panel under the chart", () => {
  it.each([PANEL, { ...PANEL, height: "content" } as const])(
    "takes the height it needs",
    (lower) => {
      const root = draw({ ...CHART, lower });
      expect(part(root, '[data-stacked-body="lower"]').style.flex).toBe(
        "0 0 auto",
      );
    },
  );

  it("shares the height 3 to 2, or by the weights", () => {
    const lower = { ...PANEL, height: "share" } as const;
    expect(grow(draw({ ...CHART, lower }), "body")).toEqual(["3", "2"]);
    expect(grow(draw({ ...CHART, lower, weights: [1, 1] }), "body")).toEqual([
      "1",
      "1",
    ]);
  });

  it("is a second card with split, by the same weights", () => {
    const root = draw({
      ...CHART,
      lower: { ...PANEL, height: "share" },
      split: { lowerBorder: "rgb(1, 2, 3)" },
      weights: [1, 1],
    });
    expect(grow(root, "card")).toEqual(["1", "1"]);
    expect(part(root, '[data-stacked-card="lower"]').textContent).toContain(
      "levels",
    );
  });

  it("has types that refuse a split or weights with no second chart", () => {
    const refused: readonly CashflowCompareCardProps[] = [
      // @ts-expect-error a split needs a panel
      { ...CHART, split: {} },
      // @ts-expect-error weights need a panel
      { ...CHART, weights: [1, 1] },
      // @ts-expect-error a panel as tall as its content has no weight
      { ...CHART, lower: PANEL, weights: [1, 1] },
      // @ts-expect-error the difference strip is the one panel
      { ...CHART, differences: { title: "", days: [] }, split: {} },
    ];
    expect(refused).toHaveLength(4);
  });
});
