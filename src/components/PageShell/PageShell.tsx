// ============================================
// PageShell — Composite (Depth 2)
// Tags: does:layout, role:page
// No CSS, no inline style: composes the Layout family only.
//
// One page, the whole window, never scrolling as a whole:
//
//   ┌──────────────────────────────────────────────┐
//   │ topBar (AppTopBar)                            │
//   ├──────────────────────────────────────────────┤
//   │ controls: start ······················ end │ lens │  (SubHeader, optional)
//   ├──────────────────────────────────────────────┤
//   │ alerts (optional; keeps its own height)       │
//   ├──────────────────────────────────────────────┤
//   │ children: fills the rest (a RegionGrid)       │
//   └──────────────────────────────────────────────┘
//
// It replaces the five-part nesting every page repeated (AppShell › header ›
// SubHeader › AppMain › ViewportColumn).
//
// Notices about the app itself (a new version, a lost sign-in method) go in
// `topBar`, after the AppTopBar. `alerts` are about the page.
// ============================================
import { type Component, type JSX, Show } from "solid-js";
import { AppMain, AppShell } from "../Layout/AppShell";
import { ViewportColumn } from "../Layout/variants";
import { SubHeader } from "../SubHeader/variants";

/** The page's controls bar under the top bar. */
export interface PageControls {
  start?: JSX.Element;
  end?: JSX.Element;
  lens?: JSX.Element;
}

export interface PageShellProps {
  /** The app's top bar (an AppTopBar). */
  topBar: JSX.Element;
  /** The page's controls bar; omit for a page with none. */
  controls?: PageControls;
  /** Messages about this page, between the controls bar and the body, at the
   *  page's full width. When it draws nothing, it leaves no gap. */
  alerts?: JSX.Element;
  /** The page body; it gets the rest of the window and must fit in it. */
  children: JSX.Element;
  /** Pin the shell to the whole window (default). `false` fills its parent
   *  instead (a gallery frame). Presentational. */
  fixed?: boolean;
}

/** One whole-window page: a top bar, an optional controls bar and a body that fills the rest. */
export const PageShell: Component<PageShellProps> = (props) => (
  <AppShell fixed={props.fixed ?? true}>
    {props.topBar}
    <Show when={props.controls}>
      {(c) => <SubHeader start={c().start} end={c().end} lens={c().lens} />}
    </Show>
    {props.alerts}
    <AppMain padded belowSubHeader={props.controls !== undefined}>
      <ViewportColumn>{props.children}</ViewportColumn>
    </AppMain>
  </AppShell>
);
