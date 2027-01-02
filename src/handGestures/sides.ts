// Which hand is the right one. The calibration pose sets it; after that each hand
// is followed by where it was heading, and the detector's own guess settles the
// moments that motion cannot, such as one hand hidden behind the other. Pure.
import { every, filter, map, mean, sortBy } from "../fn";
import { pictureFrame } from "./pictureFrame";
import { distance, handSize, isSpread, MIDDLE_BASE } from "./pose";
import type { GestureConfig, HandIdentity, HandsFrame, Landmark, SeenHand } from "./types";

/** One hand being followed. */
export interface Track {
  /** Null while the hand is out of sight. */
  landmarks: readonly Landmark[] | null;
  /** The palm when last seen, unmirrored. */
  at: Landmark;
  /** Palm travel per ms. */
  velocity: Landmark;
  size: number;
  lastSeen: number;
}

/** The calibration pose while it is being held. */
interface Held {
  since: number;
  lastSeen: number;
  right: Landmark;
  left: Landmark;
  /** Summed over the frames: how far the detector agrees that right is right. */
  lean: number;
  frames: number;
}

export interface SidesState {
  calibrated: boolean;
  /** 0..1 of the way through the calibration pose. */
  progress: number;
  held: Held | null;
  /** 1 when the detector's right is the user's right, -1 when it is the left, 0 when it cannot tell. */
  polarity: -1 | 0 | 1;
  right: Track | null;
  left: Track | null;
  /** The hands have met, or one was away, so they may have been mixed up. */
  suspect: boolean;
  /** While suspect: ms of the detector disagreeing, less ms of it agreeing. */
  doubt: number;
  /** False while it is not clear whose hand is whose. */
  sure: boolean;
  /** Right and left were just found to be mixed up, and were put right. */
  swapped: boolean;
  t: number;
}

export const INITIAL_SIDES: SidesState = {
  calibrated: false,
  progress: 0,
  held: null,
  polarity: 0,
  right: null,
  left: null,
  suspect: false,
  doubt: 0,
  sure: false,
  swapped: false,
  t: 0,
};

/** Which detection is which hand. */
interface Pairing {
  right: SeenHand | null;
  left: SeenHand | null;
}

// Lengths are in frame heights, times in ms.
/** A hand may drift this far during the calibration pose. */
const STEADY = 0.08;
/** Two readings closer than this, in hand sizes, are one hand found twice. */
const SAME_HAND = 0.3;
/** Hands closer than this, in hand sizes, can be mixed up. */
const NEAR = 2;
/** Motion decides only when one pairing is shorter than the other by this much. */
const CLEAR = 0.12;
/** A hand away for longer than this could be anywhere. */
const LOST_MS = 1000;
/** Taken as the distance to a hand that could be anywhere. */
const ANYWHERE = 0.35;
/** A hidden hand is expected to keep moving for this long. */
const COAST_MS = 200;
/** The detector must agree or disagree for this long to settle a doubt. */
const SETTLE_MS = 300;
/** Weaker guesses than this, of 1, say nothing. */
const TELLING = 0.4;

const palm = (hand: SeenHand): Landmark => hand.landmarks[MIDDLE_BASE];

/** A detector that only names the hand is taken at its word. */
const leanOf = ({ lean, side }: SeenHand): number =>
  lean ?? (side === "right" ? 1 : side === "left" ? -1 : 0);

/** The hands in view from left to right in the image, each only once. */
function distinct({ hands, aspect }: HandsFrame): SeenHand[] {
  const kept: SeenHand[] = [];
  for (const hand of sortBy((h) => -Math.abs(leanOf(h)), hands)) {
    const size = handSize(hand.landmarks, aspect);
    const apart = (other: SeenHand) =>
      mean(map((p, i) => distance(p, other.landmarks[i], aspect), hand.landmarks)) >
      size * SAME_HAND;
    if (every(apart, kept)) kept.push(hand);
  }
  return sortBy((h) => palm(h).x, kept.slice(0, 2));
}

function trackOf(hand: SeenHand, before: Track | null, t: number, aspect: number): Track {
  const at = palm(hand);
  const dt = before ? t - before.lastSeen : 0;
  const followed = before && dt > 0 && dt <= LOST_MS;
  const blend = (was: number, from: number, to: number) => (was + (to - from) / dt) / 2;
  return {
    landmarks: hand.landmarks,
    at,
    velocity: followed
      ? {
          x: blend(before.velocity.x, before.at.x, at.x),
          y: blend(before.velocity.y, before.at.y, at.y),
        }
      : { x: 0, y: 0 },
    size: handSize(hand.landmarks, aspect),
    lastSeen: t,
  };
}

/** Before calibration: hold the pose, and right is the hand on the user's right. */
function calibrate(
  state: SidesState,
  frame: HandsFrame,
  hands: SeenHand[],
  config: GestureConfig,
): SidesState {
  const { t, aspect } = frame;
  // The frame is not mirrored, so the user's right hand is on the image's left.
  const [right, left] = hands;
  const posed =
    hands.length === 2 &&
    every((h) => isSpread(h.landmarks, aspect, config), hands) &&
    distance(palm(right), palm(left), aspect) > NEAR * handSize(right.landmarks, aspect);
  if (!posed) {
    const flicker = state.held && t - state.held.lastSeen <= config.graceMs;
    return flicker ? { ...state, t } : { ...INITIAL_SIDES, t };
  }

  const was = state.held;
  const steady =
    was &&
    distance(was.right, palm(right), aspect) <= STEADY &&
    distance(was.left, palm(left), aspect) <= STEADY;
  const start = steady
    ? was
    : { since: t, right: palm(right), left: palm(left), lean: 0, frames: 0 };
  const held: Held = {
    ...start,
    lastSeen: t,
    lean: start.lean + (leanOf(right) - leanOf(left)) / 2,
    frames: start.frames + 1,
  };
  if (t - held.since < config.calibrateHoldMs) {
    return { ...INITIAL_SIDES, t, held, progress: (t - held.since) / config.calibrateHoldMs };
  }
  const lean = held.lean / held.frames;
  return {
    ...INITIAL_SIDES,
    t,
    calibrated: true,
    progress: 1,
    sure: true,
    polarity: Math.abs(lean) < TELLING ? 0 : lean > 0 ? 1 : -1,
    right: trackOf(right, null, t, aspect),
    left: trackOf(left, null, t, aspect),
  };
}

const awayFor = (track: Track | null, t: number): number =>
  track ? t - track.lastSeen : Number.POSITIVE_INFINITY;

/** How far a detection is from where a hand should be by now. */
function gap(track: Track | null, hand: SeenHand | null, t: number, aspect: number): number {
  if (!hand) return 0;
  if (!track || awayFor(track, t) > LOST_MS) return ANYWHERE;
  const ahead = Math.min(t - track.lastSeen, COAST_MS);
  const expected = {
    x: track.at.x + track.velocity.x * ahead,
    y: track.at.y + track.velocity.y * ahead,
  };
  return distance(expected, palm(hand), aspect);
}

/** From 1, the detector agrees with the pairing, to -1, it says the other way round. */
function agreement({ right, left }: Pairing, polarity: number): number {
  const both = right && left ? 2 : 1;
  return (polarity * ((right ? leanOf(right) : 0) - (left ? leanOf(left) : 0))) / both;
}

/** After calibration: which detection is which hand, and whether that is certain. */
function pair(
  state: SidesState,
  { t, aspect }: HandsFrame,
  hands: SeenHand[],
  config: GestureConfig,
): { pairing: Pairing; clear: boolean } {
  const [a, b = null] = hands;
  const one: Pairing = { right: a, left: b };
  const other: Pairing = { right: b, left: a };
  const cost = (p: Pairing) =>
    gap(state.right, p.right, t, aspect) + gap(state.left, p.left, t, aspect);
  const motion = cost(other) - cost(one);
  const nearest = motion >= 0 ? one : other;
  const label = agreement(one, state.polarity);
  const telling = Math.abs(label) >= TELLING;
  const labelled = label > 0 ? one : other;

  const followed =
    (nearest.right && awayFor(state.right, t) <= config.graceMs) ||
    (nearest.left && awayFor(state.left, t) <= config.graceMs);
  if (followed && Math.abs(motion) >= CLEAR) return { pairing: nearest, clear: true };
  // No hand was in sight just now, or they are on top of each other: ask the detector.
  if (telling) return { pairing: labelled, clear: !followed };
  if (motion !== 0) return { pairing: nearest, clear: Math.abs(motion) >= CLEAR };
  // Nothing to go on: hands are more often on their own side.
  return { pairing: b || palm(a).x < 0.5 ? one : other, clear: Boolean(b) };
}

function follow(
  state: SidesState,
  frame: HandsFrame,
  hands: SeenHand[],
  config: GestureConfig,
): SidesState {
  const { t, aspect } = frame;
  const { pairing, clear } =
    hands.length > 0
      ? pair(state, frame, hands, config)
      : { pairing: { right: null, left: null }, clear: true };

  const update = (track: Track | null, hand: SeenHand | null): Track | null =>
    hand ? trackOf(hand, track, t, aspect) : track && { ...track, landmarks: null };
  const right = update(state.right, pairing.right);
  const left = update(state.left, pairing.left);

  const returned =
    (pairing.right && awayFor(state.right, t) > LOST_MS) ||
    (pairing.left && awayFor(state.left, t) > LOST_MS);
  const met =
    right &&
    left &&
    awayFor(right, t) <= LOST_MS &&
    awayFor(left, t) <= LOST_MS &&
    distance(right.at, left.at, aspect) < NEAR * Math.max(right.size, left.size);
  const suspect = Boolean(state.suspect || !clear || returned || met);

  // In a picture frame the hands are turned, so their labels say nothing.
  const says = pictureFrame(hands, aspect) ? 0 : agreement(pairing, state.polarity);
  const dt = Math.min(t - state.t, 100);
  const doubt = !suspect
    ? 0
    : says >= TELLING
      ? state.doubt - dt
      : says <= -TELLING
        ? state.doubt + dt
        : state.doubt - Math.sign(state.doubt) * Math.min(dt, Math.abs(state.doubt));

  const base = { ...state, t, swapped: false };
  if (doubt >= SETTLE_MS) {
    return { ...base, right: left, left: right, suspect: false, doubt: 0, sure: true, swapped: true };
  }
  if (doubt <= -SETTLE_MS) return { ...base, right, left, suspect: false, doubt: 0, sure: clear };
  return { ...base, right, left, suspect, doubt, sure: clear && doubt <= 0 };
}

/** What a state has settled, for the rules that read the hands. */
export const identityOf = (state: SidesState): HandIdentity => ({
  calibrated: state.calibrated,
  progress: state.progress,
  posing: !state.calibrated && state.held !== null,
  sure: state.sure,
  swapped: state.swapped,
});

/** The hands, each named as the calibration pose and the tracking have it. */
export const nameHands = (hands: readonly SeenHand[], { calibrated, right, left }: SidesState): readonly SeenHand[] =>
  calibrated
    ? map(
        (hand): SeenHand => ({
          ...hand,
          side: hand.landmarks === right?.landmarks ? "right" : hand.landmarks === left?.landmarks ? "left" : null,
        }),
        hands,
      )
    : hands;

/** One frame in, and which hand is which out. */
export function trackSides(
  state: SidesState,
  frame: HandsFrame,
  config: GestureConfig,
): SidesState {
  const usable = filter((h: SeenHand) => handSize(h.landmarks, frame.aspect) > 0, frame.hands);
  const hands = distinct({ ...frame, hands: usable });
  return state.calibrated
    ? follow(state, frame, hands, config)
    : calibrate(state, frame, hands, config);
}
