// The chart's marks and what the pointer reads (Depth 0, parts of
// MonthlyProfitLossChart). Each draws what `./marks` laid out.
import { filter, join, map } from "../../fn";
import { attrValue } from "../../internal/solid-compat";
import { type Component, createUniqueId, For, Show } from "solid-js";
import { CategoryGlyph } from "../CategoryMark";
import type { AverageLine, Bar, Trace } from "./marks";
import { LABEL_LINE } from "./marks";
import type { Plot } from "./PlotFrame";

/** How a category stands while one is in the spotlight. */
export type Emphasis = (id: string) => "lit" | "dim" | undefined;

export interface PlotMarksProps {
  readonly plot: Plot;
  readonly bars: readonly Bar[];
  readonly averages: readonly AverageLine[];
  readonly traces: readonly Trace[];
  readonly emphasis: Emphasis;
}

/** Bottom to top: average lines, bars, series lines, markers. */
export const PlotMarks: Component<PlotMarksProps> = (props) => {
  const hatch = `sui-pnl-chart-hatch-${createUniqueId()}`;
  const dim = (id: string): number => (props.emphasis(id) === "dim" ? 0.16 : 1);
  return (
    <>
      <defs>
        <pattern
          id={hatch}
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            class="sui-pnl-hatch"
            x1="0"
            y1="0"
            x2="0"
            y2="5"
            stroke-width="1.5"
          />
        </pattern>
      </defs>
      <For each={props.averages}>
        {(a) => (
          <line
            class="sui-pnl-chart__average"
            data-average={attrValue(a.id)}
            data-emphasis={attrValue(props.emphasis(a.id))}
            x1={props.plot.left()}
            x2={props.plot.right()}
            y1={a.y}
            y2={a.y}
            stroke={a.mark.color}
            stroke-dasharray="5 3"
            stroke-width={props.emphasis(a.id) === "lit" ? 1.75 : 1.25}
          />
        )}
      </For>
      <For each={props.bars}>
        {(b) => (
          <g
            data-bar={`${b.category.id}|${b.month.month}`}
            opacity={dim(b.category.id) * (b.month.off ? 0.45 : 1)}
          >
            <For each={b.segs}>
              {(s) => (
                <>
                  <rect
                    class="sui-pnl-chart__slice"
                    data-seg={attrValue(s.kind)}
                    x={b.x}
                    y={s.y}
                    width={b.w}
                    height={s.h}
                    stroke-width={b.w > 6 ? 1 : 0.5}
                  />
                  <Show when={s.kind === "loss"}>
                    <rect
                      x={b.x}
                      y={s.y}
                      width={b.w}
                      height={s.h}
                      fill={`url(#${hatch})`}
                    />
                  </Show>
                </>
              )}
            </For>
          </g>
        )}
      </For>
      <For each={props.traces}>
        {(t) => (
          <polyline
            class="sui-pnl-chart__series"
            data-series-line={attrValue(t.id)}
            data-emphasis={attrValue(props.emphasis(t.id))}
            points={join(
              " ",
              map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`, t.pts),
            )}
            stroke={t.mark.color}
            stroke-width={props.emphasis(t.id) === "lit" ? 2 : 1.5}
          />
        )}
      </For>
      <For each={props.bars}>
        {(b) => (
          <g
            data-marker={`${b.category.id}|${b.month.month}`}
            data-solid={attrValue(b.month.netCents >= 0 ? "" : undefined)}
            opacity={dim(b.category.id)}
          >
            <CategoryGlyph
              look={b.mark}
              cx={b.cx}
              cy={b.my}
              s={b.s}
              outline={b.month.netCents < 0}
            />
          </g>
        )}
      </For>
    </>
  );
};

export interface AverageLabelsProps {
  readonly plot: Plot;
  readonly averages: readonly AverageLine[];
  /** In the right gutter, name over figure; else one line at the plot's right edge. */
  readonly outside: boolean;
  readonly emphasis: Emphasis;
}

/**
 * The averages' names, in ONE COLOUR: the category's colour stays on the
 * lines, the markers and the leaders. A leader ties a label to its line. In
 * the gutter every label has one. Inside the plot a label stands just above
 * its own line, and only one pushed off it by a close neighbour needs it.
 */
export const AverageLabels: Component<AverageLabelsProps> = (props) => {
  const right = (): number => props.plot.right();
  return (
    <>
      <For each={filter((a) => props.outside || a.nudged, props.averages)}>
        {(a) => (
          <line
            class="sui-pnl-chart__leader"
            data-average-leader={attrValue(a.id)}
            data-emphasis={attrValue(props.emphasis(a.id))}
            x1={props.outside ? right() : right() - 2}
            y1={a.y}
            x2={props.outside ? right() + 4.5 : right() - 2}
            y2={a.labelY - 3}
            stroke={a.mark.color}
            stroke-width={1.25}
          />
        )}
      </For>
      <For each={props.averages}>
        {(a) => (
          <g
            class="sui-pnl-chart__average-name"
            data-average-label={attrValue(a.id)}
            data-emphasis={attrValue(props.emphasis(a.id))}
          >
            <For each={a.words}>
              {(line, i) => (
                <text
                  x={props.outside ? right() + 6 : right() - 4}
                  y={a.labelY + i() * LABEL_LINE}
                  text-anchor={props.outside ? "start" : "end"}
                  font-weight={i() === 0 && a.words.length > 1 ? 600 : 400}
                >
                  {line}
                </text>
              )}
            </For>
          </g>
        )}
      </For>
    </>
  );
};

export interface PointerTargetsProps {
  readonly plot: Plot;
  readonly bars: readonly Bar[];
  readonly averages: readonly AverageLine[];
  readonly onAverage: (id: string, e: PointerEvent) => void;
  readonly onAverageDown: (id: string, e: PointerEvent) => void;
  readonly onBar: (bar: Bar, e: PointerEvent) => void;
  readonly onBarDown: (bar: Bar, e: PointerEvent) => void;
  readonly onLeave: (e: PointerEvent) => void;
}

/** What the pointer reads: an average line, then (on top) each bar. */
export const PointerTargets: Component<PointerTargetsProps> = (props) => (
  <>
    <For each={props.averages}>
      {(a) => (
        <line
          class="sui-pnl-chart__average-hit"
          x1={props.plot.left()}
          x2={props.plot.right()}
          y1={a.y}
          y2={a.y}
          stroke-width={10}
          onPointerEnter={(e) => props.onAverage(a.id, e)}
          onPointerLeave={(e) => props.onLeave(e)}
          onPointerDown={(e) => props.onAverageDown(a.id, e)}
        />
      )}
    </For>
    <For each={props.bars}>
      {(b) => (
        <rect
          class="sui-pnl-chart__bar-hit"
          data-hit={`${b.category.id}|${b.month.month}`}
          x={b.hit.x}
          y={b.hit.y}
          width={b.hit.w}
          height={b.hit.h}
          onPointerMove={(e) => props.onBar(b, e)}
          onPointerLeave={(e) => props.onLeave(e)}
          onPointerDown={(e) => props.onBarDown(b, e)}
        />
      )}
    </For>
  </>
);
