// ============================================
// AppTopBar — Composite (Depth 2)
// Tags: does:navigate, role:header, shows:header
// No CSS, no inline style.
//
//   ┌───────────────────────────────────────────────────────────┐
//   │ title  switcher   nav ··························  actions │
//   └───────────────────────────────────────────────────────────┘
//
// The ONE header of every app (Adlai, 2026-12-21). The frame owns the bar, the
// order and who gets the room. An app fills each part once and sets no option.
//
// WHO GETS THE ROOM, in every app:
//   1. The actions keep their size.
//   2. The nav takes what is left, and never less than 160px: the open tab and
//      the menu. It stays in its place and folds into its own menu.
//   3. The switcher ends its name in an ellipsis.
// Buttons that also have a home in the account menu (SpreadTopBarActions) stand
// in the bar only while every tab of the nav does (./barRoom.ts).
// A bar under 600px is narrow (./barRoom.ts). There:
//   • the switcher stands in for the title, when there is a switcher;
//   • `beforeActions` moves into the account menu, under the email;
//   • the bar's own padding is one step smaller.
// ============================================
import { ownedRef } from "../../internal/solid-compat";
import { children, type Component, Show } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { useContainerNarrow } from "../../hooks/useContainerNarrow";
import { AppHeader } from "../Layout/AppShell";
import { BarNavBox, ClusterRow, GrowClusterRow } from "../Layout/variants";
import {
  BAR_NARROW_BELOW_PX,
  BarExtrasContext,
  BarFoldedContext,
  createBarExtras,
} from "./barRoom";

export interface AppTopBarProps {
  /** The product name or brand mark. Give a long name as an `EllipsisLabel`.
   *  A narrow bar with a switcher does not draw it. */
  title: JSX.Element;
  /** The company (or workspace) switcher, an `EllipsizedSubtleDropdown`. */
  switcher?: JSX.Element;
  /** The page navigation, a `NavTabs` with `to="pages"`. */
  nav?: JSX.Element;
  /** Something the actions start with, left of the bell: who else is here (an
   *  `AlsoHere`). When it draws nothing, it leaves no gap. A narrow bar shows
   *  it in the account menu. */
  beforeActions?: JSX.Element;
  /** The actions at the right: a `TopBarActions`, or bar buttons and a
   *  `BarUserMenu` in a `HugClusterRow`. */
  actions?: JSX.Element;
}

/** The app's top bar: title, switcher and nav at the left, actions at the right. */
export const AppTopBar: Component<AppTopBarProps> = (props) => {
  const [bar, setBar] = createSignal<HTMLElement>();
  const narrow = useContainerNarrow(bar, BAR_NARROW_BELOW_PX);
  const [nav, setNav] = createSignal<HTMLElement>();
  const extras = createBarExtras(nav);
  const switcher = children(() => props.switcher);
  return (
    <BarExtrasContext
      value={{ ...extras, fit: () => !narrow() && extras.fit() }}
    >
      <BarFoldedContext
        value={() => (narrow() ? props.beforeActions : undefined)}
      >
        <AppHeader ref={ownedRef(setBar)} size={narrow() ? "sm" : "md"}>
          <GrowClusterRow>
            <Show when={!(narrow() && switcher())}>{props.title}</Show>
            {switcher()}
            <BarNavBox ref={ownedRef(setNav)}>{props.nav}</BarNavBox>
          </GrowClusterRow>
          <ClusterRow>
            <Show when={!narrow()}>{props.beforeActions}</Show>
            {props.actions}
          </ClusterRow>
        </AppHeader>
      </BarFoldedContext>
    </BarExtrasContext>
  );
};
