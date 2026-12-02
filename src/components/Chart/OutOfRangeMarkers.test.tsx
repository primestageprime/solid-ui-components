import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Chart } from "./Chart";
import { OutOfRangeMarkers } from "./OutOfRangeMarkers";
import { outOfRangeColumns } from "./outOfRange";

const mount = (points: { x: number; y: number }[]) =>
  render(() => (
    <Chart width={236} height={100} xDomain={[0, 100]} yDomain={[0, 10]} margin={{ top: 0, right: 0, bottom: 0, left: 36 }}>
      <OutOfRangeMarkers points={points} format={(v) => `$${v}`} tone="danger" />
    </Chart>
  ));

describe("OutOfRangeMarkers", () => {
  it("draws nothing while every value is on the plot", () => {
    const { container } = mount([{ x: 10, y: 2 }, { x: 50, y: 10 }]);
    expect(container.querySelectorAll(".sui-chart__out-of-range-edge")).toHaveLength(0);
  });

  it("marks the peak past the top and the trough past the bottom, with the value", () => {
    const { container } = mount([
      { x: 10, y: 12 },
      { x: 20, y: 15 },
      { x: 90, y: -3 },
    ]);
    const edges = [...container.querySelectorAll<SVGGElement>(".sui-chart__out-of-range-edge")];
    expect(edges.map((e) => e.dataset.edge)).toEqual(["top", "bottom"]);
    expect(container.querySelector<SVGGElement>(".sui-chart__out-of-range")!.dataset.tone).toBe("danger");
    expect(edges[0]!.querySelector("text")!.textContent).toBe("$15");
    expect(edges[1]!.querySelector("text")!.textContent).toBe("$-3");
    // The label is held inside the plot, never past its right edge.
    const labelX = Number(edges[1]!.querySelector("text")!.getAttribute("x"));
    expect(labelX).toBeLessThanOrEqual(200 - 28);
  });

  it("every: one chevron per clipped pixel column and edge, no labels", () => {
    const { container } = render(() => (
      <Chart width={236} height={100} xDomain={[0, 100]} yDomain={[0, 10]} margin={{ top: 0, right: 0, bottom: 0, left: 36 }}>
        <OutOfRangeMarkers
          every
          points={[
            { x: 10, y: 12 },
            { x: 10, y: 15 },
            { x: 40, y: 5 },
            { x: 60, y: 20 },
            { x: 90, y: -3 },
          ]}
        />
      </Chart>
    ));
    const marks = [...container.querySelectorAll<SVGPathElement>(".sui-chart__out-of-range-chevron")];
    expect(marks.map((m) => m.dataset.edge)).toEqual(["top", "top", "bottom"]);
    expect(container.querySelectorAll(".sui-chart__out-of-range-label")).toHaveLength(0);
  });
});

describe("outOfRangeColumns", () => {
  const pt = (x: number, y: number) => ({ x, y, value: y });
  it("keeps one mark per rounded column and edge, in input order", () => {
    expect(
      outOfRangeColumns([pt(10.2, -5), pt(9.8, -9), pt(10, 120), pt(50, 50), pt(70, -1)], 0, 100, 0, 200),
    ).toEqual([
      { x: 10, edge: "top" },
      { x: 10, edge: "bottom" },
      { x: 70, edge: "top" },
    ]);
  });
  it("keeps a point on the right edge of a fractional plot width on the plot", () => {
    expect(outOfRangeColumns([pt(200.6, -5)], 0, 100, 0, 200.6)).toEqual([{ x: 200, edge: "top" }]);
  });
  it("ignores values on the plot, within half a pixel of an edge, or outside the x span", () => {
    expect(outOfRangeColumns([pt(5, -0.4), pt(5, 100.4), pt(-3, -20), pt(250, 130)], 0, 100, 0, 200)).toEqual([]);
  });
});
