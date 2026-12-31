import { describe, expect, it } from "vitest";
import { hand, type Shape } from "./hands.test.fixtures";
import { pictureFrame } from "./pictureFrame";
import { INITIAL_SIDES, trackSides } from "./sides";
import { INITIAL_TWO_HANDS, recognizeTwoHands } from "./twoHands";
import { DEFAULT_GESTURE_CONFIG as config, type HandFrame, type HandIdentity, type HandSide, type SeenHand } from "./types";

type Spot = { x: number; y: number };
/** Positions are as the user sees them: x grows to their right. */
const LEFT: Spot = { x: 0.25, y: 0.5 };
const RIGHT: Spot = { x: 0.75, y: 0.5 };
/** `side` is what the camera has settled, which may be anywhere in the picture. */
const seen = (side: HandSide, shape: Shape, at: Spot): SeenHand => ({
  landmarks:
    side === "left"
      ? hand(shape, { x: 1 - at.x, y: at.y })
      : hand(shape, at).map(({ x, y }) => ({ x: 1 - x, y })),
  side,
});

const SET: HandIdentity = { calibrated: true, progress: 1, posing: false, sure: true, swapped: false };
const POSING: HandIdentity = { ...SET, calibrated: false, progress: 0.5, posing: true, sure: false };
const UNSET: HandIdentity = { ...POSING, progress: 0, posing: false };

const film = (...steps: [number, HandIdentity, SeenHand[]][]): HandFrame[] => {
  const frames: HandFrame[] = [];
  let t = 1000;
  for (const [ms, identity, hands] of steps) {
    for (let i = 0; i < Math.ceil(ms / 33); i++, t += 33) {
      frames.push({ t, aspect: 4 / 3, landmarks: hands[0]?.landmarks ?? null, hands, identity });
    }
  }
  return frames;
};
const run = (frames: HandFrame[]) => {
  let state = INITIAL_TWO_HANDS;
  const events: string[] = [];
  for (const frame of frames) {
    const [next, out] = recognizeTwoHands(state, frame);
    state = next;
    events.push(...out.map((e) => e.gesture));
  }
  return { events, lit: state.lit };
};
const both = (shape: Shape) => [seen("left", shape, LEFT), seen("right", shape, RIGHT)];

describe("hands set by the calibration pose", () => {
  it("keep their names when they cross, however close to where the other was", () => {
    // An open palm would count the jump as a swipe, so the right hand is a fist.
    const apart = [seen("right", "fist", RIGHT), seen("left", "point", LEFT)];
    const crossed = [seen("right", "fist", LEFT), seen("left", "point", RIGHT)];
    expect(run(film([900, SET, apart], [900, SET, crossed])).lit).toEqual(["right fist"]);
  });

  it("do nothing while the pose is held", () => {
    expect(run(film([900, POSING, both("open")])).events).toEqual([]);
  });

  it("do nothing while the hands from the pose are still open", () => {
    expect(run(film([900, POSING, both("open")], [1200, SET, both("open")])).events).toEqual([]);
  });

  it("count again once a hand has changed", () => {
    const frames = film([900, POSING, both("open")], [600, SET, both("fist")]);
    expect(run(frames).events).toEqual(["left fist + right fist"]);
  });

  it("do nothing while it is unclear whose hand is whose", () => {
    expect(run(film([600, { ...SET, sure: false }, both("fist")])).events).toEqual([]);
  });

  it("start afresh when right and left turn out to have been mixed up", () => {
    const one = [seen("left", "fist", LEFT)];
    const other = [seen("right", "fist", LEFT)];
    const frames = film([600, SET, one], [33, { ...SET, swapped: true }, other], [600, SET, other]);
    expect(run(frames).events).toEqual(["left fist", "right fist"]);
  });

  it("work as before while no pose has been made", () => {
    expect(run(film([600, UNSET, both("fist")])).events).toEqual(["left fist + right fist"]);
  });
});

describe("tracking in a picture frame", () => {
  const up = (x: number, lean: number): SeenHand => ({ landmarks: hand("open", { x, y: 0.5 }), lean });

  it("does not swap the hands on the labels of turned hands", () => {
    let state = INITIAL_SIDES;
    let t = 0;
    for (; t < 1000; t += 33) {
      state = trackSides(state, { t, aspect: 4 / 3, hands: [up(0.25, 0.9), up(0.75, -0.9)] }, config);
    }
    expect(state.calibrated).toBe(true);
    // An L of thumb and forefinger each, facing each other, with the labels the wrong way round.
    const corner = (x: number, y: number, way: 1 | -1, lean: number): SeenHand => {
      const at = (dx: number, dy: number) => ({ x: x + way * dx * 0.75, y: y + way * dy });
      const landmarks = Array.from({ length: 21 }, () => at(0, 0));
      landmarks[0] = at(-0.1, 0.1);
      landmarks[2] = at(0, 0.02);
      landmarks[4] = at(0.2, 0.02);
      landmarks[5] = at(0, 0);
      landmarks[6] = at(0, -0.08);
      landmarks[8] = at(0, -0.2);
      landmarks[9] = at(0.05, 0);
      return { landmarks, lean };
    };
    const framed = [corner(0.4, 0.6, 1, -0.9), corner(0.55, 0.42, -1, 0.9)];
    expect(pictureFrame(framed, 4 / 3)).toBe(true);
    const right = state.right?.at.x ?? 0;
    for (; t < 2000; t += 33) state = trackSides(state, { t, aspect: 4 / 3, hands: framed }, config);
    expect(state.swapped).toBe(false);
    expect(Math.abs((state.right?.at.x ?? 0) - right)).toBeLessThan(0.2);
  });
});

describe("the picture frame with hands set", () => {
  // An L of thumb and forefinger each, facing each other.
  const corner = (x: number, y: number, way: 1 | -1, side: HandSide): SeenHand => {
    const at = (dx: number, dy: number) => ({ x: x + way * dx * 0.75, y: y + way * dy });
    const landmarks = Array.from({ length: 21 }, () => at(0, 0));
    landmarks[0] = at(-0.1, 0.1);
    landmarks[2] = at(0, 0.02);
    landmarks[4] = at(0.2, 0.02);
    landmarks[6] = at(0, -0.08);
    landmarks[8] = at(0, -0.2);
    landmarks[9] = at(0.05, 0);
    return { landmarks, side };
  };
  const framed = [corner(0.4, 0.6, 1, "right"), corner(0.55, 0.42, -1, "left")];

  it.each([true, false])("still lights, sure %s", (sure) => {
    expect(run(film([600, { ...SET, sure }, framed])).lit).toEqual(["picture frame"]);
  });
});
