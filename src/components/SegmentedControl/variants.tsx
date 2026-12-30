// ============================================
// SegmentedControl Curried Variants — Depth 1 (zero CSS)
// Tags: shows:button, shows:tabs, does:select, does:toggle, data:enum, role:control
// Composes SegmentedControl; owns no CSS.
//
// SmallSegmentedControl bakes `size: "sm"` and leaves `options` as data.
// `createSegmentedControl` cannot do this: it bakes `options` too, and a
// toolbar's chips (MutationToolbar's as-of changes) are data. Approved by the
// owner 2026-12-10.
// ============================================
import type { Component } from "solid-js";
import { mergeProps } from "../../internal/solid-compat";
import {
  SegmentedControl,
  type SegmentedControlProps,
} from "./SegmentedControl";

/** Props of `SmallSegmentedControl`: every SegmentedControl prop but `size`. */
export type SmallSegmentedControlProps = Omit<SegmentedControlProps, "size">;

/** The toolbar-size segmented bar (28px pill), with its options as data. */
export const SmallSegmentedControl: Component<SmallSegmentedControlProps> = (
  props,
) => <SegmentedControl {...mergeProps(props, { size: "sm" as const })} />;
