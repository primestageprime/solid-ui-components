import type { JSX } from "solid-js";

/**
 * The colours of a tooltip's arrow: the same tokens as the background and the
 * border of `.sui-tooltip__content` and `.sui-popover-tooltip__content`.
 *
 * Kobalte reads the content's computed colours once, when it opens, and writes
 * them on the arrow as inline `fill` and `stroke`. A theme change while the
 * tooltip is open then leaves the arrow in the old colours. A stylesheet cannot
 * override an inline style, so the tokens go in the style that Kobalte merges
 * last.
 */
export const TOOLTIP_ARROW_STYLE: JSX.CSSProperties = {
  fill: "var(--sui-bg-secondary, hsl(214, 55%, 20%))",
  stroke: "var(--sui-border, hsl(240 5% 84%))",
};
