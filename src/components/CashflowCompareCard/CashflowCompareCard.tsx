// ============================================
// CashflowCompareCard — Composite (Depth 4)
// Tags: shows:chart, shows:money, does:hover, does:view, data:time-series, data:multi-series, role:panel
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only).
//
// CashflowChartCard for comparing forecasts. The page says WHAT is compared,
// as data: every line alike, one line over the others, or a secondary against a
// primary. The card decides each line's tone, shades the gap and names what is
// compared in its title, so a page sets no fill, no tone, no title and no class. `comparedLines.ts` holds that rule.
//
// It reads the chart for the reader (`readings.ts`): with nothing selected, how
// far apart the lines are; with one, where it is among the others; with two, how
// far apart they are. The reading is of the last day, or of the hovered one. The
// hover card lists the selected lines. Both come from the records that the lines
// are drawn from, so the page passes no tooltip.
//
// It has no filmstrip: a day's own flow is not what is compared. The y-axis
// fits the lines and the floor, not zero, so the gap between two lines shows.
// It fits again when other lines come onto the chart.
//
// Data-only: every prop is call-site data, so there is no factory.
// ============================================
import { type Component, createMemo } from "solid-js";
import { findLast, flatMap, map } from "../../fn";
import { createCashflowChartCard } from "../CashflowChartCard";
import type { CashflowCell } from "../CashflowScrubChart";
import { type PlotLock, createPlotLock } from "../Chart/plotLock";
import type { TimeDirection } from "../../internal/layout/timeDirection";
import type { ChartCollapse } from "../ChartFrame";
import type { Cell } from "../DateAxis";
import type {
  StackedLower,
  StackedSplit,
  StackedWeights,
} from "../StackedChartFrame";
import { CompareReadout } from "./CompareReadout";
import { DifferenceLegend, DifferenceStrip } from "./DifferenceStrip";
import {
  type Charted,
  type DrawnLine,
  balanceOn,
  behindSelected,
  chartLineId,
  comparedWith,
  drawComparison,
  isOutlined,
  scenarioOf,
} from "./comparedLines";
import type { DayMark } from "./dayMarks";
import type { DayRow } from "./dayRows";
import type { PointMark } from "./pointMarks";
import type { DayDifferences } from "./differences";
import { type EqualRun, equalRuns } from "./sharedRuns";
import { type CashLevels, levelSeries, levelsOf } from "./levels";
import { spreadOf } from "./spread";

/** A panel that takes the height it needs, and the chart takes the rest. */
type ContentPanel = Omit<StackedLower, "height"> & {
  readonly height?: "content";
};
/** A panel that shares the card's height with the chart, as a second chart does. */
type SharedPanel = Omit<StackedLower, "height"> & { readonly height: "share" };

/** The one panel under the chart, or a collapse for a chart alone in its card. */
type LowerPanel =
  | {
      /** A chevron that folds the card to its header, with the last balance of the
       *  line that the title names first, and the dates. The page holds the state, and gives back the
       *  height: a collapsed card is only as tall as its header. */
      collapse: ChartCollapse;
      lower?: undefined;
      differences?: undefined;
      split?: undefined;
      weights?: undefined;
    }
  | {
      /** A panel under the chart in the same card. Full screen shows both.
       *  - `height: "content"` (default) is for the `OutcomeCards` that choose
       *    the lines: it takes the height it needs.
       *  - `height: "share"` is for a second chart: the two share the height by
       *    `weights`. */
      lower?: ContentPanel;
      differences?: undefined;
      collapse?: undefined;
      split?: undefined;
      weights?: undefined;
    }
  | {
      lower: SharedPanel;
      differences?: undefined;
      collapse?: undefined;
      /** Draw the panel as a second card, each card in its own border colour. */
      split?: StackedSplit;
      /** The chart's and the panel's shares of the height. Default 3 to 2. */
      weights?: StackedWeights;
    }
  | {
      lower?: undefined;
      collapse?: undefined;
      /** A bar under the chart for each day's difference, on the chart's days. The
       *  pointer on either one reads the day on both. */
      differences?: DayDifferences;
      split?: undefined;
      weights?: undefined;
    };

export type CashflowCompareCardProps = ChartedForecasts & Charted & LowerPanel;

interface ChartedForecasts extends CashLevels {
  /** The days on the chart, from `dailyCells(start, end)`. */
  days: readonly Cell[];
  /** Days with a name, such as today or the day a forecast was made: a thin
   *  upright line with its name at the top. */
  dayMarks?: readonly DayMark[];
  /** Days of a selected line with a caption beside a dot, such as "Truck repair
   *  −$12,500". Give the most important first: where the chart is small, the last
   *  captions are left out. The card shows them with no pointer on the chart, so
   *  give each reason in `dayRows` too. */
  pointMarks?: readonly PointMark[];
  /** Rows for the hover card on some days, under the lines, such as a difference
   *  and its reason: "Truck repair  −$12,500". */
  dayRows?: readonly DayRow[];
  /** The scenario to light, such as the one whose card is under the pointer
   *  (`OutcomeCards`' `onHover`). One that is not drawn changes nothing. */
  litId?: string | null;
  /** The page's one time scale, for a chart in another card on the same days: a
   *  day sits at the same x on both, and a pointer on one marks the day on the
   *  other. Without it the card keeps its own. Give the same lock for as long as
   *  the card is on the page. When every chart on it is in this card, make it
   *  with `createPlotLock({ fullScreen: "together" })`. */
  plotLock?: PlotLock;
  /** The scenario whose name the reader points at, and null on leaving it. Pass
   *  it to `OutcomeCards`' `litId`, to light that scenario's card. */
  onLit?: (id: string | null) => void;
  /** Which way time runs. Default: down on a phone, right on anything wider. */
  direction?: TimeDirection;
}

const NO_MARKS: readonly DayMark[] = [];
const NO_POINTS: readonly PointMark[] = [];
const NO_ROWS: readonly DayRow[] = [];

const ChartWithoutFilmstrip = createCashflowChartCard({
  title: "Cash Flow",
  cellWidth: 56,
  showGridlines: true,
  scrub: false,
  zeroOnAxis: false,
  hover: true,
});

export const CashflowCompareCard: Component<CashflowCompareCardProps> = (
  props,
) => {
  const compared = createMemo(() => comparedWith(props));
  const drawn = createMemo(() =>
    drawComparison(compared(), props.baseline, props.awaited),
  );
  // The chart's own line on each day, and null where it has no balance.
  const mainCells = createMemo(() => {
    const { line } = drawn().main;
    return map((day: Cell, i: number): CashflowCell | null => {
      const balanceCents = balanceOn(line, i);
      return balanceCents === null
        ? null
        : { ...day, balanceCents, cashflowCents: 0 };
    }, props.days);
  });
  // The chart takes only the days from these: `mainCells` has the balances, and
  // no filmstrip shows a day's cash flow.
  const cells = createMemo(() =>
    map(
      (day: Cell): CashflowCell => ({
        ...day,
        balanceCents: 0,
        cashflowCents: 0,
      }),
      props.days,
    ),
  );
  // Folded, the card gives the line that its title names first: a pair's solid
  // line, which is not the chart's own.
  const foldedCents = createMemo(() => {
    const { line } = drawn().selected[0] ?? drawn().main;
    return (
      findLast((cents: number | null) => cents !== null, line.balancesCents) ??
      null
    );
  });
  const series = createMemo(() => [
    ...drawn().beside,
    ...levelSeries(levelsOf(props)),
  ]);
  // Only selected lines: the others are all grey.
  const sharedRuns = createMemo(() =>
    map(
      ({ from, to, ids }: EqualRun) => ({
        from,
        to,
        lineIds: flatMap((id: string) => {
          const lineId = chartLineId(drawn(), id);
          return lineId === null ? [] : [lineId];
        }, ids),
      }),
      equalRuns(
        map(({ line }: DrawnLine) => line, drawn().selected),
        props.days.length,
      ),
    ),
  );
  // Both panels are in one card, so they open full screen together.
  const lock = props.plotLock ?? createPlotLock({ fullScreen: "together" });
  if (props.direction !== undefined) lock.askDirection(props.direction);
  const hasDifferences = createMemo(() => props.differences !== undefined);
  const differences = () => props.differences?.days ?? [];
  const lower = createMemo((): StackedLower | undefined => {
    const [first, ...rest] = props.days;
    // The strip is built once, and new differences only move its bars.
    if (hasDifferences() && first !== undefined)
      return {
        title: <>{props.differences?.title}</>,
        legend: <DifferenceLegend days={differences()} />,
        body: (
          <DifferenceStrip
            days={[first, ...rest]}
            differences={differences()}
            lock={lock}
          />
        ),
        height: "content",
      };
    // Read once: each read of the prop builds the panel again.
    const panel = props.lower;
    return panel && { ...panel, height: panel.height ?? "content" };
  });
  return (
    <ChartWithoutFilmstrip
      lower={lower()}
      split={props.split}
      weights={props.weights}
      collapse={props.collapse}
      foldedCents={foldedCents()}
      plotLock={lock}
      direction={props.direction}
      subject={drawn().subject}
      datasetId={drawn().key}
      cells={cells()}
      balanceLineCells={mainCells()}
      balanceSeries={series()}
      sharedRuns={sharedRuns()}
      lineTone={drawn().main.tone}
      lineColor={drawn().main.line.color}
      lineLabel={drawn().main.line.name}
      lineLabelPlacement="right"
      gutterNames={drawn().hiddenNames}
      lineLitColor={drawn().main.litColor}
      lineOutlined={isOutlined(drawn().main)}
      spreadCents={spreadOf(behindSelected(drawn()))}
      // A reading compares every line, so a pointer near one fades no other. A
      // pointer on a name asks which line it is, and lights that line.
      emphasizeByNameOnly
      emphasis={chartLineId(drawn(), props.litId)}
      onEmphasis={(id) => props.onLit?.(scenarioOf(drawn(), id))}
      namesByWidth
      renderReadout={(ctx, names) => (
        <CompareReadout
          ctx={ctx}
          days={props.days}
          shown={compared()}
          selected={drawn().selected}
          unselected={drawn().unselected}
          baseline={drawn().baseline}
          levels={levelsOf(props)}
          marks={props.dayMarks ?? NO_MARKS}
          points={props.pointMarks ?? NO_POINTS}
          rows={props.dayRows ?? NO_ROWS}
          under={hasDifferences() ? "card" : "chart"}
          names={names}
          awaiting={props.awaited !== undefined}
        />
      )}
    />
  );
};
