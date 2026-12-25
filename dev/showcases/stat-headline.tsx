// StatHeadline — a page's headline figure with an optional signed change line.
import { type Component } from "solid-js";
import { StatHeadline } from "../../src/components/StatHeadline";
import { SectionTitle, MutedBody } from "../../src/components/Text";
import { SpacedStack } from "../../src/components/Layout";

export const StatHeadlineShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>StatHeadline</SectionTitle>
      <MutedBody>Label, 40px tabular figure, and a change line coloured by the sign of `change`.</MutedBody>
      <div class="stat-headline-demo">
        <SpacedStack>
          <StatHeadline
            label="Net worth"
            value="$551,204.00"
            change={123400}
            changeText="▲ $1,234.00 (+2.1%) in the last 90 days"
          />
          <StatHeadline label="Net worth" value="$12.00" change={-500} changeText="▼ $5.00 (-29.4%) in the last 30 days" />
          <StatHeadline label="Total" value="$0.00" />
        </SpacedStack>
      </div>
    </div>
  </div>
);
