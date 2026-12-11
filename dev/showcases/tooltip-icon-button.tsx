// TooltipIconButton showcase — an icon-only button that names itself in a
// SUI Tooltip. `label` is the tooltip text and the accessible name.
import { type Component, createSignal } from "solid-js";
import { TooltipIconButton } from "../../src/components/TooltipIconButton";
import { ClusterRow } from "../../src/components/Layout";
import { SectionTitle, MutedBody } from "../../src/components/Text";

export const TooltipIconButtonShowcase: Component = () => {
  const [clicks, setClicks] = createSignal(0);
  const bump = () => setClicks((n) => n + 1);
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>TooltipIconButton</SectionTitle>
        <MutedBody>
          Hover a button to see its name. Clicks so far: {clicks()}.
        </MutedBody>
        <div class="tooltip-icon-button-demo">
          <ClusterRow>
            <TooltipIconButton icon="undo" label="Reset to saved" onClick={bump} />
            <TooltipIconButton icon="plus" label="New scenario" onClick={bump} />
            <TooltipIconButton icon="fullscreen" label="Full screen" onClick={bump} />
            <TooltipIconButton
              icon="trash"
              label="Delete (disabled)"
              onClick={bump}
              disabled
            />
          </ClusterRow>
        </div>
      </div>
    </div>
  );
};
