// DescribedChoiceCard — see COMPONENTS.md.
import type { Component } from "solid-js";
import {
  DescribedChoiceCard,
  DescribedChoiceFlow,
} from "../../src/components/DescribedChoiceCard";
import { SectionTitle } from "../../src/components/Text";

export const DescribedChoiceCardShowcase: Component = () => {
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>DescribedChoiceCard</SectionTitle>
        <div class="described-choice-card-demo">
          <DescribedChoiceFlow>
            <DescribedChoiceCard
              name="Monthly fixed"
              description="The same amount on the same day of each month."
              asks={["Amount", "Day of month"]}
              onPick={() => {}}
            />
            <DescribedChoiceCard
              name="One time"
              description="One payment on one date."
              asks={["Amount", "Date"]}
              onPick={() => {}}
            />
          </DescribedChoiceFlow>
        </div>
      </div>
    </div>
  );
};
