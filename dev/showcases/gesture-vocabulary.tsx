import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { GestureBindings } from "../../src/components/GestureVocabulary";
import { NarrowStack } from "../../src/components/Layout";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { STARTER_VOCABULARY, type Vocabulary } from "../../src/handGestures/commands";

export const GestureVocabularyShowcase: Component = () => {
  const [vocabulary, setVocabulary] = createSignal<Vocabulary>(STARTER_VOCABULARY);
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <NarrowStack>
          <SectionTitle>GestureBindings</SectionTitle>
          <MutedBody>Binds hand gestures to commands. The camera lives in `./gestures`.</MutedBody>
          <GestureBindings vocabulary={vocabulary()} onChange={setVocabulary} />
        </NarrowStack>
      </div>
    </div>
  );
};
