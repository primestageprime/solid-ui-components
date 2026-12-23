// ============================================
// CompareReadout — Composite (Depth 3), internal to CashflowCompareCard.
// Tags: shows:tooltip, shows:money, does:hover, data:time-series, role:overlay
// Owns zero CSS files and zero inline style={}.
//
// The reading over the chart, and the hover card of the selected lines. With no
// pointer it reads the last day. `readout.ts` holds the words. On a chart too
// narrow for names, a panel under it lists every line in place of the card.
// ============================================
import { type Component, Show, createMemo } from "solid-js";
import type { CashflowCell, LineNames } from "../CashflowScrubChart";
import type { Cell } from "../DateAxis";
import type { ScrubChartContext } from "../ScrubChart";
import { isoDay } from "../ShortDateRange/formatShortDateRange";
import { CashHoverCard } from "./CashHoverCard";
import { ReadoutMarks } from "./ReadoutMarks";
import { UnderChartPanel } from "./UnderChartPanel";
import type { ComparedLines, DrawnLine } from "./comparedLines";
import { hoverRows, panelRows } from "./hoverRows";
import { wholeRange } from "./readings";
import { hoverReadout, isTerse, restReadout, terseReadout } from "./readout";
import { type WidestRow, widestRow } from "./widestRow";

/** The panel is as wide as the chart, so no row holds its width. */
const NO_WIDTH: WidestRow = { names: [], amount: "", range: null };

export interface CompareReadoutProps {
  ctx: ScrubChartContext<CashflowCell>;
  days: readonly Cell[];
  shown: ComparedLines;
  selected: readonly DrawnLine[];
  unselected: readonly DrawnLine[];
  /** How the chart names its lines. With `panel`, a panel under the chart lists
   *  every line, in place of the hover card. */
  names: LineNames;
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
          const full =
            day === null
              ? restReadout(
                  props.shown,
                  whole(),
                  props.days.length,
                  dayText,
                  scale,
                )
              : hoverReadout(props.shown, day, dayText(day), scale);
          return isTerse(props.names, day !== null, plotRight - plotLeft)
            ? terseReadout(full)
            : full;
        });
        return (
          <>
            <Show when={props.names === "panel" && hovered() !== null}>
              <UnderChartPanel>
                {(heightPx) => (
                  <CashHoverCard
                    day={dayText(hovered() ?? 0)}
                    rows={panelRows(props, hovered() ?? 0)}
                    // With too little room the first rows stay: the selected.
                    room={{
                      heightPx: heightPx(),
                      pointerY: () => null,
                      yOf: yOf(),
                    }}
                    widest={NO_WIDTH}
                  />
                )}
              </UnderChartPanel>
            </Show>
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
                <Show
                  when={
                    props.names !== "panel" &&
                    hovered() !== null &&
                    props.selected.length > 0
                  }
                >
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
          </>
        );
      }}
    </Show>
  );
};
