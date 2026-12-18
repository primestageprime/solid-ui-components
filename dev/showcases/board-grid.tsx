// BoardGrid: the scenario page's three regions. Resize the window across
// 1600px to see the rail move from top-left to the right edge.
import { type Component } from "solid-js";
import { ScenarioBoardGrid } from "../../src/components/BoardGrid";
import { SectionTitle, MutedBody } from "../../src/components/Text";
import { Placeholder } from "../../src/components/Placeholder";

export const BoardGridShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>ScenarioBoardGrid</SectionTitle>
      <MutedBody>
        Under 1600px: rail top-left, side under it, charts on the right.
        From 1600px: side, charts, rail, each full height.
      </MutedBody>
      <div class="board-grid-demo">
        <ScenarioBoardGrid
          side={<Placeholder label="side: tabs and Changes" />}
          charts={<Placeholder label="charts: Cash Flow over the builder chart" />}
          rail={<Placeholder label="rail: the slope" />}
        />
      </div>
    </div>
  </div>
);
