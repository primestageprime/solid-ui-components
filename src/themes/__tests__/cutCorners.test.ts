// @vitest-environment node
/**
 * NO THEME INHERITS HUD'S CUT CORNERS.
 *
 * An app may import `hud.css` and load another theme over it (thorcasting does).
 * The baseline then rounds a corner, but a `clip-path` that no rule takes back
 * stays: it slices the round corner and its border (2026-12-23, the confirm
 * dialogs in Material 3). So each frame that a theme cuts is `clip-path: none`
 * in the baseline, and each bordered frame that HUD cuts draws its cut edge.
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
      "var(--sui-clip-md) 0",
      "var(--sui-clip-sm) 0",
    ]);
    expect(root("hud")["--sui-clip-md"]).toBe("12px");
    const others = Object.keys(THEMES).filter((id) => id !== "hud");
    expect(others.flatMap((id) => tokens.map((token) => root(id)[token])).filter((v) => v !== "initial")).toEqual([]);
    const loud = rulesOf("colorblind").filter(({ selector }) => selector === ":root");
    expect(loud.filter(({ decls }) => tokens.some((token) => token in decls))).toEqual([]);
  });

  // A browser with no `corner-shape` (Firefox, 2026-12) would draw the cut's
  // radius round, so each use of a cut stands inside `@supports`.
  it("a browser without corner-shape keeps the square corner", () => {
    const files = ["Surface/Surface", "GaugeTilesLayout/GaugeTilesLayout", "DataDisplay/MetricCard", "Placeholder/Placeholder"];
    const uses = files.map((file) => {
      const css = readFileSync(join(__dirname, "../../components", `${file}.css`), "utf8");
      const outside = css.replace(/@supports \(corner-shape: bevel\) \{[\s\S]*?\n\}/g, "");
      return [/-cut\b/.test(css), /-cut\b/.test(outside)];
    });
    expect(uses).toEqual(files.map(() => [true, false]));
  });

  it("HUD draws the border along each cut of a panel and a modal", () => {
    const drawn = new Set(
      rulesOf("hud")
        .filter(({ decls }) => decls["background-image"]?.includes("--sui-cut-line"))
        .map(({ selector }) => selector),
    );
    const frames = cuts("hud")
      .map(({ selector }) => selector)
      .filter((selector) => /^\.sui-(panel|modal)--corners-/.test(selector));
    expect(frames).toHaveLength(4);
    expect(frames.filter((selector) => !drawn.has(`${selector}::after`))).toEqual([]);
    // The close button draws its own, in its background.
    const close = rulesOf("hud").find(({ selector }) => selector === ".sui-modal__close");
    expect(close?.decls.background).toContain("--sui-cut-line");
    // And the baseline takes that line back too.
    const bare = rulesOf("_baseline")
      .filter(({ decls }) => decls.content === "none")
      .map(({ selector }) => selector);
    expect([...drawn].filter((selector) => !bare.includes(selector))).toEqual([]);
  });
});
