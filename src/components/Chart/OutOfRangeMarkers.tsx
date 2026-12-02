// lastReviewedAt: 2026-10-13
// lastReviewedBy: adlai.arnold
// ============================================
// OutOfRangeMarkers — Structural (Depth 1). SVG chart slot; composes no library components.
// Tags: shows:mark, does:view, data:series, role:slot
//
// A y domain that does not cover the data clips it. This slot marks the one
// value the reader cannot see at each clipped edge — the global PEAK past the
// plot top and the global TROUGH past the plot bottom — with a chevron at the
// edge and the compact value beside it. The decision is `outOfRange`
// (outOfRange.ts, pure); `CashflowScrubChart` draws the same marker on its
// own cell axis.
//
// `every` marks EVERY clipped pixel column instead: a chevron at the edge
// wherever a value goes past it, no value labels (`outOfRangeColumns`). This
// is the "off-scale triangles" a robust y-fit needs (jtf-ui's metric charts):
// the body of the data gets the axis, and each excursion still shows at its
// real time.
// ============================================
import { type Component, For, Show, createMemo } from "solid-js";
import { map } from "../../fn";
import type { Tone } from "../../types";
import { useChart } from "./context";
import { edgeLabelX, outOfRange, outOfRangeColumns } from "./outOfRange";

export interface OutOfRangePoint {
  readonly x: number;
  readonly y: number;
}

export interface OutOfRangeMarkersProps {
  /** Every drawn value, in data units: the candidates for an extreme. */
  points: readonly OutOfRangePoint[];
  /** The extreme's label. Required for the default (extremes) marks; `every` draws no labels. */
  format?: (value: number) => string;
  /** Mark every clipped pixel column (no labels) instead of the two extremes. */
  every?: boolean;
  /** The chevron's and the value's tone (src/types.ts). Default `muted`. */
  tone?: Tone;
  class?: string;
}

const CHEVRON = 5;
const LABEL_INSET = 16;

export const OutOfRangeMarkers: Component<OutOfRangeMarkersProps> = (props) => {
  const ctx = useChart();
  const edges = createMemo(() => {
    const xs = ctx.xScale();
    const ys = ctx.yScale();
    return outOfRange(
      map((p: OutOfRangePoint) => ({ x: xs(p.x), y: ys(p.y), value: p.y }), props.points),
      0,
      ctx.innerHeight(),
    );
  });
  const chevron = (x: number, edge: "top" | "bottom") =>
    edge === "top"
      ? `M ${x} 1 l 4 ${CHEVRON} l -8 0 Z`
      : `M ${x} ${ctx.innerHeight() - 1} l 4 -${CHEVRON} l -8 0 Z`;
  const labelX = (x: number) => edgeLabelX(x, 0, ctx.innerWidth());
  const columns = createMemo(() => {
    if (!props.every) return [];
    const xs = ctx.xScale();
    const ys = ctx.yScale();
    return outOfRangeColumns(
      map((p: OutOfRangePoint) => ({ x: xs(p.x), y: ys(p.y), value: p.y }), props.points),
      0,
      ctx.innerHeight(),
      0,
      ctx.innerWidth(),
    );
  });
  return (
    <g
      class={`sui-chart__out-of-range${props.class ? ` ${props.class}` : ""}`}
      data-tone={props.tone ?? "muted"}
    >
      <Show
        when={props.every}
        fallback={
          <>
          <Show when={edges().top}>
            {(m) => (
              <g class="sui-chart__out-of-range-edge" data-edge="top">
                <path
                  class="sui-chart__out-of-range-chevron"
                  d={chevron(m().x, "top")}
                />
                <text
                  class="sui-chart__out-of-range-label"
                  x={labelX(m().x)}
                  y={LABEL_INSET}
                  text-anchor="middle"
                >
                  {props.format?.(m().value)}
                </text>
              </g>
            )}
          </Show>
          <Show when={edges().bottom}>
            {(m) => (
              <g class="sui-chart__out-of-range-edge" data-edge="bottom">
                <path
                  class="sui-chart__out-of-range-chevron"
                  d={chevron(m().x, "bottom")}
                />
                <text
                  class="sui-chart__out-of-range-label"
                  x={labelX(m().x)}
                  y={ctx.innerHeight() - LABEL_INSET + 4}
                  text-anchor="middle"
                >
                  {props.format?.(m().value)}
                </text>
              </g>
            )}
          </Show>
          </>
        }
      >
        <For each={columns()}>
          {(m) => (
            <path
              class="sui-chart__out-of-range-chevron"
              data-edge={m.edge}
              d={chevron(m.x, m.edge)}
            />
          )}
        </For>
      </Show>
    </g>
  );
};
