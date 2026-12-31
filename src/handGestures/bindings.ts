// Named gestures bound to an app's own actions. Pure: heard gestures in, the
// gestures to act on out.
import { filter, flatMap, map, some, sum } from "../fn";
import { HEAD_MOVES, type HeadMove } from "./head";
import { type HandShape, MERGE_MS, type TwoHandEvent, type TwoHandGesture } from "./twoHands";
import type { HandSide, SeenHand, SwipeDirection } from "./types";

/** Everything the gesture mode can recognize: the hands' gestures and the head's moves. */
export type ModeGesture = TwoHandGesture | HeadMove;

/** One recognized gesture or head move. */
export type ModeEvent = Omit<TwoHandEvent, "gesture"> & { gesture: ModeGesture };

/** What an app binds, the way it binds keys: a gesture's name to an action. */
export type GestureBindingMap = Partial<Record<ModeGesture, () => void>>;

const SIDES: readonly HandSide[] = ["left", "right"];
const SHAPES: readonly HandShape[] = ["palm", "fist"];
const WAYS: readonly SwipeDirection[] = ["left", "right", "up", "down"];

/** Every gesture name the mode knows. */
export const GESTURE_NAMES: readonly ModeGesture[] = [
  ...flatMap((side) => map((shape): TwoHandGesture => `${side} ${shape}`, SHAPES), SIDES),
  ...flatMap((l) => map((r): TwoHandGesture => `left ${l} + right ${r}`, SHAPES), SHAPES),
  ...flatMap((side) => map((way): TwoHandGesture => `${side} hand swipe ${way}`, WAYS), SIDES),
  "picture frame",
  ...HEAD_MOVES,
];

const CHORD = /^left (palm|fist) \+ right (palm|fist)$/;
const SINGLE = /^(left|right) (palm|fist)$/;

const swipesOf = (side: HandSide): TwoHandGesture[] => map((way): TwoHandGesture => `${side} hand swipe ${way}`, WAYS);

/** The later gestures that can turn out to have started as this one. */
export function mayBecome(gesture: ModeGesture): readonly ModeGesture[] {
  const chord = CHORD.exec(gesture);
  // Only an open palm swipes.
  if (chord) return flatMap((side, i) => (chord[i + 1] === "palm" ? swipesOf(side) : []), SIDES);
  const single = SINGLE.exec(gesture);
  if (!single) return [];
  const side = single[1] as HandSide;
  const shape = single[2] as HandShape;
  const chords = map(
    (other): TwoHandGesture =>
      side === "left" ? `left ${shape} + right ${other}` : `left ${other} + right ${shape}`,
    SHAPES,
  );
  return [...(shape === "palm" ? swipesOf(side) : []), ...chords, "picture frame"];
}

/** Gestures heard and not acted on yet, oldest first. */
export type Pending = readonly ModeEvent[];
export const NOTHING_PENDING: Pending = [];

/**
 * One camera frame: the events it heard and its time in; what still waits and the bound
 * gestures to act on out. A gesture waits only when a bound gesture can take its place,
 * because an action that has run cannot be taken back.
 */
export function dispatchGestures(
  pending: Pending,
  bound: readonly ModeGesture[],
  events: readonly ModeEvent[],
  t: number,
): [Pending, ModeGesture[]] {
  const fire: ModeGesture[] = [];
  let waiting = pending;
  for (const event of events) {
    waiting = filter((w) => !event.replaces.includes(w.id), waiting);
    if (!bound.includes(event.gesture)) continue;
    if (some((later) => bound.includes(later), mayBecome(event.gesture))) waiting = [...waiting, event];
    else fire.push(event.gesture);
  }
  const due = filter((w) => t - w.t > MERGE_MS, waiting);
  fire.unshift(...map((w) => w.gesture, due));
  return [filter((w) => t - w.t <= MERGE_MS, waiting), fire];
}

/** Part of the camera picture as the user sees it (mirrored), in fractions of it. */
export interface Zone {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The hands whose middle is in the zone; every hand when there is none. */
export function inZone(hands: readonly SeenHand[], zone: Zone | undefined): readonly SeenHand[] {
  if (!zone) return hands;
  return filter(({ landmarks }) => {
    const n = landmarks.length;
    const x = 1 - sum(map((p) => p.x, landmarks)) / n;
    const y = sum(map((p) => p.y, landmarks)) / n;
    return x >= zone.x && x <= zone.x + zone.width && y >= zone.y && y <= zone.y + zone.height;
  }, hands);
}
