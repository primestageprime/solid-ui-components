// ============================================
// UserMenu — Composite (Depth 2)
// Tags: shows:menu, shows:avatar, shows:button, does:click, does:navigate, data:participants, role:header
// Owns zero CSS files and zero inline style={}. Composes RightPopoverMenu
// (Atomic Primitive), SmAvatar (ParticipantAvatar variant), TightStack and
// TextSublabel.
//
// The account slot at the end of an app header: an avatar that opens a
// right-aligned menu. The menu's header line is the signed-in email, or "Not
// signed in"; the theme line and the caller's own items (Settings, …) come
// next; the LAST item
// is always Sign in or Sign out, chosen from whether `user` is present, so a
// caller never assembles that pair itself and can never show both.
//
// `theme` is the app's theme choice: the stock themes as rows under a Theme
// heading, first in the menu, above the caller's items and Sign in / Sign out
// (Peter, 2027-01-01: "theme, then settings, then logout"). An app with no
// Settings sheet uses this menu as its settings menu (Peter, 2026-12-30;
// STYLE_GUIDE.md, "The theme choice lives in Settings"). The app owns the theme:
// a pick only reports it.
//
// `status` is an optional second header line. An app bar folds its status
// chip into this menu at phone width (AppBar does) rather than letting it
// crowd the avatar; the slot is here so that fold needs no change to this
// component's shape. In a narrow AppTopBar the line is the bar's
// `beforeActions` (who else is here), unless the caller gives a status.
//
// `footer` is an optional line below Sign in / Sign out, for low-priority
// facts such as the app's version.
//
// Initials come from the name's first two words ("Ada Lovelace" → "AL"), or
// the email's first letter when the name is empty; signed out shows "?".
// ============================================
import { type Component, children, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { PopoverMenuItem, PopoverMenuProps } from "../PopoverMenu/PopoverMenu";
import { RightPopoverMenu } from "../PopoverMenu/variants";
import { SmAvatar } from "../ParticipantAvatar/variants";
import { TightClusterRow, TightStack } from "../Layout/variants";
import { TextBody, TextSublabel } from "../Text/variants";
import { useBarFolded } from "../PageShell/barRoom";
import { map } from "../../fn";
import type { ThemeId } from "../../themes/manifest";
import { themeOfRow, themeRows } from "./themeRows";

export interface UserMenuUser {
  /** Display name — the avatar's initials come from it. */
  name: string;
  /** Shown as the menu's header line. Empty when it is not known: "Signed in". */
  email: string;
  /** Avatar image; initials are drawn when omitted. */
  imageSrc?: string;
}

/** The app's theme choice. */
export interface UserMenuTheme {
  /** The theme in use. One that is not a stock theme marks no row. */
  value: ThemeId;
  /** Fires with the picked theme. The app loads and stores it. */
  onChange: (id: ThemeId) => void;
}

export interface UserMenuProps {
  /** The signed-in user. Omitted => signed out: "?" avatar, "Not signed in", Sign in. */
  user?: UserMenuUser;
  /** The caller's own items, listed above Sign in / Sign out. */
  items?: readonly PopoverMenuItem[];
  /** The theme choice, listed before `items`. Omitted => no theme rows. */
  theme?: UserMenuTheme;
  /** Fires with the id of one of `items`. Never for a theme or Sign in / Sign out. */
  onSelect?: (id: string) => void;
  /** Fires when the signed-out menu's Sign in is chosen. */
  onSignIn: () => void;
  /** Fires when the signed-in menu's Sign out is chosen. */
  onSignOut: () => void;
  /** An extra header line under the email (AppBar folds its status here at phone width). */
  status?: JSX.Element;
  /** A non-interactive line below Sign in / Sign out, e.g. the app's version. */
  footer?: JSX.Element;
  /** Draw the user's name beside the avatar in the trigger (the sketch's "avatar + Peter"). Default false. */
  showName?: boolean;
}

/** Reserved ids for the built-in pair; namespaced so a caller's ids cannot collide. */
export const USER_MENU_SIGN_IN = "sui-user-menu:sign-in";
export const USER_MENU_SIGN_OUT = "sui-user-menu:sign-out";

/** The first letter of the first two words: "Ada Lovelace" → "AL". */
const FIRST_TWO_INITIALS = /^\s*(\S)\S*(?:\s+(\S))?/;

/** "Ada Lovelace" → "AL"; "" + "ada@x.io" → "A"; nothing → "?". */
export const userInitials = (user: UserMenuUser | undefined): string => {
  if (user === undefined) return "?";
  const match = FIRST_TWO_INITIALS.exec(user.name);
  const letters =
    match === null ? user.email.charAt(0) : `${match[1]}${match[2] ?? ""}`;
  return letters === "" ? "?" : letters.toUpperCase();
};

/** The trigger's accessible name: "Account menu for Ada Lovelace", or "Account menu" when signed out. */
export const userMenuLabel = (user: UserMenuUser | undefined): string => {
  if (user === undefined) return "Account menu";
  const who = user.name.trim() === "" ? user.email : user.name.trim();
  return who === "" ? "Account menu" : `Account menu for ${who}`;
};

/** The menu's first line. A signed-in user whose address is not known yet
 *  still gets a line, and still gets Sign out. */
export const userMenuHeader = (user: UserMenuUser | undefined): string =>
  user === undefined ? "Not signed in" : user.email.trim() || "Signed in";

/** The heading over Sign in / Sign out when the caller's last items have one of
 *  their own. Without it, the pair would read as a part of that group. */
const ACCOUNT_GROUP = "Account";

/** The menu's items: the caller's, then exactly one of Sign in / Sign out. */
export const userMenuItems = (
  items: readonly PopoverMenuItem[],
  signedIn: boolean,
): [PopoverMenuItem, ...PopoverMenuItem[]] => {
  const group = items[items.length - 1]?.group && ACCOUNT_GROUP;
  const signItem: PopoverMenuItem = signedIn
    ? { id: USER_MENU_SIGN_OUT, label: "Sign out", icon: "log-out", group }
    : { id: USER_MENU_SIGN_IN, label: "Sign in", icon: "log-in", group };
  // Leading the tuple with the caller's first item (when there is one) is what
  // proves "at least one" to the type without a cast.
  return items.length === 0 ? [signItem] : [items[0], ...items.slice(1), signItem];
};

/** The theme rows, then the rest. A row with no group goes under "Account",
 *  so that it does not read as a part of the theme's group. */
export const themeLed = (
  theme: readonly PopoverMenuItem[],
  rest: readonly PopoverMenuItem[],
): PopoverMenuItem[] =>
  theme.length === 0
    ? [...rest]
    : [
        ...theme,
        ...map((item: PopoverMenuItem) => ({ ...item, group: item.group ?? ACCOUNT_GROUP }), [...rest]),
      ];

/** The static look, locked when a variant is defined. */
type UserMenuLook = Pick<PopoverMenuProps, "triggerStyle">;

const createUserMenu = (look: UserMenuLook): Component<UserMenuProps> => (props) => {
  const folded = useBarFolded();
  const status = children(() => props.status ?? folded());
  const select = (id: string): void => {
    const theme = themeOfRow(id);
    if (theme) props.theme?.onChange(theme);
    else if (id === USER_MENU_SIGN_IN) props.onSignIn();
    else if (id === USER_MENU_SIGN_OUT) props.onSignOut();
    else props.onSelect?.(id);
  };
  return (
    <RightPopoverMenu
      triggerStyle={look.triggerStyle}
      triggerLabel={userMenuLabel(props.user)}
      trigger={
        <TightClusterRow>
          <SmAvatar
            initials={userInitials(props.user)}
            imageSrc={props.user?.imageSrc}
            alt="User menu"
          />
          <Show when={props.showName && props.user?.name}>
            <TextBody>{props.user?.name}</TextBody>
          </Show>
        </TightClusterRow>
      }
      header={
        <TightStack>
          <TextSublabel>{userMenuHeader(props.user)}</TextSublabel>
          {status()}
        </TightStack>
      }
      footer={props.footer}
      items={userMenuItems(themeLed(props.theme ? themeRows(props.theme.value) : [], props.items ?? []), props.user !== undefined)}
      onSelect={select}
    />
  );
};

export const UserMenu: Component<UserMenuProps> = createUserMenu({});

/** The same menu with the trigger of an app's top bar: as tall as the bell and
 *  the icon buttons beside it. Consumer: TopBarActions (owner, 2026-12-21). */
export const BarUserMenu: Component<UserMenuProps> = createUserMenu({
  triggerStyle: "bar",
});
