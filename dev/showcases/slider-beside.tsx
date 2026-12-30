// SliderBeside — a percent cutoff beside the content that it changes.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { CardSurface } from "../../src/components/Surface";
import { PercentSliderBeside } from "../../src/components/SliderBeside";
import { MutedBody, SectionTitle } from "../../src/components/Text";

export const SliderBesideShowcase: Component = () => {
  const [cutoff, setCutoff] = createSignal(50);
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>PercentSliderBeside</SectionTitle>
        <div class="slider-beside-demo">
          <PercentSliderBeside
            title="Cutoff"
            label="Score cutoff: count only jobs at or above it"
            value={cutoff()}
            figure={`${cutoff()}%+`}
            valueText={`${cutoff()}% or more`}
            onChange={setCutoff}
          >
            <CardSurface>
              <MutedBody>{`The jobs scored at ${cutoff()}% or more.`}</MutedBody>
            </CardSurface>
          </PercentSliderBeside>
        </div>
      </div>
    </div>
  );
};
