// ============================================
// SegmentedTabs Curried Variants — Depth 1 (zero CSS)
// Tags: shows:tabs, does:select, does:toggle, data:enum, role:header
// Visual config (size / wrap) is baked; tabs / value / onChange / label stay runtime.
// ============================================
import type { Component } from "solid-js";
import { createSegmentedTabs } from "./SegmentedTabs";
import type { SegmentedTabsDataProps } from "./SegmentedTabs";

/** Underline segmented group, wrapping arrow keys. The HUD panel-head switch. */
export const SegmentedTabs: Component<SegmentedTabsDataProps> =
  createSegmentedTabs({});

/** Compact density for a panel head beside its title. */
export const CompactSegmentedTabs: Component<SegmentedTabsDataProps> =
  createSegmentedTabs({ size: "compact" });

/** Clamping arrow keys: Left at the first tab and Right at the last do nothing. */
export const ClampedSegmentedTabs: Component<SegmentedTabsDataProps> =
  createSegmentedTabs({ wrap: false });
