// ============================================
// DifferenceStrip — Composite (Depth 3), internal to CashflowCompareCard.
// Tags: shows:chart, shows:bar, does:hover, data:time-series, role:panel
// Owns zero CSS files and zero inline style={}.
//
// One bar for each day's difference, under the cash flow chart and on its days.
// The plot lock gives the plot's two ends and the hovered day, so a day has one x
// on both and a pointer on either one reads both.
// ============================================
import { ownedRef, createSignal, onCleanup } from "../../internal/solid-compat";
import { type Component, createMemo } from "solid-js";
import { Dynamic } from "@solidjs/web";
import { map } from "../../fn";
import { observeSize } from "../../internal/dom/observeSize";
import { useTimeDirection } from "../../internal/layout/useTimeDirection";
import { Chart } from "../Chart";
import { DOWN_MIN_HEIGHT_PX } from "../Chart/orientation";
import { dayCellDomain, joinLockedAxis } from "../Chart/lockedTimeAxis";
import type { PlotLock } from "../Chart/plotLock";
import type { Cell } from "../DateAxis";
import { createBox } from "../Layout";
import { Legend } from "../Legend";
import { VarianceStrip } from "../VarianceStrip";
import { VarianceMark } from "../VarianceStrip/VarianceMark";
import {
  type DayDifference,
  barsOf,
  fmtDifference,
  kindsIn,
} from "./differences";

const HEIGHT = 84;
/** The width until the box is measured. */
const UNMEASURED = 640;
/** Room for half a line of text above and below the two amounts at the left. */
const EDGE = 8;
/** Room at the left for "−$999.9k". The chart above has as much or more. */
const LEFT = 52;
/** A strip of small differences stays flat: its scale is at least $1,000. */
const LEAST_CENTS = 100_000;

const StripBox = createBox({
  style: { width: "100%", height: `${HEIGHT}px` },
});
/** The strip running down: a column as long as a chart's time. */
const DownStripBox = createBox({
  style: { width: "100%", height: `${DOWN_MIN_HEIGHT_PX}px` },
});

export const DifferenceLegend: Component<{
  days: readonly DayDifference[];
}> = (props) => (
  <Legend
    items={map(
      ({ kind, label }) => ({ label, swatch: <VarianceMark kind={kind} /> }),
      kindsIn(props.days),
    )}
  />
);

export interface DifferenceStripProps {
  /** The days of the chart above. At least one. */
  days: readonly [Cell, ...Cell[]];
  differences: readonly DayDifference[];
  lock: PlotLock;
}

export const DifferenceStrip: Component<DifferenceStripProps> = (props) => {
  let host: HTMLDivElement | undefined;
  const [box, setBox] = createSignal({ width: UNMEASURED });
  // It shares the chart's time axis, so it turns with it.
  const direction = useTimeDirection(() => props.lock.asked());
  const down = () => direction() === "down";
  const watch = (el: HTMLDivElement) => {
    host = el;
    onCleanup(
      observeSize(el, ({ width, height }) => setBox({ width: down() ? height : width })),
    );
  };
  const insets = joinLockedAxis(
    props.lock,
    () => ({ left: LEFT, right: 0 }),
    box,
    () => host,
    down,
  );
  const domain = createMemo(() => {
    const last = props.days[props.days.length - 1] ?? props.days[0];
    return dayCellDomain([props.days[0].start, last.start]);
  });
  const bars = createMemo(() => barsOf(props.differences));
  return (
    <Dynamic component={down() ? DownStripBox : StripBox} ref={ownedRef(watch)}>
      <Chart
        direction={direction()}
        fill={down()}
        width={box().width}
        height={HEIGHT}
        xDomain={domain()}
        yDomain={[-1, 1]}
        margin={{ top: EDGE, bottom: EDGE, ...insets() }}
        hoverLock={props.lock}
      >
        <VarianceStrip
          data={bars()}
          x={(bar) => bar.at}
          value={(bar) => bar.cents}
          kind={(bar) => bar.kind}
          placement="plot"
          minExtent={LEAST_CENTS}
          format={fmtDifference}
          guide={false}
          litX={props.lock.hovered()?.at}
        />
      </Chart>
    </Dynamic>
  );
};
