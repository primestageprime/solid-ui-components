// ============================================
// ScatterChart — Composite (Depth 2)
// Tags: shows:chart, shows:scatter, shows:tooltip, does:hover, does:view, data:list, role:panel
// Composes ReadoutPlot (Chart + axes + ChartTooltip) + CategoryGlyph.
//
// One mark per item, in its category's shape and colour. Hover, a tap or the
// arrow keys read a mark (ReadoutPlot). The axes come from the caller's
// `yMax` (and `xMax`), so data that changes moves the marks and not the
// scale; a mark past the end of an axis stands on that end.
//
// TWO VARIANTS, by what the x axis measures:
//   PercentScatterChart — 0 to 100%, always whole. Marks on 0 and on 100 fan
//                         out inward (spread.ts).
//   AmountScatterChart  — 0 to a round step at or above `xMax`, taller, and it
//                         can name its four quarters and draw a trend.
//
// A `yLine` alone is dashed. Lines that cut the plot into named quarters are
// solid, because the trend is the dashed line there.
//
// The caller computes every figure: medians, caps, the trend's ends and the
// words of a readout. This places marks.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, For, Show, createMemo } from "solid-js";
import { find, map, pipe } from "../../fn";
import { sortWith } from "../../fn/sortWith";
import {
  type MarkReadout,
  type PlotBox,
  type PlotMark,
  type PlotTick,
  ReadoutPlot,
  heldOn,
  plotAxis,
} from "../../internal/readoutPlot";
import { type CategoryLook, CategoryGlyph } from "../CategoryMark";
import { percentX } from "./spread";

export interface ScatterPoint {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly look: CategoryLook;
  /** What the point says when it is read. */
  readonly readout: MarkReadout;
  /** The point does not count: it stays in its place, faint. */
  readonly faded?: boolean;
}

/** A line across the plot at a figure, with its words. */
export interface ScatterLine {
  readonly at: number;
  readonly caption: string;
}

export interface ScatterQuarters {
  readonly topLeft: string;
  readonly topRight: string;
  readonly bottomLeft: string;
  readonly bottomRight: string;
}

export interface ScatterTrend {
  readonly from: { readonly x: number; readonly y: number };
  readonly to: { readonly x: number; readonly y: number };
}

interface ScatterCommon {
  /** What the chart shows, in words. */
  label: string;
  points: readonly ScatterPoint[];
  xTitle: string;
  yTitle: string;
  /** The largest value the y axis must hold. */
  yMax: number;
  yFormat: (value: number) => string;
  yLine?: ScatterLine;
}

export interface PercentScatterChartProps extends ScatterCommon {
  /** What 0% and 100% mean ("lost", "signed"), added to those two ticks on a wide chart. */
  ends?: readonly [zero: string, hundred: string];
}

export interface AmountScatterChartProps extends ScatterCommon {
  /** The largest value the x axis must hold. */
  xMax: number;
  xLine?: ScatterLine;
  /** The names of the four quarters that `xLine` and `yLine` make. */
  quarters?: ScatterQuarters;
  trend?: ScatterTrend;
}

const HALF_MARK = 2.8;
const RING = 7;
/** A pointer this near a mark reads it, in px. */
const REACH = 24;
const INSET = 6;
/** The room a quarter's name takes from the plot's edge. */
const NAME_ROOM = 20;
/** Under this plot width two quarters' names on one line would overprint. */
const NAMES_WIDTH = 320;

interface PlotProps extends ScatterCommon {
  height: number;
  xTop: number;
  xTicks: readonly PlotTick[];
  xOf: (point: ScatterPoint) => number;
  xLine?: ScatterLine;
  quarters?: ScatterQuarters;
  trend?: ScatterTrend;
}

const ScatterPlot: Component<PlotProps> = (p) => {
  const yTop = createMemo(() => plotAxis(p.yMax).top);
  const placed = createMemo(() =>
    pipe(
      p.points,
      map((point) => ({
        point,
        id: point.id,
        x: heldOn(p.xTop, p.xOf(point)),
        y: heldOn(yTop(), point.y),
        readout: point.readout,
      })),
      sortWith((a, b) => a.x - b.x || a.y - b.y),
    ),
  );

  const lineX = (box: PlotBox, line: ScatterLine): number =>
    box.x(heldOn(p.xTop, line.at));
  const lineY = (box: PlotBox, line: ScatterLine): number =>
    box.y(heldOn(yTop(), line.at));
  /** Above the line at its right end, or under it near the top; clear of the
   *  quarters' names at the two edges. */
  const yCaptionAt = (box: PlotBox, y: number): number => {
    const edge = p.quarters ? NAME_ROOM : 0;
    return y < edge + 14
      ? Math.max(y + 14, edge + 12)
      : Math.min(y - 5, box.height - edge);
  };
  const read = (id: string | null): PlotMark | undefined =>
    find((m: PlotMark) => m.id === id, placed());
  const markAt = (px: number, py: number, box: PlotBox): string | null =>
    placed().reduce<{ readonly id: string | null; readonly far: number }>(
      (best, m) => {
        const far = Math.hypot(box.x(m.x) - px, box.y(m.y) - py);
        return far <= best.far ? { id: m.id, far } : best;
      },
      { id: null, far: REACH },
    ).id;

  return (
    <ReadoutPlot
      label={p.label}
      height={p.height}
      xMax={p.xTop}
      yMax={p.yMax}
      yFormat={p.yFormat}
      xTicks={p.xTicks}
      xTitle={p.xTitle}
      yTitle={p.yTitle}
      marks={placed() satisfies readonly PlotMark[]}
      markAt={markAt}
    >
      {(box, active) => (
        <>
          {/* Lines, then marks, then words: a word's halo cuts what it crosses. */}
          <Show when={p.trend}>
            {(trend) => (
              // Its own viewport cuts the line at the plot's edge: an end held
              // on the axis would give the trend another slope.
              <svg
                width={box().width}
                height={box().height}
                overflow="hidden"
                aria-hidden="true"
              >
                <line
                  class="sui-readout-plot__trend"
                  x1={box().x(trend().from.x)}
                  y1={box().y(trend().from.y)}
                  x2={box().x(trend().to.x)}
                  y2={box().y(trend().to.y)}
                />
              </svg>
            )}
          </Show>
          <Show when={p.xLine}>
            {(line) => (
              <line
                class="sui-readout-plot__rule"
                x1={lineX(box(), line())}
                x2={lineX(box(), line())}
                y1={0}
                y2={box().height}
              />
            )}
          </Show>
          <Show when={p.yLine}>
            {(line) => (
              <line
                class={["sui-readout-plot__rule", { "sui-readout-plot__rule--dashed": !p.quarters }]}
                x1={0}
                x2={box().width}
                y1={lineY(box(), line())}
                y2={lineY(box(), line())}
              />
            )}
          </Show>
          <For each={placed()}>
            {(m) => (
              <g opacity={m.point.faded ? 0.15 : 0.85} data-point={attrValue(m.id)}>
                <CategoryGlyph
                  look={m.point.look}
                  cx={box().x(m.x)}
                  cy={box().y(m.y)}
                  s={HALF_MARK}
                />
              </g>
            )}
          </For>
          <Show when={p.xLine}>
            {(line) => (
              <text
                class="sui-readout-plot__caption"
                x={lineX(box(), line())}
                y={-5}
                text-anchor="middle"
              >
                {line().caption}
              </text>
            )}
          </Show>
          <Show when={p.yLine}>
            {(line) => (
              <text
                class="sui-readout-plot__caption"
                x={box().width - INSET}
                y={yCaptionAt(box(), lineY(box(), line()))}
                text-anchor="end"
              >
                {line().caption}
              </text>
            )}
          </Show>
          <Show when={box().width >= NAMES_WIDTH && p.quarters}>
            {(q) => (
              <>
                <text class="sui-readout-plot__caption" x={INSET} y={12}>
                  {q().topLeft}
                </text>
                <text
                  class="sui-readout-plot__caption"
                  x={box().width - INSET}
                  y={12}
                  text-anchor="end"
                >
                  {q().topRight}
                </text>
                <text
                  class="sui-readout-plot__caption"
                  x={INSET}
                  y={box().height - INSET}
                >
                  {q().bottomLeft}
                </text>
                <text
                  class="sui-readout-plot__caption"
                  x={box().width - INSET}
                  y={box().height - INSET}
                  text-anchor="end"
                >
                  {q().bottomRight}
                </text>
              </>
            )}
          </Show>
          <Show when={read(active())}>
            {(m) => (
              <circle
                class="sui-readout-plot__ring"
                cx={box().x(m().x)}
                cy={box().y(m().y)}
                r={RING}
              />
            )}
          </Show>
        </>
      )}
    </ReadoutPlot>
  );
};

const PERCENTS = [0, 20, 40, 60, 80, 100] as const;

const percentTicks = (
  ends: PercentScatterChartProps["ends"],
): readonly PlotTick[] =>
  map((at: number) => {
    const word = at === 0 ? ends?.[0] : at === 100 ? ends?.[1] : undefined;
    return { at, label: word ? `${at}% ${word}` : `${at}%`, narrow: `${at}%` };
  }, PERCENTS);

/** Points on a scale from 0 to 100%. */
export const PercentScatterChart: Component<PercentScatterChartProps> = (
  props,
) => (
  <ScatterPlot
    {...props}
    height={210}
    xTop={100}
    xTicks={percentTicks(props.ends)}
    xOf={(point) => percentX(point.id, point.x)}
  />
);

/** Points on a scale from 0 to an amount. Its plot is as tall as SideSlider's track. */
export const AmountScatterChart: Component<AmountScatterChartProps> = (
  props,
) => {
  const axis = createMemo(() => plotAxis(props.xMax, 5));
  return (
    <ScatterPlot
      {...props}
      height={270}
      xTop={axis().top}
      xTicks={map((at: number) => ({ at, label: String(at) }), axis().ticks)}
      xOf={(point) => point.x}
    />
  );
};
