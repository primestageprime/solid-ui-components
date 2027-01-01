// ============================================
// Motion preference — which theme this person picked. Persisted per user in
// localStorage. Storage and matchMedia are read at call time, never at import,
// so the SSR build can load this module.
// ============================================
import { createSignal } from "solid-js";
import {
  DEFAULT_MOTION_THEME,
  effectiveMotionTheme,
  isMotionThemeName,
  MOTION_THEMES,
  type MotionTheme,
  type MotionThemeName,
} from "./themes";

interface Preference {
  user: string;
  choice?: MotionThemeName;
}

const [preference, setPreference] = createSignal<Preference>({ user: "" });

const storageKey = (user: string): string =>
  user ? `sui.motion-theme.${user}` : "sui.motion-theme";

const readStored = (user: string): MotionThemeName => {
  try {
    const stored = localStorage.getItem(storageKey(user));
    return isMotionThemeName(stored) ? stored : DEFAULT_MOTION_THEME;
  } catch {
    return DEFAULT_MOTION_THEME;
  }
};

const prefersReducedMotion = (): boolean =>
  typeof matchMedia === "function" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Name whose preference applies. Call it on sign-in; "" is the signed-out user. */
export const setMotionUser = (user: string): void => {
  setPreference({ user });
};

/** The theme this person picked (reactive). Default: subtle. */
export const motionTheme = (): MotionThemeName => {
  const { user, choice } = preference();
  return choice ?? readStored(user);
};

/** Pick a theme for the current user, and remember it. */
export const setMotionTheme = (choice: MotionThemeName): void => {
  try {
    localStorage.setItem(storageKey(preference().user), choice);
  } catch {
    /* private mode or quota: the choice still holds for this visit. */
  }
  setPreference((p) => ({ ...p, choice }));
};

/** The theme a verb plays right now: the choice, or off under reduced motion. */
export const activeMotionTheme = (): MotionTheme =>
  MOTION_THEMES[effectiveMotionTheme(motionTheme(), prefersReducedMotion())];
