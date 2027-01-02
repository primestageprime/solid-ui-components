// CardSkeleton — beside the card it stands for.
import type { Component } from "solid-js";
import { CardSkeleton } from "../../src/components/CardSkeleton";
import { LooseCardGrid, NarrowStack } from "../../src/components/Layout";
import { CardSurface } from "../../src/components/Surface";
import { MutedBody, SectionTitle, TextBody, TextTitle } from "../../src/components/Text";

export const CardSkeletonShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>CardSkeleton</SectionTitle>
      <MutedBody>The card's surface is there at once. Its title and lines are bars.</MutedBody>
      <LooseCardGrid>
        <CardSkeleton lines={2} />
        <CardSurface>
          <NarrowStack>
            <TextTitle>North Yard</TextTitle>
            <TextBody>42 orders are open.</TextBody>
            <TextBody>The next truck leaves at 14:00.</TextBody>
          </NarrowStack>
        </CardSurface>
      </LooseCardGrid>
    </div>
  </div>
);
