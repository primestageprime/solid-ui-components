// The theme choice as rows of the account menu. Pure.
// Law: themeOfRow(row.id) is the theme of every row that themeRows makes, and
// undefined for any other id.
import { find, map } from "../../fn";
import type { ThemeId } from "../../themes/manifest";
import { STOCK_THEMES, type StockTheme } from "../../themes/stock";
import type { PopoverMenuItem } from "../PopoverMenu/PopoverMenu";

/** Namespaced, so a caller's own row ids cannot collide. */
const rowId = (id: ThemeId): string => `sui-user-menu:theme:${id}`;

/** One row per stock theme under a Theme heading, the current one marked. */
export const themeRows = (current: ThemeId): PopoverMenuItem[] =>
  map(
    (theme: StockTheme): PopoverMenuItem => ({
      id: rowId(theme.id),
      label: theme.displayName,
      icon: theme.mode === "light" ? "light-mode" : "dark-mode",
      active: theme.id === current,
      group: "Theme",
    }),
    [...STOCK_THEMES],
  );

/** The theme that a row picks, or undefined for any other row. */
export const themeOfRow = (id: string): ThemeId | undefined =>
  find((theme: StockTheme) => rowId(theme.id) === id, [...STOCK_THEMES])?.id;
