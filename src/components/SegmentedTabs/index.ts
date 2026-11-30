// Base (SegmentedTabs) is intentionally NOT exported — use curried variants ONLY
// (no create* factories at call sites — if the variant you need is missing, add it to variants.ts).
export { createSegmentedTabs } from "./SegmentedTabs";
export type {
  SegmentedTab,
  SegmentedTabsDataProps,
  SegmentedTabsProps,
} from "./SegmentedTabs";
export { moveTabIndex } from "./move";
export type { MoveKey, MoveOptions } from "./move";
export * from "./variants";
