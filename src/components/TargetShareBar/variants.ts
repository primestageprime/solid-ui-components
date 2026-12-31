import { createTargetShareBar } from "./TargetShareBar";

/** The share filled in the theme's accent, with the target marked in its text ink. */
export const AccentTargetShareBar = createTargetShareBar({
  ink: "var(--sui-accent)",
});
