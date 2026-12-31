// The theme choice as one line of icon buttons in the account menu (Peter,
// 2026-12-31, roundtuit #764: "a one line split button where they're just
// icons"). Pure.
// Law: themeOfRow(row.id) is the theme of every row that themeRows makes, and
// undefined for any other id.
import { find, map } from "../../fn";
import type { ThemeId } from "../../themes/manifest";
import { STOCK_THEMES, type StockTheme } from "../../themes/stock";
import type { IconName } from "../Icon/Icon";
import type { PopoverMenuItem } from "../PopoverMenu/PopoverMenu";

/** One glyph per stock theme: two are dark, so the mode alone cannot tell them apart. */
const ICONS: Record<(typeof STOCK_THEMES)[number]["id"], IconName> = {
  hud: "hud",
  "m3-light": "light-mode",
  "m3-dark": "dark-mode",
};

/** Namespaced, so a caller's own row ids cannot collide. */
const rowId = (id: ThemeId): string => `sui-user-menu:theme:${id}`;

/** One icon button per stock theme under a Theme heading, the current one marked. */
export const themeRows = (current: ThemeId): PopoverMenuItem[] =>
  map(
    (theme: (typeof STOCK_THEMES)[number]): PopoverMenuItem => ({
      id: rowId(theme.id),
      label: theme.displayName,
      icon: ICONS[theme.id],
      iconOnly: true,
      active: theme.id === current,
      group: "Theme",
    }),
    [...STOCK_THEMES],
  );

/** The theme that a row picks, or undefined for any other row. */
export const themeOfRow = (id: string): ThemeId | undefined =>
  find((theme: StockTheme) => rowId(theme.id) === id, [...STOCK_THEMES])?.id;
