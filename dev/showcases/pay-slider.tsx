// PaySlider — the gapped track of one pay: at rest, raised, cut, and a group's
// read-only bar.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { createPaySlider } from "../../src/components/PaySlider";
import { SectionTitle, MutedBody } from "../../src/components/Text";

const Pay = createPaySlider({});
const Bar = createPaySlider({ readOnly: true });
const k = (v: number) => `$${Math.round(v / 1000)}k`;

export const PaySliderShowcase: Component = () => {
  const [pay, setPay] = createSignal(66_000);
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>PaySlider</SectionTitle>
        <MutedBody>Drag the first; the saved pay is $62k. Then a cut, and a group's bar.</MutedBody>
        <div class="pay-slider-demo">
          <Pay label="Pay" value={pay()} saved={62_000} range={[55_000, 75_000]} axis={[45_000, 90_000]} format={k} step={1000} onChange={setPay} />
          <Pay label="Cut" value={58_000} saved={64_000} range={[55_000, 75_000]} axis={[45_000, 90_000]} format={k} />
          <Pay label="Above its range (typed)" value={86_000} range={[65_000, 80_000]} axis={[45_000, 90_000]} format={k} />
          <Pay label="Below its range" value={48_000} range={[55_000, 75_000]} axis={[45_000, 90_000]} format={k} />
          <Pay label="No range" value={71_000} range={null} axis={[45_000, 90_000]} format={k} />
          <Bar label="Group" value={67_000} range={[55_000, 80_000]} axis={[45_000, 90_000]} />
        </div>
      </div>
    </div>
  );
};
