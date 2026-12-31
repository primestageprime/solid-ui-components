// ============================================
// TimeChartStack — Composite (Depth 2)
// Tags: does:layout, role:container, shows:chart
// No CSS, no inline style.
//
// Any number of time charts stacked in equal shares of the height. The stack
// makes ONE plot lock and hands it to every chart's body, so all of them
// share one time scale, one plot box and one hover by construction: a page
// cannot forget to wire it.
//
//   ┌──────────────────────────────┐
//   │ chart 1 (title, actions)      │
//   ├──────────────────────────────┤
//   │ chart 2                       │
//   ├──────────────────────────────┤
//   │ …                             │
//   └──────────────────────────────┘
// ============================================
import { type Component, For } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  type PlotLock,
  type PlotLockOptions,
  createPlotLock,
} from "../Chart/plotLock";
import type { TimeDirection } from "../../internal/layout/timeDirection";
import { FillColumn, HalfFillColumn } from "../Layout/variants";
import { StackedChartFrame } from "../StackedChartFrame/variants";

/** One chart in the stack. */
export interface TimeChart {
  readonly id: string;
  readonly title: string;
  /** The chart; it joins `lock` (pass it as the chart's `plotLock`). */
  readonly body: (lock: PlotLock) => JSX.Element;
  readonly actions?: JSX.Element;
  readonly legend?: JSX.Element;
}

export interface TimeChartStackProps {
  charts: readonly TimeChart[];
  /** The lock's options (`labels: "shared"`). Presentational: curried. */
  lock?: PlotLockOptions;
  /** Which way every chart runs time. Default: each follows the layout law. */
  direction?: TimeDirection;
}

/** Time charts stacked in equal shares of the height, all on one plot lock. */
export const TimeChartStack: Component<TimeChartStackProps> = (props) => {
  const lock = createPlotLock(props.lock);
  if (props.direction !== undefined) lock.askDirection(props.direction);
  return (
    <FillColumn>
      <For each={props.charts}>
        {(chart) => (
          <HalfFillColumn>
            <StackedChartFrame
              title={chart.title}
              actions={chart.actions}
              legend={chart.legend}
              height="fill"
            >
              {chart.body(lock)}
            </StackedChartFrame>
          </HalfFillColumn>
        )}
      </For>
    </FillColumn>
  );
};
