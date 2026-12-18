// A line's tone as presentation attributes (`CashflowLineTone`). Pure. The
// values are theme tokens with today's defaults as fallbacks, so a theme that
// states none draws as before. Presentation attributes lose to any author
// rule, so a consumer's class still wins.
import type { CashflowLineTone } from "./types";

export interface LineStroke {
  readonly stroke: string;
  readonly "stroke-width": string;
  readonly "stroke-dasharray"?: string;
  readonly "stroke-linecap"?: "round";
}

const PRIMARY = "var(--sui-primary, var(--sui-accent, rgba(0, 168, 204, 1)))";

/** The stroke of a line in `tone`, or `fallback` (the chart's own default) with none. */
export const lineStrokeOf = (
  tone: CashflowLineTone | undefined,
  fallback: LineStroke,
): LineStroke => {
  switch (tone) {
    case "focus":
      return {
        stroke: PRIMARY,
        "stroke-width": "var(--sui-chart-focus-line, 2.6)",
        "stroke-dasharray": "var(--sui-chart-focus-dash, none)",
        "stroke-linecap": "round",
      };
    case "context":
      return {
        stroke:
          "var(--sui-outline, var(--sui-text-muted, rgba(255, 255, 255, 0.45)))",
        "stroke-width": "1.6",
        "stroke-dasharray": "var(--sui-chart-context-dash, 5 4)",
      };
    case "edge":
      return {
        stroke: `color-mix(in srgb, ${PRIMARY} 45%, transparent)`,
        "stroke-width": "1",
      };
    case "floor":
      return {
        stroke: "var(--sui-error, var(--sui-danger, rgba(230, 70, 70, 1)))",
        "stroke-width": "1.4",
        "stroke-dasharray": "1.5 3.5",
        "stroke-linecap": "round",
      };
    default:
      return fallback;
  }
};

/** A focus band's wash: the primary at a sixth. */
export const FOCUS_BAND_FILL = `color-mix(in srgb, ${PRIMARY} 16%, transparent)`;
