// ============================================
// TableSiftParts — Atomic (Depth 1)
// Tags: data:table, role:frame
// Owns TableSiftParts.css.
//
// A line of small controls, and the table under it. Private to
// TableSift, so the package does not export it.
// ============================================
import type { Component, JSX } from "solid-js";
import "./TableSiftParts.css";

/** `fill`: as high as its parent, and the table scrolls in it. */
export const SiftFrame: Component<{
  bar: JSX.Element;
  fill?: boolean;
  children: JSX.Element;
}> = (props) => (
  <div class="sui-table-sift" classList={{ "sui-table-sift--fill": props.fill }}>
    <div class="sui-table-sift__bar">{props.bar}</div>
    <div class="sui-table-sift__table">{props.children}</div>
  </div>
);
