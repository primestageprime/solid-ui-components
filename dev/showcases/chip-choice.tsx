// ChipChoice — see COMPONENTS.md.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { ChipChoice, ChipMultiChoice } from "../../src/components/ChipChoice";
import { NarrowStack } from "../../src/components/Layout";
import { SectionTitle } from "../../src/components/Text";

const CATEGORIES = [
  { id: "rent", label: "Rent" },
  { id: "tools", label: "Tools" },
  { id: "travel", label: "Travel" },
];

export const ChipChoiceShowcase: Component = () => {
  const [one, setOne] = createSignal("rent");
  const [many, setMany] = createSignal(["rent", "tools"]);
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>ChipChoice and ChipMultiChoice</SectionTitle>
        <div class="chip-choice-demo">
          <NarrowStack>
            <ChipChoice
              aria-label="Category"
              options={CATEGORIES}
              value={one()}
              onChange={setOne}
            />
            <ChipMultiChoice
              aria-label="Categories"
              options={CATEGORIES}
              values={many()}
              onChange={setMany}
            />
          </NarrowStack>
        </div>
      </div>
    </div>
  );
};
