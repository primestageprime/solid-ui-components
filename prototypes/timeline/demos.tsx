// Live SUI renders of each section's options (best pick and close cousins),
// on the prototype's sample data, for the blueprint modal. Each demo uses
// SUI public exports only and reads the one prototype store.
import { RangeIso } from "./compositions";
import type { Component } from "solid-js";
import type { Option } from "../page-kit/blueprint";
import {
  DD,
  DH,
  DHeader,
  DRow,
  DT,
  DTableWithHeader,
} from "../../src/index";
import { DayRegion, ScenarioPicker, TimelineChart } from "./regions";

const dayWithHeader: Component = () => (
  <DTableWithHeader
    header={
      <DHeader>
        <DH>Fact</DH>
        <DH>Value</DH>
      </DHeader>
    }
  >
    <DRow>
      <DT>Date</DT>
      <DD>Mar 15, 2027</DD>
    </DRow>
    <DRow>
      <DT>Weekday</DT>
      <DD>Monday</DD>
    </DRow>
    <DRow>
      <DT>Net</DT>
      <DD>−$18,500</DD>
    </DRow>
  </DTableWithHeader>
);

export const OPTIONS = {
  timeRange: [
    { part: "DateTimeRange", sizing: { w: "hugs", h: "hugs" }, why: "SUI's DateTimeRange: the horizon's dates (2027-01-01 — 2027-12-31); follows J. Its mode is an option passed at the slot (date).", demo: RangeIso },
  ],
  scenarioPicker: [
    { part: "Picker", sizing: { w: "hugs", h: "hugs" }, why: "Best pick, the only one: SUI's one pick-one drop-down; a colour dot per scenario; holds the width of the longest name.", demo: ScenarioPicker },
  ],
  chart: [
    { part: "CashflowChartCard", sizing: { w: "grows", h: "grows" }, why: "Best pick, the only one: the cash flow card with its own title, y-axis split button, lock dialog and full screen; balance line, scrub window, rule markers and day filmstrip. Drag it, click a marker.", demo: TimelineChart },
  ],
  dayContext: [
    { part: "DTable", sizing: { w: "grows", h: "hugs" }, why: "Best pick: the key/value DataList, one row a fact.", demo: DayRegion },
    { part: "DTableWithHeader", sizing: { w: "grows", h: "hugs" }, why: "Close cousin: adds a header row this list doesn't need.", demo: dayWithHeader },
  ],
} as const satisfies Record<string, readonly Option[]>;

