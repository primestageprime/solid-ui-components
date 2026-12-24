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
