// ============================================
// FoldingSegmentedControl Curried Variants — Depth 2 (zero CSS)
// ============================================
import type { Component } from "solid-js";
import {
  type FoldingSegmentedControlDataProps,
  createFoldingSegmentedControl,
} from "./FoldingSegmentedControl";

/** A segmented bar that folds to a left-aligned drop-down when its row runs
 *  out of room. For a view switch that starts a page's sub-header.
 *  @deprecated Use NavTabs for pages, SegmentedControl for values. */
export const FoldingSegmentedControl: Component<FoldingSegmentedControlDataProps> =
  createFoldingSegmentedControl({});
