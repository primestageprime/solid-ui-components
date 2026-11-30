// Base (CountGroup) is intentionally NOT exported — use curried variants ONLY
// (no create* factories at call sites — if the variant you need is missing, add it to variants.ts).
export { createCountGroup } from "./CountGroup";
export type { CountGroupDataProps, CountGroupOverrides, CountGroupProps } from "./CountGroup";
export { groupTitle, showsGroup, toggleOpen } from "./model";
export * from "./variants";
