// The base (NavTabs.tsx) is intentionally NOT exported — the curried variants
// are the public components.
export { createNavTabs } from "./NavTabs";
export type { NavTabsOverrides } from "./NavTabs";
export type {
  NavTabsProps,
  PageGroup,
  PageLink,
  PagesProps,
  PageTab,
  PanelsProps,
  PanelTab,
} from "./types";
export * from "./variants";
