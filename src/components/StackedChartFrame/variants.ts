import type { Component } from "solid-js";
import {
  type StackedChartFrameDataProps,
  createStackedChartFrame,
} from "./StackedChartFrame";

/** One card, two charts on one time axis, filling its parent's height. */
export const StackedChartFrame: Component<StackedChartFrameDataProps> =
  createStackedChartFrame({});
