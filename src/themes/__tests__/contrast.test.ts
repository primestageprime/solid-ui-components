// @vitest-environment node
import { describe, it, expect } from "vitest";
import { THEMES } from "../manifest";
import { type RGB, type RGBA, contrastRatio, over, parseColor, parseTokens } from "./_contrastMath";
import { parseRules } from "./_cssRules";

// ============================================================================
// WCAG contrast contract test
// ============================================================================
// Colour math lives in `_contrastMath.ts`, shared with
// `buttonHoverContrast.test.ts`. Verifies every theme's text/mark tokens
// clear the thresholds below when composited over the surfaces apps actually
// render them on. This is the token policy agreed for the WCAG retune:
//
//  - --sui-accent is a FILL color (buttons, dots, glows) and is intentionally
//    NOT required to pass as text — it is excluded from this contract.
//  - --sui-accent-dim is the text-safe accent and must clear 4.5:1 on both
//    bg-primary and bg-secondary.
//  - --sui-text-muted / --sui-text-secondary are read as captions/labels and
//    must clear 4.5:1 on the surfaces they appear on.
//  - --sui-danger / --sui-warning / --sui-success are rendered as text
//    (status words, values) and must clear 4.5:1 on bg-primary.
//  - --sui-highlight (the "notable value" tone) is rendered as text and must
//    clear 4.5:1 on bg-primary, same as the other Tone-vocabulary colors.
//  - --status-full/partial/sparse/missing are heatmap-cell text and must
//    clear 4.5:1 on bg-secondary.
//  - --sui-chart-tick-color (axis ticks/labels) must clear 4.5:1 on
//    bg-secondary.
//  - --sui-series-1..8 are marks (not text) and only need 3:1 on
//    bg-elevated — this test asserts the existing values keep passing; it
//    does not authorize changing them.
//  - --sui-border only needs a 1.3:1 visibility nudge on bg-primary.
//  - --sui-client-1..8 (ClientTag slot colours) ARE text: the tag's label is
//    set in the slot colour, so each must clear 4.5:1 on bg-primary and
//    bg-secondary, and (second describe below) on its own 15% wash, which is
//    what the tag draws behind the label.
// ============================================================================

interface Pair {
  fg: string;
  bg: string;
  min: number;
  role: string;
}

const CLIENT_SLOTS = [1, 2, 3, 4, 5, 6, 7, 8];
/** ClientTag's wash: the slot colour at this alpha behind its own label. */
const CLIENT_WASH_ALPHA = 0.15;

// Token policy: [fg token, bg token, minimum ratio, role]. --sui-accent is
// deliberately absent — it is a fill color, not required to pass as text.
const PAIRS: Pair[] = [
  // The heading tier (diddit #4687). Optional: a theme that omits it renders headings in --sui-text-primary.
  { fg: "--sui-text-heading", bg: "--sui-bg-primary", min: 4.5, role: "headings" },
  { fg: "--sui-text-heading", bg: "--sui-bg-secondary", min: 4.5, role: "panel headings" },
  { fg: "--sui-text-primary", bg: "--sui-bg-primary", min: 4.5, role: "body text" },
  { fg: "--sui-text-primary", bg: "--sui-bg-secondary", min: 4.5, role: "panel body text" },
  { fg: "--sui-text-secondary", bg: "--sui-bg-primary", min: 4.5, role: "labels" },
  { fg: "--sui-text-secondary", bg: "--sui-bg-secondary", min: 4.5, role: "panel labels" },
  { fg: "--sui-text-secondary", bg: "--sui-bg-elevated", min: 4.5, role: "modal labels" },
  { fg: "--sui-text-muted", bg: "--sui-bg-primary", min: 4.5, role: "captions" },
  { fg: "--sui-text-muted", bg: "--sui-bg-secondary", min: 4.5, role: "panel captions" },
  { fg: "--sui-accent-dim", bg: "--sui-bg-primary", min: 4.5, role: "text-safe accent" },
  { fg: "--sui-accent-dim", bg: "--sui-bg-secondary", min: 4.5, role: "text-safe accent (panel)" },
  { fg: "--sui-danger", bg: "--sui-bg-primary", min: 4.5, role: "danger text" },
  { fg: "--sui-warning", bg: "--sui-bg-primary", min: 4.5, role: "warning text" },
  { fg: "--sui-success", bg: "--sui-bg-primary", min: 4.5, role: "success text" },
  { fg: "--sui-highlight", bg: "--sui-bg-primary", min: 4.5, role: "highlight text" },
  { fg: "--status-full", bg: "--sui-bg-secondary", min: 4.5, role: "status FULL text" },
  { fg: "--status-partial", bg: "--sui-bg-secondary", min: 4.5, role: "status partial text" },
  { fg: "--status-sparse", bg: "--sui-bg-secondary", min: 4.5, role: "status sparse text" },
  { fg: "--status-missing", bg: "--sui-bg-secondary", min: 4.5, role: "status missing text" },
  { fg: "--sui-chart-tick-color", bg: "--sui-bg-secondary", min: 4.5, role: "chart ticks" },
  { fg: "--sui-border", bg: "--sui-bg-primary", min: 1.3, role: "hairline visible" },
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({
    fg: `--sui-series-${i}`,
    bg: "--sui-bg-elevated",
    min: 3.0,
    role: `series-${i} mark`,
  })),
  ...CLIENT_SLOTS.map((i) => ({
    fg: `--sui-client-${i}`,
    bg: "--sui-bg-primary",
    min: 4.5,
    role: `client slot ${i} text`,
  })),
  ...CLIENT_SLOTS.map((i) => ({
    fg: `--sui-client-${i}`,
    bg: "--sui-bg-secondary",
    min: 4.5,
    role: `client slot ${i} text (panel)`,
  })),
];

describe.each(Object.values(THEMES))("WCAG contrast: $id", (theme) => {
  const tokens = parseTokens(theme.css);
  const pageBg = parseColor(tokens["--sui-bg-primary"], tokens)?.slice(0, 3) as
    | [number, number, number]
    | undefined;

  it("has a resolvable --sui-bg-primary", () => {
    expect(pageBg).toBeDefined();
  });

  it.each(PAIRS)("$role: $fg on $bg >= $min:1", ({ fg, bg, min, role }) => {
    if (!pageBg) throw new Error(`${theme.id}: --sui-bg-primary did not resolve`);

    const fgRaw = parseColor(tokens[fg], tokens);
    const bgRaw = parseColor(tokens[bg], tokens);

    // Not every theme declares every optional token (e.g. a theme may omit a
    // token this contract doesn't require); skip pairs that don't resolve
    // rather than false-failing on an unrelated missing token.
    if (!fgRaw || !bgRaw) return;

    const bgRgb = over(bgRaw, pageBg);
    const fgRgb = over(fgRaw, bgRgb);
    const ratio = contrastRatio(fgRgb, bgRgb);

    expect(
      ratio,
      `${theme.id}: ${fg} on ${bg} (${role}) = ${ratio.toFixed(2)}:1, needs >= ${min}:1 ` +
        `[${tokens[fg]}]`,
    ).toBeGreaterThanOrEqual(min);
  });
});

// ClientTag draws its label in the slot colour over a 15% wash of that same
// colour. The wash lifts the surface towards the text, so AA on the bare
// surface is not enough: every slot must also clear 4.5:1 on its own wash,
// over both surfaces the tag sits on. Every theme must declare all 8 slots.
describe.each(Object.values(THEMES))("ClientTag wash contrast: $id", (theme) => {
  const tokens = parseTokens(theme.css);
  const pageBg = parseColor(tokens["--sui-bg-primary"], tokens)?.slice(0, 3) as
    | [number, number, number]
    | undefined;

  it.each(CLIENT_SLOTS)("declares --sui-client-%i", (i) => {
    expect(parseColor(tokens[`--sui-client-${i}`], tokens)).not.toBeNull();
  });

  const cases = CLIENT_SLOTS.flatMap((i) =>
    ["--sui-bg-primary", "--sui-bg-secondary"].map((bg) => ({ i, bg })),
  );
  it.each(cases)("slot $i on its wash over $bg >= 4.5:1", ({ i, bg }) => {
    if (!pageBg) throw new Error(`${theme.id}: --sui-bg-primary did not resolve`);
    const fgRaw = parseColor(tokens[`--sui-client-${i}`], tokens);
    const bgRaw = parseColor(tokens[bg], tokens);
    if (!fgRaw || !bgRaw) throw new Error(`${theme.id}: slot ${i} or ${bg} did not resolve`);
    const surface = over(bgRaw, pageBg);
    const fgRgb = over(fgRaw, surface);
    const wash = over([fgRgb[0], fgRgb[1], fgRgb[2], CLIENT_WASH_ALPHA], surface);
    const ratio = contrastRatio(fgRgb, wash);
    expect(
      ratio,
      `${theme.id}: --sui-client-${i} on its wash over ${bg} = ${ratio.toFixed(2)}:1`,
    ).toBeGreaterThanOrEqual(4.5);
  });
});

// ============================================================================
// Colour opt-in overlay (diddit #4675). Monochrome is the default: the :root
// values of --sui-series-1..8 and --sui-client-1..8 are lightness ramps of the
// theme's foreground hue (hud: cyan, diddit #4681), and the two describes
// above check them (parseTokens keeps the first declaration).
// The hues live in a `[data-sui-color="on"]` block and must keep clearing the
// same thresholds, so overlay that block on the root tokens and check again.
// ============================================================================
const COLOR_SELECTOR = '[data-sui-color="on"]';

function colorOverlay(css: string): Record<string, string> {
  const base = parseTokens(css);
  const overlay: Record<string, string> = { ...base };
  for (const rule of parseRules(css)) {
    if (rule.selector === COLOR_SELECTOR || rule.selector.endsWith(` ${COLOR_SELECTOR}`)) {
      Object.assign(overlay, rule.decls);
    }
  }
  return overlay;
}

const CATEGORICAL_PAIRS = PAIRS.filter((p) => /--sui-(series|client)-/.test(p.fg));

/** Themes whose foreground is one saturated hue; see "one hue at rest" at the end of this file (diddit #4681). */
const ONE_HUE: Record<string, number> = { hud: 190, planning: 187 };

describe.each(Object.values(THEMES))("colour opt-in hues: $id", (theme) => {
  const rest = parseTokens(theme.css);
  const tokens = colorOverlay(theme.css);
  const pageBg = parseColor(tokens["--sui-bg-primary"], tokens)?.slice(0, 3) as
    | [number, number, number]
    | undefined;

  it("declares every categorical slot under the colour attribute", () => {
    const rules = parseRules(theme.css).filter((r) => r.selector === COLOR_SELECTOR);
    expect(rules.length).toBeGreaterThan(0);
    const decls = Object.assign({}, ...rules.map((r) => r.decls));
    for (const i of CLIENT_SLOTS) {
      expect(decls[`--sui-series-${i}`], `--sui-series-${i}`).toBeDefined();
      expect(decls[`--sui-client-${i}`], `--sui-client-${i}`).toBeDefined();
    }
  });

  // A theme in ONE_HUE (below) rests in its foreground hue instead, and the
  // "one hue at rest" describe checks those slots by hue (diddit #4681).
  it.skipIf(theme.id in ONE_HUE)("rests grey: every slot is a low-chroma grey at :root (tinted in the theme key is fine)", () => {
    for (const i of CLIENT_SLOTS) {
      for (const kind of ["series", "client"]) {
        const c = parseColor(rest[`--sui-${kind}-${i}`], rest);
        expect(c, `--sui-${kind}-${i}`).not.toBeNull();
        const [r, g, b] = c as number[];
        expect(Math.max(r, g, b) - Math.min(r, g, b), `--sui-${kind}-${i} chroma`).toBeLessThanOrEqual(40);
      }
    }
  });

  it.each(CATEGORICAL_PAIRS)("coloured $role: $fg on $bg >= $min:1", ({ fg, bg, min, role }) => {
    if (!pageBg) throw new Error(`${theme.id}: --sui-bg-primary did not resolve`);
    const fgRaw = parseColor(tokens[fg], tokens);
    const bgRaw = parseColor(tokens[bg], tokens);
    if (!fgRaw || !bgRaw) return;
    const bgRgb = over(bgRaw, pageBg);
    const fgRgb = over(fgRaw, bgRgb);
    const ratio = contrastRatio(fgRgb, bgRgb);
    expect(ratio, `${theme.id} coloured: ${fg} on ${bg} (${role}) = ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(min);
  });

  it.each(CLIENT_SLOTS)("coloured --sui-client-%i clears 4.5:1 on its own wash", (i) => {
    if (!pageBg) throw new Error(`${theme.id}: --sui-bg-primary did not resolve`);
    const fgRaw = parseColor(tokens[`--sui-client-${i}`], tokens);
    expect(fgRaw).not.toBeNull();
    for (const bg of ["--sui-bg-primary", "--sui-bg-secondary"]) {
      const surface = over(parseColor(tokens[bg], tokens) as RGBA, pageBg);
      const fgRgb = over(fgRaw as RGBA, surface);
      const wash = over([fgRgb[0], fgRgb[1], fgRgb[2], CLIENT_WASH_ALPHA], surface);
      expect(contrastRatio(fgRgb, wash), `${theme.id} coloured --sui-client-${i} on wash over ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

// ============================================================================
// One hue at rest (diddit #4681). Peter: "The monochromatic guidance should
// have resulted in the cyan foreground that is the default instead of white."
// A theme whose foreground is a saturated hue (hud: cyan, hsl 190) rests every
// text token, the chart tick colour and both categorical ramps as shades of
// that one hue: same hue within a narrow band, any lightness. Themes with a
// near-neutral foreground are not listed; their ramps are tints of that
// neutral and the hue of a near-grey is not meaningful.
// ============================================================================
const HUE_BAND = 6;

function hueOf([r, g, b]: RGB): number | null {
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  if (mx - mn < 8) return null;
  let h: number;
  if (mx === r) h = (g - b) / (mx - mn);
  else if (mx === g) h = 2 + (b - r) / (mx - mn);
  else h = 4 + (r - g) / (mx - mn);
  return (h * 60 + 360) % 360;
}

const ONE_HUE_TOKENS = [
  "--sui-text-heading",
  "--sui-text-primary",
  "--sui-text-secondary",
  "--sui-text-muted",
  "--sui-chart-tick-color",
  ...CLIENT_SLOTS.map((i) => `--sui-series-${i}`),
  ...CLIENT_SLOTS.map((i) => `--sui-client-${i}`),
];

describe.each(Object.values(THEMES).filter((t) => t.id in ONE_HUE))("one hue at rest: $id", (theme) => {
  const tokens = parseTokens(theme.css);
  const hue = ONE_HUE[theme.id];
  it.each(ONE_HUE_TOKENS)("%s is a shade of the foreground hue", (token) => {
    const rgba = parseColor(tokens[token], tokens);
    expect(rgba, token).not.toBeNull();
    const h = hueOf([rgba![0], rgba![1], rgba![2]]);
    expect(h, `${token} = ${tokens[token]} has no hue (grey or white)`).not.toBeNull();
    const dist = Math.min(Math.abs(h! - hue), 360 - Math.abs(h! - hue));
    expect(dist, `${token} = ${tokens[token]} hue ${h!.toFixed(1)} vs ${hue}`).toBeLessThanOrEqual(HUE_BAND);
  });
});
