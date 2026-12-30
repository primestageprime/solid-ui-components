// FoldingSegmentedControl — the builder picker of a page sub-header. Narrow
// the window: the bar folds to a drop-down when the row runs out of room, and
// the "for" text and the scenario button stay right beside it.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { FoldingSegmentedControl } from "../../src/components/FoldingSegmentedControl";
import { SubHeader } from "../../src/components/SubHeader";
import { SmallButton } from "../../src/components/Button";
import { SectionTitle, MutedBody } from "../../src/components/Text";

const BUILDERS = [
  { value: "payroll", label: "Payroll" },
  { value: "contracts", label: "Simple contracts" },
  { value: "hourly", label: "Hourly" },
  { value: "licenses", label: "Licenses" },
  { value: "divisions", label: "Divisions" },
  { value: "capex", label: "CapEx" },
];

export const FoldingSegmentedControlShowcase: Component = () => {
  const [builder, setBuilder] = createSignal("payroll");
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>FoldingSegmentedControl</SectionTitle>
        <MutedBody>
          A one-click view switch. It folds to a drop-down when its row has no
          room for the whole bar. Narrow the window to see it fold.
        </MutedBody>
        <div class="folding-segmented-control-demo">
          <SubHeader
            start={
              <>
                <FoldingSegmentedControl
                  aria-label="Builder"
                  options={BUILDERS}
                  value={builder()}
                  onValueChange={setBuilder}
                />
                <MutedBody>for</MutedBody>
                <SmallButton>Baseline ▾</SmallButton>
              </>
            }
            end={<SmallButton>Save</SmallButton>}
          />
        </div>
      </div>
    </div>
  );
};
