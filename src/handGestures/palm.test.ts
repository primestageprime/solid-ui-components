import { describe, expect, it } from "vitest";
import { hand, type Shape } from "./hands.test.fixtures";
import { fistHeldUp, palmHeldUp } from "./palm";
import type { HandFrame, HandSide, Landmark } from "./types";

// The fixture's index finger is left of its little finger: a left palm, or the back of a right hand.
const leftPalm = (shape: Shape = "open") => hand(shape);
const flip = (points: Landmark[]) => points.map(({ x, y }) => ({ x: 1 - x, y }));
const frame = (landmarks: Landmark[] | null, side?: HandSide): HandFrame => ({
  t: 0,
  aspect: 4 / 3,
  landmarks,
  side,
});

describe("palmHeldUp", () => {
  it("knows a right palm from a left one", () => {
    expect(palmHeldUp(frame(flip(leftPalm()), "right"))).toBe("right");
    expect(palmHeldUp(frame(leftPalm(), "left"))).toBe("left");
  });

  it("refuses the back of a hand", () => {
    expect(palmHeldUp(frame(leftPalm(), "right"))).toBeNull();
    expect(palmHeldUp(frame(flip(leftPalm()), "left"))).toBeNull();
  });

  it("refuses a closed hand, and one pointing down or sideways", () => {
    expect(palmHeldUp(frame(flip(leftPalm("fist")), "right"))).toBeNull();
    const down = leftPalm().map(({ x, y }) => ({ x, y: 1 - y }));
    expect(palmHeldUp(frame(down, "right"))).toBeNull();
    const sideways = flip(leftPalm()).map(({ x, y }) => ({ x: y, y: x }));
    expect(palmHeldUp(frame(sideways, "right"))).toBeNull();
  });

  it("refuses no hand, or a hand of unknown side", () => {
    expect(palmHeldUp(frame(null, "right"))).toBeNull();
    expect(palmHeldUp(frame(flip(leftPalm())))).toBeNull();
  });
});

describe("fistHeldUp", () => {
  it("names whose fist it is", () => {
    expect(fistHeldUp(frame(flip(leftPalm("fist")), "right"))).toBe("right");
    expect(fistHeldUp(frame(leftPalm("fist"), "left"))).toBe("left");
  });

  it("refuses an open hand, a fist pointing down, no hand, or an unknown side", () => {
    expect(fistHeldUp(frame(leftPalm(), "left"))).toBeNull();
    const down = leftPalm("fist").map(({ x, y }) => ({ x, y: 1 - y }));
    expect(fistHeldUp(frame(down, "left"))).toBeNull();
    expect(fistHeldUp(frame(null, "left"))).toBeNull();
    expect(fistHeldUp(frame(leftPalm("fist")))).toBeNull();
  });
});
