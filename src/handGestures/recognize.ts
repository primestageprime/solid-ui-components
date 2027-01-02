import { every, filter, findLast } from "../fn";
import { classifyPose } from "./pose";
import type { GestureConfig, GestureEvent, HandFrame, Landmark, Pose, SwipeDirection } from "./types";

interface Sample {
  t: number;
  /** Mirrored palm position, as fractions of the frame. */
  x: number;
  y: number;
}

export interface RecognizerState {
  /** The pose being held, confirmed or not. */
  pose: Pose;
  since: number;
  lastSeen: number;
  /** Whether `pose` has been held long enough to count. */
  confirmed: boolean;
  /** 0..1 of the way to confirmed, for a progress ring. */
  progress: number;
  cursor: { x: number; y: number } | null;
  cursorT: number;
  /** Recent open-palm positions. */
  trail: readonly Sample[];
  /** A still open palm has armed a swipe. */
  armed: boolean;
  cooldownUntil: number;
}

export const INITIAL_STATE: RecognizerState = {
  pose: "none",
  since: 0,
  lastSeen: 0,
  confirmed: false,
  progress: 0,
  cursor: null,
  cursorT: 0,
  trail: [],
  armed: false,
  cooldownUntil: 0,
};

const PALM = 9;
const INDEX_TIP = 8;
/** A swipe goes mostly one way: its long axis beats its short one by this much. */
const DOMINANCE = 1.5;

const clamp = (v: number): number => Math.min(1, Math.max(0, v));

function holdFor(pose: Pose, config: GestureConfig): number {
  if (pose === "point") return config.pointHoldMs;
  if (pose === "pinch") return config.pinchHoldMs;
  if (pose === "open") return config.openHoldMs;
  if (pose === "fist") return config.fistHoldMs;
  if (pose === "two" || pose === "three") return config.fingersHoldMs;
  return 0;
}

function moveCursor(
  state: RecognizerState,
  tip: Landmark,
  t: number,
  config: GestureConfig,
): { x: number; y: number } {
  const span = 1 - 2 * config.margin;
  const x = clamp((1 - tip.x - config.margin) / span);
  const y = clamp((tip.y - config.margin) / span);
  if (!state.cursor || config.smoothingMs <= 0) return { x, y };
  const a = 1 - Math.exp(-(t - state.cursorT) / config.smoothingMs);
  return { x: state.cursor.x + (x - state.cursor.x) * a, y: state.cursor.y + (y - state.cursor.y) * a };
}

function swipeOf(trail: readonly Sample[], config: GestureConfig): SwipeDirection | null {
  const last = trail[trail.length - 1];
  for (const from of trail) {
    const dx = last.x - from.x;
    const dy = last.y - from.y;
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    if (ax >= config.swipeDistance && ax > ay * DOMINANCE) return dx < 0 ? "left" : "right";
    if (ay >= config.swipeDistance && ay > ax * DOMINANCE) return dy < 0 ? "up" : "down";
  }
  return null;
}

/** True when the palm stayed put for the whole of the last openHoldMs. */
function isStill(trail: readonly Sample[], config: GestureConfig): boolean {
  const last = trail[trail.length - 1];
  const covered = last.t - trail[0].t >= config.openHoldMs;
  if (!covered) return false;
  const recent = filter((s: Sample) => last.t - s.t <= config.openHoldMs, trail);
  return every((s) => Math.hypot(s.x - last.x, s.y - last.y) <= config.swipeStill, recent);
}

/**
 * The pose the rules act on. A fast hand blurs, and the tracker misreads it: an
 * armed palm that is on the move is still the open palm.
 */
function poseOf(state: RecognizerState, frame: HandFrame, config: GestureConfig): Pose {
  const { landmarks, aspect } = frame;
  if (!landmarks) return "none";
  const read = classifyPose(landmarks, aspect, state.pose === "pinch", config);
  const last = state.trail[state.trail.length - 1];
  if (!state.armed || !last || read === "fist") return read;
  const moved = Math.hypot(1 - landmarks[PALM].x - last.x, landmarks[PALM].y - last.y);
  return moved > config.swipeStill ? "open" : read;
}

/** One frame in, the next state and any gestures out. Pure. */
export function recognize(
  state: RecognizerState,
  frame: HandFrame,
  config: GestureConfig,
): [RecognizerState, GestureEvent[]] {
  const { t, landmarks } = frame;
  const raw = poseOf(state, frame, config);
  // Mid-swipe the tracker can lose the hand altogether, for longer than a flicker.
  const grace =
    raw === "none" && state.armed
      ? Math.max(config.graceMs, config.swipeWindowMs)
      : config.graceMs;

  if (raw !== state.pose && state.pose !== "none" && t - state.lastSeen <= grace) {
    return [state, []];
  }

  const changed = raw !== state.pose;
  // Nothing confirms in the pause after a swipe: its hold starts when the pause ends.
  const since = Math.max(changed ? t : state.since, Math.min(t, state.cooldownUntil));
  const paused = t < state.cooldownUntil && raw !== "point" && raw !== "open";
  const confirmed =
    !paused && raw !== "none" && raw !== "other" && t - since >= holdFor(raw, config);
  const newly = confirmed && (changed || !state.confirmed);
  const hold = holdFor(raw, config);
  const next: RecognizerState = {
    ...state,
    pose: raw,
    since,
    lastSeen: t,
    confirmed,
    progress: confirmed ? 1 : hold ? clamp((t - since) / hold) : 0,
    trail: raw === "open" ? state.trail : [],
    armed: raw === "open" && state.armed,
  };
  const events: GestureEvent[] = [];

  if (raw === "none") return [{ ...next, cursor: null }, events];
  if (!landmarks) return [next, events];

  if (raw === "point" && confirmed) {
    next.cursor = moveCursor(state, landmarks[INDEX_TIP], t, config);
    next.cursorT = t;
    events.push({ type: "point", t, ...next.cursor });
  }
  // The cursor stays where it was pointing, so closing the pinch cannot drag the click.
  if (raw === "pinch" && newly) {
    const at = state.cursor ?? moveCursor(state, landmarks[INDEX_TIP], t, config);
    next.cursor = at;
    next.cursorT = t;
    events.push({ type: "pinch", t, ...at });
  }
  if (newly && (raw === "fist" || raw === "two" || raw === "three")) events.push({ type: raw, t });

  if (raw === "open" && t >= state.cooldownUntil) {
    const sample = { t, x: 1 - landmarks[PALM].x, y: landmarks[PALM].y };
    const keep = Math.max(config.swipeWindowMs, config.openHoldMs);
    // Keep one sample older than the window, so a still palm can be seen to cover it.
    const old = findLast((s) => t - s.t > keep, next.trail);
    const recent = filter((s) => t - s.t <= keep, next.trail);
    next.trail = old ? [old, ...recent, sample] : [...recent, sample];
    if (next.armed) {
      const direction = swipeOf(
        filter((s) => t - s.t <= config.swipeWindowMs, next.trail),
        config,
      );
      if (direction) {
        events.push({ type: "swipe", t, direction });
        next.armed = false;
        next.trail = [];
        next.cooldownUntil = t + config.swipeCooldownMs;
      }
    } else {
      next.armed = isStill(next.trail, config);
    }
  }

  return [next, events];
}
