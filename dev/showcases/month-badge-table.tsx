// MonthBadgeTable — one word per row per month, as a table and as the narrow
// column's cards (ControlCard), with HintedTitle and HintedBadges over them.
import type { Component } from "solid-js";
import { ControlCard, SeriesMark } from "../../src/components/ControlCard";
import { DatedJumpRow } from "../../src/components/DatedJumpRow";
import {
  HintedBadges,
  HintedTitle,
  MonthBadgeCards,
  type MonthBadgeRow,
  MonthBadgeTable,
} from "../../src/components/MonthBadgeTable";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const MONTHS = ["Jan 2027", "Feb 2027", "Mar 2027", "Apr 2027"].map((label) => ({ id: label, label }));
const fits = { label: "Fits", tone: "compliant", tip: "Needs 120 to 180 of 320 hours." } as const;
const may = { label: "May run short", tone: "warning", tip: "Needs 240 to 340 of 320 hours." } as const;
const short = { label: "Runs short", tone: "violation", tip: "Needs 360 to 480 of 320 hours." } as const;
const ROWS: readonly MonthBadgeRow[] = [
  { id: "laborer", name: "laborer", seriesColor: "var(--sui-cat-1)", badges: [fits, may, short, fits] },
  { id: "painter", name: "painter", seriesColor: null, hint: "Added in March", badges: [null, null, fits, fits] },
];

export const MonthBadgeTableShowcase: Component = () => (
  <div class="component-section">
    <SectionTitle>MonthBadgeTable</SectionTitle>
    <HintedTitle title="When the work starts" hint="Each month's jobs wait their turn for the hours on hand." />
    <HintedBadges
      hint="Against staff only."
      badges={[
        { label: "2 weeks sooner", tone: "compliant" },
        { label: "-$3k margin", tone: "warning" },
      ]}
    />
    <MonthBadgeTable nameHeader="Role" months={MONTHS} rows={ROWS} />
    <MutedBody>
      <SeriesMark color="var(--sui-cat-1)" /> drawn in the chart, <SeriesMark color={null} /> not drawn.
    </MutedBody>
    <MutedBody>The same rows in a narrow column.</MutedBody>
    <div class="demo-maxw-420">
      <MonthBadgeCards months={MONTHS} rows={ROWS} />
      <DatedJumpRow
        label="Starts later:"
        jumps={[
          { id: "ada", label: "Ada — starts Jan 3", hint: "Show Ada on that day", reachable: true },
          { id: "ben", label: "Ben — starts Jun 1", hint: "After the end of the chart", reachable: false },
        ]}
        onJump={() => {}}
      />
      <ControlCard id="roof" name="Roofing" mark={{ color: "var(--sui-cat-2)" }} badge="Changed" note="12 contracts a year" />
    </div>
  </div>
);
