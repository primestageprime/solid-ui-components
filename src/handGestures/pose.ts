import { every, map } from "../fn";
import type { Landmark, Pose } from "./types";

const WRIST = 0;
const THUMB_TIP = 4;
const MIDDLE_BASE = 9;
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
function distance(a: Landmark, b: Landmark, aspect: number): number {
  return Math.hypot((a.x - b.x) * aspect, a.y - b.y);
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
  const size = distance(wrist, hand[MIDDLE_BASE], aspect);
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
