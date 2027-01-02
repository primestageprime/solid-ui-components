// The three themes that every app offers, without their CSS, so that a menu can
// name them and not bundle every stylesheet. `__tests__/stock.test.ts` holds each
// entry to its `THEMES` entry.
import type { ThemeEntry, ThemeId } from "./manifest";

/** A theme as a menu names it. */
export type StockTheme = Pick<ThemeEntry, "displayName" | "mode"> & {
  readonly id: ThemeId;
};

/** The stock themes, in menu order (Peter, 2026-12-30, roundtuit #764). */
export const STOCK_THEMES = [
  { id: "hud", displayName: "HUD", mode: "dark" },
  { id: "m3-light", displayName: "Material 3", mode: "light" },
  { id: "m3-dark", displayName: "Material 3 (dark)", mode: "dark" },
] as const satisfies readonly StockTheme[];
