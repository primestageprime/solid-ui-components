// TargetShareBar — a share of a whole, with a mark at the share it should be.
import { For, type Component } from "solid-js";
import { TightStack } from "../../src/components/Layout";
import { AccentTargetShareBar } from "../../src/components/TargetShareBar";
import { SectionTitle, TextLabel } from "../../src/components/Text";

const SHARES: { label: string; actual: number; target?: number }[] = [
  { label: "Profit", actual: 4, target: 10 },
  { label: "Owner pay", actual: 50, target: 50 },
  { label: "Operating expenses", actual: 64, target: 30 },
  { label: "No target", actual: 35 },
  { label: "Nothing yet, all of it", actual: 0, target: 100 },
  { label: "All of it, none wanted", actual: 100, target: 0 },
];

export const TargetShareBarShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>TargetShareBar</SectionTitle>
      <div class="target-share-bar-demo">
        <For each={SHARES}>
          {(s) => (
            <TightStack>
              <TextLabel>
                {s.label} {s.actual}%
                {s.target === undefined ? "" : ` / ${s.target}%`}
              </TextLabel>
              <AccentTargetShareBar
                label={s.label}
                actual={s.actual}
                target={s.target}
              />
            </TightStack>
          )}
        </For>
      </div>
    </div>
  </div>
);
