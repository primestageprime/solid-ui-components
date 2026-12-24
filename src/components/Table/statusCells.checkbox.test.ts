// @vitest-environment node
// CheckboxCell's edge, corner and tap area, read from the CSS that ships. jsdom
// loads no theme; the pictures show the result.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (rel: string) => readFileSync(join(__dirname, rel), "utf8");
const css = read("statusCells.css");
const token = (theme: string, name: string): string | undefined =>
  read(`../../themes/${theme}.css`).match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim();
/** Follows `var(--x)` inside one theme file to the colour. */
const colour = (theme: string, name: string): string => {
  const value = token(theme, name) ?? "";
  const next = value.match(/^var\((--[\w-]+)\)$/)?.[1];
  return next ? colour(theme, next) : value;
};
const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const THEMES = ["default", "hud", "colorblind", "m3-light", "m3-dark"];

describe("CheckboxCell's box", () => {
  it("draws the empty box's edge in the muted text tone", () => {
    expect(css).toContain("border: 1.5px solid var(--sui-text-muted)");
  });

  it.each(THEMES)("%s: the edge and the checked fill are at least 3:1 on the page", (theme) => {
    const ground = colour(theme, "--sui-bg-primary");
    expect(contrast(colour(theme, "--sui-text-muted"), ground)).toBeGreaterThanOrEqual(3);
    expect(contrast(colour(theme, "--sui-accent"), ground)).toBeGreaterThanOrEqual(3);
  });

  it.each(THEMES)("%s: the check mark is at least 3:1 on its fill", (theme) => {
    expect(
      contrast(colour(theme, "--sui-bg-deep"), colour(theme, "--sui-accent")),
    ).toBeGreaterThanOrEqual(3);
  });

  it.each(["m3-light", "m3-dark"])("%s rounds the corners, cuts none, and has no glow", (theme) => {
    expect(token(theme, "--sui-table-check-radius")).toBe("var(--sui-radius-xs)");
    expect(token(theme, "--sui-table-check-clip")).toBe("none");
    expect(token(theme, "--sui-table-glow")).toBe("none");
  });

  it("HUD keeps its cut corners: it leaves the cell's own polygon", () => {
    expect(token("hud", "--sui-table-check-clip")).toBe("initial");
    expect(css).toMatch(/clip-path: var\(--sui-table-check-clip, polygon\(/);
  });

  it("gives a finger the 44px tap area, and keeps the mark out of flow", () => {
    expect(css).toMatch(/pointer: coarse[\s\S]*sui-value-checkbox::before[\s\S]*--sui-touch-target/);
    expect(css).toMatch(/:checked \+ \.sui-value-checkbox__indicator::after \{\s*content: "";\s*position: absolute/);
  });
});
