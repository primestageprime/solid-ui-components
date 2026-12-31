// FillVessel — a bucket that fills to a level, on a scale fixed by its capacity.
import { For, type Component } from "solid-js";
import { AccentFillVessel } from "../../src/components/FillVessel";
import { ClusterRow, TightStack } from "../../src/components/Layout";
import { SectionTitle, TextLabel, TextSublabel } from "../../src/components/Text";

const VESSELS = [
  { label: "Empty", level: 0, capacity: 10000, text: "$0 of $10k" },
  { label: "Profit", level: 1200, capacity: 10000, text: "$1.2k of $10k" },
  { label: "Owner pay", level: 5000, capacity: 10000, text: "$5k of $10k" },
  { label: "Tax", level: 8500, capacity: 10000, text: "$8.5k of $10k" },
  { label: "Full", level: 10000, capacity: 10000, text: "$10k of $10k" },
  { label: "Over", level: 13000, capacity: 10000, text: "$13k of $10k" },
];

export const FillVesselShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>FillVessel</SectionTitle>
      <div class="fill-vessel-demo">
        <For each={VESSELS}>
          {(v) => (
            <ClusterRow>
              <AccentFillVessel
                label={v.label}
                level={v.level}
                capacity={v.capacity}
                valueText={v.text}
              />
              <TightStack>
                <TextLabel>{v.label}</TextLabel>
                <TextSublabel>{v.text}</TextSublabel>
              </TightStack>
            </ClusterRow>
          )}
        </For>
      </div>
    </div>
  </div>
);
