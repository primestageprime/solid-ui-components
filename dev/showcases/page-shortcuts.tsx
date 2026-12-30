// PageShortcuts — single-key shortcuts for a page, listed in ShortcutHelp.
// Press [ or ] to move the count, n to add one; ? opens the list.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { PageShortcuts } from "../../src/components/PageShortcuts";
import { SectionTitle, MutedBody } from "../../src/components/Text";

export const PageShortcutsShowcase: Component = () => {
  const [count, setCount] = createSignal(0);
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>PageShortcuts</SectionTitle>
        <MutedBody>
          Press [ or ] to step, n to add, ? for the list. A text field, a modifier key
          or an open dialog keeps the keys. Count: {count()}
        </MutedBody>
        <div class="page-shortcuts-demo">
          <PageShortcuts
            shortcuts={[
              { key: "[", label: "Step back", run: () => setCount((c) => c - 1), group: "Move" },
              { key: "]", label: "Step on", run: () => setCount((c) => c + 1), group: "Move" },
              { key: "n", label: "Add ten", run: () => setCount((c) => c + 10) },
            ]}
          />
        </div>
      </div>
    </div>
  );
};
