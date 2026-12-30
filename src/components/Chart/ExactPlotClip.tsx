// ============================================
// ExactPlotClip — Structural (Depth 1). SVG chart slot wrapper; composes no library components.
// Tags: shows:mark, does:view, role:slot
//
// Clips its children to the plot EXACTLY. The Chart's own plot clip is
// inflated (PLOT_CLIP_INFLATE_Y) above and below the plot so glyphs centred
// on an edge draw whole; a series inside it draws up to that far past the
// edge. Wrap a series in this to end it at the edge, e.g. under
// `ExcursionMarks`, whose triangles sit in that band. Nested clips intersect,
// so the series keeps the Chart's clip as well.
// ============================================
import type { JSX } from "@solidjs/web";
import { createUniqueId } from "solid-js";
import { useChart } from "./context";

export function ExactPlotClip(props: { children: JSX.Element }) {
  const ctx = useChart();
  const id = `sui-chart-exact-clip-${createUniqueId()}`;
  return (
    <>
      <defs>
        <clipPath id={id}>
          <rect
            x={0}
            y={0}
            width={ctx.innerWidth()}
            height={ctx.innerHeight()}
          />
        </clipPath>
      </defs>
      <g class="sui-chart__exact-clip" clip-path={`url(#${id})`}>
        {props.children}
      </g>
    </>
  );
}
