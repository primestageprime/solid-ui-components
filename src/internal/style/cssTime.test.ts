// @vitest-environment node
import { describe, expect, it } from "vitest";
import { formatCssTimeMs, parseCssTimeMs } from "./cssTime";

// Algebra: parseCssTimeMs is a left inverse of formatCssTimeMs on whole ms,
// seconds and milliseconds name the same instant, and anything that is not a
// CSS <time> collapses to the fallback.

const FALLBACK = 180;

describe("parseCssTimeMs", () => {
  it.each([
    ["180ms", 180],
    ["0ms", 0],
    ["0s", 0],
    ["0.18s", 180],
    [".18s", 180],
    ["1s", 1000],
    ["  180ms  ", 180],
    ["180MS", 180],
    ["260.4ms", 260],
    ["260.5ms", 261],
  ])("reads %j as %i ms", (value, ms) => {
    expect(parseCssTimeMs(value, FALLBACK)).toBe(ms);
  });

  it.each(["", "   ", "180", "fast", "ms", "-1ms", "1e3ms", "180 ms", "var(--x)"])(
    "falls back on the non-time %j",
    (value) => {
      expect(parseCssTimeMs(value, FALLBACK)).toBe(FALLBACK);
    },
  );

  it("law: parse(format(n)) = n for every whole ms", () => {
    for (const n of [0, 1, 7, 180, 260, 999, 1000, 65535]) {
      expect(parseCssTimeMs(formatCssTimeMs(n), FALLBACK)).toBe(n);
    }
  });

  it("law: seconds and milliseconds agree", () => {
    for (const n of [0, 180, 260, 1000, 1500]) {
      expect(parseCssTimeMs(`${n / 1000}s`, FALLBACK)).toBe(
        parseCssTimeMs(`${n}ms`, FALLBACK),
      );
    }
  });

  it("law: the fallback is whatever the caller says, never a built-in number", () => {
    expect(parseCssTimeMs("", 0)).toBe(0);
    expect(parseCssTimeMs("", 42)).toBe(42);
  });
});

describe("formatCssTimeMs", () => {
  it("writes whole milliseconds with the ms unit", () => {
    expect(formatCssTimeMs(180)).toBe("180ms");
    expect(formatCssTimeMs(0)).toBe("0ms");
  });
});
