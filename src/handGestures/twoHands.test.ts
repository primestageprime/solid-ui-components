import { describe, expect, it } from "vitest";
import { hand, type Shape } from "./hands.test.fixtures";
import { INITIAL_TWO_HANDS, recognizeTwoHands, replayTwoHands } from "./twoHands";
import type { HandFrame, HandSide, SeenHand } from "./types";

type Spot = { x: number; y: number };
/** Positions are as the user sees them: x grows to their right. */
const LEFT: Spot = { x: 0.25, y: 0.5 };
const RIGHT: Spot = { x: 0.75, y: 0.5 };
const seen = (side: HandSide, shape: Shape, at: Spot, label: HandSide | null = side): SeenHand => {
  // The fixture is a left palm, unmirrored; a right one is its mirror image.
  const landmarks =
    side === "left"
      ? hand(shape, { x: 1 - at.x, y: at.y })
      : hand(shape, at).map(({ x, y }) => ({ x: 1 - x, y }));
  return { landmarks, side: label };
};
/** A film: each step lasts `ms`, and draws its hands from 0..1 of the way through. */
const film = (...steps: [number, (k: number) => SeenHand[]][]): HandFrame[] => {
  const frames: HandFrame[] = [];
  let t = 1000;
  for (const [ms, draw] of steps) {
    const n = Math.ceil(ms / 33);
    for (let i = 0; i < n; i++, t += 33) {
      const hands = draw(n === 1 ? 1 : i / (n - 1));
      frames.push({ t, aspect: 4 / 3, landmarks: hands[0]?.landmarks ?? null, side: hands[0]?.side, hands });
    }
  }
  return frames;
};
const names = (frames: HandFrame[]) => replayTwoHands(frames).map((line) => line.replace(/^\d+ /, ""));
const none = () => [];
const move = (from: Spot, dx: number, dy: number) => (k: number) => ({ x: from.x + dx * k, y: from.y + dy * k });

describe("chords", () => {
  it.each([
    ["open", "open", "left palm + right palm"],
    ["fist", "open", "left fist + right palm"],
    ["open", "fist", "left palm + right fist"],
    ["fist", "fist", "left fist + right fist"],
  ] as const)("logs %s and %s as one", (l, r, name) => {
    expect(names(film([800, () => [seen("left", l, LEFT), seen("right", r, RIGHT)]], [600, none]))).toEqual([name]);
  });

  it("stays one entry when the hands go up and come down at different times", () => {
    const right = seen("right", "open", RIGHT);
    const both = [seen("left", "fist", LEFT), right];
    expect(names(film([500, () => [right]], [700, () => both], [900, () => [right]], [600, none]))).toEqual([
      "left fist + right palm",
    ]);
  });

  it("keeps the first gesture when the second hand comes much later", () => {
    const right = seen("right", "open", RIGHT);
    expect(names(film([2500, () => [right]], [700, () => [right, seen("left", "open", LEFT)]]))).toEqual([
      "right palm",
      "left palm + right palm",
    ]);
  });

  it("lights only the chord, never its two halves", () => {
    let state = INITIAL_TWO_HANDS;
    for (const f of film([800, () => [seen("left", "open", LEFT), seen("right", "open", RIGHT)]])) {
      [state] = recognizeTwoHands(state, f);
      expect(["", "left palm + right palm"]).toContain(state.lit.join());
    }
    expect(state.lit).toEqual(["left palm + right palm"]);
  });
});

describe("swipes", () => {
  const ways = [
    ["left", -0.3, 0],
    ["right", 0.3, 0],
    ["up", 0, -0.3],
    ["down", 0, 0.3],
  ] as const;
  const cases = (["left", "right"] as const).flatMap((side) => ways.map((way) => [side, ...way] as const));
  it.each(cases)("tells a %s hand swipe %s, and logs no palm with it", (side, way, dx, dy) => {
    const from = { x: 0.5 - dx / 2, y: 0.5 - dy / 2 };
    const path = move(from, dx, dy);
    const frames = film(
      [600, () => [seen(side, "open", from)]],
      [250, (k) => [seen(side, "open", path(k))]],
      [900, () => [seen(side, "open", path(1))]],
      [600, none],
    );
    expect(names(frames)).toEqual([`${side} hand swipe ${way}`]);
  });

  it("does not take a hand being lowered for a swipe down", () => {
    const path = move(RIGHT, 0, 0.5);
    const frames = film(
      [600, () => [seen("right", "open", RIGHT)]],
      [300, (k) => [seen("right", "open", path(k))]],
      [800, none],
    );
    expect(names(frames)).toEqual(["right palm"]);
  });

  it("does not take one for a swipe down when the tracker guesses past the bottom edge", () => {
    const path = move(RIGHT, 0, 0.5);
    const frames = film(
      [600, () => [seen("right", "open", RIGHT)]],
      [300, (k) => [seen("right", "open", path(k))]],
      [400, () => [seen("right", "open", path(1))]],
      [600, none],
    );
    expect(names(frames)).not.toContain("right hand swipe down");
  });

  it("keeps the hand's side when its label flickers mid-swipe", () => {
    const from = { x: 0.7, y: 0.5 };
    const path = move(from, -0.3, 0);
    const frames = film(
      [600, () => [seen("right", "open", from)]],
      [250, (k) => [seen("right", "open", path(k), k > 0.3 && k < 0.7 ? "left" : "right")]],
      [500, () => [seen("right", "open", path(1))]],
    );
    expect(names(frames)).toEqual(["right hand swipe left"]);
  });

  it("follows each hand when both swipe at once", () => {
    const out = [move(LEFT, -0.2, 0), move(RIGHT, 0.2, 0)];
    const at = (k: number) => [
      seen("left", "open", { ...out[0](k), x: 0.4 - 0.3 * k }),
      seen("right", "open", { ...out[1](k), x: 0.6 + 0.3 * k }),
    ];
    expect(names(film([600, () => at(0)], [250, at], [600, () => at(1)])).sort()).toEqual([
      "left hand swipe left",
      "right hand swipe right",
    ]);
  });
});

describe("single hands", () => {
  it("logs one hand once, and again when it is raised again", () => {
    const palm = () => [seen("right", "open", RIGHT)];
    expect(names(film([900, palm], [500, none], [500, palm]))).toEqual(["right palm", "right palm"]);
  });
});
