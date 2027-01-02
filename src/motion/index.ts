// The `motion` namespace: the only way an app animates. See README.md.
export type { Change, Target } from "./play";
export { motionTheme, setMotionTheme, setMotionUser } from "./preference";
export type { Verb } from "./recipes";
export {
  DEFAULT_MOTION_THEME,
  isMotionThemeName,
  MOTION_THEMES,
  type MotionTheme,
  type MotionThemeName,
} from "./themes";
export { type Build, derive, type Queue, queue, reformat } from "./patterns";
export { typeIn } from "./typing";
export * from "./verbs";
