// How the die answers to gestures. Pure, so it can be run and read without a browser.
import type { ModeGesture } from "../../src/gestures";

export interface DieState {
  /** Degrees a second, about the screen's level axis (x: front face rolls up) and upright axis (y: front face turns right). */
  spin: { x: number; y: number };
  zoom: number;
  /** Zoom mode: the zoom and hand spacing it started from. */
  zooming: { zoom: number; span: number } | null;
}

export const STILL_DIE: DieState = { spin: { x: 0, y: 0 }, zoom: 1, zooming: null };
export const SPEED = 90;
export const MIN_ZOOM = 0.4;
export const MAX_ZOOM = 2.2;
/** Share of the way to the new zoom moved each camera frame, to steady a shaky hand. */
const EASE = 0.35;

/** The front face goes the way the hand did. */
function spinFor(gesture: ModeGesture): DieState["spin"] | null {
  if (gesture === "right fist") return { x: 0, y: 0 };
  if (gesture.endsWith("swipe left") || gesture === "head turn left") return { x: 0, y: -SPEED };
  if (gesture.endsWith("swipe right") || gesture === "head turn right") return { x: 0, y: SPEED };
  if (gesture.endsWith("swipe up") || gesture === "head up") return { x: SPEED, y: 0 };
  if (gesture.endsWith("swipe down") || gesture === "head down") return { x: -SPEED, y: 0 };
  return null;
}

/** One camera frame: the gestures it recognized, and the picture frame's span while one is up. */
export function moveDie(state: DieState, heard: readonly ModeGesture[], span: number | null): DieState {
  const spin = heard.reduce((now, gesture) => spinFor(gesture) ?? now, state.spin);
  if (span === null) return { ...state, spin, zooming: null };
  const zooming = state.zooming ?? { zoom: state.zoom, span };
  const goal = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, (zooming.zoom * span) / zooming.span));
  return { spin, zooming, zoom: state.zoom + (goal - state.zoom) * EASE };
}
