// Gestures from two hands: the one-hand rules, run once for each hand.
import { map, sortBy } from "../fn";
import { distance, MIDDLE_BASE } from "./pose";
import { INITIAL_STATE, type RecognizerState, recognize } from "./recognize";
import { INITIAL_SIDES, type SidesState, trackSides } from "./sides";
import type { GestureConfig, GestureEvent, Hand, HandsFrame, Landmark } from "./types";

export interface HandState {
  gestures: RecognizerState;
  /** Still up from the calibration pose, which must not count as a swipe. */
  waiting: boolean;
}

export interface HandsState {
  /** Which hand is which. */
  sides: SidesState;
  right: HandState;
  left: HandState;
  /** The hand to show when only one is shown: the one that last pointed. */
  lead: { hand: Hand | null; gestures: RecognizerState; landmarks: readonly Landmark[] | null };
}

const FRESH: HandState = { gestures: INITIAL_STATE, waiting: false };

export const INITIAL_HANDS: HandsState = {
  sides: INITIAL_SIDES,
  right: FRESH,
  left: FRESH,
  lead: { hand: null, gestures: INITIAL_STATE, landmarks: null },
};

type Step = [HandsState, GestureEvent[]];

/** Before calibration: one hand, the same one from frame to frame, and nobody's in particular. */
function stepOne(
  state: HandsState,
  sides: SidesState,
  frame: HandsFrame,
  config: GestureConfig,
): Step {
  const all = map((h) => h.landmarks, frame.hands);
  const was = state.lead.landmarks?.[MIDDLE_BASE];
  const [landmarks = null] = was
    ? sortBy((h) => distance(h[MIDDLE_BASE], was, frame.aspect), all)
    : all;
  // The pose is for the hands only: seen, but no gesture.
  if (sides.held) {
    return [{ ...state, sides, lead: { hand: null, gestures: INITIAL_STATE, landmarks } }, []];
  }
  const [gestures, events] = recognize(
    state.lead.gestures,
    { t: frame.t, aspect: frame.aspect, landmarks },
    config,
  );
  return [{ ...state, sides, lead: { hand: null, gestures, landmarks } }, events];
}

function stepSide(
  hand: Hand,
  state: HandState,
  sides: SidesState,
  { t, aspect }: HandsFrame,
  config: GestureConfig,
): [HandState, GestureEvent[]] {
  // What it saw belongs to the other hand.
  if (sides.swapped) return [FRESH, []];
  if (!sides.sure) return [state, []];
  const landmarks = sides[hand]?.landmarks ?? null;
  const [gestures, events] = recognize(state.gestures, { t, aspect, landmarks }, config);
  if (state.waiting) return [gestures.pose === "open" ? { gestures, waiting: true } : FRESH, []];
  return [{ gestures, waiting: false }, map((e) => ({ ...e, hand }), events)];
}

function leadOf(was: Hand | null, right: HandState, left: HandState): Hand {
  const r = right.gestures;
  const l = left.gestures;
  if (r.pose === "none" || l.pose === "none") {
    if (r.pose !== l.pose) return r.pose === "none" ? "left" : "right";
  } else if (r.cursorT !== l.cursorT) {
    return r.cursorT > l.cursorT ? "right" : "left";
  }
  return was ?? "right";
}

/** One frame in, the next state and any gestures out. Pure. */
export function stepHands(state: HandsState, frame: HandsFrame, config: GestureConfig): Step {
  const sides = trackSides(state.sides, frame, config);
  if (!sides.calibrated) return stepOne(state, sides, frame, config);

  const up: HandState = { gestures: INITIAL_STATE, waiting: true };
  const before = state.sides.calibrated ? state : { ...state, right: up, left: up };
  const [right, rightEvents] = stepSide("right", before.right, sides, frame, config);
  const [left, leftEvents] = stepSide("left", before.left, sides, frame, config);
  const hand = leadOf(state.lead.hand, right, left);
  const lead = {
    hand,
    gestures: (hand === "right" ? right : left).gestures,
    landmarks: sides[hand]?.landmarks ?? null,
  };
  return [{ sides, right, left, lead }, [...rightEvents, ...leftEvents]];
}
