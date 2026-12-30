// ============================================
// GroupedMutationSliders factories — Composite (Depth 3), zero CSS
// Tags: shows:field, shows:number, shows:diff, does:drag, does:edit, data:grouped, data:list, role:panel
// ============================================
// The curry for GroupedMutationSliders: `createGroupedMutationSliders` locks
// the presentational overrides (axes, labels, entityFrame, showNames, fill)
// once, and the call site passes data and callbacks only.
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps } from "../../internal/solid-compat";
import { ItemTintSurface } from "../Surface";
import { GroupedMutationSliders } from "./GroupedMutationSliders";
import type {
  GroupedMutationSlidersDataProps,
  GroupedMutationSlidersOverrides,
} from "./props";

/**
 * Curry a grouped row: lock the axes and the vocabulary once, and the call site
 * is left with data and callbacks.
 *
 * @example
 *   const LicenseSliders = createGroupedMutationSliders({
 *     axes: [
 *       { label: "#", group: "mo", domain: [0, 500], snap: 1 },
 *       { label: "$", group: "mo", domain: [0, 600], snap: 1, format: fee },
 *       { label: "#", group: "yr", domain: [0, 500], snap: 1 },
 *       { label: "%", group: "yr", domain: [50, 100], snap: 1, format: pct },
 *     ],
 *     labels: { remove: "Discontinue", restore: "Relaunch", new: "new" },
 *   });
 */
export function createGroupedMutationSliders(
  defaults: GroupedMutationSlidersOverrides,
): Component<GroupedMutationSlidersDataProps> {
  return (props): JSX.Element => (
    <GroupedMutationSliders {...mergeProps(defaults, props)} />
  );
}

/** What `createFillFramedGroupedMutationSliders` still takes: the axes and the
 *  vocabulary (and `showNames`). The frame and `fill` are baked. */
export type FillFramedGroupedMutationSlidersOverrides = Omit<
  GroupedMutationSlidersOverrides,
  "entityFrame" | "fill"
>;

/**
 * Curry a grouped row that FILLS its card and frames each entity: the same as
 * `createGroupedMutationSliders` with `entityFrame: ItemTintSurface` and
 * `fill: true` baked (the Licenses dials, owner 2026-12-09: "shrink
 * everything where possible, down to a minimum"). A plain curried variant
 * cannot exist here: `axes` fixes each entity's measure count, so the
 * consumer still states its axes and words once, at module level.
 *
 * @example
 *   const LicenseDials = createFillFramedGroupedMutationSliders({
 *     axes: LICENSE_AXES,
 *     labels: LICENSE_LABELS,
 *   });
 */
export function createFillFramedGroupedMutationSliders(
  defaults: FillFramedGroupedMutationSlidersOverrides,
): Component<GroupedMutationSlidersDataProps> {
  return createGroupedMutationSliders({
    ...defaults,
    entityFrame: ItemTintSurface,
    fill: true,
  });
}
