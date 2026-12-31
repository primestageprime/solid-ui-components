// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// ScrubChart — public type surface.
//
// Extracted verbatim from ScrubChart.tsx so the component module can stay
// focused on rendering + wiring. These are the names the folder's barrel
// (index.ts) re-exports, so they MUST keep their exact identifiers and shapes:
//
//   • ScrubChartXTickCadence  — the cadence enum a consumer asks for.
//   • ScrubChartHighlight     — one shaded band spanning a cell range.
//   • ScrubChartMarker        — one point marker, in cell index + y value.
//   • ScrubChartClip          — the clip refs the context hands out.
//   • ResolvedXTickCadence    — the cadence actually chosen (never auto/none).
//   • ScrubChartContext<C>    — the render-slot context handed to renderChart.
//   • ScrubChartProps<C>      — the full prop surface of <ScrubChart>.
//   • ScrubChartOverrides<C>  — the sizing knobs createScrubChart bakes in.
//   • ScrubChartDataProps<C>  — the props a curried variant still exposes.
//
// Pure types only — no runtime values live here. The geometry helpers and
// default formatters live in helpers.ts; the component + factory in
// ScrubChart.tsx.
// ============================================

import type { JSX } from "@solidjs/web";
import type { Cell, DateAxisCellContext } from "../DateAxis";
import type { IconName } from "../Icon";
import type { PlotLock } from "../Chart/plotLock";
import type { TimeDirection } from "../../internal/layout/timeDirection";
import type {
  ScrubChartYFitBound,
  ScrubChartYFitPin,
  ScrubChartYScaleMode,
} from "./yScaleMode";

export type {
  ScrubChartYFitBound,
  ScrubChartYFitPin,
  ScrubChartYScaleMode,
} from "./yScaleMode";

/** Cadence at which to emit x-axis ticks. Cells whose `start` matches the
 *  cadence's anchor get a labelled tick. `"auto"` picks the finest cadence
 *  whose candidate count fits under `xMaxTicks` — week → month → quarter →
 *  year, falling back to a strided coarsest cadence for very long ranges. */
export type ScrubChartXTickCadence =
  | "none"
  | "auto"
  | "week"
  | "month"
  | "quarter"
  | "year";

/** Resolved cadence — never `"auto"` or `"none"`, just the unit actually used. */
export type ResolvedXTickCadence = "week" | "month" | "quarter" | "year";

/**
 * One HIGHLIGHT BAND: a shaded rect spanning the cells from `from` to `to`,
 * drawn beneath the series so the data still reads over it — "this stretch of
 * the x-axis means something" (a funding gap, a forecast horizon, a quarter).
 *
 * The range is stated in CELL INDICES, not pixels or dates, because a caller
 * already picks its cells and the chart already owns the index → pixel map.
 * Both ends are INCLUSIVE and cover the FULL cell, so a one-cell band is
 * `{ from: i, to: i }` and it spans that cell's whole width — the same
 * convention the window band follows. ScrubChart clamps both ends to the cell
 * range and swaps them when `from > to`, so a band computed from live data
 * cannot draw outside the plot.
 *
 * Vertical extent is the whole plot; there is no y range. A band bounded in y
 * is a different shape — see `CashflowBalanceSeries.fill` for that one.
 */
export interface ScrubChartHighlight {
  /** First cell index inside the band (inclusive). */
  from: number;
  /** Last cell index inside the band (inclusive). */
  to: number;
  /** Extra CSS class on this band's rect ONLY, alongside the shared base class
   *  (`.sui-scrub-chart__highlight`) — fill and opacity are the consumer's to
   *  define on this class. Per-band because two bands on one chart routinely
   *  carry different meanings, and styling one through the shared base class
   *  recolours every other band too. */
  class?: string;
}

/**
 * One POINT MARKER: a cell index paired with a y value, so a chart can put a
 * mark exactly where a caller means — "this date, at this amount".
 *
 * GEOMETRY ONLY. The shape carries where the mark goes and what it is called;
 * it carries no variant, no selection state and no interactivity. A consumer
 * that needs those extends this interface and adds them, which is what
 * `CashflowChartMarker` does — the base stays the part every chart shares.
 *
 * `index` is a CELL INDEX, matching `ScrubChartHighlight`, because a caller
 * already picks its cells and the chart already owns the index → pixel map.
 * `value` is in Y-DOMAIN UNITS — the domain `yDomain` states and
 * `ScrubChartContext.yToPlot` consumes — so the name says nothing about the
 * unit that domain happens to use. A cents chart passes cents, a percent
 * chart passes percent, and neither needs a conversion.
 */
export interface ScrubChartMarker {
  /** Cell index the marker sits on. */
  index: number;
  /** Y position in y-domain units. Optional: a marker with no value leaves
   *  the y placement to the consumer (e.g. "sit on the series line"). */
  value?: number;
  /** Caption for this marker. Placement is the consumer's to decide. */
  label?: string;
  /** Extra CSS class on this marker's own marks ONLY, alongside whatever base
   *  class the consumer draws with. Per-marker because two markers routinely
   *  share one base class, and styling one through that class restyles every
   *  other marker too. */
  class?: string;
}

/** Context passed to the consumer's `renderChart`. */
export interface ScrubChartContext<C extends Cell> {
  /** Centre x in chart pixels for the cell at `index`. Linear, offset by `plotLeft`. */
  cellToX(index: number): number;
  /** [leftX, rightX] in chart pixels for the cell at `index`, offset by `plotLeft`. */
  cellBounds(index: number): [number, number];
  /** Width of one cell in chart pixels (`plotWidth / cells.length`). */
  dayPitch: number;
  /** Selected cell's index. */
  selected: number;
  /** Full cell array, for iteration + payload access. */
  cells: C[];
  /** [firstIndex, lastIndex] of cells currently visible in the axis viewport. */
  windowCells: [number, number];
  /** [leftX, rightX] in chart pixels covering the visible-window cells, offset by `plotLeft`. */
  windowBounds: [number, number];
  /** Full chart frame width in px (includes y-axis margin). */
  width: number;
  /** Full chart frame height in px (includes x-axis margin). */
  height: number;
  /** Inner plot region — area where the chart series should be drawn. */
  plotLeft: number;
  plotTop: number;
  plotRight: number;
  plotBottom: number;
  plotWidth: number;
  plotHeight: number;
  /** Maps a y-domain value to a pixel y inside the plot region. Present
   *  only when `yDomain` was supplied. */
  yToPlot: ((value: number) => number) | null;
  /** The hovered cell index, or `null` when not hovering. Populated only in
   *  the `renderHoverOverlay` slot (it is `null` in `renderChart` /
   *  `renderChartOverlay` so those don't re-run on every pointer move). */
  hoverIndex: number | null;
  /**
   * Fine-grained read of the live hover state, present in all three render
   * slots (`renderChart`, `renderChartOverlay`, `renderHoverOverlay`) — unlike
   * `hoverIndex` above, this field is the SAME accessor in every slot, so a
   * consumer can read it from `renderChart` or `renderChartOverlay` too.
   *
   * Call it inside your OWN `createMemo` or effect to subscribe only there —
   * `ctx` itself is a plain snapshot object, not reactive, so reading this
   * field is the only way a slot that isn't `renderHoverOverlay` learns about
   * pointer movement without ScrubChart re-invoking the whole slot.
   */
  liveHoverIndex: () => number | null;
  /** The pointer's y over the frame (px from its top) while it hovers, else
   *  null: with `yToPlot`, which line the pointer is on. Same accessor in
   *  every slot, like `liveHoverIndex`. */
  liveHoverY: () => number | null;
  /** The cell to read out: the one under this chart's pointer, else the day that
   *  another chart on the plot lock hovers, else null. Same accessor in every
   *  slot, like `liveHoverIndex`. */
  liveReadoutIndex: () => number | null;
  /**
   * Clip references ScrubChart owns, so a consumer never hand-rolls one.
   *
   * `plotPathUrl` is a ready-to-use `url(#id)` for a `<clipPath>` ScrubChart
   * renders itself. Put it on a `<g clip-path={ctx.clip.plotPathUrl}>` inside
   * the consumer's own `<svg>` and the group clips to the plot rect —
   * `plotLeft`/`plotTop` to `plotRight`/`plotBottom`, with no vertical
   * inflation, so a series that exceeds the domain clips hard at the plot top
   * instead of painting over the axis labels.
   *
   * The rect uses `clipPathUnits="userSpaceOnUse"`, and the coordinates above
   * are ABSOLUTE chart pixels, so the referencing `<svg>` must share the
   * chart's user space — `viewBox="0 0 {ctx.width} {ctx.height}"`, the same
   * frame every ScrubChart consumer already draws in.
   *
   * A plain string, not an accessor, like every other member of this context.
   * The id is per-instance, so two charts on one page never share a rect.
   */
  clip: ScrubChartClip;
  /** Which way time runs. "down": every number here is still in the drawing's
   *  own units (x along time, y along the values) and the frame turns its svg
   *  layers a quarter turn, so on screen x = `height - y` and y = `x`. HTML
   *  placed by these numbers has to swap them itself. */
  direction?: TimeDirection;
}

/** Clip references ScrubChart renders and hands to `renderChart`. */
export interface ScrubChartClip {
  /** `url(#id)` for the plot-rect `<clipPath>`. Feed it to `clip-path`. */
  plotPathUrl: string;
}

/**
 * The TOP-RIGHT corner control's settings.
 *
 * The button is the third of the frame's corner controls, and the only one a
 * caller re-aims. The y-fit button picks a y extent and the expand chevron
 * picks a height; both do ONE thing, so both are named for it. This one
 * carries whatever the page needs, so the name states its CORNER instead —
 * the prop is `topAction` and the CSS hook is
 * `.sui-scrub-chart__top-action`.
 *
 * Every field is optional, so `topAction={{}}` and `topAction` alone ask for
 * the same default button.
 */
export interface ScrubChartTopAction {
  /** The glyph the button shows. Default `"minus"` — the one-line bar a
   *  click leaves behind. */
  icon?: IconName;
  /** The button's name. It is both the tooltip and the `aria-label`.
   *  Default "Minimize chart". */
  label?: string;
  /**
   * What a click does.
   *
   * Omit it and the chart MINIMIZES itself: the frame and the ribbon give
   * way to the one-line bar. State it and the chart does not minimize at
   * all — the button only calls this, and the page owns what follows.
   */
  onClick?: () => void;
}

/**
 * What the minimized bar hands its `renderMinimized` slot.
 *
 * The bar carries no geometry, so this is not `ScrubChartContext`: the frame
 * is gone and there is no plot to measure against. The slot gets the cells,
 * the selection and the default summary, which lets a caller print its own
 * value beside the span the chart already derived.
 */
export interface ScrubChartMinimizedContext<C extends Cell> {
  /** The whole cell range, as passed to `cells`. */
  cells: C[];
  /** The selected cell index, or -1 when nothing is selected. */
  selected: number;
  /** The span the bar shows with no slot — e.g. `"Sep 22 – Mar 22"`. */
  summary: string;
}

/** A y range in data units — what the inline range editor emits. */
export interface ScrubChartYRange {
  min: number;
  max: number;
}

/** The y-axis policy the corner switch picks between. See `yAxisMode`. */
export type ScrubChartYAxisMode = "auto" | "fixed" | "autoscale";

export interface ScrubChartProps<C extends Cell> {
  cells: C[];
  /** Selected cell index. Optional in plain (scrub=false) mode. */
  selected?: number;
  /** Selection callback. Optional in plain (scrub=false) mode. */
  onScrub?: (index: number, cell: C) => void;
  renderChart: (ctx: ScrubChartContext<C>) => JSX.Element;
  /** Optional layer rendered ABOVE the gesture overlay — pointer events reach
   *  it, so it can host clickable decorations (e.g. CashflowScrubChart's
   *  plotline markers). Off by default; same ctx as `renderChart`. */
  renderChartOverlay?: (ctx: ScrubChartContext<C>) => JSX.Element;
  /** Enable the passive hover readout: a pointer-move listener on the chart
   *  frame tracks the nearest cell (`hoverIndex`), suppressed during an active
   *  pan-drag and cleared on pointer-leave. Off by default — no other
   *  consumer changes. */
  hover?: boolean;
  /** Rendered in a `pointer-events:none` layer above all chrome while
   *  hovering (requires `hover`). Its `ctx.hoverIndex` carries the live
   *  hovered index; return `null` to draw nothing. */
  renderHoverOverlay?: (ctx: ScrubChartContext<C>) => JSX.Element;
  renderCell: (cell: C, ctx: DateAxisCellContext) => JSX.Element;

  /** When set (a fresh object per request), scroll the detail ribbon so the
   *  cell at `index` is CENTERED in the axis viewport — "recenter the scrub".
   *  Object identity is the trigger, so re-centering on the same index works.
   *  Scrub mode only (plain mode has no ribbon). */
  centerOn?: { index: number } | null;

  /**
   * Scrub layer toggle. Default `true` — the full overview+detail pairing:
   * the DateAxis cell ribbon below the chart, the window-band minimap
   * overlay, and the pointer pan / click-to-scrub gestures. Set `false` for
   * a PLAIN time series: the same chart frame, axes, and `renderChart`
   * series with the entire scrub layer composed off (no ribbon, no window
   * band, no pointer interaction, no selection). One codebase — pages that
   * need scrubbing and pages that just need the series share everything
   * but this flag.
   */
  scrub?: boolean;

  /**
   * Chart drawing-area height in px. Default 200. Includes any reserved
   * x-axis margin. With `chartHeightExpanded` set this is the COLLAPSED
   * height.
   *
   * `"fill"` instead of a number makes the frame take its CONTAINER's height
   * (Peter, 2026-09-16: a chart should absorb the height and width of its
   * container). The chart measures its own frame and drives the plot span, the
   * axis rows and the `viewBox` from that, exactly as it does from a number.
   *
   * ADDITIVE: the numeric path is untouched, so every existing caller renders
   * identically. Two things to know before reaching for it:
   *
   *   • **The container must HAVE a height.** The frame becomes `height:100%`,
   *     and against an indefinite parent that computes to `auto` — the svg
   *     inside is itself `height:100%`, so the frame would collapse to nothing.
   *     A grid track, a flex child with a definite basis, or anything with a
   *     set height works; ordinary flow does not. This is why `"fill"` is opt-in
   *     rather than the default.
   *   • **`chartHeightExpanded` is ignored.** The expand chevron moves the frame
   *     between two pixel heights, which is meaningless when the container owns
   *     the height — so in fill mode the chevron does not render and the tween
   *     never runs.
   */
  chartHeight?: number | "fill";
  /**
   * Height the chart grows to when the reader expands it, in px.
   *
   * THE MASTER SWITCH for the expand control. Setting it renders an expand
   * chevron in the bottom-RIGHT corner of the chart frame, opposite the y-fit
   * button, and a click moves the frame between this height and
   * `chartHeight`. Leave it unset and the chart keeps `chartHeight` and shows
   * no chevron.
   */
  chartHeightExpanded?: number;
  /** Does the chart show `chartHeightExpanded` right now? Controlled: omit it
   *  and ScrubChart owns the signal, starting collapsed. No effect without
   *  `chartHeightExpanded`. */
  expanded?: boolean;
  /** Fires when the reader clicks the expand chevron. */
  onExpandedChange?: (expanded: boolean) => void;
  /**
   * Milliseconds the frame takes to reach the other height. `false` disables
   * the tween and the height jumps. Default 240.
   *
   * No effect without `chartHeightExpanded`. A caller that moves `chartHeight`
   * itself keeps the jump it has always had, so no existing chart gains motion
   * it did not ask for. A reader who sets `prefers-reduced-motion: reduce`
   * gets the height at once, whatever this prop says.
   */
  expandTransition?: number | false;
  /**
   * THE MASTER SWITCH for the TOP-RIGHT corner control.
   *
   * `true` renders the default button: a `minus` glyph named "Minimize
   * chart", and a click drops the whole chart to the one-line bar. An object
   * renders the same button with your glyph, your name, or your handler —
   * see `ScrubChartTopAction`. Leave the prop unset and the top-right corner
   * stays empty, so no existing chart gains a button.
   *
   * The button pins to the frame's top-right corner on the same scrim the
   * other two corner controls wear. Unlike them it has no axis gutter to sit
   * in, so it FLOATS over the top right of the plot. It reserves no room and
   * hides for nothing, which is the tradeoff the other two already take at a
   * narrow width.
   */
  topAction?: boolean | ScrubChartTopAction;
  /**
   * Is the chart minimized right now?
   *
   * Controlled: omit it and ScrubChart owns the signal, starting open. The
   * same split `expanded` and `yScaleMode` take.
   *
   * Minimized is its OWN axis, not a third step under `expanded`. The chart
   * remembers the height it left — a chart minimized while expanded comes
   * back expanded — and the expand chevron does not render while the bar is
   * up, because there is no frame for it to move.
   */
  minimized?: boolean;
  /** Fires when the reader minimizes or restores the chart. */
  onMinimizedChange?: (minimized: boolean) => void;
  /**
   * The minimized bar's content, left of the restore button.
   *
   * ScrubChart never sees the values — `renderChart` is a slot — so with no
   * slot here the bar prints the cell range's date span, which is all the
   * chart can derive on its own. A caller that owns the data states the line
   * it wants instead; `ctx.summary` hands back that same span to print
   * beside it.
   *
   * No effect without `topAction`, since nothing minimizes the chart.
   */
  renderMinimized?: (ctx: ScrubChartMinimizedContext<C>) => JSX.Element;
  /** Width of one axis cell in px. Default 40. */
  cellWidth?: number;
  /** Accent color for the detail ribbon — draws a 1px border around the ENTIRE
   *  DateAxis ribbon element (scrub mode only). Omitted → default appearance,
   *  no border. */
  ribbonAccent?: string;
  /** Dash the ribbon accent border (matches a dashed scenario line) instead of
   *  a solid rule. Default false (solid). No effect without `ribbonAccent`. */
  ribbonAccentDashed?: boolean;
  /** `today` Date forwarded to the inner DateAxis. */
  today?: Date;

  // ── Highlight bands (optional) ───────────────────────────────────────

  /** Shaded bands over cell ranges, drawn BENEATH the gridlines and the
   *  `renderChart` series so the data paints over them. Default: none. Bands
   *  render in array order, so a later band paints over an earlier one where
   *  they overlap. See `ScrubChartHighlight`. */
  highlights?: ScrubChartHighlight[];

  // ── Y-axis (optional) ────────────────────────────────────────────────

  /** Domain (data-units) of the y-axis. When set, ScrubChart reserves a
   *  left margin, draws ticks + labels, and exposes `yToPlot` in the ctx.
   *  `yFitDomain` wins when it is set and returns a domain; this prop is the
   *  fallback. With neither prop there is no y-axis. */
  yDomain?: [number, number];
  /**
   * Y-domain for a cell range, in data units. ScrubChart calls it with the
   * VISIBLE window in "visible" mode and with the WHOLE cell range in
   * "series" mode. Both ends are INCLUSIVE cell indices, matching
   * `ScrubChartHighlight`. Return `null` to fall back to `yDomain`.
   *
   * The callback exists because `renderChart` is a slot: ScrubChart never
   * sees the values, so the caller states the extent. Return the RAW extent
   * of the range — ScrubChart pads it, snaps it, and applies `yFitPin` and
   * `yFitBounds`.
   *
   * Setting this prop also renders the fit toggle at the bottom-left of the
   * chart frame.
   */
  yFitDomain?: (from: number, to: number) => [number, number] | null;
  /** Fraction of the fitted extent added above and below a FREE end.
   *  Default 0.08. A pinned end takes no margin. No effect without
   *  `yFitDomain`. */
  yFitMargin?: number;
  /**
   * Hold one or both ends of the fitted domain at a fixed value.
   *
   * A pinned end ignores the fitted extent, the margin and the nice() snap,
   * and renders exactly as given; the free end still gets all three. `min`
   * and `max` apply to BOTH modes. A mode key overrides them for that mode
   * only. No effect without `yFitDomain`.
   */
  yFitPin?: ScrubChartYFitPin;
  /**
   * Edges the fitted domain always includes, per mode.
   *
   * A bound only WIDENS the domain: the low end takes the lesser of the
   * fitted min and `min`, and the high end takes the greater of the fitted
   * max and `max`. Data outside the bound therefore stays on the plot, which
   * is what separates this prop from `yFitPin` — a pin OVERRIDES an edge and
   * clips that data away.
   *
   * The bound applies LAST, after `yFitMargin` and after the nice() snap, so
   * a bound of 0 puts the floor on exactly zero. A mode with no bound keeps
   * the domain it fitted. No effect without `yFitDomain`.
   */
  yFitBounds?: Partial<Record<ScrubChartYScaleMode, ScrubChartYFitBound>>;
  /**
   * Milliseconds the fitted y-domain takes to reach a new target. `false`
   * disables the tween and the domain snaps. Default 240.
   *
   * No effect on a static `yDomain` — only the fitted domain animates, so no
   * existing chart gains motion it did not ask for. The tween RETARGETS: a
   * new domain arriving mid-flight is followed from wherever the axis has
   * reached, which is what a pan needs (the domain changes on every frame).
   * A reader who sets `prefers-reduced-motion: reduce` gets the target at
   * once, whatever this prop says.
   */
  yFitTransition?: number | false;
  /** Which cell range sets the y extent. Controlled: omit it and ScrubChart
   *  owns the signal, starting at "visible". No effect without
   *  `yFitDomain`. */
  yScaleMode?: ScrubChartYScaleMode;
  /** Fires when the user picks a segment of the fit toggle. */
  onYScaleModeChange?: (mode: ScrubChartYScaleMode) => void;
  /**
   * WHO DRAWS THE CHART'S CONTROLS. `"own"` (the default — today's rendering,
   * unchanged): the chart draws its y-mode switch or y-fit button in the
   * origin corner, the fixed-mode range editor, the expand chevron and the
   * top-right action. `"frame"`: it draws NONE of them — a `ChartFrame`
   * above it holds the controls, and everything they set arrives here as
   * controlled props: the domain (`yDomain` / `yFitDomain`, e.g. from
   * `createYAxisStrategy`), `yAxisMode`, and `expanded`. The corner's
   * footprint and column go with the controls, so the plot takes the room.
   * Presentational — curried, never passed at a call site.
   */
  chrome?: "own" | "frame";
  /**
   * The y-axis POLICY the reader picked, shown as a three-segment switch in
   * the axis origin corner: `"auto"` (grow with the data, never shrink),
   * `"fixed"` (hold a range the reader set) or `"autoscale"` (fit the data
   * now, both ways).
   *
   * Controlled, and the master switch: set it and the switch replaces the
   * y-fit button in the corner (the corner's footprint guarantees carry over
   * — see `Y_AXIS_MODE_COLUMN`); omit it and nothing changes. ScrubChart only
   * SHOWS the mode and reports a pick. What each mode does to the domain is
   * the caller's policy, stated through `yDomain` / `yFitDomain` as today.
   */
  yAxisMode?: ScrubChartYAxisMode;
  /** Fires when the reader picks another segment of the y-axis mode switch. */
  onYAxisModeChange?: (mode: ScrubChartYAxisMode) => void;
  /**
   * Fires with the range the reader applied in the inline range editor, in
   * data units. The editor exists only in FIXED mode (`yAxisMode="fixed"`)
   * with this callback set: the y-axis label column becomes a button, and a
   * click opens a small Max / Min editor over the plot's top-left, seeded
   * from the domain on screen. Enter applies, Escape cancels. The chart does
   * not hold the range — the caller stores it and passes it back through
   * `yDomain` (or CashflowScrubChart's `yMin`/`yMax`).
   */
  onYRangeChange?: (range: ScrubChartYRange) => void;
  /** How the range editor shows a value: `"number"` (default) as is,
   *  `"currency-cents"` as dollars (the data stays in cents). */
  yRangeField?: "number" | "currency-cents";
  /** Format y-axis tick values for display. Default: locale number. */
  formatYLabel?: (value: number) => string;
  /**
   * Approximate number of y-axis ticks. d3-scale picks the nearest "nice"
   * count. The fitted domain snaps to this count too, so it also sets how
   * much of the plot the snap can leave empty.
   *
   * Default: one tick per 40px of plot height, read at the TARGET chart
   * height — 5 on the default 200px chart, 12 at `chartHeightExpanded`
   * 480. The default therefore follows the expand chevron; an explicit
   * count holds at every height.
   */
  yTickCount?: number;
  /**
   * Draw a horizontal gridline across the plot at every y-axis tick — the
   * same rules `Chart`'s `Grid` slot draws for the low-level chart kit
   * (solid `--sui-border`, 1px, never dashed). OPT-IN: default `false`, so
   * no existing chart gains chrome it did not ask for. The rules use the
   * SAME tick set as the y-axis labels, so a line never sits where no label
   * is, and they render BENEATH the `renderChart` series. Horizontal only —
   * there is no x-tick counterpart yet. No effect unless `yDomain` is set.
   */
  showGridlines?: boolean;
  /** Distance in px from the container's left edge to the y-axis line.
   *  Defaults to the narrowest width that fits the longest formatted label
   *  (computed via canvas text measurement, with an 8px gap to the axis
   *  line). With `yFitDomain` set, that default is also at least wide enough
   *  for the fit control that sits in the column, so short labels such as "0"
   *  and "1" still leave the button room. Set explicitly only when you need
   *  two charts' y-axes to align to the same column: an explicit width is
   *  used AS GIVEN, and one narrower than the control clips it. No effect
   *  unless `yDomain` or `yFitDomain` is set. */
  yAxisWidth?: number;

  // ── Right gutter (optional) ─────────────────────────────────────────

  /** Width in px reserved past the plot's right edge — feeds the `after`
   *  argument of the horizontal inset span. `yAxisWidth` above is the
   *  precedent: same role, opposite side. The one difference is that this
   *  side is never auto-measured, because nothing here knows how wide a
   *  caller's right-side content is (e.g. `CashflowScrubChart`'s
   *  right-zone labels) — the caller states the width it needs. Default 0,
   *  so no existing chart's plot narrows until a caller asks for the room. */
  rightGutter?: number;
  /** On a lock made with `{ labels: "shared" }`: the right gutter this
   *  chart's line labels want, reported apart from `rightGutter`. The lock
   *  adds it to the plot's right inset only while its `labelMode` is
   *  "right". Ignored with no lock. */
  labelGutter?: number;
  /** Join a `createPlotLock()` so this chart's plot box, day→x rule and x ticks
   *  agree with every other chart holding the same lock (thorcasting #4395).
   *  The chart still reports its OWN natural insets (y-label column and
   *  `rightGutter`) and draws with the lock's answer, so a lock can only widen
   *  an inset, never narrow it below what this chart needs. Optional: with no
   *  lock the chart draws exactly as before. */
  plotLock?: PlotLock;
  /** Draw the x-axis tick labels in the accent at weight 700 — a page shows
   *  that a control (its horizon buttons) drives this axis. The y axis never
   *  changes. No motion. Default false. */
  highlightXAxis?: boolean;
  /** Draw no x-axis labels, and give the height of their row to the plot. The
   *  tick marks stay, and the chart still publishes its labelled ticks to
   *  `plotLock`, so the chart below on the same lock names the days for both.
   *  Default false. */
  hideXLabels?: boolean;
  /** Which way time runs. Unset: as the plot lock's stack was asked, else
   *  right. A raw ScrubChart never turns by itself. */
  direction?: TimeDirection;
  /** Fires with the frame's measured width in px whenever it changes (after
   *  the first real measurement). For a caller whose `rightGutter` depends on
   *  the room there is — `CashflowScrubChart` caps its right-zone labels at a
   *  share of the plot. The gutter never changes the FRAME width, so this
   *  cannot loop. */
  onChartWidthChange?: (width: number) => void;

  // ── X-axis (optional) ────────────────────────────────────────────────

  /** Cadence at which to emit labelled x-axis ticks. Default "none". */
  xTickCadence?: ScrubChartXTickCadence;
  /** Maximum number of x-axis ticks to render. Default 12. Used by the
   *  `"auto"` cadence to pick a coarse-enough unit, and to stride non-auto
   *  cadences whose raw candidate count is too high. */
  xMaxTicks?: number;
  /** Format an x-axis tick label. Receives the anchor cell and the cadence
   *  finally chosen (useful when `xTickCadence="auto"` — formatter can vary
   *  output by unit). Default: per-cadence sensible label. */
  formatXLabel?: (cell: C, cadence: ResolvedXTickCadence) => string;
  /** Pixel height reserved at the bottom for x-axis labels. Default 22
   *  when `xTickCadence !== "none"`; otherwise 0. This SETS the axis row's
   *  height — see `xAxisExtraHeight` below, which ADDS to it instead. */
  xAxisHeight?: number;
  /**
   * Extra height in px ADDED under the x-axis row, on top of whatever
   * `xAxisHeight` computes (the 22px default, an explicit override, or the
   * 0 that applies when `xTickCadence` is `"none"`). Where `xAxisHeight`
   * SETS the row's height, this ADDS to it: pass both and they stack —
   * `(xAxisHeight ?? default-or-zero) + xAxisExtraHeight`.
   *
   * Applies even when `xTickCadence` is `"none"` and the base height is 0.
   * The reservation is for a caller-owned row below the axis (e.g.
   * `CashflowScrubChart`'s below-zone labels), which is unrelated to
   * whether tick labels are drawn — a chart with no ticks can still need
   * room for a label row. Default 0, so no existing chart's x-axis height
   * changes.
   */
  xAxisExtraHeight?: number;
}

/**
 * Props that are visual / structural overrides — locked at variant-definition
 * time. Just the sizing knobs; everything else is data or a callback.
 */
export type ScrubChartOverrides<C extends Cell> = Pick<
  ScrubChartProps<C>,
  | "chrome"
  | "chartHeight"
  | "cellWidth"
  | "yAxisWidth"
  | "xAxisHeight"
  | "hideXLabels"
  | "rightGutter"
  | "labelGutter"
  | "xAxisExtraHeight"
>;

/** Props that remain available to consumers of a curried ScrubChart variant. */
export type ScrubChartDataProps<C extends Cell> = Omit<
  ScrubChartProps<C>,
  keyof ScrubChartOverrides<C>
>;
