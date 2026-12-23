// ============================================
// CompareReadout — Composite (Depth 3), internal to CashflowCompareCard.
// Tags: shows:tooltip, shows:money, does:hover, data:time-series, role:overlay
// Owns zero CSS files and zero inline style={}.
//
// The reading over the chart, and the hover card of the selected lines. With no
// pointer it reads the last day. `readout.ts` holds the words.
// ============================================
import { type Component, Show, createMemo } from "solid-js";
import type { CashflowCell } from "../CashflowScrubChart";
import type { Cell } from "../DateAxis";
import type { ScrubChartContext } from "../ScrubChart";
import { isoDay } from "../ShortDateRange/formatShortDateRange";
import { CashHoverCard } from "./CashHoverCard";
import { ReadoutMarks } from "./ReadoutMarks";
import type { ComparedLines, DrawnLine } from "./comparedLines";
import { hoverRows } from "./hoverRows";
import { wholeRange } from "./readings";
import { hoverReadout, restReadout } from "./readout";
import { widestRow } from "./widestRow";

export interface CompareReadoutProps {
  ctx: ScrubChartContext<CashflowCell>;
  days: readonly Cell[];
  shown: ComparedLines;
  selected: readonly DrawnLine[];
}

export const CompareReadout: Component<CompareReadoutProps> = (props) => {
  const whole = createMemo(() => wholeRange(props.shown));
  const widest = createMemo(() => widestRow(props.selected));
  const dayText = (i: number): string => {
    const day = props.days[i];
    return day ? isoDay(day.start) : "";
  };
  const hovered = createMemo(() => props.ctx.liveHoverIndex());
  return (
    <Show when={props.days.length > 0 && props.ctx.yToPlot}>
      {(yOf) => {
        const readout = createMemo(() => {
          const { plotLeft, plotRight, cellToX } = props.ctx;
          const scale = { plotLeft, plotRight, xOf: cellToX, yOf: yOf() };
          const day = hovered();
          return day === null
            ? restReadout(
                props.shown,
                whole(),
                props.days.length,
                dayText,
                scale,
              )
            : hoverReadout(props.shown, day, dayText(day), scale);
        });
        return (
          <ReadoutMarks
            readout={readout()}
            plot={{
              left: props.ctx.plotLeft,
              right: props.ctx.plotRight,
              top: props.ctx.plotTop,
              bottom: props.ctx.plotBottom,
              frameRight: props.ctx.width,
            }}
            card={
              <Show when={hovered() !== null && props.selected.length > 0}>
                <CashHoverCard
                  day={dayText(hovered() ?? 0)}
                  rows={hoverRows(props.selected, hovered() ?? 0)}
                  room={{
                    // Clear of the day chip under the plot.
                    heightPx: props.ctx.plotBottom - props.ctx.plotTop,
                    pointerY: props.ctx.liveHoverY,
                    yOf: yOf(),
                  }}
                  widest={widest()}
                />
              </Show>
            }
          />
        );
      }}
    </Show>
  );
};
