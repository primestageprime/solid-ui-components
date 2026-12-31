// @vitest-environment node
// The swimlane charts on a light page (roundtuit #730). Their own colours were
// drawn for a dark page: near-white text and hairlines, and black boxes. A
// light theme sets the `--sui-swimlane-*` tokens; a dark theme sets none, so it
// keeps the fallback at each use site.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { THEMES } from "../manifest";
import {
  contrastRatio,
  over,
  parseColor,
  parseTokens,
  type RGB,
  type Tokens,
} from "./_contrastMath";

const themeDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path: string) => readFileSync(resolve(themeDir, path), "utf8");
const LANE = "../components/AnimatedSwimlaneChart/SwimlaneAnimatedLane";
const css = [
  read(`${LANE}.css`),
  read("../components/SwimlaneChart/SwimlaneChart.css"),
]
  .join("\n")
  .replace(/\/\*[\s\S]*?\*\//g, "");

/** The value of `prop` in the rule whose selector is exactly `selector`. */
const declared = (selector: string, prop: string): string => {
  const rule = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(
    (m) => m[1]?.trim() === selector,
  );
  const decl = rule?.[2]
    ?.split(";")
    .map((d) => d.trim())
    .find((d) => d.startsWith(`${prop}:`));
  if (!decl) throw new Error(`${selector} has no ${prop}`);
  return decl
    .slice(prop.length + 1)
    .trim()
    .replace(/^1px solid /, "");
};

const paint = (value: string, under: RGB, tokens: Tokens): RGB => {
  const color = parseColor(value, tokens);
  if (!color) throw new Error(`cannot resolve ${value}`);
  return over(color, under);
};

const themesOf = (mode: "dark" | "light") =>
  Object.values(THEMES).filter((t) => t.mode === mode);

const CARD = [".sui-asc__card", "background"] as const;
const PARENT = [".sui-asc__card[data-parent]", "background"] as const;
const POPOVER = [".sui-asc__popover", "background"] as const;
const LOZENGE = [".sui-asc__lozenge", "fill"] as const;
const BADGE = [".sui-swimlane__boundary-badge", "fill"] as const;

const TEXT = [
  [".sui-asc__card-title", "color", CARD],
  [".sui-asc__card-title", "color", PARENT],
  [".sui-asc__card-subtitle", "color", CARD],
  [".sui-asc__card-subtitle", "color", PARENT],
  [".sui-asc__card-claimed", "color", CARD],
  [".sui-asc__card-claimed", "color", PARENT],
  [".sui-asc__card-estimate", "color", CARD],
  [".sui-asc__card-estimate", "color", PARENT],
  [".sui-asc__card-status", "color", PARENT],
  [".sui-asc__card-actual", "color", PARENT],
  [".sui-asc__popover", "color", POPOVER],
  [".sui-asc__popover-status", "color", POPOVER],
  [".sui-asc__popover-subtitle", "color", POPOVER],
  [".sui-asc__lozenge-count", "fill", LOZENGE],
  [".sui-swimlane__boundary-badge-text", "fill", BADGE],
] as const;

const LINES = [
  [".sui-asc__lane-bg", "stroke"],
  [".sui-asc__lozenge", "stroke"],
  ['.sui-asc__morph[data-status="TODO"]', "stroke"],
  ['.sui-asc__card[data-status="TODO"]', "border-color"],
  [".sui-asc__popover", "border"],
] as const;

describe.each(themesOf("light"))("$id: the swimlane charts read", (theme) => {
  const tokens = parseTokens(theme.css);
  const page = paint("var(--sui-bg-primary)", [255, 255, 255], tokens);

  it.each(TEXT)("%s (%s) on %j clears 4.5:1", (selector, prop, box) => {
    const under = paint(declared(box[0], box[1]), page, tokens);
    const ink = paint(declared(selector, prop), under, tokens);
    expect(contrastRatio(ink, under)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(LINES)("%s (%s) clears 3:1 on the page", (selector, prop) => {
    const ink = paint(declared(selector, prop), page, tokens);
    expect(contrastRatio(ink, page)).toBeGreaterThanOrEqual(3);
  });

  it("the arrow to a hidden card uses the idle line's colour", () => {
    expect(read(`${LANE}.tsx`)).toContain(
      `const greyStroke = "${declared('.sui-asc__card[data-status="TODO"]', "border-color")}"`,
    );
  });
});

describe.each(themesOf("dark"))("$id: a dark theme", (theme) => {
  it("sets no swimlane token, so each part keeps its own colour", () => {
    expect(theme.css).not.toMatch(/--sui-swimlane-/);
  });
});
