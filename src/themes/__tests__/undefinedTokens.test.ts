// @vitest-environment node
/**
 * A component must not read a colour name that no theme defines, and in a light
 * theme no read may fall to a fixed colour.
 *
 * Such a name always falls to its fallback, which is one fixed colour for every
 * theme. `--sui-bg-base, #111` put near-black text on dark purple (2026-12-21),
 * and `--sui-text, #e6ecf5` put near-white text on a white page (2026-12-30).
 *
 * OPTIONAL holds names that an app or a component's inline style may set. Each
 * falls to a theme's own colour, to a faint wash, or is not a colour. A new
 * name fails, and so does a listed one that is defined or no longer read.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { THEMES } from "../manifest";
import {
  fixedColoursOf,
  namesIn,
  readsOf,
  stripComments,
  type TokenRead,
} from "./_tokenReads";

const SRC = join(__dirname, "../..");
const source = (f: string) =>
  stripComments(readFileSync(join(SRC, f), "utf8"));
const files = (readdirSync(SRC, { recursive: true }) as string[]).filter(
  (f) =>
    /\.(css|tsx?)$/.test(f) && !f.includes("__tests__") && !/\.test\./.test(f),
);
const inTheme = (f: string) => f.startsWith("themes");
const matches = (text: string, re: RegExp) =>
  [...text.matchAll(re)].map((m) => m[1] as string);

const declaredIn = (css: string) => matches(css, /(--[\w-]+)\s*:/g);
/** Set from code: `"--sui-x": value`, `["--sui-x"]: value`, setProperty("--sui-x", …) */
const setIn = (code: string) => matches(code, /["'`](--[\w-]+)["'`]\s*[\]:,]/g);

const BASELINE = declaredIn(source("themes/_baseline.css"));
/** Names that components set for themselves. */
const LOCAL = files
  .filter((f) => !inTheme(f))
  .flatMap((f) => (f.endsWith(".css") ? declaredIn : setIn)(source(f)));
const declaredBy = (id: string) => declaredIn(source(`themes/${id}.css`));
const DEFINED = new Set([
  ...BASELINE,
  ...LOCAL,
  ...Object.keys(THEMES).flatMap(declaredBy),
]);

interface Site {
  readonly file: string;
  readonly read: TokenRead;
}
/** Every read outside the theme files, plus the baseline's own. */
const SITES: readonly Site[] = files
  .filter((f) => !inTheme(f) || f.endsWith("_baseline.css"))
  .flatMap((file) => readsOf(source(file)).map((read) => ({ file, read })));

const OPTIONAL: readonly string[] = [
  "--sui-accent-fill",
  "--sui-accent-fill-hover",
  // An override that COMPONENTS.md offers to apps. Every read of it falls to a
  // theme colour or to transparent.
  "--sui-bg-base",
  "--sui-btn-icon-pressed-color",
  "--sui-btn-icon-pressed-rgb",
  "--sui-burndown-pc",
  "--sui-burndown-pi",
  "--sui-burndown-uc",
  "--sui-burndown-ui",
  "--sui-cashflow-band-negative",
  "--sui-cashflow-band-positive",
  "--sui-cashflow-cell-negative-bg",
  "--sui-cashflow-cell-neutral-bg",
  "--sui-cashflow-cell-positive-bg",
  "--sui-cashflow-hover-dot-fill",
  "--sui-cashflow-hover-dot-stroke",
  "--sui-cashflow-line-stroke",
  "--sui-cashflow-rule-dot-fill",
  "--sui-cashflow-rule-dot-stroke",
  "--sui-cashflow-rule-stroke",
  "--sui-cashflow-series-stroke",
  "--sui-chart-context-line",
  "--sui-chart-faint-line",
  "--sui-chart-surface",
  "--sui-ghost-line-chart-min-height",
  "--sui-ghost-line-chart-series",
  "--sui-grouped-indent",
  "--sui-on-success",
  "--sui-pivot-heat-rgb",
  "--sui-row-indent",
  "--sui-scrub-chart-highlight-fill",
  "--sui-scrub-chart-highlight-opacity",
  "--sui-scrub-chart-window-fill",
  "--sui-small-control-height",
  "--sui-value-empty-font-style",
];

describe("components read only names that a theme defines", () => {
  it("no new undefined name, in a stylesheet or in code", () => {
    const unknown = SITES.flatMap((s) => namesIn(s.read)).filter(
      (name) => /^--(sui|status|chart)-/.test(name) && !DEFINED.has(name),
    );
    expect([...new Set(unknown)].sort()).toEqual([...OPTIONAL].sort());
  });
});

const LIGHT = Object.values(THEMES).filter((t) => t.mode === "light");

describe.each(LIGHT.map((t) => t.id))("%s, a light theme", (id) => {
  const declared = new Set([...BASELINE, ...LOCAL, ...declaredBy(id)]);
  it("no read falls to a colour fixed for a dark page", () => {
    const fixed = SITES.flatMap(({ file, read }) =>
      fixedColoursOf(read, declared).map((c) => `${file}: ${read.name} → ${c}`),
    );
    expect([...new Set(fixed)]).toEqual([]);
  });
});

describe("translucent white", () => {
  it("is only ever a fallback: on a light page it is invisible", () => {
    const WHITE = /rgba?\(\s*255\s*[, ]\s*255\s*[, ]\s*255/;
    /** The text with every `var(…)`, fallback included, taken out. */
    const bare = (text: string): string =>
      text.replace(/var\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g, "");
    expect(files.filter((f) => !inTheme(f) && WHITE.test(bare(source(f))))).toEqual([]);
  });
});

describe("the parser", () => {
  const none = new Set<string>();
  const [nested] = readsOf("color: var(--a, var(--b, #eee)) x");
  it("follows a chain of fallbacks", () => {
    expect(namesIn(nested as TokenRead)).toEqual(["--a", "--b"]);
    expect(fixedColoursOf(nested as TokenRead, none)).toEqual(["#eee"]);
    expect(fixedColoursOf(nested as TokenRead, new Set(["--b"]))).toEqual([]);
  });
  it("looks inside a colour function", () => {
    const [mix] = readsOf("var(--a, color-mix(in srgb, var(--b, #eee), red))");
    expect(fixedColoursOf(mix as TokenRead, none)).toEqual(["#eee"]);
  });
  it("lets a faint wash pass, and no fallback at all", () => {
    const fixed = (css: string) =>
      readsOf(css).flatMap((r) => fixedColoursOf(r, none));
    expect(fixed("var(--a, rgba(255, 255, 255, 0.04))")).toEqual([]);
    expect(fixed("var(--a, rgba(255, 255, 255, 0.55))")).toHaveLength(1);
    expect(fixed("var(--a, rgb(0, 200, 120))")).toHaveLength(1);
    expect(fixed("var(--a)")).toEqual([]);
  });
  it("leaves out comments and names built in code", () => {
    expect(readsOf(stripComments("/* var(--a) */ x // var(--b)"))).toEqual([]);
    // biome-ignore lint/suspicious/noTemplateCurlyInString: source text
    expect(readsOf("`var(--s-${i}, red)`")).toEqual([]);
  });
});
