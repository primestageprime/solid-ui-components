import { describe, expect, it } from "vitest";
import { railLabelYs } from "./railLabels";

describe("railLabelYs", () => {
  it("keeps a lone rail's label at its rail", () => {
    expect(railLabelYs([{ id: "a", y: 50 }], 12, 0, 100).get("a")).toBe(50);
  });
  it("pushes close labels apart, top to bottom", () => {
    const ys = railLabelYs([{ id: "b", y: 54 }, { id: "a", y: 50 }], 12, 0, 100);
    expect([ys.get("a"), ys.get("b")]).toEqual([50, 62]);
  });
  it("pulls a run back above the bottom, keeping the order", () => {
    const ys = railLabelYs([{ id: "a", y: 95 }, { id: "b", y: 98 }], 12, 0, 100);
    expect([ys.get("a"), ys.get("b")]).toEqual([88, 100]);
  });
});
