// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// CashflowScrubChart — Domain Composite (Depth 3).
// Tags: shows:chart, shows:axis, shows:money, does:zoom, does:drag, does:hover, data:time-series, data:multi-series, role:panel
// Composes `ScrubChart` (Depth 2) with a baked-in cashflow day-cell renderer
// (date corner + diverging green/red bar + dollar amount) and a baked-in
// running-balance line drawing. Zero-config at the call site: consumer just
// passes `cells: CashflowCell[]` + `selected` + `onScrub`.
//
// Compared to `ConversationTree` (the other domain composite that bundles a
// fixed visual experience), CashflowScrubChart is narrower in scope —
// it ships exactly one chart shape (running-balance line) tied to one cell
// payload shape (cashflow + balance in cents). If you need a different
// visualisation on the same date range, drop down to bare `ScrubChart` and
// supply your own `renderChart` / `renderCell`.
//
// The day-cell ribbon stays single-account (one diverging bar + amount per
// day, driven by `cell.cashflowCents`). When you need to overlay more than
// one balance line on the chart — scenario forecasts, a prior period, a
// second account's running balance — pass `balanceSeries`. Each entry is a
// `(cell, index) => number | null` accessor (null breaks the line into a
// gap) plus a CSS class for styling; the y-domain widens to span them all.
// Paint order is the array order, beneath the primary line — set
// `layer: "over"` on a series to lift it above the primary instead, which is
// what makes a dashed scenario laid exactly over the solid baseline readable
// rather than hidden. Per-series, so one chart can hold both.
// ============================================

import { effectOn, trackedEffect, attrValue, mergeProps } from "../../internal/solid-compat";
import { ownedRef, createSignal } from "../../internal/solid-compat";
import { createUniqueId, type Component, For, Show, createMemo } from "solid-js";
import {
  ScrubChart,
  ScrubChartBand,
  ScrubChartCrosshair,
  type ScrubChartCrosshairSeries,
  ScrubChartLabels,
  ScrubChartReferenceLine,
  ScrubChartTooltip,
  createScrubChartEmphasis,
  emphasisClassName,
} from "../ScrubChart";
import {
  belowExtraHeight,
  demoteRightLabels,
  reserveLabelSpace,
  type LineNames,
  LEADER_ROOM,
  lineNamesFor,
  rightGutterFits,
} from "../Chart/labelPlacement";
import { endRowsRoom } from "../Chart/downLabels";
import { useTimeDirection } from "../../internal/layout/useTimeDirection";
import {
  PRIMARY_LABEL_ID,
  type PrimaryLineLabel,
  drawnPolylines,
  labelCandidates,
  labelReservations,
  markerJoinsLadder,
} from "./labelCandidates";
import { RuleMarker } from "./ruleMarker";
import { type RangePoint, edgeLabelX, outOfRange } from "../Chart/outOfRange";
import {
  barFraction,
  buildLineSegments,
  chartYDomain,
  drawnBalances,
  extentOf,
  fmtAxisDollars,
  fmtDollars,
  formatCornerLabel,
  markerValueCents,
  minimizedCashflowLine,
} from "./helpers";
import type {
  CashflowBalanceSeries,
  CashflowCell,
  CashflowChartMarker,
  CashflowHorizontalMarker,
  CashflowLabelZone,
  CashflowScrubChartProps,
  CashflowSeriesFill,
  CashflowSharedRun,
} from "./types";
import "./CashflowScrubChart.css";
import { filter, find, flatMap, join, map, some } from "../../fn";
import { type LineAtDay, nearestLineAt } from "./lineAt";

import { HatchPattern } from "../SvgMarks/HatchPattern";
import {
  bandFillsOf,
  GAP_BELOW_COLOR,
  isLevelTone,
  lineStrokeOf,
  type LineStroke,
  SPREAD_FILL,
  toneStrokeOf,
} from "./lineTone";
import { SharedRunLine } from "./SharedRunLine";

/** A series line's own default stroke (no tone). */
const SERIES_STROKE: LineStroke = {
  stroke:
    "var(--sui-cashflow-series-stroke, var(--sui-text-muted, rgba(255, 255, 255, 0.45)))",
  "stroke-width": "1.4",
};
/** The primary line's own default stroke (no tone). */
const PRIMARY_STROKE: LineStroke = {
  stroke:
    "var(--sui-cashflow-line-stroke, var(--sui-accent, rgba(0, 168, 204, 1)))",
  "stroke-width": "1.6",
};
// Re-export the public type surface so the folder barrel (and existing
// consumers importing from this module) keep resolving the same names.
export type {
  CashflowBalanceSeries,
  CashflowCell,
  CashflowChartMarker,
  CashflowHorizontalMarker,
  CashflowLabelZone,
  CashflowScrubChartProps,
  CashflowSeriesFill,
  CashflowSharedRun,
};

export const CashflowScrubChart: Component<CashflowScrubChartProps> = (
  props,
) => {
  // `"fill"` passes straight through to ScrubChart, which owns the measuring;
  // only the numeric path needs the local default.
  const chartHeight = () => props.chartHeight ?? 200;
  const hatchId = `sui-cashflow-gap-${createUniqueId()}`;
  const levelClipId = `sui-cashflow-level-clip-${createUniqueId()}`;
  const cellWidth = () => props.cellWidth ?? 60;
  // Source for the PRIMARY balance line + its dots/markers. Defaults to the
  // ribbon `cells`; when `balanceLineCells` is supplied the line is DECOUPLED
  // from the ribbon (same geometry, different balances). Indexed positionally.
  const lineCells = (): readonly (CashflowCell | null)[] =>
    props.balanceLineCells ?? props.cells;
  // The primary line's own label, which the ladder places first. `undefined`
  // says the caller named none, and the primary line then joins no label list.
  const primaryLabel = (): PrimaryLineLabel | undefined =>
    props.lineLabel
      ? {
          text: props.lineLabel,
          placement: props.lineLabelPlacement ?? "auto",
          kept: props.lineTone === "baseline",
        }
      : undefined;

  // ── Label hover → line emphasis ──────────────────────────────────────
  // A drawn label NAMES one line, and the chart ships no legend, so the only
  // way to read the pairing is to point at the label. While the pointer rests
  // on one, that line keeps full strength and every other drawn line steps
  // back. The id vocabulary is the label ladder's own — `primary` for the
  // running-balance line, `series:<id>` for a balance series, `marker:<index>`
  // for a marker — so the label layer reports the same string the candidate
  // builders minted.
  //
  // The hover signal, the highlighted/muted classification, and the DOM
  // colour read-back are all generic across any `ScrubChart`-hosted chart —
  // per docs/adr/0010-a-mark-is-a-core-plus-one-adapter-per-context.md — so
  // they live in the `ScrubChart` adapter `createScrubChartEmphasis`
  // (`../ScrubChart/createScrubChartEmphasis.ts`). That module's header also
  // carries the design decision behind keeping the DOM read-back at all —
  // see it before touching this feature. Only the id vocabulary above, and
  // the "hide the emphasis when the named line paints nothing" guard below,
  // are cashflow's own.
  const emphasis = createScrubChartEmphasis();

  /**
   * The label id the chart emphasises, or `null` while it emphasises none.
   *
   * A caller may hang a label on a line that paints NOTHING — a carrier series
   * the consumer's CSS draws with `stroke: none`. The colour map holds one
   * entry per line that paints a stroke, so a missing key says this line is
   * invisible. The chart then emphasises nothing: it would otherwise mute
   * every visible line to point at a line the reader cannot see, which tells
   * the reader the opposite of the truth.
   */
  // THE PAGE'S LEGEND (owner, 2026-12-18): with the lines named in a legend
  // in the chart's head, a pointer on a line lights its legend item, and a
  // pointer on a legend item emphasises its line (`emphasis`).
  const [lineHover, setLineHover] = createSignal<string | null>(null);
  /** What the reader points at on this chart: a label first, else a line. */
  const pointedAt = (): string | null =>
    emphasis.hoveredId() ?? (props.emphasizeByNameOnly ? null : lineHover());
  effectOn(pointedAt, (id) => props.onEmphasis?.(id), { defer: true });
  const emphasisId = (): string | null => {
    const active = props.emphasis ?? pointedAt();
    if (active === null) return null;
    return emphasis.colorFor(active) === undefined ? null : active;
  };

  /**
   * The emphasis modifier an element takes while a label is hovered.
   *
   * @param block CSS block the modifier hangs off, e.g. `"…__line"`.
   * @param id    Label id this element answers to, or `null` for an element no
   *              label names — an unlabelled marker, which can only ever step
   *              back.
   * @returns A leading-space class string, or `""` when no label is hovered.
   */
  const emphasisClass = (block: string, id: string | null): string =>
    emphasisClassName(block, emphasisId(), id);

  /** A line's points, from its end when a leader can follow it. Its dashes then
   *  start at that end, so no gap is between the line and its leader. The dashes
   *  of faint lines start on the first day: two that are equal up to some day then
   *  dash together, and do not fill each other's gaps. */
  const drawnPoints = (
    points: string,
    tone: CashflowBalanceSeries["tone"],
  ): string => {
    if (!props.namesByWidth || tone === "faint") return points;
    const fromEnd = points.split(" ");
    fromEnd.reverse();
    return join(" ", fromEnd);
  };

  /** A line's colour now: its `lit` colour while it is emphasised. */
  const colorNow = (
    id: string,
    color: string | undefined,
    lit: string | undefined,
  ): string | undefined => (emphasisId() === id ? (lit ?? color) : color);

  /** The same for a series, which keeps its strength with the line it is part of. */
  const seriesEmphasisClass = (
    block: string,
    s: Pick<CashflowBalanceSeries, "id" | "partOf">,
  ): string =>
    s.partOf !== undefined && s.partOf === emphasisId()
      ? ""
      : emphasisClass(block, `series:${s.id}`);

  // ── Label colour, read back from the drawn line ──────────────────────
  // A label names one line, so it reads best in that line's own colour. The
  // colour comes from the consumer's own CSS class, and every consumer states
  // it as a `stroke`. An SVG `<text>` takes its colour from `fill`, so no CSS
  // rule and no new prop can carry the stroke across. The chart therefore
  // reads the RESOLVED stroke back from the DOM after each render, and hands
  // it to the label layer as a `fill`. `emphasis.refreshColors` does the
  // reading; this effect owns only WHEN to re-read, because only this
  // component knows which props change which lines are drawn.
  //
  // ONE known limit: a theme swap alone does not recolour a label. The map is
  // read again when the chart re-renders for another reason.
  /** ScrubChart's own measurement of its frame. 0 until it lands. */
  const [frameWidth, setFrameWidth] = createSignal(0);
  let chartSvgEl: SVGSVGElement | undefined;
  let markersSvgEl: SVGSVGElement | undefined;

  trackedEffect(() => {
    // Track every prop that changes which lines the chart draws, so the
    // colours are read again after the new lines land.
    void props.balanceSeries;
    void props.markers;
    void props.cells;
    // An emphasised line can take another colour, and its name follows it.
    void emphasisId();
    // A print draws the chart again at the width of the paper, and in the
    // colours of the paper (PaperSheet). The names must follow the lines.
    void frameWidth();
    emphasis.refreshColors([
      // The primary line carries its own attribute, not a `data-series-id`:
      // it is not a series, and its label id takes no `series:` prefix.
      {
        root: chartSvgEl,
        attribute: "data-primary-line",
        idOf: () => PRIMARY_LABEL_ID,
      },
      {
        root: chartSvgEl,
        attribute: "data-series-id",
        idOf: (value) => `series:${value}`,
      },
      {
        root: markersSvgEl,
        attribute: "data-marker-index",
        idOf: (value) => `marker:${value}`,
      },
    ]);
  });

  /** Whether any label reaches the ladder, and so whether the layer draws. */
  const hasChartLabels = createMemo(
    () =>
      Boolean(props.lineLabel) ||
      some(
        (s: CashflowBalanceSeries) => Boolean(s.label),
        props.balanceSeries ?? [],
      ) ||
      some(markerJoinsLadder, props.markers ?? []),
  );

  // Y-domain. The three-prop precedence lives in `chartYDomain` (helpers.ts),
  // which is where the prop docs point and where the per-row tests are — it
  // drifted from those docs while it was a branch inside this memo.
  //
  // This memo owns the two things that resolver cannot see: WHICH values feed
  // it, and the no-cells case. The domain keys off the LINE (balanceLineCells
  // when decoupled) plus every overlay series — NOT the ribbon `cells` — so
  // the y-scale fits the drawn lines even when the ribbon shows a different
  // scenario and no overlaid line clips.
  const yDomain = createMemo<[number, number]>(() => {
    // Empty chart: a [0, 0] domain has no height, so the auto row's floor and
    // one unit above it stand in until data arrives.
    if (props.cells.length === 0) return [props.yMin ?? 0, props.yMax ?? 1];
    return chartYDomain(drawnBalances(props), {
      yMax: props.yMax,
      yMin: props.yMin,
      yPadFraction: props.yPadFraction,
    });
  });

  // ── Label space, reserved BEFORE the geometry exists ─────────────────
  // The right gutter feeds the x scale and the below rows feed the y scale, so
  // the space a label needs can never be sized from where the label landed —
  // the placement pass needs the very scales the gutter would change. This
  // memo reads the label TEXT and the stated zone only, which is all
  // `reserveLabelSpace` is allowed to see, and its answer builds the frame
  // that `placeLabels` then works inside.
  //
  // Only an EXPLICIT zone buys space. A chart with no labels, or with "auto"
  // labels alone, reserves nothing and keeps every pixel it had.
  //
  // CAPPED (G14): past `MAX_RIGHT_GUTTER_SHARE` of the plot the gutter would
  // leave, every "right" label falls back to "below" — in the reservation
  // AND the placement, so the frame and the ladder agree. `frameWidth` is 0
  // until ScrubChart has measured, which keeps the gutter.
  const reservations = createMemo(() =>
    labelReservations(
      primaryLabel(),
      props.balanceSeries ?? [],
      props.markers ?? [],
      props.gutterNames,
    ),
  );
  // SHARED LABELS (owner, 2026-12-18): on a lock made with
  // `{ labels: "shared" }` the lock decides for every chart at once whether
  // lines are named in one right gutter or in a legend the page draws in each
  // chart's head, so the plots keep one width. This chart reports the gutter
  // its labels want (`labelGutter`) and, in legend mode, draws no right label.
  const direction = useTimeDirection(() => props.direction ?? props.plotLock?.asked());
  if (props.direction !== undefined) props.plotLock?.askDirection(props.direction);
  const down = () => direction() === "down";
  const sharedLabels = (): boolean => props.plotLock?.sharesLabels === true;
  const legendMode = (): boolean =>
    sharedLabels() && props.plotLock?.labelMode() === "legend";
  // Running down, the named ends stack in rows under the plot: always room.
  const gutterFits = createMemo(() =>
    down()
      ? !legendMode()
      : sharedLabels()
      ? !legendMode()
      : rightGutterFits(reservations(), frameWidth()),
  );
  // On a shared lock the lock decides, so every chart has the same case. It adds
  // no leader there: the other members' gutters would have to grow with it.
  const lineNames = createMemo((): LineNames => {
    if (sharedLabels()) return legendMode() ? "panel" : "names";
    return lineNamesFor(reservations(), frameWidth());
  });
  const leaderRoom = (): number =>
    !down() && props.namesByWidth && lineNames() === "leaders" ? LEADER_ROOM : 0;
  const hidesRightLabels = (): boolean =>
    legendMode() || (props.namesByWidth === true && lineNames() === "panel");
  /** The labels this chart draws: right ones dropped in legend mode and in the
   *  panel case, demoted below when an unshared gutter does not fit. */
  const placedOf = <T extends { readonly placement: CashflowLabelZone }>(
    items: readonly T[],
  ): readonly T[] =>
    hidesRightLabels()
      ? filter((item: T) => item.placement !== "right", items)
      : gutterFits()
        ? items
        : demoteRightLabels(items);
  const reservedSpace = createMemo(() => {
    if (down())
      return { rightGutter: endRowsRoom(placedOf(reservations())), belowRows: 0 };
    const space = reserveLabelSpace(placedOf(reservations()));
    return space.rightGutter === 0
      ? space
      : { ...space, rightGutter: space.rightGutter + leaderRoom() };
  });
  /** The gutter the labels want, before any lock decision. */
  const wantedGutter = createMemo(
    () =>
      down()
        ? endRowsRoom(reservations())
        : reserveLabelSpace(reservations()).rightGutter,
  );

  // Largest |cashflow| across the strip — the 100%-height reference bar.
  const maxAbsCashflow = createMemo(() => {
    const abs = map(
      (c: CashflowCell) => Math.abs(c.cashflowCents),
      props.cells,
    );
    return extentOf([0, ...abs])[1];
  });

  // ── Per-day cell renderer ────────────────────────────────────────────
  const renderCashflowCell = (cell: CashflowCell) => {
    const v = cell.cashflowCents;
    // Exactly-zero days get a neutral/grey treatment: no colour tint, no bar,
    // no amount label. Non-zero positive = green, non-zero negative = red.
    const isZero = v === 0;
    const up = v > 0;
    const frac = barFraction(v, maxAbsCashflow());
    const polarity = isZero ? "neutral" : up ? "positive" : "negative";
    return (
      <div class={`sui-cashflow-cell sui-cashflow-cell--${polarity}`}>
        <div class="sui-cashflow-cell__date">{formatCornerLabel(cell)}</div>
        <div class="sui-cashflow-cell__bar-track">
          <div class="sui-cashflow-cell__zero" />
          {!isZero && (
            <div
              class={`sui-cashflow-cell__bar sui-cashflow-cell__bar--${
                up ? "up" : "down"
              }`}
              style={{ height: `${(frac * 50).toFixed(1)}%` }}
            />
          )}
        </div>
        {/* Zero cells keep an invisible spacer where the amount label would
            be: the midline sits at 50% of the flex-grown bar-track, so the
            amount row must occupy space in EVERY cell or the midline shifts
            and breaks continuity across the strip. */}
        {isZero ? (
          <div class="sui-cashflow-cell__amount-spacer" aria-hidden="true">
            {"\u00A0"}
          </div>
        ) : (
          <div class="sui-cashflow-cell__amount">{fmtDollars(v)}</div>
        )}
      </div>
    );
  };

  // ── Running-balance line chart ───────────────────────────────────────
  const renderBalanceChart = (
    ctx: import("../ScrubChart").ScrubChartContext<CashflowCell>,
  ) => {
    if (ctx.cells.length === 0 || !ctx.yToPlot) return null;
    const yToPlot = ctx.yToPlot;

    // The primary line reads its balance from lineCells (decoupled from the
    // ribbon when balanceLineCells is set); geometry (x) stays from ctx.
    const line = lineCells();
    // It breaks on a day without a balance, as every other line does.
    const primarySegments = buildLineSegments(
      ctx.cells,
      ctx.cellToX,
      yToPlot,
      (_, i) => line[i]?.balanceCents ?? null,
    );

    // Extra balance lines (forecasts, prior periods, other accounts). Each may
    // break into multiple segments where its accessor returns null. `layer`
    // sorts them into two groups — painted beneath the primary line by default,
    // above it when the series asks for `"over"` (see CashflowBalanceSeries).
    const extraSeries = map(
      (s: CashflowBalanceSeries) => ({
        id: s.id,
        partOf: s.partOf,
        class: s.class,
        tone: s.tone,
        color: s.color,
        litColor: s.litColor,
        outlined: s.outlined,
        level: isLevelTone(s.tone),
        over: s.layer === "over",
        segments: buildLineSegments(
          ctx.cells,
          ctx.cellToX,
          yToPlot,
          s.balanceCents,
          // Exact, so that a level and the gridline under it take one row.
          isLevelTone(s.tone) ? 4 : 1,
        ),
      }),
      props.balanceSeries ?? [],
    );
    const levels = filter((s) => s.level, extraSeries);
    const seriesUnder = filter((s) => !s.over && !s.level, extraSeries);
    const seriesOver = filter((s) => s.over && !s.level, extraSeries);
    // The edge goes directly under its own line, so that where two outlined
    // lines cross, one reads as over the other. The edge of a dashed line is the
    // exception: it goes under every line, so it never cuts the solid line that
    // the dashed one is compared with.
    const isUnderAll = (tone: CashflowBalanceSeries["tone"]) =>
      tone === "context";
    const outlineOf = (
      id: string,
      tone: CashflowBalanceSeries["tone"],
      points: string,
    ) => (
      <polyline
        class={`sui-cashflow-scrub-chart__outline${emphasisClass(
          "sui-cashflow-scrub-chart__outline",
          id,
        )}`}
        data-tone={attrValue(tone)}
        points={points}
      />
    );
    // One polyline set per series, shared by both layers.
    const seriesLines = (list: typeof extraSeries) => (
      <For each={list}>
        {(series) => (
          <For each={series.segments}>
            {(seg) => (
              <>
              <Show when={series.outlined && !isUnderAll(series.tone)}>
                {outlineOf(`series:${series.id}`, series.tone, seg)}
              </Show>
              <polyline
                class={`sui-cashflow-scrub-chart__line sui-cashflow-scrub-chart__line--series${
                  series.class ? ` ${series.class}` : ""
                }${seriesEmphasisClass(
                  "sui-cashflow-scrub-chart__line",
                  series,
                )}`}
                // The colour effect reads this line's stroke back through
                // this attribute, and gives it to the series label. It reads
                // `getComputedStyle(el).stroke`, which a presentation
                // attribute feeds like any rule, so the defaults below stay
                // visible to it.
                data-series-id={attrValue(series.id)}
                data-tone={attrValue(series.tone)}
                points={drawnPoints(seg, series.tone)}
                // Defaults as PRESENTATION ATTRIBUTES rather than a rule in
                // CashflowScrubChart.css — the same move already made for the
                // hover dot and the highlight band, for the same reason: a
                // base rule and a consumer's series class are both
                // single-class selectors, so the winner was decided by which
                // stylesheet loaded last. Consumers were writing
                // `.sui-cashflow-scrub-chart__line.their-class` purely to
                // break that tie. A presentation attribute loses to any author
                // rule, so a plain single class is enough now. The emphasis
                // rules keep their double-class selectors and still win, which
                // is what keeps a highlighted line at full strength.
                fill="none"
                // As a gridline is, so that a level covers the one it lies on.
                shape-rendering={series.level ? "crispEdges" : undefined}
                {...lineStrokeOf(
                  series.tone,
                  SERIES_STROKE,
                  colorNow(
                    `series:${series.id}`,
                    series.color,
                    series.litColor,
                  ),
                )}
              />
              </>
            )}
          </For>
        )}
      </For>
    );

    // Lines that lie on each other. While a line is lit, only a stretch that it is
    // part of is drawn, whole and in its colour.
    const strokeOfLine = (id: string): LineStroke | null => {
      if (id === PRIMARY_LABEL_ID)
        return lineStrokeOf(
          props.lineTone,
          PRIMARY_STROKE,
          colorNow(id, props.lineColor, props.lineLitColor),
        );
      const s = find((one) => `series:${one.id}` === id, extraSeries);
      return s === undefined
        ? null
        : lineStrokeOf(s.tone, SERIES_STROKE, colorNow(id, s.color, s.litColor));
    };
    const centsOfLine = (id: string, i: number): number | null => {
      if (id === PRIMARY_LABEL_ID) return line[i]?.balanceCents ?? null;
      const s = find(
        (one: CashflowBalanceSeries) => `series:${one.id}` === id,
        props.balanceSeries ?? [],
      );
      return s?.balanceCents(ctx.cells[i], i) ?? null;
    };
    const lit = emphasisId();
    const sharedRuns = flatMap(({ from, to, lineIds }: CashflowSharedRun) => {
      const shown = lit === null ? lineIds : filter((id) => id === lit, lineIds);
      const strokes = flatMap((id: string) => {
        const stroke = strokeOfLine(id);
        return stroke === null ? [] : [stroke];
      }, shown);
      const [points] = buildLineSegments(
        ctx.cells,
        ctx.cellToX,
        yToPlot,
        (_, i) =>
          i < from || i > to ? null : centsOfLine(lineIds[0], i),
      );
      if (strokes.length === 0 || points === undefined) return [];
      // A dash would leave gaps in the blocks, so each block is a solid line's.
      const solid = toneStrokeOf("focus");
      return [
        {
          points,
          strokes:
            strokes.length === 1
              ? strokes
              : map(({ stroke }: LineStroke) => ({ ...solid, stroke }), strokes),
        },
      ];
    }, props.sharedRuns ?? []);

    // Deviation bands — the coloured area between a `fill`-bearing series and
    // its reference line (primary line by default). Drawn at the very back so
    // the lines and decorations sit on top. Rendered by `ScrubChartBand`, the
    // `ScrubChart` adapter for the shared `buildDeviationBand` core (ADR
    // 0010, dside task 45165). The green-above / red-below reading is THIS
    // component's own default — the adapter carries no polarity of its own —
    // applied below as the per-sign class and fill passed at the call site.
    const fillSeries = filter(
      (s) => Boolean(s.fill),
      props.balanceSeries ?? [],
    );

    // Selection decorations are part of the scrub layer — omitted in plain
    // mode (and whenever the selected index is out of range).
    const selectedCell =
      props.scrub !== false ? ctx.cells[ctx.selected] : undefined;
    const selectedX = selectedCell ? ctx.cellToX(ctx.selected) : 0;
    // The selected dot sits ON the primary line → read from lineCells.
    const selectedLineCell = selectedCell ? line[ctx.selected] : undefined;
    const selectedY = selectedLineCell
      ? yToPlot(selectedLineCell.balanceCents)
      : 0;

    // ── Out-of-range markers ────────────────────────────────────────────
    // A domain that does not cover the data clips it at the plot edge: a
    // FIXED y range, or a line-based domain under a wider range cone. Each
    // clipped edge gets ONE marker (the bottom one in fixed mode only) — the global peak above the top, the global
    // trough below the bottom — with a chevron and the compact value. The
    // candidates are every drawn value: the primary line, every series, and
    // every fill BASELINE (a cone's lower edge). The decision is the pure
    // `outOfRange` (outOfRange.ts), which also prints it as a table.
    const rangePoints: RangePoint[] = [];
    for (const [i, cell] of ctx.cells.entries()) {
      const x = ctx.cellToX(i);
      const push = (v: number | null | undefined) => {
        if (v != null) rangePoints.push({ x, y: yToPlot(v), value: v });
      };
      push(line[i]?.balanceCents);
      for (const s of props.balanceSeries ?? []) {
        push(s.balanceCents(cell, i));
        if (s.fill?.baseline) push(s.fill.baseline(cell, i));
      }
    }
    const edges = outOfRange(rangePoints, ctx.plotTop, ctx.plotBottom);
    const overtopPeak = edges.top;
    // The BOTTOM marker is a Fixed-mode affordance only. Outside fixed mode a
    // consumer's fitted or floored domain may leave a cone's lower edge below
    // the plot on purpose (thorcasting floors its axis), and a chevron there
    // would be noise on every page. The top marker stays unconditional, as it
    // always was.
    const underTrough = props.yAxisMode === "fixed" ? edges.bottom : null;

    // The chevrons sit at the extreme's x; the labels are held inside the
    // plot's horizontal span so a value never clips off the left/right edge.
    // Both are drawn OUTSIDE the clip group (after it), at the plot edge.
    const overtopLabelX =
      overtopPeak == null
        ? 0
        : edgeLabelX(overtopPeak.x, ctx.plotLeft, ctx.plotRight);
    const underLabelX =
      underTrough == null
        ? 0
        : edgeLabelX(underTrough.x, ctx.plotLeft, ctx.plotRight);

    return (
      <svg
        // The colour effect queries the drawn series lines from this root.
        ref={ownedRef((el) => {
          chartSvgEl = el;
        })}
        class="sui-cashflow-scrub-chart__chart"
        role="img"
        aria-label="Cashflow chart"
        viewBox={`0 0 ${ctx.width} ${ctx.height}`}
        preserveAspectRatio="none"
      >
        {some((s) => s.fill?.tone === "gap", fillSeries) && (
          <defs>
            <HatchPattern id={hatchId} color={GAP_BELOW_COLOR} />
          </defs>
        )}
        {/* Clip the plotted content (cone fills + balance lines) to the plot
            rect so a cone exceeding the line-based domain clips at the plot TOP
            rather than spilling over the axis labels. ScrubChart owns the rect
            and the id now — see `ScrubChartClip`. */}
        <g clip-path={ctx.clip.plotPathUrl}>
          <Show when={props.spreadCents}>
            {(spread) => (
              <ScrubChartBand
                ctx={ctx}
                items={ctx.cells}
                series={(_, i) => spread()(i)?.high ?? null}
                reference={(_, i) => spread()(i)?.low ?? null}
                positiveClass="sui-cashflow-scrub-chart__spread"
                positiveFill={SPREAD_FILL}
              />
            )}
          </Show>
          <For each={fillSeries}>
            {(s) => {
              const fill = s.fill!;
              const reference =
                fill.baseline ?? ((c: CashflowCell) => c.balanceCents);
              // Defaults as presentation attributes (positiveFill/negativeFill)
              // so `fill.positiveClass` / `fill.negativeClass` win on a plain
              // single class — see the balance lines above.
              return (
                <ScrubChartBand
                  ctx={ctx}
                  items={ctx.cells}
                  series={s.balanceCents}
                  reference={reference}
                  positiveClass={`sui-cashflow-scrub-chart__band sui-cashflow-scrub-chart__band--positive${
                    fill.positiveClass ? ` ${fill.positiveClass}` : ""
                  }${seriesEmphasisClass(
                    "sui-cashflow-scrub-chart__band",
                    s,
                  )}`}
                  negativeClass={`sui-cashflow-scrub-chart__band sui-cashflow-scrub-chart__band--negative${
                    fill.negativeClass ? ` ${fill.negativeClass}` : ""
                  }${seriesEmphasisClass(
                    "sui-cashflow-scrub-chart__band",
                    s,
                  )}`}
                  positiveFill={bandFillsOf(fill.tone, hatchId, s.color).positive}
                  negativeFill={bandFillsOf(fill.tone, hatchId, s.color).negative}
                />
              );
            }}
          </For>
          <ScrubChartReferenceLine
            ctx={ctx}
            value={0}
            class="sui-cashflow-scrub-chart__zero-line"
          />
        </g>
        {/* The plot's clip cuts at the middle of a level on the plot's edge, so
            the levels have a clip with room for their thickness. */}
        <defs>
          <clipPath id={levelClipId} clipPathUnits="userSpaceOnUse">
            <rect
              x={ctx.plotLeft}
              y={ctx.plotTop - 1}
              width={Math.max(0, ctx.plotRight - ctx.plotLeft)}
              height={Math.max(0, ctx.plotBottom - ctx.plotTop) + 2}
            />
          </clipPath>
        </defs>
        <g clip-path={`url(#${levelClipId})`}>{seriesLines(levels)}</g>
        <g clip-path={ctx.clip.plotPathUrl}>
          <For each={filter((s) => isUnderAll(s.tone), extraSeries)}>
            {(series) => (
              <For each={series.outlined ? series.segments : []}>
                {(seg) => outlineOf(`series:${series.id}`, series.tone, seg)}
              </For>
            )}
          </For>
          <Show when={props.lineOutlined && isUnderAll(props.lineTone)}>
            <For each={primarySegments}>
              {(seg) => outlineOf(PRIMARY_LABEL_ID, props.lineTone, seg)}
            </For>
          </Show>
          {seriesLines(seriesUnder)}
          <For each={primarySegments}>
            {(points) => (
              <>
                <Show when={props.lineOutlined && !isUnderAll(props.lineTone)}>
                  {outlineOf(PRIMARY_LABEL_ID, props.lineTone, points)}
                </Show>
                <polyline
                  class={`sui-cashflow-scrub-chart__line${
                    props.lineClass ? ` ${props.lineClass}` : ""
                  }${emphasisClass(
                    "sui-cashflow-scrub-chart__line",
                    PRIMARY_LABEL_ID,
                  )}`}
                  // The colour effect reads this line's stroke back through this
                  // attribute, and gives it to the `lineLabel` caption.
                  data-primary-line={attrValue(PRIMARY_LABEL_ID)}
                  data-tone={attrValue(props.lineTone)}
                  points={drawnPoints(points, props.lineTone)}
                  // Presentation attributes, so `lineClass` wins on a plain single
                  // class whatever the stylesheet order — see the series line above.
                  fill="none"
                  {...lineStrokeOf(
                    props.lineTone,
                    PRIMARY_STROKE,
                    colorNow(PRIMARY_LABEL_ID, props.lineColor, props.lineLitColor),
                  )}
                />
              </>
            )}
          </For>
          {/* `layer: "over"` series paint last so a dashed line laid exactly
              over the solid primary stays visible instead of being buried. */}
          {seriesLines(seriesOver)}
          <For each={sharedRuns}>
            {(run) => <SharedRunLine {...run} lit={lit !== null} />}
          </For>
        </g>
        {/* Over-top indicator — drawn OUTSIDE the clip so it sits at the top
            edge and the label stays fully visible. */}
        {overtopPeak && (
          <g class="sui-cashflow-scrub-chart__overtop">
            <path
              class="sui-cashflow-scrub-chart__overtop-chevron"
              d={`M ${overtopPeak.x} ${ctx.plotTop + 1} l 4 5 l -8 0 Z`}
            />
            <text
              class="sui-cashflow-scrub-chart__overtop-label"
              x={overtopLabelX}
              y={ctx.plotTop + 9}
              text-anchor="middle"
            >
              {fmtAxisDollars(overtopPeak.value)}
            </text>
          </g>
        )}
        {/* Under-bottom indicator — the over-top marker mirrored: a
            downward chevron at the plot bottom and the trough's value above
            it. Same classes plus a modifier, so a theme restyles both. */}
        {underTrough && (
          <g class="sui-cashflow-scrub-chart__overtop sui-cashflow-scrub-chart__overtop--bottom">
            <path
              class="sui-cashflow-scrub-chart__overtop-chevron"
              d={`M ${underTrough.x} ${ctx.plotBottom - 1} l 4 -5 l -8 0 Z`}
            />
            <text
              class="sui-cashflow-scrub-chart__overtop-label"
              x={underLabelX}
              y={ctx.plotBottom - 9}
              text-anchor="middle"
            >
              {fmtAxisDollars(underTrough.value)}
            </text>
          </g>
        )}
        {/* Per-cell dots are deliberately omitted from the line — the line
            alone reads as a smooth running balance, and the selected dot
            below provides the precise anchor. Tradeoff explained in the
            component header. */}
        {selectedCell && (
          <>
            <line
              class="sui-cashflow-scrub-chart__selected-rule"
              x1={selectedX}
              x2={selectedX}
              y1={ctx.plotTop}
              y2={ctx.plotBottom}
            />
            <circle
              class="sui-cashflow-scrub-chart__selected-dot"
              cx={selectedX}
              cy={selectedY}
              r={4}
            />
          </>
        )}
      </svg>
    );
  };

  // ── Plotline markers overlay ─────────────────────────────────────────
  // Rendered via ScrubChart's renderChartOverlay slot (above the gesture
  // overlay): the svg itself ignores pointer events; each marker group
  // re-enables them so dots/flags are clickable without blocking scrubbing.
  const renderMarkers = (
    ctx: import("../ScrubChart").ScrubChartContext<CashflowCell>,
  ) => {
    const list = props.markers ?? [];
    const hLines = props.horizontalMarkers ?? [];
    if (
      (list.length === 0 && hLines.length === 0) ||
      ctx.cells.length === 0 ||
      !ctx.yToPlot
    )
      return null;
    const yToPlot = ctx.yToPlot;
    return (
      <svg
        // The colour effect queries the drawn marker lines from this root.
        ref={ownedRef((el) => {
          markersSvgEl = el;
        })}
        class="sui-cashflow-scrub-chart__chart sui-cashflow-scrub-chart__markers"
        role="img"
        aria-label="Cashflow chart markers"
        viewBox={`0 0 ${ctx.width} ${ctx.height}`}
        preserveAspectRatio="none"
      >
        {/* Horizontal reference lines (threshold AMOUNTS) — drawn first,
            underneath the vertical/date markers, same "reference chrome
            paints first" ordering the gridlines use. Non-interactive: no
            hit area, no click. */}
        <For each={hLines}>
          {(m) => (
            <g class="sui-cashflow-scrub-chart__marker sui-cashflow-scrub-chart__marker--hrule">
              <ScrubChartReferenceLine
                ctx={ctx}
                value={m.valueCents}
                label={m.label}
                class={`sui-cashflow-scrub-chart__hrule-line${
                  m.class ? ` ${m.class}` : ""
                }`}
                labelClass="sui-cashflow-scrub-chart__hrule-label"
                // Presentation attributes so `CashflowHorizontalMarker.class`
                // wins on a plain single class.
                stroke="var(--sui-cashflow-marker, rgba(224, 178, 77, 1))"
                strokeWidth={1}
                strokeDasharray="5 4"
                opacity={0.7}
              />
            </g>
          )}
        </For>
        <For
          each={filter((m) => m.index >= 0 && m.index < ctx.cells.length, list)}
        >
          {(m) => {
            const x = ctx.cellToX(m.index);
            // Reference rule ("Today" etc.), drawn by `ruleMarker.tsx`. It is
            // non-interactive — no hit area, no flag, no click — and it draws
            // a crossing dot only when the caller sets `valueCents`.
            if (m.variant === "rule") {
              return (
                <RuleMarker
                  marker={m}
                  ctx={ctx}
                  yToPlot={yToPlot}
                  emphasisClass={emphasisClass}
                />
              );
            }
            // Marker dots drop onto the primary line by default. An explicit
            // marker value overrides that and places the dot anywhere else.
            const balanceValue =
              markerValueCents(m) ?? lineCells()[m.index]?.balanceCents;
            if (balanceValue == null) return null;
            const y = yToPlot(balanceValue);
            const activate = () =>
              props.onMarkerClick?.(m.index, ctx.cells[m.index]);
            return (
              // biome-ignore lint/a11y/useSemanticElements: native <button> is not valid inside SVG; role="button" on <g> is the correct affordance
              <g
                class={`sui-cashflow-scrub-chart__marker${
                  m.selected
                    ? " sui-cashflow-scrub-chart__marker--selected"
                    : ""
                }${emphasisClass(
                  "sui-cashflow-scrub-chart__marker",
                  markerJoinsLadder(m) ? `marker:${m.index}` : null,
                )}`}
                role="button"
                tabindex={0}
                onClick={activate}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    activate();
                  }
                }}
              >
                {/* generous invisible hit area so the thin rule is clickable */}
                <rect
                  class="sui-cashflow-scrub-chart__marker-hit"
                  x={x - 6}
                  y={ctx.plotTop}
                  width={12}
                  height={Math.max(0, ctx.plotBottom - ctx.plotTop)}
                />
                <line
                  class={`sui-cashflow-scrub-chart__marker-line${
                    m.class ? ` ${m.class}` : ""
                  }`}
                  // The colour effect reads this line's stroke back through
                  // this attribute, and gives it to the marker label.
                  data-marker-index={attrValue(m.index)}
                  x1={x}
                  x2={x}
                  y1={ctx.plotTop}
                  y2={y}
                  // Presentation attributes so `CashflowChartMarker.class` wins
                  // on a plain single class.
                  stroke="var(--sui-cashflow-marker, rgba(224, 178, 77, 1))"
                  stroke-width="1"
                  stroke-dasharray="4 3"
                  opacity="0.6"
                />
                <path
                  class="sui-cashflow-scrub-chart__marker-flag"
                  d={`M ${x} ${ctx.plotTop} l 8 3.5 l -8 3.5 Z`}
                />
                {m.selected && (
                  <circle
                    class="sui-cashflow-scrub-chart__marker-ring"
                    cx={x}
                    cy={y}
                    r={8}
                  />
                )}
                <circle
                  class={`sui-cashflow-scrub-chart__marker-dot${
                    m.class ? ` ${m.class}` : ""
                  }`}
                  cx={x}
                  cy={y}
                  r={3.5}
                  // Presentation attribute so one `CashflowChartMarker.class`
                  // reaches BOTH the marker's line and its dot, the way a
                  // series class reaches its line and its hover dot.
                  fill="var(--sui-cashflow-marker, rgba(224, 178, 77, 1))"
                />
              </g>
            );
          }}
        </For>
      </svg>
    );
  };

  // ── Label overlay ────────────────────────────────────────────────────
  // The labels used to live in the chart svg, beneath the gesture overlay,
  // where nothing could point at them. They moved to the overlay slot so a
  // label can be HOVERED — that is the whole feature. Two consequences the
  // reader should not have to rediscover:
  //
  //   • The layer now paints above the markers svg, not below it. A marker's
  //     hit rect spans the full plot height, so a label under it would be
  //     unreachable near every marker.
  //   • The layer no longer sits under the window band, so a label in the
  //     scrub window is no longer tinted by it.
  //
  // Building the CANDIDATES (which labels exist, at what point) is this
  // component's own job — cashflow-bound, per `labelCandidates.ts`. WHERE
  // each one lands is the ladder CORE's job, called inside `ScrubChartLabels`
  // — the `ScrubChart` adapter per
  // docs/adr/0010-a-mark-is-a-core-plus-one-adapter-per-context.md. `ctx`
  // carries the identical geometry the chart svg reads.
  const renderLabels = (
    ctx: import("../ScrubChart").ScrubChartContext<CashflowCell>,
  ) => {
    if (ctx.cells.length === 0 || !ctx.yToPlot) return null;
    const yToPlot = ctx.yToPlot;
    const line = lineCells();
    const labelGeometry = {
      cellToX: ctx.cellToX,
      yToPlot,
      primaryCents: (i: number) => line[i]?.balanceCents,
      cellCount: ctx.cells.length,
    };
    const candidates = labelCandidates(
      primaryLabel(),
      props.balanceSeries ?? [],
      props.markers ?? [],
      ctx.cells,
      labelGeometry,
    );
    const labels = placedOf(candidates);
    return (
      <svg
        class="sui-cashflow-scrub-chart__chart sui-cashflow-scrub-chart__label-overlay"
        role="img"
        aria-label="Cashflow chart labels"
        viewBox={`0 0 ${ctx.width} ${ctx.height}`}
        preserveAspectRatio="none"
      >
        <ScrubChartLabels
          ctx={ctx}
          labels={labels}
          polylines={drawnPolylines(
            ctx.cells,
            props.balanceSeries ?? [],
            labelGeometry,
          )}
          reservedSpace={reservedSpace()}
          classPrefix="sui-cashflow-scrub-chart"
          highlightedId={emphasisId()}
          onHoverLabel={emphasis.setHoveredId}
          colorOf={emphasis.colorFor}
          leaderRoom={leaderRoom()}
        />
      </svg>
    );
  };

  /** Markers first, then labels — see renderLabels for why that order. */
  /** The labelled lines at hovered cell `i`, as emphasis ids and pixel ys. */
  const linesAt = (
    ctx: import("../ScrubChart").ScrubChartContext<CashflowCell>,
    i: number,
  ): LineAtDay[] => {
    const yOf = ctx.yToPlot;
    const cell = ctx.cells[i];
    if (yOf === null || cell === undefined) return [];
    const primary = lineCells()[i]?.balanceCents;
    const out: LineAtDay[] =
      primaryLabel() === undefined || primary === undefined
        ? []
        : [{ id: "primary", y: yOf(primary) }];
    for (const s of props.balanceSeries ?? []) {
      if (!s.label) continue;
      const v = s.balanceCents(cell, i);
      out.push({ id: `series:${s.id}`, y: v === null ? null : yOf(v) });
    }
    return out;
  };
  const renderOverlay = (
    ctx: import("../ScrubChart").ScrubChartContext<CashflowCell>,
  ) => {
    trackedEffect(() => {
      const i = ctx.liveHoverIndex();
      const y = ctx.liveHoverY();
      setLineHover(
        i === null || y === null ? null : nearestLineAt(linesAt(ctx, i), y),
      );
    });
    return renderOverlayParts(ctx);
  };
  const renderOverlayParts = (
    ctx: import("../ScrubChart").ScrubChartContext<CashflowCell>,
  ) => (
    <>
      {renderMarkers(ctx)}
      <Show when={hasChartLabels()}>{renderLabels(ctx)}</Show>
      {props.renderReadout?.(ctx, lineNames())}
    </>
  );

  // ── Hover readout overlay ────────────────────────────────────────────
  // A transient vertical crosshair + a hollow dot on every line at the
  // hovered day, plus the consumer's tooltip card positioned beside it.
  // Distinct from the persistent selected-rule/dot; coexists with it.
  const renderHover = (
    ctx: import("../ScrubChart").ScrubChartContext<CashflowCell>,
  ) => {
    // A pointer resting on a label reads the LABEL, not a day, so the readout
    // stays away. This check and ScrubChart's plot-span check cover different
    // zones. ScrubChart drops the hover index for a pointer past `plotRight`,
    // which covers a "right" zone label in the gutter. A "below" zone label
    // sits under the x-axis and INSIDE the plot's horizontal span, so only
    // this check covers it.
    if (emphasis.hoveredId() !== null) return null;
    const idx = ctx.hoverIndex;
    if (idx == null || ctx.cells.length === 0 || !ctx.yToPlot) return null;
    const x = ctx.cellToX(idx);
    // One crosshair line per drawn line: the primary (read from `lineCells`,
    // decoupled from `ctx.cells` — see the `lineCells` doc comment) plus
    // each overlay series with a value at this cell. Each carries the class
    // of the LINE it sits on — `lineClass` for the primary, the series' own
    // `class` for an overlay — alongside the shared hover-dot class, so a
    // series hidden through its own class does not leave an unexplained
    // circle on the crosshair.
    const series: ScrubChartCrosshairSeries<CashflowCell>[] = [
      {
        id: "primary",
        value: (_cell, i) => lineCells()[i]?.balanceCents ?? null,
        class: props.lineClass,
      },
    ];
    for (const s of props.balanceSeries ?? []) {
      series.push({
        id: s.id,
        value: (cell: CashflowCell, i: number) => s.balanceCents(cell, i),
        class: s.class,
      });
    }
    return (
      <>
        <svg
          class="sui-cashflow-scrub-chart__chart sui-cashflow-scrub-chart__hover"
          role="presentation"
          viewBox={`0 0 ${ctx.width} ${ctx.height}`}
          preserveAspectRatio="none"
        >
          <ScrubChartCrosshair
            ctx={ctx}
            series={series}
            class="sui-cashflow-scrub-chart__hover-rule"
            dotClass="sui-cashflow-scrub-chart__hover-dot"
            // Defaults as PRESENTATION ATTRIBUTES, not as a rule in the
            // stylesheet. The line's class and a base rule are both single
            // -class selectors, so a rule here would tie with the caller's
            // class and let stylesheet ORDER decide — and a consumer whose
            // CSS loads before SUI's would find the dot unreachable again,
            // which is the whole defect this class was added to fix. A
            // presentation attribute loses to any author rule, so the
            // caller's class always wins. Themes move these two variables.
            dotFill="var(--sui-cashflow-hover-dot-fill, var(--sui-bg-elevated))"
            dotStroke="var(--sui-cashflow-hover-dot-stroke, var(--sui-text-primary))"
            dotStrokeWidth={1.5}
            dotOpacity={0.9}
          />
        </svg>
        <Show when={props.renderHoverTooltip}>
          <ScrubChartTooltip
            ctx={ctx}
            anchorX={x}
            anchorY={ctx.plotTop}
            class="sui-cashflow-scrub-chart__hover-tooltip"
          >
            {props.renderHoverTooltip!(ctx.cells[idx], idx)}
          </ScrubChartTooltip>
        </Show>
      </>
    );
  };

  return (
    <ScrubChart<CashflowCell>
      cells={props.cells}
      selected={props.selected}
      onScrub={props.onScrub}
      scrub={props.scrub}
      highlights={props.highlights}
      centerOn={props.centerOn}
      renderChartOverlay={
        (props.markers?.length ?? 0) > 0 ||
        (props.horizontalMarkers?.length ?? 0) > 0 ||
        hasChartLabels() ||
        props.renderReadout !== undefined
          ? renderOverlay
          : undefined
      }
      hover={props.hover}
      renderHoverOverlay={
        props.hover && props.renderReadout === undefined
          ? renderHover
          : undefined
      }
      ribbonAccent={props.stripAccent}
      ribbonAccentDashed={props.stripAccentDashed}
      today={props.today}
      chartHeight={chartHeight()}
      chartHeightExpanded={props.chartHeightExpanded}
      expanded={props.expanded}
      onExpandedChange={props.onExpandedChange}
      expandTransition={props.expandTransition}
      topAction={props.topAction}
      minimized={props.minimized}
      onMinimizedChange={props.onMinimizedChange}
      // The caller's slot wins. With none, this chart states the line
      // ScrubChart cannot — it reads the balances, and ScrubChart does not.
      renderMinimized={
        props.renderMinimized ??
        ((ctx) => minimizedCashflowLine(ctx.cells, ctx.summary))
      }
      cellWidth={cellWidth()}
      direction={direction()}
      rightGutter={sharedLabels() ? 0 : reservedSpace().rightGutter}
      {...(sharedLabels() ? { labelGutter: wantedGutter() } : {})}
      plotLock={props.plotLock}
      highlightXAxis={props.highlightXAxis}
      hideXLabels={props.hideXLabels}
      onChartWidthChange={setFrameWidth}
      xAxisExtraHeight={belowExtraHeight(reservedSpace().belowRows)}
      // `yDomain` stays the FALLBACK. ScrubChart takes the fitted domain
      // whenever `yFitDomain` returns one, and this computed domain whenever
      // the callback is absent or returns null — see the prop docs.
      yDomain={yDomain()}
      yFitDomain={props.yFitDomain}
      yFitMargin={props.yFitMargin}
      yTickCount={props.yTickCount}
      yFitBounds={props.yFitBounds}
      yFitTransition={props.yFitTransition}
      yScaleMode={props.yScaleMode}
      onYScaleModeChange={props.onYScaleModeChange}
      chrome={props.chrome}
      yAxisMode={props.yAxisMode}
      onYAxisModeChange={props.onYAxisModeChange}
      onYRangeChange={props.onYRangeChange}
      yRangeField="currency-cents"
      yAxisWidth={props.yAxisWidth}
      showGridlines={props.showGridlines}
      formatYLabel={fmtAxisDollars}
      xTickCadence="auto"
      renderCell={renderCashflowCell}
      renderChart={renderBalanceChart}
    />
  );
};

// ── Factory ───────────────────────────────────────────────────────────────
// The one presentational thing this chart has to freeze is MOTION. Every
// other prop is data or sizing, which is why no factory shipped before
// (COMPONENTS.md said so); the two transitions are neither.

/** The knobs a curried variant locks: how the chart MOVES, and whether it
 *  names its months. `yFitTransition` is the fitted y-domain's ease toward a
 *  new target and `expandTransition` the frame's ease between its two heights;
 *  `false` snaps either. `hideXLabels` leaves the month labels to the chart
 *  below on the same plot lock. */
export type CashflowScrubChartOverrides = Pick<
  CashflowScrubChartProps,
  "yFitTransition" | "expandTransition" | "chrome" | "hideXLabels"
>;

/** Props available to consumers of a curried CashflowScrubChart variant. */
export type CashflowScrubChartDataProps = Omit<
  CashflowScrubChartProps,
  keyof CashflowScrubChartOverrides
>;

export function createCashflowScrubChart(
  defaults: Partial<CashflowScrubChartOverrides>,
): Component<CashflowScrubChartDataProps> {
  return (props) => (
    <CashflowScrubChart
      {...(mergeProps(defaults, props) as CashflowScrubChartProps)}
    />
  );
}

/** StillCashflowScrubChart — the chart that draws its FINAL FRAME AT ONCE, on
 *  mount and on every data change (`yFitTransition: false`,
 *  `expandTransition: false`).
 *
 *  The default chart eases its fitted y-axis toward each new domain over
 *  240ms, which a reader who PANS wants: the domain moves on every frame and
 *  an axis that snapped would flicker. A reader who switches between TABS
 *  does not: the chart mounts on one series, the page's fold lands a frame
 *  later, and the axis glides between the two while the line redraws under
 *  it — so whether anything actually changed is hidden inside the motion
 *  (Peter, 2026-09-22: "distracting, and makes it harder to determine if
 *  anything has changed when I change tabs"). The variant is the additive
 *  answer: `CashflowScrubChart` keeps its ease for the panning pages, and a
 *  page whose question is "what changed?" takes this one. */
export const StillCashflowScrubChart: Component<CashflowScrubChartDataProps> =
  createCashflowScrubChart({ yFitTransition: false, expandTransition: false });

/** FramedCashflowScrubChart — the chart inside a `ChartFrame` (Peter's chart
 *  visual language, 2026-09-24): `chrome: "frame"`, so it draws none of its
 *  own controls — no Auto | Fixed | Fit switch, no range editor, no expand
 *  chevron, no top action — and the frame's split button, driven by
 *  `createYAxisStrategy`, owns the y-axis. The chart takes what the strategy
 *  decides as controlled props: `yMin`/`yMax` (the domain, in cents),
 *  `yAxisMode` (still marks out-of-range values in `"fixed"`) and
 *  `expanded`. Still (`yFitTransition: false`, `expandTransition: false`),
 *  like `StillCashflowScrubChart`: the strategy's water marks already ease. */
export const FramedCashflowScrubChart: Component<CashflowScrubChartDataProps> =
  createCashflowScrubChart({
    chrome: "frame",
    yFitTransition: false,
    expandTransition: false,
  });

/** Props of a chart whose height is curried: data and callbacks only. */
export type FillCashflowScrubChartDataProps = Omit<
  CashflowScrubChartDataProps,
  "chartHeight" | "chartHeightExpanded" | "expanded" | "onExpandedChange"
>;

/** FillCashflowScrubChart — the cashflow chart that grows to fill its
 *  container (`"fill"` curried in), such as a `TimeChartStack` body. The
 *  default chart hugs at 200px, so inside a filling frame it leaves an empty
 *  band under it. A component either grows to fill, or hugs and is
 *  shrink-wrapped, and a slot passes data and callbacks only, never options
 *  (Adlai, 2026-12-21). The container must have a definite size (see
 *  `ScrubChart.chartHeight`). Additive: `chartHeight` stays a prop of the
 *  other variants, which callers pass today. */
export const FillCashflowScrubChart: Component<FillCashflowScrubChartDataProps> = (
  props,
) => <CashflowScrubChart {...props} chartHeight="fill" />;
