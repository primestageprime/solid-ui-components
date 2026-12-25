// @vitest-environment node
// The colours of MonthlyProfitLossChart and of a list of categories, in each
// theme. A dark theme draws the design's own colours; a light one takes the
// theme's series colours and draws the quiet marks at full strength.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { THEMES } from "../manifest";

const themeDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
/** The tokens a theme's file declares; the last one wins. */
const tokensOf = (id: string): Record<string, string> => {
  const css = readFileSync(resolve(themeDir, `${id}.css`), "utf8").replace(
    /\/\*[\s\S]*?\*\//g,
    "",
  );
  return Object.fromEntries(
    [...css.matchAll(/(--sui-[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [
      m[1],
      m[2]?.trim(),
    ]),
  );
};
const idsOf = (mode: "dark" | "light"): readonly string[] =>
  Object.values(THEMES)
    .filter((t) => t.mode === mode)
    .map((t) => t.id);

describe.each(
  idsOf("dark"),
)("%s, a dark theme, draws the design's colours", (id) => {
  const t = tokensOf(id);
  it("every category is the design's", () => {
    expect([1, 2, 3, 4, 5, 6].map((n) => t[`--sui-category-${n}`])).toEqual([
      "#4ea3e8",
      "#d27ef2",
      "#f2d35a",
      "#5fd0c5",
      "#f29a4e",
      "#b8c2d6",
    ]);
  });
  it("grey, forest green and coral are the design's, and so is the loss hatch", () => {
    expect(t).toMatchObject({
      "--sui-pnl-bar": "#3a4456",
      "--sui-pnl-profit": "#2f8f55",
      "--sui-pnl-loss": "#ff8b7b",
      "--sui-pnl-loss-hatch": "rgba(11, 17, 27, 0.45)",
    });
  });
  it("the quiet marks stand back", () => {
    expect(t).toMatchObject({
      "--sui-pnl-chart-label": "var(--sui-text-muted)",
      "--sui-pnl-chart-rule-opacity": "0.6",
      "--sui-pnl-chart-season-opacity": "0.28",
      "--sui-pnl-chart-rest-line-opacity": "0.4",
      "--sui-pnl-chart-rest-label-opacity": "0.8",
    });
  });
});

describe.each(
  idsOf("light"),
)("%s, a light theme, draws the theme's colours", (id) => {
  const t = tokensOf(id);
  it("a category is a series colour", () => {
    for (const n of [1, 2, 3, 4, 5])
      expect(t[`--sui-category-${n}`]).toMatch(/^var\(--sui-series-\d\)$/);
  });
  it("no two categories share a series colour, and none takes Material 3's green (6)", () => {
    const series = [1, 2, 3, 4, 5].map((n) => t[`--sui-category-${n}`]);
    expect(new Set(series).size).toBe(5);
    expect(series).not.toContain("var(--sui-series-6)");
  });
  it("a cash flow chart's green and red are the theme's success and danger colours", () => {
    expect(t).toMatchObject({
      "--sui-cashflow-positive": "var(--sui-success)",
      "--sui-cashflow-negative": "var(--sui-danger)",
    });
  });
  it("profit is the theme's success colour and loss its danger colour, never a numbered series", () => {
    expect(t).toMatchObject({
      "--sui-pnl-profit": "var(--sui-success)",
      "--sui-pnl-loss": "var(--sui-danger)",
    });
  });
  it("rules and labels stand at full strength; a line at rest still steps back from a lit one", () => {
    expect(t).toMatchObject({
      "--sui-pnl-chart-label": "var(--sui-chart-tick-color)",
      "--sui-pnl-chart-rule-opacity": "1",
      "--sui-pnl-chart-season-opacity": "1",
      "--sui-pnl-chart-rest-line-opacity": "0.85",
      "--sui-pnl-chart-rest-label-opacity": "1",
    });
  });
});

describe("the chart's stylesheet", () => {
  it("paints with theme variables every theme declares, and with no colour of its own", () => {
    const folder = resolve(themeDir, "../components/MonthlyProfitLossChart");
    const code = readdirSync(folder)
      .filter((f) => /\.(css|tsx?)$/.test(f) && !/test|sample/.test(f))
      .map((f) => readFileSync(resolve(folder, f), "utf8"))
      .join("\n");
    expect(code).not.toMatch(/#[0-9a-f]{3,8}\b(?![^\n]*\*\/)|rgba?\(/i);
    const named = new Set(
      [...code.matchAll(/var\((--sui-(?:pnl|category)-[\w-]+)/g)].map(
        (m) => m[1] as string,
      ),
    );
    expect(named.size).toBeGreaterThan(8);
    for (const id of Object.keys(THEMES)) {
      const declared = tokensOf(id);
      expect([...named].filter((name) => declared[name] === undefined)).toEqual(
        [],
      );
    }
  });
});
