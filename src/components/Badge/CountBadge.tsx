// lastReviewedAt: 2026-07-24
// lastReviewedBy: adlai.arnold
// ============================================
// CountBadge — Composed (Depth 2)
// Tags: shows:badge, shows:count, does:view, data:scalar, role:overlay
// Composes DigitRoller so the count ROLLS on change (counts roll by default —
// Peter, 2026-07-14). Owns CountBadge.css as a deliberate Depth-2 exception:
// the corner-pill chrome is intrinsic styling no atomic variant expresses
// (same rationale as CountChip). Single non-danger tone (#2 Rule).
// A tiny pill of a numeric count, for overlaying a trigger's corner.
// NOTE: the roll requires this instance to SURVIVE count changes — the host
// must give it a stable position/key, not remount it.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps } from "../../internal/solid-compat";
import { DigitRoller } from "../DataDisplay/DigitRoller";
import "./CountBadge.css";
import "../../internal/style/barButton.css";

export interface CountBadgeProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  count: number;
}

export const CountBadge: Component<CountBadgeProps> = (props) => {
  const [local, others] = splitProps(props, ["count", "class"]);
  const cls = () =>
    local.class ? `sui-count-badge ${local.class}` : "sui-count-badge";
  return (
    <span class={cls()} {...others}>
      <DigitRoller value={String(local.count)} />
    </span>
  );
};

/** The badge on the corner of a top bar's button, one look for the bell and for
 *  `BarCountButton`. The button's own name says the count, so the badge is
 *  hidden from a screen reader. Internal: a caller uses one of those buttons. */
export const BarCountBadge: Component<{ count: number; running?: boolean }> = (
  props,
) => (
  <CountBadge
    count={props.count}
    class={`sui-bar-badge${props.running ? " sui-bar-badge--running" : ""}`}
    aria-hidden="true"
  />
);
