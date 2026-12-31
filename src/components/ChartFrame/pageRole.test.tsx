// The page-role rule: a chart alone on its page fills it, a chart among other
// panels is compact. jsdom has no layout, so these assert the sizing contract
// (which box states a height, which passes its parent's down).
import { render } from "@solidjs/testing-library";
import type { Component } from "solid-js";
import { describe, expect, it } from "vitest";
import { BurndownChart, FillBurndownChart } from "../BurndownChart";
import {
  CompletionTimeline,
  FillCompletionTimeline,
} from "../CompletionTimeline";
import {
  FillPaceProjectionChart,
  PaceProjectionChart,
} from "../PaceProjectionChart";
import { FillThroughputChart, ThroughputChart } from "../ThroughputChart";
import {
  CHART_FRAME_HEIGHT,
  COMPACT_CHART_FRAME_HEIGHT,
  ChartFrame,
  CompactChartFrame,
  FillChartFrame,
} from "./index";

const columnHeight = (Frame: typeof ChartFrame): string => {
  const { container } = render(() => (
    <Frame title="Credits">
      <span />
    </Frame>
  ));
  const box = container.querySelector(".sui-fullscreen-box") as HTMLElement;
  return (box.firstElementChild as HTMLElement).style.height;
};

describe("a frame's height follows the chart's role on the page", () => {
  it("compact < standard, and only the solo frame takes its parent's height", () => {
    expect(COMPACT_CHART_FRAME_HEIGHT).toBeLessThan(CHART_FRAME_HEIGHT);
    expect(columnHeight(CompactChartFrame)).toBe(
      `${COMPACT_CHART_FRAME_HEIGHT}px`,
    );
    expect(columnHeight(ChartFrame)).toBe(`${CHART_FRAME_HEIGHT}px`);
    expect(columnHeight(FillChartFrame)).toBe("100%");
  });
});

const bars = [
  {
    label: "Mon",
    planned_complete: 1,
    planned_incomplete: 4,
    unplanned_complete: 0,
    unplanned_incomplete: 1,
  },
  {
    label: "Tue",
    planned_complete: 3,
    planned_incomplete: 2,
    unplanned_complete: 1,
    unplanned_incomplete: 0,
  },
];
const now = Date.now();

const PAIRS: readonly [string, Component, Component][] = [
  [
    "BurndownChart",
    () => <BurndownChart bars={bars} />,
    () => <FillBurndownChart bars={bars} />,
  ],
  [
    "CompletionTimeline",
    () => <CompletionTimeline completions={[]} />,
    () => <FillCompletionTimeline completions={[]} />,
  ],
  [
    "PaceProjectionChart",
    () => <PaceProjectionChart series={[]} total={10} />,
    () => <FillPaceProjectionChart series={[]} total={10} />,
  ],
  [
    "ThroughputChart (rate)",
    () => <ThroughputChart dataPoints={[]} />,
    () => <FillThroughputChart dataPoints={[]} />,
  ],
  [
    "ThroughputChart (completion)",
    () => <ThroughputChart completions={[]} now={now} />,
    () => <FillThroughputChart completions={[]} now={now} />,
  ],
];

describe("every fixed-size time series chart has a filling variant", () => {
  it.each(PAIRS)("%s", (_name, Sized, Fill) => {
    const fills = (C: Component) =>
      render(() => <C />).container.querySelector(".sui-chart--fill") !== null;
    expect(fills(Sized)).toBe(false);
    expect(fills(Fill)).toBe(true);
  });

  // A frame's body is a plain block, where a `flex: 1` shell collapses to 0px:
  // every box from the parent to the chart must pass the height down.
  it.each(PAIRS)("%s: its root resolves against a block parent", (_n, _S, Fill) => {
    const root = render(() => <Fill />).container.firstElementChild as HTMLElement;
    expect(
      root.matches(".sui-chart--fill, .stack--fill"),
    ).toBe(true);
  });
});
