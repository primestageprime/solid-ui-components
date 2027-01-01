// ============================================
// TopBarActions — Composite (Depth 4)
// Tags: shows:button, shows:menu, shows:badge, shows:avatar, shows:icon, does:click, does:toggle, data:events, data:enum, role:header, role:toolbar
// Owns zero CSS files and zero inline style={}. Composes HugClusterRow
// (Layout), NotificationCenter and BarUserMenu, and in the spread look
// BarTooltipIconButton twice.
//
// The actions at the end of an app's top bar: the bell and the account
// menu, which holds Settings and the theme choice. The call site passes data and
// callbacks only.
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
// SETTINGS AND THE THEME CHOICE live in the account menu at every bar width, and
// the bar has a button for neither (Peter, 2026-12-29 and 2026-12-30;
// STYLE_GUIDE.md, "The theme choice lives in Settings"). `theme` offers the
// stock themes. An app that has not adopted them gives `mode` instead and gets
// Light and Dark. A pick reports the choice. The app owns the theme.
//
// `SpreadTopBarActions` is the one exception, for Thorcasting (Adlai, 2026-12-30:
// "most of the time it should just spread out if there's room for it"): Settings
// and the light/dark switch stand in the bar while there is room, and are the
// same menu rows when there is not. AppTopBar measures the room.
//
// `menuPages` is one group of extra pages in the account menu, under its own
// heading. Each row is a real link, so a new-tab click works.
// ============================================
import { ownedRef } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { HugClusterRow } from "../Layout/variants";
import {
  NotificationCenter,
  type NotificationCenterProps,
} from "../NotificationCenter";
import type { PopoverMenuItem } from "../PopoverMenu/PopoverMenu";
import { useBarExtras } from "../PageShell/barRoom";
import { BarTooltipIconButton } from "../TooltipIconButton";
import { BarUserMenu, type UserMenuProps } from "../UserMenu";
import { themeLed } from "../UserMenu/UserMenu";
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
  extends Pick<UserMenuProps, "user" | "theme" | "onSignIn" | "onSignOut"> {
  /** The bell's data. Omitted => no bell. */
  notifications?: TopBarNotifications;
  /** The mode the app shows now, for an app that offers Light and Dark only.
   *  `theme` wins over it. */
  mode?: ColorMode;
  /** With `mode`: fires with the mode the reader wants. */
  onModeChange?: (mode: ColorMode) => void;
  /** Extra pages in the account menu, under a heading, e.g. an app's
   *  development pages. The account menu's own rows stay. */
  menuPages?: PageGroup;
  /** The `href` of the open page: its row in `menuPages` is marked. */
  currentPage?: string;
  /** Fires on a click on Settings. */
  onOpenSettings: () => void;
}

/** The Light and Dark rows of the account menu, in order. */
const MODES: readonly { mode: ColorMode; label: string; icon: IconName }[] = [
  { mode: "light", label: "Light", icon: "light-mode" },
  { mode: "dark", label: "Dark", icon: "dark-mode" },
];

const MODE_ROW_ID: Record<ColorMode, string> = { light: "mode-light", dark: "mode-dark" };

/** The mode a menu row picks, or null for any other row. */
export const modeOfRow = (id: string): ColorMode | null =>
  id === MODE_ROW_ID.light ? "light" : id === MODE_ROW_ID.dark ? "dark" : null;

/** The Light and Dark rows, the current mode's marked as chosen. */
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

/** What the bar's switch shows and does, by the mode the app is in now. */
const MODE_SWITCH: Record<ColorMode, { next: ColorMode; icon: IconName; label: string }> = {
  light: { next: "dark", icon: "dark-mode", label: "Switch to dark mode" },
  dark: { next: "light", icon: "light-mode", label: "Switch to light mode" },
};

/** The static look, locked when a variant is defined. */
interface TopBarActionsLook {
  /** Settings and the light/dark switch stand in the bar while there is room. */
  readonly spread: boolean;
}

const createTopBarActions = (look: TopBarActionsLook): Component<TopBarActionsProps> => (props) => {
  const bar = useBarExtras();
  const inBar = () => look.spread && bar.fit();
  const settingsRow: PopoverMenuItem = { id: "settings", label: "Settings", icon: "settings" };
  const select = (id: string) => {
    const mode = modeOfRow(id);
    if (mode) props.onModeChange?.(mode);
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
  /** The mode, for an app that offers Light and Dark only. */
  const lightDark = () => (props.theme ? undefined : props.mode);
  const lightDarkRows = (): PopoverMenuItem[] => {
    const mode = lightDark();
    return mode && !inBar() ? modeRows(mode) : [];
  };
  return (
    <HugClusterRow>
      <Show when={props.notifications}>
        {(notifications) => <NotificationCenter {...notifications()} />}
      </Show>
      <Show when={inBar()}>
        <HugClusterRow ref={ownedRef(bar.extras)}>
          <Show when={lightDark()}>
            {(mode) => (
              <BarTooltipIconButton
                icon={MODE_SWITCH[mode()].icon}
                label={MODE_SWITCH[mode()].label}
                onClick={() => props.onModeChange?.(MODE_SWITCH[mode()].next)}
              />
            )}
          </Show>
          <BarTooltipIconButton
            icon="settings"
            label="Settings"
            onClick={() => props.onOpenSettings()}
          />
        </HugClusterRow>
      </Show>
      <BarUserMenu
        user={props.user}
        items={themeLed(lightDarkRows(), [...(inBar() ? [] : [settingsRow]), ...pageRows()])}
        theme={props.theme}
        onSelect={select}
        onSignIn={() => props.onSignIn()}
        onSignOut={() => props.onSignOut()}
      />
    </HugClusterRow>
  );
};

export const TopBarActions: Component<TopBarActionsProps> = createTopBarActions({ spread: false });

/** Settings and the light/dark switch in the bar while there is room, else in the
 *  account menu. For Thorcasting: see the header and STYLE_GUIDE.md. */
export const SpreadTopBarActions: Component<TopBarActionsProps> = createTopBarActions({ spread: true });
