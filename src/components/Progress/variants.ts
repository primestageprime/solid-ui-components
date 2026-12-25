// ============================================
// StackedProgressBar — curried variants (Depth 1, see StackedProgressBar.tsx).
// ============================================
import type { Component } from "solid-js";
import {
  type StackedProgressBarDataProps,
  createStackedProgressBar,
} from "./StackedProgressBar";

/** A whole cut into its parts: a 16px fully-rounded bar on no track, one
 *  segment per part, width = the part's share. The headline split of a total
 *  (net worth by class). Pair it with a `Legend` — `ProportionBar` does. */
export const ProportionStrip: Component<StackedProgressBarDataProps> =
  createStackedProgressBar({
    background: "transparent",
    style: { height: "16px", "border-radius": "8px" },
  });

/** `ProportionStrip` at 10px: the split inside a card (holdings in an
 *  account, the accounts that hold one fund). */
export const ThinProportionStrip: Component<StackedProgressBarDataProps> =
  createStackedProgressBar({
    background: "transparent",
    style: { height: "10px", "border-radius": "5px" },
  });
