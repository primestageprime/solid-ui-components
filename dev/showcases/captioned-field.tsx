// CaptionedField — see COMPONENTS.md.
import type { Component } from "solid-js";
import {
  CaptionedField,
  FieldBlock,
  FieldFlow,
} from "../../src/components/CaptionedField";
import { ThemedInput } from "../../src/components/Inputs";
import { SectionTitle } from "../../src/components/Text";

export const CaptionedFieldShowcase: Component = () => {
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>CaptionedField, FieldFlow and FieldBlock</SectionTitle>
        <div class="captioned-field-demo">
          <FieldFlow>
            <CaptionedField caption="Payee" hint="Who the money goes to">
              <ThemedInput value="Cedar Studio" />
            </CaptionedField>
            <CaptionedField caption="Account" error="Pick an account">
              <ThemedInput value="" />
            </CaptionedField>
            <FieldBlock>
              <CaptionedField caption="Cadence">
                <ThemedInput value="Each month" />
              </CaptionedField>
            </FieldBlock>
          </FieldFlow>
        </div>
      </div>
    </div>
  );
};
