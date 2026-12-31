import { describe, expect, it } from "vitest";
import { dispatchGestures, inZone, mayBecome, NOTHING_PENDING } from "./bindings";
import { MERGE_MS, type TwoHandEvent, type TwoHandGesture } from "./twoHands";

const heard = (id: number, t: number, gesture: TwoHandGesture, replaces: number[] = []): TwoHandEvent => ({
  id,
  t,
  gesture,
  replaces,
});

/** Runs [time, events] frames and lists what fired, as "time gesture". */
function run(bound: TwoHandGesture[], frames: [number, TwoHandEvent[]][]): string[] {
  let pending = NOTHING_PENDING;
  const out: string[] = [];
  for (const [t, events] of frames) {
    const [next, fire] = dispatchGestures(pending, bound, events, t);
    pending = next;
    out.push(...fire.map((g) => `${t} ${g}`));
  }
  return out;
}

describe("mayBecome", () => {
  it("lists what a single palm can turn into", () => {
    expect(mayBecome("right palm")).toContain("right hand swipe left");
    expect(mayBecome("right palm")).toContain("left fist + right palm");
    expect(mayBecome("right palm")).toContain("picture frame");
    expect(mayBecome("right palm")).not.toContain("left hand swipe left");
  });
  it("never turns a fist into a swipe", () => {
    expect(mayBecome("right fist")).not.toContain("right hand swipe left");
    expect(mayBecome("right fist")).toContain("left palm + right fist");
  });
  it("lets a chord turn into a swipe of a palm in it, and nothing else", () => {
    expect(mayBecome("left fist + right palm")).toContain("right hand swipe up");
    expect(mayBecome("left fist + right palm")).not.toContain("left hand swipe up");
    expect(mayBecome("picture frame")).toEqual([]);
    expect(mayBecome("left hand swipe up")).toEqual([]);
  });
});

describe("dispatchGestures", () => {
  it("fires nothing for nothing, and nothing for an unbound gesture", () => {
    expect(run(["left fist"], [[0, []]])).toEqual([]);
    expect(run([], [[0, [heard(1, 0, "right palm")]]])).toEqual([]);
  });
  it("fires at once when no bound gesture can take its place", () => {
    expect(run(["right fist", "right hand swipe left"], [[0, [heard(1, 0, "right fist")]]])).toEqual(["0 right fist"]);
  });
  it("fires only the swipe when the palm before it was its start", () => {
    const frames: [number, TwoHandEvent[]][] = [
      [0, [heard(1, 0, "right palm")]],
      [400, [heard(2, 400, "right hand swipe left", [1])]],
      [5000, []],
    ];
    expect(run(["right palm", "right hand swipe left"], frames)).toEqual(["400 right hand swipe left"]);
  });
  it("fires a lone palm once the merge time has passed", () => {
    const frames: [number, TwoHandEvent[]][] = [
      [0, [heard(1, 0, "right palm")]],
      [MERGE_MS, []],
      [MERGE_MS + 1, []],
      [MERGE_MS + 40, []],
    ];
    expect(run(["right palm", "right hand swipe left"], frames)).toEqual([`${MERGE_MS + 1} right palm`]);
  });
  it("drops the start of an unbound gesture too", () => {
    const frames: [number, TwoHandEvent[]][] = [
      [0, [heard(1, 0, "right palm")]],
      [300, [heard(2, 300, "right hand swipe up", [1])]],
      [5000, []],
    ];
    expect(run(["right palm", "picture frame"], frames)).toEqual([]);
  });
});

describe("inZone", () => {
  const hand = (x: number, y: number) => ({ side: "left" as const, landmarks: [{ x, y }] });
  it("keeps hands whose middle is in the zone, mirrored as the user sees it", () => {
    const zone = { x: 0.5, y: 0, width: 0.5, height: 0.5 };
    // x 0.2 on the camera frame is 0.8 in the mirrored picture: top right.
    expect(inZone([hand(0.2, 0.2), hand(0.8, 0.2)], zone)).toEqual([hand(0.2, 0.2)]);
  });
  it("keeps every hand with no zone", () => {
    expect(inZone([hand(0.9, 0.9)], undefined)).toHaveLength(1);
  });
});
