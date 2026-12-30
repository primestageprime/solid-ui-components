// ============================================
// ReportChart — Primitive (Depth 1)
// Tags: shows:chart, does:layout, data:scalar, role:slot
// Composes Box. Zero CSS.
//
// The room a chart gets in a report, for a chart that fills its box. The height
// is stated, so the page does not move when the chart's data arrives.
// ============================================
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { createBox } from "../Layout";

const room = (height: number) =>
  createBox({
    style: { height: `${height}px`, width: "100%", "min-width": "0" },
  });
const PlainRoom = room(360);
const ShortRoom = room(320);
const StripRoom = createBox({ style: { height: "120px" } });
const GrownRoom = createBox({
  style: { position: "relative", width: "100%", "min-width": "0" },
});
const Filled = createBox({ style: { position: "absolute", inset: "0" } });

export interface ReportChartProps {
  /** The chart has a second strip under it (`CashflowCompareCard`'s
   *  `differences`), so it gets more room. */
  strip?: boolean;
  children: JSX.Element;
}

/** Room for a chart: 360px, or 480px with a strip under it. */
export const ReportChart: Component<ReportChartProps> = (props) => (
  <GrownRoom>
    <PlainRoom />
    <Show when={props.strip}>
      <StripRoom />
    </Show>
    <Filled>{props.children}</Filled>
  </GrownRoom>
);

export interface ShortReportChartProps {
  /** The chart in it is folded to its header (its `collapse`), so the room is only
   *  as tall as that header. */
  folded?: boolean;
  children: JSX.Element;
}

/** Room for a chart that shares its section with more text: 320px, or as
 *  tall as its content while `folded`. */
export const ShortReportChart: Component<ShortReportChartProps> = (props) => (
  <ShortRoom style={props.folded ? { height: "auto" } : undefined}>
    {props.children}
  </ShortRoom>
);
