// ============================================
// AppBar — Composite (Depth 3)
// Tags: shows:tabs, shows:menu, shows:avatar, does:navigate, data:enum, role:header, role:shell
//
// DEPRECATED (Adlai, 2026-12-21): use AppTopBar (../PageShell), the one header
// of every app. AppBar stays, unchanged, until its last app (jtf) moves.
//
// Owns zero CSS files and zero inline style={}. Composes AppHeader + GrowBox
// (Layout variants), a ThreeSlotRow curried at a 160px start (Depth 2),
// CenteredOverflowNav (Depth 2), UserMenu (Depth 2), EndClusterRow and
// PopoverMenu (the hamburger menu under `nav.menuQuery`).
//
// The page-top bar in "layout A" (Taskmaster canon, 2026-10-15):
//
//   ┌ 160px ─┬──────────── 1fr ─────────────┬─ auto ─────────┐
//   │ logo   │   Tasks   Retrospective      │ status  (avatar)│
//   └────────┴──────────────────────────────┴────────────────┘
//
// The logo box is fixed; the nav is centred in the space the two ends leave
// (not in the viewport) and folds into a kebab when that space runs out; the
// status and the user menu keep their width. Below 480px the status leaves
// the bar and becomes a line in the user menu's header, so the end slot never
// crowds the avatar.
//
// `nav.menuQuery`: while that media query matches, the nav leaves the centre
// and lists in a hamburger menu at the bar's right end, after the avatar, with
// each group's pages under the group's heading. For a tablet or phone width,
// where a centred kebab is easy to miss and the links would crowd the logo.
//
// Navigation is controlled: `nav.activeId` marks the active item and
// `nav.onSelect(id)` reports a click. The bar never routes.
// ============================================
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { AppHeader, GrowBox } from "../Layout/variants";
import { createThreeSlotRow } from "../ThreeSlotRow/ThreeSlotRow";
import { CenteredOverflowNav } from "../OverflowNav/variants";
import { type OverflowNavItem, overflowNavMenuRows } from "../OverflowNav/OverflowNav";
import { PopoverMenu, type PopoverMenuItem } from "../PopoverMenu/PopoverMenu";
import { UserMenu, type UserMenuProps } from "../UserMenu/UserMenu";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { find, map } from "../../fn";

/** The canon's logo box.
 *  @deprecated Use AppTopBar, which has no fixed logo box. */
export const APP_BAR_LOGO_WIDTH = "160px";
/** At or below this width the status folds into the user menu.
 *  @deprecated Use AppTopBar, which folds by its own width. */
export const APP_BAR_FOLD_QUERY = "(max-width: 480px)";

/** @deprecated Use AppTopBar with a NavTabs, whose items are PageTab and PageGroup. */
export interface AppBarNavItem {
  id: string;
  label: string;
  /** Optional badge beside the label (mirrors NavLink). */
  badge?: string | number;
  /**
   * A group: a drop-down of these items instead of a link ("Reports ▾").
   * `onSelect` gets the chosen child's id; the group is active when a child
   * is `activeId`. In the folded kebab the children list under the group's label.
   */
  children?: readonly AppBarNavItem[];
}

/** @deprecated Use AppTopBar with a NavTabs. */
export interface AppBarNav {
  items: readonly AppBarNavItem[];
  /** The current view; its item is underlined. */
  activeId?: string;
  onSelect: (id: string) => void;
  /**
   * A media query, e.g. `"(max-width: 1199px)"`. While it matches, the nav
   * is a hamburger menu at the bar's right end instead of links in the centre.
   */
  menuQuery?: string;
}

/** @deprecated Use AppTopBar and its AppTopBarProps. */
export interface AppBarProps {
  /** The start slot — a wordmark (`PageTitle`) or an image. Held at 160px. */
  logo: JSX.Element;
  nav: AppBarNav;
  /** Shown before the avatar; moves into the user menu's header below 480px. */
  status?: JSX.Element;
  /** Everything the user menu needs, except `status`, which the bar places. */
  user: Omit<UserMenuProps, "status">;
}

/** The bar's nav items as OverflowNav items: active from `activeId`, click → `onSelect`.
 *  @deprecated Use AppTopBar with a NavTabs. */
export const appBarNavItems = (nav: AppBarNav, items: readonly AppBarNavItem[] = nav.items): OverflowNavItem[] =>
  map(
    (item: AppBarNavItem) => ({
      id: item.id,
      label: item.label,
      badge: item.badge,
      active: item.id === nav.activeId,
      onClick: () => nav.onSelect(item.id),
      children: item.children ? appBarNavItems(nav, item.children) : undefined,
    }),
    items,
  );

const LogoBoxRow = createThreeSlotRow({ startWidth: APP_BAR_LOGO_WIDTH });

/** A query that never matches: the nav stays in the centre. */
const NEVER = "not all";

/** The nav as one hamburger menu: links as rows, each group's pages under its heading. */
const NavMenu: Component<{ nav: AppBarNav }> = (props) => {
  const rows = () => overflowNavMenuRows(appBarNavItems(props.nav));
  const items = () =>
    map(
      (row: { item: OverflowNavItem; group?: string }) => ({
        id: row.item.id,
        label: row.item.label,
        active: row.item.active,
        group: row.group,
      }),
      rows(),
    ) as [PopoverMenuItem, ...PopoverMenuItem[]];
  return (
    <PopoverMenu
      trigger={null}
      caretIcon="menu"
      triggerLabel="Menu"
      items={items()}
      onSelect={(id: string) => find((row: { item: OverflowNavItem }) => row.item.id === id, rows())?.item.onClick?.()}
      align="right"
    />
  );
};

/** @deprecated Use AppTopBar. */
export const AppBar: Component<AppBarProps> = (props) => {
  const folded = useMediaQuery(APP_BAR_FOLD_QUERY);
  const menu = useMediaQuery(props.nav.menuQuery ?? NEVER);
  return (
    <AppHeader>
      <GrowBox>
        <LogoBoxRow
          start={props.logo}
          center={
            <GrowBox>
              <Show when={!menu()}>
                <CenteredOverflowNav items={appBarNavItems(props.nav)} />
              </Show>
            </GrowBox>
          }
          end={
            <>
              <Show when={!folded()}>{props.status}</Show>
              <UserMenu
                {...props.user}
                status={folded() ? props.status : undefined}
              />
              <Show when={menu() && props.nav.items.length > 0}>
                <NavMenu nav={props.nav} />
              </Show>
            </>
          }
        />
      </GrowBox>
    </AppHeader>
  );
};
