// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// ScrubChart — pure helpers + module constants (no Solid reactivity).
//
// Everything the component needs that is a plain function of its inputs lives
// here, so ScrubChart.tsx can stay focused on reactive wiring + markup:
//
//   • DEFAULT_* / DEFAULT_X_MAX_TICKS  — the fallback sizing + tick numbers a
//     prop defaults to when the consumer leaves it unset.
//   • Y_LABEL_GAP / Y_LABEL_FONT       — y-axis label-column measurement knobs.
//   • Y_LABEL_HALF_HEIGHT              — half a tick label's line box.
//   • X_LABEL_* / Y_FIT_*              — origin-corner geometry: where the x
//     tick labels centre, and how big the y-fit button is and where it hangs.
//   • yLabelFloor(...)                 — the lowest y a tick label may reach.
//   • clampLabelBaseline(y, floor)     — hold a centred tick label between the
//     frame's top edge and that floor, so nothing clips it and nothing
//     covers it.
//   • measureLabelWidth(text)          — canvas text measurement, memoising a
//     single offscreen 2D context and degrading to a per-char estimate when
//     canvas is unavailable (SSR / jsdom). The ONLY impure edge here: it reads
//     `document` and lazily caches the context in a module-local. Output is a
//     deterministic width for a given environment.
//   • defaultFormatY / defaultFormatX  — the built-in tick-label formatters.
//   • matchesCadence(date, cadence)    — does a cell's UTC start anchor a tick
//     at the given cadence (Monday / 1st / quarter-start / Jan 1)?
//   • CADENCE_LADDER                   — the week→year escalation order the
//     `"auto"` cadence walks until candidate count fits under the tick cap.
//   • minimizedSummary(cells)          — the date span the minimized bar shows
//     when the caller supplies no `renderMinimized` slot.
//   • AXIS_LAYOUT_FRAMES               — frames a scroll write on the ribbon
//     waits for the cells to lay out.
//
// Extracted verbatim from ScrubChart.tsx — no behaviour change.
// ============================================

import { formatGroupedNumber } from "../../internal/format/number";
import { clamp } from "../../internal/math/clamp";
import type { JSX } from "@solidjs/web";
import type { Cell } from "../DateAxis";
import type { ResolvedXTickCadence } from "./types";

export const DEFAULT_CHART_WIDTH = 1200;
export const DEFAULT_CHART_HEIGHT = 200;
export const DEFAULT_CELL_WIDTH = 40;
export const DEFAULT_X_AXIS_HEIGHT = 22;
/** The length of an x tick mark, and the whole x-axis row under
 *  `hideXLabels`, which draws the marks alone. */
export const X_TICK_LENGTH = 4;
// Plot pixels one y tick stands for when the caller sets no `yTickCount`.
// 40px keeps the default 200px chart at 5 ticks, and a chart expanded to
// 480px gets 12, so the gridlines keep one density at every height.
export const Y_TICK_PITCH = 40;
export const DEFAULT_X_MAX_TICKS = 12;
export const Y_LABEL_GAP = 8; // px between the longest label and the axis line
export const Y_LABEL_FONT = "10px system-ui, -apple-system, sans-serif";
// Half the height of a tick label's line box, in px. A y-tick label is
// CENTRED on its gridline (`dominant-baseline: central`), so this number is
// the distance from the gridline down to the label's bottom edge and up to
// its top edge. Keep it in step with the `font-size` of
// `.sui-scrub-chart__label` in ScrubChart.css.
export const Y_LABEL_HALF_HEIGHT = 6;

// ── Origin-corner geometry ───────────────────────────────────────────────
// The x tick labels and the y-fit button share the corner below
// `plotBottom`. These numbers place both, so one edit moves them together.

/**
 * The y tick count a plot of `plotHeight` px asks d3 for.
 *
 * ScrubChart snaps the fitted domain with `nice(tickCount)`, so the count
 * sets how much of the plot the snap can leave empty: a 200px chart with 5
 * ticks and a 480px chart with 5 ticks snap to the same domain, and the
 * taller chart spends its new pixels on the same empty axis. One tick per
 * `Y_TICK_PITCH` px keeps the snap in step with the height. The count reads
 * the TARGET height, not the tweened one, so an expand retargets the fit
 * once. The floor of 2 keeps a tick on each end of a very short plot.
 *
 * @param plotHeight `plotBottom - plotTop` at the target chart height, in px.
 * @returns The tick count. `Math.ceil` puts the 178px default plot on 5.
 */
export const defaultYTickCount = (plotHeight: number): number =>
  Math.max(2, Math.ceil(plotHeight / Y_TICK_PITCH));

/** Room one value label needs when time runs down and they stand side by side. */
export const DOWN_Y_TICK_PITCH = 52;

/** Pixel gap from `plotBottom` down to an x tick label's `y`. Keep it in step
 *  with <ScrubChartAxes>, which draws the label at that y. */
export const X_LABEL_BASELINE_GAP = 6;

/** Pixel drop from an x tick label's top edge to its `hanging` baseline. A
 *  hanging baseline hangs from the ASCENDER, not from the top of the line
 *  box, so the box starts this far above the `y` the label draws at. Measured
 *  at the 10px `font-size` of `.sui-scrub-chart__label`. */
export const X_LABEL_HANGING_RISE = 2;

/** Pixel drop from `plotBottom` to the CENTRE line of the x tick labels. */
export const X_LABEL_CENTRE_OFFSET =
  X_LABEL_BASELINE_GAP - X_LABEL_HANGING_RISE + Y_LABEL_HALF_HEIGHT;

/** Size of a CORNER button's HIT TARGET, in px. The button is square. Keep
 *  it in step with `.sui-scrub-chart__corner-btn` in ScrubChart.css. The
 *  border the button draws on hover is smaller than this: a pseudo-element
 *  carries it, so the target stays this size. Both corner controls — the
 *  y-fit button and the expand chevron — take this one size, so the pair
 *  reads as a pair. */
export const CORNER_BUTTON_SIZE = 26;

/** How far the hover border sits inside the hit target, on each side, in px.
 *  Keep it in step with the `inset` of `.sui-scrub-chart__corner-btn::after`
 *  in ScrubChart.css. The border therefore measures `CORNER_BUTTON_SIZE - 2 *
 *  CORNER_HOVER_INSET` and hugs the glyph. */
export const CORNER_HOVER_INSET = 3;

/** Gap between a corner button and the frame edge, in px. Keep it in step
 *  with the insets of `.sui-scrub-chart__corner` in ScrubChart.css. */
export const CORNER_INSET = 2;

/** The y-fit button's hit target, in px. The corner size under the name the
 *  y-fit code already uses. */
export const Y_FIT_BUTTON_SIZE = CORNER_BUTTON_SIZE;

/** The y-fit button's hover inset, in px. See `CORNER_HOVER_INSET`. */
export const Y_FIT_HOVER_INSET = CORNER_HOVER_INSET;

/** The y-fit button's gap from the frame edge, in px. See `CORNER_INSET`. */
export const Y_FIT_INSET = CORNER_INSET;

/**
 * Pixel drop from `plotBottom` to a corner button's TOP edge.
 *
 * The button centres on the x tick labels, so its top edge sits half a
 * diameter above their centre line. The number is NEGATIVE: the button is
 * taller than twice that drop, so it starts ABOVE `plotBottom`. In the origin
 * corner it then reaches into the y-axis label column, and `yLabelFloor`
 * hands it that room. Both corner controls take the same shift, so the two
 * buttons sit on one line across the frame.
 */
export const CORNER_LEVEL_OFFSET =
  X_LABEL_CENTRE_OFFSET - CORNER_BUTTON_SIZE / 2;

/** Where a bottom-row corner control hangs from. An inline `top` beats the
 *  stylesheet's `bottom` inset, so the control tracks the x-axis row instead
 *  of the frame edge, and `CORNER_LEVEL_OFFSET` centres it on the x tick
 *  labels. `undefined` leaves the stylesheet in charge. Shared by the y-fit
 *  button and the y-axis mode switch, which hang in the same corner. */
export const cornerStyle = (
  axisTop: (() => number) | undefined,
): JSX.CSSProperties | undefined =>
  axisTop === undefined
    ? undefined
    : { top: `${axisTop() + CORNER_LEVEL_OFFSET}px`, bottom: "auto" };

/** The y-fit button's level shift, in px. See `CORNER_LEVEL_OFFSET`. */
export const Y_FIT_LEVEL_OFFSET = CORNER_LEVEL_OFFSET;

/**
 * The room a CORNER control asks of the axis chrome, in px.
 *
 * ScrubChart applies the number twice. The DEFAULT y-axis column grows to it,
 * where it is exact: the button plus the one inset on the frame's left edge.
 * The x-axis row grows to it as well. The row needs less, because the level
 * shift lifts the button — it reaches `Y_FIT_BUTTON_SIZE +
 * Y_FIT_LEVEL_OFFSET + Y_FIT_INSET` below `plotBottom` — so this one number
 * covers both bounds and leaves the row a little room to spare. An explicit
 * `yAxisWidth` still wins as given.
 */
export const CORNER_FOOTPRINT = CORNER_BUTTON_SIZE + CORNER_INSET;

/** The room the y-fit control asks of the axis chrome, in px. See
 *  `CORNER_FOOTPRINT` — both corner controls ask for the same. */
export const Y_FIT_FOOTPRINT = CORNER_FOOTPRINT;

/** Extra width the y-axis column takes for the y-fit control, in px.
 *
 * The button hangs on the frame's left edge, and the frame CLIPS overflow, so
 * the button cannot move left of that edge. The column moves instead: this
 * gutter widens it, which pushes `plotLeft` and every y tick label right by
 * the same amount. The button then reads as far left of the labels, and it
 * stays whole. */
export const Y_FIT_GUTTER = 10;

/**
 * The width the y-fit control asks of the DEFAULT y-axis column, in px.
 *
 * It is the footprint plus the gutter. The column takes the gutter and the
 * x-axis ROW does not: the gutter moves the button sideways, so adding it to
 * the row would only cost the plot height. An explicit `yAxisWidth` still
 * wins as given.
 */
export const Y_FIT_COLUMN = CORNER_FOOTPRINT + Y_FIT_GUTTER;

/** The y-axis mode switch's width, in px. Three `xs` segments ("Auto",
 *  "Fixed", "Fit") at an equal share each. Stated rather than measured so
 *  the column below is a constant — keep it in step with the `width` of
 *  `.sui-scrub-chart__y-axis-mode` in ScrubChart.css (a test reads it). */
export const Y_AXIS_MODE_SWITCH_WIDTH = 84;

/**
 * The width the y-axis mode switch asks of the DEFAULT y-axis column, in px.
 *
 * The switch takes the origin corner the y-fit button took, under the same
 * three guarantees: the x-axis row is at least `CORNER_FOOTPRINT` tall (the
 * switch is shorter than the 26px button and centres in the same box), the
 * default column holds the whole switch plus the frame-edge inset, and the
 * `Y_FIT_GUTTER` keeps the y labels clear of its right edge. Wider than
 * `Y_FIT_COLUMN` because three words are wider than one glyph; an explicit
 * `yAxisWidth` still wins as given.
 */
export const Y_AXIS_MODE_COLUMN =
  CORNER_INSET + Y_AXIS_MODE_SWITCH_WIDTH + Y_FIT_GUTTER;

/**
 * The lowest pixel y a y-tick label's box may reach.
 *
 * Without the y-fit control the bound is the FRAME, not the plot: a label
 * beside the x-axis row uses the room that row gives it. With the control the
 * origin corner belongs to the button, so the bound rises to the button's top
 * edge. Only the LOWEST tick reaches this floor — it sits on `plotBottom`,
 * and a label centred there straddles the edge and loses its lower half
 * behind the button. One floor for every label therefore moves that one label
 * and no other.
 *
 * @param frameHeight The chart frame's height in px.
 * @param plotBottom The plot region's bottom edge in px.
 * @param yFitCorner Does the y-fit control hold the origin corner?
 * @returns The pixel y a label's box may reach down to.
 */
export const yLabelFloor = (
  frameHeight: number,
  plotBottom: number,
  yFitCorner: boolean,
): number => (yFitCorner ? plotBottom + Y_FIT_LEVEL_OFFSET : frameHeight);

/**
 * The baseline y a tick label draws at, held between the frame's top edge and
 * `labelFloor`.
 *
 * A y-tick label is centred on its gridline. `nice()`, and a fitted domain,
 * both put a tick EXACTLY on the domain end, so the gridline lands on
 * `plotTop` or on `plotBottom`. The label's outer half then falls outside the
 * band it may use — the reader sees the lower half of "8,000" at the top
 * edge, or the y-fit button over the "0" at the bottom. This function moves
 * such a label in by the missing half, and leaves every other label where it
 * is. The GRIDLINE and the tick stub keep `tick.y`; only the text moves.
 *
 * The TWO bounds never fight. The top bound pushes a label down to
 * `Y_LABEL_HALF_HEIGHT`, and the floor pulls one up to `labelFloor -
 * Y_LABEL_HALF_HEIGHT`. They cross only when the floor drops under one whole
 * label height, and the function then centres the label in the band it has.
 *
 * @param y The pixel y of the tick the label names.
 * @param labelFloor The lowest y the label's box may reach — see
 *   `yLabelFloor`.
 * @returns The pixel y to draw the label at.
 */
export const clampLabelBaseline = (y: number, labelFloor: number): number =>
  labelFloor <= Y_LABEL_HALF_HEIGHT * 2
    ? labelFloor / 2
    : clamp(y, Y_LABEL_HALF_HEIGHT, labelFloor - Y_LABEL_HALF_HEIGHT);

// Reuse a single offscreen 2D context for label-width measurement. Falls
// back to a per-character estimate when canvas is unavailable (SSR / test
// stubs).
let _measureCtx: CanvasRenderingContext2D | null | undefined;
export const measureLabelWidth = (text: string): number => {
  if (_measureCtx === undefined) {
    _measureCtx = null;
    if (typeof document !== "undefined") {
      try {
        const c = document.createElement("canvas");
        const ctx = c.getContext("2d");
        if (ctx) {
          ctx.font = Y_LABEL_FONT;
          _measureCtx = ctx;
        }
      } catch {
        // jsdom etc. — canvas unavailable; fall through to the estimate.
      }
    }
  }
  if (_measureCtx) {
    const w = _measureCtx.measureText(text).width;
    if (w > 0) return w;
  }
  return text.length * 6.5; // sans-serif-ish digit estimate
};

export const defaultFormatY = (v: number): string => formatGroupedNumber(v);

// Per-cadence default labels chosen to stay short enough to fit on a
// ~60-100px tick column without clipping.
export const defaultFormatX = <C extends Cell>(
  c: C,
  cadence: ResolvedXTickCadence,
): string => {
  const start = c.start;
  const yearStr = String(start.getUTCFullYear());
  const yyShort = yearStr.slice(-2);
  if (cadence === "year") return String(start.getUTCFullYear());
  if (cadence === "quarter") {
    const q = Math.floor(start.getUTCMonth() / 3) + 1;
    return `Q${q} '${yyShort}`;
  }
  if (cadence === "month") {
    const mon = start.toLocaleDateString("en-US", {
      month: "short",
      timeZone: "UTC",
    });
    // January gets the year so the reader can pin down which year we're in
    // when the axis spans multiple years.
    return start.getUTCMonth() === 0 ? `${mon} '${yyShort}` : mon;
  }
  // week
  return start.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
};

export const matchesCadence = (
  d: Date,
  cadence: ResolvedXTickCadence,
): boolean => {
  if (cadence === "week") return d.getUTCDay() === 1; // Monday
  const dom1 = d.getUTCDate() === 1;
  if (cadence === "month") return dom1;
  if (cadence === "quarter") return dom1 && d.getUTCMonth() % 3 === 0;
  return dom1 && d.getUTCMonth() === 0; // year
};

export const CADENCE_LADDER: ResolvedXTickCadence[] = [
  "week",
  "month",
  "quarter",
  "year",
];

// ── The detail ribbon's layout wait ──────────────────────────────────────

/**
 * Frames a scroll write on the ribbon waits for the cells to lay out.
 *
 * A freshly mounted scroll container is not scrollable until its children
 * have laid out: `scrollWidth` equals `clientWidth`, so a write clamps to 0
 * and is lost. ScrubChart retries across this many animation frames before it
 * gives up. Both writers take the number — the `centerOn` recenter, and the
 * offset a restore puts back after the bar unmounted the ribbon.
 */
export const AXIS_LAYOUT_FRAMES = 12;

// ── The minimized bar's default summary ──────────────────────────────────

/** One cell's start, as `"Sep 22"` — the same short form `defaultFormatX`
 *  gives a week tick, so the bar and the x-axis read alike. */
const shortDate = (d: Date): string =>
  d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

/** The two-digit year, as `"'26"`. Matches `defaultFormatX`. */
const shortYear = (d: Date): string => {
  const yearStr = String(d.getUTCFullYear());
  return `'${yearStr.slice(-2)}`;
};

/**
 * The line the minimized bar shows when the caller passes no
 * `renderMinimized` slot: the cell range's date span.
 *
 * It is the ONLY summary ScrubChart can derive. `renderChart` is a slot, so
 * the component never sees a value — it sees dates. A caller that owns the
 * data states its own line and prints this one beside it.
 *
 * The year appears only when the two ends fall in DIFFERENT years. A span
 * inside one year needs no year to be unambiguous, and the bar is one line.
 *
 * @param cells The whole cell range, in order.
 * @returns The span, or `""` when there are no cells.
 */
export const minimizedSummary = <C extends Cell>(cells: C[]): string => {
  const first = cells[0];
  const last = cells[cells.length - 1];
  if (!first || !last) return "";
  const sameYear = first.start.getUTCFullYear() === last.start.getUTCFullYear();
  const from = shortDate(first.start);
  const to = shortDate(last.start);
  if (sameYear) return from === to ? from : `${from} – ${to}`;
  return `${from} ${shortYear(first.start)} – ${to} ${shortYear(last.start)}`;
};
