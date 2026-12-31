// lastReviewedAt: 2026-11-30
// lastReviewedBy: claude
// ============================================
// StatedHeightBox — Layout Primitive (Depth 1)
// Tags: shows:panel, does:layout, does:scroll, data:scalar, role:container
// Composes Box; shares Layout.css.
//
// A Box whose height the CALLER states (`height`: a number, in px unless
// `unit` says `rem` or `%`), with `min-height: 0` and `overflow: auto` so
// content taller than the box scrolls inside it instead of pushing the page.
// The prop is a number plus a named unit, never a raw CSS string: the prop
// rubric (`cssTypedProps`, ADR 0003) counts `height: string` as a violation
// and there is no layout exemption.
//
// `FixedHeightBox` bakes ONE height (the app chart height, 200px) and takes
// none; this is the same shape for a height the page knows and the library
// does not: a week strip at 300px, a resource band at 260px (the diddit HUD,
// #4660). It is not a curried variant because the height is per-instance
// data, so, like `IndentRail`, it ships as a small prop-bearing shell.
//
// The height is the ONLY inline style (style rubric: `measured`); the clip and
// scroll live in `.box--stated-height` in Layout.css. A caller's own `style`
// deep-merges beside it (mergeStyle), so `max-width` or `opacity` survive.
//
// Use `ViewportHeightBox` when the height is a share of the viewport, and
// `GrowFillBox` when the box should take whatever its parent has left.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps } from "../../internal/solid-compat";
import { Box, type BoxDataProps } from "./Box";
import { mergeStyle } from "./mergeStyle";
import "./Layout.css";

/** The unit `height` is read in. */
export type StatedHeightUnit = "px" | "rem" | "%";

export interface StatedHeightBoxProps extends BoxDataProps {
  /** The box's height, in `unit` (px by default). Negative or non-finite reads as 0. */
  height: number;
  /** The unit of `height`: `px` (default), `rem` or `%`. */
  unit?: StatedHeightUnit;
}

/** The CSS length the box renders: `height` in `unit` (px by default); negative or non-finite clamps to 0. */
export const statedHeight = (
  height: number,
  unit: StatedHeightUnit = "px",
): string => `${Number.isFinite(height) ? Math.max(0, height) : 0}${unit}`;

/** A Box of a stated height whose content clips and scrolls inside. */
export const StatedHeightBox: Component<StatedHeightBoxProps> = (props) => {
  const [local, others] = splitProps(props, [
    "height",
    "unit",
    "class",
    "style",
  ]);
  const className = () =>
    local.class ? `box--stated-height ${local.class}` : "box--stated-height";
  const style = (): JSX.HTMLAttributes<HTMLDivElement>["style"] =>
    mergeStyle(
      { height: statedHeight(local.height, local.unit) },
      local.style,
    );
  return <Box {...others} class={className()} style={style()} />;
};
