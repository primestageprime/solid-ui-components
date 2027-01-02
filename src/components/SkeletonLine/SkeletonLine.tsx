// ============================================
// SkeletonLine — Atomic (Depth 1)
// Tags: shows:placeholder, does:view, data:scalar, role:inline
// Owns SkeletonLine.css; no component imports.
//
// The bar that stands where a line of text will be while its data loads. Put it
// INSIDE the part that will hold the text (`<TextTitle><MediumSkeletonLine />
// </TextTitle>`): it takes its size from the font there, and the line keeps the
// height it has with words in it. So the swap to real text moves nothing.
//
// It takes its room at once and is unseen for the first second, then fades in.
// Data that arrives sooner never makes it flash. The wait is a CSS animation
// delay: no timer, nothing to clean up, and it runs before any script does.
//
// Not `Placeholder`: that is a labelled box for a part nobody has built yet.
// ============================================
import type { Component, JSX } from "solid-js";
import "./SkeletonLine.css";

/** Props that are visual/static overrides — locked at variant-definition time. */
export interface SkeletonLineOverrides {
  /** `fill` takes the line's whole width. The others are a stated length in
   *  the font's own size, and never wider than the line. */
  length: "fill" | "medium" | "short";
}

export const SkeletonLine: Component<SkeletonLineOverrides> = (props) => (
  <span
    class={`sui-skeleton-line sui-skeleton-line--${props.length}`}
    aria-hidden="true"
  />
);

export interface SkeletonCoverProps {
  /** A typical value, drawn as the real one will be. */
  children: JSX.Element;
  /** Where the content stands in its room, as a table column says it. */
  align?: "left" | "center" | "right";
}

/** A bar over content made from a sample. The content is unseen, and it gives
 *  the bar its width and the line its height. For a part whose height comes from
 *  what it draws: a table cell, a status pill. */
export const SkeletonCover: Component<SkeletonCoverProps> = (props) => (
  <span
    class={`sui-skeleton-cover sui-skeleton-cover--${props.align ?? "left"}`}
    aria-hidden="true"
    inert
  >
    <span class="sui-skeleton-cover__sample">{props.children}</span>
  </span>
);

export function createSkeletonLine(
  defaults: SkeletonLineOverrides,
): Component {
  return () => <SkeletonLine {...defaults} />;
}
