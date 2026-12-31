import { createFillVessel } from "./FillVessel";

/** A bucket filled in the theme's accent: a balance against what it can hold. */
export const AccentFillVessel = createFillVessel({ ink: "var(--sui-accent)" });
