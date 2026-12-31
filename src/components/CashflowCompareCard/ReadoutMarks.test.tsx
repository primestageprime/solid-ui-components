import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { ReadoutMarks } from "./ReadoutMarks";
import type { Readout } from "./readout";

const PLOT = { left: 50, right: 850, top: 0, bottom: 300, frameRight: 950 };
const READOUT: Readout = {
  spans: [
    {
      x: 200.4,
      top: 80,
      bottom: 220,
      side: "left",
      labels: [
        {
          at: "high",
          before: "Highest ",
          amount: "$10",
          after: " Plan a",
          terse: "",
        },
      ],
    },
  ],
  dots: [{ x: 200.4, y: 150 }],
  levels: [{ toX: 400, y: 80 }],
  drop: { x: 200.4, fromY: 220 },
  amount: { at: 150, text: "$5", rule: { toX: 200.4, y: 150 } },
  day: { at: 200.4, text: "2027-01-01" },
};
const draw = (readout: Readout, card?: string) =>
  render(() => <ReadoutMarks readout={readout} plot={PLOT} card={card} />)
    .container;
const count = (root: HTMLElement, selector: string) =>
  root.querySelectorAll(selector).length;

describe("ReadoutMarks", () => {
  it("draws each mark, label and chip of a reading, and the card", () => {
    const root = draw(READOUT, "the card");
    expect(count(root, ".sui-readout__span")).toBe(1);
    expect(count(root, ".sui-readout__dot")).toBe(1);
    expect(count(root, ".sui-readout__rule--level")).toBe(1);
    expect(root.querySelector("[data-readout-label]")?.textContent).toBe(
      "Highest $10 Plan a",
    );
    expect(root.querySelector(".sui-readout__chip--amount")?.textContent).toBe(
      "$5",
    );
    expect(root.querySelector(".sui-readout__chip--day")?.textContent).toBe(
      "2027-01-01",
    );
    expect(root.textContent).toContain("the card");
  });

  it("starts the vertical line, and the line down to the day, on one whole pixel", () => {
    const root = draw(READOUT);
    const edge = (selector: string, width: number) =>
      Number(root.querySelector(selector)?.getAttribute("x1")) - width / 2;
    expect(edge(".sui-readout__span", 1.5)).toBe(200);
    expect(edge(".sui-readout__rule--drop", 1)).toBe(200);
    expect(
      root.querySelector(".sui-readout__rule--drop")?.getAttribute("y1"),
    ).toBe("220");
  });

  it("draws nothing for an empty reading", () => {
    const root = draw({
      spans: [],
      dots: [],
      levels: [],
      drop: null,
      amount: null,
      day: null,
    });
    expect(
      count(root, "line, circle, [data-readout-label], .sui-readout__chip"),
    ).toBe(0);
  });
});
