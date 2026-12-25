// SummaryStep — see COMPONENTS.md.
import type { Component } from "solid-js";
import { MetricCard } from "../../src/components/DataDisplay";
import { SmStatusBadge } from "../../src/components/Badge";
import {
  AmountCard,
  CardBucket,
  SummaryStep,
} from "../../src/components/SummaryStep";
import { SectionTitle } from "../../src/components/Text";

export const SummaryStepShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>SummaryStep</SectionTitle>
      <div class="summary-step-demo">
        <SummaryStep
          metrics={
            <>
              <MetricCard
                label="Money in"
                value="$12,600"
                units="/mo"
                color="success"
              />
              <MetricCard
                label="Money out"
                value="$4,200"
                units="/mo"
                color="danger"
              />
            </>
          }
          leftOut="Not projected: 3 payments"
        >
          <CardBucket title="Rent" total="$4,200/mo">
            <AmountCard
              name="Pine Street Rent"
              status={<SmStatusBadge variant="info">Fixed</SmStatusBadge>}
              description="$4,200 on the 1st"
              amount={{ words: "$4,200/mo", way: "out" }}
              count="14 txns"
              onOpen={() => {}}
            />
          </CardBucket>
        </SummaryStep>
      </div>
    </div>
  </div>
);
