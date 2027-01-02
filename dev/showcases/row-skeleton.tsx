// RowSkeleton — a list of three rows, loading and loaded.
import { type Component, For } from "solid-js";
import { BaselineSpreadRow, NarrowStack } from "../../src/components/Layout";
import { RowSkeleton } from "../../src/components/RowSkeleton";
import { MutedBody, SectionTitle, TextBody } from "../../src/components/Text";

const YARDS = [
  { name: "North Yard", orders: 42 },
  { name: "River Dock", orders: 17 },
  { name: "Hill Store", orders: 8 },
];

export const RowSkeletonShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>RowSkeleton</SectionTitle>
      <MutedBody>Put as many as you expect in the list's own container.</MutedBody>
      <NarrowStack>
        <RowSkeleton />
        <RowSkeleton />
        <RowSkeleton />
      </NarrowStack>
      <NarrowStack>
        <For each={YARDS}>
          {(yard) => (
            <BaselineSpreadRow>
              <TextBody>{yard.name}</TextBody>
              <TextBody>{yard.orders}</TextBody>
            </BaselineSpreadRow>
          )}
        </For>
      </NarrowStack>
    </div>
  </div>
);
