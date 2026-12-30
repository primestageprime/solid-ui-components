import { describe, expect, it } from "vitest";
import { directedHeight, orientedMargin, plotFrame } from "./orientation";

const margin = { top: 8, right: 10, bottom: 28, left: 36 };

describe("plotFrame", () => {
  it("leaves a rightward plot where it was", () => {
    const f = plotFrame("right", margin, 200);
    expect(f.transform).toBe("translate(36, 8)");
    expect(f.toScreen(5, 7)).toEqual({ x: 41, y: 15 });
  });

  it("runs time down and values right, earlier higher", () => {
    const f = plotFrame("down", margin, 200);
    // the time origin at the value baseline: bottom margin in from the left
    expect(f.toScreen(0, 200)).toEqual({ x: 28, y: 36 });
    // later is lower
    expect(f.toScreen(50, 200)).toEqual({ x: 28, y: 86 });
    // a larger value (smaller y) is further right
    expect(f.toScreen(0, 0)).toEqual({ x: 228, y: 36 });
  });

  it("round-trips", () => {
    for (const d of ["right", "down"] as const) {
      const f = plotFrame(d, margin, 200);
      const s = f.toScreen(12, 34);
      expect(f.toPlot(s.x, s.y)).toEqual({ x: 12, y: 34 });
    }
  });
});

describe("orientedMargin", () => {
  it("widens only the downward time gutter", () => {
    expect(orientedMargin(margin, "right")).toEqual(margin);
    expect(orientedMargin(margin, "down").bottom).toBe(60);
    expect(orientedMargin(margin, "down").top).toBe(24);
    expect(orientedMargin({ ...margin, bottom: 70 }, "down").bottom).toBe(70);
  });
});

describe("directedHeight", () => {
  it("raises a default height only when time runs down", () => {
    expect(directedHeight(220, "right")).toBe(220);
    expect(directedHeight(220, "down")).toBe(480);
    expect(directedHeight(600, "down")).toBe(600);
  });
});
