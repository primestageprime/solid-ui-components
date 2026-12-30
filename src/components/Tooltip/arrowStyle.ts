import type { JSX } from "@solidjs/web";

/**
 * The colours and the border width of a tooltip's arrow. The colours are the
 * tokens of `.sui-tooltip__content` and `.sui-popover-tooltip__content`.
 *
 * Kobalte works these out from the content's computed style when it opens, and
 * writes them on the arrow as inline style. Both parts go wrong:
 * - Width: it runs `parseInt` on the border's width. On a screen with a
 *   fractional pixel density (many phones) a 1px border computes to 0.76px, so
 *   the arrow gets no border at all.
 * - Colours: a theme change while the tooltip is open leaves the old ones.
 *
 * A stylesheet cannot override an inline style, so the values go in the style
 * that Kobalte merges last. Half of the 2px stroke shows, which matches the 1px
 * border of the box.
 */
export const TOOLTIP_ARROW_STYLE: JSX.CSSProperties = {
  fill: "var(--sui-bg-secondary, hsl(214, 55%, 20%))",
  stroke: "var(--sui-border, hsl(240 5% 84%))",
  "stroke-width": "2px",
};
