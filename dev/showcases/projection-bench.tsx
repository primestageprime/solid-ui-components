// ProjectionBench — see COMPONENTS.md.
import type { Component } from "solid-js";
import { SimplePanel } from "../../src/components/Panel";
import {
  AskLine,
  BenchColumn,
  ProjectionBench,
} from "../../src/components/ProjectionBench";
import { SectionTitle } from "../../src/components/Text";

export const ProjectionBenchShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>ProjectionBench</SectionTitle>
      <div class="projection-bench-demo">
        <ProjectionBench groups="Groups" payments="Payments">
          <BenchColumn>
            <SimplePanel>The open group's lanes</SimplePanel>
            <AskLine
              ask="Delete Rent? Its payments go back to Unmatched."
              action="Delete"
              onAct={() => {}}
              onCancel={() => {}}
            />
          </BenchColumn>
        </ProjectionBench>
      </div>
    </div>
  </div>
);
