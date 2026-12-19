import { describe, it, expect } from "vitest";
import { expandedScaleOf, restingScaleOf, valueAtX, xOfValue } from "./expand";

const domain = [40_000, 80_000] as const;
const track = { trackLeft: 100, trackWidth: 200 };

describe("expandedScaleOf", () => {
  it("keeps the grabbed value under the pointer before and after it expands", () => {
    const rest = restingScaleOf(track.trackLeft, track.trackWidth);
    const pointerX = xOfValue(rest, domain, 63_000);
    expect(valueAtX(rest, domain, pointerX)).toBeCloseTo(63_000);
    const wide = expandedScaleOf({
      ...track,
      domain,
      grab: 63_000,
      pointerX,
      factor: 3,
      bounds: [0, 1000],
    });
    expect(wide.width).toBe(600);
    expect(valueAtX(wide, domain, pointerX)).toBeCloseTo(63_000);
  });

  it("moves the value a third as far per pixel at factor 3", () => {
    const rest = restingScaleOf(track.trackLeft, track.trackWidth);
    const wide = expandedScaleOf({
      ...track,
      domain,
      grab: 60_000,
      pointerX: 200,
      factor: 3,
      bounds: [0, 1000],
    });
    const restStep = valueAtX(rest, domain, 210) - valueAtX(rest, domain, 200);
    const wideStep = valueAtX(wide, domain, 210) - valueAtX(wide, domain, 200);
    expect(wideStep).toBeCloseTo(restStep / 3);
  });

  it("clamps the window to the bounds and still holds the grab under the pointer", () => {
    // Near the left edge: the wide track would start left of the bounds.
    const wide = expandedScaleOf({
      ...track,
      domain,
      grab: 70_000,
      pointerX: 110,
      factor: 3,
      bounds: [8, 1000],
    });
    expect(wide.x0).toBeLessThan(8);
    expect(wide.windowLeft).toBe(8);
    expect(valueAtX(wide, domain, 110)).toBeCloseTo(70_000);
    // A pointer past the window reads the window's edge.
    expect(valueAtX(wide, domain, 0)).toBeCloseTo(valueAtX(wide, domain, 8));
  });

  it("clamps the window's right edge", () => {
    const wide = expandedScaleOf({
      ...track,
      domain,
      grab: 42_000,
      pointerX: 290,
      factor: 3,
      bounds: [0, 400],
    });
    expect(wide.windowRight).toBe(400);
    expect(valueAtX(wide, domain, 290)).toBeCloseTo(42_000);
  });
});

describe("expandedScaleOf minWidth", () => {
  it("grows to at least minWidth, the grab still under the pointer", () => {
    const wide = expandedScaleOf({ trackLeft: 100, trackWidth: 44, domain, grab: 60_000, pointerX: 122, factor: 3, minWidth: 410, bounds: [0, 1000] });
    expect(wide.width).toBe(410);
    expect(valueAtX(wide, domain, 122)).toBeCloseTo(60_000);
  });
});
