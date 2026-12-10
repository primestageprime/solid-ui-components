// StackedChartFrame — one card, two charts on one time axis. Stub bodies.
import type { Component } from "solid-js";
import { StackedChartFrame } from "../../src/components/StackedChartFrame";
import { MutedBody, SectionTitle } from "../../src/components/Text";

export const StackedChartFrameShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>StackedChartFrame</SectionTitle>
      <MutedBody>
        Two bodies weighted 3:2 under one rule; one body without `lower`.
      </MutedBody>
      <div class="stacked-chart-frame-demo">
        <StackedChartFrame
          title="Cash Flow"
          lower={{
            title: "Pay levels",
            body: <MutedBody>Lower chart</MutedBody>,
          }}
        >
          <MutedBody>Upper chart</MutedBody>
        </StackedChartFrame>
      </div>
      <div class="stacked-chart-frame-demo">
        <StackedChartFrame title="Cash Flow">
          <MutedBody>Single chart</MutedBody>
        </StackedChartFrame>
      </div>
    </div>
  </div>
);
