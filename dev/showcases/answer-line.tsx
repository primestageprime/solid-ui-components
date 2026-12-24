// AnswerLine — what came of the one thing a page does.
import type { Component } from "solid-js";
import { AnswerLine } from "../../src/components/AnswerLine";
import { NarrowStack } from "../../src/components/Layout";
import { SectionTitle } from "../../src/components/Text";

export const AnswerLineShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>AnswerLine</SectionTitle>
      <div class="answer-line-demo">
        <NarrowStack>
          <AnswerLine
            answer={{ kind: "busy", words: "Finishing the connection…" }}
          />
          <AnswerLine
            answer={{
              kind: "done",
              words: "Connected. Taking you to your data…",
            }}
          />
          <AnswerLine
            answer={{
              kind: "failed",
              words: "The code expired. Go back and connect again.",
            }}
          />
        </NarrowStack>
      </div>
    </div>
  </div>
);
