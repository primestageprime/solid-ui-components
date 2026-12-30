// @vitest-environment node
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { THEMES } from "../manifest";
import { contrastRatio, over, parseColor, parseTokens, type RGB, type RGBA } from "./_contrastMath";
import { parseRules } from "./_cssRules";

// The planning theme against the diddit Planning mockup's own CSS, for pieces
// whose components reach past the tokens (diddit topic 4734).
const css = THEMES.planning.css;
const tokens = parseTokens(css);
const rules = parseRules(css);
const decls = (part: string): Record<string, string> =>
  Object.assign({}, ...rules.filter((r) => r.selector.includes(part)).map((r) => r.decls));
const colour = (value: string): RGBA => parseColor(value, tokens) as RGBA;
const hex = (value: string): string =>
  `#${colour(value).slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
const panel = colour("var(--sui-bg-secondary)").slice(0, 3) as RGB;
const component = (path: string): string =>
  readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../../components", path), "utf8");

describe("planning theme, the mockup's values", () => {
  it("draws a panel's border in the mockup's grey line", () => {
    expect(hex(tokens["--surface-border"])).toBe("#252c33");
  });

  it("draws a plain outlined button as a label in a grey line", () => {
    const resting = rules.find((r) => r.selector === ".sui-btn--outlined");
    expect(hex(resting?.decls.color ?? "")).toBe("#81abb0");
    expect(hex(resting?.decls["border-color"] ?? "")).toBe("#37414b");
  });

  it("keeps a field label at full strength and 4.5:1 on a panel", () => {
    expect(decls(".sui-section-label").opacity).toBe("1");
    expect(contrastRatio(over(colour("var(--sui-text-muted)"), panel), panel)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps the chosen project's count at 4.5:1 on its cyan wash", () => {
    const wash = Number(component("CountFilter/CountFilter.css").match(/--sui-accent\) (\d+)%, transparent/)?.[1]) / 100;
    expect(wash).toBeGreaterThan(0);
    const accent = colour("var(--sui-accent)");
    const ground = over([accent[0], accent[1], accent[2], wash], panel);
    const count = colour(decls('.sui-count-filter [aria-pressed="true"]')["--sui-text-muted"]);
    expect(contrastRatio(over(count, ground), ground)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([".sui-tabs--underline", ".nav-link--active", ".sui-bottom-tab-bar__tab"])(
    "names the chosen tab in the body colour, its line alone cyan: %s",
    (part) => {
      expect(hex(decls(part).color)).toBe("#a3cdd2");
    },
  );
});
