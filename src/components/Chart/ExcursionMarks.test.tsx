import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { Chart } from "./Chart";
import { ExactPlotClip } from "./ExactPlotClip";
import { ExcursionMarks } from "./ExcursionMarks";
import { LineSeries } from "./Series";

const POINTS = [
  { x: 0, y: 2 },
  { x: 10, y: 20 },
  { x: 20, y: 3 },
  { x: 60, y: 4 },
  { x: 70, y: -9 },
  { x: 80, y: 4 },
];

const mount = (points = POINTS) =>
  render(() => (
    <Chart
      width={236}
      height={100}
      xDomain={[0, 100]}
      yDomain={[0, 10]}
      margin={{ top: 10, right: 0, bottom: 10, left: 36 }}
    >
      <ExactPlotClip>
        <LineSeries data={points} x={(p) => p.x} y={(p) => p.y} />
      </ExactPlotClip>
      <ExcursionMarks points={points} yDomain={[0, 10]} xDomain={[0, 100]} />
    </Chart>
  ));

describe("ExcursionMarks", () => {
  it("draws one triangle out and one back per excursion, outside the plot edge", () => {
    const { container } = mount();
    const marks = [
      ...container.querySelectorAll<SVGPathElement>(
        ".sui-chart__excursions path",
      ),
    ];
    expect(marks.map((m) => m.dataset.edge)).toEqual([
      "top",
      "top",
      "bottom",
      "bottom",
    ]);
    // A top triangle's base is on the plot top (y 0) and its apex above it.
    expect(marks[0]!.getAttribute("d")).toMatch(/ 0 L .* 0 L .* -6 Z$/);
    expect(
      container.querySelector<SVGGElement>(".sui-chart__excursions")!.dataset
        .tone,
    ).toBe("accent");
  });

  it("merges two triangles that would overlap into one in the middle", () => {
    const { container } = mount([
      { x: 0, y: 2 },
      { x: 1, y: 30 },
      { x: 2, y: 2 },
    ]);
    expect(
      container.querySelectorAll(".sui-chart__excursions path"),
    ).toHaveLength(1);
  });

  it("draws nothing while the line stays on the plot", () => {
    const { container } = mount([
      { x: 0, y: 2 },
      { x: 50, y: 8 },
    ]);
    expect(
      container.querySelectorAll(".sui-chart__excursions path"),
    ).toHaveLength(0);
  });
});

describe("ExactPlotClip", () => {
  it("clips its children to the plot exactly", () => {
    const { container } = mount();
    const g = container.querySelector<SVGGElement>(".sui-chart__exact-clip")!;
    const id = g.getAttribute("clip-path")!.slice(5, -1);
    const rect = container.querySelector(`clipPath[id="${id}"] rect`)!;
    expect([rect.getAttribute("y"), rect.getAttribute("height")]).toEqual([
      "0",
      "80",
    ]);
    expect(g.querySelector(".sui-chart__line")).not.toBeNull();
  });
});
