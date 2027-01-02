// ============================================
// Motion themes — pure data. Every number is a time or a RATIO of something
// measured. There are no pixels here, and none in recipes.ts.
// ============================================

export type MotionThemeName = "off" | "subtle" | "whimsical";

export interface MotionTheme {
  /** An element appearing in place (create, siblings arrive). 0 = no motion. */
  enterMs: number;
  /** An element leaving (remove, delete). */
  exitMs: number;
  /** An element travelling (insert, emerge, sort, making room). */
  moveMs: number;
  /** The highlight that says content changed in place (edit). */
  editMs: number;
  /** Gap between neighbours in a cascade… */
  staggerMs: number;
  /** …which shrinks so that the last one never waits longer than this. */
  cascadeMs: number;
  /** Longest wait for the last part of something built in parts. */
  buildMs: number;
  /** Curve for everything that ends at rest. */
  arrive: string;
  /** Curve for everything that ends gone. */
  depart: string;
  /** Starting size of an appearing element, as a ratio of its own size. */
  popFrom: number;
  /** Blur it starts with (a puff), as a ratio of its own height. */
  popBlur: number;
  /** How far a deleted element sinks, as a ratio of its own height. */
  sink: number;
  /** Size a deleted element ends at, as a ratio of its own size. */
  burst: number;
  /** Blur it ends with, as a ratio of its own height. */
  burstBlur: number;
  /** Peak size of an edited element, as a ratio of its own size. */
  editPeak: number;
  /** Strength of the accent tint of a highlight, 0 to 1. */
  tint: number;
  /** How long a provenance tint takes to fade once the piece is built. */
  tintFadeMs: number;
  /** Time per letter of typed text. 0 = the text pops in. */
  typeMs: number;
  /** Longest a whole text takes to type; longer texts type faster. */
  typeCapMs: number;
}

export const MOTION_THEMES: Readonly<Record<MotionThemeName, MotionTheme>> = {
  off: {
    enterMs: 0,
    exitMs: 0,
    moveMs: 0,
    editMs: 0,
    staggerMs: 0,
    cascadeMs: 0,
    buildMs: 0,
    arrive: "linear",
    depart: "linear",
    popFrom: 1,
    popBlur: 0,
    sink: 0,
    burst: 1,
    burstBlur: 0,
    editPeak: 1,
    tint: 0,
    tintFadeMs: 0,
    typeMs: 0,
    typeCapMs: 0,
  },
  subtle: {
    enterMs: 180,
    exitMs: 180,
    moveMs: 260,
    editMs: 600,
    staggerMs: 40,
    cascadeMs: 240,
    buildMs: 1200,
    arrive: "cubic-bezier(0.2, 0.8, 0.2, 1)",
    depart: "cubic-bezier(0.4, 0, 1, 1)",
    popFrom: 0.9,
    popBlur: 0,
    sink: 0.4,
    burst: 1,
    burstBlur: 0,
    editPeak: 1,
    tint: 0.3,
    tintFadeMs: 500,
    typeMs: 22,
    typeCapMs: 4000,
  },
  whimsical: {
    enterMs: 420,
    exitMs: 360,
    moveMs: 480,
    editMs: 800,
    staggerMs: 80,
    cascadeMs: 480,
    buildMs: 2000,
    // Passes its target and settles back.
    arrive: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    // Winds up before it goes.
    depart: "cubic-bezier(0.36, 0, 0.66, -0.56)",
    popFrom: 0.5,
    popBlur: 0.25,
    sink: 0,
    burst: 1.6,
    burstBlur: 0.2,
    editPeak: 1.06,
    tint: 0.5,
    tintFadeMs: 800,
    typeMs: 32,
    typeCapMs: 5000,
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

/** The theme's accent, as see-through as `amount` says. 0 is nothing at all. */
export const accentTint = (amount: number): string =>
  `inset 0 0 0 100vmax color-mix(in srgb, var(--sui-accent) ${Math.round(amount * 100)}%, transparent)`;
