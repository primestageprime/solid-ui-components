import { describe, expect, it } from "vitest";
import { barSeriesColor, stackSeriesColor } from "./seriesColor";

describe("the colors of a chart's series", () => {
  it("starts at the first color of the theme", () => {
    expect(barSeriesColor(0)).toBe("var(--sui-series-1)");
    expect(stackSeriesColor(0)).toBe("var(--sui-series-1, currentColor)");
  });
  it("repeats for bars and turns to the color of the text in a stack", () => {
    expect(barSeriesColor(8)).toBe("var(--sui-series-1)");
    expect(stackSeriesColor(8)).toBe("currentColor");
  });
});
