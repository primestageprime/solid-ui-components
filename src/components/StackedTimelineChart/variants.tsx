// The two stacks a page of a plan draws over time. Each fixes its mark and its
// units, so the page passes data and callbacks only.
import type { Component } from "solid-js";
import { fmtAxisDollars } from "../CashflowScrubChart/helpers";
import {
  createStackedTimelineChart,
  type StackedTimelineChartDataProps,
} from "./StackedTimelineChart";

/** "2027-Q3", for a chart with no plot lock. On a lock the lead chart's labels stand. */
const quarterOf = (at: number): string => {
  const day = new Date(at);
  return `${day.getUTCFullYear()}-Q${Math.floor(day.getUTCMonth() / 3) + 1}`;
};

/** Hours a week, one band per series. The hours hold until they change. */
export const WeeklyHoursChart: Component<StackedTimelineChartDataProps> =
  createStackedTimelineChart({
    xTickFormat: quarterOf,
    yTickFormat: (hours) => `${hours}h`,
  });

/** The months are the columns, so they are not optional here. */
export type MonthlyMoneyChartProps = StackedTimelineChartDataProps &
  Required<Pick<StackedTimelineChartDataProps, "columns">>;

/** Money by month in cents, one column per month: money moves on a day of the
 *  month, so nothing is drawn between two months. */
export const MonthlyMoneyChart: Component<MonthlyMoneyChartProps> =
  createStackedTimelineChart({
    xTickFormat: quarterOf,
    yTickFormat: fmtAxisDollars,
    columnWidth: 0.84,
    segmentGap: 1,
  });
