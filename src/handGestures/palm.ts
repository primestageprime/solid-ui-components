import { classifyPose } from "./pose";
import { DEFAULT_GESTURE_CONFIG, type HandFrame, type HandSide, type Landmark } from "./types";

const WRIST = 0;
const INDEX_BASE = 5;
const MIDDLE_BASE = 9;
const LITTLE_BASE = 17;
/** How far from straight up the hand may lean, in degrees. A fist's short palm makes its lean less exact. */
const MAX_LEAN = 40;
const MAX_FIST_LEAN = 60;

/** Degrees between the hand and straight up. */
function leanOf(hand: readonly Landmark[], aspect: number): number {
  const across = (hand[MIDDLE_BASE].x - hand[WRIST].x) * aspect;
  const up = hand[WRIST].y - hand[MIDDLE_BASE].y;
  return (Math.atan2(Math.abs(across), up) * 180) / Math.PI;
}

/**
 * Whose palm is held up to the camera: an open hand, fingers up, palm forward.
 * The back of one hand has the outline of the other's palm, so this needs
 * `frame.side` to tell them apart.
 */
export function palmHeldUp(frame: HandFrame): HandSide | null {
  const { landmarks: hand, side, aspect } = frame;
  if (!hand || !side) return null;
  if (classifyPose(hand, aspect, false, DEFAULT_GESTURE_CONFIG) !== "open") return null;
  if (leanOf(hand, aspect) > MAX_LEAN) return null;
  // Unmirrored, a right palm has its index finger to the right of its little finger.
  const facing = hand[INDEX_BASE].x > hand[LITTLE_BASE].x ? "right" : "left";
  return facing === side ? side : null;
}

/** Whose fist is held up, from either side: a closed hand with the wrist below it. */
export function fistHeldUp(frame: HandFrame): HandSide | null {
  const { landmarks: hand, side, aspect } = frame;
  if (!hand || !side) return null;
  if (classifyPose(hand, aspect, false, DEFAULT_GESTURE_CONFIG) !== "fist") return null;
  return leanOf(hand, aspect) > MAX_FIST_LEAN ? null : side;
}
