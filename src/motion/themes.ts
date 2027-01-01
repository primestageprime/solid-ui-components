// ============================================
// Motion themes — pure data. Every number is a time or a RATIO of something
// measured. There are no pixels here, and none in recipes.ts.
// ============================================

export type MotionThemeName = "off" | "subtle" | "whimsical";

export interface MotionTheme {
  /** An element appearing in place (create, insert). 0 = no motion. */
  enterMs: number;
  /** An element leaving (remove, delete). */
  exitMs: number;
  /** An element travelling (emerge, siblings arrive, sort, making room). */
  moveMs: number;
  /** The cue that content changed in place (edit). */
  editMs: number;
  /** Gap between neighbours in a cascade… */
  staggerMs: number;
  /** …which shrinks so that the last one never waits longer than this. */
  cascadeMs: number;
  /** Curve for everything that ends at rest. */
  arrive: string;
  /** Curve for everything that ends gone. */
  depart: string;
  /** Starting size of an appearing element, as a ratio of its own size. */
  popFrom: number;
  /** Peak size of an edited element, as a ratio of its own size. */
  editPeak: number;
  /** Opacity an edited element dips to. */
  editDim: number;
}

export const MOTION_THEMES: Readonly<Record<MotionThemeName, MotionTheme>> = {
  off: {
    enterMs: 0,
    exitMs: 0,
    moveMs: 0,
    editMs: 0,
    staggerMs: 0,
    cascadeMs: 0,
    arrive: "linear",
    depart: "linear",
    popFrom: 1,
    editPeak: 1,
    editDim: 1,
  },
  subtle: {
    enterMs: 180,
    exitMs: 140,
    moveMs: 260,
    editMs: 200,
    staggerMs: 30,
    cascadeMs: 240,
    arrive: "cubic-bezier(0.2, 0.8, 0.2, 1)",
    depart: "cubic-bezier(0.4, 0, 1, 1)",
    popFrom: 0.96,
    editPeak: 1,
    editDim: 0.5,
  },
  whimsical: {
    enterMs: 380,
    exitMs: 260,
    moveMs: 480,
    editMs: 420,
    staggerMs: 60,
    cascadeMs: 480,
    // Passes its target and settles back.
    arrive: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    // Winds up before it goes.
    depart: "cubic-bezier(0.36, 0, 0.66, -0.56)",
    popFrom: 0.7,
    editPeak: 1.06,
    editDim: 0.7,
  },
};

export const DEFAULT_MOTION_THEME: MotionThemeName = "subtle";

export const isMotionThemeName = (value: unknown): value is MotionThemeName =>
  typeof value === "string" && Object.hasOwn(MOTION_THEMES, value);

/** Reduced motion always wins, whatever the person picked. */
export const effectiveMotionTheme = (
  choice: MotionThemeName,
  reducedMotion: boolean,
): MotionThemeName => (reducedMotion ? "off" : choice);
