// AttentionRing — see COMPONENTS.md.
import type { Component } from "solid-js";
import { AttentionRing } from "../../src/components/AttentionRing";
import { SmallButton } from "../../src/components/Button";
import { SectionTitle } from "../../src/components/Text";

export const AttentionRingShowcase: Component = () => {
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>AttentionRing</SectionTitle>
        <div class="attention-ring-demo">
          <AttentionRing active>
            <SmallButton>Add config</SmallButton>
          </AttentionRing>
        </div>
      </div>
    </div>
  );
};
