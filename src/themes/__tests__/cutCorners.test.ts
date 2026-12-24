// @vitest-environment node
/**
 * NO THEME INHERITS HUD'S CUT CORNERS.
 *
 * An app may import `hud.css` and load another theme over it (thorcasting does).
 * The baseline then rounds a corner, but a `clip-path` that no rule takes back
 * stays: it slices the round corner and its border (2026-12-23, the confirm
 * dialogs in Material 3). So each frame that a theme cuts is `clip-path: none`
 * in the baseline, or HUD's own token turns the cut on (cutCorner.css). No cut
 * draws a line along itself, as on HUD's table.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { THEMES } from "../manifest";
import { parseRules } from "./_cssRules";

const rulesOf = (id: string) =>
  parseRules(readFileSync(join(__dirname, "..", `${id}.css`), "utf8"));
const cuts = (id: string) =>
  rulesOf(id).filter(
    ({ decls }) => decls["clip-path"] !== undefined && decls["clip-path"] !== "none",
  );
const uncut = new Set(
  rulesOf("_baseline")
    .filter(({ decls }) => decls["clip-path"] === "none")
    .map(({ selector }) => selector),
);

describe("cut corners", () => {
  it.each(Object.keys(THEMES))("%s cuts nothing that the baseline does not take back", (id) => {
    const kept = cuts(id).map(({ selector }) => selector);
    expect(kept.filter((selector) => !uncut.has(selector))).toEqual([]);
  });

  it("only HUD cuts corners", () => {
    expect(Object.keys(THEMES).filter((id) => cuts(id).length > 0)).toEqual(["hud"]);
  });

  // thorcasting imports hud.css and then colorblind.css, so a corner that
  // colorblind.css states at `:root` would round HUD again (2026-12-24).
  it("the colorblind theme leaves the corners of the theme under it alone", () => {
    const stated = (id: string, selector: string) =>
      Object.assign({}, ...rulesOf(id).filter((r) => r.selector === selector).map((r) => r.decls));
    const hud = stated("hud", ":root");
    const squared = Object.keys(hud).filter(
      (token) => /-radius(-sm|-md|-lg)?$|-corner-scale$/.test(token) && /^0(px)?$/.test(hud[token]),
    );
    const differs = squared.filter((token) => {
      const alone = { ...stated("colorblind", ":root"), ...stated("colorblind", ":where(:root)") }[token];
      return alone !== undefined && !/^0(px)?$/.test(alone);
    });
    expect(differs).toContain("--sui-panel-radius");
    expect(differs.filter((token) => token in stated("colorblind", ":root"))).toEqual([]);
  });

  // The panel and card cut (`corner-shape`): the table's two corners and size, and
  // no theme but HUD states one. colorblind.css yields it, as it yields a radius.
  it("only HUD cuts a panel and a card, at the table's corners", () => {
    const root = (id: string) =>
      Object.assign({}, ...rulesOf(id).filter((r) => /:root|^html/.test(r.selector)).map((r) => r.decls));
    const tokens = ["--sui-cut-shape", "--sui-panel-cut", "--sui-tile-cut"];
    expect(tokens.map((token) => root("hud")[token])).toEqual([
      "bevel",
      "var(--sui-clip-md)",
      "var(--sui-clip-sm)",
    ]);
    expect(root("hud")["--sui-clip-md"]).toBe("12px");
    const others = Object.keys(THEMES).filter((id) => id !== "hud");
    expect(others.flatMap((id) => tokens.map((token) => root(id)[token])).filter((v) => v !== "initial")).toEqual([]);
    const loud = rulesOf("colorblind").filter(({ selector }) => selector === ":root");
    expect(loud.filter(({ decls }) => tokens.some((token) => token in decls))).toEqual([]);
  });

  describe("a cut panel or card (internal/style/cutCorner.css)", () => {
    const read = (path: string) => readFileSync(join(__dirname, "../..", path), "utf8");
    const css = read("internal/style/cutCorner.css").replace(/\/\*[\s\S]*?\*\//g, "");
    /** Each corner of a polygon as `x + y` on a 100px box: one number per 45° line. */
    const lines = (value = ""): number[] => {
      const list = value.replace(/var\(--sui-cut-(start|end)\)/g, "12px").match(/polygon\(([\s\S]*)\)/)?.[1] ?? "";
      return list
        .replace(/\)\)*\s*$/, ")")
        .split(",")
        .map((point) => (point.match(/[+-]?\s*\d+/g) ?? []).reduce((sum, n) => sum + Number(n.replace(/\s+/g, "")), 0));
    };
    const rules = parseRules(css);

    it("applies only in a browser with corner-shape, and a theme that cuts", () => {
      expect(css.trim()).toMatch(
        /^@supports \(corner-shape: bevel\) \{\s*@container style\(--sui-cut-shape: bevel\) \{[\s\S]*\}\s*\}$/,
      );
      expect(css.match(/^@/gm)).toHaveLength(1);
      expect(css.match(/^ {2}\S/gm)).toEqual(["  @", "  }"]);
    });

    it("clips no host, so a menu, a glow or a fullscreen box inside it stays whole", () => {
      const clipped = css.match(/[^{}]+\{[^{}]*\bclip-path:[^{}]*\}/g) ?? [];
      expect(clipped).toHaveLength(3);
      expect(clipped.filter((rule) => !/::(before|after) \{/.test(rule))).toEqual([]);
    });

    it("draws the border to the table's two cuts, with no line along the cut", () => {
      const cut = rules.find(({ decls }) => decls["--sui-cut-clip"])?.decls;
      const table = parseRules(read("components/Table/Table.css")).find(
        ({ selector }) => selector === ".hud-table",
      )?.decls["clip-path"];
      // The ends of the two cuts: points 1 and 6 (top left), 3 and 4 (bottom right).
      const cutLines = (value?: string) => [0, 5, 2, 3].map((i) => lines(value)[i]);
      expect(cutLines(table)).toEqual([12, 12, 188, 188]);
      expect(cutLines(cut?.["--sui-cut-clip"])).toEqual([12, 12, 188, 188]);
      const hidden = rules.filter(({ decls }) => decls["border-image-source"]);
      expect(new Set(hidden.map(({ decls }) => decls["border-image-source"]))).toEqual(
        new Set(["linear-gradient(transparent, transparent)"]),
      );
      expect(css).toMatch(/border: inherit;\s*border-image: none;\s*clip-path: var\(--sui-cut-clip\);/);
    });

    it.each([
      "Surface/Surface",
      "GaugeTilesLayout/GaugeTilesLayout",
      "DataDisplay/MetricCard",
      "Placeholder/Placeholder",
      "Panel/Panel",
      "Modal/Modal",
    ])("%s loads it, and states no cut of its own", (file) => {
      expect(read(`components/${file}.tsx`)).toContain("internal/style/cutCorner.css");
      expect(read(`components/${file}.css`)).not.toMatch(/corner-shape|-(panel|tile)-cut\b/);
    });
  });

  // Thorcasting loads colorblind.css over hud.css, and its baseline takes back a
  // `clip-path` that hud.css states. The cut of these frames is a token instead.
  describe("the older cuts of a panel, a modal and its close button", () => {
    const css = readFileSync(join(__dirname, "../../internal/style/cutCorner.css"), "utf8");
    const rules = parseRules(css);

    it.each(["hud", "_baseline"])("%s states no cut and no line for them", (id) => {
      const stated = rulesOf(id).filter(
        ({ selector, decls }) =>
          /^\.sui-(panel|modal)(--corners-(clip|notch)|__close)/.test(selector) &&
          (decls["clip-path"] !== undefined ||
            /::/.test(selector) ||
            Object.values(decls).some((value) => value.includes("gradient"))),
      );
      expect(stated.map(({ selector }) => selector)).toEqual([]);
    });

    it("keeps each size", () => {
      const size = (selector: string) =>
        rules.find((r) => r.selector === selector && r.decls["--sui-cut-start"])?.decls;
      const sizes = {
        ".sui-panel.sui-panel--corners-clip": "var(--sui-clip-sm)",
        ".sui-panel.sui-panel--corners-notch": "var(--sui-clip-md)",
        ".sui-modal.sui-modal--corners-clip": "var(--sui-clip-lg)",
        ".sui-modal.sui-modal--corners-notch": "var(--sui-clip-xl)",
        ".sui-modal .sui-modal__close": "4px",
      };
      Object.entries(sizes).forEach(([selector, value]) => {
        expect(size(selector)?.["--sui-cut-start"], selector).toBe(value);
        expect(size(selector)?.["--sui-cut-end"], selector).toBe(value);
      });
    });
  });
});
