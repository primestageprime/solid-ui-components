// CategoryMark — the six looks, solid and as an outline, beside a name.
import { type Component, For } from "solid-js";
import { CategoryMark, type CategoryLook } from "../../src/components/CategoryMark";
import { ClusterRow, TightStack } from "../../src/components/Layout";
import { MutedBody, SectionTitle, TextBody } from "../../src/components/Text";

const LOOKS: readonly (CategoryLook & { readonly name: string })[] = [
  { name: "Triangle", shape: "triangle", color: "var(--sui-series-1)" },
  { name: "Circle", shape: "circle", color: "var(--sui-series-2)" },
  { name: "Diamond", shape: "diamond", color: "var(--sui-series-3)" },
  { name: "Square", shape: "square", color: "var(--sui-series-4)" },
  { name: "Pentagon", shape: "pentagon", color: "var(--sui-series-5)" },
  { name: "Hexagon", shape: "hexagon", color: "var(--sui-series-6)" },
];

export const CategoryMarkShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>CategoryMark</SectionTitle>
      <MutedBody>A category has one shape and one colour in every chart and list.</MutedBody>
      <div class="category-mark-demo">
        <TightStack>
          <For each={LOOKS}>
            {(look) => (
              <ClusterRow>
                <CategoryMark look={look} />
                <CategoryMark look={look} outline />
                <TextBody>{look.name}</TextBody>
              </ClusterRow>
            )}
          </For>
        </TightStack>
      </div>
    </div>
  </div>
);
