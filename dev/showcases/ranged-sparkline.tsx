// RangedSparkline — an 80px area strip with a range switch and a caption.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { RangedSparkline } from "../../src/components/RangedSparkline";
import { SectionTitle, MutedBody } from "../../src/components/Text";

const SERIES = Array.from({ length: 365 }, (_, i) => 500000 + i * 120 + Math.round(Math.sin(i / 9) * 4000));
const RANGES = [
  { value: "30", label: "30d" },
  { value: "90", label: "90d" },
  { value: "365", label: "1y" },
];

export const RangedSparklineShowcase: Component = () => {
  const [range, setRange] = createSignal("90");
  const values = () => SERIES.slice(-Number(range()));
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>RangedSparkline</SectionTitle>
        <MutedBody>The caller slices the series by the chosen range and formats the caption.</MutedBody>
        <div class="ranged-sparkline-demo">
          <RangedSparkline
            values={values()}
            label={`Net worth over the last ${range()} days`}
            ranges={RANGES}
            range={range()}
            onRangeChange={setRange}
            caption={`Low $${Math.min(...values())} · high $${Math.max(...values())} · one point per pull day`}
            fallback="The chart starts once two pull days have stored a balance."
          />
        </div>
        <MutedBody>derivedCount: the first 30 values are derived, so they draw dashed and muted.</MutedBody>
        <div class="ranged-sparkline-demo">
          <RangedSparkline
            values={values()}
            derivedCount={30}
            label="Net worth, first 30 days derived"
            ranges={RANGES}
            range={range()}
            onRangeChange={setRange}
            caption="The dashed part is derived, not measured."
            fallback="The chart starts once two pull days have stored a balance."
          />
        </div>
        <div class="ranged-sparkline-demo">
          <RangedSparkline
            values={[1]}
            label="Net worth"
            ranges={RANGES}
            range="90"
            onRangeChange={() => {}}
            caption=""
            fallback="The chart starts once two pull days have stored a balance."
          />
        </div>
      </div>
    </div>
  );
};
