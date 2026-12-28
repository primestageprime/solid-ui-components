// @vitest-environment node
/**
 * A component stylesheet must not read a `--sui-*` name that nothing defines.
 *
 * Such a name always falls to its fallback, which is one fixed colour for every
 * theme. `--sui-bg-base, #111` put near-black text on dark purple, and
 * near-black boxes under dark text (2026-12-21).
 *
 * OPTIONAL holds names that a theme, an app or a component's inline style may
 * set. TO_FIX holds the wrong names left in the library. A new name fails, and
 * so does a listed one that no stylesheet reads any more.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(__dirname, "../..");
const read = (f: string) => readFileSync(join(SRC, f), "utf8");
const files = (readdirSync(SRC, { recursive: true }) as string[]).filter(
  (f) => !f.includes("__tests__") && !/\.test\./.test(f),
);
const css = (f: string) => read(f).replace(/\/\*[\s\S]*?\*\//g, "");
const names = (text: string, re: RegExp) =>
  [...text.matchAll(re)].map((m) => m[1]);

const defined = new Set([
  ...files
    .filter((f) => f.endsWith(".css"))
    .flatMap((f) => names(css(f), /(--sui-[\w-]+)\s*:/g)),
  // Set from code: `"--sui-x": value`, `["--sui-x"]: value`, setProperty("--sui-x", …)
  ...files
    .filter((f) => /\.tsx?$/.test(f))
    .flatMap((f) => names(read(f), /["'`](--sui-[\w-]+)["'`]\s*[\]:,]/g)),
]);

const unknown = [
  ...new Set(
    files
      .filter((f) => f.startsWith("components") && f.endsWith(".css"))
      .flatMap((f) => names(css(f), /var\(\s*(--sui-[\w-]+)/g))
      .filter((name) => !defined.has(name)),
  ),
].sort();

const OPTIONAL: readonly string[] = [
  "--sui-accent-fill",
  "--sui-accent-fill-hover",
  "--sui-badge-radius",
  "--sui-card-bg",
  "--sui-card-line",
  "--sui-card-pad",
  "--sui-card-radius",
  "--sui-cashflow-cell-negative-bg",
  "--sui-cashflow-cell-neutral-bg",
  "--sui-cashflow-cell-positive-bg",
  "--sui-cashflow-marker",
  "--sui-chart-faint-line",
  "--sui-chart-surface",
  "--sui-chart-title-color",
  "--sui-field-radius",
  "--sui-grouped-indent",
  "--sui-hatched-bar-h",
  "--sui-item-edge",
  "--sui-item-glow",
  "--sui-item-line",
  "--sui-item-radius",
  "--sui-on-success",
  "--sui-row-indent",
  "--sui-selected-bg",
  "--sui-selected-line",
  "--sui-small-chip-radius",
  "--sui-small-control-height",
  "--sui-small-frame-radius",
  "--sui-table-line",
  "--sui-trend-down",
  "--sui-trend-flat",
  "--sui-trend-up",
  "--sui-value-empty-font-style",
];

const TO_FIX: readonly string[] = [
  "--sui-bg",
  "--sui-bg-base",
  "--sui-bg-hover",
  "--sui-border-strong",
  "--sui-border-subtle",
  "--sui-color-accent",
  "--sui-color-on-accent",
  "--sui-info",
  "--sui-mono",
  "--sui-space-md",
  "--sui-text",
];

describe("component stylesheets read only defined tokens", () => {
  it("no new undefined --sui-* name", () => {
    expect(unknown).toEqual([...OPTIONAL, ...TO_FIX].sort());
  });
});
