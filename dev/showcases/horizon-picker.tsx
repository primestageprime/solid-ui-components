// HorizonPicker — how far ahead a page projects. Here it drives one chart:
// a press changes the days the chart draws, and hover highlights its x-axis.
// HorizonRangePicker adds the dates, in a SubHeader and on its own.
// DropdownHorizonPicker shares the same days, in a phone-wide row and in a block.
import { type Component, createMemo } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { type CashflowCell, StillCashflowScrubChart } from "../../src/components/CashflowScrubChart";
import { dailyCells } from "../../src/components/DateAxis";
import {
  DropdownHorizonPicker,
  type HorizonDays,
  HorizonPicker,
  HorizonRangePicker,
} from "../../src/components/HorizonPicker";
import { Picker, type PickerOption } from "../../src/components/Picker";
import { SubHeader } from "../../src/components/SubHeader";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const START = new Date("2026-05-01");
/** A first of January, so one horizon is a whole year and another crosses it. */
const RANGE_START = new Date("2027-01-01");
const DAY_MS = 86_400_000;

type Scenario = "base" | "lean" | "crane";
const SCENARIOS: readonly PickerOption<Scenario>[] = [
  { id: "base", label: "Baseline", mark: { color: "#a855f7" } },
  { id: "lean", label: "Lean", mark: { color: "#22d3ee", shape: "diamond" } },
  { id: "crane", label: "Second harbour crane from March", mark: { color: "#f97316" } },
];

const cellsFor = (days: number): CashflowCell[] =>
  dailyCells(START, new Date(START.getTime() + days * DAY_MS)).map((cell, i) => ({
    ...cell,
    cashflowCents: Math.round(Math.sin(i / 9) * 90_000),
    balanceCents: Math.round(4_000_000 + Math.sin(i / 40) * 1_500_000 + i * 2_000),
  }));

export const HorizonPickerShowcase: Component = () => {
  const [days, setDays] = createSignal<HorizonDays>(365);
  const [hovered, setHovered] = createSignal(false);
  const [scenario, setScenario] = createSignal<Scenario>("base");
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
      <div class="example-group">
        <SectionTitle>HorizonRangePicker</SectionTitle>
        <MutedBody>
          The same buttons, then the dates they cover. The call site passes the
          first day, and the last day follows from the horizon. The widest dates
          keep their room, so a pick moves nothing. Make the window
          narrower: under 768px the word "Horizon" goes, under 600px it is one
          drop-down with the dates in it, and under 380px only the length shows.
        </MutedBody>
        <div class="horizon-picker-demo" data-place="lens">
          <SubHeader
            start={
              <Picker
                label="Scenario"
                options={SCENARIOS}
                picked={scenario()}
                onPick={setScenario}
              />
            }
            lens={<HorizonRangePicker start={RANGE_START} value={days()} onChange={setDays} />}
          />
        </div>
        <MutedBody>On its own:</MutedBody>
        <HorizonRangePicker start={RANGE_START} value={days()} onChange={setDays} />
      </div>
      <div class="example-group">
        <SectionTitle>DropdownHorizonPicker</SectionTitle>
        <MutedBody>
          The same lengths as a drop-down, for touch widths. "Horizon" is its
          accessible name. Here it is in a 390px row beside a scenario Picker.
        </MutedBody>
        <div class="horizon-picker-demo" data-place="phone">
          <SubHeader
            start={
              <Picker
                label="Scenario"
                options={SCENARIOS}
                picked={scenario()}
                onPick={setScenario}
              />
            }
            end={<DropdownHorizonPicker value={days()} onChange={setDays} />}
          />
        </div>
        <MutedBody>Alone in a block, it keeps the width of its longest option.</MutedBody>
        <div class="horizon-picker-demo" data-place="block">
          <DropdownHorizonPicker value={days()} onChange={setDays} />
        </div>
      </div>
    </div>
  );
};
