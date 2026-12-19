// GaugeTilesLayout: the four regions of a gauge card. GaugeTilesPanel's
// showcase shows the card built on it.
import { type Component } from "solid-js";
import { CardGaugeTilesLayout } from "../../src/components/GaugeTilesLayout";
import { SectionTitle, MutedBody } from "../../src/components/Text";
import { Placeholder } from "../../src/components/Placeholder";

export const GaugeTilesLayoutShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>CardGaugeTilesLayout</SectionTitle>
      <MutedBody>A wide box: head and gauge left, the tiles split the height on the right.</MutedBody>
      <div class="gauge-tiles-layout-demo">
        <CardGaugeTilesLayout
          head={<Placeholder label="head" />}
          gauge={<Placeholder label="gauge" />}
          top={<Placeholder label="top" />}
          bottom={<Placeholder label="bottom" />}
        />
      </div>
    </div>
  </div>
);
