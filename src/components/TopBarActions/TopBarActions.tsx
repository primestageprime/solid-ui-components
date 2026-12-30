// ============================================
// TopBarActions — Composite (Depth 4)
// Tags: shows:button, shows:menu, shows:badge, shows:avatar, shows:icon, does:click, does:toggle, data:events, data:enum, role:header, role:toolbar
// Owns zero CSS files and zero inline style={}. Composes HugClusterRow
// (Layout), NotificationCenter, BarTooltipIconButton, and BarUserMenu.
//
// The actions at the end of an app's top bar: the bell, Settings, and the
// account menu, which holds the light/dark choice. The call site passes data
// and callbacks only.
//
// SIZE: the component's box is exactly its buttons and the gaps between them.
// It adds no padding or margin, and no parent stretches or shrinks it. The bar
// places it: at the right end, centred vertically.
//
// ONE BUTTON: every button takes its box, radius, ink and open look from the
// shared bar button (src/internal/style/barButton.css). No state changes a box.
//
// `notifications` is one optional group. Leave it out and there is no bell.
//
// THE THEME CHOICE lives in the account menu (Peter, 2026-12-29: the profile
// icon's dropdown holds the toggle). Two rows under a Theme heading, Light with
// a sun and Dark with a moon; the mode the app shows now is the chosen row. A
// pick reports the wanted mode. The app owns the theme.
//
// `menuPages` is one group of extra pages in the account menu, under its own
// heading. Each row is a real link, so a new-tab click works.
//
// In a narrow AppTopBar Settings is a row in the account menu too, under the
// theme rows and above those pages. The bell stays, because its badge must show.
// ============================================
import { type Component, Show } from "solid-js";
import { HugClusterRow } from "../Layout/variants";
import {
  NotificationCenter,
  type NotificationCenterProps,
} from "../NotificationCenter";
import { BarTooltipIconButton } from "../TooltipIconButton";
import { useBarNarrow } from "../PageShell/barRoom";
import type { PopoverMenuItem } from "../PopoverMenu/PopoverMenu";
import { BarUserMenu, type UserMenuProps } from "../UserMenu";
import type { IconName } from "../Icon";
import type { PageGroup, PageLink } from "../NavTabs";
import { map } from "../../fn";

/** The app's light/dark setting. */
export type ColorMode = "light" | "dark";

/** The bell's data and events, as NotificationCenter names them. */
export type TopBarNotifications = Pick<
  NotificationCenterProps,
  | "items"
  | "badgeCount"
  | "busy"
  | "open"
  | "arriving"
  | "emptyLabel"
  | "onOpenChange"
  | "onAction"
  | "onMarkAllRead"
>;

/** Props for {@link TopBarActions}. All are data or callbacks. */
export interface TopBarActionsProps
  extends Pick<UserMenuProps, "user" | "onSignIn" | "onSignOut"> {
  /** The bell's data. Omitted => no bell. */
  notifications?: TopBarNotifications;
  /** The mode the app shows now. */
  mode: ColorMode;
  /** Fires with the mode the reader wants. */
  onModeChange: (mode: ColorMode) => void;
  /** Extra pages in the account menu, under a heading, e.g. an app's
   *  development pages. The account menu's own rows stay. */
  menuPages?: PageGroup;
  /** The `href` of the open page: its row in `menuPages` is marked. */
  currentPage?: string;
  /** Fires on a click on Settings. */
  onOpenSettings: () => void;
}

/** The theme rows of the account menu, in order. */
const MODES: readonly { mode: ColorMode; label: string; icon: IconName }[] = [
  { mode: "light", label: "Light", icon: "light-mode" },
  { mode: "dark", label: "Dark", icon: "dark-mode" },
];

const MODE_ROW_ID: Record<ColorMode, string> = { light: "mode-light", dark: "mode-dark" };

/** The mode a menu row picks, or null for any other row. */
export const modeOfRow = (id: string): ColorMode | null =>
  id === MODE_ROW_ID.light ? "light" : id === MODE_ROW_ID.dark ? "dark" : null;

/** The theme rows, the current mode's marked as chosen. */
export const modeRows = (current: ColorMode): PopoverMenuItem[] =>
  map(
    (row: (typeof MODES)[number]): PopoverMenuItem => ({
      id: MODE_ROW_ID[row.mode],
      label: row.label,
      icon: row.icon,
      active: row.mode === current,
      group: "Theme",
    }),
    [...MODES],
  );

export const TopBarActions: Component<TopBarActionsProps> = (props) => {
  const narrow = useBarNarrow();
  const settingsRow: PopoverMenuItem = { id: "settings", label: "Settings", icon: "settings" };
  const select = (id: string) => {
    const mode = modeOfRow(id);
    if (mode) props.onModeChange(mode);
    else props.onOpenSettings();
  };
  const pageRows = (): PopoverMenuItem[] =>
    map(
      (page: PageLink) => ({
        id: page.href,
        href: page.href,
        label: page.label,
        active: page.href === props.currentPage,
        group: props.menuPages?.label,
      }),
      [...(props.menuPages?.children ?? [])],
    );
  return (
    <HugClusterRow>
      <Show when={props.notifications}>
        {(notifications) => <NotificationCenter {...notifications()} />}
      </Show>
      <Show when={!narrow()}>
        <BarTooltipIconButton
          icon="settings"
          label="Settings"
          onClick={() => props.onOpenSettings()}
        />
      </Show>
      <BarUserMenu
        user={props.user}
        items={[...modeRows(props.mode), ...(narrow() ? [settingsRow] : []), ...pageRows()]}
        onSelect={select}
        onSignIn={() => props.onSignIn()}
        onSignOut={() => props.onSignOut()}
      />
    </HugClusterRow>
  );
};
