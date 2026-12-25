// ListDetailPanes — see COMPONENTS.md.
import type { Component } from "solid-js";
import { ListDetailPanes } from "../../src/components/ListDetailPanes";
import { SimplePanel } from "../../src/components/Panel";
import { TextSublabel } from "../../src/components/Text";
import { SectionTitle } from "../../src/components/Text";

export const ListDetailPanesShowcase: Component = () => {
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>ListDetailPanes</SectionTitle>
        <div class="list-detail-panes-demo">
          <ListDetailPanes
            list={<SimplePanel>The list</SimplePanel>}
            note={<TextSublabel>Set a balance first</TextSublabel>}
            detail={<SimplePanel>What the picked row opens</SimplePanel>}
          />
        </div>
      </div>
    </div>
  );
};
