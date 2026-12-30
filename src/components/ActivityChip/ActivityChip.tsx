// ============================================
// ActivityChip — Atomic (Depth 1)
// Tags: shows:chip, shows:sparkline, shows:status, data:series, role:inline, role:header, does:view
// A bordered pill holding a short glyph and a one-stroke Sparkline: a live
// activity readout for an app header (agents, a database's events per minute).
// Owns ActivityChip.css (the pill's border is the new mark no Primitive draws).
// Composes Sparkline for the line, as GlyphFrame composes Tooltip.
//
// Three states, all data (diddit #4925, ported from diddit-ui's own
// ActivityChip.tsx, M43 and #4685):
//   active  the theme's foreground ink at full strength
//   idle    the same ink, dimmed (connected, nothing happening)
//   stale   muted grey (no heartbeat for too long)
// The line, border and glyph all ride `currentColor`, so a theme sets the ink
// once. State is never colour alone: `data-state` carries it, and the caller's
// `aria-label` (or a wrapping Tooltip) carries the words.
//
// Rest props (data-*, aria-label, event handlers) land on the root span, so a
// SUI Tooltip can wrap it as its trigger.
//
// NO curried variant: every prop is data (`glyph` / `values` / `state`), the
// same data-only exemption as TagPill and CountChip.
// ============================================
import { attrValue, splitProps } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Sparkline } from "../Sparkline";
import "./ActivityChip.css";

export type ActivityChipState = "active" | "idle" | "stale";

export interface ActivityChipProps
  extends Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Recent activity, oldest first (e.g. events per minute). Empty draws a flat line. */
  values: number[];
  /** A short mark before the line (one or two characters), hidden from speech. */
  glyph?: string;
  /** active (full ink), idle (dimmed), stale (muted grey). Default "active". */
  state?: ActivityChipState;
}

/** The sparkline's size inside the pill, in px. */
export const ACTIVITY_CHIP_SPARK = { width: 48, height: 14 } as const;

export const ActivityChip: Component<ActivityChipProps> = (props) => {
  const [local, others] = splitProps(props, ["values", "glyph", "state", "class"]);
  const state = () => local.state ?? "active";
  const values = () => (local.values.length ? local.values : [0]);
  const classes = () =>
    local.class ? `sui-activity-chip ${local.class}` : "sui-activity-chip";
  return (
    <span class={classes()} data-state={attrValue(state())} {...others}>
      <Show when={local.glyph}>
        {(g) => (
          <span class="sui-activity-chip__glyph" aria-hidden="true">
            {g()}
          </span>
        )}
      </Show>
      <Sparkline
        values={values()}
        color="currentColor"
        width={ACTIVITY_CHIP_SPARK.width}
        height={ACTIVITY_CHIP_SPARK.height}
        endDot
      />
    </span>
  );
};
