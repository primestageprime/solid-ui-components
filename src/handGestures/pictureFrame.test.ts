import { describe, expect, it } from "vitest";
import { hand } from "./hands.test.fixtures";
import { frameSpan, pictureFrame } from "./pictureFrame";
import type { Landmark, SeenHand } from "./types";

// Read by the tracker from a photo (500 x 333) of a hand with forefinger out and thumb up.
const PIXELS = [
  [146, 269], [140, 184], [168, 128], [194, 78], [193, 34], [260, 153], [333, 148], [378, 147],
  [412, 149], [284, 195], [276, 197], [253, 201], [236, 207], [283, 238], [267, 228], [249, 231],
  [232, 237], [277, 275], [262, 265], [245, 266], [230, 268],
];
const corner: Landmark[] = PIXELS.map(([x, y]) => ({ x: x / 1000, y: y / 1000 }));
/** The facing hand: turned half round, so its thumb tip lands on this forefinger tip. */
const facing = (dx = 0, dy = 0): Landmark[] =>
  corner.map(({ x, y }) => ({ x: 0.605 - x + dx, y: 0.183 - y + dy }));
const hands = (...all: Landmark[][]): SeenHand[] => all.map((landmarks) => ({ landmarks, side: null }));

describe("pictureFrame", () => {
  it("knows two facing corners, in either order, touching or nearly", () => {
    expect(pictureFrame(hands(corner, facing()), 1)).toBe(true);
    expect(pictureFrame(hands(facing(), corner), 1)).toBe(true);
    expect(pictureFrame(hands(corner, facing(0.05, -0.05)), 1)).toBe(true);
  });

  it("refuses hands that are far apart, or on top of each other", () => {
    expect(pictureFrame(hands(corner, facing(0.3, -0.1)), 1)).toBe(false);
    expect(pictureFrame(hands(corner, corner), 1)).toBe(false);
  });

  it("lets the hands move apart once it is a frame, and measures how far", () => {
    const apart = hands(corner, facing(0.3, -0.1));
    expect(pictureFrame(apart, 1, true)).toBe(true);
    expect(frameSpan(apart, 1)).toBeGreaterThan(frameSpan(hands(corner, facing()), 1) * 1.5);
    expect(pictureFrame(hands(corner), 1, true)).toBe(false);
  });

  it("refuses one hand, and two hands that are not corners", () => {
    expect(pictureFrame(hands(corner), 1)).toBe(false);
    expect(pictureFrame(hands(hand("open", { x: 0.3, y: 0.5 }), hand("open", { x: 0.6, y: 0.5 })), 1)).toBe(false);
    expect(pictureFrame(hands(hand("fist", { x: 0.3, y: 0.5 }), hand("fist", { x: 0.5, y: 0.5 })), 1)).toBe(false);
  });
});
