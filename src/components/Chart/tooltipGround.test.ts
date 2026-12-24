import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The hover box covers bars, marks and axis labels. Its ground is
// `--sui-bg-primary`, so that token must be an opaque colour in every theme.
const read = (path: string): string =>
  readFileSync(join(process.cwd(), "src", path), "utf-8");
const THEMES = readdirSync(join(process.cwd(), "src/themes")).filter((f) =>
  f.endsWith(".css"),
);

describe("the hover box's ground", () => {
  it("is the primary background", () => {
    const rule =
      /\.sui-chart__tooltip \{[^}]*\}/.exec(
        read("components/Chart/Chart.css"),
      )?.[0] ?? "";
    expect(rule).toMatch(/background: var\(--sui-bg-primary\);/);
  });
  it("is opaque in every theme", () => {
    const grounds = THEMES.flatMap((f) => {
      const css = read(`themes/${f}`);
      const tokenOf = (name: string): string | undefined =>
        new RegExp(`${name}:\\s*([^;]+);`).exec(css)?.[1]?.trim();
      const value = tokenOf("--sui-bg-primary");
      const inner = /^var\((--[\w-]+)\)$/.exec(value ?? "")?.[1];
      return value === undefined
        ? []
        : [[f, inner ? tokenOf(inner) : value] as const];
    });
    expect(grounds.length).toBeGreaterThan(3);
    grounds.forEach(([theme, value]) => {
      expect(value, theme).toMatch(/^#[0-9a-f]{6}$/i);
    });
  });
});
