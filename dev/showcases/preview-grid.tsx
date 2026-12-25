// PreviewGrid — see COMPONENTS.md.
import type { Component } from "solid-js";
import { PreviewGrid } from "../../src/components/PreviewGrid";
import { SectionTitle } from "../../src/components/Text";

export const PreviewGridShowcase: Component = () => {
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>PreviewGrid</SectionTitle>
        <div class="preview-grid-demo">
          <PreviewGrid
            columns={["Month", "Customers", "Revenue"]}
            rows={[
              ["Jan 2026", "10", "$1,000"],
              ["Feb 2026", "12", "$1,200"],
            ]}
          />
        </div>
      </div>
    </div>
  );
};
