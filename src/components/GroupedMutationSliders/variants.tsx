// The curry for GroupedMutationSliders: `createGroupedMutationSliders` locks
// the presentational overrides (axes, labels, entityFrame, showNames, fill)
// once, and the call site passes data and callbacks only.
import { type Component, type JSX, mergeProps } from "solid-js";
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
