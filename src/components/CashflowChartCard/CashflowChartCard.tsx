// ============================================
// CashflowChartCard — Composite (Depth 3)
// Tags: shows:chart, shows:header, shows:axis, shows:money, does:toggle, does:drag, does:hover, data:time-series, data:multi-series, role:panel
// Owns zero CSS files and zero inline style={}.
// Composes StackedChartFrame + FixedAxisFramedCashflowScrubChart + YAxisLockDialog.
//
// The cash flow chart in its card, with every header control. The card owns
// the y-axis state (`createCentsYAxis`), so a call site passes data and
// callbacks only: no axis, size, chrome, minimize or expand prop exists here.
//
//   ┌──────────────────────────── [y-axis ▾][⤢] ┐
//   │ Cash Flow                                  │
//   │  balance lines, markers                    │
//   │  filmstrip                                 │
//   └────────────────────────────────────────────┘
//
// The card grows to fill its parent on both axes. The parent must have a
// definite height.
// ============================================
import { type Component, Show, createMemo } from "solid-js";
import { mergeProps, splitProps } from "../../internal/solid-compat";
import { findLast } from "../../fn";
import { createCentsYAxis } from "../../hooks/createCentsYAxis";
import {
  type CashflowCell,
  type FixedAxisCashflowScrubChartDataProps,
  FixedAxisFramedCashflowScrubChart,
} from "../CashflowScrubChart";
import { cashflowFitCents, fmtBalanceDollars } from "../CashflowScrubChart/helpers";
import { type ChartCollapse, YAxisLockDialog } from "../ChartFrame";
import { minimizedSummary } from "../ScrubChart/helpers";
import {
  StackedChartFrame,
  type StackedLower,
  type StackedSplit,
  type StackedWeights,
} from "../StackedChartFrame";
import { MutedBody } from "../Text";

/** The chart props the card decides itself: the y-axis, the size, and the
 *  chart's own controls, which the card's header replaces. */
type CardOwnedChartProps =
  | "yMin"
  | "yMax"
  | "yPadFraction"
  | "yFitDomain"
  | "yFitMargin"
  | "yFitBounds"
  | "yTickCount"
  | "yScaleMode"
  | "onYScaleModeChange"
  | "yAxisMode"
  | "onYAxisModeChange"
  | "onYRangeChange"
  | "chartHeight"
  | "chartHeightExpanded"
  | "expanded"
  | "onExpandedChange"
  | "topAction"
  | "minimized"
  | "onMinimizedChange"
  | "renderMinimized";

/** Presentational choices, locked when a variant is defined. */
export interface CashflowChartCardOverrides {
  /** The card's title. */
  title: string;
  /** Width of one filmstrip day in px. */
  cellWidth: number;
  /** A rule across the plot at each y tick. */
  showGridlines: boolean;
  /** The filmstrip and its scrub gestures. */
  scrub: boolean;
  /** Whether the y-axis always reaches zero (default). With `false`, the axis fits the
   *  drawn lines alone, so lines that are close together stand further apart. */
  zeroOnAxis?: boolean;
  /** The crosshair, and the tooltip `renderHoverTooltip` fills. */
  hover: boolean;
}

/** Data and callbacks: everything a call site passes. */
export type CashflowChartCardDataProps = Omit<
  FixedAxisCashflowScrubChartDataProps,
  CardOwnedChartProps | keyof CashflowChartCardOverrides
> & {
  /** What is on the chart, after the title: "Cash Flow · Busy summer". */
  subject?: string;
  /** The dataset on the chart (the scenario's id). A new id fits the y-axis to
   *  the new data; change it in the same batch as `cells`. */
  datasetId?: string;
  /** A second panel in the same card, under a rule: a chart, or a row of cards
   *  with `height: "content"`. Full screen shows both. */
  lower?: StackedLower;
  /** Draw `lower` as a second card, each card in its own border colour. */
  split?: StackedSplit;
  /** The chart's and the second panel's shares of the height. Default 3 to 2. */
  weights?: StackedWeights;
  /** The collapse chevron, for a card with no second panel. Collapsed, the header
   *  shows the line's last balance and the dates. */
  collapse?: ChartCollapse;
  /** The balance that the collapsed header shows, for a chart whose own line is
   *  not the one to name. Null: that line has none. Default: the last balance of
   *  the chart's own line. */
  foldedCents?: number | null;
};

export type CashflowChartCardProps = CashflowChartCardOverrides &
  CashflowChartCardDataProps;

const CashflowChartCardBase: Component<CashflowChartCardProps> = (props) => {
  const [card, chart] = splitProps(props, [
    "title",
    "subject",
    "datasetId",
    "lower",
    "split",
    "weights",
    "collapse",
    "foldedCents",
    "zeroOnAxis",
  ]);
  // Held once: each read of the prop would build its panel again.
  const lower = createMemo(() => card.lower);
  const fitCents = createMemo(() => cashflowFitCents(chart, card.zeroOnAxis));
  const y = createCentsYAxis(fitCents, () => card.datasetId);
  // On its own line under the title: beside the buttons it has no room on a phone.
  const summary = createMemo((): string | undefined => {
    if (card.lower !== undefined || card.collapse?.collapsed !== true) return;
    const own = () =>
      findLast(
        (cell: CashflowCell | null): cell is CashflowCell => cell !== null,
        chart.balanceLineCells ?? chart.cells,
      )?.balanceCents;
    const cents = card.foldedCents === undefined ? own() : card.foldedCents;
    return cents == null
      ? undefined
      : `${fmtBalanceDollars(cents)} · ${minimizedSummary(chart.cells)}`;
  });
  return (
    <>
      <StackedChartFrame
        title={card.subject ? `${card.title} · ${card.subject}` : card.title}
        lower={lower()}
        split={card.split}
        weights={card.weights}
        collapse={card.collapse}
        legend={
          <Show when={summary()}>
            {(line) => <MutedBody data-chart-summary="">{line()}</MutedBody>}
          </Show>
        }
        yAxis={{
          mode: y.axis.mode(),
          onModeChange: y.axis.setMode,
          onPress: y.axis.press,
        }}
      >
        <FixedAxisFramedCashflowScrubChart
          {...chart}
          chartHeight="fill"
          yAxisMode={y.axis.mode()}
          yMin={y.domainCents()?.[0]}
          yMax={y.domainCents()?.[1]}
        />
      </StackedChartFrame>
      <YAxisLockDialog
        open={y.axis.dialogOpen()}
        lock={y.axis.lock()}
        onLock={y.axis.setLock}
        onClose={y.axis.closeDialog}
      />
    </>
  );
};

export function createCashflowChartCard(
  defaults: CashflowChartCardOverrides,
): Component<CashflowChartCardDataProps> {
  return (props) => <CashflowChartCardBase {...mergeProps(defaults, props)} />;
}
