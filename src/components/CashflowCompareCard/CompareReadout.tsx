// ============================================
// CompareReadout — Composite (Depth 3), internal to CashflowCompareCard.
// Tags: shows:tooltip, shows:money, does:hover, data:time-series, role:overlay
// Owns zero CSS files and zero inline style={}.
//
// The reading over the chart, and the hover card of the selected lines. With no
// pointer it reads the last day. `readout.ts` holds the words. On a chart too
// narrow for names, a panel under it lists every line in place of the card.
// ============================================
import { type Component, Show, createMemo } from "solid-js";
import { Dynamic } from "@solidjs/web";
import { flatMap, map } from "../../fn";
import type { CashflowCell, LineNames } from "../CashflowScrubChart";
import type { Cell } from "../DateAxis";
import type { ScrubChartContext } from "../ScrubChart";
import { measureLabelWidth } from "../ScrubChart/helpers";
import { isoDay } from "../ShortDateRange/formatShortDateRange";
import { CashHoverCard } from "./CashHoverCard";
import { ReadoutMarks } from "./ReadoutMarks";
import { ReadoutMarksDown } from "./ReadoutMarksDown";
import { type PanelUnder, UnderChartPanel } from "./UnderChartPanel";
import {
  type ComparedLines,
  type DrawnLine,
  balanceOn,
  behindSelected,
  rangeOn,
} from "./comparedLines";
import { type DayMark, type LineY, placeMarks } from "./dayMarks";
import { type DayRow, rowsOn } from "./dayRows";
import { baselineRow, hoverRows, panelRows } from "./hoverRows";
import type { CashLevel } from "./levels";
import { type PointMark, pointsOn } from "./pointMarks";
import { type LaidLine, laidAs, linesUnder } from "./linesUnder";
import { wholeRange } from "./readings";
import {
  NOTHING,
  hoverReadout,
  isTerse,
  restReadout,
  terseReadout,
} from "./readout";
import { type WidestRow, widestRow } from "./widestRow";

/** The panel is as wide as the chart, so no row holds its width. */
const NO_WIDTH: WidestRow = {
  names: [],
  amount: "",
  extra: [],
  range: null,
};

/** The chart's names are measured at 10px, and a day's name is 11px and heavier. */
const markNameWidth = (name: string): number =>
  Math.ceil(measureLabelWidth(name) * 1.15);

/** Each line that is drawn: the balances, the edges of a range and the levels. */
const linesOf = (
  selected: readonly DrawnLine[],
  unselected: readonly DrawnLine[],
  levels: readonly CashLevel[],
  yOf: (cents: number) => number,
): readonly LaidLine[] => {
  const at = (cents: number | null | undefined) =>
    cents == null ? null : yOf(cents);
  const balances = map(
    (line: DrawnLine): LineY =>
      (day) =>
        at(balanceOn(line.line, day)),
  );
  const edges = flatMap(
    (line: DrawnLine): readonly LineY[] =>
      line.withRange
        ? [
            (day) => at(rangeOn(line, day)?.low),
            (day) => at(rangeOn(line, day)?.high),
          ]
        : [],
    selected,
  );
  return [
    ...laidAs(true, balances(selected)),
    ...laidAs(false, [
      ...balances(unselected),
      ...edges,
      ...map(
        ({ cents }: CashLevel): LineY =>
          () =>
            yOf(cents),
        levels,
      ),
    ]),
  ];
};

export interface CompareReadoutProps {
  ctx: ScrubChartContext<CashflowCell>;
  days: readonly Cell[];
  shown: ComparedLines;
  selected: readonly DrawnLine[];
  unselected: readonly DrawnLine[];
  baseline: DrawnLine | null;
  levels: readonly CashLevel[];
  marks: readonly DayMark[];
  /** The days of a line that have a caption. */
  points: readonly PointMark[];
  /** What the page adds to the hover card on some days. */
  rows: readonly DayRow[];
  /** What the panel of a narrow chart goes under. */
  under: PanelUnder;
  /** How the chart names its lines. With `panel`, a panel under the chart lists
   *  every line, in place of the hover card. */
  names: LineNames;
  /** The selected scenario's figures are not known yet: nothing is read at rest. */
  awaiting?: boolean;
}

export const CompareReadout: Component<CompareReadoutProps> = (props) => {
  const whole = createMemo(() => wholeRange(props.shown));
  const widest = createMemo(() =>
    widestRow(
      props.baseline ? [...props.selected, props.baseline] : props.selected,
      props.rows,
    ),
  );
  const dayText = (i: number): string => {
    const day = props.days[i];
    return day ? isoDay(day.start) : "";
  };
  // The day under the pointer, on this chart or on the strip under it.
  const hovered = createMemo(() => props.ctx.liveReadoutIndex());
  const extra = createMemo(() =>
    rowsOn(props.rows, props.days[hovered() ?? -1]),
  );
  return (
    <Show when={props.days.length > 0 && props.ctx.yToPlot}>
      {(yOf) => {
        const readout = createMemo(() => {
          const { plotLeft, plotRight, cellToX } = props.ctx;
          const scale = { plotLeft, plotRight, xOf: cellToX, yOf: yOf() };
          const day = hovered();
          if (day === null && props.awaiting) return NOTHING;
          const full =
            day === null
              ? restReadout(
                  props.shown,
                  whole(),
                  props.days.length,
                  dayText,
                  scale,
                )
              : hoverReadout(props.shown, day, dayText(day), scale);
          return isTerse(props.names, day !== null, plotRight - plotLeft)
            ? terseReadout(full)
            : full;
        });
        const plot = createMemo(() => ({
          left: props.ctx.plotLeft,
          right: props.ctx.plotRight,
          top: props.ctx.plotTop,
          bottom: props.ctx.plotBottom,
          frameRight: props.ctx.width,
        }));
        const lines = createMemo(() =>
          linesOf(
            props.selected,
            behindSelected(props),
            props.levels,
            yOf(),
          ),
        );
        const scale = () => ({
          days: props.days.length,
          xOf: props.ctx.cellToX,
        });
        const marks = createMemo(() =>
          placeMarks(
            props.marks,
            props.days,
            markNameWidth,
            map(({ y }: LaidLine) => y, lines()),
            { plot: plot(), ...scale() },
          ),
        );
        const points = createMemo(() =>
          pointsOn(props.points, props.days, props.selected, {
            xOf: props.ctx.cellToX,
            yOf: yOf(),
          }),
        );
        return (
          <>
            <Show when={props.names === "panel" && hovered() !== null}>
              <UnderChartPanel under={props.under}>
                {(heightPx) => (
                  <CashHoverCard
                    day={dayText(hovered() ?? 0)}
                    rows={panelRows(props, hovered() ?? 0)}
                    baseline={baselineRow(props.baseline, hovered() ?? 0)}
                    extra={extra()}
                    // With too little room the first rows stay: the selected.
                    room={{
                      heightPx: heightPx(),
                      pointerY: () => null,
                      yOf: yOf(),
                    }}
                    widest={NO_WIDTH}
                  />
                )}
              </UnderChartPanel>
            </Show>
            <Dynamic
              component={props.ctx.direction === "down" ? ReadoutMarksDown : ReadoutMarks}
              breadth={props.ctx.height}
              readout={readout()}
              plot={plot()}
              marks={marks()}
              points={points()}
              lines={linesUnder(lines(), scale())}
              card={
                <Show
                  when={
                    props.names !== "panel" &&
                    hovered() !== null &&
                    (props.selected.length > 0 ||
                      props.baseline !== null ||
                      extra().length > 0)
                  }
                >
                  <CashHoverCard
                    day={dayText(hovered() ?? 0)}
                    rows={hoverRows(props.selected, hovered() ?? 0)}
                    baseline={baselineRow(props.baseline, hovered() ?? 0)}
                    extra={extra()}
                    room={{
                      // Clear of the day chip under the plot.
                      heightPx: props.ctx.plotBottom - props.ctx.plotTop,
                      pointerY: props.ctx.liveHoverY,
                      yOf: yOf(),
                    }}
                    widest={widest()}
                  />
                </Show>
              }
            />
          </>
        );
      }}
    </Show>
  );
};
