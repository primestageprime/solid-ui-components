// ScenarioOutcomeRow — where each scenario ends up, against one goal.
import type { Component } from "solid-js";
import { NarrowStack } from "../../src/components/Layout";
import {
  GoalLine,
  ScenarioOutcomeRow,
} from "../../src/components/ScenarioOutcomeRow";
import { SectionTitle } from "../../src/components/Text";

export const ScenarioOutcomeRowShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>GoalLine and ScenarioOutcomeRow</SectionTitle>
      <div class="scenario-outcome-row-demo">
        <NarrowStack>
          <GoalLine
            goals={[
              {
                before: "net",
                figure: "≥ $0",
                after: "a month",
                verdict: { met: true, label: "met" },
              },
              {
                before: "and",
                figure: "$50k",
                after: "in the bank on May 4",
                verdict: { met: false, label: "not met, $41,200" },
              },
            ]}
          />
          <ScenarioOutcomeRow
            scenario={{ name: "Today's plan", color: "var(--sui-series-1)" }}
            facts={[
              { before: "May 4", figure: "$41,200" },
              { before: "lowest", figure: "$12.4k", after: "Mar 1" },
            ]}
            verdict={{ met: false, label: "$8.8k short of goal" }}
            balances={[30, 28, 24, 12.4, 20, 33, 41.2]}
            floor={10}
            goal={50}
          />
          <ScenarioOutcomeRow
            scenario={{ name: "Raise prices", color: "var(--sui-series-2)" }}
            facts={[
              { before: "May 4", figure: "$56,000" },
              { before: "lowest", figure: "$19.5k", after: "Mar 1" },
            ]}
            verdict={{ met: true, label: "cash goal met" }}
            balances={[30, 29, 27, 19.5, 31, 44, 56]}
            floor={10}
            goal={50}
          />
        </NarrowStack>
      </div>
    </div>
  </div>
);
