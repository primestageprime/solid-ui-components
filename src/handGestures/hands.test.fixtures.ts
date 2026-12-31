// Synthetic hands for tests: the user's left hand, upright, palm to the camera.
// The frame is not mirrored, so its thumb is on the image's left.
import type { Hand, HandFrame, HandsFrame, Landmark, SeenHand } from "./types";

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
    // An open hand is spread, so its fingertips fan out.
    put(base + 3, shape === "open" ? dx * 1.65 : dx, straight[f] ? -0.15 : 0.04);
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

/** A spread palm in a photo, as MediaPipe read it in a 4:3 frame. */
export const PHOTO_PALM: Landmark[] = (
  [
  [230, 636], [276, 586], [303, 518], [314, 453],
  [314, 397], [249, 442], [266, 374], [286, 335],
  [306, 303], [218, 434], [225, 349], [242, 295],
  [261, 250], [190, 443], [186, 362], [198, 311],
  [216, 268], [165, 466], [148, 403], [150, 359],
  [161, 318],
  ] as const
).map(([x, y]) => ({ x: x / 1000, y: y / 1000 }));

export interface Placed {
  shape: Shape;
  x: number;
  y?: number;
  /** What the detector says. Left out, it is sure and correct. */
  lean?: number;
}

/** The user's right or left hand as a detector reports it. The right is the left, mirrored. */
export function seen(side: Hand, { shape, x, y = 0.5, lean }: Placed): SeenHand {
  const left = hand(shape, { x, y });
  return side === "left"
    ? { landmarks: left, lean: lean ?? -0.9 }
    : { landmarks: left.map((p) => ({ x: 2 * x - p.x, y: p.y })), lean: lean ?? 0.9 };
}

/** What both hands do at `k`, 0 to 1 of the way through a scene. Null is out of sight. */
export type Scene = (k: number) => { right: Placed | null; left: Placed | null };

/** Plays a scene at 30 frames a second. The detector's order flips every frame. */
export function play(scene: Scene, from: number, ms: number): HandsFrame[] {
  const n = Math.ceil(ms / 33);
  return Array.from({ length: n }, (_, i) => {
    const { right, left } = scene(n === 1 ? 1 : i / (n - 1));
    const hands = [
      ...(right ? [seen("right", right)] : []),
      ...(left ? [seen("left", left)] : []),
    ];
    return { t: from + i * 33, aspect: 4 / 3, hands: i % 2 ? hands.reverse() : hands };
  });
}

/** Plays scenes one after the other: [scene, how long in ms]. */
export function playAll(...scenes: [Scene, number][]): HandsFrame[] {
  const frames: HandsFrame[] = [];
  for (const [scene, ms] of scenes) {
    frames.push(...play(scene, (frames.at(-1)?.t ?? -33) + 33, ms));
  }
  return frames;
}
