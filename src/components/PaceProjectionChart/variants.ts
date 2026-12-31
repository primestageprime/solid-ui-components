// ============================================
// PaceProjectionChart Curried Variants — Depth 2 (zero CSS)
// ============================================
import type { Component } from "solid-js";
import {
  createPaceProjectionChart,
  type PaceProjectionChartDataProps,
} from "./PaceProjectionChart";

/** Several series racing to one total, each with its projected finish, the plan and today. */
export const PaceProjectionChart: Component<PaceProjectionChartDataProps> =
  createPaceProjectionChart();

/** The same chart at its parent's full size: for the only chart on a page (in a `FillChartFrame`) or in a sized panel. */
export const FillPaceProjectionChart: Component<PaceProjectionChartDataProps> =
  createPaceProjectionChart({ fill: true });
