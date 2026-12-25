// SubHeader — the 48px page-controls row: subject + scenario left, actions
// right, then a rule and the horizon control.
import type { Component } from "solid-js";
import { SmallButton as Button } from "../../src/components/Button";
import { SubHeader } from "../../src/components/SubHeader";
import { MutedBody, SectionTitle, TextLabel } from "../../src/components/Text";

export const SubHeaderShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>SubHeader</SectionTitle>
      <MutedBody>
        `start`, a growing spacer, `end`, then a rule and `lens` when given.
      </MutedBody>
      <div class="sub-header-demo">
        <SubHeader
          start={<TextLabel>Acme Co · Baseline</TextLabel>}
          end={<Button>Save</Button>}
          lens={<Button>12 months</Button>}
        />
        <SubHeader
          start={<TextLabel>No lens, no rule</TextLabel>}
          end={<Button>Save</Button>}
        />
      </div>
    </div>
  </div>
);
