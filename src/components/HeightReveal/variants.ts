// ============================================
// HeightReveal Curried Variants — Depth 1 (zero CSS)
// ============================================
import type { Component } from "solid-js";
import { createHeightReveal } from "./HeightReveal";
import type { HeightRevealDataProps } from "./HeightReveal";

/**
 * Collapsible — a HeightReveal whose children STAY MOUNTED while shut. The
 * base of the HUD's queue items, accordion sections and count groups: a
 * reply draft typed into a closed item is still there when it opens again.
 * Shut, the children are `inert`, `aria-hidden` and `visibility: hidden`
 * (flipped when the close ends and when the open starts, by the same token),
 * so keyboard focus cannot enter them. Props: `when`, `children`.
 */
export const Collapsible: Component<HeightRevealDataProps> = createHeightReveal({
  keepMounted: true,
});
