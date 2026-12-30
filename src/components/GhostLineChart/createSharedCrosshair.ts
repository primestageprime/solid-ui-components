// ============================================
// createSharedCrosshair — one hovered TIME shared by several charts.
//
// The HUD shows a 5-hour chart over a weekly chart. Pointing at a time on
// either should draw the crosshair on both, and a chart whose domain does
// not contain that time draws nothing (the 5-hour chart at Monday noon).
//
// The store is a time and the id of whoever set it. Each `GhostLineChart`
// bridges this into its own `Chart` hover state (`crosshairTimeFor` says
// what it shows), so `Crosshair` and `ChartTooltip` need no change.
// ============================================
import type { Accessor } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { type TimeDomain, inDomain } from "./timeTicks";

export interface SharedCrosshair {
  /** The shared time (epoch ms), or `null` when nothing is hovered. */
  time: Accessor<number | null>;
  /** Who set the time: a chart's id, or `null` when cleared. */
  source: Accessor<string | null>;
  /** Point at `time` on behalf of `source`. */
  set: (time: number, source: string) => void;
  /** Drop the time. With `source`, only if that source holds it, so a
   *  pointer leaving one chart does not erase a key press on another. */
  clear: (source?: string) => void;
}

export function createSharedCrosshair(): SharedCrosshair {
  const [time, setTime] = createSignal<number | null>(null);
  const [source, setSource] = createSignal<string | null>(null);
  return {
    time,
    source,
    set: (t, who) => {
      setSource(who);
      setTime(t);
    },
    clear: (who) => {
      if (who !== undefined && source() !== who) return;
      setSource(null);
      setTime(null);
    },
  };
}

/** The time a chart with `domain` shows for a shared `time`: the time when
 *  it lies inside the domain, otherwise `null` (the chart is skipped). */
export const crosshairTimeFor = (
  time: number | null,
  domain: TimeDomain,
): number | null => (time != null && inDomain(time, domain) ? time : null);
