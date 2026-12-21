// ============================================
// AppTopBar — Composite (Depth 2)
// Tags: does:navigate, role:header, shows:header
// No CSS, no inline style.
//
//   ┌───────────────────────────────────────────────────────────┐
//   │ title  switcher   nav ··························  actions │
//   └───────────────────────────────────────────────────────────┘
// ============================================
import type { Component, JSX } from "solid-js";
import {
  AppHeader,
  ClusterRow,
  GrowBox,
  GrowClusterRow,
} from "../Layout/variants";

export interface AppTopBarProps {
  /** The product name or brand mark. */
  title: JSX.Element;
  /** The company (or workspace) switcher. */
  switcher?: JSX.Element;
  /** The page navigation (an OverflowNav). */
  nav?: JSX.Element;
  /** The actions at the right: theme, bell, settings, user. */
  actions?: JSX.Element;
}

/** The app's top bar: title, switcher and nav at the left, actions at the right. */
export const AppTopBar: Component<AppTopBarProps> = (props) => (
  <AppHeader>
    <GrowClusterRow>
      {props.title}
      {props.switcher}
      <GrowBox>{props.nav}</GrowBox>
    </GrowClusterRow>
    <ClusterRow>{props.actions}</ClusterRow>
  </AppHeader>
);
