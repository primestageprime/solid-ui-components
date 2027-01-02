// SkeletonLine — the three lengths, each beside the words it stands for.
import type { Component } from "solid-js";
import { NarrowStack } from "../../src/components/Layout";
import {
  FillSkeletonLine,
  MediumSkeletonLine,
  ShortSkeletonLine,
} from "../../src/components/SkeletonLine";
import { MutedBody, SectionTitle, TextBody, TextTitle, TextValue } from "../../src/components/Text";

export const SkeletonLineShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>SkeletonLine</SectionTitle>
      <MutedBody>A bar takes its size from the text that holds it. It is unseen for the first second.</MutedBody>
      <NarrowStack>
        <TextTitle>North Yard</TextTitle>
        <TextTitle>
          <MediumSkeletonLine />
        </TextTitle>
        <TextValue>1,204</TextValue>
        <TextValue>
          <ShortSkeletonLine />
        </TextValue>
        <TextBody>Every order of this month, in the order it came in.</TextBody>
        <TextBody>
          <FillSkeletonLine />
        </TextBody>
      </NarrowStack>
    </div>
  </div>
);
