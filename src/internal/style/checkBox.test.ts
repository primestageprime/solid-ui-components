// @vitest-environment node
// checkBox.css: the edge, corner, ring and tap area that every checkbox shares,
// read from the CSS that ships. jsdom loads no theme; the pictures show the result.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (rel: string) => readFileSync(join(__dirname, rel), "utf8");
const css = read("checkBox.css");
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

describe("a checkbox's box", () => {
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

  it("gives a finger the 44px tap area, and a row that holds it", () => {
    const touch = css.slice(css.indexOf("(pointer: coarse)"));
    expect(touch).toMatch(/\.sui-checkbox__control > \.sui-checkbox__input,\s*:is\(\.sui-value-checkbox, \.hud-table__checkbox\)::before/);
    expect(touch).toMatch(/__cell[\s\S]*:has\([\s\S]*height: var\(--sui-touch-target, 44px\)/);
  });

  it("grows 4px outside a table, so no area covers the next checkbox of a list", () => {
    expect(css).toContain("--grow-top: max(-1 * var(--sui-touch-top, 4px), var(--grow-y))");
    expect(css).toContain("--grow-bottom: max(-1 * var(--sui-touch-bottom, 4px), var(--grow-y))");
    expect(css).toMatch(/__header-cell\):has\([^{]*\{\s*--sui-touch-top: 100vh;\s*--sui-touch-bottom: 100vh;/);
  });

  it("keeps the mark out of flow and drawn at rest, so a check changes no size", () => {
    expect(css).toMatch(/indicator\)::after \{\s*content: "";\s*position: absolute;[\s\S]*?opacity: 0;/);
  });

  it.each([
    "components/Checkbox/Checkbox.tsx",
    "components/Table/statusCells.tsx",
    "components/Table/SelectableTable.tsx",
    "components/DatedChoiceCards/DatedChoiceCardsParts.tsx",
  ])("%s loads it", (path) => {
    expect(read(`../../${path}`)).toContain("internal/style/checkBox.css");
  });

  it("is also the mark of a choice, which has no input", () => {
    expect(css).toMatch(/\.sui-choice-mark,\s*:is\([^)]*\) \{\s*display: block/);
    expect(css).toMatch(/\.sui-choice-mark--filled,\s*input:is/);
    const own = read("../../components/DatedChoiceCards/DatedChoiceCardsParts.css");
    expect(own.match(/\.sui-choice-mark \{[^}]*\}/)?.[0]).not.toMatch(/border|clip-path|background/);
    expect(own).not.toContain("--square");
  });

  it.each([
    "components/Checkbox/Checkbox.css",
    "components/Table/statusCells.css",
    "components/Table/Table.css",
  ])("%s states only sizes for its box, no edge or corner of its own", (path) => {
    const own = read(`../../${path}`).match(/\.(sui-checkbox__box|sui-value-checkbox__indicator|hud-table__checkbox-indicator)[^{]*\{[^}]*\}/g);
    expect(own?.length).toBeGreaterThan(0);
    expect(own?.join("\n")).not.toMatch(/border|clip-path|background|outline/);
  });
});
