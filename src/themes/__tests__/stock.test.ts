import { describe, expect, it } from "vitest";
import { map } from "../../fn";
import { THEMES } from "../manifest";
import { STOCK_THEMES, type StockTheme } from "../stock";

describe("STOCK_THEMES", () => {
  it("is HUD, Material 3 light and Material 3 dark, in that order", () => {
    expect(map((t: StockTheme) => t.id, [...STOCK_THEMES])).toEqual([
      "hud",
      "m3-light",
      "m3-dark",
    ]);
  });

  it("says what the manifest says of each theme", () => {
    for (const { id, displayName, mode } of STOCK_THEMES) {
      expect({ displayName, mode }).toEqual({
        displayName: THEMES[id].displayName,
        mode: THEMES[id].mode,
      });
    }
  });
});
