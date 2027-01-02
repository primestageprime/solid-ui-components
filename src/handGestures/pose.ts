import { every, map } from "../fn";
import type { Landmark, Pose } from "./types";

const WRIST = 0;
const THUMB_TIP = 4;
/** Also stands for the middle of the palm. */
export const MIDDLE_BASE = 9;
const INDEX_TIP = 8;
const INDEX_BASE = 5;
/** In a fist the index tip is this close to its own base, in hand sizes. */
const TUCKED = 0.35;
/** [tip, middle joint] of index, middle, ring, little. */
const FINGERS = [
  [INDEX_TIP, 6],
  [12, 10],
  [16, 14],
  [20, 18],
] as const;

/** A finger is straight when its tip is this much farther from the wrist than its middle joint. */
const STRAIGHT = 1.15;

/** x and y are fractions of different lengths, so x is scaled before measuring. */
export function distance(a: Landmark, b: Landmark, aspect: number): number {
  return Math.hypot((a.x - b.x) * aspect, a.y - b.y);
}

/** Wrist to the base of the middle finger: the unit that other lengths are measured in. */
export function handSize(hand: readonly Landmark[], aspect: number): number {
  return distance(hand[WRIST], hand[MIDDLE_BASE], aspect);
}

/**
 * Index to little fingertip, against the same two fingers at their base. Photos of
 * spread palms measured 1.6 to 1.7, and of a palm with the fingers together 1.05.
 */
const SPREAD = 1.3;

/** Up, open and fully spread: the hand of the calibration pose. */
export function isSpread(
  hand: readonly Landmark[],
  aspect: number,
  thresholds: { pinchEnter: number; pinchExit: number },
): boolean {
  const size = handSize(hand, aspect);
  const upright = hand[WRIST].y - hand[MIDDLE_BASE].y > size * 0.7;
  const wide =
    distance(hand[INDEX_TIP], hand[20], aspect) >
    distance(hand[INDEX_BASE], hand[17], aspect) * SPREAD;
  return upright && wide && classifyPose(hand, aspect, false, thresholds) === "open";
}

/**
 * The pose of one hand in one frame. `pinching` is whether the last pose was a
 * pinch, which widens the threshold so the pinch does not chatter.
 */
export function classifyPose(
  hand: readonly Landmark[],
  aspect: number,
  pinching: boolean,
  thresholds: { pinchEnter: number; pinchExit: number },
): Pose {
  const wrist = hand[WRIST];
  const size = handSize(hand, aspect);
  if (size === 0) return "other";
  const reach = map(
    ([tip, joint]) => distance(wrist, hand[tip], aspect) / distance(wrist, hand[joint], aspect),
    FINGERS,
  );
  // Fist before pinch: a fist also brings the thumb to the index tip. A pinch made
  // with the other fingers curled keeps the index reaching out from its base.
  const tucked = distance(hand[INDEX_BASE], hand[INDEX_TIP], aspect) / size < TUCKED;
  if (tucked && every((r) => r < 1, reach)) return "fist";
  // Fingertips past the frame edge are guesses, and a guess must not click.
  const seen = every(({ x, y }) => x >= 0 && x <= 1 && y >= 0 && y <= 1, [
    hand[THUMB_TIP],
    hand[INDEX_TIP],
  ]);
  const gap = distance(hand[THUMB_TIP], hand[INDEX_TIP], aspect) / size;
  if (seen && gap < (pinching ? thresholds.pinchExit : thresholds.pinchEnter)) return "pinch";
  const straight = map((r) => r > STRAIGHT, reach);
  if (every(Boolean, straight)) return "open";
  if (!straight[0] || straight[3]) return "other";
  if (!straight[1]) return straight[2] ? "other" : "point";
  return straight[2] ? "three" : "two";
}
