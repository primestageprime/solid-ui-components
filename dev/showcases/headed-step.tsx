// HeadedStep — see COMPONENTS.md.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  ApproveRow,
  CheckQuestions,
  HeadedStep,
} from "../../src/components/HeadedStep";
import { SectionTitle } from "../../src/components/Text";

export const HeadedStepShowcase: Component = () => {
  const [same, setSame] = createSignal(false);
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>HeadedStep</SectionTitle>
        <div class="headed-step-demo">
          <HeadedStep title="People" count="3 people">
            <CheckQuestions
              title="Same job?"
              questions={[
                {
                  label: "Same job? Avery Lane",
                  facts: [
                    "Paid: $3,000 every two weeks",
                    "Planned: Drafter from April",
                  ],
                  options: [
                    {
                      label: "Yes, the same job",
                      checked: same(),
                      onPress: () => setSame(!same()),
                    },
                  ],
                },
              ]}
            />
            <ApproveRow
              facts={["Payroll tax: 8.2% of gross pay"]}
              action="Looks right"
              onApprove={() => {}}
            />
          </HeadedStep>
        </div>
      </div>
    </div>
  );
};
