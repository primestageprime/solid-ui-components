// GaugeTilesPanel: the slope card. The same panel in a tall box and a wide
// box, so both layouts show at once.
import { type Component } from "solid-js";
import { SlopeTilesPanel } from "../../src/components/GaugeTilesPanel";
import { SectionTitle, MutedBody } from "../../src/components/Text";
import { Placeholder } from "../../src/components/Placeholder";

const panel = () => (
  <SlopeTilesPanel
    title="Gain/Loss Slope"
    gauge={<Placeholder label="gauge" />}
    top={<Placeholder label="Runway goal (6 mo)" />}
    bottom={<Placeholder label="Runway" />}
  />
);

export const GaugeTilesPanelShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>SlopeTilesPanel</SectionTitle>
      <MutedBody>
        Tall: tiles above and below the gauge. Wide: the gauge under the title,
        the tiles splitting the card's height on the right.
      </MutedBody>
      <div class="gauge-tiles-panel-demo">
        <div class="gauge-tiles-panel-demo__tall">{panel()}</div>
        <div class="gauge-tiles-panel-demo__wide">{panel()}</div>
      </div>
    </div>
  </div>
);
