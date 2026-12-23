// ============================================
// CashflowCompareCard — Composite (Depth 4)
// Tags: shows:chart, shows:money, does:hover, data:time-series, data:multi-series, role:panel
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only).
//
// CashflowChartCard for comparing forecasts. The page says WHAT is compared,
// as data: every line alike, one line over the others, or a secondary against a
// primary. The card decides each line's tone, shades the gap and names what is
// compared in its title, so a page sets no fill, no tone, no title and no class. `comparedLines.ts` holds that rule.
//
// It has no filmstrip: a day's own flow is not what is compared. The y-axis
// fits the lines and the floor, not zero, so the gap between two lines shows.
// It fits again when other lines come onto the chart.
//
// Data-only: every prop is call-site data, so there is no factory.
// ============================================
import { type Component, createMemo } from "solid-js";
import { map } from "../../fn";
import { createCashflowChartCard } from "../CashflowChartCard";
import type { CashflowBalanceSeries, CashflowCell } from "../CashflowScrubChart";
import type { Cell } from "../DateAxis";
import type { StackedLower } from "../StackedChartFrame";
import { type ComparedLines, drawComparison } from "./comparedLines";

export interface CashflowCompareCardProps {
  /** The days on the chart, from `dailyCells(start, end)`. */
  days: readonly Cell[];
  shown: ComparedLines;
  /** A level that cash must not cross, in cents. */
  floorCents?: number;
  /** A panel under the chart in the same card, such as the `OutcomeCards` that
   *  choose the lines. It takes the height it needs, and the chart takes the
   *  rest. Full screen shows both. */
  lower?: Omit<StackedLower, "height">;
}

const ChartWithoutFilmstrip = createCashflowChartCard({
  title: "Cash Flow",
  cellWidth: 56,
  showGridlines: true,
  scrub: false,
  zeroOnAxis: false,
  hover: true,
});

const floorSeries = (cents: number): CashflowBalanceSeries => ({
  id: "floor",
  tone: "floor",
  balanceCents: () => cents,
});

export const CashflowCompareCard: Component<CashflowCompareCardProps> = (
  props,
) => {
  const drawn = createMemo(() => drawComparison(props.shown));
  const cells = createMemo((): CashflowCell[] => {
    const line = drawn().main.balancesCents;
    const on = (i: number) => line[i] ?? 0;
    return map(
      (day: Cell, i: number) => ({
        ...day,
        balanceCents: on(i),
        cashflowCents: i === 0 ? 0 : on(i) - on(i - 1),
      }),
      props.days,
    );
  });
  // A line can stop before the last day. The chart draws its own line from
  // these, so it stops there too, and does not fall to $0.
  const mainCells = createMemo(() => {
    const all = cells();
    return all.slice(0, drawn().main.balancesCents.length);
  });
  const series = createMemo(() =>
    props.floorCents === undefined
      ? drawn().beside
      : [...drawn().beside, floorSeries(props.floorCents)],
  );
  const lower = createMemo((): StackedLower | undefined => {
    // Read once: each read of the prop builds the panel again.
    const panel = props.lower;
    return panel && { ...panel, height: "content" };
  });
  return (
    <ChartWithoutFilmstrip
      lower={lower()}
      subject={drawn().subject}
      datasetId={drawn().key}
      cells={cells()}
      balanceLineCells={mainCells()}
      balanceSeries={series()}
      lineTone={drawn().mainTone}
      lineLabel={drawn().main.name}
      lineLabelPlacement="right"
    />
  );
};
