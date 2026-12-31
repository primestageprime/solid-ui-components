// ============================================
// BandedSeriesChart — Composite (Depth 2).
// Tags: shows:chart, shows:sparkline, data:time-series, data:range, does:view, does:select
// Composes Chart, Grid, XAxis, YAxis, XSpan, AreaSeries, LineSeries,
// ReferenceLine, Crosshair, DragRangeSelect and ChartTooltip. Owns no CSS.
//
// One or more series over a numeric x axis, read against a band of normal
// values (an "expected" range, drawn as two dashed lines), vertical markers
// (start, end) and a stretch in focus: the lines are in colour inside it and
// muted grey outside (time before and after a session). The same picture at
// three sizes: a sparkline in a tile, a full chart with axes, a brushable
// readout in a dialog; and with several series it overlays them.
//
// One meaning per mark, so a reader never has to ask what a shade is for: the
// only wash on the plot is the selection, in the accent as every SUI chart
// selects (DragRangeSelect's default), whether a drag in progress or a
// `selection` the caller holds. The band follows Sparkline's goal rule and
// DistributionSparkline's dashed band rules; the muted line, the muted
// forecast in BalanceReviewChart. Every slot is an
// existing Chart slot; this composite decides their order and colours and
// fits the y domain to the series inside the x window (`fitYDomain`). A NaN y
// breaks a line. With `offScaleMarks`, a held `yDomain` narrower than the data
// shows where the first series leaves it and comes back (`ExcursionMarks`,
// triangles just outside the plot), and the series and envelope end exactly
// at the plot edge (`ExactPlotClip`). `markerCaptions: "above"` seats marker
// labels above the plot, clear of the data.
// ============================================
import { directedHeight } from "../Chart/orientation";
import { find } from "../../fn";
import { useTimeDirection } from "../../internal/layout/useTimeDirection";
import type { TimeDirection } from "../../internal/layout/timeDirection";
import { For, Show, createMemo, type Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps, splitProps } from "../../internal/solid-compat";
import type { Tone } from "../../types";
import { Chart } from "../Chart/Chart";
import { Grid } from "../Chart/Grid";
import { XAxis, YAxis } from "../Chart/Axes";
import { AreaSeries, LineSeries, ReferenceLine } from "../Chart/Series";
import { XSpan } from "../Chart/XSpan";
import { Crosshair } from "../Chart/Crosshair";
import { DragRangeSelect } from "../Chart/DragRangeSelect";
import { ChartTooltip } from "../Chart/Tooltip";
import { ExcursionMarks } from "../Chart/ExcursionMarks";
import { ExactPlotClip } from "../Chart/ExactPlotClip";
import type { Margin } from "../Chart/context";
import { filter, map } from "../../fn";
import {
  type BandedEnvelopePoint,
  type BandedPoint,
  type BandedRange,
  bandEdgesInside,
  fitYDomain,
  pointsWithin,
} from "./bandedGeometry";

export type {
  BandedEnvelopePoint,
  BandedPoint,
  BandedRange,
} from "./bandedGeometry";

/** One line. `color` is any SVG paint; the first series defaults to the accent. */
export interface BandedSeries {
  id: string;
  points: readonly BandedPoint[];
  color?: string;
}

/** A shaded stretch of x, under everything else. */
export interface BandedSpan {
  from: number;
  to: number;
  tone?: Tone;
  label?: string;
}

/** A vertical rule at one x (a start, an end, an alignment anchor). */
export interface BandedMarker {
  x: number;
  label?: string;
}

export interface BandedSeriesChartProps {
  /** Which way time runs. Unset: down on a phone (640px and under), right
   *  otherwise (the layout law). */
  direction?: TimeDirection;
  series: readonly BandedSeries[];
  /** The x window drawn. Points outside it are clipped. */
  xDomain: [number, number];
  /** Held y domain. Omitted, it fits the series inside `xDomain` and both edges of `band`, so the band's two lines are always on the plot. */
  yDomain?: [number, number];
  /** Triangles just outside the plot where the first series leaves `yDomain` and comes back, and the series and envelope clipped exactly to the plot. For a held `yDomain` narrower than the data (a robust fit). Default false. */
  offScaleMarks?: boolean;
  /** Where marker labels sit (axes only): `"inside"` the plot top (default) or `"above"` it, clear of the data. `"above"` adds 10px to the top margin. */
  markerCaptions?: "inside" | "above";
  /** The band of normal values, drawn as two dashed green lines. A fitted y domain always takes in both edges; a held one draws whichever fall inside it. */
  band?: BandedRange;
  /** Shaded stretches of x, under everything else. Kept for callers that need one; a chart reads clearest with none. */
  spans?: readonly BandedSpan[];
  markers?: readonly BandedMarker[];
  /** The stretch of x drawn in colour. Outside it each line is muted grey (time before and after a session). Omitted, every line is in colour throughout. */
  focus?: readonly [number, number];
  /** A selected stretch of x, washed in the accent like a drag in progress (DragRangeSelect's default): the only wash on the plot. */
  selection?: { from: number; to: number };
  /** A spread drawn as a grey wash between `lo` and `hi` under the lines: the min–max across several series, or each bucket's own min–max. A NaN breaks it. It does not widen the fitted y domain. */
  envelope?: readonly BandedEnvelopePoint[];
  xTickFormat?: (x: number) => string;
  /** Where the x ticks go. Omitted, the scale picks round values of x. Give them when x is labelled relative to an anchor (`xTickFormat`), so the ticks are round from that anchor. */
  xTickValues?: readonly number[];
  yTickFormat?: (y: number) => string;
  /** Provided, the reader can drag across the plot; fires once on release with the x range. */
  onSelectRange?: (from: number, to: number) => void;
  /** Fires on every change of a drag in progress. */
  onSelectRangePreview?: (from: number, to: number) => void;
  /** Provided, clicking the plot reports the x under the pointer. */
  onPick?: (x: number) => void;
  /** Hover readout for the FIRST series' nearest point. */
  tooltip?: (point: BandedPoint) => JSX.Element;
  /** A heading over the plot, also the SVG `<title>`. Omit in a tile that labels itself. */
  title?: string;
  class?: string;
  // ── overrides, baked by the variants ──
  width?: number;
  height?: number;
  /** Draw the axes and grid. Default false (a sparkline). */
  axes?: boolean;
  strokeWidth?: number;
  margin?: Partial<Margin>;
  /** Draw at the measured size of a parent with a definite height, instead of scaling a viewBox. */
  fill?: boolean;
  /** Draw at the measured width of the parent and exactly `height` px tall, one unit per px, so a strip keeps its height in any row and its text and strokes their natural size. */
  fixedHeight?: boolean;
  /** The title's size, as `Chart`'s `titleSize`. */
  titleSize?: "md" | "sm";
}

export interface BandedSeriesChartOverrides {
  width?: number;
  height?: number;
  axes?: boolean;
  strokeWidth?: number;
  margin?: Partial<Margin>;
  fill?: boolean;
  fixedHeight?: boolean;
  titleSize?: "md" | "sm";
  direction?: TimeDirection;
}

export type BandedSeriesChartDataProps = Omit<
  BandedSeriesChartProps,
  keyof BandedSeriesChartOverrides
>;

const SPARK_MARGIN: Margin = { top: 3, right: 1, bottom: 3, left: 1 };
const AXES_MARGIN: Margin = { top: 14, right: 16, bottom: 26, left: 58 };
/** Extra top margin for marker captions seated above the plot. */
const CAPTION_ABOVE_ROOM = 10;
/** Running down, marker labels stand right of the plot and need this much. */
const DOWN_MARKER_ROOM = 72;
const BAND_FILL = "var(--sui-success)";
const SERIES_FALLBACK = "var(--sui-accent)";
const MARKER_STROKE = "var(--sui-text-muted)";
/** Secondary, not muted: the line outside the focus is still data, and must read on a dark theme. */
const UNFOCUSED_STROKE = "var(--sui-text-secondary)";

const ENVELOPE_FILL = "var(--sui-text-muted)";

const xOf = (p: { x: number }) => p.x;
const yOf = (p: BandedPoint) => p.y;

export const BandedSeriesChart: Component<BandedSeriesChartProps> = (raw) => {
  const direction = useTimeDirection(() => props.direction ?? (props.axes ? undefined : "right"));
  const props = mergeProps(
    { width: 320, height: 64, axes: false, strokeWidth: 1.25 },
    raw,
  );
  const [local] = splitProps(props, ["series", "xDomain", "yDomain", "band"]);
  const yDomain = createMemo<[number, number]>(
    () =>
      local.yDomain ??
      fitYDomain(
        map((s) => s.points, local.series),
        local.xDomain,
        local.band ? [local.band.min, local.band.max] : [],
      ),
  );
  const margin = () => {
    const base = props.axes ? AXES_MARGIN : SPARK_MARGIN;
    const above =
      props.axes && props.markerCaptions === "above"
        ? { top: base.top + CAPTION_ABOVE_ROOM }
        : {};
    const beside =
      direction() === "down" && find((m: BandedMarker) => m.label !== undefined, props.markers ?? [])
        ? { top: DOWN_MARKER_ROOM }
        : {};
    return { ...base, ...above, ...beside, ...props.margin };
  };
  const colorOf = (s: BandedSeries, i: number) =>
    s.color ?? (i === 0 ? SERIES_FALLBACK : `var(--sui-series-${(i % 8) + 1})`);
  const first = () => local.series[0];
  // Running down, a preset's short height is all the room time has: double it.
  const tall = () =>
    directedHeight(props.height, direction(), Math.max(props.height * 2, 320));
  /** With `offScaleMarks`, children end exactly at the plot edge, where the triangles' bases sit. */
  const Clipped = (p: { children: JSX.Element }) => (
    <Show when={props.offScaleMarks} fallback={p.children}>
      <ExactPlotClip>{p.children}</ExactPlotClip>
    </Show>
  );

  return (
    <Chart
      direction={direction()}
      responsive={!props.fill && !props.fixedHeight}
      fill={props.fill || props.fixedHeight}
      style={props.fixedHeight ? { height: `${tall()}px` } : undefined}
      width={props.width}
      height={props.fill ? props.height : tall()}
      xDomain={local.xDomain}
      yDomain={yDomain()}
      margin={margin()}
      title={props.title}
      titleAlign="start"
      titleSize={props.titleSize}
      // A brush drags along time, which is then the page's scroll.
      class={`${props.onSelectRange ? "sui-chart--brush " : ""}${props.class ?? ""}`}
      onPick={props.onPick ? (x) => props.onPick?.(Number(x)) : undefined}
    >
      <For each={props.spans ?? []}>
        {(s) => <XSpan from={s.from} to={s.to} tone={s.tone} label={s.label} />}
      </For>
      <Show when={props.selection}>
        {(sel) => <XSpan from={sel().from} to={sel().to} tone="accent" />}
      </Show>
      <Show when={local.band}>
        {(band) => (
          <For each={bandEdgesInside(band(), yDomain())}>
            {(v) => (
              <ReferenceLine
                orientation="horizontal"
                value={v}
                color={BAND_FILL}
                strokeDasharray="4 3"
                opacity={0.75}
              />
            )}
          </For>
        )}
      </Show>
      <Clipped>
        <Show when={props.envelope}>
          {(env) => (
            <AreaSeries
              data={env()}
              x={xOf}
              y={(p) => p.hi}
              lower={(p) => p.lo}
              fill={ENVELOPE_FILL}
              fillOpacity={0.18}
            />
          )}
        </Show>
      </Clipped>
      <Show when={props.axes}>
        <Grid />
        <XAxis
          tickFormat={props.xTickFormat}
          tickValues={props.xTickValues as number[] | undefined}
        />
        <YAxis tickFormat={props.yTickFormat} />
      </Show>
      <For each={props.markers ?? []}>
        {(m) => (
          <ReferenceLine
            orientation="vertical"
            value={m.x}
            label={props.axes ? m.label : undefined}
            labelSeat={props.markerCaptions}
            color={MARKER_STROKE}
            strokeDasharray="3 3"
          />
        )}
      </For>
      <Clipped>
        <For each={local.series}>
          {(s, i) => (
            <Show
              when={props.focus}
              fallback={
                <LineSeries
                  data={s.points}
                  x={xOf}
                  y={yOf}
                  stroke={colorOf(s, i())}
                  strokeWidth={props.strokeWidth}
                />
              }
            >
              {(f) => (
                <>
                  <LineSeries
                    data={s.points}
                    x={xOf}
                    y={yOf}
                    stroke={UNFOCUSED_STROKE}
                    strokeWidth={props.strokeWidth}
                    class="sui-chart__line--unfocused"
                  />
                  <LineSeries
                    data={pointsWithin(s.points, f()[0], f()[1])}
                    x={xOf}
                    y={yOf}
                    stroke={colorOf(s, i())}
                    strokeWidth={props.strokeWidth}
                  />
                </>
              )}
            </Show>
          )}
        </For>
      </Clipped>
      <Show when={props.offScaleMarks && first()}>
        {(s) => (
          <ExcursionMarks
            points={s().points}
            yDomain={yDomain()}
            xDomain={local.xDomain}
          />
        )}
      </Show>
      <Show when={props.onSelectRange || props.onSelectRangePreview}>
        <DragRangeSelect
          onRange={(a, b) =>
            props.onSelectRange?.(Math.min(a, b), Math.max(a, b))
          }
          onRangePreview={(a, b) =>
            props.onSelectRangePreview?.(Math.min(a, b), Math.max(a, b))
          }
        />
      </Show>
      <Show when={props.tooltip && first()}>
        {(s) => (
          <>
            <Crosshair
              series={[
                {
                  data: filter((p) => Number.isFinite(p.y), s().points),
                  x: xOf,
                  y: yOf,
                  stroke: colorOf(s(), 0),
                },
              ]}
            />
            <ChartTooltip data={s().points} x={xOf}>
              {(p) => props.tooltip?.(p)}
            </ChartTooltip>
          </>
        )}
      </Show>
    </Chart>
  );
};

/** Factory: bake the overrides, keep the data runtime. */
export function createBandedSeriesChart(
  defaults: BandedSeriesChartOverrides,
): Component<BandedSeriesChartDataProps> {
  return (props) => <BandedSeriesChart {...mergeProps(defaults, props)} />;
}
