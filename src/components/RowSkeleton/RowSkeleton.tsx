// ============================================
// RowSkeleton — Composite (Depth 2)
// Tags: shows:placeholder, does:view, data:scalar, role:row
// Zero CSS. Composes BaselineSpreadRow (Layout), TextBody and SkeletonLine.
//
// One list row while its data loads: a name at the left, a figure at the right,
// one line of body text high. Put as many as you expect in the list's own
// container, so the gaps between them are the list's.
//
// For a row with another shape, put SkeletonLine bars in the row itself.
// ============================================
import type { Component } from "solid-js";
import { BaselineSpreadRow } from "../Layout";
import { MediumSkeletonLine, ShortSkeletonLine } from "../SkeletonLine";
import { TextBody } from "../Text";

export const RowSkeleton: Component = () => (
  <BaselineSpreadRow>
    <TextBody>
      <MediumSkeletonLine />
    </TextBody>
    <TextBody>
      <ShortSkeletonLine />
    </TextBody>
  </BaselineSpreadRow>
);
