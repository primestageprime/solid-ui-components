// ============================================
// MatchedWidthItem — Primitive (Depth 0)
// Tags: shows:panel, does:layout, does:resize, data:scalar, role:container
// A ProportionalItem whose width matches a width measured elsewhere.
//
// `width` is DATA: a px number the caller measured (for example the width of
// a sibling chart column), or `undefined` before the measure lands. A number
// sets `width: <n>px; max-width: 100%`, so the item never grows past its
// parent. `undefined` (or 0, a measure of a hidden element) sets nothing, and
// the item keeps its natural width.
//
// The style is a computed object, not an object literal: the width is a
// runtime measure (style-rubric 'measured'), like DialScale's height.
//
// Approved by the owner, 2026-12-10.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps } from "../../internal/solid-compat";
import { mergeStyle } from "./mergeStyle";
import { ProportionalItem, type ProportionalItemProps } from "./ProportionalStack";

export interface MatchedWidthItemProps extends ProportionalItemProps {
  /** The measured width in px. `undefined` or 0 leaves the width natural. */
  width: number | undefined;
}

/** The width style for a measured px width: nothing until there is one. */
const matchedWidthStyle = (
  width: number | undefined,
): JSX.CSSProperties =>
  width === undefined || width === 0
    ? {}
    : { width: `${width}px`, "max-width": "100%" };

/** A ProportionalItem at a measured px width, capped at its parent. */
export const MatchedWidthItem: Component<MatchedWidthItemProps> = (props) => {
  const [local, others] = splitProps(props, ["width", "style"]);
  return (
    <ProportionalItem
      {...others}
      style={mergeStyle(local.style, matchedWidthStyle(local.width))}
    />
  );
};
