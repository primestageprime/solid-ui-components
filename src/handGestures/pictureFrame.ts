import { map } from "../fn";
import type { Landmark, SeenHand } from "./types";

const WRIST = 0;
const THUMB_JOINT = 2;
const THUMB_TIP = 4;
const INDEX_BASE = 5;
const INDEX_JOINT = 6;
const INDEX_TIP = 8;
const MIDDLE_BASE = 9;

/** Thumb and forefinger of one hand must open at least this wide, in degrees. */
const MIN_CORNER = 40;
/** The two forefingers, and the two thumbs, point opposite ways within this, in degrees. */
const MAX_SKEW = 50;
/** Each thumb tip is this close to the other forefinger's tip, in hand sizes. */
const MAX_GAP = 0.8;
/** The two corners are at least this far apart, in hand sizes, so there is an opening. */
const MIN_OPENING = 0.8;
/** Looser limits once it is a picture frame, so moving the hands does not end it. */
const MAX_SKEW_GOING = 75;
const MIN_OPENING_GOING = 0.3;

type Vector = [number, number];

/**
 * Whether two hands make a picture frame: each makes an L of thumb and forefinger, and the
 * L's face each other with thumb tips meeting forefinger tips. Left/right labels are not
 * needed, so either hand may be on top and either may show its back. `going` is whether the
 * last frame was a picture frame: then the hands may move apart or together and stay one.
 */
export function pictureFrame(hands: readonly SeenHand[], aspect: number, going = false): boolean {
  if (hands.length !== 2) return false;
  const [a, b] = map((h) => h.landmarks, hands);
  const between = (p: Landmark, q: Landmark): Vector => [(q.x - p.x) * aspect, q.y - p.y];
  const distance = (p: Landmark, q: Landmark) => Math.hypot(...between(p, q));
  const angle = (u: Vector, v: Vector) => {
    const cos = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v));
    return (Math.acos(Math.min(1, Math.max(-1, cos))) * 180) / Math.PI;
  };
  const finger = (h: readonly Landmark[]) => between(h[INDEX_BASE], h[INDEX_TIP]);
  const thumb = (h: readonly Landmark[]) => between(h[THUMB_JOINT], h[THUMB_TIP]);
  const isCorner = (h: readonly Landmark[]) =>
    distance(h[WRIST], h[INDEX_TIP]) > distance(h[WRIST], h[INDEX_JOINT]) &&
    angle(finger(h), thumb(h)) > MIN_CORNER;
  const size = (distance(a[WRIST], a[MIDDLE_BASE]) + distance(b[WRIST], b[MIDDLE_BASE])) / 2;
  const skew = going ? MAX_SKEW_GOING : MAX_SKEW;
  const near = (p: Landmark, q: Landmark) => going || distance(p, q) < MAX_GAP * size;
  return (
    size > 0 &&
    isCorner(a) &&
    isCorner(b) &&
    angle(finger(a), finger(b)) > 180 - skew &&
    angle(thumb(a), thumb(b)) > 180 - skew &&
    near(a[THUMB_TIP], b[INDEX_TIP]) &&
    near(b[THUMB_TIP], a[INDEX_TIP]) &&
    distance(a[INDEX_BASE], b[INDEX_BASE]) > (going ? MIN_OPENING_GOING : MIN_OPENING) * size
  );
}

/** How far apart the two corners are, in hand sizes, so leaning toward the camera changes nothing. */
export function frameSpan(hands: readonly SeenHand[], aspect: number): number {
  const [a, b] = map((h) => h.landmarks, hands);
  const distance = (p: Landmark, q: Landmark) => Math.hypot((p.x - q.x) * aspect, p.y - q.y);
  const size = (distance(a[WRIST], a[MIDDLE_BASE]) + distance(b[WRIST], b[MIDDLE_BASE])) / 2;
  return distance(a[INDEX_BASE], b[INDEX_BASE]) / size;
}
