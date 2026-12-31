// ============================================
// MonthlyProfitLossChart — Structural Primitive (Depth 1)
// Tags: shows:chart, shows:bar, shows:money, shows:timeline, does:hover, does:click, does:edit, data:time-series, data:multi-series, role:panel
// Owns MonthlyProfitLossChart.css. Composes CategoryGlyph, CategoryMark and
// KeepClearPopover (all Depth 1).
//
// REVENUE, EXPENSE AND PROFIT OR LOSS, PER CATEGORY AND MONTH. One bar per
// category under the lead chart's days (it joins the page's plot lock, so a
// month here is the same run of pixels): quiet revenue above $0, quiet expense
// below, and the profit or loss slice on $0. A marker in the category's shape
// and colour stands at the month's net: solid in a profit month, an outline in
// a loss month. A dashed line behind the bars marks each category's average.
// Hover (tap on a phone) spotlights one category.
//
// THE PINS cut the timeline into segments. A click on empty plot asks the page
// for a pin at the nearest month; a drag, or the arrow keys, asks to move one.
// What a segment means is the page's, and the page holds every pin.
//
// IT COMPUTES NO MONEY AND FITS NO AXIS. The figures, each net and each
// average come in as the page states them. The y-domain is the page's held one
// (`createHeldProfitLossDomain`).
//
// PINS HERE AND PINS IN StackedTimelineChart differ on purpose. There a pin is
// a numbered event at any moment, a click adds one, and it does not move. Here
// a pin stands on a month, shows a ghost first, and drags.
// ============================================
import { find, map, pluck } from "../../fn";
import {
  effectOn,
  trackedEffect,
  ownedRef,
  attrValue,
  createSignal,
  mergeProps,
  onCleanup,
  onMount,
} from "../../internal/solid-compat";
import { type Component, createMemo, For, Show } from "solid-js";
import { observeSize } from "../../internal/dom/observeSize";
import type { PlotLock } from "../Chart/plotLock";
import { logicalBox } from "../Chart/orientation";
import { useTimeDirection } from "../../internal/layout/useTimeDirection";
import type { TimeDirection } from "../../internal/layout/timeDirection";
import { type KeepClearRect, KeepClearPopover } from "../KeepClearPopover";
import {
  abbreviationsOf,
  type LabelNames,
  shortNamesOf,
} from "./averageLabels";
import { ENGLISH, type ProfitLossChartLabels } from "./labels";
import type { Domain } from "./layout";
import {
  averagesOf,
  type Bar,
  barsOf,
  LABEL_LINE,
  popoverBlocksOf,
  tracesOf,
} from "./marks";
import { PinsLayer } from "./PinsLayer";
import { type Plot, PlotFrame } from "./PlotFrame";
import {
  AverageLabels,
  type Emphasis,
  PlotMarks,
  PointerTargets,
} from "./PlotMarks";
import { createPinPointer } from "./pinPointer";
import { Readout } from "./Readout";
import { monthSpanX, segmentSpanX, ticksOf, timeScaleOf } from "./timeScale";
import type {
  DaySpan,
  MonthSegment,
  PinDrag,
  ProfitLossCategory,
  ProfitLossMode,
} from "./types";
import "./MonthlyProfitLossChart.css";

/** The widest an average's label runs ("avg −$123.4k/mo" in 10 px mono), with its gap. */
const AVERAGE_LABEL = 84;
/** The y-label gutter and a small right margin; the lock may widen either. */
const NATURAL = { left: 56, right: 8 } as const;
/** Room above the plot for the season labels and the pins' heads. */
const TOP = 30;
const BOTTOM = 22;
/** The month labels' column when time runs down. */
const DOWN_BOTTOM = 40;
/** A category name's row under the plot when time runs down. */
const DOWN_NAME_ROW = 13;
/** The size before the first measure, and where nothing measures. */
const FALLBACK = { width: 640, height: 220 } as const;

export interface MonthlyProfitLossChartProps {
  readonly plotLock: PlotLock;
  /** Which way time runs. Default: down on a phone, right on anything wider. */
  readonly direction?: TimeDirection;
  /** The days the plot covers: the lead chart's. */
  readonly span: DaySpan;
  /** The months drawn, in order (`YYYY-MM`). */
  readonly months: readonly string[];
  readonly categories: readonly ProfitLossCategory[];
  /** The page's held y-domain for the mode showing. */
  readonly domain: Domain;
  readonly mode: ProfitLossMode;
  /** Join each category's markers month to month. */
  readonly seriesLines: boolean;
  /** The category in the spotlight, by id, or none. */
  readonly spotlight: string | null;
  readonly onSpotlight: (id: string | null) => void;
  /** The segment pins, by the month each stands at in the page's state. */
  readonly flags: readonly string[];
  /** The selected segment, as it shows now (the page moves it with a pin being dragged). */
  readonly selected: MonthSegment | null;
  /** A pin being dragged and the month it has reached, or none. The page holds it until the release. */
  readonly drag: PinDrag | null;
  /** A click on empty plot: add a pin at this month. */
  readonly onPick: (month: string) => void;
  readonly onSelectFlag: (month: string) => void;
  readonly onDragPin: (drag: PinDrag | null) => void;
  /** A drag released, or an arrow key: move the pin at `from` to `to`. */
  readonly onMovePin: (from: string, to: string) => void;
  /** A figure in full, for the readout: "$19,600". */
  readonly format: (cents: number) => string;
  /** A figure in short, for the axis and the average labels: "$19.6k". */
  readonly formatShort: (cents: number) => string;
  /** The page's own words, over the English ones (`ProfitLossChartLabels`). */
  readonly labels?: Partial<ProfitLossChartLabels>;
}

/** The bar under the pointer, and the pointer's y on screen. */
interface Tip {
  readonly bar: Bar;
  readonly clientY: number;
}

const isMouse = (e: PointerEvent): boolean =>
  e.pointerType === "mouse" || e.pointerType === "pen";

const MonthlyProfitLossChartBase: Component<MonthlyProfitLossChartProps> = (
  props,
) => {
  let host: HTMLDivElement | undefined;
  const [size, setSize] = createSignal<{
    readonly width: number;
    readonly height: number;
  }>(FALLBACK);
  // THE LAYOUT LAW: on a phone time runs top to bottom. The drawing is made as
  // it is rightward, in its own units (`size` is that box: its width along
  // time), and the stylesheet turns it a quarter turn.
  const direction = useTimeDirection(() => props.direction ?? props.plotLock.asked());
  const down = () => direction() === "down";
  if (props.direction !== undefined) props.plotLock.askDirection(props.direction);
  const measure = (next: { width: number; height: number }) => {
    if (next.width > 0 && next.height > 0) setSize(logicalBox(next, direction()));
  };
  onMount(() => {
    if (host === undefined) return;
    onCleanup(observeSize(host, measure));
  });
  effectOn(direction, () => host && measure(host.getBoundingClientRect()), { defer: true });
  const bottom = () => (down() ? DOWN_BOTTOM : BOTTOM);
  /** Running down, the names stand in rows past the plot's far end of time. */
  const naturalRight = () =>
    down() ? NATURAL.right + props.categories.length * DOWN_NAME_ROW : NATURAL.right;
  const member = props.plotLock.join();
  onCleanup(() => member.leave());
  trackedEffect(() =>
    member.report({
      natural: { left: NATURAL.left, right: naturalRight() },
      origin: (down() ? host?.getBoundingClientRect().top : host?.getBoundingClientRect().left) ?? 0,
      width: size().width,
      stacked: down(),
    }),
  );

  const words = createMemo<ProfitLossChartLabels>(() => ({
    ...ENGLISH,
    ...props.labels,
  }));
  const left = (): number => member.insets()?.left ?? NATURAL.left;
  const right = (): number =>
    size().width - (member.insets()?.right ?? naturalRight());
  const height = (): number => Math.max(40, size().height - TOP - bottom());
  const y = (cents: number): number => {
    const { lo, hi } = props.domain;
    return (
      TOP + (height() * (hi - Math.min(hi, Math.max(lo, cents)))) / (hi - lo)
    );
  };
  const monthX = (month: string) =>
    monthSpanX(month, props.span, left(), right());
  const plot: Plot = {
    left,
    right,
    top: TOP,
    height,
    width: () => size().width,
    monthX,
    y,
  };

  const bars = createMemo<readonly Bar[]>(() =>
    barsOf(props.categories, props.mode, monthX, y),
  );

  /** The averages' labels: in the right gutter when the lock leaves room there, else inside the plot's right edge. */
  const labelsOutside = (): boolean =>
    down() || size().width - right() >= AVERAGE_LABEL;
  /** How wide a label may run: the gutter, or under half the plot when it sits inside it. */
  const labelRoom = (): number =>
    labelsOutside()
      ? size().width - right() - 6
      : Math.min(200, (right() - left()) * 0.45);
  const labelRect = (labelY: number): KeepClearRect =>
    labelsOutside()
      ? {
          x: right(),
          y: labelY - 10,
          w: size().width - right(),
          h: LABEL_LINE + 13,
        }
      : {
          x: right() - labelRoom() - 4,
          y: labelY - 11,
          w: labelRoom() + 4,
          h: 14,
        };
  /** Each category's name at the lengths a label may fall back to. */
  const labelNames = createMemo<readonly LabelNames[]>(() => {
    const names = pluck("label", props.categories);
    const shorts = shortNamesOf(names);
    const cuts = abbreviationsOf(names);
    return map(
      (name, i) => ({
        name,
        short: shorts[i] ?? name,
        abbreviation: cuts[i] ?? name,
      }),
      names,
    );
  });
  const averages = createMemo(() =>
    averagesOf(props.categories, labelNames(), y, {
      outside: labelsOutside(),
      room: labelRoom(),
      top: TOP,
      plotH: height(),
      bottom: bottom(),
      format: props.formatShort,
      words: words(),
    }),
  );
  const traces = createMemo(() =>
    props.seriesLines ? tracesOf(props.categories, bars()) : [],
  );
  /** The x ticks: the lock's, which are the lead chart's, at the lead chart's pixels. */
  const ticks = createMemo(() =>
    ticksOf(
      timeScaleOf(props.span, left(), right()),
      props.plotLock.ticks(),
      words(),
    ),
  );

  // ── spotlight and popover ────────────────────────────────────────────────
  const [tip, setTip] = createSignal<Tip | null>(null);
  const emphasis: Emphasis = (id) =>
    props.spotlight === null
      ? undefined
      : props.spotlight === id
        ? "lit"
        : "dim";
  const leave = (e: PointerEvent): void => {
    if (!isMouse(e)) return;
    setTip(null);
    props.onSpotlight(null);
  };
  const over = (bar: Bar, e: PointerEvent): void => {
    if (!isMouse(e)) return;
    setTip({ bar, clientY: e.clientY });
    props.onSpotlight(bar.category.id);
  };
  /** A box of the drawing in the host's pixels on screen. */
  const onScreen = (r: KeepClearRect): KeepClearRect =>
    down() ? { x: size().height - r.y - r.h, y: r.x, w: r.h, h: r.w } : r;
  /** Running down: the transform of a group at screen `(sx, sy)`, upright. */
  const screenAt = (sx: number, sy: number): string =>
    `translate(${sy} ${size().height - sx}) rotate(-90)`;
  const touch = (bar: Bar, e: PointerEvent): void => {
    if (isMouse(e)) return;
    const same = tip()?.bar.month === bar.month;
    setTip(same ? null : { bar, clientY: e.clientY });
    props.onSpotlight(same ? null : bar.category.id);
  };
  const overAverage = (id: string, e: PointerEvent): void => {
    if (!isMouse(e)) return;
    setTip(null);
    props.onSpotlight(id);
  };
  const touchAverage = (id: string, e: PointerEvent): void => {
    if (isMouse(e)) return;
    setTip(null);
    props.onSpotlight(props.spotlight === id ? null : id);
  };
  /** What the popover must not cover, in the host's pixels. */
  const blocksFor = (hovered: Bar): readonly KeepClearRect[] =>
    popoverBlocksOf(hovered, {
      bars: bars(),
      averages: averages(),
      traces: traces(),
      left: left(),
      right: right(),
      labelRect,
    });

  const pins = createPinPointer({
    host: () => host,
    down,
    left,
    right,
    top: TOP,
    plotH: height,
    monthX,
    isMouse,
    chart: props,
    onDragStart: () => setTip(null),
  });

  return (
    <div
      ref={host}
      class={["sui-pnl-chart", { "sui-pnl-chart--down": down() }]}
    >
      {/* biome-ignore lint/a11y/useSemanticElements: a chart whose pins are its controls; an SVG has no <fieldset> */}
      <svg
        class="sui-pnl-chart__svg"
        // The stylesheet turns the drawing by this length.
        ref={ownedRef((el) =>
          trackedEffect(() => el.style.setProperty("--pnl-chart-breadth", `${size().height}px`)))
        }
        width={size().width}
        height={size().height}
        role="group"
        aria-label={attrValue(words().chart)}
        data-mode={attrValue(props.mode)}
        onPointerDown={pins.pinDown}
        onPointerMove={pins.pinMove}
        onPointerUp={pins.pinUp}
        onPointerCancel={pins.endPress}
        onPointerLeave={(e) => {
          if (isMouse(e)) pins.setHoverX(null);
          leave(e);
        }}
      >
        <PlotFrame
          plot={plot}
          months={props.months}
          domain={props.domain}
          ticks={ticks()}
          selected={
            props.selected === null
              ? null
              : segmentSpanX(props.selected, props.span, left(), right())
          }
          flags={props.flags}
          formatShort={props.formatShort}
          labels={words()}
        />
        <PlotMarks
          plot={plot}
          bars={bars()}
          averages={averages()}
          traces={traces()}
          emphasis={emphasis}
        />
        <Show
          when={down()}
          fallback={
            <AverageLabels
              plot={plot}
              averages={averages()}
              outside={labelsOutside()}
              emphasis={emphasis}
            />
          }
        >
          <For each={averages()}>
            {(a, i) => (
              <text
                class="sui-pnl-chart__average-name sui-pnl-chart__screen"
                data-average-label={attrValue(a.id)}
                data-emphasis={attrValue(emphasis(a.id))}
                text-anchor="middle"
                transform={screenAt(
                  Math.min(Math.max(size().height - a.y, 56), size().height - 56),
                  right() + DOWN_NAME_ROW * (i() + 0.8),
                )}
              >
                {a.words.join(" ")}
              </text>
            )}
          </For>
        </Show>
        <PointerTargets
          plot={plot}
          bars={bars()}
          averages={averages()}
          onAverage={overAverage}
          onAverageDown={touchAverage}
          onBar={over}
          onBarDown={touch}
          onLeave={leave}
        />
        <PinsLayer
          pins={pins}
          flags={props.flags}
          selected={props.selected}
          monthX={monthX}
          top={TOP}
          plotH={height()}
          labels={words()}
        />
      </svg>
      <Show when={tip()}>
        {(t) => (
          <KeepClearPopover
            host={host}
            anchor={{
              x: down() ? size().height / 2 : t().bar.cx,
              clientY: t().clientY,
            }}
            keepClear={map(onScreen, blocksFor(t().bar))}
            onClose={() => setTip(null)}
          >
            <Readout
              bar={t().bar}
              average={find((a) => a.id === t().bar.category.id, averages())}
              format={props.format}
              labels={words()}
            />
          </KeepClearPopover>
        )}
      </Show>
    </div>
  );
};

/** What a curried variant fixes: the words. */
export type MonthlyProfitLossChartOverrides = Pick<
  MonthlyProfitLossChartProps,
  "labels"
>;

export type MonthlyProfitLossChartDataProps = MonthlyProfitLossChartProps;

export function createMonthlyProfitLossChart(
  defaults: MonthlyProfitLossChartOverrides,
): Component<MonthlyProfitLossChartDataProps> {
  return (props) => (
    <MonthlyProfitLossChartBase {...mergeProps(defaults, props)} />
  );
}

/** The chart in the English words of `ProfitLossChartLabels`. */
export const MonthlyProfitLossChart: Component<MonthlyProfitLossChartDataProps> =
  createMonthlyProfitLossChart({});
