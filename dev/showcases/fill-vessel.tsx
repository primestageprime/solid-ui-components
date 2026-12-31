// FillVessel — buckets that fill to a level, all on one scale.
import { For, type Component } from "solid-js";
import {
  AccentFillTank,
  AccentFillVessel,
} from "../../src/components/FillVessel";
import {
  BottomWrapRow,
  TightCenteredColumn,
} from "../../src/components/Layout";
import {
  SectionTitle,
  TextLabel,
  TextSublabel,
} from "../../src/components/Text";

/** One scale for every bucket: a bigger capacity is a taller bucket. */
const FULL_SCALE = 20000;

const VESSELS = [
  { label: "Profit", level: 8000, capacity: 8000, text: "$8,000" },
  {
    label: "Materials",
    level: 9000,
    capacity: 18000,
    text: "$9,000 / $18,000",
  },
  { label: "Subs", level: 0, capacity: 9000, text: "$0 / $9,000" },
  { label: "Rent", level: 4000, capacity: 4000, text: "$4,000" },
  { label: "Over", level: 13000, capacity: 10000, text: "$13,000" },
];

export const FillVesselShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>FillVessel</SectionTitle>
      <div class="fill-vessel-demo">
        <TightCenteredColumn>
          <AccentFillTank label="Income" level={45000} capacity={60000} />
          <TextLabel>Income</TextLabel>
          <TextSublabel>$45,000</TextSublabel>
        </TightCenteredColumn>
        <BottomWrapRow>
          <For each={VESSELS}>
            {(v) => (
              <TightCenteredColumn>
                <AccentFillVessel
                  label={v.label}
                  level={v.level}
                  capacity={v.capacity}
                  fullScale={FULL_SCALE}
                  valueText={v.text}
                />
                <TextLabel>{v.label}</TextLabel>
                <TextSublabel>{v.text}</TextSublabel>
              </TightCenteredColumn>
            )}
          </For>
        </BottomWrapRow>
      </div>
    </div>
  </div>
);
