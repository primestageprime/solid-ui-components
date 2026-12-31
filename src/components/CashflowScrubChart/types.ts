// ============================================
// CashflowScrubChart — public type surface.
//
// The prop/payload vocabulary for the CashflowScrubChart domain composite,
// split out from the component module so the shapes can be read (and imported)
// without pulling in the Solid render tree. Everything here is re-exported by
// the folder barrel (`index.ts`) — these are the PUBLIC names consumers depend
// on, so their identifiers and doc comments must not drift.
//
// The vocabulary layers from the atom outward:
//
//   • CashflowCell — one day's payload (net flow + running balance, in cents).
//   • CashflowLabelZone — where a line's or a marker's label prefers to sit.
//   • CashflowSeriesFill — how to shade the variance between an overlay series
//     and a reference line (surplus green / shortfall red, split at crossings).
//   • CashflowBalanceSeries — an extra balance line overlaid on the chart, with
//     an optional `fill` band.
//   • CashflowChartMarker — one plotline marker pinned to a cell index,
//     extending ScrubChart's geometry-only `ScrubChartMarker`.
//   • CashflowScrubChartProps — the component's full call-site contract.
//
// Kept as a leaf module: it imports only the `Cell` base type from DateAxis and
// the `ScrubChartHighlight` / `ScrubChartMarker` shapes it builds on, and has
// no runtime side effects, so importing it is cheap and cycle-free.
// ============================================

import type { JSX } from "@solidjs/web";
import type { Cell } from "../DateAxis";
import type { LabelZone, LineNames } from "../Chart/labelPlacement";
import type { PlotLock } from "../Chart/plotLock";
import type { TimeDirection } from "../../internal/layout/timeDirection";
import type {
  ScrubChartContext,
  ScrubChartHighlight,
  ScrubChartMarker,
  ScrubChartProps,
} from "../ScrubChart";

/**
 * Payload shape for each day-cell. `cashflowCents` is the day's net flow
 * (negative for an expense day); `balanceCents` is the cumulative running
 * balance through that day.
 */
export type CashflowCell = Cell & {
  cashflowCents: number;
  balanceCents: number;
};

/**
 * Where a label prefers to sit. A caller cannot see the data, the container
 * width or the theme's font, so a caller cannot know what fits — this is a
 * preference, not a lock. The component walks body → right → below and takes
 * the first zone the label fits. Defaults to "auto", which starts at the top.
 *
 * Per-datum and not a curried variant: one chart's labels routinely need
 * different zones, and a variant would force them all into one.
 *
 * An alias of `Chart`'s `LabelZone` (`Chart/labelPlacement.ts`) — the ladder
 * moved there as a CORE per
 * docs/adr/0010-a-mark-is-a-core-plus-one-adapter-per-context.md. Kept as its
 * own name here so this module's public API stays byte-identical.
 */
export type CashflowLabelZone = LabelZone;

/**
 * Draws a deviation band between this series and a reference line (the primary
 * running-balance line by default), coloured by the sign of the deviation:
 * `positiveClass` where this series runs ABOVE the reference, `negativeClass`
 * where it dips below. Defaults read as a surplus/shortfall chart — green
 * where the series exceeds the reference, red where it falls short. The band
 * is split at every crossing so the colour flips exactly where the lines meet.
 */
/**
 * WHAT A LINE IS, SO THE THEME CAN DRAW IT (Material 3 Scenarios prototype,
 * 2026-12-18): with a tone a line needs no consumer class.
 * - `"focus"`: the line the reader works on: primary, the theme's focus width
 *   and dash (`--sui-chart-focus-line`, `--sui-chart-focus-dash`).
 * - `"context"`: the line it is read against (a baseline): the outline colour,
 *   thin and finely dashed (`--sui-chart-context-line`,
 *   `--sui-chart-context-dash`).
 * - `"faint"`: one of many lines behind the ones that matter: the outline
 *   colour, dashed, thin and at half strength (`--sui-chart-faint-line`).
 * - `"baseline"`: the one line that is always there to compare with: the text's
 *   colour, solid and thin. No other line has it.
 * - `"edge"`: a range edge (P10, P90): primary, thin and faint.
 * - `"floor"`: a level not to cross (a cash floor): the error colour.
 * - `"opening"`: the cash at the start: a quiet green.
 * - `"goal"`: a level to reach (a cash goal): green.
 *   These three are LEVELS: flat, 1px, with one fine dash. A level that lies on a
 *   gridline or on the x-axis shows on top of it.
 * A consumer class still wins over a tone (presentation attributes).
 */
export type CashflowLineTone =
  | "focus"
  | "context"
  | "faint"
  | "baseline"
  | "edge"
  | "floor"
  | "opening"
  | "goal";

export interface CashflowSeriesFill {
  /** Reference line the deviation is measured against. Defaults to the primary
   *  running-balance line (`cell.balanceCents`). Return `null` to break the
   *  band over a cell. */
  baseline?: (cell: CashflowCell, index: number) => number | null;
  /** CSS class for the region where the series is above the reference
   *  (positive deviation). Falls back to the default green band style. */
  positiveClass?: string;
  /** CSS class for the region where the series is below the reference
   *  (negative deviation). Falls back to the default red band style. */
  negativeClass?: string;
  /** What the band is, so the theme can draw it, in place of the default.
   *  - `"focus"`: one primary wash whatever the sign (a range band around the
   *    focused line).
   *  - `"gap"`: two lines compared. Solid green where this series is above the
   *    reference, striped red where it is below, so that the two differ without
   *    their colours too. */
  tone?: "focus" | "gap";
}

/** Days, by index from `from` to `to`, on which lines lie on each other. */
export interface CashflowSharedRun {
  readonly from: number;
  readonly to: number;
  /** The lines' label ids: `primary`, or `series:` and the series' id. */
  readonly lineIds: readonly string[];
}

/**
 * An extra balance line overlaid on the running-balance chart, in addition to
 * the primary line drawn from `cell.balanceCents`. Useful for scenario
 * forecasts, a prior period, or a second account's running balance.
 */
export interface CashflowBalanceSeries {
  /** Stable identity — used to key the rendered line. */
  id: string;
  /** Human-readable label (legend / a11y). Optional. When set, it is also
   *  DRAWN on the chart beside the series, at the zone `labelPlacement` asks
   *  for. */
  label?: string;
  /**
   * Where this series' `label` prefers to sit. Defaults to `"auto"`, which
   * walks body → right → below and takes the first zone the text fits.
   *
   * Per-series because one chart routinely needs different zones for
   * different lines: a forecast that ends at the right edge reads best in the
   * gutter, while a flat floor line has room for its caption in the plot
   * body. A curried variant would lock every line on the chart into one zone
   * and lose that. Only an EXPLICIT zone buys frame space; `"auto"` uses
   * whatever another label bought, or the label is dropped in silence.
   */
  labelPlacement?: CashflowLabelZone;
  /** CSS class added to EVERY mark this series draws, alongside that mark's
   *  base class: the polyline, and the series' own dot on the hover crosshair.
   *  Color / dash / opacity are the consumer's to define on this class. One
   *  class for every mark is what lets a consumer hide a whole series — a
   *  series hidden on its line alone kept an unexplained dot on the crosshair.
   *  A deviation band is the exception: it carries the polarity classes of
   *  `fill` instead, because its two halves mean different things. */
  class?: string;
  /** The line's tone (`CashflowLineTone`): colour, width and dash from the theme. */
  tone?: CashflowLineTone;
  /** The line's own colour (any CSS colour), such as its scenario's. It takes
   *  the place of the tone's colour, and of its `"focus"` band's. The width and
   *  the dash stay the tone's. */
  color?: string;
  /** Balance in cents for the cell at `index`, or `null` to break the line
   *  (e.g. to draw a forecast only for cells after `today`). */
  balanceCents: (cell: CashflowCell, index: number) => number | null;
  /**
   * Which side of the primary running-balance line this series paints on.
   * `"under"` (the default) is the original behaviour — the primary line wins
   * every overlap. `"over"` lifts this series above it.
   *
   * The knob exists for COINCIDENT lines: SVG has no z-index, so paint order
   * is document order, and a dashed scenario that tracks the primary line
   * exactly is covered pixel-for-pixel when drawn underneath. Over the top,
   * both read — the solid line shows through the dashes.
   *
   * Ordering is per-series precisely so one chart can hold both (a range cone
   * beneath, a comparison line above). Series keep their array order within
   * each layer, so the array is still the z-order among overlays; this only
   * picks which layer they sort into.
   */
  layer?: "under" | "over";
  /** The line this one belongs to, such as a range edge to its centre line, in
   *  the emphasis vocabulary: `primary` or `series:<id>`. While that line is
   *  emphasised, this one and its band do not step back. */
  partOf?: string;
  /** The line's colour while it is emphasised, such as a grey line's own
   *  colour. Absent, it keeps the colour it has. */
  litColor?: string;
  /** Draws an edge in the card's background colour around the line, so that it
   *  stays separate from the lines it crosses. */
  outlined?: boolean;
  /** When set, shade the variance between this series and a baseline line,
   *  green where this series is higher and red where lower. */
  fill?: CashflowSeriesFill;
}

/**
 * One plotline marker: the cell index it sits on, optionally selected.
 *
 * The geometry — `index`, `value`, `label`, `class` — comes from
 * `ScrubChartMarker`, which every ScrubChart consumer shares. What this
 * interface adds is the CASHFLOW treatment of that point: the `flag` / `rule`
 * variants, the selection state, the label zone, and the click behaviour.
 */
export interface CashflowChartMarker extends ScrubChartMarker {
  selected?: boolean;
  /**
   * Visual treatment. `"flag"` (default) is the instance marker: a dashed
   * rule dropping from a flag at the plot top to a dot on the balance line,
   * clickable via `onMarkerClick`. `"rule"` is a reference line: a full-height
   * dotted rule with its `label` always visible at the top — non-interactive
   * (no flag, no click) — for marking a date like "Today" rather than a
   * selectable instance. A rule draws a dot only when `value` names the
   * value it crosses, and that dot stays decoration: it takes no focus, no
   * pointer and no click.
   */
  variant?: "flag" | "rule";
  /** Small caption rendered at the top of a `"rule"` marker, or placed by the
   *  label ladder when `labelPlacement` names an explicit zone. */
  label?: string;
  /**
   * Where this marker's `label` prefers to sit. Defaults to `"auto"`, which
   * keeps the caption at the top of the marker's own rule — the position
   * every `"rule"` marker had before this field existed.
   *
   * Per-marker because two markers on one chart routinely need different
   * zones: a "Today" rule wants its caption at the top of the plot, while a
   * runway-floor marker sharing that top row would collide with it and belongs
   * in the gutter. A curried variant would force both into one zone. Only an
   * EXPLICIT zone buys frame space.
   */
  labelPlacement?: CashflowLabelZone;
  /**
   * The marker's y value, in cents. Both variants read it, and each reads it
   * differently.
   *
   * On a `"flag"` marker it MOVES the dot. Without it the dot lands on the
   * primary balance line (`lineCells()[index].balanceCents`), which is where
   * every marker sat before this field existed.
   *
   * On a `"rule"` marker it CREATES the dot. A rule with no value draws the
   * rule alone. With one, the rule keeps a dot at that value — the crossing
   * point of this rule and a `horizontalMarkers` line at the same value, most
   * often.
   *
   * Per-marker because one chart's markers routinely point at values off the
   * primary line — a scenario balance, a threshold, a value with no cell of
   * its own.
   *
   * This is the CASHFLOW SPELLING of `value`, inherited from
   * `ScrubChartMarker`, and it is NOT deprecated. This chart's y-domain IS
   * cents, so the two hold the identical number and no conversion happens
   * either way. `valueCents` WINS when both are set — it names its unit, and a
   * caller who spreads a generic marker and adds `valueCents` would otherwise
   * get the spread `value` in the wrong unit. Setting both is still a caller
   * mistake; dside task 45209 tracks making it unrepresentable.
   *
   * Both names stay on purpose. Every other y on this chart is cents-named —
   * `horizontalMarkers[].valueCents` is required and carries the same unit —
   * so a cashflow caller reads one vocabulary throughout. `value` exists for
   * code written against `ScrubChartMarker` that does not know it is looking
   * at money.
   */
  valueCents?: number;
  /**
   * Extra CSS class on this marker's own line and dot ONLY, alongside the
   * shared base class. Per-marker because two markers can share one base
   * class (`.sui-cashflow-scrub-chart__rule-line` for `"rule"` markers) —
   * styling one through that shared class recolours every other marker too.
   */
  class?: string;
}

/**
 * One horizontal reference line, drawn at a fixed Y value rather than pinned
 * to a cell index — a THRESHOLD AMOUNT ("you need this much in the bank"),
 * where `CashflowChartMarker` marks a threshold DATE. Spans the full plot
 * width, non-interactive (no click, no dot) — the plotline-marker counterpart
 * for "the line that matters is the value, not when it's crossed."
 */
export interface CashflowHorizontalMarker {
  /** Y value, in cents, where the line is drawn. */
  valueCents: number;
  /** Caption drawn at the line's right end, inside the plot. Optional. */
  label?: string;
  /** Extra CSS class on this line only, alongside the shared base class
   *  (`.sui-cashflow-scrub-chart__hrule-line`) — color / dash are the
   *  consumer's to define on this class. */
  class?: string;
}

export interface CashflowScrubChartProps {
  cells: CashflowCell[];
  /** Selected day index. Optional in plain (scrub=false) mode. */
  selected?: number;
  /** Scrub callback. Optional in plain (scrub=false) mode. */
  onScrub?: (index: number, cell: CashflowCell) => void;
  /**
   * Scrub layer toggle, forwarded to the inner ScrubChart. Default `true`:
   * the daily filmstrip ribbon, the window-band minimap, the pointer
   * gestures, and the selected-day rule + dot. Set `false` for the PLAIN
   * time series — the same running-balance line, overlay series, deviation
   * bands, and axes with the entire scrub layer composed off. One chart
   * codebase: Timeline composes the scrub + filmstrip on; overview pages
   * (console / configure / calibrate) render just the series.
   */
  scrub?: boolean;
  /**
   * Join a `createPlotLock()` shared with other time charts stacked on the
   * same page (LevelsTimeline), forwarded to the inner ScrubChart. The chart
   * reports its own y-label and legend insets and draws with the lock's, and
   * publishes its x ticks for the others. Optional (thorcasting #4395).
   */
  plotLock?: PlotLock;
  /** Which way time runs. Default: down on a phone, right on anything wider. */
  direction?: TimeDirection;
  /** Draw the x-axis tick labels in the accent at weight 700 — a page shows
   *  that a control (its horizon buttons) drives this axis. The y axis never
   *  changes. No motion. Default false. */
  highlightXAxis?: boolean;
  /** Draw no x-axis labels, and give the height of their row to the plot. The
   *  tick marks stay, and the ticks still reach `plotLock`, so a chart below
   *  names the months for both. Curried: `UpperFixedAxisFramedCashflowScrubChart`
   *  bakes it. Default false. */
  hideXLabels?: boolean;
  /**
   * Shaded bands over day ranges, forwarded to the inner ScrubChart. Drawn
   * beneath the balance line and every overlay series — "this stretch of the
   * timeline means something" (a funding gap, a hiring window, a quarter).
   * Default: none.
   *
   * Forwarded rather than re-declared: a band is chart chrome with no cashflow
   * vocabulary in it, so the shape stays `ScrubChartHighlight` and a caller
   * writing one for either chart writes the same object.
   */
  highlights?: ScrubChartHighlight[];
  /**
   * PLOTLINE MARKERS — vertical dashed rules dropping from a flag at the top
   * of the plot to a dot ON the running-balance line, marking the dates a
   * chosen config fires. `selected` circles that instance. Rendered in the
   * overlay layer (above the scrub gestures) so the dots are CLICKABLE:
   * `onMarkerClick` fires with the marker's cell index. Off by default.
   * A marker with `variant: "rule"` renders instead as a non-interactive
   * labelled reference rule (see `CashflowChartMarker.variant`).
   */
  markers?: CashflowChartMarker[];
  onMarkerClick?: (index: number, cell: CashflowCell) => void;
  /**
   * HORIZONTAL REFERENCE LINES — fixed-value threshold lines spanning the
   * full plot width, e.g. "you need $X in the bank." Off by default. See
   * `CashflowHorizontalMarker` for the shape; unlike `markers`, these are
   * never interactive and never move with the data.
   */
  horizontalMarkers?: CashflowHorizontalMarker[];
  /** Recenter the detail ribbon on a cell (fresh object per request) —
   *  forwarded to ScrubChart. */
  centerOn?: { index: number } | null;
  /** Date used by the inner DateAxis for the today highlight. */
  today?: Date;
  /** Chart drawing-area height in px. Default 200. With
   *  `chartHeightExpanded` set this is the COLLAPSED height.
   *
   *  `"fill"` takes the CONTAINER's height instead — forwarded to
   *  `ScrubChart.chartHeight` unchanged, and its doc is the full contract: the
   *  container must have a definite height, and `chartHeightExpanded` is
   *  ignored in that mode. Additive; the numeric path is untouched. */
  chartHeight?: ScrubChartProps<CashflowCell>["chartHeight"];
  /**
   * Height the chart grows to when the reader expands it, in px.
   *
   * THE MASTER SWITCH for the expand control. Setting it renders an expand
   * chevron in the bottom-right corner of the chart frame, opposite the y-fit
   * button, and a click moves the frame between this height and
   * `chartHeight`. Leave it unset and the chart keeps `chartHeight` and shows
   * no chevron.
   */
  chartHeightExpanded?: ScrubChartProps<CashflowCell>["chartHeightExpanded"];
  /** Does the chart show `chartHeightExpanded` right now? Controlled: omit it
   *  and ScrubChart owns the signal, starting collapsed. No effect without
   *  `chartHeightExpanded`. */
  expanded?: ScrubChartProps<CashflowCell>["expanded"];
  /** Fires when the reader clicks the expand chevron. */
  onExpandedChange?: ScrubChartProps<CashflowCell>["onExpandedChange"];
  /** Milliseconds the frame takes to reach the other height. `false` jumps to
   *  it. Default 240. No effect without `chartHeightExpanded`. */
  expandTransition?: ScrubChartProps<CashflowCell>["expandTransition"];
  /**
   * THE MASTER SWITCH for the TOP-RIGHT corner control.
   *
   * `true` renders the default button: a `minus` glyph named "Minimize
   * chart", and a click drops the whole chart to a one-line bar. An object
   * states your own glyph, name or handler — see `ScrubChartTopAction`.
   * Forwarded to ScrubChart unchanged; its doc is the full contract.
   */
  topAction?: ScrubChartProps<CashflowCell>["topAction"];
  /** Is the chart minimized right now? Controlled: omit it and ScrubChart
   *  owns the signal, starting open. No effect without `topAction`. */
  minimized?: ScrubChartProps<CashflowCell>["minimized"];
  /** Fires when the reader minimizes or restores the chart. */
  onMinimizedChange?: ScrubChartProps<CashflowCell>["onMinimizedChange"];
  /**
   * The minimized bar's content, left of the restore button.
   *
   * This chart supplies its OWN default, which ScrubChart cannot: the
   * closing balance and the date span — `"$148,204 · Sep 22 – Mar 22"`.
   * ScrubChart never reads a value, because `renderChart` is a slot, so
   * without this the bar would print the span alone. State the prop to
   * replace that line; `ctx.summary` still hands back the span.
   */
  renderMinimized?: ScrubChartProps<CashflowCell>["renderMinimized"];
  /** Width of one axis cell in px. Default 60 — matches the cashflow cell content. */
  cellWidth?: number;
  /** Extra balance lines overlaid on the chart. The y-domain widens to span
   *  their values. Drawn in array order beneath the primary running-balance
   *  line, or above it for entries with `layer: "over"`. */
  balanceSeries?: CashflowBalanceSeries[];
  /**
   * Optional fixed upper y-bound, in **cents** (same semantics as
   * `WeeklyCashflowChart.yMax`). When provided (non-null), the chart's upper
   * y-domain is pinned to this value instead of auto-deriving from the running
   * balance — "fixed-range" mode. When `null`/`undefined` (the default), the
   * upper bound is auto-derived as before (no behavior change for current
   * callers). An explicit `yMax` smaller than the actual peak balance simply
   * clips the top of the line.
   *
   * THIS PROP ALONE PICKS THE MODE. The three y-domain props resolve in one
   * order, and it is stated here so the other two can point at it rather than
   * restate it:
   *
   *   1. `yMax` set              → fixed-range. `yPadFraction` is ignored, and
   *                                `yMin` applies if it is set.
   *   2. `yMax` unset, `yPadFraction` set
   *                              → tight-domain. `yMin` is IGNORED; both
   *                                bounds come from the padded data extent.
   *   3. neither                 → auto, floored at 0 so the zero-line stays
   *                                visible.
   *
   * `chartYDomainMode` in helpers.ts is this table in code, and a test pins
   * every row of it.
   *
   * `yFitDomain` OUTRANKS the whole table. When the caller sets that callback
   * and it returns a domain, the fitted domain drives the y-axis and this
   * prop only feeds the fallback. See `yFitDomain`.
   */
  yMax?: number | null;
  /**
   * Optional fixed lower y-bound, in **cents**, mirroring `yMax`. When
   * provided (non-null), the lower bound is pinned to it instead of being
   * auto-derived from the data (the default: `min(0, …balance values)`, so
   * the zero-line stays visible but its PIXEL position drifts between
   * renders as the data's most-negative value changes — two scenarios with
   * different depths of "how bankrupt" render the zero-line at different
   * heights, which makes them uncomparable at a glance). Set this when the
   * caller wants zero pinned at a fixed position across renders instead.
   * Ignored when `yPadFraction` is set AND `yMax` is not — that is row 2 of
   * the table on `yMax`, where both bounds come from the padded extent. It is
   * NOT ignored merely because `yPadFraction` is set: a `yMax` alongside it
   * selects fixed-range mode, and `yMin` applies there. This doc claimed the
   * opposite until 2026-09-02 ("tight-domain mode wins, same as `yMax`'s own
   * interaction with it") and a consumer blocked real work on the constraint
   * it invented — `yMax`'s interaction is the reverse.
   *
   * `yFitDomain` OUTRANKS this prop as well, on the same terms it outranks
   * `yMax`. See `yFitDomain`.
   */
  yMin?: number | null;
  /**
   * Opt into a TIGHT y-domain that frames the visible line(s) instead of being
   * anchored to zero. When set (e.g. `0.1`), the domain becomes
   * `[min − pad, max + pad]` where `pad = fraction × (max − min)` over the drawn
   * balance values — so a line that lives in a narrow band (e.g. a zoomed-in
   * window of an always-positive cumulative total) fills the vertical space
   * instead of hugging the top. The zero-line is no longer forced into view.
   * Ignored when `yMax` is provided — fixed-range mode wins; see the table on
   * `yMax`. Default `undefined` = the zero-anchored behavior (no change for
   * current callers).
   */
  yPadFraction?: number;

  // ── Y-fit control (optional) ─────────────────────────────────────────
  // The seven props below are ScrubChart's own, forwarded unchanged. Each one
  // takes its type from `ScrubChartProps` through an indexed access, so the
  // wrapper cannot drift from the chart it wraps. `ScrubChartYFitPin` is not
  // in the set: it is the only y-fit prop with no cashflow reading yet, so
  // the wrapper waits for a caller that needs it.

  /**
   * Y-domain for a cell range, in **cents**. ScrubChart calls it with the
   * VISIBLE window in "visible" mode and with the WHOLE cell range in
   * "series" mode. Both ends are INCLUSIVE cell indices. Return the RAW
   * extent — ScrubChart pads it by `yFitMargin` and snaps it.
   *
   * Setting this prop also renders the fit toggle in the chart's origin
   * corner, which is how a reader switches the two modes.
   *
   * THIS PROP WINS over `yMin`, `yMax` and `yPadFraction`. Those three still
   * compute a domain, and ScrubChart uses that domain as the FALLBACK: it
   * applies whenever this callback is absent, or returns `null` for the
   * range it is asked about. A caller that sets none of the fit props keeps
   * the exact domain it had before this prop existed.
   */
  yFitDomain?: ScrubChartProps<CashflowCell>["yFitDomain"];
  /** Fraction of the fitted extent added above and below each end. Default
   *  0.08. No effect without `yFitDomain`. */
  yFitMargin?: ScrubChartProps<CashflowCell>["yFitMargin"];
  /**
   * Approximate number of y-axis ticks. The fitted domain snaps to this
   * count, so it also sets how much of the plot the snap leaves empty.
   * Default: one tick per 40px of plot height at the target chart height, so
   * the snap follows the expand chevron. Set it to hold one count at every
   * height.
   */
  yTickCount?: ScrubChartProps<CashflowCell>["yTickCount"];
  /**
   * Edges the fitted domain always includes, per y-scale mode.
   *
   * A bound only WIDENS the domain, in cents: the floor takes the lesser of
   * the fitted min and `min`, and the ceiling takes the greater of the fitted
   * max and `max`. A bound of `{ series: { min: 0 } }` therefore holds the
   * zero line on the axis while every day that dips below it stays on the
   * plot. No effect without `yFitDomain`.
   */
  yFitBounds?: ScrubChartProps<CashflowCell>["yFitBounds"];
  /** Milliseconds the fitted domain takes to reach a new target. `false`
   *  snaps to it. Default 240. No effect on the `yMin`/`yMax` domain — only
   *  the fitted domain animates. */
  yFitTransition?: ScrubChartProps<CashflowCell>["yFitTransition"];
  /** Which cell range sets the y extent. Controlled: omit it and ScrubChart
   *  owns the signal, starting at "visible". No effect without
   *  `yFitDomain`. */
  yScaleMode?: ScrubChartProps<CashflowCell>["yScaleMode"];
  /** Fires when the reader picks the other segment of the fit toggle. */
  onYScaleModeChange?: ScrubChartProps<CashflowCell>["onYScaleModeChange"];
  /** Who draws the chart's controls — see ScrubChart's `chrome`. `"frame"`:
   *  no corner switch, range editor, chevron or top action; a `ChartFrame`
   *  holds them and the domain arrives through `yMin`/`yMax`. Presentational
   *  — curried (`FramedCashflowScrubChart`), never passed at a call site. */
  chrome?: ScrubChartProps<CashflowCell>["chrome"];
  /** The y-axis policy switch (Auto | Fixed | Fit) in the origin corner.
   *  Controlled, and the master switch — see ScrubChart's `yAxisMode`. The
   *  chart only shows the mode; the caller states the domain each mode
   *  implies through `yMin`/`yMax`/`yFitDomain`. */
  yAxisMode?: ScrubChartProps<CashflowCell>["yAxisMode"];
  /** Fires when the reader picks another y-axis mode. */
  onYAxisModeChange?: ScrubChartProps<CashflowCell>["onYAxisModeChange"];
  /** Fires with the range (in CENTS) the reader applied in the inline
   *  range editor — FIXED mode only; click the y-axis to open it. The editor
   *  shows dollars. Store the range and pass it back as `yMin`/`yMax`. */
  onYRangeChange?: ScrubChartProps<CashflowCell>["onYRangeChange"];
  /**
   * Distance in px from the container's left edge to the y-axis line.
   * ScrubChart measures the widest formatted label and, with `yFitDomain`
   * set, widens that default until the toggle button fits the column.
   *
   * Forward it so a host can CORRECT that measurement. An explicit width is
   * used AS GIVEN — it aligns two charts' y-axes to one column, and a width
   * narrower than the button clips the button. Without this prop a host with
   * a clipped button has no way to give the column more room.
   */
  yAxisWidth?: ScrubChartProps<CashflowCell>["yAxisWidth"];
  /**
   * Override source for the PRIMARY running-balance LINE (and the plotline
   * markers/dots that sit on it), DECOUPLED from the ribbon. When provided, the
   * solid balance polyline, the selected/hover dots, and the marker dots read
   * their balance from these cells (indexed positionally, same geometry as
   * `cells`), while the day-cell ribbon (bars, labels, scrub, selection) keeps
   * deriving from `cells`. When omitted, everything derives from `cells`
   * (backward-compatible). Use it to show one scenario's daily ribbon beneath a
   * different scenario's balance line. Should be the same length as `cells`.
   * A `null` is a day on which the line has no balance: the line breaks there,
   * and the y-axis and every readout leave the day out.
   */
  balanceLineCells?: readonly (CashflowCell | null)[];
  /** CSS class added to the PRIMARY balance line's marks alongside each mark's
   *  base class — the polyline, and the primary dot on the hover crosshair.
   *  The counterpart of `CashflowBalanceSeries.class` for the line the chart
   *  draws itself, and it reaches the same set of marks that one does. Color /
   *  dash / opacity are the consumer's to define on this class. */
  lineClass?: string;
  /** The primary line's tone (`CashflowLineTone`), as a series' `tone`. */
  lineTone?: CashflowLineTone;
  /** The primary line's own colour, as a series' `color`. */
  lineColor?: string;
  /** The running-balance line's colour while it is emphasised, such as a grey
   *  line's own colour. Absent, it keeps the colour it has. */
  lineLitColor?: string;
  /** The running-balance line's edge, as a series' `outlined`. */
  lineOutlined?: boolean;
  /** The stretches of days on which two or more lines lie on each other. Each is
   *  drawn as one line in blocks of their colours. */
  sharedRuns?: readonly CashflowSharedRun[];
  /** A light neutral shade behind every line, from the lowest to the highest
   *  value of each day, such as the span of all the lines. `null` breaks it. */
  spreadCents?: (
    index: number,
  ) => { readonly low: number; readonly high: number } | null;
  /**
   * Label DRAWN on the chart for the PRIMARY running-balance line — the
   * counterpart of `CashflowBalanceSeries.label` for the line the chart draws
   * itself. The same ladder places it, so it sits beside the line's last
   * point, takes the line's own colour, and answers to the pointer like every
   * other label.
   *
   * Without it the primary line carries NO label. The chart then names every
   * overlay line and leaves the one line it draws itself anonymous, and a
   * pointer on any label mutes the primary line with nothing able to bring it
   * back. A caller used to buy the label by adding an invisible
   * `balanceSeries` entry that traced the same values — a carrier line drawn
   * only to hang a caption on. This prop replaces that workaround.
   */
  lineLabel?: string;
  /**
   * The line the PAGE emphasises (a legend item under the pointer): an id in
   * the label vocabulary, `primary` or `series:<id>`. While it is set, that
   * line keeps full strength and the others step back, as for a label hover.
   * null or absent: the chart's own hover decides.
   */
  emphasis?: string | null;
  /** Only a pointer on a line's NAME emphasises it. A pointer near a line in the
   *  plot then changes no line. For a chart whose reading compares every line. */
  emphasizeByNameOnly?: boolean;
  /**
   * The line the reader points at on THIS chart (its label, or the line
   * itself within a few px at the hovered day), or null when none: what a
   * page legend lights up. Only labelled lines answer.
   */
  onEmphasis?: (id: string | null) => void;
  /**
   * Where `lineLabel` prefers to sit. Defaults to `"auto"`, which walks
   * body → right → below and takes the first zone the text fits.
   *
   * Separate from the series field for the same reason it is per-series: one
   * chart's labels routinely need different zones, and the primary line's
   * caption competes with them for the same rungs. Only an EXPLICIT zone buys
   * frame space.
   */
  lineLabelPlacement?: CashflowLabelZone;
  /**
   * Accent color for the day-strip ribbon — draws a 1px border around the
   * ENTIRE ribbon element so the filmstrip reads as belonging to a specific
   * identity. When omitted, the ribbon keeps its default appearance (no
   * border).
   */
  stripAccent?: string;
  /**
   * Dash the ribbon accent border so it matches a dashed scenario line (vs a
   * solid rule). Default false (solid). No effect without `stripAccent`.
   */
  stripAccentDashed?: boolean;
  /**
   * Draw a dim horizontal gridline across the plot at every y-axis tick — the
   * same rules the low-level `Chart` kit draws through its `Grid` slot (solid
   * `--sui-border`, 1px, never dashed). Forwarded to the inner ScrubChart.
   * OPT-IN, default `false`: no existing chart gains chrome it did not ask
   * for. The rules use the SAME tick set as the y-axis labels, so a line
   * never sits where no label is, and they paint BENEATH the balance line,
   * the overlay series and the deviation bands.
   *
   * Undashed on purpose. Every short dash pattern on this chart is already
   * claimed by another line type — the zero line, the runway floor, a
   * comparison scenario, a ghost preview, a marker rule, the selected day,
   * the Today rule, the current-balance rule — so a dashed gridline would
   * read as one of them.
   */
  showGridlines?: boolean;
  /**
   * Enable the passive hover readout — a transient vertical crosshair at the
   * hovered day, a hollow dot on every line, and (with `renderHoverTooltip`)
   * a positioned tooltip card. Coexists with the persistent scrub selection.
   * Off by default.
   */
  hover?: boolean;
  /**
   * Tooltip body for the hovered day. Receives the hovered `cell` and its
   * `index`; return the rows to display. The card chrome + positioning are
   * owned by the chart. When absent, the crosshair + dots draw with no card.
   */
  renderHoverTooltip?: (cell: CashflowCell, index: number) => JSX.Element;
  /**
   * Draws the chart's reading in place of the hover rule, the hover dots and
   * the tooltip. It is drawn over the lines at all times, so it can also say
   * something when no day is hovered: read `ctx.liveHoverIndex()` for the day.
   * The layer takes no pointer. Set `hover` too, or no day is ever hovered.
   */
  renderReadout?: (
    ctx: ScrubChartContext<CashflowCell>,
    names: LineNames,
  ) => JSX.Element;
  /** Names the lines by the chart's width (`LineNames`): with leaders, alone, or
   *  not at all. It takes the place of the fallback that moves names below the
   *  plot. In the `panel` case `renderReadout` must name the lines. On a
   *  `plotLock` with shared labels the lock decides for every chart: `names`
   *  while it names the lines at the right, else `panel`. */
  namesByWidth?: boolean;
  /** Names that the right gutter keeps room for, whether or not their lines are
   *  drawn. A chart that shows and hides lines keeps its plot at one width. */
  gutterNames?: readonly string[];
}
