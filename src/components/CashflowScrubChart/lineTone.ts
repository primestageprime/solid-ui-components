// A line's tone as presentation attributes (`CashflowLineTone`). Pure. The
// values are theme tokens with today's defaults as fallbacks, so a theme that
// states none draws as before. Presentation attributes lose to any author
// rule, so a consumer's class still wins.
import type { CashflowLineTone, CashflowSeriesFill } from "./types";

export interface LineStroke {
  readonly stroke: string;
  readonly "stroke-width": string;
  readonly "stroke-dasharray"?: string;
  readonly "stroke-linecap"?: "round";
  readonly "stroke-opacity"?: string;
}

const PRIMARY = "var(--sui-primary, var(--sui-accent, rgba(0, 168, 204, 1)))";

const POSITIVE = "var(--sui-cashflow-positive, var(--sui-success, rgba(0, 200, 120, 1)))";

const OUTLINE =
  "var(--sui-outline, var(--sui-text-muted, rgba(255, 255, 255, 0.45)))";

/** Every level has one weight and one dash. Its colour and its name say which
 *  level it is. */
const LEVEL = { "stroke-width": "1", "stroke-dasharray": "4 3" } as const;

/** Whether a line is a level: flat, and read against the axis. */
export const isLevelTone = (tone: CashflowLineTone | undefined): boolean => {
  switch (tone) {
    case "floor":
    case "opening":
    case "goal":
      return true;
    case "focus":
    case "context":
    case "faint":
    case "baseline":
    case "edge":
    case undefined:
      return false;
  }
};

const looksIn = (tone: CashflowLineTone, primary: string): LineStroke => {
  switch (tone) {
    case "focus":
      return {
        stroke: primary,
        "stroke-width": "var(--sui-chart-focus-line, 2.6)",
        "stroke-dasharray": "var(--sui-chart-focus-dash, none)",
        "stroke-linecap": "round",
      };
    case "context":
      return {
        stroke: OUTLINE,
        "stroke-width": "var(--sui-chart-context-line, 1.25px)",
        "stroke-dasharray": "var(--sui-chart-context-dash, 3 2)",
      };
    case "faint":
      return {
        stroke: OUTLINE,
        "stroke-width": "var(--sui-chart-faint-line, 1px)",
        "stroke-opacity": "0.5",
        "stroke-dasharray": "3 2",
      };
    case "baseline":
      return {
        stroke: "var(--sui-text-primary, rgba(255, 255, 255, 0.92))",
        "stroke-width": "1.25px",
        "stroke-opacity": "0.75",
      };
    case "edge":
      return {
        stroke: `color-mix(in srgb, ${primary} var(--sui-chart-edge-share, 45%), transparent)`,
        "stroke-width": "1",
      };
    case "floor":
      return {
        stroke: "var(--sui-error, var(--sui-danger, rgba(230, 70, 70, 1)))",
        ...LEVEL,
      };
    case "opening":
      return {
        stroke: `color-mix(in srgb, ${POSITIVE} 55%, var(--sui-text-muted, rgba(255, 255, 255, 0.45)))`,
        ...LEVEL,
      };
    case "goal":
      return {
        stroke: POSITIVE,
        ...LEVEL,
      };
  }
};

/** The stroke of a line in `tone`. A line with its own `color` takes that in
 *  place of the tone's, and keeps the tone's width and dash. */
export const toneStrokeOf = (
  tone: CashflowLineTone,
  color?: string,
): LineStroke => {
  const look = looksIn(tone, color ?? PRIMARY);
  // An edge is a fainter mix of its line's colour, which `looksIn` makes.
  return color === undefined || tone === "edge"
    ? look
    : { ...look, stroke: color };
};

/** The stroke of a line in `tone`, or `fallback` (the chart's own default) with none. */
export const lineStrokeOf = (
  tone: CashflowLineTone | undefined,
  fallback: LineStroke,
  color?: string,
): LineStroke =>
  tone === undefined
    ? { ...fallback, stroke: color ?? fallback.stroke }
    : toneStrokeOf(tone, color);

/** A focus band's wash: its line's colour, else the primary, at a sixth. */
const focusBandFill = (color: string = PRIMARY): string =>
  `color-mix(in srgb, ${color} 16%, transparent)`;

/** The shade of a day's spread: neutral, so that it does not read as a range
 *  band, which takes its line's colour. */
export const SPREAD_FILL =
  "color-mix(in srgb, var(--sui-text-secondary, rgba(255, 255, 255, 0.7)) 12%, transparent)";

/** A gap's two fills: solid where the series is above, and stripes in the given
 *  colour (`HatchPattern`) where it is below. */
export const GAP_ABOVE_FILL =
  "color-mix(in srgb, var(--sui-success, rgba(0, 200, 120, 1)) 24%, transparent)";
export const GAP_BELOW_COLOR =
  "var(--sui-error, var(--sui-danger, rgba(230, 70, 70, 1)))";

/** The two fills of a band: its tone's, or the chart's green and red wash. */
export const bandFillsOf = (
  tone: CashflowSeriesFill["tone"],
  hatchId: string,
  color?: string,
): { readonly positive: string; readonly negative: string } => {
  switch (tone) {
    case "focus":
      return { positive: focusBandFill(color), negative: focusBandFill(color) };
    case "gap":
      return { positive: GAP_ABOVE_FILL, negative: `url(#${hatchId})` };
    default:
      return {
        positive: "var(--sui-cashflow-band-positive, rgba(0, 200, 120, 0.18))",
        negative: "var(--sui-cashflow-band-negative, rgba(230, 70, 70, 0.18))",
      };
  }
};
