// NotedCard — a title, a one-line note, and the content.
import type { Component } from "solid-js";
import { NotedCard } from "../../src/components/NotedCard";
import { MutedBody, SectionTitle } from "../../src/components/Text";

export const NotedCardShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>NotedCard</SectionTitle>
      <div class="noted-card-demo">
        <NotedCard title="Time" note="estimated days against confidence">
          <MutedBody>A chart or a table goes here.</MutedBody>
        </NotedCard>
      </div>
    </div>
  </div>
);
