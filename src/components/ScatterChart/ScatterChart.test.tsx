import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it, vi } from "vitest";
import {
  AmountScatterChart,
  PercentScatterChart,
  type ScatterPoint,
} from "./ScatterChart";
import { percentX, spreadOf } from "./spread";

const point = (
  id: string,
  x: number,
  y: number,
  faded?: boolean,
): ScatterPoint => ({
  id,
  x,
  y,
  look: { shape: "circle", color: "teal" },
  readout: { title: id, rows: [{ label: "Amount", value: `$${y}` }] },
  faded,
});
const percent = (points: readonly ScatterPoint[], over = {}) => (
  <PercentScatterChart
    label="Value by confidence"
    points={points}
    xTitle="Confidence"
    yTitle="Value"
    yMax={100}
    yFormat={(v) => `$${v}`}
    {...over}
  />
);
const amount = (points: readonly ScatterPoint[], over = {}) => (
  <AmountScatterChart
    label="Revenue by days"
    points={points}
    xTitle="Days"
    yTitle="Revenue"
    xMax={100}
    yMax={100}
    yFormat={(v) => `$${v}`}
    {...over}
  />
);
const cx = (root: HTMLElement, id: string) =>
  Number(root.querySelector(`[data-point="${id}"] circle`)?.getAttribute("cx"));
const cy = (root: HTMLElement, id: string) =>
  Number(root.querySelector(`[data-point="${id}"] circle`)?.getAttribute("cy"));
const group = (root: HTMLElement) =>
  root.querySelector<HTMLElement>(".sui-readout-plot")!;
const tip = (root: HTMLElement) =>
  root.querySelector(".sui-chart__tooltip")?.textContent ?? null;
// jsdom measures no box: the plot is 560 wide, less 64 and 36.
const WIDTH = 460;

describe("spread", () => {
  it("gives an id the same place on every draw, and others another", () => {
    expect(spreadOf("D-310")).toBe(spreadOf("D-310"));
    expect(Math.abs(spreadOf("D-310"))).toBeLessThanOrEqual(0.3);
    expect(spreadOf("D-310")).not.toBe(spreadOf("D-311"));
  });
  it("fans the marks on 0 and on 100 inward and leaves the others", () => {
    expect(percentX("a", 50)).toBe(50);
    ["a", "b", "D-310"].forEach((id) => {
      expect(percentX(id, 0)).toBeCloseTo(Math.abs(spreadOf(id)) * 7);
      expect(percentX(id, 100)).toBeCloseTo(100 - Math.abs(spreadOf(id)) * 7);
      expect(percentX(id, 0)).toBeLessThanOrEqual(2.1);
    });
  });
});

describe("PercentScatterChart", () => {
  it("keeps 0 to 100 whatever the data, and names what the ends mean", () => {
    const { container } = render(() =>
      percent([point("a", 50, 50)], { ends: ["lost", "signed"] }),
    );
    const labels = [
      ...container.querySelectorAll(
        ".sui-chart__axis--x .sui-chart__axis-label",
      ),
    ].map((x) => x.textContent);
    expect(labels).toEqual([
      "0% lost",
      "20%",
      "40%",
      "60%",
      "80%",
      "100% signed",
    ]);
    expect(cx(container, "a")).toBeCloseTo(WIDTH / 2);
  });
  it("holds a mark past the cap on the axis's end", () => {
    const { container } = render(() =>
      percent([point("in", 40, 100), point("over", 50, 900)]),
    );
    expect(cy(container, "over")).toBe(cy(container, "in"));
    expect(cy(container, "over")).toBe(0);
  });
  it("does not move the axis when the points change", () => {
    const [points, setPoints] = createSignal([
      point("a", 50, 50),
      point("b", 60, 90),
    ]);
    const { container } = render(() => percent(points()));
    const before = cy(container, "a");
    setPoints([point("a", 50, 50)]);
    expect(cy(container, "a")).toBe(before);
  });
  it("draws its one line dashed, with its words", () => {
    const { container } = render(() =>
      percent([], { yLine: { at: 50, caption: "median $50" } }),
    );
    expect(
      container.querySelector(".sui-readout-plot__rule--dashed"),
    ).toBeTruthy();
    expect(container.textContent).toContain("median $50");
  });
});

describe("AmountScatterChart", () => {
  it("rounds the x axis up to a step and stands a longer job on its end", () => {
    const { container } = render(() =>
      amount([point("long", 400, 10), point("cap", 150, 10)], { xMax: 135 }),
    );
    const labels = [
      ...container.querySelectorAll(
        ".sui-chart__axis--x .sui-chart__axis-label",
      ),
    ].map((x) => x.textContent);
    expect(labels).toEqual(["0", "50", "100", "150"]);
    expect(cx(container, "long")).toBe(WIDTH);
    expect(cx(container, "cap")).toBe(WIDTH);
  });
  it("fades a point that does not count, in its place", () => {
    const { container } = render(() =>
      amount([point("in", 10, 10), point("out", 20, 10, true)]),
    );
    expect(
      container.querySelector('[data-point="in"]')?.getAttribute("opacity"),
    ).toBe("0.85");
    expect(
      container.querySelector('[data-point="out"]')?.getAttribute("opacity"),
    ).toBe("0.15");
  });
  it("names the quarters, draws their lines solid, and dashes the trend", () => {
    const { container } = render(() =>
      amount([], {
        xLine: { at: 50, caption: "median 50 days" },
        yLine: { at: 0, caption: "median $0" },
        quarters: {
          topLeft: "TL",
          topRight: "TR",
          bottomLeft: "BL",
          bottomRight: "BR",
        },
        trend: { from: { x: 0, y: 0 }, to: { x: 100, y: 100 } },
      }),
    );
    const words = [...container.querySelectorAll(".sui-readout-plot__caption")];
    expect(words.map((x) => x.textContent)).toEqual([
      "median 50 days",
      "median $0",
      "TL",
      "TR",
      "BL",
      "BR",
    ]);
    expect(
      container.querySelector(".sui-readout-plot__rule--dashed"),
    ).toBeNull();
    expect(container.querySelector(".sui-readout-plot__trend")).toBeTruthy();
    // A median on the floor keeps its words off the quarter's name.
    const y = (i: number) => Number(words[i]?.getAttribute("y"));
    expect(y(5) - y(1)).toBeGreaterThanOrEqual(12);
  });
});

describe("the drawing order", () => {
  it("draws the lines, then the marks, then the words", () => {
    const { container } = render(() =>
      amount([point("a", 50, 50)], {
        xLine: { at: 50, caption: "median 50 days" },
        yLine: { at: 50, caption: "median $50" },
        quarters: {
          topLeft: "TL",
          topRight: "TR",
          bottomLeft: "BL",
          bottomRight: "BR",
        },
        trend: { from: { x: 0, y: 0 }, to: { x: 100, y: 100 } },
      }),
    );
    const kinds = [
      ...container.querySelectorAll(
        ".sui-readout-plot__trend, .sui-readout-plot__rule, [data-point], .sui-readout-plot__caption",
      ),
    ].map((el) =>
      el.tagName === "line" ? "line" : el.tagName === "text" ? "word" : "mark",
    );
    expect(kinds).toEqual([
      "line",
      "line",
      "line",
      "mark",
      "word",
      "word",
      "word",
      "word",
      "word",
      "word",
    ]);
  });
});

describe("a narrow plot", () => {
  it("leaves the quarters' names out and keeps their lines", () => {
    const box = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockReturnValue({
        width: 300,
        height: 270,
        left: 0,
        top: 0,
        right: 300,
        bottom: 270,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      });
    const { container } = render(() =>
      amount([], {
        xLine: { at: 50, caption: "median 50 days" },
        quarters: {
          topLeft: "TL",
          topRight: "TR",
          bottomLeft: "BL",
          bottomRight: "BR",
        },
      }),
    );
    box.mockRestore();
    expect(container.querySelector(".sui-readout-plot__rule")).toBeTruthy();
    expect(container.textContent).toContain("median 50 days");
    expect(container.textContent).not.toContain("TL");
  });
});

describe("the trend", () => {
  it("keeps its slope past the axis: the plot's edge cuts it", () => {
    const { container } = render(() =>
      amount([], { trend: { from: { x: 0, y: -50 }, to: { x: 100, y: 100 } } }),
    );
    const line = container.querySelector(".sui-readout-plot__trend");
    const floor = 270 - 18 - 42;
    expect(Number(line?.getAttribute("y1"))).toBeCloseTo(floor * 1.5);
    expect(line?.closest("svg")?.getAttribute("overflow")).toBe("hidden");
  });
});

describe("reading a mark", () => {
  const three = [
    point("far", 90, 10),
    point("near", 10, 10),
    point("mid", 50, 50),
  ];
  it("is one tab stop with a name, and lists every mark in words", () => {
    const { container } = render(() => amount(three));
    expect(group(container).tabIndex).toBe(0);
    expect(group(container).getAttribute("aria-label")).toContain(
      "Revenue by days",
    );
    expect(
      [...container.querySelectorAll("li")].map((x) => x.textContent),
    ).toEqual(["near, Amount: $10", "mid, Amount: $50", "far, Amount: $10"]);
  });
  it("steps through the marks from left to right with the keys, and says each", () => {
    const { container } = render(() => amount(three));
    const g = group(container);
    fireEvent.focus(g);
    expect(tip(container)).toContain("near");
    fireEvent.keyDown(g, { key: "ArrowRight" });
    expect(tip(container)).toContain("mid");
    expect(container.querySelector("[aria-live]")?.textContent).toBe(
      "mid, Amount: $50",
    );
    fireEvent.keyDown(g, { key: "End" });
    fireEvent.keyDown(g, { key: "ArrowRight" });
    expect(tip(container)).toContain("far");
    fireEvent.keyDown(g, { key: "Escape" });
    expect(tip(container)).toBeNull();
    fireEvent.keyDown(g, { key: "Home" });
    expect(tip(container)).toContain("near");
    fireEvent.blur(g);
    expect(tip(container)).toBeNull();
  });
  it("reads the nearest mark under the pointer, in x and in y, and nothing in open space", () => {
    const { container } = render(() =>
      amount([point("low", 50, 10), point("high", 50, 90)]),
    );
    const g = group(container);
    const over = (id: string) =>
      new MouseEvent("pointermove", {
        bubbles: true,
        clientX: 64 + cx(container, id) + 3,
        clientY: 18 + cy(container, id),
      });
    g.dispatchEvent(over("high"));
    expect(tip(container)).toContain("high");
    expect(container.querySelector(".sui-readout-plot__ring")).toBeTruthy();
    g.dispatchEvent(over("low"));
    expect(tip(container)).toContain("low");
    g.dispatchEvent(
      new MouseEvent("pointermove", {
        bubbles: true,
        clientX: 70,
        clientY: 120,
      }),
    );
    expect(tip(container)).toBeNull();
  });
  it("keeps a tapped mark after the finger lifts", () => {
    const { container } = render(() => amount([point("a", 50, 50)]));
    const g = group(container);
    const touch = (type: string) =>
      Object.assign(
        new MouseEvent(type, {
          bubbles: type !== "pointerleave",
          clientX: 64 + cx(container, "a"),
          clientY: 18 + cy(container, "a"),
        }),
        { pointerType: "touch" },
      );
    g.dispatchEvent(touch("pointerdown"));
    g.dispatchEvent(touch("pointerleave"));
    expect(tip(container)).toContain("a");
  });
});
