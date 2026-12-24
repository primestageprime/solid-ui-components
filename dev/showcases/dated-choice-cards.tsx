// DatedChoiceCards — the showcase comes with the drawing.
import type { Component } from "solid-js";
import { DatedChoiceCards } from "../../src/components/DatedChoiceCards";
import { SectionTitle } from "../../src/components/Text";

export const DatedChoiceCardsShowcase: Component = () => (
  <div class="component-section component-section--full">
    <SectionTitle>DatedChoiceCards</SectionTitle>
    <div class="dated-choice-cards-demo">
      <DatedChoiceCards
        cards={[]}
        target={{ kind: "closed", hint: "Open a scenario first" }}
        onPress={() => {}}
        onEdit={() => {}}
        onDelete={() => {}}
        onDeleteAll={() => {}}
      />
    </div>
  </div>
);
