// ChartsTrayLayout — charts and a dial over a tray of controls, with a gauge
// that picks its own callouts, is settling, or has no figures yet.
import type { Component } from "solid-js";
import { ChartsTrayLayout } from "../../src/components/ChartsTrayLayout";
import { FixedHeightBox } from "../../src/components/Layout";
import { createRateGauge } from "../../src/components/RateGauge";
import { FillCardSurface } from "../../src/components/Surface";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const money = (value: number): string =>
  `${value < 0 ? "-" : ""}$${Math.abs(value).toLocaleString("en-US")}/mo`;
const Gauge = createRateGauge({
  baselineLabel: "Baseline",
  formatAgainst: money,
  formatDelta: money,
  callouts: "fit",
  title: "Net change",
});
const READING = {
  domain: [-40_000, 40_000],
  baseline: 12_000,
  value: 23_000,
  label: "Scenario",
} as const;

export const ChartsTrayLayoutShowcase: Component = () => (
  <div class="component-section">
    <SectionTitle>ChartsTrayLayout</SectionTitle>
    <FixedHeightBox>
      <ChartsTrayLayout
        charts={
          <FillCardSurface>
            <MutedBody>The charts</MutedBody>
          </FillCardSurface>
        }
        dial={<Gauge {...READING} />}
        tray={
          <FillCardSurface>
            <MutedBody>The controls of the open tab</MutedBody>
          </FillCardSurface>
        }
      />
    </FixedHeightBox>
    <MutedBody>
      The same gauge while newer figures are on their way, and before the first
      ones.
    </MutedBody>
    <div class="demo-maxw-420">
      <Gauge {...READING} settling />
      <Gauge {...READING} pending />
    </div>
  </div>
);
