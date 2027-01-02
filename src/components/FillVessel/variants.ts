import { createFillVessel } from "./FillVessel";

/** A bucket in the theme's accent: a balance against what it can hold. */
export const AccentFillVessel = createFillVessel({
  ink: "var(--sui-accent)",
  width: 64,
  tall: 150,
});

/** The wide, squat one that the buckets are filled from. */
export const AccentFillTank = createFillVessel({
  ink: "var(--sui-accent)",
  width: 110,
  tall: 96,
});
