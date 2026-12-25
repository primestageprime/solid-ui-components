// ============================================
// FixedCard Curried Variants — Depth 2 (zero CSS)
// Tags: shows:card, shows:dialog, does:click, does:view, data:scalar, role:container
// The size is baked; title/children/detail/active/onClick stay runtime.
// ShrinkFixedCard: the `shrink` size, approved by the owner 2026-12-09.
// ============================================
import type { Component } from "solid-js";
import { createFixedCard } from "./FixedCard";
import type { FixedCardDataProps } from "./FixedCard";

/** A 320 x 240 card for a wrapping row: clips its summary, never grows, and
 *  opens the rest in a modal from a "More" button. */
export const FixedCard: Component<FixedCardDataProps> = createFixedCard({
  size: "md",
});

/** A card for a `ShrinkCardRow`: as tall as the row, and as wide as its share
 *  of the row, from 320px down to 200px. Past that floor the row scrolls
 *  sideways. It clips its summary and opens the rest in a modal, as
 *  `FixedCard` does (CapEx asset cards, owner 2026-12-09). */
export const ShrinkFixedCard: Component<FixedCardDataProps> = createFixedCard({
  size: "shrink",
});
