// Two hands in, one named gesture out: palms and fists, chords of the two, the picture
// frame, and swipes per hand. Pure, so recorded frames replay with no camera.
import { every, filter, find, map, some, sum } from "../fn";
import { fistHeldUp, palmHeldUp } from "./palm";
import { frameSpan, pictureFrame } from "./pictureFrame";
import { INITIAL_STATE, type RecognizerState, recognize } from "./recognize";
import {
  DEFAULT_GESTURE_CONFIG,
  type GestureConfig,
  type HandFrame,
  type HandSide,
  type SeenHand,
  type SwipeDirection,
} from "./types";

export type HandShape = "palm" | "fist";
export type TwoHandGesture =
  | `${HandSide} ${HandShape}`
  | `left ${HandShape} + right ${HandShape}`
  | "picture frame"
  | `${HandSide} hand swipe ${SwipeDirection}`;

/** One recognized gesture. `replaces` lists earlier ones that turned out to be the start of it. */
export interface TwoHandEvent {
  id: number;
  t: number;
  gesture: TwoHandGesture;
  replaces: readonly number[];
}

/** A pose must be seen this long to count, and lost this long to stop (ms). */
const HOLD_MS = 200;
const LOST_MS = 300;
/** A chord or swipe this soon after its own hand's gesture takes that gesture's place (ms). */
export const MERGE_MS = 1500;
/** How long a swipe stays lit, and how long after it the same palm stays quiet (ms). */
const SWIPE_LIT_MS = 1000;
const SWIPE_QUIET_MS = 600;
/** A swipe down must end with the palm still up this much later, or it was the hand being lowered (ms). */
const LOWERED_MS = 300;
/** The tracker goes on guessing past the bottom edge, so a hand this low is on its way out (part of the frame). */
const LOWEST = 0.85;

interface Hold {
  since: number;
  last: number;
}

interface Track {
  /** Middle of the hand, and when it was last seen. */
  at: { x: number; y: number };
  seen: number;
  /** Frames in a row the detector has called this hand the other one. */
  doubts: number;
  palm: Hold;
  fist: Hold;
  swipe: RecognizerState;
  /** A swipe down waiting to see whether the hand stays up. */
  downAt: number | null;
  /** The shape already used by a chord or swipe: quiet until the hand changes. */
  spent: HandShape | null;
  quietUntil: number;
  /** While still open from the calibration pose: when it was last seen so. It does nothing. */
  posed: number | null;
}

export interface TwoHandState {
  tracks: Record<HandSide, Track>;
  frame: Hold;
  /** While the picture frame is up, how far apart its corners are, in hand sizes. */
  span: number | null;
  /** What is recognized right now. */
  lit: readonly TwoHandGesture[];
  swipes: readonly { gesture: TwoHandGesture; until: number }[];
  recent: readonly { id: number; t: number; sides: readonly HandSide[]; single: boolean }[];
  nextId: number;
  /** Whether the calibration pose had set the hands at the last frame. */
  calibrated: boolean;
}

const NEVER: Hold = { since: 0, last: Number.NEGATIVE_INFINITY };
const NEW_TRACK: Track = {
  at: { x: 0.5, y: 0.5 },
  seen: Number.NEGATIVE_INFINITY,
  doubts: 0,
  palm: NEVER,
  fist: NEVER,
  swipe: INITIAL_STATE,
  downAt: null,
  spent: null,
  quietUntil: 0,
  posed: null,
};
export const INITIAL_TWO_HANDS: TwoHandState = {
  tracks: { left: NEW_TRACK, right: NEW_TRACK },
  frame: NEVER,
  span: null,
  lit: [],
  swipes: [],
  recent: [],
  nextId: 1,
  calibrated: false,
};

const SIDES: readonly HandSide[] = ["left", "right"];

const touch = (hold: Hold, seen: boolean, t: number): Hold => {
  if (!seen) return hold;
  return { since: t - hold.last > LOST_MS ? t : hold.since, last: t };
};
const isHeld = (hold: Hold, t: number): boolean =>
  hold.last - hold.since >= HOLD_MS && t - hold.last <= LOST_MS;

function middle({ landmarks }: SeenHand): { x: number; y: number } {
  const n = landmarks.length;
  return {
    x: sum(map((p) => p.x, landmarks)) / n,
    y: sum(map((p) => p.y, landmarks)) / n,
  };
}

/**
 * Which hand is which. The detector's label flickers on a fast or turned hand, so a hand
 * that is where one just was stays that one until the label has disagreed for a while.
 */
function assign(
  hands: readonly SeenHand[],
  tracks: Record<HandSide, Track>,
  t: number,
): Partial<Record<HandSide, SeenHand>> {
  const live = (side: HandSide) => t - tracks[side].seen <= LOST_MS;
  const anyLive = live("left") || live("right");
  const cost = (hand: SeenHand, side: HandSide): number => {
    const { at, doubts } = tracks[side];
    const here = middle(hand);
    const label = hand.side && hand.side !== side ? 0.3 + (live(side) ? doubts * 0.012 : 0) : 0;
    if (live(side)) return label + Math.min(0.5, Math.hypot(here.x - at.x, here.y - at.y));
    return label + (anyLive ? 0.4 : 0);
  };
  const [a, b] = hands;
  if (!a) return {};
  if (!b) return cost(a, "left") < cost(a, "right") ? { left: a } : { right: a };
  // Unmirrored, the left hand is usually on the right: this only breaks ties.
  const crossed = (left: SeenHand, right: SeenHand) => (middle(left).x < middle(right).x ? 0.01 : 0);
  const ab = cost(a, "left") + cost(b, "right") + crossed(a, b);
  const ba = cost(b, "left") + cost(a, "right") + crossed(b, a);
  return ab <= ba ? { left: a, right: b } : { left: b, right: a };
}

/**
 * Which hand is which, this frame. Once the calibration pose has set them the names are
 * the camera's, and `assign`'s guess by place is not used. No hand counts while the pose
 * is held, or while it is unclear whose hand is whose.
 */
function named(
  { identity, hands = [], t }: HandFrame,
  tracks: Record<HandSide, Track>,
): Partial<Record<HandSide, SeenHand>> {
  if (identity?.posing) return {};
  if (!identity?.calibrated) return assign(hands, tracks, t);
  if (!identity.sure) return {};
  const of = (side: HandSide) => find((hand) => hand.side === side, hands);
  return { left: of("left"), right: of("right") };
}

/** The tracks to go on from: fresh ones when the hands have just been set or put right. */
function carried({ tracks, calibrated }: TwoHandState, { identity, t }: HandFrame): Record<HandSide, Track> {
  const justSet = Boolean(identity?.calibrated) && !calibrated;
  if (justSet) return { left: { ...NEW_TRACK, posed: t }, right: { ...NEW_TRACK, posed: t } };
  return identity?.swapped ? INITIAL_TWO_HANDS.tracks : tracks;
}

/** One frame in, the next state and any newly recognized gestures out. */
export function recognizeTwoHands(
  state: TwoHandState,
  frame: HandFrame,
  config: GestureConfig = DEFAULT_GESTURE_CONFIG,
): [TwoHandState, TwoHandEvent[]] {
  const { t, aspect } = frame;
  const hands = frame.hands ?? [];
  const before = carried(state, frame);
  const seen = named(frame, before);
  const swiped: { side: HandSide; direction: SwipeDirection }[] = [];

  const follow = (side: HandSide): Track => {
    const was = before[side];
    const hand = seen[side];
    const one: HandFrame = { t, aspect, landmarks: hand?.landmarks ?? null, side };
    const at = hand ? middle(hand) : was.at;
    if (was.posed !== null) {
      const open = palmHeldUp(one) === side;
      if (open || t - was.posed <= LOST_MS) {
        return { ...NEW_TRACK, posed: open ? t : was.posed, at, seen: hand ? t : was.seen };
      }
    }
    const palm = touch(was.palm, palmHeldUp(one) === side, t);
    const fist = touch(was.fist, fistHeldUp(one) === side, t);
    const [swipe, events] = recognize(was.swipe, one, config);
    let downAt = was.downAt;
    for (const event of events) {
      if (event.type !== "swipe") continue;
      if (event.direction === "down") downAt = t;
      else swiped.push({ side, direction: event.direction });
    }
    if (downAt !== null && t - downAt >= LOWERED_MS) {
      const stillUp = hand && t - palm.last <= LOWERED_MS / 2 && middle(hand).y < LOWEST;
      if (stillUp) swiped.push({ side, direction: "down" });
      downAt = null;
    }
    return {
      ...was,
      palm,
      fist,
      swipe,
      downAt,
      posed: null,
      at,
      seen: hand ? t : was.seen,
      doubts: hand?.side && hand.side !== side ? was.doubts + 1 : 0,
    };
  };
  const tracks = { left: follow("left"), right: follow("right") };
  const wasFramed = state.lit.includes("picture frame");
  const isFrame = !frame.identity?.posing && pictureFrame(hands, aspect, wasFramed);
  const framed = touch(state.frame, isFrame, t);

  const held = (side: HandSide): HandShape | null => {
    const { palm, fist } = tracks[side];
    const palmHeld = isHeld(palm, t);
    if (palmHeld && isHeld(fist, t)) return fist.last > palm.last ? "fist" : "palm";
    if (palmHeld) return "palm";
    return isHeld(fist, t) ? "fist" : null;
  };
  const shapes = { left: held("left"), right: held("right") };

  let swipes = filter((s) => s.until > t, state.swipes);
  for (const { side, direction } of swiped) {
    swipes = [...swipes, { gesture: `${side} hand swipe ${direction}`, until: t + SWIPE_LIT_MS }];
    tracks[side] = { ...tracks[side], spent: "palm", quietUntil: t + SWIPE_QUIET_MS };
  }
  for (const side of SIDES) {
    const track = tracks[side];
    if (track.spent && t > track.quietUntil && shapes[side] !== track.spent) {
      tracks[side] = { ...track, spent: null };
    }
  }

  // Poses: the picture frame wins, then a chord, then each hand alone.
  const poses: { gesture: TwoHandGesture; sides: readonly HandSide[] }[] = [];
  const { left, right } = shapes;
  const spend = () => {
    for (const side of SIDES) tracks[side] = { ...tracks[side], spent: shapes[side] ?? tracks[side].spent };
  };
  if (isHeld(framed, t)) {
    poses.push({ gesture: "picture frame", sides: SIDES });
    spend();
  } else if (left && right) {
    const gesture: TwoHandGesture = `left ${left} + right ${right}`;
    const fresh = every((side) => t > tracks[side].quietUntil, SIDES);
    // Both hands may be spent by this very chord; a swipe's palm must come down first.
    const going = state.lit.includes(gesture);
    if (fresh && (going || tracks.left.spent !== left || tracks.right.spent !== right)) {
      poses.push({ gesture, sides: SIDES });
      spend();
    }
  } else {
    for (const side of SIDES) {
      const shape = shapes[side];
      if (shape && tracks[side].spent !== shape) poses.push({ gesture: `${side} ${shape}`, sides: [side] });
    }
  }

  let recent = filter((r) => t - r.t <= MERGE_MS, state.recent);
  let nextId = state.nextId;
  const events: TwoHandEvent[] = [];
  const emit = (gesture: TwoHandGesture, sides: readonly HandSide[], single: boolean, swipe: boolean) => {
    const start = filter(
      (r) => (single && !swipe ? false : swipe || r.single) && some((side) => sides.includes(side), r.sides),
      recent,
    );
    recent = filter((r) => !start.includes(r), recent);
    const id = nextId++;
    events.push({ id, t, gesture, replaces: map((r) => r.id, start) });
    // A swipe is complete in itself, so nothing later may take its place.
    if (!swipe) recent = [...recent, { id, t, sides, single }];
  };
  for (const { side, direction } of swiped) emit(`${side} hand swipe ${direction}`, [side], true, true);
  for (const { gesture, sides } of poses) {
    if (!state.lit.includes(gesture)) emit(gesture, sides, sides.length === 1, false);
  }

  const lit = [...map((p) => p.gesture, poses), ...map((s) => s.gesture, swipes)];
  // A frame the tracker missed keeps the last span.
  const span = lit.includes("picture frame") ? (isFrame ? frameSpan(hands, aspect) : state.span) : null;
  const calibrated = Boolean(frame.identity?.calibrated);
  return [{ tracks, frame: framed, span, lit, swipes, recent, nextId, calibrated }, events];
}

/** The gestures left in the log after a recording, oldest first, as "ms gesture" lines. */
export function replayTwoHands(frames: readonly HandFrame[]): string[] {
  let state = INITIAL_TWO_HANDS;
  let log: TwoHandEvent[] = [];
  for (const frame of frames) {
    const [next, events] = recognizeTwoHands(state, frame);
    state = next;
    for (const event of events) log = [...filter((e) => !event.replaces.includes(e.id), log), event];
  }
  return map((e) => `${Math.round(e.t)} ${e.gesture}`, log);
}
