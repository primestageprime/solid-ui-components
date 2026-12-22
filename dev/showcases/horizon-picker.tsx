// HorizonPicker — how far ahead a page projects. Here it drives one chart:
// a press changes the days the chart draws, and hover highlights its x-axis.
import { type Component, createMemo, createSignal } from "solid-js";
import { type CashflowCell, StillCashflowScrubChart } from "../../src/components/CashflowScrubChart";
import { dailyCells } from "../../src/components/DateAxis";
import { type HorizonDays, HorizonPicker } from "../../src/components/HorizonPicker";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const START = new Date("2026-05-01");
const DAY_MS = 86_400_000;

const cellsFor = (days: number): CashflowCell[] =>
  dailyCells(START, new Date(START.getTime() + days * DAY_MS)).map((cell, i) => ({
    ...cell,
    cashflowCents: Math.round(Math.sin(i / 9) * 90_000),
    balanceCents: Math.round(4_000_000 + Math.sin(i / 40) * 1_500_000 + i * 2_000),
  }));

export const HorizonPickerShowcase: Component = () => {
  const [days, setDays] = createSignal<HorizonDays>(365);
  const [hovered, setHovered] = createSignal(false);
  const cells = createMemo(() => cellsFor(days()));
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>HorizonPicker</SectionTitle>
        <MutedBody>
          The label and the four lengths are curried in. The call site passes
          the value and callbacks. Hover on the buttons highlights the x-axis.
        </MutedBody>
        <HorizonPicker value={days()} onChange={setDays} onHoverChange={setHovered} />
        <StillCashflowScrubChart cells={cells()} scrub={false} highlightXAxis={hovered()} />
        <MutedBody>{`horizon = ${days()} days`}</MutedBody>
      </div>
    </div>
  );
};
