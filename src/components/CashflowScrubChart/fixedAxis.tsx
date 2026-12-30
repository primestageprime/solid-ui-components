// ============================================
// FixedAxisFramedCashflowScrubChart — curried variant (Depth inherited, zero CSS)
// Tags: shows:chart, shows:axis, shows:money, does:zoom, does:drag, does:hover, data:time-series, data:multi-series, role:panel
// Composes FramedCashflowScrubChart; owns no CSS.
//
// THE Y-AXIS NEVER MOVES (owner, 2026-12-09: "the y-axis ... should never
// move"). The framed chart measures its widest y label, so its axis column
// changes width with the data, and the plot shifts between pages. This variant
// bakes one width, `CASHFLOW_FIXED_Y_AXIS_WIDTH` (56px), that holds "−$12.5M"
// at the 10px label font plus the 8px gap. Approved by the owner 2026-12-09.
//
// UpperFixedAxisFramedCashflowScrubChart is the same chart for the UPPER place
// of two charts on one plot lock: it draws no month labels, because the chart
// below draws the same ones.
// ============================================
import type { Component } from "solid-js";
import { mergeProps } from "../../internal/solid-compat";
import {
  type CashflowScrubChartDataProps,
  FramedCashflowScrubChart,
  createCashflowScrubChart,
} from "./CashflowScrubChart";

/** The y-axis column width in px: "−$12.5M" at 10px, plus the 8px gap. */
export const CASHFLOW_FIXED_Y_AXIS_WIDTH = 56;

/** Props of `FixedAxisFramedCashflowScrubChart`: the framed chart's data
 *  props, without `yAxisWidth`, which the variant bakes. */
export type FixedAxisCashflowScrubChartDataProps = Omit<
  CashflowScrubChartDataProps,
  "yAxisWidth"
>;

/** FixedAxisFramedCashflowScrubChart — `FramedCashflowScrubChart` with the
 *  y-axis column fixed at 56px, so the axis and the plot stay in one place on
 *  every page whatever the data. */
export const FixedAxisFramedCashflowScrubChart: Component<
  FixedAxisCashflowScrubChartDataProps
> = (props) => (
  <FramedCashflowScrubChart
    {...mergeProps({ yAxisWidth: CASHFLOW_FIXED_Y_AXIS_WIDTH }, props)}
  />
);

/** The framed chart that leaves its month labels to the chart below. */
const UpperFramedCashflowScrubChart = createCashflowScrubChart({
  chrome: "frame",
  yFitTransition: false,
  expandTransition: false,
  hideXLabels: true,
});

/** UpperFixedAxisFramedCashflowScrubChart — `FixedAxisFramedCashflowScrubChart`
 *  without month labels, for the place directly above another member of its
 *  `plotLock`. It draws its tick marks, and the plot takes the 18px that frees.
 *  It still publishes the labelled ticks, so the member below names the months.
 *  Alone on a page it leaves the months unnamed: use the fixed-axis chart. */
export const UpperFixedAxisFramedCashflowScrubChart: Component<
  FixedAxisCashflowScrubChartDataProps
> = (props) => (
  <UpperFramedCashflowScrubChart
    {...mergeProps({ yAxisWidth: CASHFLOW_FIXED_Y_AXIS_WIDTH }, props)}
  />
);
