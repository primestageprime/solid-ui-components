// TrendFigureRow — see COMPONENTS.md.
import type { Component } from "solid-js";
import { NarrowStack } from "../../src/components/Layout";
import { SectionTitle } from "../../src/components/Text";
import { TrendFigureRow } from "../../src/components/TrendFigureRow";

export const TrendFigureRowShowcase: Component = () => (
  <div class="component-section">
    <div class="example-group">
      <SectionTitle>TrendFigureRow</SectionTitle>
      <NarrowStack>
        <TrendFigureRow name="Loader" values={[90, 70, 52, 48]} trend="up" figure="$480.00 a use" />
        <TrendFigureRow name="Survey drone" values={[20, 24, 31]} trend="down" figure="$310.00 a use" />
        <TrendFigureRow name="Trailer" absent="Idle" hint="No job uses it" />
      </NarrowStack>
    </div>
  </div>
);
