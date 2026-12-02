import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { ProportionBar, type ProportionPart } from "./ProportionBar";
import { CompactProportionBar, HeadlineProportionBar } from "./variants";

const PARTS: ProportionPart[] = [
  { label: "Investment $529k · 96%", color: "green", share: 0.96 },
  { label: "Cash $22k · 4%", color: "blue", share: 0.04 },
  { label: "Card owed $12.00", color: "orange", share: 0, tone: "danger" },
];

const segments = (root: Element) => root.querySelectorAll(".stacked-progress-bar__segment");

describe("ProportionBar", () => {
  it("draws one segment per positive part and names every part", () => {
    const { container } = render(() => <ProportionBar parts={PARTS} />);
    expect(segments(container)).toHaveLength(2);
    expect(container.querySelectorAll(".sui-legend__item")).toHaveLength(3);
  });

  it("shows an owed part as danger text with no segment", () => {
    const { container } = render(() => <HeadlineProportionBar parts={PARTS} />);
    const owed = container.querySelector(".sui-legend__item--danger");
    expect(owed?.textContent).toBe("Card owed $12.00");
  });

  it("CompactProportionBar names four parts, then +N more", () => {
    const six = Array.from({ length: 6 }, (_, i) => ({ label: `H${i}`, color: "red", share: 1 / 6 }));
    const { container } = render(() => <CompactProportionBar parts={six} />);
    expect(segments(container)).toHaveLength(6);
    expect(container.querySelectorAll(".sui-legend__item")).toHaveLength(4);
    expect(container.textContent).toContain("+2 more");
  });
});
