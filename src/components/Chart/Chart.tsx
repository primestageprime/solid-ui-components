// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// Chart — Structural (Depth 1). SVG chart root; composes no library
// Tags: shows:chart, shows:scatter, does:click, does:hover, data:series, data:time-series, role:container
// components (slots arrive as caller children). Owns the single pointer
// listener on its <svg> (so per-slot listeners would clobber dispatch);
// slots read scales + pointer state via context.
import { trackedEffect, attrValue, onMount, splitProps } from "../../internal/solid-compat";
import { ownedRef, createSignal, onCleanup } from "../../internal/solid-compat";
import { type Component, Show, createMemo, createUniqueId } from "solid-js";
import type { JSX } from "@solidjs/web";
import { observeSize } from "../../internal/dom/observeSize";
import { insetSpan } from "../../internal/geometry/insetSpan";
import { safeSetPointerCapture } from "../../internal/pointer/safeSetPointerCapture";
import {
  ChartContext,
  type ChartContextValue,
  type DragRange,
  type Margin,
} from "./context";
import { linearScale, scaleTime, type Scale } from "./scales";
import { DEFAULT_GLYPH_SIZE } from "./shapes";
import type { Id } from "./slot-types";
import { hoverDayOf, type PlotLock } from "./plotLock";
import "./Chart.css";

/** What a pick carries besides the x value: where on the SCREEN it happened,
 *  so a consumer can seat a menu or a popover at the click without measuring
 *  the chart again, plus the raw event for anything else. */
export interface ChartPickMeta {
  readonly clientX: number;
  readonly clientY: number;
  readonly event: MouseEvent;
}

export interface ChartProps {
  width: number;
  height: number;
  /** Data domain on X. Accepts numbers (linear scale) or Dates (time scale). */
  xDomain: [number, number] | [Date, Date];
  /** Data domain on Y. */
  yDomain: [number, number];
  /** Plot-area inset. Default: { top: 8, right: 8, bottom: 28, left: 36 }. */
  margin?: Partial<Margin>;
  /**
   * Height (px) of a reserved annotation lane that sits in the TOP margin,
   * directly ABOVE the plot area. When > 0, slots like `<PinMarkers
   * lane="annotation">` and `<GhostArc anchor="above">` render into the
   * band (y ∈ [-annotationLaneHeight, 0] in plot-local coords) instead of
   * colliding with data inside the plot.
   *
   * The lane lives INSIDE the existing top margin — the caller is
   * responsible for sizing `margin.top` to leave room (typically
   * `margin.top >= annotationLaneHeight + a few px breathing room`). The
   * lane does NOT shrink `innerHeight`. Default 0 (lane disabled).
   */
  annotationLaneHeight?: number;
  /** Optional title. Rendered as an HTML `<div>` ABOVE the SVG (so it
   *  doesn't eat plot pixels) and ALSO surfaced as the SVG `<title>` for
   *  screen readers. */
  title?: string;
  /**
   * Scale the SVG to fill its container width (`width: 100%; height: auto`),
   * using `width`/`height` only as the `viewBox` aspect ratio. Removes the need
   * for the caller to measure the container. Default false (fixed pixel size).
   */
  responsive?: boolean;
  /**
   * Measure the container and draw at its size, one SVG unit per px, so text
   * and strokes keep their natural size at every box. `width`/`height` stand
   * in until the first measurement lands. The parent must have a definite
   * height (a `ChartFrame` body, a sized box); the root is `height: 100%` of
   * it, so the measurement cannot feed back. Wins over `responsive`.
   * Default false.
   */
  fill?: boolean;
  /** Where the title sits: `center` (default) or `start`, flush left over the plot like a tile heading. Additive. */
  titleAlign?: "center" | "start";
  /** The title's size: `md` (default) heads a chart; `sm` is a muted caption for a chart inside a tile that has its own heading. Additive. */
  titleSize?: "md" | "sm";
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
  /**
   * SHARED HOVER (owner, 2026-12-16). On a time axis, the chart publishes the
   * day under its pointer to this lock, and draws a rule at the day another
   * chart on the lock hovers. Its own slots still read only its own `hoverX`.
   * Insets are not touched: a chart joins those itself (`joinLockedAxis`).
   */
  hoverLock?: PlotLock;
  /**
   * Provided => clicking inside the PLOT AREA reports the x under the pointer.
   * Omitted => no click listener and no cursor change at all, so a readout
   * chart never promises an interaction it does not have.
   *
   * The x comes from the SAME mapping the crosshair and `hoverX` use — the
   * inverse of the x scale, gated on the plot area — so what a reader picks is
   * what the crosshair was standing on. A `Date` when `xDomain` is
   * date-based, a number when it is numeric; `hoverX` stays epoch-ms either
   * way, because the context is number-typed by contract.
   *
   * NOT SNAPPED. A chart does not know what a consumer's grid is — months,
   * ISO weeks, sample indices — so snapping is the consumer's, on the raw
   * value. (`LevelsTimeline.onPick` snaps to a month because a levels
   * timeline IS a month-grained picture; this root is not.)
   */
  onPick?: (x: number | Date, meta: ChartPickMeta) => void;
}

const DEFAULT_MARGIN: Margin = { top: 8, right: 8, bottom: 28, left: 36 };

// Vertical inflation for the plot-area clipPath so glyphs centered at the
// top/bottom edges (e.g. chevrons at y=domainMax) render fully. Half-glyph
// plus a 6px buffer.
const PLOT_CLIP_INFLATE_Y = DEFAULT_GLYPH_SIZE / 2 + 6;

const isDateDomain = (d: ChartProps["xDomain"]): d is [Date, Date] => {
  const a = d[0] instanceof Date;
  const b = d[1] instanceof Date;
  if (a !== b) {
    throw new Error(
      `Chart.xDomain: mixed types not allowed (got ${typeof d[0]}, ${typeof d[1]})`,
    );
  }
  return a && b;
};

export const Chart: Component<ChartProps> = (props) => {
  // NB: `onPointer*` and `onClick` are listed so that any pass-through handlers
  // from a consumer are routed to `local` (and discarded) — never spread onto
  // the <svg> via `others`, where they would clobber Chart's own listeners
  // (`others` is spread AFTER the explicit handlers, so it would win).
  // `onClick` is on that list for exactly the same reason the pointer handlers
  // are: `onPick` is dispatched from Chart's own click listener.
  // We widen via intersection so the keys are valid for `splitProps` even though
  // they are intentionally absent from the public `ChartProps` surface.
  type PointerPassthrough = Pick<
    JSX.SvgSVGAttributes<SVGSVGElement>,
    | "onPointerMove"
    | "onPointerDown"
    | "onPointerUp"
    | "onPointerLeave"
    | "onClick"
  >;
  const [local, others] = splitProps(props as ChartProps & PointerPassthrough, [
    "width",
    "height",
    "xDomain",
    "yDomain",
    "margin",
    "annotationLaneHeight",
    "title",
    "titleAlign",
    "titleSize",
    "responsive",
    "fill",
    "class",
    "style",
    "children",
    "hoverLock",
    "onPick",
    "onPointerMove",
    "onPointerDown",
    "onPointerUp",
    "onPointerLeave",
    "onClick",
  ]);

  // Title lives in an HTML `<div>` ABOVE the SVG (see render below), so
  // `margin.top` defaults straight to `DEFAULT_MARGIN.top` regardless of
  // whether a title is set.
  const margin = createMemo<Margin>(() => ({
    ...DEFAULT_MARGIN,
    ...(local.margin ?? {}),
  }));
  // Fill: the measured box replaces the stated size once it lands. A zero
  // measurement (display: none, first frame) keeps the stated size, so the
  // scales never divide by nothing.
  let rootEl: HTMLDivElement | undefined;
  // The title is an HTML <div> above the SVG, inside the measured box, so the
  // SVG gets the box's height less the title's: else it overflows the box.
  let titleEl: HTMLDivElement | undefined;
  const [box, setBox] = createSignal<{ width: number; height: number } | null>(
    null,
  );
  onMount(() => {
    if (!local.fill || !rootEl) return;
    onCleanup(
      observeSize(rootEl, (s) =>
        setBox({ width: s.width, height: s.height - (titleEl?.offsetHeight ?? 0) }),
      ),
    );
  });
  const fillBox = () => (local.fill ? box() : null);
  const width = createMemo(() => fillBox()?.width || local.width);
  const height = createMemo(() => fillBox()?.height || local.height);
  const innerWidth = createMemo(
    () => insetSpan(width(), margin().left, margin().right).size,
  );
  const innerHeight = createMemo(
    () => insetSpan(height(), margin().top, margin().bottom).size,
  );
  const annotationLaneHeight = createMemo(() =>
    Math.max(0, local.annotationLaneHeight ?? 0),
  );

  // Whether x is a TIME axis, asked once. `xScale` is number-typed either way
  // (epoch ms for a time scale), so this is the only thing that decides
  // whether a pick reports a `Date` or a number.
  const xIsTime = createMemo(() => isDateDomain(local.xDomain));
  const xScale = createMemo<Scale>(() => {
    const d = local.xDomain;
    return isDateDomain(d)
      ? scaleTime(d, [0, innerWidth()])
      : linearScale(d, [0, innerWidth()]);
  });
  const yScale = createMemo<Scale>(() =>
    linearScale(local.yDomain, [innerHeight(), 0]),
  );

  // SHARED HOVER: only a time axis has days to share.
  const hoverMember = isDateDomain(local.xDomain)
    ? local.hoverLock?.joinHover()
    : undefined;
  if (hoverMember) onCleanup(() => hoverMember.leave());

  const [hoverX, setHoverX] = createSignal<number | null>(null);
  // The line marks the hovered DAY on every chart of the lock, this one too: its
  // own pointer first, else another chart's (owner, 2026-12-16: one hover line
  // must cross the whole stack).
  const sharedHoverX = createMemo((): number | undefined => {
    if (!hoverMember) return undefined;
    const own = hoverX();
    const at = own === null ? hoverMember.echo() : hoverDayOf(own);
    if (at === undefined) return undefined;
    const x = xScale()(at);
    return x >= 0 && x <= innerWidth() ? x : undefined;
  });
  if (hoverMember)
    trackedEffect(() => {
      const x = hoverX();
      hoverMember.publish(x === null ? undefined : hoverDayOf(x));
    });
  const [dragRange, setDragRange] = createSignal<DragRange | null>(null);
  const [committedDragRange, setCommittedDragRange] =
    createSignal<DragRange | null>(null);
  const [tooltipMount, setTooltipMount] = createSignal<HTMLElement | null>(
    null,
  );

  // ---- Global "nearest emphasis" coordinator ----
  // Slots report their nearest-candidate distance (DATA-domain units). The
  // coordinator derives the single winning slotId; ties are broken by first
  // reporter (insertion order in the Map). Map signal uses immutable updates
  // so the createMemo below tracks correctly.
  const [emphasisCandidates, setEmphasisCandidates] = createSignal<
    Map<Id, number>
  >(new Map());

  const reportEmphasisCandidate = (slotId: Id, distance: number): void => {
    setEmphasisCandidates((prev) => {
      if (prev.get(slotId) === distance) return prev;
      const next = new Map(prev);
      next.set(slotId, distance);
      return next;
    });
  };
  const clearEmphasisCandidate = (slotId: Id): void => {
    setEmphasisCandidates((prev) => {
      if (!prev.has(slotId)) return prev;
      const next = new Map(prev);
      next.delete(slotId);
      return next;
    });
  };
  const emphasisWinnerSlotId = createMemo<Id | null>(
    () =>
      Array.from(emphasisCandidates().entries()).reduce<{
        id: Id | null;
        dist: number;
      }>((best, [id, dist]) => (dist < best.dist ? { id, dist } : best), {
        id: null,
        dist: Infinity,
      }).id,
  );

  // Per-instance clipPath ids — stable across renders, unique across charts.
  const clipId = `sui-chart-clip-${createUniqueId()}`;
  const clipPathUrl = createMemo(() => `url(#${clipId})`);
  const axisStripClipId = `sui-chart-axis-strip-clip-${createUniqueId()}`;
  const axisStripClipPathUrl = createMemo(() => `url(#${axisStripClipId})`);
  const annotationLaneClipId = `sui-chart-annotation-lane-clip-${createUniqueId()}`;
  const annotationLanePathUrl = createMemo(
    () => `url(#${annotationLaneClipId})`,
  );

  let svgEl: SVGSVGElement | undefined;
  let dragAnchor: number | null = null;

  // Hover/anchor mapping: null when the pointer is outside the plot area, so
  // the crosshair hides and a drag can't start off-plot.
  const pointerDataX = (clientX: number): number | null => {
    if (!svgEl) return null;
    const rect = svgEl.getBoundingClientRect();
    const px = clientX - rect.left - margin().left;
    if (px < 0 || px > innerWidth()) return null;
    return xScale().invert(px);
  };

  // Drag-extension mapping: CLAMPS to the plot edges rather than returning
  // null, so dragging past an edge reads as "dragged to the end of the chart"
  // instead of freezing the selection at the last in-bounds pixel.
  const pointerDataXClamped = (clientX: number): number | null => {
    if (!svgEl) return null;
    const rect = svgEl.getBoundingClientRect();
    const raw = clientX - rect.left - margin().left;
    const px = Math.max(0, Math.min(innerWidth(), raw));
    return xScale().invert(px);
  };

  const onPointerMove = (e: PointerEvent) => {
    // Crosshair follows the raw (nullable) position.
    setHoverX(pointerDataX(e.clientX));
    // The active drag follows the clamped position so it can reach the edges.
    if (dragAnchor != null) {
      const x = pointerDataXClamped(e.clientX);
      if (x != null) {
        setDragRange({
          start: Math.min(dragAnchor, x),
          end: Math.max(dragAnchor, x),
        });
      }
    }
  };
  const onPointerDown = (e: PointerEvent) => {
    const x = pointerDataX(e.clientX);
    if (x == null) return;
    dragAnchor = x;
    setDragRange({ start: x, end: x });
    // Clear any previous commit so the next pointerup is observably a new event.
    setCommittedDragRange(null);
    // Capture the pointer so move/up keep firing on this <svg> even after the
    // pointer leaves its bounds — this is what lets a release OFF the chart
    // still end (and commit) the drag. Guarded: the ref can be disconnected by
    // the time this runs (reactive re-render), which makes the browser throw
    // InvalidStateError; a disconnected element can't capture anyway.
    safeSetPointerCapture(svgEl, e.pointerId);
  };
  const onPointerUp = (e: PointerEvent) => {
    if (dragAnchor != null) {
      const range = dragRange();
      if (range != null) setCommittedDragRange(range);
    }
    dragAnchor = null;
    // Leave the latest dragRange in place; consumers clear it via setDragRange(null).
    if (svgEl?.hasPointerCapture?.(e.pointerId)) {
      svgEl.releasePointerCapture(e.pointerId);
    }
  };
  const onPointerLeave = (e: PointerEvent) => {
    setHoverX(null);
    // Only abandon the drag if we are NOT holding pointer capture. During a
    // captured drag the browser still routes events here, so leaving the
    // bounds must not cancel the in-progress selection.
    if (!svgEl?.hasPointerCapture?.(e.pointerId)) {
      dragAnchor = null;
    }
  };

  /**
   * A CLICK inside the plot, reported in data coordinates.
   *
   * Shares `pointerDataX` with the hover path rather than re-deriving the
   * mapping, which is what makes the picked x the one the crosshair was
   * standing on. A click in the axis gutters maps to `null` and is dropped —
   * the plot-area gate is the same gate the crosshair hides behind.
   *
   * Left on the <svg> alongside the pointer listeners (the module header's
   * "single listener" rule) rather than on the pick surface below, so the
   * mapping and the gate cannot diverge between the two gestures. The surface
   * exists only to carry the cursor.
   */
  const onClick = (e: MouseEvent) => {
    const pick = local.onPick;
    if (pick === undefined) return;
    const x = pointerDataX(e.clientX);
    if (x == null) return;
    pick(xIsTime() ? new Date(x) : x, {
      clientX: e.clientX,
      clientY: e.clientY,
      event: e,
    });
  };

  const ctx: ChartContextValue = {
    width,
    height,
    margin,
    innerWidth,
    innerHeight,
    annotationLaneHeight,
    xScale,
    yScale,
    hoverX,
    setHoverX,
    drag: {
      range: dragRange,
      setRange: setDragRange,
      committed: committedDragRange,
      setCommitted: setCommittedDragRange,
    },
    emphasis: {
      report: reportEmphasisCandidate,
      clear: clearEmphasisCandidate,
      winnerId: emphasisWinnerSlotId,
    },
    clip: {
      plotPathUrl: clipPathUrl,
      axisStripPathUrl: axisStripClipPathUrl,
      annotationLanePathUrl,
    },
    overlay: {
      tooltipMount,
      setTooltipMount,
    },
  };

  return (
    <ChartContext value={ctx}>
      <div
        ref={rootEl}
        class={`sui-chart${local.fill ? " sui-chart--fill" : local.responsive ? " sui-chart--responsive" : ""}${local.class ? ` ${local.class}` : ""}`}
        style={local.style as JSX.CSSProperties}
      >
        <Show when={local.title}>
          <div
            ref={titleEl}
            class={`sui-chart__title${local.titleAlign === "start" ? " sui-chart__title--start" : ""}${local.titleSize === "sm" ? " sui-chart__title--sm" : ""}`}
          >
            {local.title}
          </div>
        </Show>
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: a picked x on a
            continuous plot has no keyboard analogue at this altitude — there
            is no discrete set of values to arrow between, and inventing one
            would be inventing a grid, which is the thing `onPick`
            deliberately leaves to the consumer. The pick is an ACCELERATOR
            over controls the consumer already owns (the Hourly bench reaches
            every change through its dials and its as-of chips, both real
            focusable controls), not the only route to the action. A `Chart`
            whose pick IS the only route owes its readers such a control. */}
        <svg
          ref={svgEl}
          class={`sui-chart__svg${local.fill ? " sui-chart__svg--fill" : local.responsive ? " sui-chart__svg--responsive" : ""}`}
          width={width()}
          height={height()}
          viewBox={`0 0 ${width()} ${height()}`}
          role={local.title ? "img" : undefined}
          aria-label={attrValue(local.title)}
          aria-hidden={attrValue(local.title ? undefined : "true")}
          onPointerMove={onPointerMove}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerLeave}
          onClick={local.onPick === undefined ? undefined : onClick}
          {...(others as JSX.SvgSVGAttributes<SVGSVGElement>)}
        >
          {/* In the svg's own template, never behind a Show: Solid compiles a
              <title> that starts its own template as an HTML <title>, which
              the browser takes for the page's title. */}
          <title>{local.title ?? ""}</title>
          <defs>
            <clipPath id={clipId}>
              <rect
                x={0}
                y={-PLOT_CLIP_INFLATE_Y}
                width={innerWidth()}
                height={innerHeight() + PLOT_CLIP_INFLATE_Y * 2}
              />
            </clipPath>
            {/*
              Axis-strip clip: spans the full inner-plot width but lives in
              the bottom-margin region. Rect coords are in plot-local space
              because the consuming `<g>` lives inside the same
              `<g transform="translate(margin)">` wrapper.
            */}
            <clipPath id={axisStripClipId}>
              <rect
                x={0}
                y={innerHeight()}
                width={innerWidth()}
                height={margin().bottom}
              />
            </clipPath>
            {/*
              Annotation-lane clip: x spans the full inner-plot width, y
              spans `[-annotationLaneHeight, 0]` in plot-local coords —
              i.e. the band carved out of the top margin, directly above
              the plot area. Collapses to zero height when the chart is
              not hosting an annotation lane.
            */}
            <clipPath id={annotationLaneClipId}>
              <rect
                x={0}
                y={-annotationLaneHeight()}
                width={innerWidth()}
                height={annotationLaneHeight()}
              />
            </clipPath>
          </defs>
          <g transform={`translate(${margin().left}, ${margin().top})`}>
            {/* THE PICK SURFACE — a cursor, and nothing else.
                A `cursor` on the <svg> would claim the axis gutters too, and
                only the PLOT is pickable, so the promise is made by a rect of
                exactly the plot's size. FIRST child, so DOM (= paint) order
                leaves every slot above it and their own hit-testing
                untouched; transparent rather than absent, because an SVG
                shape with no fill takes no pointer events and so shows no
                cursor. The click itself is handled on the <svg>. */}
            <Show when={local.onPick !== undefined}>
              <rect
                class="sui-chart__pick-surface"
                x={0}
                y={0}
                width={innerWidth()}
                height={innerHeight()}
              />
            </Show>
            {local.children}
            {/* The hovered day (this chart's or another's), last so it paints
                over the marks. No pointer events: it must never take a hover. */}
            <Show when={sharedHoverX()}>
              {(x) => (
                <line
                  class="sui-chart__shared-hover"
                  data-shared-hover=""
                  x1={x()}
                  x2={x()}
                  y1={0}
                  y2={innerHeight()}
                />
              )}
            </Show>
          </g>
        </svg>
        <div ref={ownedRef((el) => setTooltipMount(el))} class="sui-chart__overlay" />
      </div>
    </ChartContext>
  );
};
