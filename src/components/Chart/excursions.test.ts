import { describe, expect, it } from "vitest";
import { excursions, mergeOverlapping } from "./excursions";

const pts = (ys: number[]) => ys.map((y, i) => ({ x: i * 10, y }));
const brief = (xs: ReturnType<typeof excursions>) =>
  xs.map((m) => `${m.kind}:${m.edge}:${Math.round(m.x * 10) / 10}`);

describe("excursions", () => {
  it("marks one exit and one return per excursion, at the edge crossing", () => {
    expect(
      brief(excursions(pts([1, 3, 20, 30, 3, 1]), [0, 5], [0, 50])),
    ).toEqual(["exit:top:11.2", "return:top:39.3"]);
  });
  it("marks a jump from above to below as a return at the top and an exit at the bottom", () => {
    expect(
      excursions(pts([2, 10, -10, 2]), [0, 5], [0, 30]).map(
        (m) => `${m.kind}:${m.edge}`,
      ),
    ).toEqual(["exit:top", "return:top", "exit:bottom", "return:bottom"]);
  });
  it("marks an off-scale stretch that starts after a gap at its first sample", () => {
    expect(
      brief(excursions(pts([1, Number.NaN, 20, 1]), [0, 5], [0, 30])),
    ).toEqual(["exit:top:20", "return:top:27.9"]);
  });
  it("marks the window edges where the line is off-scale there", () => {
    expect(
      brief(excursions(pts([20, 20, 1, 1, 20, 20]), [0, 5], [5, 45])),
    ).toEqual([
      "exit:top:5",
      "return:top:17.9",
      "exit:top:32.1",
      "return:top:45",
    ]);
  });
  it("finds nothing when the line stays inside the range", () => {
    expect(excursions(pts([1, 2, 3]), [0, 5], [0, 20])).toEqual([]);
  });
});

describe("mergeOverlapping", () => {
  it("puts one mark in the middle of marks that would overlap, per edge", () => {
    expect(
      mergeOverlapping(
        [
          { x: 100, edge: "top" },
          { x: 105, edge: "top" },
          { x: 140, edge: "top" },
          { x: 102, edge: "bottom" },
        ],
        8,
      ),
    ).toEqual([
      { x: 102.5, edge: "top" },
      { x: 140, edge: "top" },
      { x: 102, edge: "bottom" },
    ]);
  });
});
