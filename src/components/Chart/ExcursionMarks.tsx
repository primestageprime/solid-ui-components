// ============================================
// ExcursionMarks — Structural (Depth 1). SVG chart slot; composes no library components.
// Tags: shows:mark, does:view, data:series, role:slot
//
// A held y domain narrower than the data clips the line. This slot draws a
// small triangle just OUTSIDE the plot where the line leaves the domain and
// where it comes back: above the top line pointing up, below the bottom line
// pointing down. Its base sits ON the plot edge, so a line clipped exactly to
// the plot (`ExactPlotClip`) runs into the triangle's base. Two triangles that
// would overlap draw as one, in the middle. The decision is `excursions` +
// `mergeOverlapping` (excursions.ts, pure). Colour: the out-of-range tone
// classes `OutOfRangeMarkers` uses.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, For, createMemo } from "solid-js";
import { map } from "../../fn";
import type { Tone } from "../../types";
import { useChart } from "./context";
import {
  type Excursion,
  type ExcursionPoint,
  excursions,
  mergeOverlapping,
} from "./excursions";

export interface ExcursionMarksProps {
  /** The line's samples in data units, sorted by x. A NaN `y` is a gap. */
  points: readonly ExcursionPoint[];
  /** The y domain the plot draws. */
  yDomain: readonly [number, number];
  /** The x window the plot draws. */
  xDomain: readonly [number, number];
  /** The triangles' tone (src/types.ts). Default `accent`. */
  tone?: Tone;
}

/** Half the triangle's base, px. */
const HALF = 4;
/** The triangle's height, px. */
export const EXCURSION_MARK_RISE = 6;

export const ExcursionMarks: Component<ExcursionMarksProps> = (props) => {
  const ctx = useChart();
  const marks = createMemo(() => {
    const xs = ctx.xScale();
    return mergeOverlapping(
      map(
        (c: Excursion) => ({ x: xs(c.x), edge: c.edge }),
        excursions(props.points, props.yDomain, props.xDomain),
      ),
      HALF * 2,
    );
  });
  const path = (x: number, edge: "top" | "bottom") => {
    const base = edge === "top" ? 0 : ctx.innerHeight();
    const apex =
      edge === "top"
        ? -EXCURSION_MARK_RISE
        : ctx.innerHeight() + EXCURSION_MARK_RISE;
    return `M ${x - HALF} ${base} L ${x + HALF} ${base} L ${x} ${apex} Z`;
  };
  return (
    <g
      class="sui-chart__out-of-range sui-chart__excursions"
      data-tone={attrValue(props.tone ?? "accent")}
    >
      <For each={marks()}>
        {(m) => (
          <path
            class="sui-chart__out-of-range-chevron"
            data-edge={attrValue(m.edge)}
            d={path(m.x, m.edge)}
          />
        )}
      </For>
    </g>
  );
};
