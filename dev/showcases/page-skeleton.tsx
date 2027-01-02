// PageSkeleton — what a route shows until its code is there.
import type { Component } from "solid-js";
import { PageSkeleton } from "../../src/components/PageSkeleton";
import { MutedBody, SectionTitle } from "../../src/components/Text";

export const PageSkeletonShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>PageSkeleton</SectionTitle>
      <MutedBody>The fallback of a lazy route, with a title that the app knows.</MutedBody>
      <PageSkeleton title="Orders" />
    </div>
  </div>
);
