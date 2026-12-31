// Bases (Stack, Row, Box) are intentionally NOT exported — use curried variants
// (TightStack, SpreadRow, ConstrainedBox, …) ONLY — no create* factories at call sites; if the variant you need is missing, add it here.
export { createStack } from "./Stack";
export type { StackDataProps } from "./Stack";
export { createRow } from "./Row";
export type { RowDataProps } from "./Row";
export { createBox } from "./Box";
export type { BoxDataProps } from "./Box";
export { createGrid } from "./Grid";
export type { GridDataProps } from "./Grid";
// No-config structural shell components — re-exported as-is.
export {
  ProportionalStack,
  ProportionalItem,
  UnclippedProportionalItem,
} from "./ProportionalStack";
export { MatchedWidthItem } from "./MatchedWidthItem";
export type { MatchedWidthItemProps } from "./MatchedWidthItem";
export type {
  ProportionalStackProps,
  ProportionalItemProps,
  UnclippedProportionalItemProps,
} from "./ProportionalStack";
// Hierarchical indent (role=list/listitem + aria-level). No-config shells:
// every prop is per-instance data, so there is nothing to curry.
export {
  NestedList,
  NestedListItem,
  NESTED_LIST_MAX_INDENT_STEPS,
} from "./NestedList";
export type { NestedListProps, NestedListItemProps } from "./NestedList";
// The same indent and guide rail without list semantics (e.g. a table cell).
export { IndentRail } from "./IndentRail";
export type { IndentRailProps } from "./IndentRail";
// Stated-size boxes: the height is per-instance data, so these are prop-bearing
// shells, not curried variants (FixedHeightBox bakes one height and takes none).
export { StatedHeightBox, statedHeight } from "./StatedHeightBox";
export type { StatedHeightBoxProps, StatedHeightUnit } from "./StatedHeightBox";
export { ViewportHeightBox, viewportUnits } from "./ViewportHeightBox";
export type { ViewportHeightBoxProps } from "./ViewportHeightBox";
// Responsive side-by-side -> stacked row (the "holy albatross"). No-config shell.
export { AutoStackRow, AutoStackItem } from "./AutoStack";
export type { AutoStackRowProps, AutoStackItemProps } from "./AutoStack";
// AppShell/AppMain have no design-config — re-exported as-is. AppHeader (size/inline) is curried.
export { AppShell, AppMain, createAppHeader } from "./AppShell";
export type {
  AppShellProps,
  AppMainProps,
  AppHeaderDataProps,
} from "./AppShell";
export { AppNavLink } from "./AppNavLink";
export type { AppNavLinkProps } from "./AppNavLink";
export { SidebarPanel } from "./SidebarPanel";
export type { SidebarPanelProps } from "./SidebarPanel";
// Resizable, width-persisting side column (drag the edge; width saved per id).
export { Sidebar } from "./Sidebar";
export type { SidebarProps } from "./Sidebar";
// Re-export every curried variant so adding a new one in variants.ts is automatically public.
export { EasedHeightBox } from "./EasedHeightBox";
export type { EasedHeightBoxProps } from "./EasedHeightBox";
export * from "./variants";
