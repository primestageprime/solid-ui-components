// RecordForm — see COMPONENTS.md.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  HotkeyGhostButton,
  HotkeyPrimaryButton,
} from "../../src/components/HotkeyButton";
import { CaptionedField, FieldFlow } from "../../src/components/CaptionedField";
import { ThemedInput } from "../../src/components/Inputs";
import { SpacedStack } from "../../src/components/Layout";
import {
  CodeNote,
  FormSection,
  RecordForm,
  ResultLine,
} from "../../src/components/RecordForm";
import { TextSublabel } from "../../src/components/Text";
import { SectionTitle } from "../../src/components/Text";

export const RecordFormShowcase: Component = () => {
  const [name, setName] = createSignal("Office rent");
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>
          RecordForm, ResultLine, FormSection and CodeNote
        </SectionTitle>
        <div class="record-form-demo">
          <SpacedStack>
            <RecordForm
              name={name()}
              onRename={setName}
              badges={[
                { label: "Expense", variant: "error", tip: "Money out" },
                { label: "Monthly" },
              ]}
              state="edited"
              actions={
                <>
                  <HotkeyGhostButton hotkey="d" armed={false}>
                    Delete
                  </HotkeyGhostButton>
                  <HotkeyPrimaryButton hotkey="s" armed={false}>
                    Save
                  </HotkeyPrimaryButton>
                </>
              }
              side={<TextSublabel>Beside the fields from 900px</TextSublabel>}
            >
              <ResultLine lead="$1,850.00" rest=" every month on the 5th" />
              <FormSection title="Window">
                <FieldFlow>
                  <CaptionedField caption="Start">
                    <ThemedInput value="2026-01-05" />
                  </CaptionedField>
                </FieldFlow>
              </FormSection>
            </RecordForm>
            <RecordForm name="Imported rule">
              <CodeNote
                note="This kind has no form yet."
                code={'{\n  "effect": "custom"\n}'}
              />
            </RecordForm>
          </SpacedStack>
        </div>
      </div>
    </div>
  );
};
