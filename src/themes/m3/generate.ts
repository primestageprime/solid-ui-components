// ============================================
// M3 theme generator: one seed record in, one theme stylesheet out
// ============================================
// `generateTheme(spec)` is pure. It builds the M3 scheme for the seed
// (`SchemeTonalSpot`, the scheme Material You uses by default, or
// `SchemeMonochrome` when the record asks for pure greys) and writes:
//
//   1. every M3 colour role as a `--sui-<role>` literal (roles.ts),
//   2. the M3 shape scale,
//   3. the legacy contract (contract.test.ts) stated in roles: a name M3 has
//      a role for is an alias (`--sui-accent: var(--sui-primary)`); a name it
//      has none for (success, warning, series …) is a custom colour, its
//      source harmonized to the seed and its tone fitted until it clears the
//      contrast floor on every surface the contract measures it on.
//
// So the M3 roles are the contract and the old names are a view of it: a
// component may read either, and they cannot disagree.
// ============================================

import {
  Blend,
  Contrast,
  type DynamicScheme,
  Hct,
  SchemeFidelity,
  SchemeMonochrome,
  SchemeNeutral,
  SchemeTonalSpot,
  TonalPalette,
  argbFromHex,
  blueFromArgb,
  greenFromArgb,
  hexFromArgb,
  redFromArgb,
} from "@material/material-color-utilities";
import { every, filter, find, flatMap, join, map, pipe } from "../../fn";
import {
  M3_ROLE_KEYS,
  type M3RoleKey,
  dynamicColorOf,
  roleToken,
} from "./roles";
import { radiusScale } from "./shape";
import type { Hex, M3ThemeSpec } from "./specs";
import { m3Treatment } from "../treatment";

type Argb = number;
type Roles = Readonly<Record<M3RoleKey, Argb>>;

/** One custom property, and an optional comment line above it. */
interface Decl {
  readonly name: string;
  readonly value: string;
}
interface Section {
  readonly title: string;
  readonly note?: string;
  readonly decls: readonly Decl[];
}

// ---------------------------------------------------------------------------
// Colour arithmetic
// ---------------------------------------------------------------------------

const hex = (c: Argb): string => hexFromArgb(c);
const triplet = (c: Argb): string =>
  `${redFromArgb(c)}, ${greenFromArgb(c)}, ${blueFromArgb(c)}`;
const rgba = (c: Argb, alpha: number): string =>
  `rgba(${triplet(c)}, ${alpha})`;

/** WCAG contrast of two colours, through M3's tone (L*) space. */
const ratio = (a: Argb, b: Argb): number =>
  Contrast.ratioOfTones(Hct.fromInt(a).tone, Hct.fromInt(b).tone);

/** `over` at `alpha`, composited onto `under` in sRGB: an M3 state layer. */
const layer = (under: Argb, over: Argb, alpha: number): Argb => {
  const mix = (u: number, o: number) => Math.round(u * (1 - alpha) + o * alpha);
  const [r, g, b] = [
    mix(redFromArgb(under), redFromArgb(over)),
    mix(greenFromArgb(under), greenFromArgb(over)),
    mix(blueFromArgb(under), blueFromArgb(over)),
  ];
  return (0xff << 24) | (r << 16) | (g << 8) | b;
};

/**
 * The first tone of `palette`, walking from `start` away from the surfaces
 * (darker on a light theme, lighter on a dark one), that clears `min` on
 * every one of `surfaces`. Throws when no tone does: the record is unusable,
 * and a theme that silently misses its floor is worse than no theme.
 */
const fitTone = (
  palette: TonalPalette,
  start: number,
  dark: boolean,
  surfaces: readonly Argb[],
  min: number,
): Argb => {
  // A start past the ends (monochrome light primary is tone 0, so its hover
  // step starts at -5) begins at the end it passed.
  const from = Math.min(100, Math.max(0, start));
  const fit = pipe(
    Array.from({ length: 101 }, (_, i) => (dark ? from + i : from - i)),
    filter((t: number) => t >= 0 && t <= 100),
    map((t: number) => palette.tone(t)),
    find((c: Argb) => every((s: Argb) => ratio(c, s) >= min, surfaces)),
  );
  if (fit === undefined) {
    throw new Error(`no tone clears ${min}:1 on every surface`);
  }
  return fit;
};

// ---------------------------------------------------------------------------
// The scheme
// ---------------------------------------------------------------------------

const SCHEMES = {
  tonalSpot: SchemeTonalSpot,
  neutral: SchemeNeutral,
  fidelity: SchemeFidelity,
  monochrome: SchemeMonochrome,
} as const;

const schemeOf = (spec: M3ThemeSpec): DynamicScheme =>
  new SCHEMES[spec.scheme ?? "tonalSpot"](
    Hct.fromInt(argbFromHex(spec.seed)),
    spec.mode === "dark",
    spec.contrast,
  );

const rolesOf = (scheme: DynamicScheme): Roles =>
  Object.fromEntries(
    map((k) => [k, dynamicColorOf(k).getArgb(scheme)], M3_ROLE_KEYS),
  ) as Roles;

/** Text floor with a margin over WCAG AA's 4.5, for rounding to 8 bits. */
const TEXT_MIN = 4.6;
/** Graphical-object floor (WCAG 1.4.11) for series marks, with margin. */
const MARK_MIN = 3.1;

/** Tones between primary and its hover fill (`--sui-accent-dim`). */
const HOVER_STEP = 5;
/** The strongest primary wash the baseline lays under accent text. */
const PRIMARY_WASH = 0.12;

/** The tones M3 gives a custom colour's `color` and `onColor` roles. */
const CUSTOM_TONE = {
  light: { color: 40, on: 100 },
  dark: { color: 80, on: 20 },
};
const SERIES_TONE = { light: 50, dark: 70 };

/** Everything the generator derives from a record, before it is written. */
const paletteOf = (spec: M3ThemeSpec) => {
  const scheme = schemeOf(spec);
  const roles = rolesOf(scheme);
  const dark = spec.mode === "dark";
  const seed = argbFromHex(spec.seed);
  const tones = dark ? CUSTOM_TONE.dark : CUSTOM_TONE.light;

  // Every surface a text token is measured on, by the contract or by use.
  const surfaces = [
    roles.surface,
    roles.surfaceContainerLowest,
    roles.surfaceContainerLow,
    roles.surfaceContainer,
    roles.surfaceContainerHigh,
    roles.surfaceContainerHighest,
  ];

  const custom = (source: Hex, harmonize = true) => {
    const argb = argbFromHex(source);
    const palette = TonalPalette.fromInt(
      harmonize ? Blend.harmonize(argb, seed) : argb,
    );
    return {
      color: fitTone(palette, tones.color, dark, surfaces, TEXT_MIN),
      on: palette.tone(tones.on),
    };
  };

  const s = spec.sources;
  return {
    roles,
    success: custom(s.success),
    warning: custom(s.warning),
    highlight: custom(s.highlight),
    change: custom(s.change),
    sparse: custom(s.sparse),
    cb: {
      success: custom(s.colorblind.success, false).color,
      danger: custom(s.colorblind.danger, false).color,
      warning: custom(s.colorblind.warning, false).color,
    },
    series: map(
      (src) =>
        fitTone(
          TonalPalette.fromInt(argbFromHex(src)),
          dark ? SERIES_TONE.dark : SERIES_TONE.light,
          dark,
          surfaces,
          MARK_MIN,
        ),
      s.series,
    ),
    // The text-safe accent, and the filled button's hover. It is read as
    // text on the baseline's 8-12% primary washes, so it is fitted on those,
    // starting HOVER_STEP tones from primary so a hover is visible.
    accentDim: fitTone(
      scheme.primaryPalette,
      Hct.fromInt(roles.primary).tone + (dark ? HOVER_STEP : -HOVER_STEP),
      dark,
      flatMap((s) => [s, layer(s, roles.primary, PRIMARY_WASH)], surfaces),
      TEXT_MIN,
    ),
  };
};

// ---------------------------------------------------------------------------
// The stylesheet
// ---------------------------------------------------------------------------

const decl = (name: string, value: string): Decl => ({ name, value });
const alias = (name: string, role: M3RoleKey): Decl =>
  decl(name, `var(${roleToken(role)})`);

/** The colours of the profit and loss bar, the monthly chart and a list of
 *  categories, by mode: the design's on dark, roles and series on light. */
const PNL: Readonly<Record<"dark" | "light", Readonly<Record<string, string>>>> = {
  dark: {
    "--sui-pnl-bar": "#3a4456",
    "--sui-pnl-profit": "#2f8f55",
    "--sui-pnl-on-profit": "#ffffff",
    "--sui-pnl-loss": "#ff8b7b",
    "--sui-pnl-on-loss": "#0b111b",
    "--sui-pnl-loss-hatch": "rgba(11, 17, 27, 0.45)",
    "--sui-pnl-chart-label": "var(--sui-text-muted)",
    "--sui-pnl-chart-rule-opacity": "0.6",
    "--sui-pnl-chart-season-opacity": "0.28",
    "--sui-pnl-chart-rest-line-opacity": "0.4",
    "--sui-pnl-chart-rest-label-opacity": "0.8",
    "--sui-category-1": "#4ea3e8",
    "--sui-category-2": "#d27ef2",
    "--sui-category-3": "#f2d35a",
    "--sui-category-4": "#5fd0c5",
    "--sui-category-5": "#f29a4e",
    "--sui-category-6": "#b8c2d6",
  },
  light: {
    // The charts' own fallbacks are bright, for a dark page: on white the goal's label
    // had a contrast of 1.9 and the floor's had 3.0. Dark keeps those fallbacks.
    "--sui-cashflow-positive": "var(--sui-success)",
    "--sui-cashflow-negative": "var(--sui-danger)",
    "--sui-pnl-bar": "var(--sui-text-muted)",
    "--sui-pnl-profit": "var(--sui-success)",
    "--sui-pnl-on-profit": "var(--sui-on-accent)",
    "--sui-pnl-loss": "var(--sui-danger)",
    "--sui-pnl-on-loss": "var(--sui-on-accent)",
    "--sui-pnl-loss-hatch": "rgba(11, 17, 27, 0.45)",
    "--sui-pnl-chart-label": "var(--sui-chart-tick-color)",
    "--sui-pnl-chart-rule-opacity": "1",
    "--sui-pnl-chart-season-opacity": "1",
    "--sui-pnl-chart-rest-line-opacity": "0.85",
    "--sui-pnl-chart-rest-label-opacity": "1",
    "--sui-category-1": "var(--sui-series-1)",
    "--sui-category-2": "var(--sui-series-5)",
    "--sui-category-3": "var(--sui-series-2)",
    "--sui-category-4": "var(--sui-series-3)",
    "--sui-category-5": "var(--sui-series-4)",
    "--sui-category-6": "var(--sui-text-muted)",
  },
};

/** The swimlane charts' own colours are for a dark page, so only light sets these. */
const SWIMLANE: Readonly<Record<"dark" | "light", readonly Decl[]>> = {
  dark: [],
  light: [
    alias("--sui-swimlane-text", "onSurface"),
    alias("--sui-swimlane-text-soft", "onSurfaceVariant"),
    alias("--sui-swimlane-line", "outline"),
    alias("--sui-swimlane-fill", "surfaceContainerLow"),
    alias("--sui-swimlane-raised", "surfaceContainerHigh"),
  ],
};

/** Names that components read with a fallback made for a dark page: near-white
 *  text, white hairlines, pale marks. A light theme declares them all; a dark
 *  one declares none, so its components keep those fallbacks. */
const LIGHT_INK: readonly Decl[] = [
  decl("--sui-text", "var(--sui-text-primary)"),
  decl("--sui-text-quiet", "var(--sui-text-muted)"),
  decl("--sui-chart-title-color", "var(--sui-text-primary)"),
  decl("--sui-bg", "var(--sui-bg-primary)"),
  decl("--sui-bg-inset", "var(--sui-bg-tertiary)"),
  decl("--sui-bg-hover", "rgba(127, 127, 127, 0.08)"),
  decl("--sui-border-subtle", "var(--sui-border)"),
  decl("--sui-border-strong", "var(--sui-border-bright)"),
  decl("--sui-color-accent", "var(--sui-accent)"),
  decl("--sui-color-on-accent", "var(--sui-on-accent)"),
  decl("--sui-info", "var(--sui-series-1)"),
  decl("--status-info", "var(--sui-info)"),
  decl("--sui-trend-up", "var(--sui-success)"),
  decl("--sui-trend-down", "var(--sui-danger)"),
  decl("--sui-trend-flat", "var(--sui-text-muted)"),
  decl("--sui-cashflow-marker", "var(--sui-warning)"),
  decl("--sui-scrub-chart-window-stroke", "var(--sui-accent)"),
  // How far a line or a card that stands back still shows: at the dark pages'
  // strengths, an edge line's label had a contrast of 1.9 and a closed card's 2.8.
  decl("--sui-chart-edge-share", "90%"),
  decl("--sui-wpc-closed-opacity", "0.8"),
];

const sectionsOf = (spec: M3ThemeSpec): readonly Section[] => {
  const p = paletteOf(spec);
  const r = p.roles;
  return [
    {
      title: "M3 colour roles",
      note: "The contract. Names: m3.material.io/styles/color/roles.",
      decls: map((k) => decl(roleToken(k), hex(r[k])), M3_ROLE_KEYS),
    },
    {
      title: "M3 shape scale",
      decls: map(([n, v]) => decl(n, v), Object.entries(radiusScale(spec.shape))),
    },
    {
      title: "Treatment: how surfaces are drawn",
      note: "src/themes/treatment.ts, m3Treatment: filled tonal containers, no outlines.",
      decls: map(([n, v]) => decl(n, v), Object.entries(m3Treatment(spec.shape))),
    },
    {
      title: "Legacy names: surfaces and text, as roles",
      note: "Surfaces by M3 use: page, card, menu-on-card, dialog.",
      decls: [
        alias("--sui-bg-deep", "surfaceDim"),
        alias("--sui-bg-primary", "surface"),
        alias("--sui-bg-secondary", "surfaceContainerLow"),
        alias("--sui-bg-tertiary", "surfaceContainerHighest"),
        alias("--sui-bg-elevated", "surfaceContainerHigh"),
        alias("--sui-text-primary", "onSurface"),
        alias("--sui-text-secondary", "onSurfaceVariant"),
        alias("--sui-text-muted", "onSurfaceVariant"),
        alias("--sui-chart-tick-color", "onSurfaceVariant"),
        alias("--sui-border", "outlineVariant"),
        alias("--sui-border-bright", "outline"),
        alias("--sui-border-focus", "primary"),
      ],
    },
    {
      title: "Legacy names: accent and danger, as roles",
      note: "--sui-accent-dim: primary's palette, fitted as text on a 12% primary wash.",
      decls: [
        alias("--sui-accent", "primary"),
        decl("--sui-accent-rgb", triplet(r.primary)),
        decl("--sui-accent-dim", hex(p.accentDim)),
        alias("--sui-on-accent", "onPrimary"),
        alias("--sui-danger", "error"),
        decl("--sui-danger-rgb", triplet(r.error)),
      ],
    },
    {
      title: "Custom colours",
      note: "Sources harmonized to the seed; tone fitted to clear 4.6:1 on every surface.",
      decls: [
        decl("--sui-success", hex(p.success.color)),
        decl("--sui-success-rgb", triplet(p.success.color)),
        decl("--sui-warning", hex(p.warning.color)),
        decl("--sui-warning-rgb", triplet(p.warning.color)),
        decl("--sui-on-warning", hex(p.warning.on)),
        decl("--sui-highlight", hex(p.highlight.color)),
        decl("--sui-highlight-rgb", triplet(p.highlight.color)),
        decl("--sui-change", hex(p.change.color)),
        decl("--sui-on-change", hex(p.change.on)),
      ],
    },
    {
      title: "Profit and loss, cash flow, and categories",
      note: "ProfitLossBar, MonthlyProfitLossChart, categoryLookOf. Dark keeps the owner's design; light takes the theme's own success and danger.",
      decls: map(([n, v]) => decl(n, v), Object.entries(PNL[spec.mode])),
    },
    ...(SWIMLANE[spec.mode].length > 0
      ? [
          {
            title: "Swimlane charts",
            note: "SwimlaneChart, SwimlaneChartStatic, LinearFlowSwimlaneChart. Dark keeps the charts' own colours.",
            decls: SWIMLANE[spec.mode],
          },
        ]
      : []),
    ...(spec.mode === "light"
      ? [
          {
            title: "Text and lines that components draw pale on a dark page",
            note: "Light only: a dark theme keeps each component's own fallback.",
            decls: LIGHT_INK,
          },
        ]
      : []),
    {
      title: "Colorblind modifier hooks",
      note: "Okabe-Ito sources, not harmonized; tone fitted like the custom colours.",
      decls: flatMap(
        (k) => [
          decl(`--sui-cb-${k}`, hex(p.cb[k])),
          decl(`--sui-cb-${k}-rgb`, triplet(p.cb[k])),
        ],
        ["danger", "success", "warning"] as const,
      ),
    },
    {
      title: "Chart status colours",
      decls: [
        decl("--status-full", "var(--sui-success)"),
        decl("--status-partial", "var(--sui-warning)"),
        decl("--status-sparse", hex(p.sparse.color)),
        alias("--status-missing", "error"),
      ],
    },
    {
      title: "Categorical series palette",
      note: "Fixed hues; tone fitted to clear 3.1:1 on every surface.",
      decls: map((c, i) => decl(`--sui-series-${i + 1}`, hex(c)), p.series),
    },
    {
      title: "Client tag slots",
      note: "ClientTag: monochrome, the tag's name tells them apart.",
      decls: map((i) => decl(`--sui-client-${i}`, "var(--sui-text-secondary)"), [1, 2, 3, 4, 5, 6, 7, 8]),
    },
    {
      title: "Chart semantics",
      decls: [
        decl("--chart-violation-band", rgba(r.error, 0.12)),
        decl("--chart-violation-band-border", rgba(r.error, 0.4)),
        alias("--chart-threshold", "error"),
        decl("--chart-warmup", rgba(r.outline, 0.14)),
        decl("--chart-warmup-border", rgba(r.outline, 0.35)),
        decl("--chart-shutdown", rgba(r.outline, 0.14)),
        decl("--chart-shutdown-border", rgba(r.outline, 0.35)),
        ...map(
          (i) => decl(`--chart-series-${i}`, `var(--sui-series-${i})`),
          [1, 2, 3, 4, 5, 6],
        ),
      ],
    },
    { title: "Clip sizes", decls: CLIP },
    { title: "Spacing scale (identical across themes)", decls: SPACING },
    { title: "Typography", decls: TYPE },
  ];
};

const CLIP: readonly Decl[] = [
  decl("--sui-clip-sm", "8px"),
  decl("--sui-clip-md", "12px"),
  decl("--sui-clip-lg", "16px"),
  decl("--sui-clip-xl", "24px"),
];

const SPACING: readonly Decl[] = map(
  ([k, v]) => decl(`--sui-space-${k}`, v),
  [
    ["0", "0"],
    ["px", "1px"],
    ["0-5", "2px"],
    ["1", "4px"],
    ["1-5", "6px"],
    ["2", "8px"],
    ["2-5", "10px"],
    ["3", "12px"],
    ["4", "16px"],
    ["5", "20px"],
    ["6", "24px"],
  ],
);

const TYPE: readonly Decl[] = [
  decl("--sui-font-family", '"Roboto Flex", Roboto, system-ui, sans-serif'),
  decl("--sui-font-utility", '"Roboto Flex", Roboto, system-ui, sans-serif'),
  decl(
    "--sui-font-mono",
    'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  ),
];

const FONTS =
  "https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wght@8..144,100..1000&display=swap";

const header = (
  spec: M3ThemeSpec,
): string => `/* ============================================
   ${spec.displayName} Theme — M3 colour roles from seed ${spec.seed}
   ============================================
   GENERATED, do not edit. Written by src/themes/m3/generate.ts
   from the "${spec.id}" record in src/themes/m3/specs.ts
   (${spec.mode}, contrast ${spec.contrast}). Change the record, then run
     M3_WRITE=1 npx vitest run src/themes/__tests__/m3.test.ts
   The M3 colour roles are the token contract; the legacy names below them
   are aliases of the roles, or custom colours fitted to the same surfaces.
   ============================================ */`;

const PREAMBLE = `*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  font-family: var(--sui-font-family);
  background-color: var(--sui-bg-primary);
  color: var(--sui-text-primary);
  margin: 0;
  padding: 0;
}

/* Global scrollbar default: thin, themed, quiet. */
* {
  scrollbar-width: thin;
  scrollbar-color: var(--sui-border) transparent;
}
*::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
*::-webkit-scrollbar-track {
  background: transparent;
}
*::-webkit-scrollbar-thumb {
  background: var(--sui-border);
  border-radius: var(--sui-radius-sm, 4px);
}
*::-webkit-scrollbar-thumb:hover {
  background: var(--sui-border-bright);
}
*::-webkit-scrollbar-corner {
  background: transparent;
}`;

const renderSection = (s: Section): string =>
  join("\n", [
    `  /* ---- ${s.title} ---- */`,
    ...(s.note ? [`  /* ${s.note} */`] : []),
    ...map((d) => `  ${d.name}: ${d.value};`, s.decls),
  ]);

/** The stylesheet for one seed record. Pure: same record, same bytes. */
export const generateTheme = (spec: M3ThemeSpec): string =>
  join("\n", [
    header(spec),
    '@import "./_baseline.css";',
    `@import url("${FONTS}");`,
    "",
    PREAMBLE,
    "",
    `html {\n  color-scheme: ${spec.mode};\n}`,
    "",
    `:root {\n${join("\n\n", map(renderSection, sectionsOf(spec)))}\n}`,
    "",
  ]);
