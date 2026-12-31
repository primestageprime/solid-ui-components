// ============================================
// PageShell — Composite (Depth 2)
// Tags: does:layout, role:page
// No CSS, no inline style: composes the Layout family only.
//
// One page, the whole window, never scrolling as a whole (ScrollingPageShell
// scrolls its body in a window too short for the body's parts):
//
//   ┌──────────────────────────────────────────────┐
//   │ topBar (AppTopBar)                            │
//   ├──────────────────────────────────────────────┤
//   │ controls: start ······················ end │ lens │  (SubHeader, optional)
//   ├──────────────────────────────────────────────┤
//   │ alerts (optional; keeps its own height)       │
//   ├──────────────────────────────────────────────┤
//   │ children: fills the rest (a RegionGrid)       │
//   ├──────────────────────────────────────────────┤
//   │ foot (a ModeLine, optional)                   │
//   └──────────────────────────────────────────────┘
//
// It replaces the five-part nesting every page repeated (AppShell › header ›
// SubHeader › AppMain › ViewportColumn).
//
// Notices about the app itself (a new version, a lost sign-in method) go in
// `topBar`, after the AppTopBar. `alerts` are about the page.
// ============================================
import { type Component, createMemo, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps } from "../../internal/solid-compat";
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
  /** The line at the foot of the window, always there: a `ModeLine`. */
  foot?: JSX.Element;
  /** The page body; it gets the rest of the window and must fit in it. */
  children: JSX.Element;
  /** Pin the shell to the whole window (default). `false` fills its parent
   *  instead (a gallery frame). Presentational. */
  fixed?: boolean;
}

/** Static — set by a curried variant, never at a call site. */
interface PageShellOverrides {
  /** The body scrolls when its parts keep more height than the window has. */
  scrolls?: boolean;
}

const PageShellBase: Component<PageShellProps & PageShellOverrides> = (props) => {
  // Read once: a call site writes `controls={{ start: <X /> }}`, and each read
  // of that prop would build X again.
  const controls = createMemo(() => props.controls);
  return (
    <AppShell fixed={props.fixed ?? true}>
      {props.topBar}
      <Show when={controls()}>
        {(c) => <SubHeader start={c().start} end={c().end} lens={c().lens} />}
      </Show>
      {props.alerts}
      <AppMain padded belowSubHeader={controls() !== undefined} scrolls={props.scrolls}>
        <ViewportColumn>{props.children}</ViewportColumn>
      </AppMain>
      {props.foot}
    </AppShell>
  );
};

const createPageShell =
  (overrides: PageShellOverrides): Component<PageShellProps> =>
  (props) => <PageShellBase {...mergeProps(props, overrides)} />;

/** One whole-window page: a top bar, an optional controls bar and a body that fills the rest. */
export const PageShell: Component<PageShellProps> = createPageShell({});

/** A PageShell for a page whose parts have a least height (`PageBodyBox`,
 *  `PageFillChartBox`). A tall window never scrolls. In a short window the
 *  body scrolls, under a top bar and a controls bar that stay. */
export const ScrollingPageShell: Component<PageShellProps> = createPageShell({
  scrolls: true,
});
