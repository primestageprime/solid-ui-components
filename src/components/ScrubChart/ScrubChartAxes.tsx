// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// ScrubChartAxes — Structural (Depth 1). SVG chart-chrome render fragments; composes no library components.
// ScrubChart — chart-chrome render fragments: <ScrubChartAxes> (the
// ticks + labels of both axes), <ScrubChartAxisLines> (their two lines), <ScrubChartGrid> (opt-in
// horizontal rules at the same y-ticks) and <ScrubChartHighlights> (opt-in
// shaded bands over cell ranges). The first three share the tick geometry; the
// last takes band geometry instead, and lives here because it is the same
// KIND of thing — presentation the parent hands finished numbers to. They
// render in DIFFERENT layers (see each fragment's doc).
//
// Split out of ScrubChart.tsx verbatim so the parent's render body stays
// readable. This is pure presentation: it owns NO state and reads NO signals
// of its own — every value it needs (frame size, plot bounds, the computed
// tick arrays, the y-label formatter) arrives as a REACTIVE ACCESSOR prop.
// Passing accessors (not snapshot values) is deliberate: the parent's signals
// keep driving updates through these thunks, so nothing here goes stale when
// the chart resizes or the ticks recompute. The component simply re-reads its
// accessors inside the JSX.
//
// Visibility is the caller's job — ScrubChart wraps <ScrubChartAxes> in the
// same `chartWidth > 0 && (yScale || xTicks.length)` <Show> guard the inline
// SVG used, so this fragment always renders with a positive frame.
// ============================================

import { attrValue } from "../../internal/solid-compat";
import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  X_LABEL_BASELINE_GAP,
  X_TICK_LENGTH,
  clampLabelBaseline,
  yLabelFloor,
} from "./helpers";

/** One y-axis tick: its data value + the pixel y it maps to. */
export interface ScrubChartYTick {
  value: number;
  y: number;
}

/** One x-axis tick: its pixel x + the pre-formatted label. */
export interface ScrubChartXTick {
  x: number;
  label: string;
}

/**
 * Props are accessor thunks so the parent's reactivity flows through
 * unbroken. `yScaleActive` distinguishes "y-axis present" (draw the y line +
 * ticks) from "no y-domain" without leaking the d3 scale itself.
 */
export interface ScrubChartAxesProps {
  chartWidth: () => number;
  chartHeight: () => number;
  plotLeft: () => number;
  plotTop: () => number;
  plotRight: () => number;
  plotBottom: () => number;
  yScaleActive: () => boolean;
  /** Does the y-fit control hold the origin corner? True lifts the lowest y
   *  label clear of the button — see `yLabelFloor` in helpers.ts. */
  yFitCorner: () => boolean;
  yTicks: () => ScrubChartYTick[];
  xTicks: () => ScrubChartXTick[];
  formatY: () => (value: number) => string;
  /** Draw the x labels in the accent at weight 700 (`highlightXAxis`). The
   *  y labels never take it. */
  highlightX: () => boolean;
  /** Draw the x tick marks without their labels (`hideXLabels`). */
  hideXLabels: () => boolean;
}

/**
 * Props for the gridline fragment. It takes the SAME `yTicks` accessor the
 * axes take, so a rule can never sit where no label is.
 */
export interface ScrubChartGridProps {
  chartWidth: () => number;
  chartHeight: () => number;
  plotLeft: () => number;
  plotRight: () => number;
  yTicks: () => ScrubChartYTick[];
}

/**
 * Horizontal gridlines — one rule per y-axis tick, spanning the plot region
 * from `plotLeft` to `plotRight`. The same shape `Chart/Grid.tsx` draws for
 * the low-level chart kit, and styled to match it: solid `--sui-border`, 1px,
 * `crispEdges`, transparent to the pointer.
 *
 * A SEPARATE fragment from <ScrubChartAxes>, rendered in its own layer BENEATH
 * `renderChart`, because a gridline crosses the plot where the 4px axis stub
 * does not. The axes SVG paints AFTER the series on purpose (so labels stay
 * legible over any line bleed); a rule drawn there would sit on top of the
 * balance line instead of behind it.
 */
export const ScrubChartGrid = (props: ScrubChartGridProps): JSX.Element => (
  <svg
    class="sui-scrub-chart__grid"
    aria-hidden="true"
    viewBox={`0 0 ${props.chartWidth()} ${props.chartHeight()}`}
    preserveAspectRatio="none"
  >
    <For each={props.yTicks()}>
      {(tick) => (
        <line
          class="sui-scrub-chart__grid-line"
          x1={props.plotLeft()}
          x2={props.plotRight()}
          y1={tick.y}
          y2={tick.y}
        />
      )}
    </For>
  </svg>
);

/**
 * Props for the highlight-band fragment. `bands` arrive already clamped and
 * already converted to pixels by the parent — this fragment does no geometry
 * of its own, so the index → pixel map stays in one place.
 */
export interface ScrubChartHighlightsProps {
  chartWidth: () => number;
  chartHeight: () => number;
  plotTop: () => number;
  plotHeight: () => number;
  bands: () => { x: number; width: number; class?: string }[];
}

/**
 * Highlight bands — one translucent rect per caller-supplied cell range,
 * spanning the full plot height.
 *
 * Rendered in the BOTTOM layer of the frame: beneath <ScrubChartGrid> and
 * beneath `renderChart`. A band is background, so both the gridlines and the
 * series must read over it. The window band is the opposite case — it is drawn
 * ABOVE the series because it dims the slice it covers rather than backing it.
 *
 * The default fill and opacity are PRESENTATION ATTRIBUTES, not a rule in
 * ScrubChart.css, because a band's whole point is that a caller recolours one.
 * A base rule and a caller's class are both single-class selectors, so the
 * winner would be whichever stylesheet the bundler happened to emit last — and
 * with the library's CSS imported after the app's, every band would render the
 * same neutral no matter what class it carried. A presentation attribute
 * carries lower priority than ANY author rule, so the caller's class always
 * wins. Themes reach the same defaults through the two CSS variables.
 */
export const ScrubChartHighlights = (
  props: ScrubChartHighlightsProps,
): JSX.Element => (
  <svg
    class="sui-scrub-chart__highlights"
    aria-hidden="true"
    viewBox={`0 0 ${props.chartWidth()} ${props.chartHeight()}`}
    preserveAspectRatio="none"
  >
    <For each={props.bands()}>
      {(band) => (
        <rect
          class={`sui-scrub-chart__highlight${band.class ? ` ${band.class}` : ""}`}
          x={band.x}
          y={props.plotTop()}
          width={band.width}
          height={props.plotHeight()}
          fill="var(--sui-scrub-chart-highlight-fill, var(--sui-text-muted))"
          opacity="var(--sui-scrub-chart-highlight-opacity, 0.1)"
        />
      )}
    </For>
  </svg>
);

/**
 * The two axis lines, in the layer of the gridlines: under the plot. A data line
 * that lies on an axis then paints over it, as it does over a gridline. The ticks
 * and the labels stay in <ScrubChartAxes>, above the plot.
 */
export const ScrubChartAxisLines = (
  props: Pick<
    ScrubChartAxesProps,
    | "chartWidth"
    | "chartHeight"
    | "plotLeft"
    | "plotTop"
    | "plotRight"
    | "plotBottom"
    | "yScaleActive"
    | "xTicks"
  >,
): JSX.Element => (
  <svg
    class="sui-scrub-chart__axis-lines"
    aria-hidden="true"
    viewBox={`0 0 ${props.chartWidth()} ${props.chartHeight()}`}
    preserveAspectRatio="none"
  >
    <Show when={props.yScaleActive()}>
      <line
        class="sui-scrub-chart__axis-line"
        x1={props.plotLeft()}
        x2={props.plotLeft()}
        y1={props.plotTop()}
        y2={props.plotBottom()}
      />
    </Show>
    <Show when={props.xTicks().length > 0}>
      <line
        class="sui-scrub-chart__axis-line"
        x1={props.plotLeft()}
        x2={props.plotRight()}
        y1={props.plotBottom()}
        y2={props.plotBottom()}
      />
    </Show>
  </svg>
);

export const ScrubChartAxes = (props: ScrubChartAxesProps): JSX.Element => (
  <svg
    class="sui-scrub-chart__axes"
    role="img"
    aria-label="Chart axes"
    viewBox={`0 0 ${props.chartWidth()} ${props.chartHeight()}`}
    preserveAspectRatio="none"
  >
    <Show when={props.yScaleActive()}>
      <For each={props.yTicks()}>
        {(tick) => (
          <>
            <line
              class="sui-scrub-chart__tick"
              x1={props.plotLeft() - 4}
              x2={props.plotLeft()}
              y1={tick.y}
              y2={tick.y}
            />
            {/* The label's y is CLAMPED; the tick and the gridline above
                keep `tick.y`. A tick on the domain end sits on `plotTop` (or
                on `plotBottom`), and a label centred there loses its outer
                half to the frame edge, or to the y-fit button in the origin
                corner. See `clampLabelBaseline` and `yLabelFloor` in
                helpers.ts. */}
            <text
              class="sui-scrub-chart__label sui-scrub-chart__label--y"
              x={props.plotLeft() - 6}
              y={clampLabelBaseline(
                tick.y,
                yLabelFloor(
                  props.chartHeight(),
                  props.plotBottom(),
                  props.yFitCorner(),
                ),
              )}
              text-anchor="end"
              dominant-baseline="central"
            >
              {props.formatY()(tick.value)}
            </text>
          </>
        )}
      </For>
    </Show>
    <Show when={props.xTicks().length > 0}>
      <For each={props.xTicks()}>
        {(tick) => (
          <>
            <line
              class="sui-scrub-chart__tick"
              x1={tick.x}
              x2={tick.x}
              y1={props.plotBottom()}
              y2={props.plotBottom() + X_TICK_LENGTH}
            />
            <Show when={!props.hideXLabels()}>
              <text
                class={["sui-scrub-chart__label sui-scrub-chart__label--x", { "sui-scrub-chart__label--highlight": props.highlightX() }]}
                data-highlight={attrValue(props.highlightX() ? "" : undefined)}
                x={tick.x}
                y={props.plotBottom() + X_LABEL_BASELINE_GAP}
                text-anchor="middle"
                dominant-baseline="hanging"
              >
                {tick.label}
              </text>
            </Show>
          </>
        )}
      </For>
    </Show>
  </svg>
);
