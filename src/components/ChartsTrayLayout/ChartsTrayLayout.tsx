// ============================================
// ChartsTrayLayout — Composite (Depth 3)
// Tags: shows:card, does:view, role:panel
// Owns zero CSS files and zero inline style={}.
//
//   above?   a strip, at its own height
//   ┌ charts ───────────────┐ ┌ dial ┐   three parts of the height
//   └───────────────────────┘ └──────┘
//   ┌ tray ────────────────────────────┐   two parts
//   └──────────────────────────────────┘
//
// A page of charts over controls. It fills its height and does not scroll. The
// split never follows the content, so a new body in the tray moves no chart.
// The charts and the tray bring their own cards; the dial's card is neutral,
// because it is the same whatever the tray holds.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  FillPaneRailGrid,
  ProportionalItem,
  ProportionalStack,
  ViewportColumn,
} from "../Layout";
import { NeutralFillCardSurface } from "../Surface";

const CHARTS_PARTS = 3;
const TRAY_PARTS = 2;

export interface ChartsTrayLayoutProps {
  /** A strip over both parts, e.g. the page's tabs. */
  readonly above?: JSX.Element;
  readonly charts: JSX.Element;
  readonly dial: JSX.Element;
  /** The controls, in a card of their own. */
  readonly tray: JSX.Element;
}

export const ChartsTrayLayout: Component<ChartsTrayLayoutProps> = (props) => (
  <ViewportColumn data-charts-tray="">
    {props.above}
    <ProportionalStack>
      <ProportionalItem
        data-charts-tray-part="top"
        weight={CHARTS_PARTS}
        scrollWhenSmall={false}
      >
        <FillPaneRailGrid>
          <ProportionalStack>
            <ProportionalItem
              data-charts-tray-part="charts"
              scrollWhenSmall={false}
            >
              {props.charts}
            </ProportionalItem>
          </ProportionalStack>
          <NeutralFillCardSurface data-charts-tray-part="dial">
            {props.dial}
          </NeutralFillCardSurface>
        </FillPaneRailGrid>
      </ProportionalItem>
      <ProportionalItem
        data-charts-tray-part="tray"
        weight={TRAY_PARTS}
        scrollWhenSmall={false}
      >
        {props.tray}
      </ProportionalItem>
    </ProportionalStack>
  </ViewportColumn>
);
