// ColumnChart curried variants — Depth 2 (zero CSS).
import type { Component } from "solid-js";
import { type ColumnChartDataProps, createColumnChart } from "./ColumnChart";

/** How much in all, and what it is made of. */
export const StackedColumnChart: Component<ColumnChartDataProps> =
  createColumnChart({ layout: "stacked", height: 210 });

/** How the parts of each category compare. */
export const GroupedColumnChart: Component<ColumnChartDataProps> =
  createColumnChart({ layout: "grouped", height: 270 });
