import { describe, expect, it } from "vitest";
import type { SlotBox } from "./slotStackGeometry";
import { placeDownSlotLabels } from "./slotStackLabels";

// Plot coords as the chart lays them: x along time, y up to zero at 200.
const box = (period: number, x: number, width: number, top: number): SlotBox =>
  ({
    placed: { seriesId: "a", seriesIndex: 0, slot: { period, filled: 0, unfilled: 0, overflow: 0, expected: 0 } },
    x,
    width,
    top,
    fills: [],
    dashed: null,
  }) as unknown as SlotBox;

const options = {
  plot: { x: 0, y: 0, width: 200, height: 200 },
  format: String,
  cap: (period: number) => `p${period}`,
};

describe("placeDownSlotLabels", () => {
  it("stands each column's line past its bar's end, one to a row", () => {
    const out = placeDownSlotLabels([box(1, 0, 20, 100), box(2, 30, 20, 50)], options);
    expect(out.map((l) => [l.text, l.box.x, l.box.y])).toEqual([
      ["p1", 104, 3.5],
      ["p2", 154, 33.5],
    ]);
  });
  it("skips rows too thin when several are labelled, but not a hovered one", () => {
    const thin = [box(1, 0, 6, 100), box(2, 8, 6, 100)];
    expect(placeDownSlotLabels(thin, options)).toEqual([]);
    expect(placeDownSlotLabels([thin[0]!], options).map((l) => l.text)).toEqual(["p1"]);
  });
});
