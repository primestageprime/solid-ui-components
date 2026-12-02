// ============================================
// Accordion Curried Variants — Depth 2 (zero CSS)
// Tags: shows:panel, does:collapse, does:select, data:list, role:container
// Visual config (pinBelow) is baked; sections / open / onOpen / label / children stay runtime.
// ============================================
import type { Component } from "solid-js";
import { createAccordion } from "./Accordion";
import type { AccordionDataProps } from "./Accordion";

/** Content-sized: the open section grows to its body and the headers below follow it. The HUD's week calendar. */
export const Accordion: Component<AccordionDataProps> = createAccordion({});

/**
 * Pinned: in a definite-height host the open section takes the free height,
 * the headers below it sit at the bottom and the body scrolls. The HUD's
 * queue column.
 */
export const PinnedAccordion: Component<AccordionDataProps> = createAccordion({
  pinBelow: true,
});

/**
 * The week calendar (diddit #4678, Peter's mock): pinned, with one-letter day
 * names at the large size. Lead row, pills, summary kinds and the `now` tone
 * are per-call data.
 */
export const CalendarAccordion: Component<AccordionDataProps> = createAccordion({
  pinBelow: true,
  bigNames: true,
});
