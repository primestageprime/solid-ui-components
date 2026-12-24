import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import type { ColumnCategory, ColumnPart } from "./ColumnChart";
import { groupedColumns, reachOf, stackOf, stackedColumn } from "./layout";
import { GroupedColumnChart, StackedColumnChart } from "./variants";

const part = (id: string, value: number): ColumnPart => ({
  id,
  label: `Team ${id}`,
  value,
  look: { shape: "square", color: `var(--${id})` },
});
const CATEGORIES: readonly ColumnCategory[] = [
  {
    id: "0",
    name: "0% to 9%",
    parts: [part("a", 10), part("b", 30)],
    total: 40,
  },
  {
    id: "10",
    name: "10% to 19%",
    parts: [part("a", 0), part("b", 20)],
    total: 20,
  },
];
const DATA = {
  label: "Dollars by confidence",
  categories: CATEGORIES,
  xTicks: [
    { at: 0, label: "0% lost", narrow: "0%" },
    { at: 1, label: "10%", narrow: "" },
    { at: 2, label: "20%" },
  ],
  yTitle: "Dollars",
  yMax: 40,
  valueFormat: (v: number) => `$${v}`,
};
const rects = (root: HTMLElement) =>
  [...root.querySelectorAll("rect[data-part]")].map((x) => ({
    x: Number(x.getAttribute("x")),
    y: Number(x.getAttribute("y")),
    width: Number(x.getAttribute("width")),
    height: Number(x.getAttribute("height")),
    fill: x.getAttribute("fill"),
  }));
const ticks = (root: HTMLElement) =>
  [...root.querySelectorAll(".sui-chart__axis--x .sui-chart__axis-label")].map(
    (x) => x.textContent,
  );

describe("column layout", () => {
  it("stands each part on the one before it", () => {
    expect(
      stackOf([part("a", 10), part("b", 30)]).map((s) => [s.from, s.to]),
    ).toEqual([
      [0, 10],
      [10, 40],
    ]);
  });
  it("gives a stack 74% of its category, centred", () => {
    expect(stackedColumn(100)).toEqual({ offset: 13, width: 74 });
  });
  it("keeps grouped columns 2 to 16 px wide, 2 px apart and centred", () => {
    expect(groupedColumns(100, 2)).toEqual({ width: 16, offsets: [33, 51] });
    expect(groupedColumns(40, 4).width).toBeCloseTo(6.5);
    expect(groupedColumns(6, 4).width).toBe(2);
  });
  it("reaches a stack's top, or the tallest column", () => {
    expect(reachOf([{ value: 10 }, { value: 30 }], true)).toBe(40);
    expect(reachOf([{ value: 10 }, { value: 30 }], false)).toBe(30);
  });
});

describe("StackedColumnChart", () => {
  it("draws the parts of a category in one column, each in its colour", () => {
    const { container } = render(() => <StackedColumnChart {...DATA} />);
    const [a, b] = rects(container);
    expect(a?.x).toBe(b?.x);
    expect(b!.y + b!.height).toBeCloseTo(a!.y);
    expect(b?.y).toBe(0);
    expect(b?.fill).toBe("var(--b)");
  });
  it("reads a whole category: every part, then the caller's total", () => {
    const { container } = render(() => <StackedColumnChart {...DATA} />);
    const plot = container.querySelector<HTMLElement>(".sui-readout-plot")!;
    fireEvent.focus(plot);
    expect(container.querySelector(".sui-chart__tooltip")?.textContent).toBe(
      "0% to 9%Team a$10Team b$30Total$40",
    );
    expect(container.querySelector(".sui-readout-plot__band")).toBeTruthy();
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    expect(container.querySelector("[aria-live]")?.textContent).toBe(
      "10% to 19%, Team a: $0, Team b: $20, Total: $20",
    );
  });
  it("reads the category under the pointer, over its empty part too", () => {
    const { container } = render(() => <StackedColumnChart {...DATA} />);
    const plot = container.querySelector<HTMLElement>(".sui-readout-plot")!;
    plot.dispatchEvent(
      new MouseEvent("pointermove", {
        bubbles: true,
        clientX: 64 + 400,
        clientY: 22,
      }),
    );
    expect(
      container.querySelector(".sui-chart__tooltip")?.textContent,
    ).toContain("10% to 19%");
    plot.dispatchEvent(
      new MouseEvent("pointermove", {
        bubbles: true,
        clientX: 20,
        clientY: 22,
      }),
    );
    expect(container.querySelector(".sui-chart__tooltip")).toBeNull();
  });
});

describe("GroupedColumnChart", () => {
  it("draws the parts side by side on the axis, with a hairline for 0", () => {
    const { container } = render(() => <GroupedColumnChart {...DATA} />);
    const [a, b, zero] = rects(container);
    expect(b!.x - a!.x).toBe(18);
    expect(a!.y + a!.height).toBeCloseTo(b!.y + b!.height);
    expect(zero?.height).toBe(0.5);
  });
  it("rules the edges of every category", () => {
    const { container } = render(() => <GroupedColumnChart {...DATA} />);
    expect(
      container.querySelectorAll(".sui-readout-plot__rule--quiet"),
    ).toHaveLength(3);
  });
});

describe("the ticks", () => {
  it("say the long words on a wide chart", () => {
    const { container } = render(() => <StackedColumnChart {...DATA} />);
    expect(ticks(container)).toEqual(["0% lost", "10%", "20%"]);
  });
  it("say the short words on a narrow one, and leave out the empty ones", () => {
    const box = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockReturnValue({
        width: 320,
        height: 210,
        left: 0,
        top: 0,
        right: 320,
        bottom: 210,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      });
    const { container } = render(() => <StackedColumnChart {...DATA} />);
    expect(ticks(container)).toEqual(["0%", "20%"]);
    box.mockRestore();
  });
});
