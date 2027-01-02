import { describe, expect, it } from "vitest";
import { extrasFit } from "./barRoom";

const EXTRAS = 80;
const TABS = 500;
const fits = (navPx: number, shown: boolean) =>
  extrasFit({ navPx, tabsPx: TABS, extrasPx: EXTRAS, shown });

describe("extrasFit", () => {
  it("shows the extra buttons only while every tab has its room too", () => {
    expect(fits(580, false)).toBe(true);
    expect(fits(579, false)).toBe(false);
  });

  it("gives the same answer before and after the buttons move", () => {
    // Hidden buttons give their width to the nav.
    for (const navPx of [300, 499, 500, 501, 900]) {
      expect(fits(navPx, true)).toBe(fits(navPx + EXTRAS, false));
    }
  });
});
