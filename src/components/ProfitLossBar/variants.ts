import { createProfitLossBar } from "./ProfitLossBar";

/** ProfitLossBar — the bar at a FixedCard's inside width (288 x 158 px). */
export const ProfitLossBar = createProfitLossBar({ width: 288, height: 158 });

/** ShortProfitLossBar — the bar for a narrow column's card (340 x 112 px):
 *  wider and shorter than `ProfitLossBar`, so more cards fit in the column. */
export const ShortProfitLossBar = createProfitLossBar({
  width: 340,
  height: 112,
});
