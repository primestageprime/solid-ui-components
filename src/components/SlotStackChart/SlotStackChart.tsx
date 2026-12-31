// ============================================
// SlotStackChart — Composite (Depth 2). A stacked column per period whose
// segments FILL or OVERFLOW an expected container.
// Tags: shows:chart, shows:bar, does:view, does:hover, data:time-series, data:multi-series, data:grouped, role:panel
// Composes Chart + Grid + XAxis + YAxis + ReferenceLine (Chart parts, Depth
// 1), SlotStackMarks (Depth 1, this folder) and a measured `createBox` host.
// Owns no CSS of its own; the marks' CSS is SlotStackMarks'.
//
// WHY IT EXISTS: `StackedTimelineChart` takes one flat fill per series, so a
// segment cannot say how it stands against what was expected of it. Here
// each series' segment is a SLOT (Peter, 2026-11-10, thorcasting's "Projected
// dollars by job type"):
//
//   the slot      a container the size of the expectation; slots stack
//   solid         what fills it, from the bottom, with a solid border
//   dashed        what is still empty: sides and top, no line where the
//                 fill ends, so the amount reads as FILLING the container
//   striped       what came on top: it OVERFLOWS the container with no line
//                 at the join and no border of its own
//
// TWO STATES PER COLUMN (Peter, 2026-11-10: "let's simplify. By default show
// just the two values. (expected and actual)... When hovering with a mouse,
// show the breakdown by type. Show the B approach. That will mean that the
// bar will shift around on hover, but I want to see if that's ok."). Given
// `totals`, a column at rest is ONE slot in the default blue, its own expected and
// actual, and the hovered column is its per-series slots. The column's
// height may change between the two and is not held or animated; the y axis
// covers both states, so only the bar moves. `expand` forces either state
// ("always" / "never") so a screen can change its mind without a release.
//
// THE CALLER SPLITS, THE CHART LAYS OUT. Every slot arrives as `expected`,
// `filled`, `unfilled` and `overflow` (and, optionally, the filled and
// overflow parts by status). The chart derives no part from another; a slot
// is as tall as `filled + unfilled + overflow`.
//
// READ-ONLY BY CONSTRUCTION: no grip, nothing focusable, and no prop that
// could add one. Hover is the only interaction, and it is read from the
// Chart root's own pointer signal: this component adds no listener. A part
// answers the pointer with its hover text.
//
// MEASUREMENT, the StackedTimelineChart way: the first size comes
// synchronously from `getBoundingClientRect` in `onMount`, `observeSize`
// keeps it current, a zero reading is never stored (jsdom, hidden tabs), and
// the box decides the chrome (`slotStackChrome`): a short panel gets a
// tighter inset and at most four y labels.
//
// The geometry is `slotStackGeometry.ts`; `slotStackRows` prints it.
// ============================================
import { Dynamic } from "@solidjs/web";
import { type Component, Show, createMemo, createUniqueId } from "solid-js";
import { createSignal, mergeProps, onCleanup, onMount } from "../../internal/solid-compat";
import { DOWN_HOST_STYLE, logicalBox } from "../Chart/orientation";
import { useTimeDirection } from "../../internal/layout/useTimeDirection";
import type { TimeDirection } from "../../internal/layout/timeDirection";
import { map } from "../../fn";
import { observeSize } from "../../internal/dom/observeSize";
import { Chart, Grid, ReferenceLine, XAxis, YAxis } from "../Chart";
import type { Margin } from "../Chart/context";
import {
  type PeriodCalendar,
  dayCellDomain,
  joinLockedAxis,
  lockedXTicks,
  periodCalendar,
} from "../Chart/lockedTimeAxis";
import type { PlotLock } from "../Chart/plotLock";
import { createBox } from "../Layout";
import { thinTicks } from "../StackedTimelineChart/layout";
import { targetBarAxis } from "../TargetBarChart/targetBarGeometry";
import { SlotStackMarks } from "./SlotStackMarks";
import {
  type SlotStackExpand,
  type SlotStackSeries,
  type SlotStackSlot,
  type SlotStackWords,
  SLOT_STACK_WORDS,
  slotPartTitle,
  slotStackAxisTo,
  slotStackChrome,
  slotStackTallest,
} from "./slotStackGeometry";
import {
  type SlotStackLabelParts,
  type SlotStackLabels,
  slotCapText,
} from "./slotStackLabels";

export interface SlotStackChartProps {
  /** Which way time runs. Unset: down on a phone (640px and under), right
   *  otherwise (the layout law). */
  direction?: TimeDirection;
  /**
   * One entry per series (a job type, say), BOTTOM FIRST. A series' place is
   * its colour (`--sui-series-<n>`), the same rule the other stacks follow.
   */
  readonly series: readonly SlotStackSeries[];
  /**
   * Each column's OWN slot: its expected and actual as two values, netted by
   * the caller (one over and one under may cancel here, which is why the
   * chart cannot add the series up itself). One per period. Given, a column
   * at rest draws this one slot in `totalPaint` and shows its series only
   * when expanded. Omitted, every column is always its series.
   */
  readonly totals?: readonly SlotStackSlot[];
  /**
   * When a column shows its per-series slots instead of its total:
   * "hover" (the default) for the column under the pointer, "always", or
   * "never". Without `totals` there is nothing to collapse to, so every
   * column is its series whatever this says. Data, not a curried look: a
   * screen may flip it at run time.
   */
  readonly expand?: SlotStackExpand;
  /** The periods on the x axis, ascending (month indices, say). */
  readonly periods: readonly number[];
  /** A period's name: the x tick and the hover text. */
  readonly periodLabel: (period: number) => string;
  /** A value's text: the y ticks and the hover text's figures. */
  readonly valueFormat: (value: number) => string;
  /**
   * A HELD y ceiling (`createAxisWaterMarks`: grows with the data, shrinks
   * only when the reader asks). Omitted, the axis fits the tallest column.
   */
  readonly yMax?: number;
  /**
   * An EXACT top for the plot: the y axis ends at this value, with no
   * padding and no rounding, and it wins over `yMax`. For a caller that
   * holds its own ceiling and wants the chart to draw to it precisely (a
   * held $26,000 stays $26,000; under `yMax` it reads $30,000). The ticks
   * are the round steps that fit under it (TargetBarChart's `yTop` rule).
   * A column taller than `yTop` is clipped at the plot's edge.
   */
  readonly yTop?: number;
  /** A NOW rule, in period units (fractional inside a period). Omit for none. */
  readonly now?: number;
  /** The NOW rule's caption. Default "now". Presentational — curried. */
  readonly nowLabel?: string;
  /**
   * The words the hover text is written in ("filled", "not yet filled",
   * "above expected", and the statuses). A screen's own nouns go here
   * ("arrived", "still projected"). Presentational — curried.
   */
  readonly words?: Partial<SlotStackWords>;
  /**
   * A column's width as a fraction of its period. Default 0.62.
   * Presentational — curried.
   */
  readonly columnWidth?: number;
  /**
   * Pixels of GROUND between two slots of a column. Default 2; 0 lets them
   * meet. Presentational — curried.
   */
  readonly slotGap?: number;
  /** Plot inset. Presentational — curried. */
  readonly margin?: Partial<Margin>;
  /**
   * What a column's own slot (`totals`) is painted with: fill, dashes and
   * stripes alike. Default `var(--sui-accent)`, the chart's normal blue
   * (Peter: "instead of white, use the normal blue default color for the
   * dollars chart"). Hand the same value to `SlotStackLegend`.
   * Presentational — curried.
   */
  readonly totalPaint?: string;
  /**
   * Which columns carry the AMOUNT of each drawn part: "hover" (the default:
   * the column under the pointer, together with its breakdown; at rest
   * nothing is labelled), "always", or "never". An amount nests inside its
   * part when the part can hold it, and otherwise sits beside the column on
   * a leader line. Data, not a curried look: a screen may flip it.
   */
  readonly labels?: SlotStackLabels;
  /**
   * Which PARTS of a labelled column carry a figure. "all" (the default):
   * the filled part, the unfilled part and the overflow, the last two with
   * their sign. "present": only the amounts that are there, the filled part
   * and the overflow, each as a plain amount with no sign; the unfilled part
   * keeps its dashed outline and carries no figure. The line above the
   * column is the same either way. Data, not a curried look: a screen may
   * flip it.
   */
  readonly labelParts?: SlotStackLabelParts;
  /**
   * A part's amount as label text. Default: `valueFormat`. The plus (over)
   * and minus (still unfilled) are added by the chart. Presentational —
   * curried.
   */
  readonly labelFormat?: (value: number) => string;
  /**
   * Stand on a lead time chart's x axis (a ScrubChart's), through its
   * `createPlotLock()`. The chart reports its own inset as its natural insets
   * and draws its plot at the lock's. The x axis becomes TIME: `xDomain` is the
   * lead chart's first and last days (UTC midnight), each day sits at its
   * day-cell centre, and period `periods[i]` covers the days from
   * `periodStarts[i]` (ms, UTC midnight) to the day before the next start; the
   * last runs to `xDomain[1]`. So a 31-day month is wider than a 28-day one,
   * as on the lead chart. The lead chart's ticks and labels replace
   * `periodLabel` on the axis. Read once at mount. Omitted, nothing changes.
   *
   * ONE PROP, so a lock cannot arrive without the calendar it needs.
   */
  readonly lockedTime?: {
    readonly plotLock: PlotLock;
    readonly xDomain: readonly [Date, Date];
    readonly periodStarts: readonly number[];
  };
}

/** What an unmeasured chart draws at: a plausible panel, never zero. */
export const SLOT_STACK_FALLBACK_SIZE = { width: 640, height: 220 } as const;

const DownHost = createBox({ grow: true, style: { ...DOWN_HOST_STYLE } });

/** Never sized by its content: fills a definite parent, else takes an aspect. */
const MeasuredHost = createBox({
  grow: true,
  style: {
    "flex-basis": "0%",
    "min-height": "0",
    "min-width": "0",
    width: "100%",
    height: "100%",
    "aspect-ratio": "640 / 220",
  },
});

export const SlotStackChart: Component<SlotStackChartProps> = (props) => {
  // A locked stack shares one time axis, so it turns as one.
  const direction = useTimeDirection(() => props.direction ?? props.lockedTime?.plotLock.asked());
  if (props.direction !== undefined) props.lockedTime?.plotLock.askDirection(props.direction);
  const [box, setBox] = createSignal<{ width: number; height: number }>(
    SLOT_STACK_FALLBACK_SIZE,
  );
  let frame: HTMLDivElement | undefined;
  const take = (width: number, height: number): void => {
    if (width <= 0 || height <= 0) return;
    setBox({ width, height });
  };
  onMount(() => {
    if (frame === undefined) return;
    const rect = frame.getBoundingClientRect();
    take(Math.round(rect.width), Math.round(rect.height));
    onCleanup(observeSize(frame, (size) => take(size.width, size.height)));
  });

  const paintId = `slot-stack-${createUniqueId()}`;
  const words = createMemo(
    (): SlotStackWords => ({ ...SLOT_STACK_WORDS, ...props.words }),
  );
  const axis = createMemo(() =>
    props.yTop !== undefined
      ? slotStackAxisTo(props.yTop)
      : targetBarAxis(
          props.yMax ?? slotStackTallest(props.series, props.totals),
        ),
  );
  const chrome = createMemo(() =>
    slotStackChrome(logicalBox(box(), direction()), axis(), props.periods.length, props.margin),
  );
  /* THE LOCK, when there is one (`lockedTimeAxis`). */
  const insets = joinLockedAxis(
    props.lockedTime?.plotLock,
    () => ({ left: chrome().margin.left, right: chrome().margin.right }),
    box,
    () => frame,
    () => direction() === "down",
  );
  const margin = createMemo(() => ({ ...chrome().margin, ...insets() }));
  const calendar = createMemo((): PeriodCalendar | undefined => {
    const locked = props.lockedTime;
    return locked === undefined
      ? undefined
      : periodCalendar(props.periods, locked.periodStarts, locked.xDomain[1].getTime());
  });
  const lockedTicks = createMemo(() => {
    const locked = props.lockedTime;
    const ticks = locked?.plotLock.ticks();
    return locked === undefined || ticks === undefined
      ? undefined
      : lockedXTicks(ticks, locked.xDomain);
  });
  /* A period-space value in the Chart's own x units. */
  const periodX = (value: number): number => calendar()?.toTime(value) ?? value;
  const first = () => props.periods[0] ?? 0;
  const last = () => props.periods[props.periods.length - 1] ?? 0;
  /* `now` may be 0 (the first period), so it is tested against undefined. */
  const nowInView = (): boolean =>
    props.now !== undefined &&
    props.now >= first() - 0.5 &&
    props.now <= last() + 0.5;

  return (
    <Dynamic
      component={direction() === "down" ? DownHost : MeasuredHost} ref={frame}>
      <Chart
        direction={direction()}
        // A measured host already is the box: take it, with no height floor.
        fill={direction() === "down"}
        hoverLock={props.lockedTime?.plotLock}
        width={box().width}
        height={box().height}
        xDomain={
          props.lockedTime === undefined
            ? [first() - 0.5, last() + 0.5]
            : dayCellDomain(props.lockedTime.xDomain)
        }
        yDomain={[0, axis().top]}
        margin={margin()}
      >
        <Grid tickCount={chrome().gridSteps} />
        <YAxis tickValues={[...chrome().yTicks]} tickFormat={props.valueFormat} />
        <Show
          when={lockedTicks()}
          fallback={
            <XAxis
              tickValues={
                calendar() === undefined
                  ? thinTicks(props.periods, chrome().xLabelStep)
                  : map(periodX, thinTicks(props.periods, chrome().xLabelStep))
              }
              tickFormat={(x) =>
                props.periodLabel(Math.round(calendar()?.toPeriod(x) ?? x))
              }
            />
          }
        >
          {(locked) => <XAxis tickValues={locked().values} tickFormat={locked().format} />}
        </Show>
        <SlotStackMarks
          series={props.series}
          paintId={paintId}
          band={props.columnWidth ?? 0.62}
          gap={props.slotGap ?? 2}
          totals={props.totals}
          expand={props.expand}
          periods={props.periods}
          calendar={calendar()}
          totalLabel={words().total}
          totalPaint={props.totalPaint}
          labels={props.labels}
          labelParts={props.labelParts}
          labelFormat={props.labelFormat ?? props.valueFormat}
          capText={(total) =>
            slotCapText(
              total,
              props.labelFormat ?? props.valueFormat,
              words(),
            )
          }
          title={(placed, part, value, status) =>
            slotPartTitle(
              placed,
              part,
              value,
              status,
              props.periodLabel,
              props.valueFormat,
              words(),
            )
          }
        />
        <Show when={nowInView()}>
          <ReferenceLine
            orientation="vertical"
            value={periodX(props.now ?? 0)}
            label={props.nowLabel ?? "now"}
            stroke="var(--sui-text-primary)"
            strokeDasharray="4 3"
          />
        </Show>
      </Chart>
    </Dynamic>
  );
};

/** Props that are presentational — locked at curry time. */
export type SlotStackChartOverrides = Pick<
  SlotStackChartProps,
  | "words"
  | "nowLabel"
  | "columnWidth"
  | "slotGap"
  | "margin"
  | "totalPaint"
  | "direction"
  | "labelFormat"
>;

/** Props left to the call site: data only. There are no callbacks. */
export type SlotStackChartDataProps = Omit<
  SlotStackChartProps,
  keyof SlotStackChartOverrides
>;

/**
 * Curry a screen's words, column width, slot gap and inset once. The words
 * are the screen's own nouns, which a library cannot guess, so there is no
 * shipped variant: the consumer curries its own, or uses the base as it is.
 */
export function createSlotStackChart(
  defaults: SlotStackChartOverrides,
): Component<SlotStackChartDataProps> {
  return (props) => <SlotStackChart {...mergeProps(defaults, props)} />;
}
