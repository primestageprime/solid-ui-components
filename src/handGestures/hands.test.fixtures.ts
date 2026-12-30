// Synthetic hands for tests: an upright right hand, palm to the camera.
import type { HandFrame, Landmark } from "./types";

export type Shape = "open" | "point" | "pinch" | "curledPinch" | "fist" | "two" | "three";

const FINGER_X = [-0.05, 0, 0.05, 0.09];

/** `at` is where the middle finger's base sits, in unmirrored frame fractions. */
export function hand(shape: Shape, at: { x: number; y: number } = { x: 0.5, y: 0.5 }): Landmark[] {
  const points: Landmark[] = Array.from({ length: 21 }, () => ({ x: at.x, y: at.y }));
  const put = (i: number, dx: number, dy: number) => {
    points[i] = { x: at.x + dx, y: at.y + dy };
  };
  put(0, 0, 0.2);
  const straight = {
    open: [true, true, true, true],
    point: [true, false, false, false],
    pinch: [true, true, true, true],
    fist: [false, false, false, false],
    curledPinch: [false, false, false, false],
    two: [true, true, false, false],
    three: [true, true, true, false],
  }[shape];
  FINGER_X.forEach((dx, f) => {
    const base = 5 + f * 4;
    put(base, dx, 0);
    put(base + 1, dx, -0.07);
    put(base + 2, dx, straight[f] ? -0.11 : -0.03);
    put(base + 3, dx, straight[f] ? -0.15 : 0.04);
  });
  // Thumb tip: out to the side, or on the index tip.
  put(4, -0.16, 0.03);
  if (shape === "pinch") {
    put(8, -0.07, -0.08);
    put(4, -0.075, -0.07);
  }
  if (shape === "fist") put(4, -0.05, 0.04);
  // Index bent out to the thumb, the other three curled.
  if (shape === "curledPinch") {
    put(7, -0.1, -0.06);
    put(8, -0.135, -0.02);
    put(4, -0.14, -0.015);
  }
  return points;
}

/** Frames every 33 ms from `from` for `ms`, the hand moving from `at` to `to`. */
export function hold(
  shape: Shape | null,
  from: number,
  ms: number,
  at: { x: number; y: number } = { x: 0.5, y: 0.5 },
  to: { x: number; y: number } = at,
): HandFrame[] {
  const n = Math.ceil(ms / 33);
  return Array.from({ length: n }, (_, i) => {
    const k = n === 1 ? 1 : i / (n - 1);
    return {
      t: from + i * 33,
      aspect: 4 / 3,
      landmarks: shape
        ? hand(shape, { x: at.x + (to.x - at.x) * k, y: at.y + (to.y - at.y) * k })
        : null,
    };
  });
}
