// EntryRow — see COMPONENTS.md.
import type { Component } from "solid-js";
import { Badge } from "../../src/components/DataList";
import { EntryLine, EntryRow } from "../../src/components/EntryRow";
import { NarrowStack } from "../../src/components/Layout";
import { TextLabel } from "../../src/components/Text";
import { SectionTitle } from "../../src/components/Text";

export const EntryRowShowcase: Component = () => {
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>EntryRow and EntryLine</SectionTitle>
        <div class="entry-row-demo">
          <NarrowStack>
            <EntryRow
              kind={{ label: "Balance", variant: "warning" }}
              name="Checking"
              end={<TextLabel>$0.00</TextLabel>}
              ask="The starting balance is $0. Open this row to set it."
            />
            <EntryRow
              kind={{ label: "Expense", variant: "error" }}
              name="Office rent"
              end={<Badge variant="warning">Unsaved</Badge>}
              summary="Monthly, $1,850.00"
            >
              <EntryLine label="$1,700.00 until Dec 2025" onOpen={() => {}} />
              <EntryLine label="$1,850.00 from Jan 2026" />
            </EntryRow>
          </NarrowStack>
        </div>
      </div>
    </div>
  );
};
