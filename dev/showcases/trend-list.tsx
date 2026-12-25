// TrendList — see COMPONENTS.md.
import type { Component } from "solid-js";
import { TrendList } from "../../src/components/TrendList";
import { SectionTitle } from "../../src/components/Text";

export const TrendListShowcase: Component = () => {
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>TrendList</SectionTitle>
        <div class="trend-list-demo">
          <TrendList
            title="This config, per scenario"
            absent="not in this scenario"
            yDomain={[-42, 0]}
            rows={[
              {
                id: "a",
                name: "Baseline",
                baseline: true,
                values: [-6, -12, -18, -24],
                figure: "-$24k",
              },
              {
                id: "b",
                name: "Second office",
                values: [-10, -20, -31, -42],
                total: "-$42k over the year",
              },
              { id: "c", name: "Work from home", values: [] },
            ]}
          />
        </div>
      </div>
    </div>
  );
};
