// ============================================
// ProportionBar — curried variants (Depth 2, see ProportionBar.tsx).
// ============================================
import type { Component } from "solid-js";
import { type ProportionBarDataProps, createProportionBar } from "./ProportionBar";

/** The headline split of a total: a 16px bar and a legend naming every part
 *  (net worth by class, an owed class as danger text). */
export const HeadlineProportionBar: Component<ProportionBarDataProps> = createProportionBar({
  thickness: "md",
});

/** The split inside a card: a 10px bar and a legend naming the largest four
 *  parts, then "+N more" (holdings in an account). */
export const CompactProportionBar: Component<ProportionBarDataProps> = createProportionBar({
  thickness: "sm",
  named: 4,
});
