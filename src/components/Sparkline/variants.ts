// ============================================
// Sparkline — curried variants (Depth 1, see Sparkline.tsx).
// ============================================
import type { Component } from "solid-js";
import { type SparklineDataProps, createSparkline } from "./Sparkline";

/** An AREA strip as wide as its container and 80px tall: one series over
 *  time with a light wash under the line, no axes. The headline trend of a
 *  balance page (net worth over the pull days). */
export const AreaSparkline: Component<SparklineDataProps> = createSparkline({
  width: "fill",
  height: 80,
  area: true,
});
