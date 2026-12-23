// @vitest-environment node
import { describe, expect, it } from "vitest";
import { underChart, underChartRoom } from "./underChart";

describe("underChart", () => {
  it("is right under the chart", () => {
    expect(underChart({ top: 100, bottom: 400 }, 200, 800)).toBe(404);
  });
  it("is above the chart with no room under it", () => {
    expect(underChart({ top: 400, bottom: 700 }, 200, 800)).toBe(196);
  });
  it("stays in the viewport with no room at either place", () => {
    expect(underChart({ top: 100, bottom: 700 }, 200, 800)).toBe(592);
    expect(underChart({ top: 100, bottom: 700 }, 900, 800)).toBe(8);
  });
});

describe("underChartRoom", () => {
  it("is the larger of the room under and over the chart", () => {
    expect(underChartRoom({ top: 100, bottom: 400 }, 800)).toBe(388);
    expect(underChartRoom({ top: 500, bottom: 700 }, 800)).toBe(488);
  });
  it("has room for some lines when the chart fills the viewport", () => {
    expect(underChartRoom({ top: 0, bottom: 800 }, 800)).toBe(120);
  });
  it("gives a panel that never covers a chart that leaves room", () => {
    for (let top = 0; top <= 600; top += 20) {
      const chart = { top, bottom: top + 300 };
      const room = underChartRoom(chart, 900);
      const y = underChart(chart, room, 900);
      expect(y >= chart.bottom || y + room <= chart.top).toBe(true);
    }
  });
});
