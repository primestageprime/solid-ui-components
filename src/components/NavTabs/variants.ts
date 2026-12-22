// ============================================
// NavTabs Curried Variants — Depth 1 (zero CSS)
// They bake size and place only. The look is the theme's.
// ============================================
import type { Component } from "solid-js";
import { createNavTabs } from "./NavTabs";
import type { NavTabsProps } from "./types";

/** Tabs for moving around: pages to go to, or panels to switch. */
export const NavTabs: Component<NavTabsProps> = createNavTabs({});

/** NavTabs with smaller text and padding, above dense content (a metric picker's groups). */
export const CompactNavTabs: Component<NavTabsProps> = createNavTabs({
  size: "compact",
});

/** NavTabs centred in its own full width, for an app header's middle slot. */
export const CenteredNavTabs: Component<NavTabsProps> = createNavTabs({
  align: "center",
});
