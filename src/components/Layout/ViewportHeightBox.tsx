// lastReviewedAt: 2026-11-30
// lastReviewedBy: claude
// ============================================
// ViewportHeightBox — Layout Primitive (Depth 1)
// Tags: shows:panel, does:layout, does:scroll, data:scalar, role:container
// Composes Box; shares Layout.css.
//
// A Box as tall as a SHARE of the viewport: `fraction` (0-1) or `vh` (0-100),
// with `min-height: 0` and `overflow: auto` so content taller than the share
// scrolls inside it. No other Layout container states a viewport height
// (`ViewportColumn` fills a 100vh column; this one takes the share as data).
//
// The unit is NOT written inline. A Solid style object has one `height` key,
// so the vh-then-dvh pair the HUD needs (`60vh`, then `60dvh` where the unit
// is known, so a phone's collapsing browser chrome does not leave a gap)
// lives in `.box--viewport-height` in Layout.css as
// `height: calc(var(--sui-vh) * 1vh); height: calc(var(--sui-vh) * 1dvh)`.
// The box sets only `--sui-vh` inline (rubric: `cssvar`). A caller's own
// `style` deep-merges beside it (mergeStyle).
//
// Use `StatedHeightBox` for a height in px or any CSS length, `GrowFillBox`
// to take whatever the parent has left, `ViewportColumn` for a whole-screen
// flex column.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps } from "../../internal/solid-compat";
import { Box, type BoxDataProps } from "./Box";
import { mergeStyle } from "./mergeStyle";
import "./Layout.css";

export interface ViewportHeightBoxProps extends BoxDataProps {
  /** Share of the viewport height, 0-1. Ignored when `vh` is given. */
  fraction?: number;
  /** Viewport height units, 0-100. Wins over `fraction`. */
  vh?: number;
}

const clampUnits = (n: number): number =>
  Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 100;

/** The vh number the box renders: `vh` as given, else `fraction * 100`, else 100; clamped 0-100. */
export const viewportUnits = (p: {
  fraction?: number;
  vh?: number;
}): number => {
  if (p.vh !== undefined) return clampUnits(p.vh);
  if (p.fraction !== undefined)
    return clampUnits(Math.round(p.fraction * 1000) / 10);
  return 100;
};

/** A Box as tall as a share of the viewport (vh with a dvh override) whose content scrolls inside. */
export const ViewportHeightBox: Component<ViewportHeightBoxProps> = (
  props,
) => {
  const [local, others] = splitProps(props, [
    "fraction",
    "vh",
    "class",
    "style",
  ]);
  const className = () =>
    local.class ? `box--viewport-height ${local.class}` : "box--viewport-height";
  const style = (): JSX.HTMLAttributes<HTMLDivElement>["style"] =>
    mergeStyle(
      { "--sui-vh": String(viewportUnits(local)) },
      local.style,
    );
  return <Box {...others} class={className()} style={style()} />;
};
