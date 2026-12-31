/** One MediaPipe hand landmark: x and y are fractions of the frame, unmirrored. */
export interface Landmark {
  x: number;
  y: number;
}

/** One camera frame as the rules see it. */
export interface HandFrame {
  /** Milliseconds, monotonic. */
  t: number;
  /** The 21 landmarks of one hand, or null when no hand is in view. */
  landmarks: readonly Landmark[] | null;
  /** Frame width divided by height. */
  aspect: number;
}

/** The user's own right or left hand. */
export type Hand = "right" | "left";

/** One hand as the detector saw it. */
export interface SeenHand {
  landmarks: readonly Landmark[];
  /**
   * How much the detector takes it for a right hand rather than a left one, from
   * 1 to -1. 0 is no idea. Which way round the camera makes that does not matter:
   * the calibration pose learns it.
   */
  lean: number;
}

/** One camera frame with every hand in it, in no particular order. */
export interface HandsFrame {
  /** Milliseconds, monotonic. */
  t: number;
  hands: readonly SeenHand[];
  /** Frame width divided by height. */
  aspect: number;
}

export type Pose = "none" | "other" | "point" | "pinch" | "open" | "fist" | "two" | "three";

export type SwipeDirection = "left" | "right" | "up" | "down";

/** Positions are 0..1 across the reachable area, mirrored: left is the user's left. */
export type GestureEvent = (
  | { type: "point"; t: number; x: number; y: number }
  | { type: "pinch"; t: number; x: number; y: number }
  | { type: "swipe"; t: number; direction: SwipeDirection }
  | { type: "fist" | "two" | "three"; t: number }
) & {
  /** Whose gesture it is, once the calibration pose has set the hands. */
  hand?: Hand;
};

export interface GestureConfig {
  /** How long a pose must hold before it counts, per pose (ms). */
  pointHoldMs: number;
  pinchHoldMs: number;
  openHoldMs: number;
  fistHoldMs: number;
  /** For two and three fingers. */
  fingersHoldMs: number;
  /** A flicker to another pose, or a lost hand, shorter than this is ignored (ms). */
  graceMs: number;
  /** Thumb tip to index tip, in hand sizes: a pinch starts below enter and ends above exit. */
  pinchEnter: number;
  pinchExit: number;
  /** Palm travel that makes a swipe, as a fraction of the frame. */
  swipeDistance: number;
  /** The travel must happen within this window (ms). */
  swipeWindowMs: number;
  /** An open palm arms a swipe once it travels less than this within openHoldMs. */
  swipeStill: number;
  /** No new swipe can arm for this long after one (ms). */
  swipeCooldownMs: number;
  /** Cursor smoothing time constant (ms). 0 turns smoothing off. */
  smoothingMs: number;
  /** Border of the frame, as a fraction, that the cursor does not need to reach. */
  margin: number;
  /** How long both hands stay up and spread to set right and left (ms). */
  calibrateHoldMs: number;
}

export const DEFAULT_GESTURE_CONFIG: GestureConfig = {
  pointHoldMs: 120,
  pinchHoldMs: 120,
  openHoldMs: 250,
  fistHoldMs: 600,
  fingersHoldMs: 400,
  graceMs: 150,
  pinchEnter: 0.35,
  pinchExit: 0.55,
  swipeDistance: 0.22,
  swipeWindowMs: 450,
  swipeStill: 0.05,
  swipeCooldownMs: 600,
  smoothingMs: 80,
  margin: 0.18,
  calibrateHoldMs: 800,
};
