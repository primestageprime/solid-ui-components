// ============================================
// SlotStackMarks — Structural Primitive (Depth 1), a slot child of `Chart`.
// Tags: shows:mark, shows:bar, does:view, does:hover, data:multi-series, data:grouped, role:slot
// Owns CSS (SlotStackChart.css). Composes HatchPattern (SvgMarks, Depth 1).
//
// Draws every slot of a slot stack inside the chart's plot: the fills, the
// transparent rest of each container, and the two border paths (solid round
// the fill, dashed round what is unfilled; the overflow has no border). The
// geometry is `layoutSlots` (./slotStackGeometry.ts), recomputed from the
// chart's scales, so the marks follow a chart that measures its own box.
//
// TWO STATES. Given `totals`, a column at rest is ONE slot (its own expected
// and actual) in the chart's default blue, `--sui-accent` (Peter: "instead
// of white, use the normal blue default color for the dollars chart"), or
// in `totalPaint`; the column under the pointer is its per-series
// slots in the series colours. Which is which is `visibleSlots`; this file
// only feeds it the chart's own `hoverX`. Nothing holds the height steady
// between the two, and nothing animates it.
//
// READ-ONLY BY CONSTRUCTION: no handler, no role, no tabindex, no grip. The
// hover is read from the Chart root's pointer signal, so this mark adds no
// listener of its own; a part answers the pointer with an SVG <title>.
// ============================================
import type { PeriodCalendar } from "../Chart/lockedTimeAxis";
import { rectCorner } from "../../internal/style/corner";
import { For, type Component, Show, createMemo } from "solid-js";
import { attrValue } from "../../internal/solid-compat";
import { useChart } from "../Chart/context";
import { ScreenLayer } from "../Chart/ScreenLayer";
import { stackSeriesColor } from "../Chart/seriesColor";
import { createHatchPattern } from "../SvgMarks";
import {
  type PlacedSlot,
  type SlotFill,
  type SlotFillPaint,
  type SlotStackExpand,
  type SlotStackSeries,
  type SlotStackSlot,
  type SlotStackStatus,
  SLOT_STACK_TOTAL_INDEX,
  hoveredPeriod,
  layoutSlots,
  visibleSlots,
} from "./slotStackGeometry";
import {
  type SlotStackLabelParts,
  type SlotStackLabels,
  type SlotLabelOptions,
  labelledPeriods,
  placeDownSlotLabels,
  placeSlotLabels,
} from "./slotStackLabels";
import { filter, find } from "../../fn";
import "./SlotStackChart.css";

export interface SlotStackMarksProps {
  /** The stack, BOTTOM FIRST. A series' place is its colour. */
  readonly series: readonly SlotStackSeries[];
  /**
   * Each column's own slot (its expected and actual, netted by the caller).
   * Given, a column at rest draws this one slot in neutral and only an
   * expanded column draws its series. Omitted, every column is its series.
   */
  readonly totals?: readonly SlotStackSlot[];
  /** When a column shows its series. Default "hover". Needs `totals`. */
  readonly expand?: SlotStackExpand;
  /** The chart's periods: the columns the pointer can be over. */
  readonly periods: readonly number[];
  /**
   * The periods on the calendar, when the chart's x axis is TIME (a locked
   * chart). Omitted, the x axis is in period units, as before.
   */
  readonly calendar?: PeriodCalendar;
  /** What a column's own slot is called in its hover text. */
  readonly totalLabel: string;
  /** Unique per chart: the hatch patterns' ids are built on it. */
  readonly paintId: string;
  /** A part's hover text. */
  readonly title: (
    placed: PlacedSlot,
    part: "filled" | "unfilled" | "overflow",
    value: number,
    status: SlotStackStatus | null,
  ) => string;
  /** A column's width as a fraction of its period. */
  readonly band: number;
  /** Pixels of ground between two slots of a column. */
  readonly gap: number;
  /** A series' paint by its place. Default: the theme's series tokens. */
  readonly paintOfSeries?: (seriesIndex: number) => string;
  /**
   * What a column's own slot is painted with: fill, dashes and stripes
   * alike. Default `SLOT_STACK_TOTAL_PAINT`, the theme's accent blue.
   */
  readonly totalPaint?: string;
  /**
   * Which columns carry the amount of each drawn part: "hover" (default,
   * the column under the pointer), "always" or "never".
   */
  readonly labels?: SlotStackLabels;
  /**
   * Which parts of a labelled column carry a figure: "all" (default) or
   * "present" (filled and overflow only, unsigned).
   */
  readonly labelParts?: SlotStackLabelParts;
  /** A part's amount as label text; the sign is added by the placement. */
  readonly labelFormat: (value: number) => string;
  /**
   * The line above a labelled column, from that column's own `totals` slot
   * ("$79k of $65k"). Omitted, or with no `totals`, no line is drawn.
   */
  readonly capText?: (total: SlotStackSlot) => string;
}

/** The container outline's stroke width, in px. */
const THIN = 1.5;

/**
 * A column's own slot belongs to no series, so it takes no series colour:
 * it is drawn in the chart's default blue (Peter, 2026-11-10: "instead of
 * white, use the normal blue default color for the dollars chart").
 */
export const SLOT_STACK_TOTAL_PAINT = "var(--sui-accent)";

/* The textures, in the slot's colour. The stripes are the mockup's: a 2.4px
   stripe on a 6px tile, over a ground of the same colour. */
const STRIPES = { stripe: 2.4, gap: 3.6 };
const TEXTURES: readonly {
  readonly paint: Exclude<SlotFillPaint, "solid">;
  readonly Pattern: ReturnType<typeof createHatchPattern>;
}[] = [
  { paint: "tint", Pattern: createHatchPattern({ groundOpacity: 0.45, stripeOpacity: 0 }) },
  { paint: "light", Pattern: createHatchPattern({ groundOpacity: 0.18, stripeOpacity: 0 }) },
  { paint: "hatch", Pattern: createHatchPattern({ ...STRIPES, groundOpacity: 0.28, stripeOpacity: 1 }) },
  { paint: "hatch-tint", Pattern: createHatchPattern({ ...STRIPES, groundOpacity: 0.18, stripeOpacity: 0.6 }) },
  { paint: "hatch-light", Pattern: createHatchPattern({ ...STRIPES, groundOpacity: 0.08, stripeOpacity: 0.32 }) },
];

export const SlotStackMarks: Component<SlotStackMarksProps> = (props) => {
  const ctx = useChart();
  const totalPaint = (): string => props.totalPaint ?? SLOT_STACK_TOTAL_PAINT;
  const colorOf = (i: number): string =>
    i === SLOT_STACK_TOTAL_INDEX
      ? totalPaint()
      : (props.paintOfSeries ?? stackSeriesColor)(i);
  const patternId = (paint: SlotFillPaint, i: number): string =>
    `${props.paintId}-${paint}-${i === SLOT_STACK_TOTAL_INDEX ? "total" : i}`;
  const paintOf = (fill: SlotFill, i: number): string =>
    fill.paint === "solid" ? colorOf(i) : `url(#${patternId(fill.paint, i)})`;

  /* The one piece of state, and it is the Chart root's: where the pointer is.
     A memo, so moving WITHIN a column re-places nothing. */
  /* Period-space ↔ the Chart's own x domain: the identity, or the calendar. */
  const hoverPeriodX = (): number | null => {
    const x = ctx.hoverX();
    return x === null || props.calendar === undefined ? x : props.calendar.toPeriod(x);
  };
  const periodScale = (): ((value: number) => number) => {
    const scale = ctx.xScale();
    const calendar = props.calendar;
    return calendar === undefined ? scale : (value) => scale(calendar.toTime(value));
  };
  const hovered = createMemo(() => hoveredPeriod(hoverPeriodX(), props.periods));

  /* A memo over the scales, never a read inside a row: `For` keeps a row's
     nodes, so a scale read there runs once and the marks would stay laid out
     for the chart's first (fallback) size. */
  const boxes = createMemo(() =>
    layoutSlots(
      visibleSlots(
        props.series,
        props.totals,
        props.expand ?? "hover",
        hovered(),
        props.totalLabel,
      ),
      periodScale(),
      ctx.yScale(),
      { band: props.band, gap: props.gap, thin: THIN },
    ),
  );

  /* The amounts, for the columns that carry them: by default the one under
     the pointer, the same one that expands. Placed by the pure
     `placeSlotLabels` from the boxes just laid out. */
  const down = () => ctx.plot().direction === "down";
  const labels = createMemo(() => {
    const labelled = labelledPeriods(props.labels ?? "hover", hovered());
    const all = boxes();
    const mine = filter((box) => labelled(box.placed.slot.period), all);
    if (mine.length === 0) return [];
    const options: SlotLabelOptions = {
      plot: {
        x: ctx.xScale().range[0],
        y: 0,
        width: down() ? ctx.innerHeight() : ctx.innerWidth(),
        height: down() ? ctx.innerWidth() : ctx.innerHeight(),
      },
      format: props.labelFormat,
      parts: props.labelParts,
      cap: (period) => {
        const total = find(
          (slot: SlotStackSlot) => slot.period === period,
          props.totals ?? [],
        );
        return total === undefined || props.capText === undefined
          ? null
          : props.capText(total);
      },
    };
    // Running down, the screen's plot is the logical one turned: the row
    // placement reads plot heights, so it takes the logical height back.
    return down()
      ? placeDownSlotLabels(mine, {
          ...options,
          plot: { ...options.plot, height: ctx.innerHeight() },
        })
      : placeSlotLabels(mine, all, options);
  });

  return (
    <g class="sui-slot-stack" clip-path={ctx.clip.plotPathUrl()}>
      <For each={TEXTURES}>
        {(texture) => (
          <>
            <texture.Pattern
              id={patternId(texture.paint, SLOT_STACK_TOTAL_INDEX)}
              color={totalPaint()}
            />
            <For keyed={false} each={props.series}>
              {(_series, i) => (
                <texture.Pattern id={patternId(texture.paint, i)} color={colorOf(i)} />
              )}
            </For>
          </>
        )}
      </For>
      <For each={boxes()}>
        {(box) => {
          const i = box.placed.seriesIndex;
          const slot = box.placed.slot;
          return (
            <g
              class="sui-slot-stack__slot"
              data-slot={attrValue(i === SLOT_STACK_TOTAL_INDEX ? "total" : "series")}
            >
              <For each={box.fills}>
                {(fill) => (
                  <rect
                    class="sui-slot-stack__fill"
                    data-part={attrValue(fill.part)}
                    data-status={attrValue(fill.status ?? undefined)}
                    x={box.x}
                    y={fill.y}
                    width={box.width}
                    height={fill.height}
                    fill={paintOf(fill, i)}
                  >
                    <title>
                      {props.title(box.placed, fill.part, fill.value, fill.status)}
                    </title>
                  </rect>
                )}
              </For>
              <Show when={box.dashed !== null}>
                <rect
                  class="sui-slot-stack__unfilled"
                  data-part="unfilled"
                  x={box.x}
                  y={box.expectedTop}
                  width={box.width}
                  height={box.fillTop - box.expectedTop}
                >
                  <title>
                    {props.title(box.placed, "unfilled", slot.unfilled, null)}
                  </title>
                </rect>
              </Show>
              <Show when={box.solid}>
                {(d) => (
                  <path
                    class="sui-slot-stack__solid"
                    d={d()}
                    stroke={colorOf(i)}
                    stroke-width={THIN}
                  />
                )}
              </Show>
              <Show when={box.dashed}>
                {(d) => (
                  <path
                    class="sui-slot-stack__dashed"
                    d={d()}
                    stroke={colorOf(i)}
                    stroke-width={THIN}
                  />
                )}
              </Show>
            </g>
          );
        }}
      </For>
      {/* The amounts go last, over every slot. The group takes no pointer
          events (CSS), so a label never steals the hover it is shown by. */}
      <ScreenLayer>
      <g class="sui-slot-stack__labels">
        <For each={labels()}>
          {(label) => (
            <>
              <Show when={label.leader}>
                {(points) => (
                  <polyline class="sui-slot-stack__leader" points={points()} />
                )}
              </Show>
              <Show when={label.chip}>
                {(chip) => (
                  <rect
                    class="sui-slot-stack__chip"
                    x={chip().x}
                    y={chip().y}
                    width={chip().width}
                    height={chip().height}
                    {...rectCorner(3)}
                  />
                )}
              </Show>
              <text
                class={`sui-slot-stack__label sui-slot-stack__label--${label.tone}`}
                data-kind={attrValue(label.kind)}
                data-side={attrValue(label.side ?? undefined)}
                x={label.x}
                y={label.y}
                text-anchor={label.anchor}
              >
                {label.text}
              </text>
            </>
          )}
        </For>
      </g>
      </ScreenLayer>
    </g>
  );
};
