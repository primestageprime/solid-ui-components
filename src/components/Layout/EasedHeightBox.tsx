// ============================================
// EasedHeightBox — Primitive (Depth 0)
// Tags: shows:panel, does:layout, does:resize, data:scalar, role:container
// Owns CSS (Layout.css). A box at a measured height that eases to its next
// height, and to its content's height when the page states none.
//
// The style is a computed object, like MatchedWidthItem's: the height is a
// runtime measure (style-rubric 'measured').
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps } from "../../internal/solid-compat";
import { type BoxDataProps, createBox } from "./Box";

export interface EasedHeightBoxProps extends Omit<BoxDataProps, "style"> {
  /** The height that the page measured, in px. Absent, the box is as tall as
   *  its content. */
  heightPx?: number;
}

const Eased = createBox({ class: "box--eased-height" });

const measuredHeightStyle = (px: number | undefined): JSX.CSSProperties =>
  px === undefined ? {} : { height: `${px}px` };

export const EasedHeightBox: Component<EasedHeightBoxProps> = (props) => {
  const [local, rest] = splitProps(props, ["heightPx"]);
  return <Eased {...rest} style={measuredHeightStyle(local.heightPx)} />;
};
