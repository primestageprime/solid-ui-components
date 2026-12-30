/**
 * LevelsTimeline showcase — MONTH LABELS ON A PHONE (2026-12-21).
 *
 * Two charts on one plot lock, each in a phone's 302 by 150 box. The cash flow
 * chart leads and names the months; the levels chart draws the same labels at
 * the same days. A year of months does not fit in 302px, so the lead keeps
 * every tick mark and drops the labels that would collide.
 */
import { attrValue } from "../../../src/internal/solid-compat";
import { type Component, For, createMemo } from "solid-js";
import type {
  CashflowCell,
  FixedAxisCashflowScrubChartDataProps,
} from "../../../src/components/CashflowScrubChart";
import {
  FixedAxisFramedCashflowScrubChart,
  UpperFixedAxisFramedCashflowScrubChart,
} from "../../../src/components/CashflowScrubChart";
import { createPlotLock } from "../../../src/components/Chart/plotLock";
import { dailyCells } from "../../../src/components/DateAxis";
import {
  TightStack,
  createBox,
  createRow,
} from "../../../src/components/Layout";
import { createLevelsTimeline } from "../../../src/components/LevelsTimeline";
import type { Level } from "../../../src/components/LevelsTimeline";
import { NoteText, TextTitle } from "../../../src/components/Text";

/** The chart box of a 390px phone, inside the page's own padding. */
const PhoneChartBox = createBox({
  style: { width: "302px", height: "150px" },
});

const WrapRow = createRow({ gap: "lg", wrap: true });

const PayLevels = createLevelsTimeline({
  formatValue: (value: number) => `$${value / 1000}k`,
});

const FIRST = new Date("2026-12-21T00:00:00Z");
const SPANS = [
  { id: "3m", name: "3 months", months: 3 },
  { id: "6m", name: "6 months", months: 6 },
  { id: "1y", name: "1 year", months: 12 },
  { id: "2y", name: "2 years", months: 24 },
] as const;

/** The day `months` after FIRST. */
const lastDay = (months: number): Date =>
  new Date(Date.UTC(2026, 11 + months, 21));

const cellsTo = (last: Date): CashflowCell[] =>
  dailyCells(FIRST, last).map((cell, i) => ({
    ...cell,
    cashflowCents: i % 30 === 0 ? 4_000_000 : -120_000,
    balanceCents: 90_000_000 + Math.round(20_000_000 * Math.sin(i / 40)),
  }));

const LEVELS: readonly Level[] = [
  {
    id: "low",
    label: "$100k",
    value: 100_000,
    points: [{ at: FIRST, count: 3 }],
  },
  {
    id: "high",
    label: "$140k",
    value: 140_000,
    points: [{ at: new Date("2027-02-15T00:00:00Z"), count: 2 }],
  },
];

/** The two charts on one lock, with the upper chart the caller names. */
const LockedPair: Component<{
  id: string;
  months: number;
  upper: Component<FixedAxisCashflowScrubChartDataProps>;
}> = (props) => {
  const lock = createPlotLock({ labels: "shared" });
  const last = createMemo(() => lastDay(props.months));
  const cells = createMemo(() => cellsTo(last()));
  const Upper = props.upper;
  return (
    <div data-month-labels={attrValue(props.id)}>
      <PhoneChartBox>
        <Upper
          cells={cells()}
          chartHeight="fill"
          scrub={false}
          hover
          showGridlines
          plotLock={lock}
        />
      </PhoneChartBox>
      <PhoneChartBox>
        <PayLevels
          levels={LEVELS}
          mutations={[]}
          domain={[FIRST, last()]}
          plotLock={lock}
        />
      </PhoneChartBox>
    </div>
  );
};

/** One upper chart over all four spans. */
const PairRow: Component<{
  id: string;
  upper: Component<FixedAxisCashflowScrubChartDataProps>;
}> = (props) => (
  <WrapRow>
    <For each={SPANS}>
      {(span) => (
        <TightStack>
          <NoteText>{span.name}</NoteText>
          <LockedPair
            id={`${props.id}-${span.id}`}
            months={span.months}
            upper={props.upper}
          />
        </TightStack>
      )}
    </For>
  </WrapRow>
);

export const MonthLabels: Component = () => (
  <TightStack>
    <TextTitle>
      Month labels on a phone: every tick stays, the labels never collide
    </TextTitle>
    <PairRow id="both" upper={FixedAxisFramedCashflowScrubChart} />
    <TextTitle>
      The upper chart leaves its month labels to the chart below
    </TextTitle>
    <PairRow id="upper" upper={UpperFixedAxisFramedCashflowScrubChart} />
  </TightStack>
);
