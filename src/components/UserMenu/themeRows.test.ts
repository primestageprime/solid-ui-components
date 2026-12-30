import { describe, expect, it } from "vitest";
import { STOCK_THEMES } from "../../themes/stock";
import { themeOfRow, themeRows } from "./themeRows";

describe("themeRows", () => {
  it("draws one row per stock theme under Theme, with its mode's icon", () => {
    expect(themeRows("hud").map((r) => [r.label, r.icon, r.group])).toEqual([
      ["HUD", "dark-mode", "Theme"],
      ["Material 3", "light-mode", "Theme"],
      ["Material 3 (dark)", "dark-mode", "Theme"],
    ]);
  });

  it.each(STOCK_THEMES)("marks only $id when it is current", ({ id }) => {
    const chosen = themeRows(id).filter((r) => r.active);
    expect(chosen.map((r) => themeOfRow(r.id))).toEqual([id]);
  });

  it("marks no row when the current theme is not a stock one", () => {
    expect(themeRows("colorblind").some((r) => r.active)).toBe(false);
  });

  it("reads each row back to its theme, and no other id", () => {
    expect(themeRows("hud").map((r) => themeOfRow(r.id))).toEqual(
      STOCK_THEMES.map((t) => t.id),
    );
    // A caller's own row may be called after a theme.
    expect(themeOfRow("hud")).toBeUndefined();
    expect(themeOfRow("settings")).toBeUndefined();
  });
});
