// ============================================
// TopBarActions — Composite (Depth 4)
// Tags: shows:button, shows:menu, shows:badge, shows:avatar, shows:icon, does:click, does:toggle, data:events, data:enum, role:header, role:toolbar
// Owns zero CSS files and zero inline style={}. Composes HugClusterRow
// (Layout), NotificationCenter, BarTooltipIconButton twice, and BarUserMenu.
//
// The actions at the end of an app's top bar: the bell, the light/dark switch,
// Settings, and the account menu. The call site passes data and callbacks only.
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
// The mode switch draws the mode that a click gives (a moon in light mode), and
// its name says the same. It reports the wanted mode. The app owns the theme.
//
// In a narrow AppTopBar the mode switch and Settings are rows in the account
// menu. The bell stays, because its badge must show.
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
  /** Fires on a click on Settings. */
  onOpenSettings: () => void;
}

/** What the switch shows and does, by the mode the app is in now. */
const MODE_SWITCH: Record<
  ColorMode,
  { next: ColorMode; icon: IconName; label: string }
> = {
  light: { next: "dark", icon: "dark-mode", label: "Switch to dark mode" },
  dark: { next: "light", icon: "light-mode", label: "Switch to light mode" },
};

export const TopBarActions: Component<TopBarActionsProps> = (props) => {
  const narrow = useBarNarrow();
  const modeSwitch = () => MODE_SWITCH[props.mode];
  const changeMode = () => props.onModeChange(modeSwitch().next);
  const menuRows = (): PopoverMenuItem[] => [
    { id: "mode", label: modeSwitch().label, icon: modeSwitch().icon },
    { id: "settings", label: "Settings", icon: "settings" },
  ];
  return (
    <HugClusterRow>
      <Show when={props.notifications}>
        {(notifications) => <NotificationCenter {...notifications()} />}
      </Show>
      <Show when={!narrow()}>
        <BarTooltipIconButton
          icon={modeSwitch().icon}
          label={modeSwitch().label}
          onClick={changeMode}
        />
        <BarTooltipIconButton
          icon="settings"
          label="Settings"
          onClick={() => props.onOpenSettings()}
        />
      </Show>
      <BarUserMenu
        user={props.user}
        items={narrow() ? menuRows() : undefined}
        onSelect={(id) => (id === "mode" ? changeMode() : props.onOpenSettings())}
        onSignIn={() => props.onSignIn()}
        onSignOut={() => props.onSignOut()}
      />
    </HugClusterRow>
  );
};
