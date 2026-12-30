import { describe, expect, it } from "vitest";
import { placeDownLabels } from "./downLabels";
import type { ChartLabel } from "./labelPlacement";

const plot = { left: 0, top: 0, right: 200, bottom: 400 };
const label = (id: string, placement: ChartLabel["placement"], x: number, y: number) => ({
  id, text: id, width: 60, height: 11, placement, x, y, endY: y,
});

describe("placeDownLabels", () => {
  it("answers in the labels' own order", () => {
    const out = placeDownLabels([label("end", "right", 150, 400), label("mark", "auto", 40, 100)], plot, []);
    expect(out.map((r) => r.id)).toEqual(["end", "mark"]);
  });
  it("stacks end captions that would touch, inside the plot sideways", () => {
    const out = placeDownLabels([label("a", "right", 150, 400), label("b", "right", 190, 400)], plot, []);
    expect(out).toMatchObject([
      { x: 120, y: 416, zone: "below" },
      { x: 140, y: 429, zone: "below" },
    ]);
  });
});
