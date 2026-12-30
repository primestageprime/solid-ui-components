// The keyboard in a segmented control: the focus ring goes with the selection.
// Press Tab to enter a control, then the arrow keys, Home or End.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { SettingsPageStack } from "../../src/components/Layout";
import { SegmentedControl, type SegmentOption } from "../../src/components/SegmentedControl";
import { SettingRow, SettingsSection } from "../../src/components/SettingsSection";
import { CardSurface } from "../../src/components/Surface";
import { SectionTitle } from "../../src/components/Text";

const SPANS: SegmentOption[] = [
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
];
const RAISES: SegmentOption[] = [
  { value: "3", label: "Crew raise 3% from Mar 1, 2027" },
  { value: "5", label: "Crew raise 5% from Jun 1, 2027, for the crew leads and the two apprentices" },
  { value: "0", label: "No raise in 2027" },
];
const VANS: SegmentOption[] = [
  { value: "lease", label: "Lease" },
  { value: "buy", label: "Buy", disabled: true },
  { value: "share", label: "Share" },
];

/** One control of each kind. The page and a review page draw it. */
export const SegmentFocusDemo: Component = () => {
  const [span, setSpan] = createSignal("month");
  const [raise, setRaise] = createSignal("3");
  const [open, setOpen] = createSignal("");
  const [kept, setKept] = createSignal("month");
  const [van, setVan] = createSignal("lease");
  return (
    <SettingsPageStack class="segment-focus-demo">
      <SettingsSection title="Tab in, then use the arrow keys">
        <SettingRow label="A row">
          <SegmentedControl options={SPANS} value={span()} onValueChange={setSpan} />
        </SettingRow>
        <SettingRow label="Stacked answers">
          <SegmentedControl stacked options={RAISES} value={raise()} onValueChange={setRaise} />
        </SettingRow>
        <SettingRow label="Nothing picked">
          <SegmentedControl options={SPANS} value={open()} onValueChange={setOpen} />
        </SettingRow>
        <SettingRow label="One is off" hint="The arrow keys pass over Buy.">
          <SegmentedControl options={VANS} value={van()} onValueChange={setVan} />
        </SettingRow>
        <SettingRow label="Year is refused" hint="The page keeps the old answer, so the focus stays on it.">
          <SegmentedControl
            options={SPANS}
            value={kept()}
            onValueChange={(next) => {
              if (next !== "year") setKept(next);
            }}
          />
        </SettingRow>
      </SettingsSection>
    </SettingsPageStack>
  );
};

export const SegmentFocusShowcase: Component = () => (
  <SettingsPageStack>
    <SectionTitle>Segment focus</SectionTitle>
    <CardSurface>
      <SegmentFocusDemo />
    </CardSurface>
  </SettingsPageStack>
);
