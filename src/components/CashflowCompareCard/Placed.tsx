// ============================================
// Placed — Primitive (Depth 1), internal to CashflowCompareCard.
// Tags: shows:text, does:view, data:none, role:slot
// Composes no library components.
//
// A box at a point that the data gives, in px. The caller's class says which
// point of the box is there, and what the px are measured from.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps } from "../../internal/solid-compat";

export interface PlacedProps
  extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "style"> {
  x: number;
  y: number;
  /** Absent, the box is as wide as its content. */
  width?: number;
}

export const Placed: Component<PlacedProps> = (props) => {
  const [at, rest] = splitProps(props, ["x", "y", "width"]);
  return (
    <div
      {...rest}
      style={{
        left: `${at.x}px`,
        top: `${at.y}px`,
        width: at.width === undefined ? undefined : `${at.width}px`,
      }}
    />
  );
};
