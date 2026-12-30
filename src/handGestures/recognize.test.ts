import { describe, expect, it } from "vitest";
import { hand, hold } from "./hands.test.fixtures";
import { classifyPose } from "./pose";
import { formatReplay, replay } from "./replay";
import { DEFAULT_GESTURE_CONFIG as config, type HandFrame } from "./types";

const events = (frames: HandFrame[]) => replay(frames).flatMap((r) => r.events);
const gestures = (frames: HandFrame[]) => events(frames).filter((e) => e !== "point");

/** A still open palm, then a stroke from it. */
const stroke = (to: { x: number; y: number }, from = { x: 0.5, y: 0.5 }) => [
  ...hold("open", 0, 500, from),
  ...hold("open", 528, 200, from, to),
];

describe("classifyPose", () => {
  it.each(["open", "point", "pinch", "fist", "two", "three"] as const)("reads %s", (shape) => {
    expect(classifyPose(hand(shape), 4 / 3, false, config)).toBe(shape);
  });

  it("reads a pinch with the other fingers curled as a pinch, not a fist", () => {
    expect(classifyPose(hand("curledPinch"), 4 / 3, false, config)).toBe("pinch");
    const frames = [...hold("point", 0, 500), ...hold("curledPinch", 528, 900)];
    expect(gestures(frames)).toEqual(["pinch"]);
  });

  it("does not click with fingertips past the frame edge", () => {
    const edge = hand("pinch", { x: 1.1, y: 0.5 });
    expect(classifyPose(edge, 4 / 3, false, config)).not.toBe("pinch");
  });

  it("keeps a pinch until the fingers are clearly apart", () => {
    const loose = hand("pinch");
    loose[4] = { x: loose[8].x - 0.065, y: loose[8].y };
    expect(classifyPose(loose, 4 / 3, false, config)).not.toBe("pinch");
    expect(classifyPose(loose, 4 / 3, true, config)).toBe("pinch");
  });
});

describe("hold to confirm", () => {
  it("ignores a pose held too briefly", () => {
    expect(events([...hold("fist", 0, 400), ...hold(null, 429, 300)])).toEqual([]);
    expect(events(hold("pinch", 0, 90))).toEqual([]);
  });

  it("fires fist and pinch once per hold", () => {
    expect(gestures(hold("fist", 0, 1500))).toEqual(["fist"]);
    expect(gestures(hold("pinch", 0, 900))).toEqual(["pinch"]);
  });

  it("fires again after the hand lets go", () => {
    const frames = [...hold("pinch", 0, 300), ...hold("open", 330, 400), ...hold("pinch", 760, 300)];
    expect(gestures(frames)).toEqual(["pinch", "pinch"]);
  });

  it("rides over a dropped frame", () => {
    const frames = [...hold("fist", 0, 400), ...hold(null, 429, 66), ...hold("fist", 495, 400)];
    expect(gestures(frames)).toEqual(["fist"]);
  });
});

describe("finger counts", () => {
  it.each(["two", "three"] as const)("fires %s once per hold", (shape) => {
    expect(gestures(hold(shape, 0, 1200))).toEqual([shape]);
  });
});

describe("point and click", () => {
  it("mirrors the cursor: a hand on the image's right is on the user's left", () => {
    const last = replay(hold("point", 0, 400, { x: 0.7, y: 0.5 })).at(-1);
    expect(last?.state.cursor?.x).toBeLessThan(0.5);
  });

  it("clicks where it was pointing, not where the pinch closed", () => {
    const rows = replay([
      ...hold("point", 0, 500, { x: 0.6, y: 0.5 }),
      ...hold("pinch", 528, 400, { x: 0.3, y: 0.7 }),
    ]);
    const pointed = rows[10].state.cursor;
    const clicked = rows.find((r) => r.events.includes("pinch"))?.state.cursor;
    expect(clicked?.x).toBeCloseTo(pointed?.x ?? Number.NaN, 2);
    expect(clicked?.y).toBeCloseTo(pointed?.y ?? Number.NaN, 2);
  });
});

describe("swipes", () => {
  it.each([
    ["left", { x: 0.85, y: 0.5 }],
    ["right", { x: 0.15, y: 0.5 }],
    ["up", { x: 0.5, y: 0.15 }],
    ["down", { x: 0.5, y: 0.85 }],
  ])("reads a swipe %s", (direction, to) => {
    expect(gestures(stroke(to))).toEqual([`swipe-${direction}`]);
  });

  it("needs a still palm first, so a hand passing by does nothing", () => {
    expect(events(hold("open", 0, 500, { x: 0.1, y: 0.5 }, { x: 0.9, y: 0.5 }))).toEqual([]);
  });

  it("ignores the return stroke", () => {
    const frames = [...stroke({ x: 0.85, y: 0.5 }), ...hold("open", 759, 200, { x: 0.85, y: 0.5 }, { x: 0.5, y: 0.5 })];
    expect(gestures(frames)).toEqual(["swipe-left"]);
  });

  it("survives the tracker losing the fast hand", () => {
    const frames = [
      ...hold("open", 0, 500),
      ...hold(null, 528, 250),
      ...hold("open", 792, 100, { x: 0.85, y: 0.5 }),
    ];
    expect(gestures(frames)).toEqual(["swipe-left"]);
  });

  it("survives a blurred hand misread as a pinch", () => {
    const frames = [...hold("open", 0, 500), ...hold("pinch", 528, 300, { x: 0.85, y: 0.5 })];
    expect(gestures(frames)).toEqual(["swipe-left"]);
  });

  it("ignores a slow drift", () => {
    expect(events(hold("open", 0, 4000, { x: 0.2, y: 0.5 }, { x: 0.8, y: 0.5 }))).toEqual([]);
  });

  it("prints a replay as a table", () => {
    const table = formatReplay(replay(stroke({ x: 0.85, y: 0.5 })));
    console.log(table);
    expect(table).toContain("swipe-left");
  });
});
